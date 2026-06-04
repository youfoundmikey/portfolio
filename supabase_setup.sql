-- ══════════════════════════════════
-- MIKEY PORTFOLIO — DATABASE SETUP
-- Run this in Supabase SQL Editor
-- ══════════════════════════════════

create table if not exists tracks (
  id text primary key,
  title text not null,
  genre text,
  year text,
  color text default '#FFB5C8',
  src_url text,
  sort_order int default 0,
  created_at timestamptz default now()
);

create table if not exists playlists (
  id text primary key,
  name text not null,
  color text default '#FFB5C8',
  year text,
  sort_order int default 0
);

create table if not exists playlist_tracks (
  playlist_id text references playlists(id) on delete cascade,
  track_id text references tracks(id) on delete cascade,
  sort_order int default 0,
  primary key (playlist_id, track_id)
);

create table if not exists albums (
  id text primary key,
  name text not null,
  color text default '#B5EAD7',
  year text,
  sort_order int default 0
);

create table if not exists album_tracks (
  album_id text references albums(id) on delete cascade,
  track_id text references tracks(id) on delete cascade,
  sort_order int default 0,
  primary key (album_id, track_id)
);

create table if not exists music_tools (
  id serial primary key,
  name text not null
);

create table if not exists design_items (
  id text primary key,
  label text,
  cat text,
  color text default '#FFB5C8',
  img_url text,
  title text,
  description text,
  sort_order int default 0
);

create table if not exists fits (
  id text primary key,
  tag text,
  name text,
  img_url text,
  color text default '#FFB5C8',
  sort_order int default 0
);

create table if not exists inspo_pins (
  id text primary key,
  emoji text,
  cat text,
  color text default '#FFB5C8',
  text text,
  sort_order int default 0
);

create table if not exists settings (
  key text primary key,
  value text
);

-- Allow public read + write (personal site, tighten later)
alter table tracks       disable row level security;
alter table playlists    disable row level security;
alter table playlist_tracks disable row level security;
alter table albums       disable row level security;
alter table album_tracks disable row level security;
alter table music_tools  disable row level security;
alter table design_items disable row level security;
alter table fits         disable row level security;
alter table inspo_pins   disable row level security;
alter table settings     disable row level security;

-- ── Seed default data ──
insert into music_tools (name) values
  ('FL Studio'),('Ableton'),('Logic Pro'),('808s'),('Sample Flipping'),('Vocal Chops')
on conflict do nothing;

insert into tracks (id, title, genre, year, color, sort_order) values
  ('t1','Soft Noise','Lo-fi / Ambient','2024','#FFB5C8',0),
  ('t2','Golden Hour','R&B / Soul','2024','#B5EAD7',1),
  ('t3','Lavender Dreams','Trap / Experimental','2023','#FFD4B2',2),
  ('t4','Midnight Haze','Alternative / Chill','2023','#C9B8E8',3),
  ('t5','Neon Peach','Hyperpop / Electronic','2023','#FFF1A8',4)
on conflict do nothing;

insert into playlists (id, name, color, sort_order) values
  ('pl1','Chill Wave','#FFB5C8',0),
  ('pl2','Late Nights','#C9B8E8',1)
on conflict do nothing;

insert into albums (id, name, color, year, sort_order) values
  ('al1','Vol. 1','#B5EAD7','2024',0)
on conflict do nothing;

insert into design_items (id, label, cat, color, title, description, sort_order) values
  ('d1','Branding','BRANDING','#FFB5C8','Soft Studio','Full identity system',0),
  ('d2','EP Artwork','COVER ART','#B5EAD7','EP Artwork','Visual rollout',1),
  ('d3','Event Flyer','PRINT','#FFD4B2','Event Flyers','Posters & promo',2),
  ('d4','App Design','DIGITAL/UI','#C9B8E8','App Concepts','Mobile UI concepts',3),
  ('d5','Type Work','TYPOGRAPHY','#FFF1A8','Type Exploration','Experimental lettering',4),
  ('d6','Retouching','PHOTO EDIT','#B5D8F7','Photo Editing','Retouching & color',5)
on conflict do nothing;

insert into fits (id, tag, name, color, sort_order) values
  ('f1','CASUAL','The Everyday Fit','#FFB5C8',0),
  ('f2','EVENT','When I Pull Up','#C9B8E8',1),
  ('f3','STUDIO','In the Lab','#B5EAD7',2),
  ('f4','NIGHT','After Hours','#FFD4B2',3),
  ('f5','VIBES','Just Existing','#B5D8F7',4)
on conflict do nothing;

insert into inspo_pins (id, emoji, cat, color, text, sort_order) values
  ('i1','🎹','music','#FFB5C8','Late night sessions with no plan.',0),
  ('i2','🧥','fashion','#C9B8E8','Oversized silhouettes. Always.',1),
  ('i3','🎬','film','#FFF1A8','A24 does something to the soul.',2),
  ('i4','🖋️','design','#B5EAD7','Typography is just vibes in font form.',3),
  ('i5','☕','life','#FFD4B2','Morning coffee. Sacred.',4),
  ('i6','🎧','music','#B5D8F7','Frank Ocean proved you don''t have to rush greatness.',5)
on conflict do nothing;
