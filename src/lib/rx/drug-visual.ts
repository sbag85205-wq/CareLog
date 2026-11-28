/**
 * 약 사진을 어떻게 보여 줄지 — 정확한 제품 식별이 사진보다 먼저
 * - virtual: 체험·데모용 가상 약 (이름에 '(체험)'·'가상', 또는 데모용 가상 품목기준코드 9000…) → 실제 사진을 절대 연결하지 않음
 * - official: 식약처 제품으로 확인한 약(품목기준코드 있음) → 그 코드로만 공식 사진 조회
 * - manual: 직접 입력한 약(코드 없음) → 사진 없이 기본 아이콘 (비슷한 이름의 제품 사진을 찾지 않음)
 */
export type DrugVisualKind = "virtual" | "official" | "manual";

export function drugVisualKind(item: { name: string; externalItemSeq?: string; company?: string }): DrugVisualKind {
  const seq = item.externalItemSeq ?? "";
  if (/\(체험\)|가상/.test(item.name) || /가상/.test(item.company ?? "") || /^9000\d{5}$/.test(seq)) return "virtual";
  return /^[0-9]{6,12}$/.test(seq) ? "official" : "manual";
}
