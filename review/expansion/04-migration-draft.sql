-- مسودة فقط — لم تُطبّق. تحتاج اعتماد ستيفن (تغيير قاعدة الإنتاج).
-- CH-02: إضافة العضوين لقيد الأعضاء + جدول تقييمات بسيط بدل منصة تتبع خارجية.

alter table public.tasks drop constraint if exists tasks_member_check;
alter table public.tasks add constraint tasks_member_check
  check (member is null or member in ('michael','jennifer','christina','matthew','elizabeth','alexander','victoria'));

create table if not exists public.agent_evals (
  id bigserial primary key,
  user_id uuid not null,
  member text not null,
  week date not null,
  criterion text not null,
  score numeric,            -- null = تقييم غير مكتمل
  sample_task_ids bigint[],
  evidence text,
  method text,
  critical_failure boolean default false,
  approved boolean default false,
  created_at timestamptz default now()
);
alter table public.agent_evals enable row level security;
create policy agent_evals_owner_select on public.agent_evals for select using (auth.uid() = user_id);

-- التراجع:
-- drop table if exists public.agent_evals;
-- alter table public.tasks drop constraint tasks_member_check;
-- alter table public.tasks add constraint tasks_member_check
--   check (member = any (array['michael','jennifer','christina','matthew','elizabeth']));
-- (قبل التراجع: نقل أو إلغاء أي مهمة member in ('alexander','victoria'))
