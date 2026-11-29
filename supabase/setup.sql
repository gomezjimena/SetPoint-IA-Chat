-- 1. Seguridad: todo el acceso a datos pasa por el backend (Prisma).
--    Con RLS activo y sin políticas, la API pública de Supabase no puede leer ni escribir estas tablas.
alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.assistant_settings enable row level security;
alter table public._prisma_migrations enable row level security;

-- 2. Crear automáticamente el perfil (rol USER) cuando alguien se registra.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, role)
  values (new.id, new.email, nullif(new.raw_user_meta_data->>'name', ''), 'USER');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 3. Primer administrador :
update public.profiles set role = 'ADMIN' where email = 'admin@ejemplo.com';