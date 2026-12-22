create table if not exists public.book_reviews (
  profile text not null check (profile in ('mother','owner')),
  post_id text not null,
  entry jsonb not null,
  updated_at timestamptz not null,
  primary key(profile,post_id)
);
alter table public.book_reviews enable row level security;
revoke all on public.book_reviews from anon, authenticated;
grant all on public.book_reviews to service_role;

create or replace function public.save_book_reviews(p_profile text, p_entries jsonb)
returns void language sql security invoker set search_path=public as $$
  insert into public.book_reviews(profile,post_id,entry,updated_at)
  select p_profile, key, value, (value->>'updated')::timestamptz
  from jsonb_each(p_entries)
  on conflict(profile,post_id) do update
    set entry=excluded.entry, updated_at=excluded.updated_at
    where excluded.updated_at > book_reviews.updated_at;
$$;
revoke all on function public.save_book_reviews(text,jsonb) from public, anon, authenticated;
grant execute on function public.save_book_reviews(text,jsonb) to service_role;
