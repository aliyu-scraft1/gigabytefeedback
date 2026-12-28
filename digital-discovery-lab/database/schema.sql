create extension if not exists pgcrypto;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_name text not null check (char_length(trim(product_name)) between 1 and 140),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category text not null check (category in ('AI tools', 'Website builders', 'Creative applications', 'Productivity tools', 'Student resources', 'Coding tools', 'Design tools')),
  summary text not null check (char_length(trim(summary)) between 1 and 500),
  description text not null default '',
  intended_audience text not null default '',
  who_should_try text not null default '',
  who_might_not_benefit text not null default '',
  final_verdict text not null default '',
  features text[] not null default '{}',
  pros text[] not null default '{}',
  cons text[] not null default '{}',
  testing_notes text not null default '',
  ratings jsonb not null default '{}'::jsonb,
  pricing_model text not null default 'unknown' check (pricing_model in ('free', 'freemium', 'paid', 'unknown')),
  pricing_details text not null default '',
  official_url text not null check (official_url ~ '^https?://'),
  thumbnail_url text not null default '',
  screenshots text[] not null default '{}',
  tags text[] not null default '{}',
  publication_status text not null default 'draft' check (publication_status in ('draft', 'published', 'unpublished')),
  featured boolean not null default false,
  is_demo boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (not (ratings ? 'easeOfUse') or (jsonb_typeof(ratings->'easeOfUse') = 'number' and (ratings->>'easeOfUse')::numeric between 1 and 5)) and
    (not (ratings ? 'features') or (jsonb_typeof(ratings->'features') = 'number' and (ratings->>'features')::numeric between 1 and 5)) and
    (not (ratings ? 'valueForMoney') or (jsonb_typeof(ratings->'valueForMoney') = 'number' and (ratings->>'valueForMoney')::numeric between 1 and 5)) and
    (not (ratings ? 'performance') or (jsonb_typeof(ratings->'performance') = 'number' and (ratings->>'performance')::numeric between 1 and 5)) and
    (not (ratings ? 'overall') or (jsonb_typeof(ratings->'overall') = 'number' and (ratings->>'overall')::numeric between 1 and 5))
  ),
  check (publication_status <> 'published' or published_at is not null)
);

alter table public.reviews add column if not exists intended_audience text not null default '';
alter table public.reviews add column if not exists who_should_try text not null default '';
alter table public.reviews add column if not exists who_might_not_benefit text not null default '';
alter table public.reviews add column if not exists final_verdict text not null default '';

create table if not exists public.tutorials (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 180),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category text not null default 'General',
  summary text not null check (char_length(trim(summary)) between 1 and 500),
  body text[] not null default '{}',
  publication_status text not null default 'draft' check (publication_status in ('draft', 'published', 'unpublished')),
  is_demo boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (publication_status <> 'published' or published_at is not null)
);

create table if not exists public.digital_discovery_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_digital_discovery_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.digital_discovery_admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_digital_discovery_admin() from public;
grant execute on function public.is_digital_discovery_admin() to anon, authenticated;

alter table public.reviews enable row level security;
alter table public.tutorials enable row level security;
alter table public.digital_discovery_admins enable row level security;

revoke all on public.reviews, public.tutorials, public.digital_discovery_admins from anon, authenticated;
grant select on public.reviews, public.tutorials to anon, authenticated;
grant insert, update, delete on public.reviews, public.tutorials to authenticated;
grant select on public.digital_discovery_admins to authenticated;

drop policy if exists "Published reviews are public, admins see all" on public.reviews;
create policy "Published reviews are public, admins see all"
  on public.reviews for select to anon, authenticated
  using (publication_status = 'published' or public.is_digital_discovery_admin());

drop policy if exists "Admins manage reviews" on public.reviews;
create policy "Admins manage reviews"
  on public.reviews for all to authenticated
  using (public.is_digital_discovery_admin())
  with check (public.is_digital_discovery_admin());

drop policy if exists "Published tutorials are public, admins see all" on public.tutorials;
create policy "Published tutorials are public, admins see all"
  on public.tutorials for select to anon, authenticated
  using (publication_status = 'published' or public.is_digital_discovery_admin());

drop policy if exists "Admins manage tutorials" on public.tutorials;
create policy "Admins manage tutorials"
  on public.tutorials for all to authenticated
  using (public.is_digital_discovery_admin())
  with check (public.is_digital_discovery_admin());

drop policy if exists "Admins can read their own membership" on public.digital_discovery_admins;
create policy "Admins can read their own membership"
  on public.digital_discovery_admins for select to authenticated
  using (user_id = (select auth.uid()));

create index if not exists reviews_status_updated_idx on public.reviews (publication_status, updated_at desc);
create index if not exists tutorials_status_updated_idx on public.tutorials (publication_status, updated_at desc);

insert into public.reviews (product_name, slug, category, summary, description, features, testing_notes, pricing_model, pricing_details, official_url, thumbnail_url, tags, publication_status, featured, is_demo, published_at)
values
  ('ChatGPT', 'chatgpt', 'AI tools', 'A conversational AI assistant for exploring ideas, drafting, and problem-solving.', 'Demonstration entry. Replace with verified details and personal testing notes before publication.', array['Conversational interface'], 'Not personally tested for this demonstration entry.', 'unknown', 'Not verified. Check the official product site before publication.', 'https://chatgpt.com/', 'https://chatgpt.com/favicon.ico', array['AI tools'], 'published', true, true, now()),
  ('GitHub Copilot', 'github-copilot', 'Coding tools', 'An AI coding assistant integrated into supported developer workflows.', 'Demonstration entry. Verify current availability, features, and terms before publication.', array['Code suggestions in supported editors'], 'Not personally tested for this demonstration entry.', 'unknown', 'Not verified. Check the official product site before publication.', 'https://github.com/features/copilot', 'https://github.com/favicon.ico', array['coding tools'], 'published', true, true, now()),
  ('Canva', 'canva', 'Design tools', 'A visual design platform for creating graphics and other digital content.', 'Demonstration entry. Replace with verified details and personal testing notes before publication.', array['Browser-based visual editor'], 'Not personally tested for this demonstration entry.', 'unknown', 'Not verified. Check the official product site before publication.', 'https://www.canva.com/', 'https://www.canva.com/favicon.ico', array['design tools'], 'published', true, true, now()),
  ('Adobe Firefly', 'adobe-firefly', 'AI tools', 'Adobe''s generative AI tools for creating and editing visual content.', 'Demonstration entry. Verify current features, usage terms, and plan limits before publication.', array['Generative AI for visual workflows'], 'Not personally tested for this demonstration entry.', 'unknown', 'Not verified. Check the official product site before publication.', 'https://www.adobe.com/products/firefly.html', 'https://www.adobe.com/favicon.ico', array['AI tools', 'creative tools'], 'published', true, true, now()),
  ('Procreate', 'procreate', 'Creative applications', 'A digital illustration and painting app for iPad.', 'Demonstration entry. Verify device requirements, current capabilities, and pricing before publication.', array['Digital illustration and painting workflow'], 'Not personally tested for this demonstration entry.', 'unknown', 'Not verified. Check the official product site before publication.', 'https://procreate.com/', 'https://procreate.com/favicon.ico', array['creative tools', 'design tools'], 'published', false, true, now()),
  ('Carrd', 'carrd', 'Website builders', 'A platform focused on building simple, responsive one-page sites.', 'Demonstration entry. Verify current capabilities and plan information before publication.', array['One-page website workflow'], 'Not personally tested for this demonstration entry.', 'unknown', 'Not verified. Check the official product site before publication.', 'https://carrd.co/', 'https://carrd.co/favicon.ico', array['website builders'], 'published', false, true, now()),
  ('Khan Academy', 'khan-academy', 'Student resources', 'An online learning platform with lessons and practice across several subjects.', 'Demonstration entry. Verify course details and current availability before publication.', array['Self-paced learning content'], 'Not personally tested for this demonstration entry.', 'unknown', 'Not verified. Check the official product site before publication.', 'https://www.khanacademy.org/', 'https://www.khanacademy.org/favicon.ico', array['student resources'], 'published', false, true, now()),
  ('Obsidian', 'obsidian', 'Productivity tools', 'A note-taking app built around local Markdown files and linked notes.', 'Demonstration entry. Verify current terms, sync, and publishing details before publication.', array['Markdown-based notes', 'Links between notes'], 'Not personally tested for this demonstration entry.', 'unknown', 'Not verified. Check the official product site before publication.', 'https://obsidian.md/', 'https://obsidian.md/favicon.ico', array['productivity tools'], 'published', false, true, now())
on conflict (slug) do nothing;

insert into public.tutorials (title, slug, category, summary, body, publication_status, is_demo, published_at)
values
  ('Write a clearer prompt for an AI tool', 'write-a-better-ai-prompt', 'AI basics', 'A simple structure for explaining the task, context, and desired result.', array['Start with the outcome you need. Describe the result you want to use.', 'Add relevant context and constraints such as tone, length, and format.', 'Review generated information carefully; do not treat it as automatically verified.'], 'published', true, now()),
  ('Plan a small website before you build', 'plan-a-small-website', 'Web basics', 'Turn an idea into a short page list and a clear first version.', array['Write down the one action a visitor should take.', 'List only pages that answer real visitor questions.', 'Sketch the mobile layout first and test navigation, headings, links, and forms.'], 'published', true, now()),
  ('Start learning to code with a tiny project', 'start-learning-to-code', 'Coding basics', 'Choose one small idea and learn just enough to make it work.', array['Pick something small you can describe in one sentence.', 'Learn one concept at a time: markup, styles, then behavior.', 'Test after each change and note what you learned.'], 'published', true, now()),
  ('Compare free digital tools carefully', 'compare-free-digital-tools', 'Digital resources', 'Look beyond the word free and check the limits that matter to you.', array['Check official plan details, usage caps, export options, and payment requirements.', 'Try a realistic task before moving important work into a tool.', 'Review privacy controls before uploading personal or business information.'], 'published', true, now())
on conflict (slug) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('review-thumbnails', 'review-thumbnails', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view published review media" on storage.objects;
create policy "Public can view published review media"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'review-thumbnails');

drop policy if exists "Admins upload review media" on storage.objects;
create policy "Admins upload review media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'review-thumbnails' and public.is_digital_discovery_admin());

drop policy if exists "Admins update review media" on storage.objects;
create policy "Admins update review media"
  on storage.objects for update to authenticated
  using (bucket_id = 'review-thumbnails' and public.is_digital_discovery_admin())
  with check (bucket_id = 'review-thumbnails' and public.is_digital_discovery_admin());

drop policy if exists "Admins delete review media" on storage.objects;
create policy "Admins delete review media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'review-thumbnails' and public.is_digital_discovery_admin());
