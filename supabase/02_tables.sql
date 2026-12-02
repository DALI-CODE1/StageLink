-- Helper: is the current user an admin?
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- StudentProfile: id = user id in profiles
create table if not exists public.student_profiles (
  id uuid primary key references public.profiles (id) on delete cascade,
  specialite text,
  niveau text,
  competences text[] not null default '{}',
  ville text,
  cv_url text,
  updated_at timestamptz not null default now()
);

-- Company: one company per company user
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  nom text not null,
  secteur text,
  description text,
  ville text,
  logo_url text,
  statut text not null default 'en_attente'
    check (statut in ('en_attente', 'approuvee', 'bloquee')),
  created_at timestamptz not null default now()
);

-- Offer
create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  titre text not null,
  description text not null,
  domaine text not null,
  type text not null check (type in ('stage', 'pfe')),
  competences text[] not null default '{}',
  duree text not null,
  ville text not null,
  nb_places integer not null check (nb_places > 0),
  date_limite date,
  statut text not null default 'ouverte'
    check (statut in ('ouverte', 'fermee')),
  created_at timestamptz not null default now()
);

-- Application: one per student per offer
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references public.offers (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  message text,
  cv_url text,
  statut text not null default 'envoyee'
    check (statut in ('envoyee', 'vue', 'entretien', 'acceptee', 'refusee')),
  created_at timestamptz not null default now(),
  unique (offer_id, student_id)
);

-- StatusHistory: dated tracking of each application
create table if not exists public.status_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  statut text not null
    check (statut in ('envoyee', 'vue', 'entretien', 'acceptee', 'refusee')),
  created_at timestamptz not null default now()
);

-- RLS on all tables
alter table public.student_profiles enable row level security;
alter table public.companies enable row level security;
alter table public.offers enable row level security;
alter table public.applications enable row level security;
alter table public.status_history enable row level security;

-- StudentProfile: only the owner (or admin)
create policy "student profile read own" on public.student_profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "student profile insert own" on public.student_profiles
  for insert with check (auth.uid() = id);
create policy "student profile update own" on public.student_profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Company: anyone logged in can read, only the owner can change it, admin can approve/block
create policy "company read" on public.companies
  for select using (auth.uid() is not null);
create policy "company insert own" on public.companies
  for insert with check (auth.uid() = user_id);
create policy "company update own or admin" on public.companies
  for update using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- Offer: anyone logged in can read, only the owner company can change it
create policy "offer read" on public.offers
  for select using (auth.uid() is not null);
create policy "offer insert own company" on public.offers
  for insert with check (exists (
    select 1 from public.companies
    where id = company_id and user_id = auth.uid()
  ));
create policy "offer update own company" on public.offers
  for update using (exists (
    select 1 from public.companies
    where id = company_id and user_id = auth.uid()
  ));
create policy "offer delete own company" on public.offers
  for delete using (exists (
    select 1 from public.companies
    where id = company_id and user_id = auth.uid()
  ));

-- Application: student sees his own, company sees its own offers, admin sees all
create policy "application read involved" on public.applications
  for select using (
    student_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.offers o
      join public.companies c on c.id = o.company_id
      where o.id = offer_id and c.user_id = auth.uid()
    )
  );
create policy "application insert own" on public.applications
  for insert with check (student_id = auth.uid());
create policy "application update company or admin" on public.applications
  for update using (
    public.is_admin()
    or exists (
      select 1 from public.offers o
      join public.companies c on c.id = o.company_id
      where o.id = offer_id and c.user_id = auth.uid()
    )
  );

-- StatusHistory: student or company involved, or admin
create policy "status history read involved" on public.status_history
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.applications a
      where a.id = application_id and a.student_id = auth.uid()
    )
    or exists (
      select 1 from public.applications a
      join public.offers o on o.id = a.offer_id
      join public.companies c on c.id = o.company_id
      where a.id = application_id and c.user_id = auth.uid()
    )
  );
create policy "status history insert company" on public.status_history
  for insert with check (exists (
    select 1 from public.applications a
    join public.offers o on o.id = a.offer_id
    join public.companies c on c.id = o.company_id
    where a.id = application_id and c.user_id = auth.uid()
  ));