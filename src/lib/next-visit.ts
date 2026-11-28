/**
 * 다음 진료 일정 표시 — 홈 히어로와 진료 준비 화면이 같은 값(patients.next_visit_*)을 같은 규칙으로 보여 줌
 * 지난 일정은 음수 D-day 대신 '지난 일정'으로
 */
import { diffDays, formatLongKoreanDate } from "@/lib/date";
import type { Patient } from "@/types";

export interface NextVisitView {
  date: string;
  /** "11월 30일 월요일" */
  dateText: string;
  /** "오후 2시" · "오전 10시 30분" — 없으면 "" */
  timeText: string;
  /** "구름대학병원 · 소화기내과" — 없으면 "" */
  place: string;
  days: number;
  status: "today" | "upcoming" | "past";
  /** "진료가 2일 남았어요" · "오늘 진료가 있어요" · "지난 진료 일정이에요" */
  remainText: string;
}

/** "14:30" → "오후 2시 30분" */
export function visitTimeText(t?: string | null): string {
  const m = t?.match(/^(\d{2}):(\d{2})/);
  if (!m) return "";
  const h = Number(m[1]);
  const min = Number(m[2]);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h < 12 ? "오전" : "오후"} ${h12}시${min ? ` ${min}분` : ""}`;
}

export function nextVisitView(
  p: Pick<Patient, "nextVisitDate" | "nextVisitHospital" | "nextVisitDepartment" | "nextVisitTime">,
  today: string,
): NextVisitView | null {
  if (!p.nextVisitDate) return null;
  const days = diffDays(p.nextVisitDate, today);
  const status = days < 0 ? "past" : days === 0 ? "today" : "upcoming";
  return {
    date: p.nextVisitDate,
    dateText: formatLongKoreanDate(p.nextVisitDate, false),
    timeText: visitTimeText(p.nextVisitTime),
    place: [p.nextVisitHospital, p.nextVisitDepartment].filter(Boolean).join(" · "),
    days,
    status,
    remainText: status === "past" ? "지난 진료 일정이에요" : status === "today" ? "오늘 진료가 있어요" : `진료가 ${days}일 남았어요`,
  };
}
