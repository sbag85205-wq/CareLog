"use client";

import { Clock, LogIn, LogOut, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CloudMascot } from "@/components/patient-ui/illustrations";
import { Alert, PButton, PCard, SoftSheet } from "@/components/patient-ui/kit";
import { formatDateTime } from "@/lib/date";
import { getBrowserClient } from "@/lib/supabase/browser";
import { currentTrial, endTrial } from "@/lib/trial-session";

/** 지금 세션이 로그인 없는 체험인지 · 언제 만료되는지 (일반 환자 계정이면 active=false) */
export function useTrialSession(ready: boolean) {
  const [state, setState] = useState<{ active: boolean; expired: boolean; expiresAt: string | null }>({ active: false, expired: false, expiresAt: null });
  useEffect(() => {
    const client = getBrowserClient();
    if (!client) return;
    let cancelled = false;
    void currentTrial(client).then(({ anonymous, status }) => {
      if (cancelled || !anonymous || !status?.is_trial) return;
      setState({ active: true, expired: Boolean(status.expired), expiresAt: status.expires_at ?? null });
    });
    return () => {
      cancelled = true;
    };
  }, [ready]);
  return state;
}

/** 체험을 끝내고 로그인 화면으로 갈 때 — 로그인 화면에서 한 번 안내 (이 탭에서만) */
export const TRIAL_ENDED_KEY = "carelog.trial.ended";

/** 화면 맨 위: 체험 중 · 자동 삭제 시각 · 로그인 화면으로 · 체험 끝내기 */
export function TrialBar({ expiresAt, onEnd, onLogin }: { expiresAt: string; onEnd: () => void; onLogin?: () => void }) {
  return (
    <div className="border-b border-mint-200/70 bg-mint-50" role="region" aria-label="체험 안내">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-10">
        <p className="flex items-center gap-1.5 text-sm font-semibold break-keep text-mint-700">
          <Clock className="h-4 w-4 shrink-0" aria-hidden />
          로그인 없는 체험 중 · 기록은 {formatDateTime(expiresAt)}에 자동으로 지워져요
        </p>
        <div className="flex flex-wrap items-center gap-1">
          {onLogin && (
            <PButton size="sm" variant="ghost" icon={LogIn} onClick={onLogin}>
              로그인 화면으로
            </PButton>
          )}
          <PButton size="sm" variant="ghost" icon={LogOut} onClick={onEnd}>
            체험 끝내기
          </PButton>
        </div>
      </div>
    </div>
  );
}

/**
 * 체험 끝내기 확인 — 내 체험 기록을 바로 지움 (end_trial → 로그아웃)
 * to="login": '로그인 화면으로' — 같은 정리 후 실제 로그인 화면으로 (실제 계정·다른 방문자 기록은 건드리지 않음)
 */
export function TrialEndSheet({ open, onClose, to = "start" }: { open: boolean; onClose: () => void; to?: "start" | "login" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toLogin = to === "login";
  return (
    <SoftSheet open={open} title={toLogin ? "로그인 화면으로" : "체험 끝내기"} onClose={onClose}>
      <PCard className="space-y-4">
        {toLogin ? (
          <>
            <p className="text-ink">로그인 화면으로 가면 지금 체험을 끝내요.</p>
            <p className="rounded-[0.875rem] bg-butter-100 px-3 py-2 text-sm font-semibold text-butter-700">
              이 체험에서 남긴 가상 기록(컨디션·약·경험·질문)은 바로 지워지고 되돌릴 수 없어요.
            </p>
            <p className="text-sm text-ink-soft">병원에서 받은 아이디로 로그인하면 내 계정의 기록을 그대로 볼 수 있어요.</p>
          </>
        ) : (
          <p className="text-ink">이 체험에서 남긴 기록(컨디션·약·경험·질문)을 지금 바로 모두 지우고 체험을 마쳐요. 되돌릴 수 없어요.</p>
        )}
        <Alert>{error}</Alert>
        <div className="grid gap-2 sm:grid-cols-2">
          <PButton variant="secondary" onClick={onClose} disabled={busy}>
            계속 체험하기
          </PButton>
          <PButton
            icon={toLogin ? LogIn : LogOut}
            disabled={busy}
            onClick={async () => {
              const client = getBrowserClient();
              if (!client) return;
              setBusy(true);
              try {
                await endTrial(client);
                if (toLogin) {
                  try {
                    sessionStorage.setItem(TRIAL_ENDED_KEY, "1");
                  } catch {}
                }
                router.replace(toLogin ? "/login" : "/start");
              } catch {
                setError("체험을 끝내지 못했어요. 잠시 후 다시 시도해 주세요.");
                setBusy(false);
              }
            }}
          >
            {busy ? "지우는 중…" : toLogin ? "체험 끝내고 로그인 화면으로" : "기록 지우고 끝내기"}
          </PButton>
        </div>
      </PCard>
    </SoftSheet>
  );
}

/** 체험 시간이 끝난 세션 */
export function TrialExpired() {
  const router = useRouter();
  return (
    <PCard tone="ivory" className="mx-auto flex max-w-md flex-col items-center gap-3 text-center" aria-label="체험 종료">
      <CloudMascot variant="default" className="w-[88px]" />
      <h1 className="text-xl font-bold text-ink">체험 시간이 끝났어요</h1>
      <p className="text-ink-soft">체험 기록은 자동으로 지워졌어요. 새로 시작하면 예시 기록과 함께 다시 둘러볼 수 있어요.</p>
      <PButton
        icon={RotateCcw}
        onClick={async () => {
          const client = getBrowserClient();
          if (client) await endTrial(client);
          router.replace("/start");
        }}
      >
        새로 시작하기
      </PButton>
    </PCard>
  );
}
