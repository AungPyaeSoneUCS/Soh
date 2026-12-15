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