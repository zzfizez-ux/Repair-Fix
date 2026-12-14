create schema if not exists rf_private;
revoke all on schema rf_private from public,anon,authenticated;
create table rf_private.editor_invites (
 email text primary key check(email=lower(trim(email))),
 issued_at timestamptz not null default now()
);
revoke all on table rf_private.editor_invites from public,anon,authenticated;
alter table rf_private.editor_invites enable row level security;
create or replace function public.rf_editor_access() returns boolean language plpgsql
security definer set search_path='' as $$
declare account uuid := auth.uid();
begin
 if account is null then return false; end if;
 if exists(select from public.editors where id=account) then return true; end if;
 delete from rf_private.editor_invites i using auth.users u
 where u.id=account and lower(u.email)=i.email
 and u.email_confirmed_at is not null and u.deleted_at is null
 and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<now())
 and exists(select from auth.identities a where a.user_id=u.id and a.provider='email');
 if not found then return false; end if;
 insert into public.editors(id) values(account) on conflict do nothing;
 return true;
end $$;
revoke all on function public.rf_editor_access() from public,anon;
grant execute on function public.rf_editor_access() to authenticated;
