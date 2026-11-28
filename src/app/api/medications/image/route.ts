import type { NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getDrugImage } from "@/server/mfds/drug-image";
import { clientKey, isSameOrigin, json, readJson } from "@/server/patient-auth/http";
import { createRateLimiter } from "@/server/patient-auth/rate-limit";
import { createSessionClient } from "@/server/supabase/session";

const limiter = createRateLimiter(120, 60_000);

/**
 * 의약품 제품 사진 주소 — 서버에서만 식약처 호출, 외부로는 품목기준코드만
 * 로그인(체험 세션 포함)한 사용자만. 사진이 없거나 조회하지 못해도 200 + url:null (화면은 기본 아이콘)
 */
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return json({ ok: false, message: "허용되지 않은 요청입니다." }, 403);
  if (!isSupabaseConfigured()) return json({ ok: false, url: null });
  const { data } = await (await createSessionClient()).auth.getUser();
  if (!data.user) return json({ ok: false, message: "로그인이 필요합니다." }, 401);
  if (!limiter.hit(`${data.user.id}:${clientKey(req)}`)) return json({ ok: false, url: null, reason: "rate_limited" });
  const body = await readJson(req);
  const r = await getDrugImage(body?.itemSeq);
  if (!r.ok) return json({ ok: false, url: null, reason: r.reason });
  return json({ ok: true, url: r.url, source: r.source });
}
