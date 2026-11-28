-- ============================================================================
-- CareLog migration 14 — 컨디션(건강) 기록 삭제: 환자 본인 기록만
--
-- * 기존 migration(1~13)은 수정하지 않고 권한·정책만 추가합니다. 테이블·데이터 변경 없음.
-- * 삭제는 환자 본인(private.is_patient_self)만 — 작성·수정 정책과 같은 조건
--   - 보호자·담당 의료진·관리자 화면·다른 환자·다른 체험 방문자는 삭제할 수 없음 (정책 없음 → 0행)
--   - health_records 를 참조하는 다른 표가 없어 연쇄 삭제 없음
-- * 되돌리기: supabase/rollback/20261129_down_14.sql
-- ============================================================================

grant delete on public.health_records to authenticated;

create policy health_records_delete_self on public.health_records for delete to authenticated
  using (private.is_patient_self(patient_id));
