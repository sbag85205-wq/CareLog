/**
 * UI·UX 개선 (Soft Glass 유지) — 공개 데모, 가상 데이터
 * 홈 한눈에·복용 체크 접기 · 약 검색 상세 필터 · 내 몸의 반응 약별/타임라인 · 진료 준비 핵심·접기
 * (함께 보기 단계별 흐름은 demo-regression 의 데모 E 에서 확인)
 */
import { expect, test, type Page } from "@playwright/test";
import { expectNoHorizontalOverflow, menu, openApp, trackConsoleErrors } from "./helpers";

const dialog = (page: Page) => page.getByRole("dialog");

test("홈: 히어로 · 오늘 한눈에 · 복용 체크만 (목록·빠른 찾기는 각 화면으로), 복용 체크 접기(새로고침 후에도 기억)", async ({ page }) => {
  const console = trackConsoleErrors(page);
  await openApp(page);
  const glance = page.getByRole("region", { name: "오늘 한눈에" });
  await expect(glance.getByRole("button", { name: "지금 복용 중 6개" })).toBeVisible();
  await expect(glance.getByRole("button", { name: "오늘 복용 체크 0 / 5" })).toBeVisible();
  await expect(glance.getByRole("button", { name: /^진료 때 물어볼 질문 \d+개$/ })).toBeVisible();

  // 홈에서 뺀 영역 (각각 나의 약 기록 · 내 몸의 반응 · 진료 준비에서)
  for (const name of ["빠르게 다시 찾기", "지금 복용 중", "최근 기록한 경험", "최근 등록한 약", "다음 진료 준비"])
    await expect(page.getByRole("region", { name, exact: true })).toHaveCount(0);
  // 지금 복용 중 → 나의 약 기록 (복용 중 조건)
  await glance.getByRole("button", { name: "지금 복용 중 6개" }).click();
  await expect(page.getByLabel("적용한 조건").getByRole("button", { name: "조건 빼기: 지금 복용 중" })).toBeVisible();
  await menu(page, "홈").click();

  // 오늘 복용 체크: 기록 → 요약 갱신 → 접어도 요약은 보임 → 새로고침 후에도 접힘
  const check = page.getByLabel("오늘 복용 체크", { exact: true });
  await check.getByLabel("복용 체크: 가상혈압정5밀리그램").getByRole("button", { name: "아침 · 기록 없음" }).click();
  await expect(glance.getByRole("button", { name: "오늘 복용 체크 1 / 5" })).toBeVisible();
  const toggle = check.getByRole("button", { name: /^오늘 복용 체크/ });
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(check.getByText("시간대 1 / 5 기록")).toBeVisible();
  await expect(check.getByLabel("복용 체크: 가상혈압정5밀리그램")).toBeHidden();
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByLabel("오늘 복용 체크", { exact: true }).getByRole("button", { name: /^오늘 복용 체크/ })).toHaveAttribute("aria-expanded", "false");
  await expectNoHorizontalOverflow(page);
  console.expectNone();
});

test("나의 약 기록: 찾기 조건 기본 펼침(약 종류·경험·복용 상태·진료과·날짜·★), 접기, 조건 칩으로 빼기, 보기별 개수", async ({ page }) => {
  const console = trackConsoleErrors(page);
  await openApp(page);
  await menu(page, "나의 약 기록").click();
  const filterBtn = page.getByRole("button", { name: "조건 접기" });
  await expect(filterBtn).toHaveAttribute("aria-expanded", "true");
  for (const g of ["약 종류", "복용 경험 태그", "복용 상태", "진료과"]) await expect(page.getByRole("group", { name: g })).toBeVisible();
  await expect(page.getByLabel("등록한 달")).toBeVisible();
  await expect(page.getByRole("switch", { name: "★ 보관한 약·기록만" })).toBeVisible();
  await expect(page.getByText("약 종류로 찾기")).toBeVisible();
  await expect(page.getByText("경험으로 찾기")).toBeVisible();
  await page.getByRole("group", { name: "약 종류" }).getByRole("button", { name: "진통·해열제" }).click();
  await page.getByRole("group", { name: "진료과" }).getByRole("button", { name: "정형외과" }).click();
  const applied = page.getByLabel("적용한 조건");
  await expect(applied.getByRole("button", { name: /^조건 빼기:/ })).toHaveCount(2);
  await expect(page.getByRole("group", { name: "보는 방법" }).getByRole("button", { name: "약별로 1" })).toBeVisible();
  await filterBtn.click(); // 접어도 조건은 칩으로 보임
  await expect(page.getByRole("group", { name: "약 종류" })).toBeHidden();
  await page.getByRole("button", { name: "조건 펼치기" }).click();
  // 경험으로 찾기 + 약 종류 함께
  await page.getByRole("group", { name: "복용 경험 태그" }).getByRole("button", { name: "속쓰림" }).click();
  await expect(applied.getByRole("button", { name: "조건 빼기: 속쓰림" })).toBeVisible();
  await applied.getByRole("button", { name: "조건 빼기: 속쓰림" }).click();
  await applied.getByRole("button", { name: "조건 빼기: 정형외과" }).click();
  await expect(page.getByRole("group", { name: "보는 방법" }).getByRole("button", { name: "약별로 4" })).toBeVisible();
  await page.getByLabel("제품명·성분으로 찾기").fill("이부펜");
  await expect(page.getByRole("region", { name: "찾은 약" }).getByRole("heading", { name: "찾은 약 · 1개" })).toBeVisible();
  await page.getByRole("button", { name: "검색어 지우기" }).click();
  await applied.getByRole("button", { name: "조건 지우기" }).click();
  await expect(applied).toHaveCount(0);
  await expectNoHorizontalOverflow(page);
  console.expectNone();
});

test("내 몸의 반응: 약별 요약(펼치면 날짜별) · 날짜별 타임라인(달마다) · 묶음 필터", async ({ page }) => {
  const console = trackConsoleErrors(page);
  await openApp(page);
  await menu(page, "내 몸의 반응").click();
  const summary = page.getByRole("region", { name: "약별 요약" });
  const pain = summary.getByLabel("약별 요약: 가상진통정500밀리그램");
  await expect(pain.getByText(/^경험 2건/)).toBeVisible(); // 같은 품목기준코드 두 번 등록 → 한 묶음
  const timeline = pain.getByRole("list", { name: "가상진통정500밀리그램 날짜별 경험" });
  await expect(timeline).toBeHidden();
  await pain.getByRole("button", { name: "날짜별 기록 보기" }).click();
  await expect(timeline.getByRole("listitem")).toHaveCount(2);
  // 처방 전체 기록은 따로 묶이고 원인 미확인 안내
  await expect(
    summary
      .getByLabel(/약별 요약: .*함께 먹은 약 전체/)
      .first()
      .getByText("어느 약 때문인지는 확인되지 않은 기록이에요"),
  ).toBeVisible();

  await page.getByRole("group", { name: "경험 묶음" }).getByRole("button", { name: "복용 후 불편" }).click();
  await expect(summary.getByLabel("약별 요약: 가상진통정500밀리그램")).toHaveCount(0); // 불편 기록 없음
  await expect(summary.getByLabel("약별 요약: 가상이부펜정200밀리그램")).toBeVisible();

  await page.getByRole("group", { name: "보는 방법" }).getByRole("button", { name: "날짜별 타임라인" }).click();
  const tl = page.getByLabel("날짜별 타임라인");
  await expect(tl.getByRole("heading", { level: 3, name: /^\d{4}년 \d{1,2}월$/ }).first()).toBeVisible();
  await expect(tl.getByLabel(/^경험: /).first()).toBeVisible();
  await expectNoHorizontalOverflow(page);
  console.expectNone();
});

test("진료 준비: 핵심 정보 한 장 + 상세 섹션 접기·펼치기", async ({ page }) => {
  const console = trackConsoleErrors(page);
  await openApp(page);
  await menu(page, "진료 준비").click();
  const key = page.getByRole("region", { name: "진료 핵심 정보" });
  await expect(key.getByText("지금 복용 중 3개")).toBeVisible();
  await expect(key.getByText(/^기억해 둔 불편 경험 \d+건$/)).toBeVisible();
  await expect(key.getByText(/경험했다고 기록함/)).toBeVisible();
  await expect(key.getByRole("button", { name: "진료용 요약 열기" })).toBeVisible();

  // 기본: 복용 중·불편 경험은 펼침, 이전 처방·2주 요약은 접힘
  await expect(page.getByRole("button", { name: /^현재 복용 중이라고 기록한 약/ })).toHaveAttribute("aria-expanded", "true");
  const history = page.getByRole("button", { name: /^진료 때 보여주기 · 이전 처방 이력/ });
  await expect(history).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("button", { name: /^최근 2주 컨디션 요약/ })).toHaveAttribute("aria-expanded", "false");
  await history.click();
  // 최근 4건만 보여 줌 (가장 오래된 이비인후과 처방은 진료 핵심의 '최근 처방'이 아님)
  await page
    .getByRole("region", { name: "진료 때 보여주기 · 이전 처방 이력" })
    .getByRole("button", { name: /처방 · 정형외과 · 약 2개$/ })
    .click();
  await expect(page.getByRole("dialog", { name: "진료 때 보여주기" })).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "닫기" }).click();

  await key.getByRole("button", { name: "최근 처방 보여주기" }).click();
  await expect(page.getByRole("dialog", { name: "진료 때 보여주기" })).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "닫기" }).click();
  await key.getByRole("button", { name: "진료용 요약 열기" }).click();
  await expect(page.getByRole("dialog", { name: "진료용 요약" }).getByRole("button", { name: "인쇄 또는 PDF로 저장" })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  console.expectNone();
});

test("[PC] 개선한 화면들 가로 넘침 없음 · 홈 한눈에 4칸", async ({ page }) => {
  const console = trackConsoleErrors(page);
  await openApp(page);
  await expect(page.getByRole("region", { name: "오늘 한눈에" }).getByRole("button")).toHaveCount(4);
  for (const m of ["나의 약 기록", "내 몸의 반응", "함께 보기", "진료 준비"]) {
    await menu(page, m).click();
    await expectNoHorizontalOverflow(page);
  }
  console.expectNone();
});

test("약 이름 직접 입력: 식약처에 없는 약도 이름만으로 등록, '직접 입력'으로 구분 (식약처 확인 약과 다름)", async ({ page }) => {
  const console = trackConsoleErrors(page);
  await openApp(page);
  await page.getByRole("button", { name: "약 등록하기" }).first().click();
  await page
    .getByRole("dialog", { name: "약 등록하기" })
    .getByRole("button", { name: /^약 이름 직접 검색/ })
    .click();
  const dlg = page.getByRole("dialog");
  await dlg.getByLabel("제품명 검색어").fill("없는가상약");
  await dlg.getByRole("button", { name: "식약처 제품 정보에서 찾기" }).click();
  const line = dlg.getByLabel("읽은 줄: 없는가상약");
  await expect(line.getByText("식약처 제품 정보에서 이 이름을 찾지 못했어요. 제품을 추측하지 않아요.")).toBeVisible();
  const save = dlg.getByRole("button", { name: /확인한 제품|제품을 골라/ });
  await expect(save).toBeDisabled();
  await line.getByRole("button", { name: "이름만 직접 입력해 등록" }).click();
  await expect(line.getByLabel("직접 입력할 약 이름")).toHaveValue("없는가상약");
  await line.getByLabel("직접 입력할 약 이름").fill("");
  await expect(dlg.getByText("직접 입력할 약 이름을 적어 주세요.")).toBeVisible();
  await expect(save).toBeDisabled();
  await line.getByLabel("직접 입력할 약 이름").fill("(가상) 집에 있던 연고");
  await line.getByLabel("직접 입력할 함량").fill("10g");
  const confirm = dlg.getByLabel("등록할 제품: (가상) 집에 있던 연고");
  await expect(confirm.getByText("직접 입력 · 식약처 확인 안 됨")).toBeVisible();
  await expect(confirm.getByText("미분류 · 확인 필요")).toBeVisible();
  await expect(save).toHaveText("확인한 제품 1개 등록");
  await save.click();
  await expect(dialog(page)).toHaveCount(0);

  const card = page.getByLabel("제품: (가상) 집에 있던 연고");
  await expect(card.getByText("직접 입력", { exact: true })).toBeVisible();
  await expect(card.getByText("미분류 · 확인 필요")).toBeVisible();
  await expect(page.getByLabel("기록 상세").getByText(/직접 입력으로 등록/)).toBeVisible();
  // 식약처 후보가 있을 때도 '목록에 없어요 · 이름만 직접 입력'을 고를 수 있음
  await page.getByRole("button", { name: "약 등록하기" }).first().click();
  await page
    .getByRole("dialog", { name: "약 등록하기" })
    .getByRole("button", { name: /^약 이름 직접 검색/ })
    .click();
  await dialog(page).getByLabel("제품명 검색어").fill("가상소화정");
  await dialog(page).getByRole("button", { name: "식약처 제품 정보에서 찾기" }).click();
  await dialog(page).getByRole("radio", { name: "목록에 없어요 · 이름만 직접 입력" }).check();
  await expect(dialog(page).getByLabel("직접 입력할 약 이름")).toHaveValue("가상소화정");
  await dialog(page).getByRole("radio", { name: "가상소화정 · 가상제약(주)" }).check();
  await dialog(page).getByRole("button", { name: "확인한 제품 1개 등록" }).click();
  await expect(page.getByLabel("제품: 가상소화정").getByText("식약처 확인")).toBeVisible();
  console.expectNone();
});
