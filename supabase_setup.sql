-- Supabase Database Creation Script
-- Copy and paste this into the SQL Editor in your Supabase project

-- 1. Create a table for moods
create table public.moods (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null default auth.uid(),
  mood_level int check (mood_level >= 1 and mood_level <= 5) not null,
  note text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Enable Row Level Security (RLS)
alter table public.moods enable row level security;

-- 3. Create policies for users to manage their own data
create policy "Users can insert their own moods" 
  on moods for insert 
  with check (auth.uid() = user_id);

create policy "Users can view their own moods" 
  on moods for select 
  using (auth.uid() = user_id);

create policy "Users can update their own moods" 
  on moods for update 
  using (auth.uid() = user_id);

create policy "Users can delete their own moods" 
  on moods for delete 
  using (auth.uid() = user_id);

-- Optional: Create an index for faster querying by user and date
create index moods_user_id_created_at_idx on moods (user_id, created_at desc);
