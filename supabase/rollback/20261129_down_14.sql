-- ============================================================================
-- 되돌리기: migration 14(컨디션 기록 삭제 권한) 제거 → migration 13 상태로
-- ⚠️ 별도 승인 후 사람이 직접 실행. 한 트랜잭션. 이미 삭제된 기록은 되돌아오지 않음(백업에서 복구)
-- 검증: supabase/tests/health-record-delete.test.ts 의 '되돌리기' 테스트
-- ============================================================================
begin;

drop policy if exists health_records_delete_self on public.health_records;
revoke delete on public.health_records from authenticated;

commit;
