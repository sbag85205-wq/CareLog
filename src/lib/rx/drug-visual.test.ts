import { describe, expect, it } from "vitest";
import { drugVisualKind } from "./drug-visual";

describe("약 사진 종류", () => {
  it("체험·데모 가상 약은 실제 사진을 연결하지 않음", () => {
    expect(drugVisualKind({ name: "(체험) 가상소염진통정" })).toBe("virtual");
    expect(drugVisualKind({ name: "가상진통정500밀리그램", externalItemSeq: "900000101" })).toBe("virtual");
    expect(drugVisualKind({ name: "어떤정", externalItemSeq: "900000999" })).toBe("virtual");
    expect(drugVisualKind({ name: "어떤정", company: "가상제약(주)", externalItemSeq: "200808876" })).toBe("virtual");
  });
  it("품목기준코드가 있는 식약처 제품만 공식 사진, 직접 입력은 기본 아이콘", () => {
    expect(drugVisualKind({ name: "타이레놀정500밀리그람", externalItemSeq: "200808876" })).toBe("official");
    expect(drugVisualKind({ name: "내가 적은 약" })).toBe("manual");
    expect(drugVisualKind({ name: "이상한 코드", externalItemSeq: "abc" })).toBe("manual");
  });
});
