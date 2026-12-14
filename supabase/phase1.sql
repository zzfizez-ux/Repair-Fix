alter table public.guides add column illustration text, add column printed_page int;
update public.guides set illustration='rear-two-clips',printed_page=133 where id='d3a99755-d6a0-4070-a88c-0e99137cacac';
create function public.rf_step_key(text[]) returns text language sql immutable strict set search_path='' as $$
 select md5(lower(regexp_replace(array_to_string($1,' '),'[[:space:]]+','','g')))
$$;
create unique index rf_unique_procedure on public.guides(public.rf_step_key(steps));
create table public.guide_fitments(
 id uuid primary key default gen_random_uuid(), guide_id uuid not null references public.guides on delete cascade,
 brand text not null, model text not null, year_start int not null,year_end int not null check(year_end>=year_start),
 variant text not null check(length(trim(variant))>0),source text not null check(source like 'https://%'),printed_page int,
 changes jsonb not null default '{}' check(jsonb_typeof(changes)='object'),approved boolean not null default false);
create unique index rf_assignment on public.guide_fitments(guide_id,lower(trim(brand)),lower(trim(model)),lower(trim(variant)),year_start,year_end);
alter table public.guide_fitments enable row level security;
revoke all on public.guide_fitments from anon,authenticated;
grant select on public.guide_fitments to anon,authenticated;
grant insert,update,delete on public.guide_fitments to authenticated;
create policy visible on public.guide_fitments for select using(approved and exists(select from public.guides where id=guide_id and published));
create policy manage on public.guide_fitments for all to authenticated using(exists(select from public.editors)) with check(exists(select from public.editors));
create table public.manual_sources(
 digest text not null check(digest ~ '^[0-9a-f]{64}$'),page int not null check(page>0),guide_id uuid not null references public.guides on delete cascade,
 primary key(digest,page,guide_id));
alter table public.manual_sources enable row level security;
revoke all on public.manual_sources from anon,authenticated;
grant select,insert,delete on public.manual_sources to authenticated;
create policy manage on public.manual_sources for all to authenticated using(exists(select from public.editors)) with check(exists(select from public.editors));
create index rf_source_guide on public.manual_sources(guide_id);
insert into public.guide_fitments(guide_id,brand,model,year_start,year_end,variant,source,printed_page,changes,approved) values('d3a99755-d6a0-4070-a88c-0e99137cacac','Mercedes-Benz','C-Klasse','2016','2016','S205 T-Modell · Handbuch 03/2016 · Heckwischer mit zwei Clips','https://static.oneweb.mercedes-benz.com/css-oom-assets/en-do/pdf/mercedes-c-class-estate-2016-march-s205-comand-owners-manual-1.pdf#page=138','135','{}','True');
insert into public.guide_fitments(guide_id,brand,model,year_start,year_end,variant,source,printed_page,changes,approved) values('d3a99755-d6a0-4070-a88c-0e99137cacac','Mercedes-Benz','C-Klasse','2015','2015','S205 T-Modell · Handbuch 09/2015 · Heckwischer mit zwei Clips · Zündschlüssel','https://static.oneweb.mercedes-benz.com/css-oom-assets/en-do/pdf/mercedes-c-class-estate-2015-september-s205-comand-owners-manual-1.pdf#page=140','137','{"2": "Parke sicher. Schalte Wischer und Motor aus und zieh den Zündschlüssel ab. Diese Variante gilt nur für Fahrzeuge mit Zündschlüssel."}','True');
insert into public.manual_sources values('af4187c549dd1445d2835ba234d670441cd2b15ffc89ea12ff178dbee2712331',136,'d3a99755-d6a0-4070-a88c-0e99137cacac');
insert into public.manual_sources values('3ca27d826499ddcbd44dbf225e598f5906c90b95c7c45600cf00b97ed8414541',138,'d3a99755-d6a0-4070-a88c-0e99137cacac');
insert into public.manual_sources values('7b27b48b909e382bd2122b9620d43ceee6a78e0f0c3c00d8e4626e0b8959877b',140,'d3a99755-d6a0-4070-a88c-0e99137cacac');
