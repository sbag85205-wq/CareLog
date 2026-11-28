/**
 * 내 컨디션 관리 (독립 메뉴) · 진료 준비에서 요약 카드 이동 · 데모 → 로그인 화면 — 공개 데모, 가상 데이터
 */
import { expect, test, type Page } from "@playwright/test";
import { addDays, todayISO } from "../src/lib/date";
import { expectNoHorizontalOverflow, menu, openApp, trackConsoleErrors } from "./helpers";

const fill = async (dlg: ReturnType<Page["getByRole"]>, score: number, memo = "") => {
  await dlg.getByRole("group", { name: "오늘 컨디션" }).getByRole("button", { name: new RegExp(`^${score}점`) }).click();
  await dlg.getByRole("group", { name: "피로도" }).getByRole("button").nth(1).click();
  await dlg.getByRole("group", { name: "수면 상태" }).getByRole("button").nth(2).click();
  await dlg.getByRole("group", { name: "식사량" }).getByRole("button", { name: "대부분" }).click();
  await dlg.getByRole("group", { name: "소화 상태" }).getByRole("button", { name: "좋음" }).click();
  if (memo) await dlg.getByRole("textbox", { name: "메모" }).fill(memo);
};
const recordedDays = async (page: Page) =>
  Number((await page.getByLabel(/^최근 \d+일 컨디션 요약$/).getByRole("definition").first().innerText()).match(/^\d+/)![0]);

test("메뉴 순서: 홈 · 나의 약 기록 · 내 몸의 반응 · 내 컨디션 관리 · 함께 보기 · 진료 준비 (모바일에서 고른 탭이 보임)", async ({ page }) => {
  await openApp(page);
  const nav = page.getByRole("navigation", { name: "메뉴" });
  await expect(nav.getByRole("button")).toHaveText(["홈", "나의 약 기록", "내 몸의 반응", "내 컨디션 관리", "함께 보기", "진료 준비"]);
  await menu(page, "진료 준비").click();
  const box = await menu(page, "진료 준비").boundingBox();
  expect(box!.x + box!.width).toBeLessThanOrEqual(390 + 1); // 가로 스크롤 메뉴에서 잘리지 않음
  await expectNoHorizontalOverflow(page);
});

test("내 컨디션 관리: 들어오면 그래프·요약 바로, 7/14/30일, 점 누르면 그날 기록, 미기록은 빈칸", async ({ page }) => {
  const console = trackConsoleErrors(page);
  await openApp(page);
  await menu(page, "내 컨디션 관리").click();
  await expect(page.getByRole("heading", { name: "내 컨디션 관리", level: 1 })).toBeVisible();
  await expect(page.getByText("매일의 몸 상태를 기록하고, 나의 컨디션 변화를 확인해요.")).toBeVisible();
  const chart = page.getByTestId("condition-chart");
  await expect(chart.locator(".recharts-line").first()).toBeVisible(); // 버튼 없이 바로
  await expect(page.getByLabel("최근 14일 컨디션 요약")).toContainText("평균 컨디션");
  await expect(page.getByLabel("최근 14일 컨디션 요약")).toContainText("평균 통증");
  await expect(page.getByLabel("최근 14일 컨디션 요약")).toContainText("자주 기록한 증상");
  for (const r of [7, 30, 14]) {
    await page.getByRole("group", { name: "기간 선택" }).getByRole("button", { name: `${r}일` }).click();
    await expect(page.getByLabel(`최근 ${r}일 컨디션 요약`)).toBeVisible();
    await expect(chart.locator(".recharts-xAxis .recharts-cartesian-axis-tick")).not.toHaveCount(0);
  }
  await page.screenshot({ path: "test-results/shots/m-condition.png", fullPage: true });
  // 점 누르기 → 그날 기록 카드
  const day = page.getByLabel("선택한 날의 컨디션 기록");
  const before = await day.getByRole("heading").innerText();
  await chart.scrollIntoViewIfNeeded(); // 화면 안에서 눌러야 함
  const dots = chart.locator(".recharts-line-dots").first().locator("circle");
  const b = (await dots.first().boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await expect(day.getByRole("heading")).not.toHaveText(before);
  await expect(day).toContainText("컨디션");
  await expectNoHorizontalOverflow(page);
  console.expectNone();
});

test("내 컨디션 관리: 오늘 등록 → 요약·목록 즉시 반영 → 수정 → 지난 날짜 등록 → 삭제 → 새로고침 유지", async ({ page }) => {
  const console = trackConsoleErrors(page);
  await openApp(page);
  await menu(page, "내 컨디션 관리").click();
  const list = page.getByRole("list", { name: "날짜별 컨디션 기록 목록" });
  const today = todayISO();
  const n0 = await recordedDays(page);
  const hadToday = await list.getByRole("button", { name: new RegExp(`^${Number(today.slice(5, 7))}월 ${Number(today.slice(8))}일 `) }).count();

  await page.getByRole("button", { name: "컨디션 기록하기" }).first().click();
  let dlg = page.getByRole("dialog", { name: "컨디션 기록하기" });
  await expect(dlg.getByLabel("기록 날짜")).toHaveValue(today);
  await fill(dlg, 2, "(가상) 오늘 메모");
  await dlg.getByRole("button", { name: /^기록 (저장|수정)$/ }).click();
  await expect(dlg).toHaveCount(0);
  expect(await recordedDays(page)).toBe(n0 + (hadToday ? 0 : 1));
  await expect(list.getByRole("button").first()).toHaveAccessibleName(/컨디션 2점/);
  await expect(page.getByLabel("선택한 날의 컨디션 기록")).toContainText("(가상) 오늘 메모");

  // 수정
  await page.getByRole("button", { name: "이 날짜 기록 수정" }).click();
  dlg = page.getByRole("dialog", { name: "컨디션 기록하기" });
  await dlg.getByRole("group", { name: "오늘 컨디션" }).getByRole("button", { name: /^4점/ }).click();
  await dlg.getByRole("button", { name: "기록 수정" }).click();
  await expect(dlg).toHaveCount(0);
  await expect(list.getByRole("button").first()).toHaveAccessibleName(/컨디션 4점/);

  // 지난 날짜 (30일 전 — 14일 요약에는 안 들어감)
  const past = addDays(today, -29);
  await page.getByRole("button", { name: "컨디션 기록하기" }).first().click();
  dlg = page.getByRole("dialog", { name: "컨디션 기록하기" });
  await dlg.getByLabel("기록 날짜").fill(past);
  const pastHad = (await dlg.getByText("이 날짜에 기록이 있어요").count()) > 0;
  await fill(dlg, 3, "(가상) 지난 기록");
  await dlg.getByRole("button", { name: /^기록 (저장|수정)$/ }).click();
  await expect(dlg).toHaveCount(0);
  await expect(page.getByLabel("선택한 날의 컨디션 기록").getByRole("heading")).toContainText(`${Number(past.slice(5, 7))}월 ${Number(past.slice(8))}일`);
  await page.screenshot({ path: "test-results/shots/m-condition-edit.png", fullPage: true });

  // 새로고침 유지
  await page.reload({ waitUntil: "networkidle" });
  await menu(page, "내 컨디션 관리").click();
  await expect(list.getByRole("button").first()).toHaveAccessibleName(/컨디션 4점/);

  // 오늘 기록 삭제 → 요약·목록에서 빠짐
  await list.getByRole("button").first().click();
  await page.getByLabel("선택한 날의 컨디션 기록").getByRole("button", { name: "삭제" }).click();
  const del = page.getByRole("dialog", { name: "컨디션 기록 삭제" });
  await expect(del).toContainText("되돌릴 수 없어요");
  await del.getByRole("button", { name: "기록 삭제" }).click();
  await expect(del).toHaveCount(0);
  expect(await recordedDays(page)).toBe(n0 - (hadToday ? 1 : 0));
  await expect(page.getByLabel("선택한 날의 컨디션 기록")).toContainText("이 날은 아직 기록이 없어요.");
  await page.reload({ waitUntil: "networkidle" });
  await menu(page, "내 컨디션 관리").click();
  expect(await recordedDays(page)).toBe(n0 - (hadToday ? 1 : 0));
  expect(pastHad || (await list.count()) > 0).toBe(true);
  console.expectNone();
});

test("진료 준비: 컨디션 요약 카드는 옮겨 없고, 진료 일정·질문·진료 때 보여주기·진료용 요약은 그대로", async ({ page }) => {
  const console = trackConsoleErrors(page);
  await openApp(page);
  await menu(page, "진료 준비").click();
  await expect(page.getByRole("button", { name: /최근 2주 컨디션 요약/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "컨디션 기록 열기" })).toHaveCount(0);
  await expect(page.getByLabel("다음 진료", { exact: true })).toBeVisible();
  await expect(page.getByLabel("새 질문")).toBeVisible();
  await page.getByRole("button", { name: "진료용 요약 열기" }).click();
  await expect(page.getByRole("dialog")).toContainText("약 복용 기록");
  console.expectNone();
});

test("데모 → '로그인 화면으로' → 로그인 화면에서 다시 데모로", async ({ page }) => {
  await openApp(page);
  await page.getByRole("region", { name: "가상 데이터 데모 안내" }).getByRole("link", { name: "로그인 화면으로" }).first().click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByLabel("아이디")).toHaveValue(""); // 자동 입력 없음
  await page.getByRole("link", { name: "가상 데이터 데모" }).click();
  await expect(page).toHaveURL(/\/demo$/);
});

test("[PC] 내 컨디션 관리 · 메뉴 한 줄 · 가로 넘침 없음", async ({ page }) => {
  const console = trackConsoleErrors(page);
  await openApp(page);
  await menu(page, "내 컨디션 관리").click();
  await expect(page.getByTestId("condition-chart").locator(".recharts-line").first()).toBeVisible();
  // 메뉴 6개가 모두 화면 안에 보임 (가로 스크롤로 숨지 않음) — 1366 · 1024
  for (const w of [1366, 1024]) {
    await page.setViewportSize({ width: w, height: 900 });
    const nav = page.getByRole("navigation", { name: "메뉴" });
    const navBox = (await nav.boundingBox())!;
    for (const b of await nav.getByRole("button").all()) {
      const bb = (await b.boundingBox())!;
      expect(bb.x).toBeGreaterThanOrEqual(navBox.x - 1);
      expect(bb.x + bb.width).toBeLessThanOrEqual(Math.min(navBox.x + navBox.width, w) + 1);
    }
  }
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.screenshot({ path: "test-results/shots/pc-condition.png", fullPage: true });
  await menu(page, "진료 준비").click();
  await page.screenshot({ path: "test-results/shots/pc-visit-prep.png", fullPage: true });
  await expectNoHorizontalOverflow(page);
  console.expectNone();
});
