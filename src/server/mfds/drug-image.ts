import "server-only";

/**
 * 의약품 제품 사진 — 품목기준코드(ITEM_SEQ)가 정확히 같은 제품의 공식 이미지만
 *
 * 1) 식약처 e약은요(DrbEasyDrugInfoService) itemImage — 이미 쓰고 있는 API, 같은 키
 * 2) 없으면 식약처 의약품 낱알식별(MdcinGrnIdntfcInfoService03) ITEM_IMAGE
 *    - 공공데이터포털 15057639, 같은 MFDS_SERVICE_KEY 로 '활용 신청'이 따로 필요 (안 했으면 조용히 '사진 없음')
 *
 * 안전
 * - 외부로 보내는 값: serviceKey, type, pageNo, numOfRows, 품목기준코드 — 사용자 정보 없음
 * - 응답의 품목기준코드가 요청과 다르면 쓰지 않음 (비슷한 이름·성분의 다른 제품 사진을 연결하지 않음)
 * - 이미지 주소는 식약처 도메인(*.mfds.go.kr)의 https 주소만 통과
 * - 결과는 서버 메모리에 잠시 보관 (같은 제품을 여러 화면에서 보여도 외부 호출은 한 번)
 * - 이용허락범위: 공공데이터포털 '이용허락범위 제한 없음' — 화면에 출처(식품의약품안전처)를 표시
 */
import { normalizeServiceKey } from "./drug-search";
import { getEasyDrugInfo } from "./easy-drug";

export const MFDS_GRAIN_URL = "https://apis.data.go.kr/1471000/MdcinGrnIdntfcInfoService03/getMdcinGrnIdntfcInfoList03";

export type DrugImageSource = "easy" | "grain";
export type DrugImageResult =
  | { ok: true; itemSeq: string; url: string | null; source: DrugImageSource | null }
  | { ok: false; reason: "not_configured" | "bad_query" | "upstream" };

type Deps = { serviceKey?: string; fetch?: typeof fetch; timeoutMs?: number; now?: () => number };

/** 식약처 도메인 https 이미지 주소만 (http 는 https 로) — 그 밖에는 null */
export function safeImageUrl(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return null;
  }
  if (u.protocol === "http:") u.protocol = "https:";
  if (u.protocol !== "https:" || u.username || u.password || u.port) return null;
  const host = u.hostname.toLowerCase();
  if (host !== "mfds.go.kr" && !host.endsWith(".mfds.go.kr")) return null;
  return u.toString();
}

const OK_TTL = 12 * 60 * 60 * 1000; // 사진 있음/없음 확인 결과
const cache = new Map<string, { at: number; value: Extract<DrugImageResult, { ok: true }> }>();
const MAX_CACHE = 2000;

/** 테스트용 */
export function clearDrugImageCache() {
  cache.clear();
}

async function grainImage(seq: string, key: string, deps: Deps): Promise<{ ok: true; url: string | null } | { ok: false }> {
  const params = new URLSearchParams({ serviceKey: key, type: "json", pageNo: "1", numOfRows: "5", item_seq: seq });
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), deps.timeoutMs ?? 8000);
  try {
    const res = await (deps.fetch ?? fetch)(`${MFDS_GRAIN_URL}?${params.toString()}`, {
      signal: ctrl.signal,
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    const text = await res.text();
    let data: { header?: { resultCode?: string }; body?: { items?: unknown } };
    try {
      data = JSON.parse(text);
    } catch {
      // 활용 신청 전이면 게이트웨이가 XML 오류(SERVICE ACCESS DENIED 등)를 돌려줌 — 코드만 기록
      console.error(`[mfds] 낱알식별 조회 실패: HTTP ${res.status} code=${text.match(/<returnReasonCode>([^<]*)/)?.[1] ?? "non-json"}`);
      return { ok: false };
    }
    const code = String(data.header?.resultCode ?? "");
    if (code === "03") return { ok: true, url: null };
    if (!res.ok || code !== "00") {
      console.error(`[mfds] 낱알식별 조회 실패: HTTP ${res.status} resultCode=${code || "-"}`);
      return { ok: false };
    }
    const raw = data.body?.items;
    const list = (Array.isArray(raw) ? raw : raw && typeof raw === "object" && "item" in raw ? [(raw as { item: unknown }).item].flat() : []) as Record<
      string,
      unknown
    >[];
    const hit = list.find((x) => String(x.ITEM_SEQ ?? "").trim() === seq); // 품목기준코드가 정확히 같은 것만
    return { ok: true, url: hit ? safeImageUrl(hit.ITEM_IMAGE) : null };
  } catch (e) {
    console.error(`[mfds] 낱알식별 조회 실패: ${e instanceof Error && e.name === "AbortError" ? "timeout" : "network"}`);
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}

export async function getDrugImage(itemSeq: unknown, deps: Deps = {}): Promise<DrugImageResult> {
  const seq = typeof itemSeq === "string" && /^[0-9]{6,12}$/.test(itemSeq) ? itemSeq : null;
  if (!seq) return { ok: false, reason: "bad_query" };
  const key = normalizeServiceKey(deps.serviceKey ?? process.env.MFDS_SERVICE_KEY);
  if (!key) return { ok: false, reason: "not_configured" };
  const now = (deps.now ?? Date.now)();
  const hit = cache.get(seq);
  if (hit && now - hit.at < OK_TTL) return hit.value;

  const easy = await getEasyDrugInfo(seq, { serviceKey: key, fetch: deps.fetch, timeoutMs: deps.timeoutMs });
  let value: Extract<DrugImageResult, { ok: true }> | null = null;
  const easyUrl = easy.ok ? safeImageUrl(easy.info.image) : null;
  if (easyUrl) value = { ok: true, itemSeq: seq, url: easyUrl, source: "easy" };
  else {
    const g = await grainImage(seq, key, deps);
    if (g.ok && g.url) value = { ok: true, itemSeq: seq, url: g.url, source: "grain" };
    // 두 곳 모두 정상 응답인데 사진이 없을 때만 '없음'으로 보관 — 일시 오류는 보관하지 않음
    else if (g.ok && (easy.ok || (!easy.ok && easy.reason === "not_found"))) value = { ok: true, itemSeq: seq, url: null, source: null };
  }
  if (!value) return { ok: false, reason: "upstream" };
  if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value!);
  cache.set(seq, { at: now, value });
  return value;
}
