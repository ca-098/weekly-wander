-- ============================================================
-- Weekly Wander: demo data (Phase 3)
-- Paste this whole file into Supabase → SQL Editor → Run.
-- Safe to run again: it clears the seeded data first.
--
-- All sponsors ("Featured" businesses) are FICTIONAL.
-- Real places are listed as ordinary, unsponsored ideas.
-- ============================================================

-- ---------- 0. Small schema addition: rewards can belong to a city ----------
alter table public.rewards add column if not exists city text;

-- ---------- 1. Reset previously seeded data ----------
delete from auth.users where email like '%@wanderdemo.test';   -- demo users (cascades to their data)
delete from public.event_rsvps;
delete from public.events;
delete from public.user_rewards;
delete from public.rewards;
delete from public.saved_activities;
delete from public.weekly_picks;
delete from public.logs;
delete from public.activities;

-- ============================================================
-- 2. ACTIVITIES
-- size: simple (home/neighborhood) · medium (new in town) · large (farther / longer)
-- city: null = at-home idea shown in every city
-- ============================================================
insert into public.activities
  (title, description, size, category, city, budget, who_with, is_featured, business_name, address, emoji)
values
-- ---------- Featured (fictional sponsors) ----------
('Try a beginner bouldering session', 'First visit includes shoes and a 20-minute intro to bouldering. No experience needed.', 'medium', 'fitness', 'Pullman, WA', '$', '{solo,friends,new_people}', true, 'Palouse Peak Climbing Gym', 'Downtown Pullman', '🧗'),
('Coffee cupping at a local roastery', 'Taste four single-origin coffees side by side and learn how they are roasted.', 'medium', 'food', 'Pullman, WA', '$', '{solo,friends,new_people}', true, 'Rolling Hills Roastery', 'Main St, Pullman', '☕'),
('Wheel-throwing intro class', 'Make your first bowl on a pottery wheel. Pick it up glazed two weeks later.', 'medium', 'arts', 'Pullman, WA', '$$', '{solo,friends,new_people}', true, 'Prairie Pottery Studio', 'Pullman, WA', '🏺'),
('Climb your first top-rope route', 'Belay lesson plus open climbing. Great way to meet a climbing buddy.', 'medium', 'fitness', 'Seattle, WA', '$$', '{solo,friends,new_people}', true, 'Cascade Climb Collective', 'Fremont, Seattle', '🧗'),
('Latte art 101', 'Learn to pour a heart (and maybe a tulip) in a one-hour hands-on class.', 'medium', 'food', 'Seattle, WA', '$', '{solo,friends,new_people}', true, 'Sound & Sip Coffee', 'Capitol Hill, Seattle', '☕'),
('Paint & pour night', 'Guided painting session with drinks. Leave with your own canvas.', 'medium', 'arts', 'Seattle, WA', '$$', '{friends,new_people}', true, 'Puget Paint & Pour', 'Ballard, Seattle', '🎨'),
('Sunset kayak paddle', 'Two-hour guided paddle on Lake Union at golden hour. Kayaks and life vests included.', 'large', 'outdoors', 'Seattle, WA', '$$', '{solo,friends,new_people}', true, 'Emerald Kayak Co.', 'Lake Union, Seattle', '🛶'),

-- ---------- Pullman, WA ----------
('Hike the Kamiak Butte loop', 'A 3.5-mile forested loop with wide views over the Palouse hills.', 'medium', 'outdoors', 'Pullman, WA', 'free', '{solo,friends}', false, null, 'Kamiak Butte County Park, Palouse, WA', '🥾'),
('Watch sunset from Steptoe Butte', 'Drive to the summit for a 360° view of the rolling Palouse at golden hour.', 'large', 'outdoors', 'Pullman, WA', 'free', '{solo,friends}', false, null, 'Steptoe Butte State Park, WA', '🌄'),
('Day trip to Palouse Falls', 'See one of the most dramatic waterfalls in the state, about 1.5 hours away.', 'large', 'outdoors', 'Pullman, WA', '$', '{friends,new_people}', false, null, 'Palouse Falls State Park, WA', '🏞️'),
('Bike the Bill Chipman Palouse Trail', 'Paved 7-mile trail between Pullman and Moscow. Grab lunch at the far end.', 'medium', 'fitness', 'Pullman, WA', 'free', '{solo,friends}', false, null, 'Bill Chipman Palouse Trail, Pullman', '🚴'),
('Riverside picnic at Wawawai Park', 'Pack lunch and spend the afternoon by the Snake River canyon.', 'large', 'outdoors', 'Pullman, WA', '$', '{friends}', false, null, 'Wawawai County Park, WA', '🧺'),
('Ice cream at Ferdinand''s', 'Try WSU Creamery ice cream and a taste of Cougar Gold cheese.', 'medium', 'food', 'Pullman, WA', '$', '{solo,friends}', false, null, 'WSU Campus, Pullman', '🍦'),
('Explore the Schnitzer Museum of Art', 'Free contemporary art museum on campus with rotating exhibits.', 'medium', 'arts', 'Pullman, WA', 'free', '{solo,friends}', false, null, 'WSU Campus, Pullman', '🖼️'),
('Visit the Conner Museum of Zoology', 'Thousands of birds and mammals in one free natural-history collection.', 'medium', 'learning', 'Pullman, WA', 'free', '{solo,friends}', false, null, 'Abelson Hall, WSU Campus', '🦉'),
('See the grizzlies at the WSU Bear Center', 'Watch research grizzly bears from the public viewing area.', 'medium', 'learning', 'Pullman, WA', 'free', '{solo,friends}', false, null, 'WSU Bear Center, Pullman', '🐻'),
('Hands-on fun at the Palouse Discovery Science Center', 'Interactive science exhibits. Fun to do with a friend.', 'medium', 'learning', 'Pullman, WA', '$', '{friends}', false, null, 'Pullman, WA', '🔬'),
('Stroll Lawson Gardens', 'Quiet formal gardens with views over town. Bring a book.', 'simple', 'wellness', 'Pullman, WA', 'free', '{solo}', false, null, 'Lawson Gardens, Pullman', '🌷'),
('Join a WSU Outdoor Rec trip', 'Sign up for a guided group outing and meet other people who love the outdoors.', 'large', 'social', 'Pullman, WA', '$', '{new_people}', false, null, 'University Recreation, WSU', '🏕️'),
('Trivia night at a local brewery', 'Form a team (or join one) at Paradise Creek Brewery trivia.', 'medium', 'games', 'Pullman, WA', '$', '{friends,new_people}', false, null, 'Paradise Creek Brewery, Pullman', '🧠'),
('Volunteer with the Palouse-Clearwater Environmental Institute', 'Help with a restoration planting or stream clean-up.', 'medium', 'volunteering', 'Pullman, WA', 'free', '{solo,new_people}', false, null, 'Pullman, WA', '🌱'),
('Swim laps at the Pullman Aquatic Center', 'Drop-in lap swim. Try a set of 20 laps.', 'simple', 'fitness', 'Pullman, WA', '$', '{solo}', false, null, 'Pullman Aquatic Center', '🏊'),
('Library card + a new genre', 'Get a Neill Public Library card and check out a book from a genre you never read.', 'simple', 'learning', 'Pullman, WA', 'free', '{solo}', false, null, 'Neill Public Library, Pullman', '📚'),

-- ---------- Seattle, WA ----------
('Walk the Discovery Park Loop Trail', '2.8-mile loop through forest and meadow, with a detour down to the lighthouse beach.', 'medium', 'outdoors', 'Seattle, WA', 'free', '{solo,friends}', false, null, 'Discovery Park, Magnolia', '🥾'),
('Eat your way through Pike Place Market', 'Try three things you have never tasted from three different stalls.', 'medium', 'food', 'Seattle, WA', '$', '{solo,friends}', false, null, 'Pike Place Market', '🐟'),
('Olympic Sculpture Park at sunset', 'Free outdoor sculptures with views of the Sound and the Olympics.', 'simple', 'arts', 'Seattle, WA', 'free', '{solo,friends}', false, null, 'Olympic Sculpture Park, Belltown', '🗿'),
('Seattle Art Museum', 'Pick one gallery and actually slow down in it.', 'medium', 'arts', 'Seattle, WA', '$$', '{solo,friends}', false, null, 'Seattle Art Museum, Downtown', '🖼️'),
('Chihuly Garden and Glass', 'Huge glass installations indoors and in the garden.', 'medium', 'arts', 'Seattle, WA', '$$', '{friends}', false, null, 'Seattle Center', '🌸'),
('Museum of Pop Culture', 'Music, sci-fi and gaming exhibits. Try the sound lab.', 'medium', 'music', 'Seattle, WA', '$$', '{friends}', false, null, 'Seattle Center', '🎸'),
('Watch boats at the Ballard Locks', 'See boats rise and fall, then check the fish ladder.', 'medium', 'learning', 'Seattle, WA', 'free', '{solo,friends}', false, null, 'Hiram M. Chittenden Locks, Ballard', '⚓'),
('Kerry Park skyline view', 'The classic postcard view of the Space Needle and (on clear days) Rainier.', 'simple', 'outdoors', 'Seattle, WA', 'free', '{solo,friends}', false, null, 'Kerry Park, Queen Anne', '🌆'),
('Run or walk the Green Lake loop', 'A flat 2.8-mile loop. Great for a first run club meetup.', 'simple', 'fitness', 'Seattle, WA', 'free', '{solo,friends,new_people}', false, null, 'Green Lake Park', '🏃'),
('Bike a stretch of the Burke-Gilman Trail', 'Rent a bike and ride from Fremont toward Lake Washington.', 'medium', 'fitness', 'Seattle, WA', '$', '{solo,friends}', false, null, 'Burke-Gilman Trail', '🚴'),
('Find calm at Kubota Garden', 'A free Japanese garden with bridges, ponds and quiet paths.', 'medium', 'wellness', 'Seattle, WA', 'free', '{solo}', false, null, 'Kubota Garden, Rainier Beach', '🎋'),
('Browse Elliott Bay Book Company', 'Pick up a staff pick and read the first chapter in the café.', 'simple', 'learning', 'Seattle, WA', '$', '{solo}', false, null, 'Capitol Hill, Seattle', '📖'),
('Explore the Seattle Central Library', 'Free and architecturally wild. Find the red floor.', 'simple', 'learning', 'Seattle, WA', 'free', '{solo,friends}', false, null, 'Downtown Seattle', '🏛️'),
('Bonfire at Alki Beach', 'Grab food, watch the skyline light up across the water.', 'medium', 'social', 'Seattle, WA', 'free', '{friends,new_people}', false, null, 'Alki Beach, West Seattle', '🔥'),
('Ferry to Bainbridge Island', 'Ride the ferry, wander Winslow, ferry back at sunset.', 'large', 'outdoors', 'Seattle, WA', '$', '{solo,friends}', false, null, 'Seattle Ferry Terminal, Pier 52', '⛴️'),
('Hike Rattlesnake Ledge', '4-mile round trip with a big lake view at the top, about 45 minutes from the city.', 'large', 'outdoors', 'Seattle, WA', 'free', '{friends,new_people}', false, null, 'Rattlesnake Lake, North Bend', '⛰️'),
('Day at Mount Rainier (Paradise)', 'Wildflower meadows or snow, depending on the season. A full-day trip.', 'large', 'outdoors', 'Seattle, WA', '$$', '{friends}', false, null, 'Mount Rainier National Park', '🏔️'),
('See Snoqualmie Falls', 'A 268-foot waterfall with an easy trail to the lower viewpoint.', 'large', 'outdoors', 'Seattle, WA', 'free', '{solo,friends}', false, null, 'Snoqualmie, WA', '💦'),
('Catch a live show at The Crocodile', 'Pick a band you have never heard of and go.', 'medium', 'music', 'Seattle, WA', '$$', '{friends,new_people}', false, null, 'Belltown, Seattle', '🎤'),
('Join a trail work party', 'Spend a day fixing trails with a volunteer crew. Tools and lunch provided.', 'large', 'volunteering', 'Seattle, WA', 'free', '{solo,new_people}', false, null, 'Trails around Seattle', '⛏️'),
('Board game café night', 'Pick a game you have never played and learn it from the staff.', 'medium', 'games', 'Seattle, WA', '$', '{friends,new_people}', false, null, 'Seattle, WA', '🎲'),

-- ---------- At home / anywhere (city = null) ----------
('Start a popular book series', 'Read the first book of a series everyone talks about.', 'simple', 'learning', null, 'free', '{solo}', false, null, null, '📚'),
('Cook a cuisine you have never made', 'Pick a country, find a recipe, and cook a full meal.', 'simple', 'food', null, '$', '{solo,friends}', false, null, null, '🍜'),
('Bake bread from scratch', 'A simple no-knead loaf. Share a slice with a neighbor.', 'simple', 'food', null, '$', '{solo}', false, null, null, '🍞'),
('Learn 20 phrases in a new language', 'Enough to order food and say thank you.', 'simple', 'learning', null, 'free', '{solo}', false, null, null, '🗣️'),
('Host a board game night', 'Invite 3 people, including one you want to know better.', 'simple', 'games', null, 'free', '{friends,new_people}', false, null, null, '🎲'),
('Phone-free Saturday', 'Put your phone in a drawer from breakfast to dinner. Journal how it felt.', 'simple', 'wellness', null, 'free', '{solo}', false, null, null, '📵'),
('Sketch your street', 'Sit outside for 30 minutes and draw what you see. No skill needed.', 'simple', 'arts', null, 'free', '{solo}', false, null, null, '✏️'),
('Sunrise walk around your neighborhood', 'Find one street you have never walked down.', 'simple', 'outdoors', null, 'free', '{solo,friends}', false, null, null, '🌅'),
('Follow a beginner yoga video', 'A 30-minute session. Try it three days this week.', 'simple', 'wellness', null, 'free', '{solo}', false, null, null, '🧘'),
('Write letters to three friends', 'Handwritten. Mail them.', 'simple', 'social', null, '$', '{solo}', false, null, null, '✉️'),
('Listen to an album start to finish', 'No skipping, no scrolling. Just listen.', 'simple', 'music', null, 'free', '{solo}', false, null, null, '🎧'),
('Grow a windowsill herb garden', 'Basil, mint or chives. Cook with them in a month.', 'simple', 'learning', null, '$', '{solo}', false, null, null, '🌿'),
('Learn three card tricks', 'Then show them off at your next hangout.', 'simple', 'games', null, 'free', '{solo,friends}', false, null, null, '🃏'),
('Clean up your block', 'Grab a bag and gloves and pick up litter for an hour.', 'simple', 'volunteering', null, 'free', '{solo,friends}', false, null, null, '🧤');

-- ============================================================
-- 3. REWARDS (milestones at 4, 12, 26, 52 adventures)
-- Gift cards come from the FICTIONAL sponsors, one per city + interest.
-- ============================================================
insert into public.rewards (milestone, type, name, description, value, sponsor_name, category, city) values
(4,  'theme', 'Golden Hour theme', 'A warm sunset color theme for your app.', 'sunset', null, null, null),
(4,  'badge', 'First Month', 'Four adventures in. The habit is forming!', '🌱', null, null, null),
(12, 'icon',  'Fox profile icon', 'A clever fox for your profile.', '🦊', null, null, null),
(12, 'badge', 'Season Wanderer', 'Twelve weeks of new experiences.', '🍂', null, null, null),
(26, 'theme', 'Lakeside theme', 'Cool blues and pine greens.', 'lake', null, null, null),
(26, 'badge', 'Half-Year Hero', 'Six months of weekly adventures.', '🏅', null, null, null),
(52, 'icon',  'Summit profile icon', 'You climbed the whole year.', '🏔️', null, null, null),
(52, 'badge', 'Year of Wander', '52 new experiences. Legendary.', '🏆', null, null, null);

insert into public.rewards (milestone, type, name, description, value, sponsor_name, category, city)
select m.milestone, 'gift_card',
       m.label || ' at ' || s.sponsor,
       'A thank-you from a Weekly Wander sponsor (demo only, not a real gift card).',
       m.label, s.sponsor, s.category, s.city
from (values (12, '$10 gift card'), (26, '$25 gift card'), (52, 'Experience pass')) as m(milestone, label)
cross join (values
  ('Pullman, WA', 'outdoors', 'Palouse Peak Climbing Gym'),
  ('Pullman, WA', 'food',     'Rolling Hills Roastery'),
  ('Pullman, WA', 'arts',     'Prairie Pottery Studio'),
  ('Seattle, WA', 'outdoors', 'Emerald Kayak Co.'),
  ('Seattle, WA', 'food',     'Sound & Sip Coffee'),
  ('Seattle, WA', 'arts',     'Puget Paint & Pour')
) as s(city, category, sponsor);

-- ============================================================
-- 4. POP-UP EVENTS (dates are relative to the day you run this)
-- ============================================================
insert into public.events (city, title, description, location, starts_at, emoji) values
('Pullman, WA', 'Sunset picnic meetup', 'Bring a snack to share and meet other new-in-town wanderers.', 'Sunnyside Park, Pullman', date_trunc('day', now()) + interval '5 days 18 hours', '🧺'),
('Pullman, WA', 'Board game pop-up', 'Tables, games and coffee provided by Rolling Hills Roastery.', 'Rolling Hills Roastery', date_trunc('day', now()) + interval '9 days 19 hours', '🎲'),
('Pullman, WA', 'Kamiak Butte group hike', 'Easy-paced group hike. Carpool from campus.', 'Kamiak Butte County Park', date_trunc('day', now()) + interval '16 days 10 hours', '🥾'),
('Seattle, WA', 'Green Lake walk & talk', 'One loop, lots of new people. Coffee after.', 'Green Lake Park, east entrance', date_trunc('day', now()) + interval '4 days 9 hours', '🚶'),
('Seattle, WA', 'Pottery pop-up night', 'Hand-build a mug with other wanderers.', 'Puget Paint & Pour, Ballard', date_trunc('day', now()) + interval '10 days 18 hours', '🏺'),
('Seattle, WA', 'Discovery Park sunset hike', 'Meet at the visitor center, finish at the lighthouse.', 'Discovery Park Visitor Center', date_trunc('day', now()) + interval '15 days 16 hours', '🌅');

-- ============================================================
-- 5. DEMO USERS
-- Demo login:  demo@wanderdemo.test  /  wanderdemo
-- The four friends get random passwords (nobody can log in as them).
-- ============================================================
insert into auth.users
  (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
   raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
   confirmation_token, email_change, email_change_token_new, recovery_token)
select '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
       extensions.crypt(u.password, extensions.gen_salt('bf')), now(),
       '{"provider":"email","providers":["email"]}'::jsonb,
       jsonb_build_object('username', u.username, 'display_name', u.display_name),
       now() - interval '100 days', now(), '', '', '', ''
from (values
  ('d0000000-0000-4000-8000-000000000001'::uuid, 'demo@wanderdemo.test',  'wanderdemo',              'alex_wanders', 'Alex Rivera'),
  ('d0000000-0000-4000-8000-000000000002'::uuid, 'maya@wanderdemo.test',  gen_random_uuid()::text,   'maya_hikes',   'Maya Chen'),
  ('d0000000-0000-4000-8000-000000000003'::uuid, 'jordan@wanderdemo.test', gen_random_uuid()::text,  'jordan_e',     'Jordan Ellis'),
  ('d0000000-0000-4000-8000-000000000004'::uuid, 'priya@wanderdemo.test', gen_random_uuid()::text,   'priya_n',      'Priya Nair'),
  ('d0000000-0000-4000-8000-000000000005'::uuid, 'sam@wanderdemo.test',   gen_random_uuid()::text,   'sam_okafor',   'Sam Okafor')
) as u(id, email, password, username, display_name);

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id, u.id::text,
       jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
       'email', now(), now(), now()
from auth.users u
where u.email like '%@wanderdemo.test';

-- Profiles were auto-created by the signup trigger; fill in onboarding answers.
update public.profiles p set
  city = v.city, interests_liked = v.liked, interests_hidden = v.hidden,
  life_stage = v.stage, budget = v.budget, who_with = v.who, icon = v.icon,
  theme = v.theme, onboarded = true
from (values
  ('d0000000-0000-4000-8000-000000000001'::uuid, 'Pullman, WA', '{outdoors,food,learning,social}'::text[], '{music}'::text[], '{recent_grad,new_to_city,working_9_5}'::text[], '{free,$}'::text[], '{solo,new_people}'::text[], '🦊', 'sunset'),
  ('d0000000-0000-4000-8000-000000000002'::uuid, 'Pullman, WA', '{outdoors,fitness}', '{}', '{recent_grad}', '{free}', '{friends}', '🥾', 'forest'),
  ('d0000000-0000-4000-8000-000000000003'::uuid, 'Pullman, WA', '{games,food,music}', '{}', '{working_9_5}', '{$}', '{friends,new_people}', '🎲', 'forest'),
  ('d0000000-0000-4000-8000-000000000004'::uuid, 'Seattle, WA', '{arts,food,wellness}', '{}', '{new_to_city}', '{$,$$}', '{solo,new_people}', '🎨', 'forest'),
  ('d0000000-0000-4000-8000-000000000005'::uuid, 'Seattle, WA', '{outdoors,music,social}', '{}', '{recent_grad,roommates}', '{free,$}', '{friends}', '🎸', 'forest')
) as v(id, city, liked, hidden, stage, budget, who, icon, theme)
where p.id = v.id;

-- Alex (demo) is friends with Maya, Jordan and Priya
insert into public.friendships (user_id, friend_id) values
('d0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000002'),
('d0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000003'),
('d0000000-0000-4000-8000-000000000004', 'd0000000-0000-4000-8000-000000000001');

-- ============================================================
-- 6. DEMO LOGS: Alex completed one adventure each of the last 12 weeks
-- (this week is still open, so the "Pick your adventure" banner shows)
-- points = size points + 5 per week of streak at that time
-- ============================================================
insert into public.logs (user_id, activity_id, week_start, journal, people_met, photo_preset, points_earned, created_at)
select 'd0000000-0000-4000-8000-000000000001', a.id,
       (date_trunc('week', current_date)::date - 7 * v.weeks_ago),
       v.journal, v.people, v.photo,
       (case a.size when 'simple' then 10 when 'medium' then 25 else 50 end) + 5 * (13 - v.weeks_ago),
       (date_trunc('week', current_date)::date - 7 * v.weeks_ago) + interval '5 days 15 hours'
from (values
  (12, 'Sunrise walk around your neighborhood', 'Found a tiny bakery two streets over that I never knew existed.', '{}'::text[], 'sunset'),
  (11, 'Hike the Kamiak Butte loop', 'Windy at the top but the view was unreal. Legs are sore.', '{Maya}', 'trail'),
  (10, 'Start a popular book series', 'Finished book one in four days. Already ordered book two.', '{}', 'books'),
  (9,  'Trivia night at a local brewery', 'Joined a random team. We came in 3rd! Swapped numbers with the team captain.', '{Jordan,Riley,Chris}', 'food'),
  (8,  'Ice cream at Ferdinand''s', 'Cougar Gold cheese is weirdly addictive.', '{}', 'food'),
  (7,  'Watch sunset from Steptoe Butte', 'Best sunset of my life. Totally worth the drive.', '{Maya,Jordan}', 'sunset'),
  (6,  'Explore the Schnitzer Museum of Art', 'Spent 20 minutes on one painting. Felt very grown-up.', '{}', 'art'),
  (5,  'Coffee cupping at a local roastery', 'I can actually taste "blueberry notes" now. Met a fellow coffee nerd.', '{Dana}', 'coffee'),
  (4,  'Cook a cuisine you have never made', 'Made Thai green curry from scratch. Roommate approved.', '{}', 'food'),
  (3,  'Join a WSU Outdoor Rec trip', 'Group snowshoe trip! Met five people, two of them also just moved here.', '{Sofia,Marcus,Lena,Theo,Kai}', 'trail'),
  (2,  'Library card + a new genre', 'Picked up sci-fi for the first time. Hooked.', '{}', 'books'),
  (1,  'Day trip to Palouse Falls', 'Long drive, huge payoff. Brought Maya and her friend Ana.', '{Maya,Ana}', 'water')
) as v(weeks_ago, title, journal, people, photo)
join public.activities a on a.title = v.title;

-- Friends' recent logs (for the social feed)
insert into public.logs (user_id, activity_id, week_start, journal, people_met, photo_preset, points_earned, created_at)
select v.user_id::uuid, a.id,
       (date_trunc('week', current_date)::date - 7 * v.weeks_ago),
       v.journal, v.people, v.photo,
       (case a.size when 'simple' then 10 when 'medium' then 25 else 50 end) + 5 * v.streak,
       -- never in the future: this week's posts are capped at a few hours ago
       least((date_trunc('week', current_date)::date - 7 * v.weeks_ago) + interval '5 days 11 hours',
             now() - interval '3 hours' - v.streak * interval '40 minutes')
from (values
  ('d0000000-0000-4000-8000-000000000002', 0, 'Bike the Bill Chipman Palouse Trail', 'Rode all the way to Moscow for tacos.', '{}'::text[], 'trail', 3),
  ('d0000000-0000-4000-8000-000000000002', 1, 'Try a beginner bouldering session', 'Fell a lot. Loved it.', '{Alex}', 'city', 2),
  ('d0000000-0000-4000-8000-000000000003', 0, 'Host a board game night', 'Taught everyone Catan. Chaos.', '{Alex,Sam}', 'food', 2),
  ('d0000000-0000-4000-8000-000000000003', 1, 'See the grizzlies at the WSU Bear Center', 'They were napping but still cool.', '{}', 'trail', 1),
  ('d0000000-0000-4000-8000-000000000004', 0, 'Paint & pour night', 'My canvas is... abstract. Met two people from my building!', '{Hana,Leo}', 'art', 5),
  ('d0000000-0000-4000-8000-000000000004', 1, 'Find calm at Kubota Garden', 'So quiet. Needed this.', '{}', 'water', 4),
  ('d0000000-0000-4000-8000-000000000005', 0, 'Bonfire at Alki Beach', 'Skyline glowing across the water. Perfect night.', '{Priya,Mo}', 'sunset', 2)
) as v(user_id, weeks_ago, title, journal, people, photo, streak)
join public.activities a on a.title = v.title;

-- Every log week also has a completed weekly pick
insert into public.weekly_picks (user_id, activity_id, week_start, status, created_at)
select user_id, activity_id, week_start, 'completed', created_at - interval '3 days' from public.logs
where user_id::text like 'd0000000-%';

-- Alex's saved list
insert into public.saved_activities (user_id, activity_id)
select 'd0000000-0000-4000-8000-000000000001', id from public.activities
where title in ('Wheel-throwing intro class', 'Riverside picnic at Wawawai Park', 'Bake bread from scratch', 'Volunteer with the Palouse-Clearwater Environmental Institute');

-- Alex unlocked the 4- and 12-adventure milestones (gift card matches "outdoors" in Pullman)
insert into public.user_rewards (user_id, reward_id, unlocked_at)
select 'd0000000-0000-4000-8000-000000000001', r.id, now() - interval '7 days'
from public.rewards r
where r.milestone in (4, 12)
  and (r.type <> 'gift_card' or (r.city = 'Pullman, WA' and r.category = 'outdoors'));

-- RSVPs
insert into public.event_rsvps (user_id, event_id)
select u.id, e.id from public.events e
cross join (values
  ('d0000000-0000-4000-8000-000000000001'::uuid),
  ('d0000000-0000-4000-8000-000000000002'::uuid),
  ('d0000000-0000-4000-8000-000000000003'::uuid)) as u(id)
where e.city = 'Pullman, WA' and e.title in ('Sunset picnic meetup', 'Kamiak Butte group hike');

-- ---------- Done! Quick summary ----------
select
  (select count(*) from public.activities) as activities,
  (select count(*) from public.activities where is_featured) as featured,
  (select count(*) from public.rewards) as rewards,
  (select count(*) from public.events) as events,
  (select count(*) from public.profiles where id::text like 'd0000000-%') as demo_users,
  (select count(*) from public.logs where user_id = 'd0000000-0000-4000-8000-000000000001') as demo_logs;
