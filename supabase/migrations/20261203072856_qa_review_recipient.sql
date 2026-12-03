begin;

-- Keep the QA identity fixed even if the account is deleted. A replacement
-- account with the same email must be selected explicitly.
alter table divercity_private.operating_settings add column qa_mail_user_id uuid,
  add constraint review_mail_single_scope check (qa_mail_user_id is null or not email_updates);

create or replace function divercity_private.enqueue_review_email()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.status is distinct from old.status and new.status in ('needs_changes','approved','rejected')
    and exists (select from divercity_private.operating_settings
                where email_updates or qa_mail_user_id = new.user_id) then
    insert into divercity_private.review_email_outbox(application_id, recipient_id, status)
    values (new.id, new.user_id, new.status);
  end if;
  return new;
end;
$$;

create function public.claim_scoped_review_emails(p_qa_only boolean)
returns table(id uuid, lease_id uuid, email text, application_id uuid, reference text, review_status text)
language sql security definer set search_path = ''
as $$
  with claim as (
    select q.id from divercity_private.review_email_outbox q
    cross join divercity_private.operating_settings s
    where q.accepted_at is null and q.attempts < 5 and q.next_attempt_at <= now()
      and ((p_qa_only and q.recipient_id = s.qa_mail_user_id)
        or (not p_qa_only and s.email_updates))
    order by q.next_attempt_at, q.id limit 5 for update of q skip locked
  ), jobs as (
    update divercity_private.review_email_outbox q
    set lease_id = gen_random_uuid(), attempts = q.attempts + 1, next_attempt_at = now() + interval '5 minutes'
    from claim where q.id = claim.id returning q.*
  )
  select j.id, j.lease_id, case when u.email_confirmed_at is not null then u.email::text end,
    j.application_id, a.application_number, j.status
  from jobs j join auth.users u on u.id = j.recipient_id
    join public.rent_applications a on a.id = j.application_id;
$$;
revoke all on function public.claim_scoped_review_emails(boolean) from public, anon, authenticated;
grant execute on function public.claim_scoped_review_emails(boolean) to service_role;

create or replace function public.claim_review_emails()
returns table(id uuid, lease_id uuid, email text, application_id uuid, reference text, review_status text)
language sql security invoker set search_path = ''
as $$ select * from public.claim_scoped_review_emails(false) $$;

commit;
