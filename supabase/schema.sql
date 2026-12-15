-- Mystrey portfolio. Run once in the Supabase SQL editor.
-- Replace the admin email below if it changes.

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null check (category in ('Website','Platform','App')),
  status text not null check (status in ('Live','Live preview','In build','Concept')),
  colour text not null default '#7CCBFF',
  description text not null check (char_length(description) <= 140),
  tags text[] not null default '{}',
  url text,
  screenshot_url text,
  sort_order int not null,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 60),
  contact text not null check (char_length(contact) between 3 and 80),
  message text not null check (char_length(message) between 5 and 1000),
  consent boolean not null check (consent),
  ip_hash text not null,
  is_read boolean not null default false,
  email_sent boolean not null default false
);
create index on public.messages (ip_hash, created_at);

alter table public.projects enable row level security;
alter table public.messages enable row level security;

create policy "public reads published books" on public.projects
  for select using (published);
create policy "admin manages books" on public.projects for all to authenticated
  using ((auth.jwt() ->> 'email') = 'devsbymystrey@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'devsbymystrey@gmail.com');
create policy "admin manages messages" on public.messages for all to authenticated
  using ((auth.jwt() ->> 'email') = 'devsbymystrey@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'devsbymystrey@gmail.com');
-- no anon policy on messages: inserts happen only on the server with the service role key.

insert into storage.buckets (id, name, public) values ('screenshots','screenshots',true)
  on conflict do nothing;
create policy "admin writes screenshots" on storage.objects for all to authenticated
  using (bucket_id = 'screenshots' and (auth.jwt() ->> 'email') = 'devsbymystrey@gmail.com')
  with check (bucket_id = 'screenshots' and (auth.jwt() ->> 'email') = 'devsbymystrey@gmail.com');
