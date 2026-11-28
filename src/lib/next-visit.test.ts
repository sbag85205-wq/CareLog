import { describe, expect, it } from "vitest";
import { nextVisitView, visitTimeText } from "./next-visit";

describe("다음 진료 표시", () => {
  it("병원·진료과·시간이 있으면 함께, 남은 날짜", () => {
    expect(
      nextVisitView({ nextVisitDate: "2026-11-30", nextVisitHospital: "구름대학병원", nextVisitDepartment: "소화기내과", nextVisitTime: "14:00" }, "2026-11-28"),
    ).toEqual({
      date: "2026-11-30",
      dateText: "11월 30일 월요일",
      timeText: "오후 2시",
      place: "구름대학병원 · 소화기내과",
      days: 2,
      status: "upcoming",
      remainText: "진료가 2일 남았어요",
    });
  });
  it("날짜만 있는 기존 데이터도 그대로, 오늘·지난 일정은 음수 없이", () => {
    expect(nextVisitView({ nextVisitDate: "2026-11-28" }, "2026-11-28")).toMatchObject({ place: "", timeText: "", status: "today", remainText: "오늘 진료가 있어요" });
    const past = nextVisitView({ nextVisitDate: "2026-11-20" }, "2026-11-28")!;
    expect(past.status).toBe("past");
    expect(past.remainText).not.toMatch(/-|−/);
    expect(nextVisitView({}, "2026-11-28")).toBeNull();
  });
  it("시간 표기", () => {
    expect(visitTimeText("09:30")).toBe("오전 9시 30분");
    expect(visitTimeText("00:00")).toBe("오전 12시");
    expect(visitTimeText("12:05:00")).toBe("오후 12시 5분");
    expect(visitTimeText("")).toBe("");
  });
});
