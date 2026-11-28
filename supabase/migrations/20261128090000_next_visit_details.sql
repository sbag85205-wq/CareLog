-- ============================================================================
-- CareLog migration 13 — 다음 진료 일정에 병원명·진료과·진료 시간 추가
--
-- * 기존 migration(1~12)은 수정하지 않고 patients 에 칸 3개만 추가합니다.
--   - 기존 행은 모두 null 로 시작 — 기존 다음 진료일(next_visit_date)·다른 데이터는 바뀌지 않음
--   - 빈 값은 null (빈 문자열 금지), 길이 제한: 병원명 60자 · 진료과 30자
-- * 권한: 기존 next_visit_date 와 똑같이 '컬럼 단위' UPDATE 만 추가
--   - 어떤 행을 바꿀 수 있는지는 기존 RLS 정책 그대로 (환자 본인 patients_update_self · 담당 의료진 patients_update_staff)
--   - 체험 방문자도 자기 체험 환자 행만 (방문자끼리 분리 유지)
-- * 되돌리기: supabase/rollback/20261128_down_13.sql
-- ============================================================================

alter table public.patients
  add column next_visit_hospital text
    constraint patients_next_visit_hospital_chk check (next_visit_hospital is null or (char_length(next_visit_hospital) between 1 and 60 and next_visit_hospital = btrim(next_visit_hospital))),
  add column next_visit_department text
    constraint patients_next_visit_department_chk check (next_visit_department is null or (char_length(next_visit_department) between 1 and 30 and next_visit_department = btrim(next_visit_department))),
  add column next_visit_time time without time zone;

comment on column public.patients.next_visit_hospital is '다음 진료 병원명 (사용자 입력, 선택)';
comment on column public.patients.next_visit_department is '다음 진료 진료과 (사용자 입력, 선택)';
comment on column public.patients.next_visit_time is '다음 진료 시간 (선택, 한국 시간)';

grant update (next_visit_hospital, next_visit_department, next_visit_time) on public.patients to authenticated;
