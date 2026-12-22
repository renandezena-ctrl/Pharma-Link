-- PHARMA LINK schema. Run once in Supabase > SQL Editor, then run 002_seed.sql.
-- Only the server (service role / secret key) reads or writes. Row level security blocks everyone else.

-- ===== audience =====
create table if not exists daily_stats (
  day date not null, metric text not null check (metric in ('visits','unique','radar','patents','api')),
  count bigint not null default 0, primary key (day, metric));
-- Short-lived anonymous marks, used only to avoid double counting. Deleted after 24 hours.
create table if not exists visit_marks (
  hash text not null, metric text not null, last_seen timestamptz not null default now(), primary key (hash, metric));
create index if not exists visit_marks_seen on visit_marks (last_seen);
-- Random salt, replaced every day. Without it a mark cannot be linked back to an IP address.
create table if not exists daily_salt (day date primary key, salt text not null);
create table if not exists rate_limits (key text not null, window_start timestamptz not null, count int not null default 0, primary key (key, window_start));

create or replace function site_day() returns date language sql stable as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;

create or replace function anon_hash(p_value text) returns text language plpgsql security definer set search_path = public as $$
declare s text;
begin
  insert into daily_salt (day, salt) values (site_day(), gen_random_uuid()::text || gen_random_uuid()::text) on conflict do nothing;
  delete from daily_salt where day < site_day();
  select salt into s from daily_salt where day = site_day();
  return encode(sha256(convert_to(s || p_value, 'UTF8')), 'hex');
end $$;

create or replace function bump(p_metric text) returns void language sql security definer set search_path = public as $$
  insert into daily_stats (day, metric, count) values (site_day(), p_metric, 1)
  on conflict (day, metric) do update set count = daily_stats.count + 1 $$;

-- A new session starts after 30 minutes without activity. Refreshing or browsing inside it never counts twice.
create or replace function mark_session(p_hash text, p_metric text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  insert into visit_marks (hash, metric) values (p_hash, p_metric) on conflict do nothing;
  if found then return true; end if;
  update visit_marks set last_seen = now() where hash = p_hash and metric = p_metric and last_seen < now() - interval '30 minutes';
  if found then return true; end if;
  update visit_marks set last_seen = now() where hash = p_hash and metric = p_metric;
  return false;
end $$;

-- p_visitor is IP + browser, used in memory only to compute the mark and never stored.
create or replace function track_visit(p_visitor text, p_module text default null, p_first boolean default false) returns void
language plpgsql security definer set search_path = public as $$
declare h text := anon_hash(p_visitor);
begin
  delete from visit_marks where last_seen < now() - interval '24 hours';
  if mark_session(h, 'visits') then perform bump('visits'); end if;
  if p_first then
    insert into visit_marks (hash, metric) values (h, 'unique') on conflict do nothing;
    if found then perform bump('unique'); end if;
  end if;
  if coalesce(p_module, '') in ('radar','patents','api') then
    if mark_session(h, p_module) then perform bump(p_module); end if;
  end if;
end $$;

create or replace function get_stats() returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'total',   coalesce(sum(count) filter (where metric = 'visits'), 0),
    'unique',  coalesce(sum(count) filter (where metric = 'unique'), 0),
    'today',   coalesce(sum(count) filter (where metric = 'visits' and day = site_day()), 0),
    'month',   coalesce(sum(count) filter (where metric = 'visits' and day >= date_trunc('month', site_day())::date), 0),
    'radar',   coalesce(sum(count) filter (where metric = 'radar'), 0),
    'patents', coalesce(sum(count) filter (where metric = 'patents'), 0),
    'api',     coalesce(sum(count) filter (where metric = 'api'), 0),
    'since',   min(day)) from daily_stats $$;

create or replace function get_history(p_unit text default 'day', p_length int default 30) returns json language sql stable security definer set search_path = public as $$
  with p as (select case when p_unit = 'month' then 'month' else 'day' end as u, least(greatest(p_length, 1), 366) as n),
  s as (select (date_trunc(u, site_day()::timestamp) - (g || ' ' || u)::interval)::date as d from p, generate_series(0, n - 1) g)
  select json_agg(json_build_object('date', s.d,
    'visits',  coalesce((select sum(count) from daily_stats t, p where t.metric = 'visits'  and date_trunc(p.u, t.day::timestamp)::date = s.d), 0),
    'unique',  coalesce((select sum(count) from daily_stats t, p where t.metric = 'unique'  and date_trunc(p.u, t.day::timestamp)::date = s.d), 0),
    'radar',   coalesce((select sum(count) from daily_stats t, p where t.metric = 'radar'   and date_trunc(p.u, t.day::timestamp)::date = s.d), 0),
    'patents', coalesce((select sum(count) from daily_stats t, p where t.metric = 'patents' and date_trunc(p.u, t.day::timestamp)::date = s.d), 0),
    'api',     coalesce((select sum(count) from daily_stats t, p where t.metric = 'api'     and date_trunc(p.u, t.day::timestamp)::date = s.d), 0)) order by s.d) from s $$;

-- Returns true while the caller is under the limit. The caller is stored only as an anonymous mark.
create or replace function allow_request(p_caller text, p_action text, p_max int, p_seconds int) returns boolean
language plpgsql security definer set search_path = public as $$
declare w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_seconds) * p_seconds); c int;
begin
  delete from rate_limits where window_start < now() - interval '2 days';
  insert into rate_limits (key, window_start, count) values (p_action || ':' || anon_hash(p_caller), w, 1)
  on conflict (key, window_start) do update set count = rate_limits.count + 1 returning count into c;
  return c <= p_max;
end $$;

-- ===== content =====
create table if not exists companies (
  id uuid primary key default gen_random_uuid(), slug text not null unique, name text not null, country text not null default '',
  segment text not null check (segment in ('pharmaceutical','chemical','analytical','services')),
  categories text[] not null default '{}', products text[] not null default '{}', services text[] not null default '{}',
  technologies text[] not null default '{}', equipment text[] not null default '{}',
  description_en text not null default '', description_pt text not null default '', website text not null default '', logo_url text not null default '',
  featured boolean not null default false, sponsored boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index if not exists companies_lookup on companies (status, segment, country);

create table if not exists articles (
  id uuid primary key default gen_random_uuid(), slug text not null unique,
  kind text not null default 'news' check (kind in ('news','article','technical','sponsored')), category text not null,
  title_en text not null, title_pt text not null default '', summary_en text not null default '', summary_pt text not null default '',
  body_en text not null default '', body_pt text not null default '', image_url text not null default '', author text not null default '',
  source_name text not null default '', source_url text not null default '', sponsor_name text not null default '',
  -- origin + external_id identify imported records, so a feed can run repeatedly without duplicates.
  origin text not null default 'manual', external_id text,
  status text not null default 'draft' check (status in ('draft','published')), published_at date not null default (now() at time zone 'America/Sao_Paulo')::date,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (origin, external_id),
  check (kind <> 'sponsored' or sponsor_name <> ''));
create index if not exists articles_list on articles (status, published_at desc);

create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(), name text not null, advertiser text not null, company_id uuid references companies on delete set null,
  placement text not null check (placement in ('home','radar','patents','api','news','directory')),
  format text not null check (format in ('banner','featured_company','sponsored_article','equipment_launch','chemical_product','api_excipient','laboratory_service','institutional','b2b_campaign')),
  title_en text not null, title_pt text not null default '', text_en text not null default '', text_pt text not null default '',
  image_url text not null default '', link text not null default '', starts_on date not null default (now() at time zone 'America/Sao_Paulo')::date, ends_on date,
  status text not null default 'draft' check (status in ('draft','active','paused')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index if not exists campaigns_live on campaigns (status, placement);

create table if not exists ad_requests (
  id uuid primary key default gen_random_uuid(), company_name text not null, country text not null, contact_person text not null, email text not null,
  website text not null default '', segment text not null, products text not null default '', interests text[] not null default '{}', description text not null default '',
  lang text not null default 'en', status text not null default 'new' check (status in ('new','contacted','won','lost')), notes text not null default '',
  created_at timestamptz not null default now());

create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(), name text not null, email text not null, subject text not null default '', message text not null,
  lang text not null default 'en', status text not null default 'new' check (status in ('new','answered')), created_at timestamptz not null default now());

-- Regulatory Radar items. Short names are the ones the tool uses.
create table if not exists radar_items (
  id text primary key, t text not null, a text not null check (a in ('ANVISA','FDA','União Europeia','ICH e OMS')), m text not null,
  h int not null check (h between 0 and 3), i text not null check (i in ('alto','médio','baixo')), s text not null default '', d text not null default '' check (d = '' or d ~ '^\d{4}-\d\d-\d\d$'),
  r text not null default '', c text not null default '', o text not null default '', u text not null default '', v text not null default '' check (v = '' or v ~ '^\d{4}-\d\d-\d\d$'),
  updated_at timestamptz not null default now());

create or replace function touch() returns trigger language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
do $$ declare t text; begin
  foreach t in array array['companies','articles','campaigns','radar_items'] loop
    execute format('drop trigger if exists touch on %I; create trigger touch before update on %I for each row execute function touch()', t, t);
  end loop;
  foreach t in array array['daily_stats','visit_marks','daily_salt','rate_limits','companies','articles','campaigns','ad_requests','contact_messages','radar_items'] loop
    execute format('alter table %I enable row level security; revoke all on %I from anon, authenticated; grant all on %I to service_role', t, t, t);
  end loop;
end $$;
revoke execute on function anon_hash(text), bump(text), mark_session(text,text), track_visit(text,text,boolean), get_stats(), get_history(text,int), allow_request(text,text,int,int) from public, anon, authenticated;
grant execute on function anon_hash(text), bump(text), mark_session(text,text), track_visit(text,text,boolean), get_stats(), get_history(text,int), allow_request(text,text,int,int) to service_role;
