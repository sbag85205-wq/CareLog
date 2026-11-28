-- ============================================================================
-- 되돌리기: migration 13(다음 진료 병원명·진료과·시간) 제거 → migration 12 상태로
-- ⚠️ 별도 승인 후 사람이 직접 실행. 한 트랜잭션 — 중간 실패 시 아무것도 바뀌지 않음
-- 입력해 둔 병원명·진료과·진료 시간만 사라지고, 다음 진료일(next_visit_date)과 다른 데이터는 그대로
-- 검증: supabase/tests/next-visit-details.test.ts 의 '되돌리기' 테스트
-- ============================================================================
begin;

revoke update (next_visit_hospital, next_visit_department, next_visit_time) on public.patients from authenticated;
alter table public.patients
  drop column if exists next_visit_time,
  drop column if exists next_visit_department,
  drop column if exists next_visit_hospital;

commit;
