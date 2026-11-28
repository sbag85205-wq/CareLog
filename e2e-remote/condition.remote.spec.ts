/**
 * migration 14 실제 DB(carelog-dev) 검증 — 내 컨디션 관리 · 컨디션 기록 삭제는 본인만
 * 임시 가상 계정·익명 체험 방문자만 만들고 끝나면 삭제
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { todayISO } from "../src/lib/date";
import { admin, cleanup, fillCondition, menu, patientLogin, provisionMember, provisionPatient, PUB, shot, URL, userSession } from "./support";

test.describe.configure({ mode: "serial" });
const anonIds = new Set<string>();
const visitors: SupabaseClient[] = [];

test.afterAll(async () => {
  for (const c of visitors) await c.rpc("end_trial").then(() => undefined, () => undefined);
  for (const id of anonIds) {
    const { data } = await admin.auth.admin.getUserById(id);
    if (!data?.user?.is_anonymous) continue; // 이 테스트가 만든 익명 계정만
    await admin.from("patients").delete().eq("profile_id", id);
    await admin.auth.admin.deleteUser(id);
  }
  await cleanup();
});

const upsert = (c: SupabaseClient, pid: string, date: string) =>
  c.rpc("upsert_health_record", {
    p_patient_id: pid,
    p_record_date: date,
    p_condition: 3,
    p_pain: 2,
    p_fatigue: 2,
    p_sleep: 3,
    p_meal_intake: 50,
    p_digestion: "normal",
    p_symptoms: [],
    p_memo: "(가상) 검증",
  });

test("1. DB: 본인 기록만 삭제, 다른 환자·보호자·다른 체험 방문자는 0행", async () => {
  const A = await provisionPatient("컨디션 A");
  const B = await provisionPatient("컨디션 B");
  const G = await provisionMember("컨디션 보호자", "guardian");
  const a = await userSession(A.email, A.password);
  const b = await userSession(B.email, B.password);
  const g = await userSession(G.email, G.password);
  const rec = await upsert(a, A.pid, todayISO());
  expect(rec.error).toBeNull();
  const id = (rec.data as { id: string }).id;
  expect((await b.from("health_records").delete().eq("id", id).select("id")).data).toEqual([]);
  expect((await g.from("health_records").delete().eq("id", id).select("id")).data).toEqual([]);
  expect((await admin.from("health_records").select("id").eq("id", id)).data).toHaveLength(1);
  expect((await a.from("health_records").delete().eq("id", id).select("id")).data).toEqual([{ id }]);
  expect((await admin.from("health_records").select("id").eq("id", id)).data).toEqual([]);

  const mk = async () => {
    const c = createClient(URL, PUB, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await c.auth.signInAnonymously();
    if (error) throw new Error("익명 로그인 실패");
    anonIds.add(data.user!.id);
    visitors.push(c);
    return { c, pid: ((await c.rpc("start_trial")).data as { patient_id: string }).patient_id };
  };
  const v1 = await mk();
  const v2 = await mk();
  const r2 = (await v2.c.from("health_records").select("id").eq("patient_id", v2.pid)).data!;
  expect(r2.length).toBeGreaterThan(0);
  expect((await v1.c.from("health_records").delete().eq("id", r2[0].id).select("id")).data).toEqual([]);
  expect((await v2.c.from("health_records").delete().eq("id", r2[0].id).select("id")).data).toHaveLength(1);
});

test("2. 화면: 빈 상태(구름) → 기록하기 → 그래프·요약 → 수정 → 삭제 → 새로고침 유지", async ({ page }) => {
  const P = await provisionPatient("컨디션 화면");
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await patientLogin(page, P);
  await menu(page, "내 컨디션 관리").click();
  await expect(page.getByLabel("컨디션 기록 없음")).toContainText("아직 컨디션 기록이 없어요");
  await page.getByRole("button", { name: "컨디션 기록하기" }).first().click();
  let dlg = page.getByRole("dialog", { name: "컨디션 기록하기" });
  await fillCondition(dlg, 2);
  await dlg.getByRole("textbox", { name: "메모" }).fill("(가상) 실제 DB 메모");
  await dlg.getByRole("button", { name: "기록 저장" }).click();
  await expect(dlg).toHaveCount(0);
  await expect(page.getByTestId("condition-chart").locator(".recharts-line-dots circle").first()).toBeVisible(); // 기록 1일 = 점 하나
  await expect(page.getByLabel("최근 14일 컨디션 요약")).toContainText("1/ 14일");
  await expect(page.getByLabel("선택한 날의 컨디션 기록")).toContainText("(가상) 실제 DB 메모");
  await shot(page, "real-condition");

  await page.getByRole("button", { name: "이 날짜 기록 수정" }).click();
  dlg = page.getByRole("dialog", { name: "컨디션 기록하기" });
  await dlg.getByRole("group", { name: "오늘 컨디션" }).getByRole("button", { name: /^5점/ }).click();
  await dlg.getByRole("button", { name: "기록 수정" }).click();
  await expect(dlg).toHaveCount(0);
  await page.reload({ waitUntil: "networkidle" });
  await menu(page, "내 컨디션 관리").click();
  await expect(page.getByRole("list", { name: "날짜별 컨디션 기록 목록" }).getByRole("button").first()).toHaveAccessibleName(/컨디션 5점/);
  const row = (await admin.from("health_records").select("condition, memo").eq("patient_id", P.pid).single()).data;
  expect(row).toEqual({ condition: 5, memo: "(가상) 실제 DB 메모" });

  await page.getByLabel("선택한 날의 컨디션 기록").getByRole("button", { name: "삭제" }).click();
  await page.getByRole("dialog", { name: "컨디션 기록 삭제" }).getByRole("button", { name: "기록 삭제" }).click();
  await expect(page.getByLabel("컨디션 기록 없음")).toBeVisible();
  await page.reload({ waitUntil: "networkidle" });
  await menu(page, "내 컨디션 관리").click();
  await expect(page.getByLabel("컨디션 기록 없음")).toBeVisible();
  expect((await admin.from("health_records").select("id").eq("patient_id", P.pid)).data).toEqual([]);
  await menu(page, "진료 준비").click();
  await expect(page.getByRole("button", { name: /최근 2주 컨디션 요약/ })).toHaveCount(0);
  expect(errors).toEqual([]);
});
