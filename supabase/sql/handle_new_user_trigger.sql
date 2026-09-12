-- Run once in the Supabase SQL editor.
--
-- Bridges auth.users -> public.profiles. When a new auth user is created
-- (only ever via the create-user Edge Function, which sets the metadata as a
-- trusted admin), this inserts the matching profile row. Because signups are
-- disabled at the project level, the metadata here can only originate from the
-- Edge Function — so trusting role/center_id from it is safe.
--
-- If a trigger already exists, this replaces it idempotently.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta_role text := nullif(new.raw_user_meta_data ->> 'role', '');
  meta_center text := nullif(new.raw_user_meta_data ->> 'center_id', '');
begin
  insert into public.profiles (id, full_name, email, role, center_id, status)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.email,
    -- Defensive allow-list: never mint an admin from a trigger.
    case when meta_role in ('instructor', 'student') then meta_role else 'student' end,
    case when meta_center is not null then meta_center::uuid else null end,
    'active'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
