-- Profiles: one row per user, linked to Supabase Auth
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nom text not null,
  email text not null,
  role text not null check (role in ('etudiant', 'entreprise', 'admin')),
  created_at timestamptz not null default now()
);

-- RLS: only the owner can read or update his own row
alter table public.profiles enable row level security;

create policy "read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- No insert policy: users cannot insert directly.
-- Only the trigger below can create a profile.

-- Trigger: create the profile when a user signs up.
-- It never allows 'admin' at sign-up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
declare
  requested_role text;
begin
  requested_role := new.raw_user_meta_data ->> 'role';

  if requested_role is null or requested_role not in ('etudiant', 'entreprise') then
    requested_role := 'etudiant';
  end if;

  insert into public.profiles (id, nom, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nom', ''),
    new.email,
    requested_role
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Trigger: nobody can change his own role through the app
create or replace function public.prevent_role_change()
returns trigger
language plpgsql
as $$
begin
  if old.role is distinct from new.role then
    raise exception 'role cannot be changed';
  end if;
  return new;
end;
$$;

drop trigger if exists prevent_role_change on public.profiles;

create trigger prevent_role_change
  before update on public.profiles
  for each row execute function public.prevent_role_change();