-- One account may manage several brands. Drafts belong to projects, never to
-- a global gallery. Supabase Auth owns login sessions; these tables store work.
create table public.brand_workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(name) between 1 and 80),
  profile jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.video_projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.brand_workspaces(id) on delete cascade,
  title text not null check (length(title) between 1 and 120),
  status text not null default 'draft' check (status in ('draft','ready','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.project_drafts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.video_projects(id) on delete cascade,
  version integer not null check (version > 0),
  source text not null,
  scene_plan jsonb,
  brief text not null default '',
  change_summary text not null default '',
  created_at timestamptz not null default now(),
  unique(project_id,version)
);

create index brand_workspaces_owner_idx on public.brand_workspaces(owner_id,updated_at desc);
create index video_projects_workspace_idx on public.video_projects(workspace_id,updated_at desc);
create index project_drafts_project_idx on public.project_drafts(project_id,version desc);

alter table public.brand_workspaces enable row level security;
alter table public.video_projects enable row level security;
alter table public.project_drafts enable row level security;

create policy "owners read brands" on public.brand_workspaces for select to authenticated using (owner_id=(select auth.uid()));
create policy "owners create brands" on public.brand_workspaces for insert to authenticated with check (owner_id=(select auth.uid()));
create policy "owners update brands" on public.brand_workspaces for update to authenticated using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));
create policy "owners delete brands" on public.brand_workspaces for delete to authenticated using (owner_id=(select auth.uid()));

create policy "owners read projects" on public.video_projects for select to authenticated using (exists(select 1 from public.brand_workspaces b where b.id=workspace_id and b.owner_id=(select auth.uid())));
create policy "owners create projects" on public.video_projects for insert to authenticated with check (exists(select 1 from public.brand_workspaces b where b.id=workspace_id and b.owner_id=(select auth.uid())));
create policy "owners update projects" on public.video_projects for update to authenticated using (exists(select 1 from public.brand_workspaces b where b.id=workspace_id and b.owner_id=(select auth.uid()))) with check (exists(select 1 from public.brand_workspaces b where b.id=workspace_id and b.owner_id=(select auth.uid())));
create policy "owners delete projects" on public.video_projects for delete to authenticated using (exists(select 1 from public.brand_workspaces b where b.id=workspace_id and b.owner_id=(select auth.uid())));

create policy "owners read drafts" on public.project_drafts for select to authenticated using (exists(select 1 from public.video_projects p join public.brand_workspaces b on b.id=p.workspace_id where p.id=project_id and b.owner_id=(select auth.uid())));
create policy "owners create drafts" on public.project_drafts for insert to authenticated with check (exists(select 1 from public.video_projects p join public.brand_workspaces b on b.id=p.workspace_id where p.id=project_id and b.owner_id=(select auth.uid())));
create policy "owners delete drafts" on public.project_drafts for delete to authenticated using (exists(select 1 from public.video_projects p join public.brand_workspaces b on b.id=p.workspace_id where p.id=project_id and b.owner_id=(select auth.uid())));

grant select,insert,update,delete on public.brand_workspaces,public.video_projects to authenticated;
grant select,insert,delete on public.project_drafts to authenticated;
