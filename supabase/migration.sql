create table if not exists settings (
  key text primary key,
  value text not null
);

create table if not exists pages (
  id bigserial primary key,
  slug text unique not null,
  title text not null,
  visible integer not null default 1,
  sort_order integer not null default 0
);

create table if not exists photos (
  id bigserial primary key,
  src text not null,
  category text not null default 'memories',
  caption text not null default '',
  visible integer not null default 1,
  sort_order integer not null default 0
);

create table if not exists sessions (
  token text primary key,
  created_at timestamptz not null default now()
);

create table if not exists garden_plants (
  id bigserial primary key,
  x double precision not null,
  y double precision not null,
  flower text not null,
  size double precision not null,
  created_at timestamptz not null default now()
);
insert into settings (key, value) values
  ('siteName','Soh Soh'),
  ('heroTitle','Soh Soh, How Much I Love You'),
  ('heroSubtitle','For the most beautiful girl in my world'),
  ('heroTyping','Every heartbeat of mine whispers your name...'),
  ('heroNameLine','Ei Wai Lwin Htet'),
  ('heroNickname','my lovely Soh Soh'),
  ('loveLetterTitle','A Love Letter For Soh Soh 💌'),
  ('loveLetterGreeting','My Dearest Soh Soh,'),
  ('loveLetterBody','From the moment you came into my life, everything started to feel more beautiful. Your smile lights up my world like the softest sunshine after a long night, and your laugh is the sweetest melody I have ever known. You are the peace my heart was looking for, and the happiness I never want to lose.

Every day with you feels special. Your kindness, your strength, your gentle heart, and the way you see the world inspire me more than you know. I find myself falling in love with you again and again — in every conversation, every little moment, and every memory we share.

Soh Soh, I promise to cherish you, support you, and love you with all that I am. You are my favorite person, my sweetest thought, and my forever. Thank you for being you, and thank you for making my world so much brighter.'),
  ('loveLetterSign','Aung Pyae Sone 💖'),
  ('footerText','Made with 💜 by Aung Pyae Sone for Soh Soh (Ei Wai Lwin Htet)'),
  ('footerDates','Her birthday: 30 July 2002 • My birthday: 13 October 2002'),
  ('themeColor','#E11D68'),
  ('bgColor','#FFF5F8'),
  ('fontStyle','romantic'),
  ('adminEmail','aungpyaesone.sohsoh@gmail.com'),
  ('adminPassword','119121'),
  ('adminPassword2','114000'),
  ('finalTitle','So How Much Do I Love You, Soh Soh?'),
  ('finalText','I love you more than words can express, more than numbers can count, more than time can measure. My love for you, Soh Soh, is as endless as the universe, as deep as the ocean, and as bright as the stars.')
on conflict (key) do nothing;
insert into pages (slug, title, visible, sort_order) values
  ('home','Home',1,0),
  ('gallery','Photos',1,1),
  ('meter','Love Meter',1,2),
  ('reasons','Reasons',1,3),
  ('memories','Memories',1,4),
  ('quotes','Quotes',1,5),
  ('garden','Rose Garden',1,6),
  ('letter','Love Letter',1,7),
  ('dates','Special Dates',1,8),
  ('timeline','Our Story',1,9)
on conflict (slug) do nothing;
insert into photos (src, category, caption, visible, sort_order) values
  ('/photo/001.jpg','featured','Soh Soh',1,0),
  ('/photo/002.jpg','memories','Beautiful moment',1,1),
  ('/photo/003.jpg','memories','Sweet smile',1,2),
  ('/photo/004.jpg','memories','Lovely',1,3),
  ('/photo/005.jpg','cute','Cute moment',1,4),
  ('/photo/006.jpg','cute','So cute',1,5),
  ('/photo/007.jpg','memories','Memory',1,6),
  ('/photo/008.jpg','memories','Precious',1,7),
  ('/photo/009.jpg','special','Special day',1,8),
  ('/photo/010.jpg','special','Special moment',1,9),
  ('/photo/011.jpg','cute','Sweet',1,10),
  ('/photo/012.jpg','memories','My favorite',1,11);
