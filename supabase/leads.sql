-- SHAKERSSS — Mensajes del formulario de contacto (tabla "leads")
-- Ejecutar una vez en Supabase → SQL Editor.
-- Antes de ejecutarlo, cambia TU_EMAIL_DE_ADMIN por el email con el que entrarás en la pestaña "Mensajes" del admin.

-- 1. Tabla con límites de tamaño (evita abusos desde el formulario público)
create table if not exists public.leads (
    id uuid primary key default gen_random_uuid(),
    created_at timestamptz not null default now(),
    profile_type text not null default 'brand' check (profile_type in ('brand', 'creator', 'press')),
    name text not null check (char_length(name) between 1 and 120),
    email text not null check (char_length(email) between 3 and 200 and email like '%_@_%'),
    phone text check (char_length(phone) <= 40),
    company text check (char_length(company) <= 200),
    budget text check (char_length(budget) <= 40),
    message text not null check (char_length(message) between 1 and 5000),
    creator text check (char_length(creator) <= 120),
    source_page text check (char_length(source_page) <= 300),
    status text not null default 'nuevo' check (status in ('nuevo', 'respondido', 'archivado'))
);
alter table public.leads enable row level security;

-- 2. Quién es administrador (solo estos emails pueden leer los mensajes)
create table if not exists public.admins (email text primary key);
alter table public.admins enable row level security; -- sin políticas: invisible desde la web

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
    select exists (select 1 from public.admins where email = (auth.jwt() ->> 'email'));
$$;

insert into public.admins (email) values ('TU_EMAIL_DE_ADMIN') on conflict do nothing;

-- 3. Permisos
-- La web pública solo puede ENVIAR mensajes nuevos (nunca leerlos ni cambiarlos)
create policy "Formulario público: enviar" on public.leads
    for insert to anon with check (status = 'nuevo');

-- Solo administradores con sesión iniciada pueden leerlos y cambiarles el estado
create policy "Admins: leer" on public.leads
    for select to authenticated using (public.is_admin());
create policy "Admins: cambiar estado" on public.leads
    for update to authenticated using (public.is_admin()) with check (public.is_admin());
