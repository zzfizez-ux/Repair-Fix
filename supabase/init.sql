create table public.garage (
 id uuid primary key default gen_random_uuid(), owner uuid not null default auth.uid() references auth.users on delete cascade,
 vehicle jsonb not null check(jsonb_typeof(vehicle)='object' and octet_length(vehicle::text)<40000)
);
create table public.editors (id uuid primary key references auth.users on delete cascade);
create table public.guides (
 id uuid primary key default gen_random_uuid(), brand text not null, model text not null, year_start int not null, year_end int not null check(year_end>=year_start),
 variant text not null, category text not null, title text not null, source text not null check(length(trim(source))>0), tools text not null,
 steps text[] not null check(cardinality(steps)>0), published boolean default false not null
);
create table public.posts (
 id uuid primary key default gen_random_uuid(), owner uuid not null default auth.uid() references auth.users on delete cascade, 
 body text not null check(length(trim(body)) between 1 and 1500), created_at timestamptz not null default now(), approved boolean default false not null
);
create table public.ratings (
 owner uuid default auth.uid() references auth.users on delete cascade, guide uuid references public.guides on delete cascade, stars int not null check(stars between 1 and 5), primary key(owner,guide)
);
alter table public.garage enable row level security;
alter table public.editors enable row level security;
alter table public.guides enable row level security;
alter table public.posts enable row level security;
alter table public.ratings enable row level security;
revoke all on public.garage,public.editors,public.guides,public.posts,public.ratings from anon, authenticated;
grant select on public.editors to authenticated;
grant select on public.posts, public.guides to anon,authenticated;
grant insert,update,delete on public.guides to authenticated;
grant insert(body),update(approved),delete on public.posts to authenticated;
grant select,insert,update,delete on public.garage,public.ratings to authenticated;
create policy personal on public.garage for all to authenticated using (owner=(select auth.uid())) with check(owner=(select auth.uid()));
create policy self on public.editors for select to authenticated using (id=(select auth.uid()));
create policy visible on public.guides for select using(published);
create policy manage on public.guides for all to authenticated using(exists(select 1 from public.editors)) with check(exists(select 1 from public.editors));
create policy visible on public.posts for select using(approved);
create policy own on public.posts for select to authenticated using(owner=(select auth.uid()));
create policy submit on public.posts for insert to authenticated with check(owner=(select auth.uid()) and not approved);
create policy moderate on public.posts for all to authenticated using(exists(select 1 from public.editors)) with check(exists(select 1 from public.editors));
create policy own on public.ratings for all to authenticated using(owner=(select auth.uid())) with check(owner=(select auth.uid()) and exists(select 1 from public.guides where id=guide and published));
create index garage_owner on public.garage(owner);
create index posts_owner on public.posts(owner);
create index ratings_guide on public.ratings(guide);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('manuals','manuals',false,52428800,array['application/pdf']);
create policy editorial_upload on storage.objects for insert to authenticated with check(bucket_id='manuals' and exists(select 1 from public.editors));
create policy editorial_read on storage.objects for select to authenticated using(bucket_id='manuals' and exists(select 1 from public.editors));
