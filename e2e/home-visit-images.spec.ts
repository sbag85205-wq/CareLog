/**
 * 홈 간소화 · 다음 진료(병원·진료과·시간) 홈↔진료 준비 연동 · 약 사진/기본 아이콘 — 공개 데모, 가상 데이터
 * 데모 약은 모두 가상 → 실제 제품 사진을 연결하지 않고 '체험용 가상 약' 아이콘
 */
import { expect, test, type Page } from "@playwright/test";
import { expectNoHorizontalOverflow, menu, openApp, trackConsoleErrors } from "./helpers";

const heroVisit = (page: Page) => page.getByRole("region", { name: /그때 먹었던 약/ }).getByRole("button", { name: /^다음 진료 / });

async function homeChecks(page: Page) {
  const hero = page.getByRole("region", { name: /그때 먹었던 약/ });
  await expect(hero.getByRole("button", { name: "약 등록하기" })).toBeVisible();
  await expect(hero.getByRole("button", { name: "내가 먹었던 약 찾기" })).toBeVisible();
  await expect(hero.getByText("나의 기록장")).toBeVisible();
  await expect(heroVisit(page)).toContainText("진료가 5일 남았어요."); // 데모 환자: 오늘 + 5일
  const glance = page.getByRole("region", { name: "오늘 한눈에" });
  await expect(glance.getByRole("button")).toHaveCount(4);
  await expect(page.getByLabel("오늘 복용 체크", { exact: true })).toBeVisible();
  // 홈 히어로 안 다음 진료 카드가 기록장 아래, 그림(노트·몽글)과 겹치지 않음
  const card = await heroVisit(page).boundingBox();
  const book = await hero.getByText("나의 기록장").boundingBox();
  expect(card!.y).toBeGreaterThan(book!.y);
  await expectNoHorizontalOverflow(page);
}

test("홈: 히어로 · 기록장 아래 다음 진료 · 요약 4칸 · 오늘 복용 체크", async ({ page }) => {
  const console = trackConsoleErrors(page);
  await openApp(page);
  await homeChecks(page);
  await page.screenshot({ path: "test-results/shots/m-home.png", fullPage: true });
  console.expectNone();
});

test("[PC] 홈: 같은 구성, 그림과 겹치지 않음", async ({ page }) => {
  const console = trackConsoleErrors(page);
  await openApp(page);
  await homeChecks(page);
  await page.screenshot({ path: "test-results/shots/pc-home.png", fullPage: true });
  console.expectNone();
});

for (const pc of [false, true])
  test(`${pc ? "[PC] " : ""}진료 준비: 날짜·병원·진료과(직접 입력)·시간 저장 → 홈에 같은 내용 → 새로고침 유지 → 지우면 안내`, async ({ page }) => {
    const console = trackConsoleErrors(page);
    await openApp(page);
    await heroVisit(page).click(); // 카드 → 진료 준비
    const card = page.getByLabel("다음 진료", { exact: true });
    await expect(card).toContainText("진료가 5일 남았어요");
    await card.getByRole("button", { name: "진료 일정 변경" }).click();
    const form = page.getByRole("form", { name: "다음 진료 일정 입력" });
    await form.getByLabel("병원명 (선택)").fill("(가상) 구름대학병원");
    await form.getByLabel("진료과", { exact: true }).selectOption({ label: "기타 · 직접 입력" });
    await form.getByLabel("진료과 직접 입력").fill("소화기내과");
    await form.getByLabel("진료 시간 (선택)").fill("14:00");
    await form.getByRole("button", { name: "저장", exact: true }).click();
    await expect(card).toContainText("오후 2시");
    await expect(card).toContainText("(가상) 구름대학병원 · 소화기내과");
    await expect(page.getByLabel("진료 핵심 정보")).toContainText("(가상) 구름대학병원 · 소화기내과");
    await page.screenshot({ path: `test-results/shots/${pc ? "pc" : "m"}-visit.png`, fullPage: true });

    await menu(page, "홈").click();
    await expect(heroVisit(page)).toContainText("(가상) 구름대학병원 소화기내과 진료가 5일 남았어요.");
    await expect(heroVisit(page)).toContainText("오후 2시");
    await page.reload({ waitUntil: "networkidle" });
    await expect(heroVisit(page)).toContainText("(가상) 구름대학병원 소화기내과");

    // 진료과를 목록에서 고르면 그대로, 날짜를 지우면 일정 전체가 지워지고 홈은 등록 안내
    await heroVisit(page).click();
    await page.getByRole("button", { name: "진료 일정 변경" }).click();
    await expect(form.getByLabel("진료과 직접 입력")).toHaveValue("소화기내과");
    await form.getByLabel("진료과", { exact: true }).selectOption("내과");
    await form.getByRole("button", { name: "저장", exact: true }).click();
    await expect(card).toContainText("(가상) 구름대학병원 · 내과");
    await card.getByRole("button", { name: "진료 일정 변경" }).click();
    await form.getByLabel("진료 날짜").fill("");
    await form.getByRole("button", { name: "저장", exact: true }).click();
    await expect(card).toContainText("아직 정하지 않았어요");
    await menu(page, "홈").click();
    const empty = page.getByLabel("다음 진료", { exact: true });
    await expect(empty).toContainText("다음 진료 일정을 등록해 보세요.");
    await empty.getByRole("button", { name: "일정 등록" }).click(); // 진료 준비에서 입력이 바로 열림
    await expect(page.getByRole("form", { name: "다음 진료 일정 입력" })).toBeVisible();
    await expectNoHorizontalOverflow(page);
    console.expectNone();
  });

test("약 사진: 가상 약은 실제 사진 대신 '체험용 가상 약' 아이콘 (목록·상세·처방별·복용 체크·내 몸의 반응·진료 준비·진료 때 보여주기)", async ({ page }) => {
  const console = trackConsoleErrors(page);
  const imageCalls: string[] = [];
  page.on("request", (r) => r.url().includes("/api/medications/image") && imageCalls.push(r.url()));
  await openApp(page);
  const virtual = /^체험용 가상 약 그림/;
  await expect(page.getByLabel("오늘 복용 체크", { exact: true }).getByRole("img", { name: virtual }).first()).toBeVisible();

  await menu(page, "나의 약 기록").click();
  const found = page.getByRole("region", { name: "찾은 약" });
  await expect(found.getByRole("img", { name: virtual }).first()).toBeVisible();
  await expect(found.locator("img")).toHaveCount(0); // 실제 사진 태그 없음
  await found.getByRole("button", { name: /^가상이부펜정200밀리그램 · / }).click();
  const detail = page.getByLabel("약 상세");
  await expect(detail.getByText("체험용 가상 약이에요. 실제 제품 사진이 아니에요.")).toBeVisible();
  await page.screenshot({ path: "test-results/shots/m-item-detail.png" });
  await detail.getByRole("button", { name: "목록으로" }).click();

  await page.getByRole("group", { name: "보는 방법" }).getByRole("button", { name: /^처방·등록별로/ }).click();
  // 목록 버튼 안 썸네일은 장식(이름은 버튼 글자로 읽힘) — 화면에는 보임
  await expect(page.locator('[data-drug-visual="virtual"]').first()).toBeVisible();
  await page.screenshot({ path: "test-results/shots/m-records-by-rx.png" });

  await menu(page, "내 몸의 반응").click();
  await expect(page.getByRole("region", { name: "약별 요약" }).getByRole("img", { name: virtual }).first()).toBeVisible();

  await menu(page, "진료 준비").click();
  await page.getByRole("button", { name: "최근 처방 보여주기" }).click();
  const show = page.getByLabel("진료 때 보여줄 내용");
  await expect(show.getByLabel(/^당시 약: /).first().getByRole("img", { name: virtual })).toBeVisible();
  await expect(show.getByText("복용 경험", { exact: true })).toBeVisible();
  await expect(show.getByText("물어볼 질문", { exact: true })).toBeVisible();
  await page.screenshot({ path: "test-results/shots/m-visit-show.png" });
  expect(imageCalls).toEqual([]); // 가상 약은 사진을 조회하지도 않음
  await expectNoHorizontalOverflow(page);
  console.expectNone();
});

for (const pc of [false, true])
  test(`${pc ? "[PC] " : ""}나의 약 기록: 들어오자마자 찾기 조건이 보이고, 약 사진 칸이 있는 목록`, async ({ page }) => {
    const console = trackConsoleErrors(page);
    await openApp(page);
    await menu(page, "나의 약 기록").click();
    await expect(page.getByRole("group", { name: "약 종류" })).toBeVisible();
    await expect(page.getByRole("region", { name: "찾은 약" }).locator("[data-drug-visual]").first()).toBeVisible();
    await page.screenshot({ path: `test-results/shots/${pc ? "pc" : "m"}-records.png`, fullPage: true });
    await expectNoHorizontalOverflow(page);
    console.expectNone();
  });
