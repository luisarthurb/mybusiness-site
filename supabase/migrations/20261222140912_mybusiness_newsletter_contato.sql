-- Os formulários antigos continuam aceitando apenas e-mail.
alter table mypan.mybusiness_subscribers
  add column full_name text check (char_length(full_name) between 1 and 100 and full_name !~ '[[:cntrl:]<>]'),
  add column mobile text,
  add column mobile_consent_at timestamptz,
  add column mobile_consent_version text,
  add constraint mybusiness_subscribers_mobile_consent check (
    (mobile is null and mobile_consent_at is null and mobile_consent_version is null)
    or (mobile is not null and mobile ~ '^\+55[1-9][0-9]9[0-9]{8}$' and mobile_consent_at is not null and mobile_consent_version is not null)
  );
revoke all on table mypan.mybusiness_subscribers from public, anon, authenticated;
alter table mypan.mybusiness_subscribers enable row level security;

create or replace function mypan.subscribe_mybusiness_newsletter(p_response jsonb)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_email text := lower(btrim(p_response ->> 'email'));
  v_interest text := nullif(btrim(p_response ->> 'interest'), '');
  v_name text := nullif(btrim(p_response ->> 'name'), '');
  v_phone text := nullif(btrim(p_response ->> 'mobile'), '');
  v_popup boolean := coalesce(p_response ->> 'source' = 'news-popup', false);
  v_version text := case when p_response ->> 'version' = '2026-12-22' then '2026-12-22' else '2026-11-24' end;
begin
  if jsonb_typeof(p_response) is distinct from 'object' or octet_length(p_response::text)>2000
    or (p_response -> 'consent') is distinct from 'true'::jsonb
    or jsonb_typeof(p_response->'email') is distinct from 'string'
    or char_length(v_email)>254 or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
    or (v_interest is not null and v_interest !~ '^[a-z0-9-]{1,64}$')
    or (v_popup and (v_version <> '2026-12-22' or v_name is null or jsonb_typeof(p_response->'name') is distinct from 'string'))
    or (not v_popup and (v_name is not null or v_phone is not null))
    or (v_name is not null and (char_length(v_name)>100 or v_name ~ '[[:cntrl:]<>]'))
    or (v_phone is not null and (v_phone !~ '^\+55[1-9][0-9]9[0-9]{8}$' or
        (p_response->'mobile_consent') is distinct from 'true'::jsonb))
  then raise exception 'Invalid submission' using errcode = '22023';
  end if;

  insert into mypan.mybusiness_subscribers as s
    (email, interests, consent_version, source, full_name, mobile, mobile_consent_at, mobile_consent_version)
  values (v_email, case when v_interest is null then '{}'::text[] else array[v_interest] end,
    v_version, case when v_popup then 'news-popup' else 'site' end, v_name, v_phone,
    case when v_phone is not null then now() end, case when v_phone is not null then v_version end)
  on conflict (email) do update set
    interests = case when v_interest is null or v_interest=any(s.interests) or cardinality(s.interests)>=30
      then s.interests else s.interests || v_interest end,
    -- Um reenvio público não pode substituir um telefone ou nome já cadastrado.
    full_name = coalesce(s.full_name, excluded.full_name),
    mobile = coalesce(s.mobile, excluded.mobile),
    mobile_consent_at = coalesce(s.mobile_consent_at,excluded.mobile_consent_at),
    mobile_consent_version = coalesce(s.mobile_consent_version,excluded.mobile_consent_version),
    consented_at = case when s.status='unsubscribed' or v_popup then now() else s.consented_at end,
    consent_version = case when s.status='unsubscribed' or v_popup then excluded.consent_version else s.consent_version end,
    source = case when s.status='unsubscribed' then excluded.source else s.source end,
    status='subscribed', unsubscribed_at=null, updated_at=now();
end;
$$;

create or replace function mypan.unsubscribe_mybusiness_newsletter(p_token uuid)
returns void language sql security definer set search_path = ''
as $$
  update mypan.mybusiness_subscribers
  set status='unsubscribed', unsubscribed_at=coalesce(unsubscribed_at,now()), updated_at=now(),
      full_name=null, mobile=null, mobile_consent_at=null, mobile_consent_version=null, interests='{}'
    where unsubscribe_token=p_token;
$$;
revoke all on function mypan.subscribe_mybusiness_newsletter(jsonb) from public;
revoke all on function mypan.unsubscribe_mybusiness_newsletter(uuid) from public;
grant execute on function mypan.subscribe_mybusiness_newsletter(jsonb) to anon, authenticated;
grant execute on function mypan.unsubscribe_mybusiness_newsletter(uuid) to anon, authenticated;
