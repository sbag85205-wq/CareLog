"use client";

import { ArrowRight, CalendarCheck, CalendarPlus, HeartPulse, MessageCircleQuestion, NotebookPen, Pill, Plus, Search } from "lucide-react";
import { Notice, PButton } from "@/components/patient-ui/kit";
import { CloudMascot, NotebookIcon } from "@/components/patient-ui/illustrations";
import type { DbSnapshot } from "@/lib/repository/supabase";
import { BRAND } from "@/lib/brand";
import { nextVisitView } from "@/lib/next-visit";
import { activeItems, dotDate, noteDate, type RxFilter, type RxSnapshot } from "@/lib/rx/model";
import type { RxStore } from "@/lib/rx/store";
import { medicationsOf, questionsOf } from "@/lib/selectors";
import type { Patient } from "@/types";
import { IntakeCheck } from "./IntakeCheck";

/**
 * CareLog 홈 — 매일 열어 보는 것만 (디자인 v2 · Soft Glass)
 * Hero(문구 · 약 등록/찾기 · 나의 기록장 · 다음 진료) → 요약 4칸 → 오늘 복용 체크
 * 약 종류·경험으로 찾기, 복용 중·최근 등록 목록은 '나의 약 기록', 최근 경험은 '내 몸의 반응', 진료 준비는 '진료 준비'에서
 */
export function RxHome({
  snapshot,
  rx,
  rxStore,
  patient,
  today,
  onRegister,
  onFind,
  onBody,
  onVisit,
}: {
  snapshot: DbSnapshot;
  rx: RxSnapshot | null;
  rxStore: RxStore | null;
  patient: Patient;
  today: string;
  onRegister: () => void;
  onFind: (filter?: RxFilter) => void;
  onBody: (tags?: string[]) => void;
  /** edit: 다음 진료 입력을 바로 열기 */
  onVisit: (edit?: boolean) => void;
}) {
  const ready = Boolean(rx?.available);
  const active = ready ? activeItems(rx!) : [];
  const manual = medicationsOf(snapshot, patient.id);
  const openQuestions = questionsOf(snapshot, patient.id).filter((q) => !q.done).length;
  const currentCount = active.length + manual.length;
  const lastNote = ready ? [...rx!.notes].sort((a, b) => noteDate(b).localeCompare(noteDate(a)))[0] : undefined;
  // 오늘 한눈에: 정해 둔 시간대 기록 수 (사용자가 누른 것만)
  const todaysIntakes = ready ? rx!.intakes.filter((x) => x.takenOn === today) : [];
  const slotTotal = active.reduce((n, { item }) => n + item.scheduleSlots.length, 0);
  const slotDone = active.reduce(
    (n, { item }) => n + item.scheduleSlots.filter((sl) => todaysIntakes.some((x) => x.itemId === item.id && x.slot === sl)).length,
    0,
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* ───────── Hero (유리 효과·3D 소품은 여기에만) ───────── */}
      <section
        className="bg-hero relative overflow-hidden rounded-[1.75rem] border border-white/90 px-5 pt-6 pb-6 shadow-soft sm:px-10 sm:pt-10 sm:pb-9"
        aria-labelledby="home-title"
      >
        <div className="md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-6">
          <div className="min-w-0 max-w-xl">
            <p className="glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold text-brand-800">
              <NotebookPen className="h-4 w-4 shrink-0 text-sage" aria-hidden />
              {patient.name} 님의 복약 경험 기록장
            </p>
            <h1 id="home-title" className="mt-4 text-[1.75rem] leading-[1.22] font-extrabold tracking-tight break-keep text-ink sm:text-[2.6rem]">
              그때 먹었던 약,
              <br />
              <span className="text-brand-700">나한테 어땠더라?</span>
            </h1>
            {/* 모바일: 설명 옆에 기록 노트 + 몽글 (제목·버튼을 가리지 않음) */}
            <div className="mt-3 flex items-end justify-between gap-3">
              <p className="min-w-0 text-[1.05rem] break-keep text-ink-soft">{BRAND.sub}</p>
              <HeroArt compact className="md:hidden" />
            </div>
            <div className="mt-6 grid gap-2.5 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
              <PButton icon={Plus} onClick={onRegister}>
                약 등록하기
              </PButton>
              <PButton variant="secondary" icon={Search} className="!border-white bg-white/80" onClick={() => onFind()}>
                내가 먹었던 약 찾기
              </PButton>
            </div>
            {ready && (
              <p className="glass mt-6 inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[0.875rem] px-4 py-2.5 text-sm text-ink-soft">
                <span className="font-semibold text-ink">나의 기록장</span>
                <span className="text-base font-bold text-ink">
                  약 {rx!.items.length}개 · 경험 {rx!.notes.length}건
                </span>
                {lastNote && <span>마지막 기록 {dotDate(noteDate(lastNote))}</span>}
              </p>
            )}
            <HeroNextVisit patient={patient} today={today} onVisit={onVisit} />
          </div>
          {/* PC·태블릿: 오른쪽 칸 (본문과 겹치지 않게 그리드로 배치) */}
          <HeroArt className="hidden md:flex md:pr-2 lg:pr-8" />
        </div>
      </section>

      {rx && !rx.available && <Notice>{rx.message}</Notice>}

      {/* ───────── 오늘 한눈에 (누르면 해당 화면으로) ───────── */}
      {ready && (
        <section aria-label="오늘 한눈에" className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
          <SummaryTile icon={Pill} label="지금 복용 중" value={`${currentCount}개`} onClick={() => onFind({ use: "current" })} />
          <SummaryTile
            icon={CalendarCheck}
            label="오늘 복용 체크"
            value={slotTotal ? `${slotDone} / ${slotTotal}` : "일정 없음"}
            tone="mint"
            onClick={() => document.getElementById("home-intake")?.scrollIntoView({ behavior: "smooth", block: "start" })}
            disabled={active.length === 0}
          />
          <SummaryTile
            icon={HeartPulse}
            label="복용 경험"
            value={`${rx!.notes.length}건`}
            sub={lastNote ? `마지막 ${dotDate(noteDate(lastNote))}` : undefined}
            onClick={() => onBody()}
          />
          <SummaryTile icon={MessageCircleQuestion} label="진료 때 물어볼 질문" value={`${openQuestions}개`} tone="lavender" onClick={() => onVisit()} />
        </section>
      )}

      {ready && active.length > 0 && (
        <div id="home-intake" className="scroll-mt-24">
          <IntakeCheck rx={rx!} store={rxStore} patientId={patient.id} today={today} />
        </div>
      )}
      {ready && active.length === 0 && (
        <p className="rounded-[1.25rem] border border-mint-200/70 bg-mint-50 px-4 py-3 text-sm break-keep text-ink-soft" aria-label="오늘 복용 체크 안내">
          지금 먹는 약이 없어도 괜찮아요. 약을 ‘지금 복용 중’으로 표시하면 여기서 오늘 복용을 체크할 수 있어요.
        </p>
      )}

      <p className="px-1 text-xs text-ink-soft">{BRAND.name}은 약을 추천하거나 효과·부작용을 판정하지 않아요. 내가 남긴 경험을 보관하고 다시 찾게 도와줘요.</p>
    </div>
  );
}

/**
 * Hero 안 '다음 진료' — 진료 준비 화면과 같은 값(nextVisitView), 누르면 진료 준비로
 * 일정이 없거나 지났으면 작은 안내 + 일정 등록
 */
function HeroNextVisit({ patient, today, onVisit }: { patient: Patient; today: string; onVisit: (edit?: boolean) => void }) {
  const v = nextVisitView(patient, today);
  if (!v || v.status === "past")
    return (
      <div className="glass mt-3 flex max-w-md flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-[1rem] px-4 py-3" aria-label="다음 진료">
        <p className="min-w-0 text-sm break-keep text-ink-soft">
          {v ? "지난 진료 일정이에요. " : ""}
          <span className="font-semibold text-ink">다음 진료 일정을 등록해 보세요.</span>
        </p>
        <PButton size="sm" variant="secondary" icon={CalendarPlus} className="!border-white" onClick={() => onVisit(true)}>
          일정 등록
        </PButton>
      </div>
    );
  const where = [patient.nextVisitHospital, patient.nextVisitDepartment].filter(Boolean).join(" ");
  const sentence = v.status === "today" ? `오늘 ${where ? `${where} ` : ""}진료가 있어요.` : `${where ? `${where} ` : ""}진료가 ${v.days}일 남았어요.`;
  return (
    <button
      type="button"
      onClick={() => onVisit()}
      aria-label={`다음 진료 ${v.dateText}${v.timeText ? ` ${v.timeText}` : ""} · ${sentence} 진료 준비하기`}
      className="glass group mt-3 flex w-full max-w-md items-center gap-3 rounded-[1rem] px-4 py-3 text-left transition hover:bg-white/80"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.875rem] bg-white text-lavender-700 shadow-soft" aria-hidden>
        <CalendarCheck className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold text-brand-800">다음 진료</span>
        <span className="block text-lg leading-snug font-extrabold text-brand-900">
          {v.dateText}
          {v.timeText && <span className="ml-1.5 text-sm font-bold text-brand-800">{v.timeText}</span>}
        </span>
        <span className={`block text-sm break-keep ${v.status === "today" ? "font-semibold text-brand-800" : "text-ink-soft"}`}>{sentence}</span>
      </span>
      <span className="hidden shrink-0 items-center gap-1 text-sm font-bold text-brand-700 min-[400px]:inline-flex">
        진료 준비하기
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </span>
      <ArrowRight className="h-5 w-5 shrink-0 text-brand-700 min-[400px]:hidden" aria-hidden />
    </button>
  );
}

/**
 * 홈 Hero 소품: 기록 노트 3D + 기본 몽글 (몽글이 노트 앞, 왼쪽 아래)
 * 몽글 크기 — 모바일 50~62px (320 / 375 / 430), PC 76~88px
 */
function HeroArt({ compact, className }: { compact?: boolean; className?: string }) {
  return (
    <div className={`pointer-events-none flex shrink-0 items-end ${className ?? ""}`} aria-hidden>
      <CloudMascot
        className={
          compact ? "relative z-10 -mr-3 mb-0.5 w-[50px] min-[375px]:w-[56px] min-[430px]:w-[62px]" : "relative z-10 -mr-10 mb-2 w-[76px] lg:-mr-14 lg:w-[88px]"
        }
      />
      <NotebookIcon className={compact ? "w-[58px] min-[375px]:w-[66px] min-[430px]:w-[74px]" : "w-40 lg:w-52"} />
    </div>
  );
}

/** 오늘 한눈에 — 숫자 하나와 이름, 누르면 해당 화면으로 */
function SummaryTile({
  icon: Icon,
  label,
  value,
  sub,
  tone = "white",
  onClick,
  disabled,
}: {
  icon: typeof Pill;
  label: string;
  value: string;
  sub?: string;
  tone?: "white" | "mint" | "lavender";
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`${label} ${value}${sub ? ` · ${sub}` : ""}`}
      className={`flex min-h-[5.5rem] flex-col items-start justify-between gap-1 rounded-[1rem] border p-3.5 text-left shadow-soft transition hover:border-brand-200 disabled:cursor-default disabled:opacity-70 ${
        tone === "mint" ? "border-mint-200/70 bg-mint-50" : tone === "lavender" ? "border-lavender-100 bg-lavender-50" : "border-line bg-white"
      }`}
    >
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft">
        <Icon className="h-4 w-4 shrink-0 text-brand-700" aria-hidden />
        {label}
      </span>
      <span className="text-xl font-extrabold text-ink">{value}</span>
      {sub && <span className="text-xs text-ink-soft">{sub}</span>}
    </button>
  );
}
