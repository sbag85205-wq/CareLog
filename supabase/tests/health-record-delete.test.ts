/**
 * migration 14 — 컨디션 기록 삭제: 환자 본인만 (PGlite, 가상 계정·가상 데이터)
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { as, createTestDb, MIGRATIONS_DIR, migrationFiles, signInAnonymously, signUp } from "./support/db";

type U = { id: string; email?: string; anonymous?: boolean };
let db: PGlite;
let A: U, B: U, staffA: U, guardian: U;
let pidA: string;

const record = async (u: U, pid: string, date: string) =>
  (
    await as<{ id: string }>(
      db,
      u,
      "select (public.upsert_health_record($1, $2::date, 4::smallint, 2::smallint, 3::smallint, 3::smallint, 50::smallint, 'normal'::public.digestion, '{}', '(가상) 메모')).id id",
      [pid, date],
    )
  )[0].id;
const del = (u: U, id: string) => as(db, u, "delete from public.health_records where id = $1 returning id", [id]);
const exists = async (id: string) => (await as<{ n: number }>(db, "superuser", "select count(*)::int n from public.health_records where id = $1", [id]))[0].n === 1;

beforeAll(async () => {
  db = await createTestDb();
  A = await signUp(db, "hdel-a@example.test");
  B = await signUp(db, "hdel-b@example.test");
  staffA = await signUp(db, "hdel-staff@example.test");
  guardian = await signUp(db, "hdel-guardian@example.test");
  await as(db, "service_role", "select private.admin_set_role($1, 'staff')", [staffA.id]);
  await as(db, "service_role", "select private.admin_set_role($1, 'guardian')", [guardian.id]);
  const issue = async (u: U, name: string) =>
    (await as<{ id: string }>(db, "service_role", "insert into public.patients (profile_id, display_name) values ($1, $2) returning id", [u.id, name]))[0].id;
  pidA = await issue(A, "환자A (가상)");
  await issue(B, "환자B (가상)");
  await as(db, "service_role", "insert into public.staff_assignments (patient_id, staff_id) values ($1, $2)", [pidA, staffA.id]);
  const inv = (await as<{ j: { token: string } }>(db, A, `select public.invite_guardian($1, $2, '{records}') j`, [pidA, guardian.email]))[0].j;
  await as(db, guardian, "select public.accept_guardian_invitation($1)", [inv.token]);
});

describe("컨디션 기록 삭제", () => {
  it("환자 본인은 자기 기록을 삭제, 같은 날짜에 다시 기록 가능", async () => {
    const id = await record(A, pidA, "2026-11-20");
    expect(await del(A, id)).toHaveLength(1);
    expect(await exists(id)).toBe(false);
    expect(await record(A, pidA, "2026-11-20")).toBeTruthy();
  });

  it("다른 환자·보호자(기록 공유 받음)·담당 의료진은 삭제 불가 (0행, 기록 그대로)", async () => {
    const id = await record(A, pidA, "2026-11-21");
    for (const u of [B, guardian, staffA]) expect(await del(u, id)).toEqual([]);
    expect(await exists(id)).toBe(true);
    // 보호자·의료진은 여전히 읽을 수 있음 (기존 공유 규칙)
    expect(await as(db, guardian, "select id from public.health_records where id = $1", [id])).toHaveLength(1);
  });

  it("체험 방문자: 자기 체험 기록만 삭제, 다른 방문자 기록은 불가", async () => {
    const v1 = await signInAnonymously(db);
    const v2 = await signInAnonymously(db);
    const p1 = (await as<{ j: { patient_id: string } }>(db, v1, "select public.start_trial() j"))[0].j.patient_id;
    await as(db, v2, "select public.start_trial()");
    const ids = (await as<{ id: string }>(db, v1, "select id from public.health_records where patient_id = $1", [p1])).map((r) => r.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(await del(v2, ids[0])).toEqual([]);
    expect(await del(v1, ids[0])).toHaveLength(1);
  });
});

describe("되돌리기 (migration 14)", () => {
  it("삭제 권한만 사라지고 기록은 그대로", async () => {
    const fresh = await createTestDb({ migrations: false });
    for (const f of migrationFiles()) await fresh.exec(readFileSync(path.join(MIGRATIONS_DIR, f), "utf8"));
    const u = await signUp(fresh, "rb14@example.test");
    const pid = (await as<{ id: string }>(fresh, "service_role", "insert into public.patients (profile_id, display_name) values ($1, '(가상)') returning id", [u.id]))[0].id;
    await as(fresh, u, "select public.upsert_health_record($1, '2026-11-22'::date, 3::smallint, 1::smallint, 3::smallint, 3::smallint, 50::smallint, 'normal'::public.digestion, '{}', '')", [pid]);
    await fresh.exec(readFileSync(path.resolve(__dirname, "../rollback/20261129_down_14.sql"), "utf8"));
    const err = await as(fresh, u, "delete from public.health_records where patient_id = $1", [pid]).then(() => "", (e: Error) => e.message);
    expect(err).toMatch(/permission denied/);
    expect((await fresh.query<{ n: number }>("select count(*)::int n from public.health_records where patient_id = $1", [pid])).rows[0].n).toBe(1);
    await fresh.close();
  });
});
