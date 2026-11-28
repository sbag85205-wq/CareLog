/**
 * migration 13 — 다음 진료 병원명·진료과·시간 (PGlite, 가상 계정·가상 데이터)
 * 기존 다음 진료일 데이터 유지 · 환자 본인/담당 의료진만 · 체험 방문자끼리 분리 · 다른 칸은 여전히 못 바꿈 · 되돌리기
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { as, createTestDb, expectFail, MIGRATIONS_DIR, migrationFiles, signInAnonymously, signUp } from "./support/db";

type U = { id: string; email?: string; anonymous?: boolean };
let db: PGlite;
let A: U, B: U, staffA: U, guardian: U;
let pidA: string, pidB: string;
const SET = "update public.patients set next_visit_date = $2, next_visit_hospital = $3, next_visit_department = $4, next_visit_time = $5 where id = $1 returning id";
const row = async (u: U, pid: string) =>
  (
    await as<{ next_visit_date: string | null; next_visit_hospital: string | null; next_visit_department: string | null; next_visit_time: string | null }>(
      db,
      u,
      "select next_visit_date::text, next_visit_hospital, next_visit_department, next_visit_time::text from public.patients where id = $1",
      [pid],
    )
  )[0];

beforeAll(async () => {
  db = await createTestDb();
  A = await signUp(db, "visit-a@example.test");
  B = await signUp(db, "visit-b@example.test");
  staffA = await signUp(db, "visit-staff@example.test");
  guardian = await signUp(db, "visit-guardian@example.test");
  await as(db, "service_role", "select private.admin_set_role($1, 'staff')", [staffA.id]);
  await as(db, "service_role", "select private.admin_set_role($1, 'guardian')", [guardian.id]);
  const issue = async (u: U, name: string) =>
    (await as<{ id: string }>(db, "service_role", "insert into public.patients (profile_id, display_name) values ($1, $2) returning id", [u.id, name]))[0].id;
  pidA = await issue(A, "환자A (가상)");
  pidB = await issue(B, "환자B (가상)");
  await as(db, "service_role", "insert into public.staff_assignments (patient_id, staff_id) values ($1, $2)", [pidA, staffA.id]);
  const inv = (await as<{ j: { token: string } }>(db, A, `select public.invite_guardian($1, $2, '{records}') j`, [pidA, guardian.email]))[0].j;
  await as(db, guardian, "select public.accept_guardian_invitation($1)", [inv.token]);
});

describe("다음 진료 병원명·진료과·시간", () => {
  it("환자 본인이 날짜·병원·진료과·시간을 저장하고 다시 읽음, 날짜만 바꿔도 나머지는 유지", async () => {
    expect(await as(db, A, SET, [pidA, "2026-11-30", "(가상) 구름대학병원", "소화기내과", "14:00"])).toHaveLength(1);
    expect(await row(A, pidA)).toEqual({
      next_visit_date: "2026-11-30",
      next_visit_hospital: "(가상) 구름대학병원",
      next_visit_department: "소화기내과",
      next_visit_time: "14:00:00",
    });
    await as(db, A, "update public.patients set next_visit_date = '2026-12-02' where id = $1", [pidA]);
    expect(await row(A, pidA)).toMatchObject({ next_visit_date: "2026-12-02", next_visit_hospital: "(가상) 구름대학병원" });
  });

  it("날짜만 쓰던 기존 방식도 그대로 (새 칸은 비어 있음)", async () => {
    expect(await as(db, B, "update public.patients set next_visit_date = '2026-12-10' where id = $1 returning id", [pidB])).toHaveLength(1);
    expect(await row(B, pidB)).toEqual({ next_visit_date: "2026-12-10", next_visit_hospital: null, next_visit_department: null, next_visit_time: null });
  });

  it("다른 환자·보호자는 바꿀 수 없고, 담당 의료진은 기존처럼 가능", async () => {
    expect(await as(db, A, SET, [pidB, "2026-12-01", "(가상) 남의 병원", "내과", null])).toEqual([]);
    expect(await as(db, guardian, SET, [pidA, "2026-12-01", "(가상) 보호자", "내과", null])).toEqual([]);
    expect((await row(B, pidB)).next_visit_hospital).toBeNull();
    expect(await as(db, staffA, "update public.patients set next_visit_department = '내과' where id = $1 returning id", [pidA])).toHaveLength(1);
  });

  it("빈 문자열·앞뒤 공백·너무 긴 값은 거부, 이름 등 다른 칸은 여전히 못 바꿈", async () => {
    expect(await expectFail(as(db, A, "update public.patients set next_visit_hospital = '' where id = $1", [pidA]))).toMatch(/check constraint/);
    expect(await expectFail(as(db, A, "update public.patients set next_visit_hospital = ' 병원' where id = $1", [pidA]))).toMatch(/check constraint/);
    expect(await expectFail(as(db, A, "update public.patients set next_visit_department = $2 where id = $1", [pidA, "과".repeat(31)]))).toMatch(/check constraint/);
    expect(await expectFail(as(db, A, "update public.patients set display_name = '바꿈' where id = $1", [pidA]))).toMatch(/permission denied/);
  });

  it("체험 방문자: 자기 체험 환자의 일정만, 다른 방문자 것은 못 바꿈", async () => {
    const v1 = await signInAnonymously(db);
    const v2 = await signInAnonymously(db);
    const p1 = (await as<{ j: { patient_id: string } }>(db, v1, "select public.start_trial() j"))[0].j.patient_id;
    const p2 = (await as<{ j: { patient_id: string } }>(db, v2, "select public.start_trial() j"))[0].j.patient_id;
    expect(await as(db, v1, SET, [p1, "2026-11-30", "(체험) 가상병원", "정형외과", "10:30"])).toHaveLength(1);
    expect(await as(db, v1, SET, [p2, "2026-11-30", "(체험) 침입", "내과", null])).toEqual([]);
    expect(await as(db, v2, "select next_visit_hospital from public.patients where id = $1", [p1])).toEqual([]);
    expect((await row(v2, p2)).next_visit_hospital).toBeNull();
  });
});

describe("되돌리기 (migration 13)", () => {
  it("새 칸만 사라지고 다음 진료일·다른 데이터는 그대로", async () => {
    const fresh = await createTestDb({ migrations: false });
    const files = migrationFiles();
    for (const f of files.filter((x) => x < "20261128090000")) await fresh.exec(readFileSync(path.join(MIGRATIONS_DIR, f), "utf8"));
    const cols = async () =>
      (
        await fresh.query<{ v: string }>(
          "select string_agg(column_name||':'||data_type, ',' order by column_name) v from information_schema.columns where table_schema='public' and table_name='patients'",
        )
      ).rows[0].v;
    const before = await cols();
    const u = await signUp(fresh, "rb13@example.test");
    const pid = (await as<{ id: string }>(fresh, "service_role", "insert into public.patients (profile_id, display_name, next_visit_date) values ($1, '(가상) 유지', '2026-12-03') returning id", [u.id]))[0].id;

    for (const f of files.filter((x) => x >= "20261128090000")) await fresh.exec(readFileSync(path.join(MIGRATIONS_DIR, f), "utf8"));
    expect((await fresh.query<{ d: string }>("select next_visit_date::text d from public.patients where id = $1", [pid])).rows[0].d).toBe("2026-12-03");
    await as(fresh, u, "update public.patients set next_visit_hospital = '(가상) 병원' where id = $1", [pid]);
    await fresh.exec(readFileSync(path.resolve(__dirname, "../rollback/20261128_down_13.sql"), "utf8"));

    expect(await cols()).toBe(before);
    expect((await fresh.query<{ d: string }>("select next_visit_date::text d from public.patients where id = $1", [pid])).rows[0].d).toBe("2026-12-03");
    await fresh.close();
  });
});
