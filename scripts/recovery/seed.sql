-- Synthetic identities in the disposable PostgreSQL cluster only.
insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data)
select id, label || '@example.org', now(), '{"full_name":"Sample Tenant","phone":"+12025550101"}'
from (values
  ('10000000-0000-0000-0000-000000000001'::uuid, 'tenant'),
  ('10000000-0000-0000-0000-000000000002'::uuid, 'other'),
  ('10000000-0000-0000-0000-000000000003'::uuid, 'reviewer')
) u(id, label);

alter table public.profiles disable trigger protect_profile_privileges;
update public.profiles set role='admin' where id='10000000-0000-0000-0000-000000000003';
alter table public.profiles enable trigger protect_profile_privileges;
update divercity_private.operating_settings set qa_mail_user_id='10000000-0000-0000-0000-000000000001';

begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);
select public.accept_site_terms('2026-11-09');
select (public.open_application_draft(false)).id as application_id \gset
select auth.uid() || '/' || :'application_id' || '/' || :'file_digest' || '.pdf' as object_path \gset
insert into storage.objects(bucket_id, name, metadata) values
  ('contract-documents', :'object_path', jsonb_build_object('size', :file_bytes, 'mimetype','application/pdf'));
select public.save_draft_with_schedule(:'application_id', 0,
  '{"address":"Sample Unit 1","contractStart":"2026-11-01","contractEnd":"2027-10-31","rent":"750000","landlordName":"QA Owner","bank":"신한은행","account":"0000001234"}',
  3, :'object_path', 'sample.pdf', true, '2026-12-01', '2026-12-05');
select public.submit_application_draft(:'application_id');
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000003', true);
select set_config('request.jwt.claims', '{"aal":"aal2","session_id":"recovery-drill"}', true);
select public.review_application(:'application_id', 'approved', '', 0);
commit;
