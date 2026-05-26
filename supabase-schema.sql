create extension if not exists pgcrypto;

create type public.user_status as enum ('online', 'offline', 'away');
create type public.friend_request_status as enum ('pending', 'accepted', 'declined');
create type public.message_type as enum ('text', 'system');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 32),
  unique_code text not null unique check (char_length(unique_code) = 8),
  avatar_url text,
  status public.user_status not null default 'online',
  bio text default 'Hey there! I''m using NexChat.',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.contacts (
  user_id uuid not null references public.profiles(id) on delete cascade,
  contact_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, contact_id),
  check (user_id <> contact_id)
);

create table public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status public.friend_request_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(content) <= 4000),
  seen boolean not null default false,
  message_type public.message_type not null default 'text',
  created_at timestamptz not null default now(),
  check (sender_id <> receiver_id)
);

create index profiles_unique_code_idx on public.profiles (unique_code);
create index contacts_user_id_idx on public.contacts (user_id);
create index friend_requests_addressee_id_idx on public.friend_requests (addressee_id);
create index messages_pair_created_at_idx on public.messages (sender_id, receiver_id, created_at);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at
before update on public.profiles
for each row execute function public.touch_updated_at();

create trigger friend_requests_touch_updated_at
before update on public.friend_requests
for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, unique_code, bio)
  values (
    new.id,
    lower(coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))),
    upper(coalesce(new.raw_user_meta_data->>'unique_code', substring(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
    'Hey there! I''m using NexChat.'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.accept_friend_request(request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  request_row public.friend_requests%rowtype;
begin
  select *
  into request_row
  from public.friend_requests
  where id = request_id
  for update;

  if not found then
    raise exception 'Friend request not found';
  end if;

  if auth.uid() not in (request_row.requester_id, request_row.addressee_id) then
    raise exception 'You cannot accept this friend request';
  end if;

  update public.friend_requests
  set status = 'accepted'
  where id = request_id;

  insert into public.contacts (user_id, contact_id)
  values
    (request_row.requester_id, request_row.addressee_id),
    (request_row.addressee_id, request_row.requester_id)
  on conflict do nothing;
end;
$$;

alter table public.profiles enable row level security;
alter table public.contacts enable row level security;
alter table public.friend_requests enable row level security;
alter table public.messages enable row level security;

create policy "Authenticated users can read profiles"
on public.profiles for select
to authenticated
using (true);

create policy "Users can update their own profile"
on public.profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Users can read their contacts"
on public.contacts for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can add their contacts"
on public.contacts for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can update their contacts"
on public.contacts for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can read related friend requests"
on public.friend_requests for select
to authenticated
using (auth.uid() in (requester_id, addressee_id));

create policy "Users can create outgoing friend requests"
on public.friend_requests for insert
to authenticated
with check (auth.uid() = requester_id);

create policy "Request participants can update requests"
on public.friend_requests for update
to authenticated
using (auth.uid() in (requester_id, addressee_id))
with check (auth.uid() in (requester_id, addressee_id));

create policy "Users can read their messages"
on public.messages for select
to authenticated
using (auth.uid() in (sender_id, receiver_id));

create policy "Users can send messages"
on public.messages for insert
to authenticated
with check (auth.uid() = sender_id);

create policy "Users can mark received messages seen"
on public.messages for update
to authenticated
using (auth.uid() = receiver_id)
with check (auth.uid() = receiver_id);

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.friend_requests;
alter publication supabase_realtime add table public.contacts;
