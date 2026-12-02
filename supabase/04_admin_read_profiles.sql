-- Admins can read all profiles (needed for the statistics dashboard)

create policy "Admins can read profiles"
on public.profiles
for select
to authenticated
using (public.is_admin());