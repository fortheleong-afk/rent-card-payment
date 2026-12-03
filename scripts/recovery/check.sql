select id as app_id, contract_file_path as object_path from public.rent_applications \gset
begin;
select set_config('drill.app', :'app_id', true), set_config('drill.path', :'object_path', true);
set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);
do $$ begin
  if (select count(id) from public.rent_applications where status='approved') <> 1
     or (select count(*) from storage.objects where name=current_setting('drill.path')) <> 1
     or (select count(*) from public.application_status_history where application_id=current_setting('drill.app')::uuid) <> 2 then
    raise exception 'Owner restore check failed';
  end if;
end $$;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000002', true);
do $$ begin
  if exists(select id from public.rent_applications) or exists(select from storage.objects)
     or exists(select from public.application_status_history) then
    raise exception 'Unexpected visibility for other tenant';
  end if;
end $$;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000003', true);
select set_config('request.jwt.claims', '{"aal":"aal2","session_id":"recovery-drill"}', true);
do $$ declare app uuid:=current_setting('drill.app')::uuid;
begin
  if public.admin_application_detail(app)->>'id' is distinct from app::text then raise exception 'Missing reviewer detail'; end if;
  perform public.authorize_application_access(app, 'preview');
  if not exists(select from storage.objects where name=current_setting('drill.path')) then raise exception 'Missing reviewer file'; end if;
end $$;
reset role;
-- Simulate a job that pre-dates switching to QA mode.
insert into divercity_private.review_email_outbox(application_id, recipient_id, status)
values (:'app_id','10000000-0000-0000-0000-000000000002','rejected');
set local role service_role;
do $$ declare job record;
begin
  if exists(select from public.claim_review_emails()) then raise exception 'Global delivery active during QA'; end if;
  select * into strict job from public.claim_scoped_review_emails(true);
  if job.email is distinct from 'tenant@example.org' or job.review_status <> 'approved' then raise exception 'Wrong QA job'; end if;
  perform public.finish_review_email(job.id,job.lease_id,'accepted');
  if exists(select from public.claim_scoped_review_emails(true)) then raise exception 'Duplicate QA delivery'; end if;
end $$;
reset role;
do $$ begin
  if (select attempts from divercity_private.review_email_outbox where status='rejected') is distinct from 0 then
    raise exception 'QA consumed an unrelated retry';
  end if;
  if exists(select from public.payment_orders) then raise exception 'Unexpected payment order'; end if;
end $$;
rollback;
