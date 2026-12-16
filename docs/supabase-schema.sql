-- ============================================================================
-- IGNITE SPORTS CLUB — Approval-Based Auth, Roles & Member Portal Schema
-- Run this in the Supabase Dashboard SQL Editor.
-- ============================================================================

-- 1. ENUMS
do $$ begin
  create type public.club_role as enum (
    'president',
    'vice_president',
    'treasurer',
    'tech_head',
    'pr_head',
    'management_head',
    'department_member'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.membership_status as enum (
    'pending',
    'approved',
    'rejected',
    'suspended'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.application_status as enum (
    'pending',
    'approved',
    'rejected'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.task_status as enum ('todo', 'in_progress', 'done');
exception when duplicate_object then null; end $$;

-- 2. TABLES
create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  student_id text unique,
  phone text,
  primary_sport text,
  department_id uuid references public.departments(id) on delete set null,
  role public.club_role not null default 'department_member',
  membership_status public.membership_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_status on public.profiles (membership_status);
create index if not exists idx_profiles_role on public.profiles (role);
create index if not exists idx_profiles_dept on public.profiles (department_id);

create table if not exists public.membership_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  full_name text not null,
  email text not null,
  student_id text not null,
  primary_sport text not null,
  experience_level text not null,
  preferred_department_id uuid references public.departments(id) on delete set null,
  statement text,
  status public.application_status not null default 'pending',
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  review_notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_apps_user on public.membership_applications (user_id);
create index if not exists idx_apps_status on public.membership_applications (status, created_at desc);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.departments(id) on delete cascade,
  title text not null,
  description text,
  status public.task_status not null default 'todo',
  assigned_to uuid references public.profiles(id) on delete set null,
  created_by uuid not null references public.profiles(id) on delete restrict,
  due_date date,
  created_at timestamptz not null default now()
);

create index if not exists idx_tasks_dept_status on public.tasks (department_id, status);
create index if not exists idx_tasks_assignee on public.tasks (assigned_to);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  department_id uuid references public.departments(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict,
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_announcements_created on public.announcements (pinned desc, created_at desc);

-- Seed core departments
insert into public.departments (slug, name, description) values
  ('executive', 'Executive Council', 'Club-wide governance and athletic operations'),
  ('tech', 'Technology', 'Digital platforms, match telemetry, and registration systems'),
  ('pr', 'Public Relations', 'Campus media, matchday storytelling, and communications'),
  ('management', 'Management', 'Venue logistics, fixture marshalling, and event operations'),
  ('finance', 'Finance & Treasury', 'Club budgeting, equipment procurement, and grants')
on conflict (slug) do nothing;

-- 3. SECURITY HELPER FUNCTIONS (Read from public.profiles, never user_metadata)
create or replace function public.current_user_department()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select department_id from public.profiles where id = auth.uid();
$$;

create or replace function public.is_approved_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and membership_status = 'approved'
  );
$$;

create or replace function public.can_view_applications()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and membership_status = 'approved'
      and role in ('president', 'vice_president', 'tech_head', 'management_head')
  );
$$;

create or replace function public.can_review_applications()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and membership_status = 'approved'
      and role in ('president', 'vice_president')
  );
$$;

create or replace function public.is_president()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and membership_status = 'approved'
      and role = 'president'
  );
$$;

-- 4. TRIGGERS
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Auto-create pending profile on signup; ignore any client-supplied role/status
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, membership_status)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, ''), '@', 1)),
    'department_member',
    'pending'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Prevent users from escalating their own role, status, or department directly
create or replace function public.protect_profile_privilege_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Allow trusted postgres/service_role or RPCs running as postgres
  if current_user in ('postgres', 'supabase_admin') then
    return new;
  end if;

  if new.role is distinct from old.role and not public.is_president() then
    raise exception 'Only the President may assign or change roles.';
  end if;

  if (new.membership_status is distinct from old.membership_status
      or new.department_id is distinct from old.department_id)
     and not public.can_review_applications() then
    raise exception 'Only authorized reviewers may change membership status or department.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_protect_profile_privilege on public.profiles;
create trigger trg_protect_profile_privilege
before update on public.profiles
for each row execute function public.protect_profile_privilege_columns();

-- 5. ROW-LEVEL SECURITY (RLS)
alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.membership_applications enable row level security;
alter table public.tasks enable row level security;
alter table public.announcements enable row level security;

-- departments
drop policy if exists "departments_select_auth" on public.departments;
create policy "departments_select_auth" on public.departments
  for select to authenticated using (true);

drop policy if exists "departments_manage_president" on public.departments;
create policy "departments_manage_president" on public.departments
  for all to authenticated
  using (public.is_president())
  with check (public.is_president());

-- profiles
drop policy if exists "profiles_select_policy" on public.profiles;
create policy "profiles_select_policy" on public.profiles
  for select to authenticated
  using (
    id = auth.uid()
    or public.is_approved_member()
    or public.can_view_applications()
  );

drop policy if exists "profiles_update_policy" on public.profiles;
create policy "profiles_update_policy" on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.is_president())
  with check (id = auth.uid() or public.is_president());

drop policy if exists "profiles_delete_president" on public.profiles;
create policy "profiles_delete_president" on public.profiles
  for delete to authenticated
  using (public.is_president());

-- membership_applications
drop policy if exists "apps_select_policy" on public.membership_applications;
create policy "apps_select_policy" on public.membership_applications
  for select to authenticated
  using (user_id = auth.uid() or public.can_view_applications());

drop policy if exists "apps_insert_self_pending" on public.membership_applications;
create policy "apps_insert_self_pending" on public.membership_applications
  for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending');

drop policy if exists "apps_update_reviewers" on public.membership_applications;
create policy "apps_update_reviewers" on public.membership_applications
  for update to authenticated
  using (public.can_review_applications())
  with check (public.can_review_applications());

drop policy if exists "apps_delete_president" on public.membership_applications;
create policy "apps_delete_president" on public.membership_applications
  for delete to authenticated
  using (public.is_president());

-- tasks
drop policy if exists "tasks_select_policy" on public.tasks;
create policy "tasks_select_policy" on public.tasks
  for select to authenticated
  using (
    public.is_approved_member() and (
      public.is_president()
      or assigned_to = auth.uid()
      or department_id = public.current_user_department()
    )
  );

drop policy if exists "tasks_insert_heads" on public.tasks;
create policy "tasks_insert_heads" on public.tasks
  for insert to authenticated
  with check (
    public.is_approved_member() and (
      public.is_president()
      or (
        exists (
          select 1 from public.profiles
          where id = auth.uid()
            and role in ('vice_president', 'treasurer', 'tech_head', 'pr_head', 'management_head')
        )
        and department_id = public.current_user_department()
      )
    )
  );

drop policy if exists "tasks_update_policy" on public.tasks;
create policy "tasks_update_policy" on public.tasks
  for update to authenticated
  using (
    public.is_approved_member() and (
      public.is_president()
      or assigned_to = auth.uid()
      or (
        exists (
          select 1 from public.profiles
          where id = auth.uid()
            and role in ('vice_president', 'treasurer', 'tech_head', 'pr_head', 'management_head')
        )
        and department_id = public.current_user_department()
      )
    )
  )
  with check (public.is_approved_member());

drop policy if exists "tasks_delete_heads" on public.tasks;
create policy "tasks_delete_heads" on public.tasks
  for delete to authenticated
  using (
    public.is_approved_member() and (
      public.is_president()
      or (
        exists (
          select 1 from public.profiles
          where id = auth.uid()
            and role in ('vice_president', 'treasurer', 'tech_head', 'pr_head', 'management_head')
        )
        and department_id = public.current_user_department()
      )
    )
  );

-- announcements
drop policy if exists "announcements_select_approved" on public.announcements;
create policy "announcements_select_approved" on public.announcements
  for select to authenticated
  using (public.is_approved_member());

drop policy if exists "announcements_manage_executives" on public.announcements;
create policy "announcements_manage_executives" on public.announcements
  for all to authenticated
  using (
    public.is_approved_member() and exists (
      select 1 from public.profiles
      where id = auth.uid() and role <> 'department_member'
    )
  )
  with check (
    public.is_approved_member() and exists (
      select 1 from public.profiles
      where id = auth.uid() and role <> 'department_member'
    )
  );

-- 6. ATOMIC APPROVAL & ROLE ASSIGNMENT RPCs
create or replace function public.approve_membership_application(
  p_application_id uuid,
  p_department_id uuid default null,
  p_role public.club_role default 'department_member',
  p_notes text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
begin
  if not public.can_review_applications() then
    raise exception 'Only President or Vice President may approve applications.';
  end if;

  if p_role <> 'department_member' and not public.is_president() then
    raise exception 'Only the President may assign executive roles.';
  end if;

  select user_id into v_user_id
  from public.membership_applications
  where id = p_application_id;

  if v_user_id is null then
    raise exception 'Application not found.';
  end if;

  update public.membership_applications
  set status = 'approved',
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      review_notes = p_notes
  where id = p_application_id;

  update public.profiles
  set membership_status = 'approved',
      role = p_role,
      department_id = coalesce(p_department_id, department_id)
  where id = v_user_id;
end;
$$;

create or replace function public.reject_membership_application(
  p_application_id uuid,
  p_notes text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
begin
  if not public.can_review_applications() then
    raise exception 'Only President or Vice President may reject applications.';
  end if;

  select user_id into v_user_id
  from public.membership_applications
  where id = p_application_id;

  if v_user_id is null then
    raise exception 'Application not found.';
  end if;

  update public.membership_applications
  set status = 'rejected',
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      review_notes = p_notes
  where id = p_application_id;

  update public.profiles
  set membership_status = 'rejected'
  where id = v_user_id;
end;
$$;

create or replace function public.update_member_role_and_status(
  p_user_id uuid,
  p_role public.club_role,
  p_status public.membership_status,
  p_department_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_target_role public.club_role;
begin
  if not public.can_review_applications() then
    raise exception 'Unauthorized.';
  end if;

  select role into v_target_role from public.profiles where id = p_user_id;
  if v_target_role is null then
    raise exception 'Member profile not found.';
  end if;

  if p_user_id = auth.uid() and v_target_role = 'president' and (p_role <> 'president' or p_status <> 'approved') then
    raise exception 'President cannot self-demote or self-suspend.';
  end if;

  if (p_role is distinct from v_target_role) and not public.is_president() then
    raise exception 'Only the President may assign or change roles.';
  end if;

  if v_target_role = 'president' and p_status <> 'approved' then
    raise exception 'Cannot suspend the President account.';
  end if;

  update public.profiles
  set role = p_role,
      membership_status = p_status,
      department_id = p_department_id
  where id = p_user_id;
end;
$$;

-- ============================================================================
-- INITIAL PRESIDENT BOOTSTRAP (Run once in Supabase SQL Editor after signup)
-- ============================================================================
-- update public.profiles
-- set role = 'president', membership_status = 'approved'
-- where email = 'president@campus.edu';
