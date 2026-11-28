/**
 * migration 13 실제 DB(carelog-dev) 검증 — 다음 진료 병원명·진료과·시간
 * 임시 가상 계정·익명 체험 방문자만 만들고 끝나면 삭제 (기존 계정·데이터는 건드리지 않음)
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { addDays, todayISO } from "../src/lib/date";
import { admin, cleanup, expectNoHorizontalOverflow, menu, patientLogin, provisionPatient, PUB, shot, URL, userSession, type VPatient } from "./support";

test.describe.configure({ mode: "serial" });

const anonIds = new Set<string>();
const visitors: SupabaseClient[] = [];
let A: VPatient, B: VPatient;

async function anonVisitor() {
  const c = createClient(URL, PUB, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await c.auth.signInAnonymously();
  if (error) throw new Error(`익명 로그인 실패: ${error.code ?? error.status ?? ""}`);
  anonIds.add(data.user!.id);
  visitors.push(c);
  return c;
}

test.afterAll(async () => {
  for (const c of visitors) await c.rpc("end_trial").then(() => undefined, () => undefined);
  await admin.rpc("svc_purge_expired_trials", { p_limit: 50 });
  for (const id of anonIds) {
    const { data } = await admin.auth.admin.getUserById(id);
    if (!data?.user?.is_anonymous) continue; // 이 테스트가 만든 익명 계정만
    await admin.from("patients").delete().eq("profile_id", id);
    await admin.auth.admin.deleteUser(id);
  }
  await cleanup();
});

test("1. DB: 본인만 병원·진료과·시간 저장, 다른 환자·다른 체험 방문자는 못 바꾸고 못 봄", async () => {
  A = await provisionPatient("진료일정 A");
  B = await provisionPatient("진료일정 B");
  const a = await userSession(A.email, A.password);
  const b = await userSession(B.email, B.password);
  const date = addDays(todayISO(), 3);
  const up = await a
    .from("patients")
    .update({ next_visit_date: date, next_visit_hospital: "(가상) 구름대학병원", next_visit_department: "소화기내과", next_visit_time: "14:00" })
    .eq("id", A.pid)
    .select("next_visit_hospital, next_visit_department, next_visit_time");
  expect(up.error).toBeNull();
  expect(up.data).toEqual([{ next_visit_hospital: "(가상) 구름대학병원", next_visit_department: "소화기내과", next_visit_time: "14:00:00" }]);
  // 다른 환자: 0행 (RLS), 조회도 안 됨
  expect((await b.from("patients").update({ next_visit_hospital: "(가상) 침입" }).eq("id", A.pid).select("id")).data).toEqual([]);
  expect((await b.from("patients").select("next_visit_hospital").eq("id", A.pid)).data).toEqual([]);
  // 이름 등 다른 칸은 여전히 못 바꿈
  expect((await a.from("patients").update({ display_name: "바꿈" }).eq("id", A.pid)).error?.message).toMatch(/permission denied/);

  // 체험 방문자 두 명: 각자 자기 체험 환자만
  const v1 = await anonVisitor();
  const v2 = await anonVisitor();
  const p1 = ((await v1.rpc("start_trial")).data as { patient_id: string }).patient_id;
  const p2 = ((await v2.rpc("start_trial")).data as { patient_id: string }).patient_id;
  expect((await v1.from("patients").update({ next_visit_date: date, next_visit_hospital: "(체험) 가상병원" }).eq("id", p1).select("id")).data).toHaveLength(1);
  expect((await v1.from("patients").update({ next_visit_hospital: "(체험) 침입" }).eq("id", p2).select("id")).data).toEqual([]);
  expect((await v2.from("patients").select("next_visit_hospital").eq("id", p1)).data).toEqual([]);
  expect((await v2.from("patients").select("next_visit_hospital").eq("id", p2)).data).toEqual([{ next_visit_hospital: null }]);
});

test("2. 화면: 홈 '일정 등록' → 진료 준비 입력 → 홈에 같은 내용 → 새로고침·재로그인 후 유지 → 수정 반영", async ({ page, browser }) => {
  const P = await provisionPatient("진료일정 화면");
  const consoleErrors: string[] = [];
  page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
  await patientLogin(page, P);
  const hero = page.getByRole("region", { name: /그때 먹었던 약/ });
  await expect(hero.getByLabel("다음 진료", { exact: true })).toContainText("다음 진료 일정을 등록해 보세요.");
  await hero.getByRole("button", { name: "일정 등록" }).click();
  const form = page.getByRole("form", { name: "다음 진료 일정 입력" });
  await form.getByLabel("진료 날짜").fill(addDays(todayISO(), 2));
  await form.getByLabel("병원명 (선택)").fill("(가상) 구름대학병원");
  await form.getByLabel("진료과", { exact: true }).selectOption("이비인후과");
  await form.getByLabel("진료 시간 (선택)").fill("09:30");
  await form.getByRole("button", { name: "저장", exact: true }).click();
  const card = page.getByLabel("다음 진료", { exact: true });
  await expect(card).toContainText("(가상) 구름대학병원 · 이비인후과");
  await expect(card).toContainText("오전 9시 30분");
  await expect(card).toContainText("진료가 2일 남았어요");
  await shot(page, "real-visit");

  await menu(page, "홈").click();
  const heroVisit = hero.getByRole("button", { name: /^다음 진료 / });
  await expect(heroVisit).toContainText("(가상) 구름대학병원 이비인후과 진료가 2일 남았어요.");
  await page.reload({ waitUntil: "networkidle" });
  await expect(heroVisit).toContainText("(가상) 구름대학병원 이비인후과");
  await shot(page, "real-home");
  await expectNoHorizontalOverflow(page);

  // 다른 브라우저(재로그인)에서도 같은 값 → 수정하면 홈에 반영
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: "ko-KR", timezoneId: "Asia/Seoul" });
  const p2 = await ctx.newPage();
  await patientLogin(p2, P);
  const hero2 = p2.getByRole("region", { name: /그때 먹었던 약/ }).getByRole("button", { name: /^다음 진료 / });
  await expect(hero2).toContainText("(가상) 구름대학병원 이비인후과");
  await hero2.click();
  await p2.getByRole("button", { name: "진료 일정 변경" }).click();
  await p2.getByRole("form", { name: "다음 진료 일정 입력" }).getByLabel("진료과", { exact: true }).selectOption("내과");
  await p2.getByRole("form", { name: "다음 진료 일정 입력" }).getByRole("button", { name: "저장", exact: true }).click();
  await expect(p2.getByLabel("다음 진료", { exact: true })).toContainText("(가상) 구름대학병원 · 내과");
  await menu(p2, "홈").click();
  await expect(hero2).toContainText("(가상) 구름대학병원 내과 진료가 2일 남았어요.");
  await p2.screenshot({ path: "test-results/shots/real-pc-home.png", fullPage: true });
  await ctx.close();
  const row = (await admin.from("patients").select("next_visit_department, next_visit_time").eq("id", P.pid).single()).data;
  expect(row).toEqual({ next_visit_department: "내과", next_visit_time: "09:30:00" });
  expect(consoleErrors).toEqual([]);
});
