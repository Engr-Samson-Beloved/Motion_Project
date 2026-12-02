-- Future Supabase migration. No live database is modified by this file.
create extension if not exists vector;
create table if not exists motion_examples (
 id text primary key,
 source_sha256 text,
 kind text not null check (kind in ('reference','technique','original')),
 content jsonb not null,
 tags text[] not null default '{}',
 approval_status text not null default 'pending' check (approval_status in ('pending','approved','rejected')),
 embedding vector(768), -- placeholder: must match selected embedding model before migration
 created_at timestamptz not null default now()
);
create table if not exists motion_feedback (
 id bigint generated always as identity primary key,
 example_id text not null references motion_examples(id),
 decision text not null check (decision in ('approved','rejected','revision-requested')),
 reviewer text not null,
 reason text not null,
 created_at timestamptz not null default now()
);
create index if not exists motion_example_tags on motion_examples using gin(tags);
alter table motion_examples enable row level security;
alter table motion_feedback enable row level security;
-- Deliberately no broad public policies. Add authenticated tenant ownership before deployment.
