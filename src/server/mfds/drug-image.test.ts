import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { clearDrugImageCache, getDrugImage, MFDS_GRAIN_URL, safeImageUrl } = await import("./drug-image");
const { MFDS_EASY_URL } = await import("./easy-drug");

const IMG = "https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/147426403087300104";
const ok = (items: unknown[]) => new Response(JSON.stringify({ header: { resultCode: "00" }, body: { items } }));
const nodata = () => new Response(JSON.stringify({ header: { resultCode: "03" }, body: {} }));

function fakeFetch(routes: { easy: () => Response; grain: () => Response }) {
  const calls: URL[] = [];
  const f = vi.fn(async (input: string | URL | Request) => {
    const u = new URL(String(input));
    calls.push(u);
    return `${u.origin}${u.pathname}` === MFDS_EASY_URL ? routes.easy() : routes.grain();
  });
  return { f: f as unknown as typeof fetch, calls };
}

beforeEach(() => clearDrugImageCache());

describe("약 사진 (식약처)", () => {
  it("e약은요 itemImage — 품목기준코드가 같을 때만, 외부로는 코드만", async () => {
    const { f, calls } = fakeFetch({ easy: () => ok([{ itemSeq: "200808876", itemName: "가상", itemImage: IMG }]), grain: () => nodata() });
    expect(await getDrugImage("200808876", { serviceKey: "k", fetch: f })).toEqual({ ok: true, itemSeq: "200808876", url: IMG, source: "easy" });
    expect([...calls[0].searchParams.keys()].sort()).toEqual(["itemSeq", "numOfRows", "pageNo", "serviceKey", "type"]);
    // 두 번째는 캐시 (외부 호출 없음)
    await getDrugImage("200808876", { serviceKey: "k", fetch: f });
    expect(calls).toHaveLength(1);
  });

  it("e약은요에 없으면 낱알식별 ITEM_IMAGE, 다른 제품 코드의 사진은 쓰지 않음", async () => {
    const a = fakeFetch({ easy: () => nodata(), grain: () => ok([{ ITEM_SEQ: "200808876", ITEM_IMAGE: IMG }]) });
    expect(await getDrugImage("200808876", { serviceKey: "k", fetch: a.f })).toMatchObject({ url: IMG, source: "grain" });
    expect(`${a.calls[1].origin}${a.calls[1].pathname}`).toBe(MFDS_GRAIN_URL);
    expect(a.calls[1].searchParams.get("item_seq")).toBe("200808876");

    clearDrugImageCache();
    const b = fakeFetch({
      easy: () => ok([{ itemSeq: "199999999", itemImage: IMG }]),
      grain: () => ok([{ ITEM_SEQ: "201111111", ITEM_IMAGE: IMG }]),
    });
    expect(await getDrugImage("200808876", { serviceKey: "k", fetch: b.f })).toEqual({ ok: true, itemSeq: "200808876", url: null, source: null });
  });

  it("식약처 도메인 https 주소만", () => {
    expect(safeImageUrl(IMG)).toBe(IMG);
    expect(safeImageUrl(IMG.replace("https:", "http:"))).toBe(IMG);
    expect(safeImageUrl("https://evil.example.com/x.png")).toBeNull();
    expect(safeImageUrl("https://nedrug.mfds.go.kr.evil.com/x.png")).toBeNull();
    expect(safeImageUrl("javascript:alert(1)")).toBeNull();
    expect(safeImageUrl("")).toBeNull();
  });

  it("활용 신청 전(게이트웨이 XML 오류)·키 없음·잘못된 코드는 사진 없이 실패로 (캐시하지 않음)", async () => {
    const xml = () => new Response("<OpenAPI_ServiceResponse><cmmMsgHeader><returnReasonCode>20</returnReasonCode></cmmMsgHeader></OpenAPI_ServiceResponse>", { status: 403 });
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const { f } = fakeFetch({ easy: () => nodata(), grain: xml });
    expect(await getDrugImage("200808876", { serviceKey: "k", fetch: f })).toEqual({ ok: false, reason: "upstream" });
    expect(err.mock.calls.flat().join(" ")).not.toContain("serviceKey");
    expect(await getDrugImage("200808876", { serviceKey: "", fetch: f })).toEqual({ ok: false, reason: "not_configured" });
    expect(await getDrugImage("12ab", { serviceKey: "k", fetch: f })).toEqual({ ok: false, reason: "bad_query" });
    err.mockRestore();
  });
});
