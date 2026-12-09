# Weekly Wander: Build Plan

## Context
This is an MIS325 school project. Weekly Wander is a weekly bucket-list app for 22–25-year-old recent grads (often new to a city). Each week the user plans one or more adventures (Simple / Medium / Large), does them, and logs them. Weekly accountability plus sizes that fit a real schedule is what sets it apart from "one giant list" competitors (Bucket List: The Bucket App, The Bucket List App, BucketListers). It is demo-only: no real payments, partnerships, emails or photo uploads.

**Stack:** Next.js (App Router, TypeScript, Tailwind) · GitHub · Vercel · Supabase (Postgres + Auth).
**Auth:** email + password, email confirmation turned OFF in Supabase.
**Footer:** "Made for MIS325" on every screen.
**No outside APIs:** Supabase is the only service the app talks to. No maps, AI, weather, email or other third-party APIs. All adventure, sponsor, event and reward data is seeded by us.

## Product decisions
- **Device:** laptop browser only, styled as a phone app. A ~390px phone frame sits centered on the screen with an outdoorsy background around it. Inside: a bottom tab bar (Home · Explore · Log · Social · Profile) and the footer.
- **Style:** outdoorsy & warm: earthy greens, sunset orange, cream backgrounds, rounded cards, friendly font, trail-map/postcard feel.
- **Cities:** Pullman, WA and Seattle, WA. About 15–25 real places each (trails, cafes, museums, parks), plus location-free at-home "Simple" ideas shown everywhere. Users change cities in Settings to demo traveling.
- **Activities:** a seeded list in Supabase only. A maps API could be mentioned in the presentation as a future idea, but is not built.
- **Sponsors:** a few fictional businesses per city (e.g. "Palouse Peak Climbing Gym", "Sound & Sip Coffee"). They get a "Featured" tag, rank first, and are the only source of rewards.
- **Personalization (onboarding, editable in Settings), all multi-select checkboxes:**
  - Interests "into it" and "not for me". The categories are Outdoors & Hiking, Food & Drink, Arts & Culture, Fitness & Sports, Music & Nightlife, Learning & Skills, Games, Volunteering, Wellness, and Social Meetups.
  - Life stage: New to the city, Recent grad, Working 9–5, etc.
  - Budget: Free / $ / $$.
  - Who with: Solo / With friends / Meet new people.
  - City.
- **Ranking:** hide "not for me" categories. Then sort by Featured first, then the number of liked interests matched, then budget/who-with fit.
- **Weekly loop:** as many adventures per week as you like (weeks run Monday–Sunday); at least one logged adventure keeps the streak going. The same adventure can only be planned/logged once per week. An in-app banner says "New week! Pick your adventure" with a countdown when nothing has been picked yet. There are no emails or push notifications.
- **Log form:**
  - A journal prompt.
  - People met, as typed names only.
  - A demo-only "Add photo" button that picks from a few preset images (no uploads, no Storage).
- **Points:**
  - Simple 10 / Medium 25 / Large 50 for every adventure, plus 5 × streak weeks on the first adventure logged each week.
  - Milestones at 4, 12, 26 and 52 adventures unlock a color theme, a profile icon, a badge, and a simulated gift card or experience pass from a sponsor matching the user's interests.
  - A missed week resets the streak.
- **Social (lite):**
  - Add friends by username (instant, no requests).
  - A feed of friends' and same-city users' logged adventures.
  - Seeded pop-up events with an RSVP toggle.
  - No chat, comments or likes.
- **History & year review:**
  - A timeline of logged adventures.
  - Places visited, skills learned (Learning & Skills logs) and people met.
  - A "X / 52" progress bar.
- **Demo data:**
  - The login page has a "Try the demo account" button alongside regular sign-up.
  - The demo user has about 12 past weekly logs, an active streak, unlocked rewards, friends (who are also seeded users with logs) and RSVPs.
  - New accounts start fresh.

## Screens (routes)
| Route | Purpose |
|---|---|
| `/login`, `/signup` | Email/password + "Try the demo account" |
| `/onboarding` | Checkbox interests/life stage/budget/who-with + city |
| `/` (Home) | Weekly banner, this week's adventure, streak/points summary, Simple/Medium/Large quick picks |
| `/explore` | Browse adventures, filter by size, Featured first, save ♡, "Make this my week" |
| `/explore/[id]` | Adventure detail |
| `/saved` | Personal saved list |
| `/log` | Log this week's adventure (journal, people met, demo photo) |
| `/social` | Friends list + add by username, feed, pop-up events + RSVP |
| `/profile` | Points, streak, milestones/rewards, unlocked themes/icons, link to history and settings |
| `/history` | Timeline, people met, places, skills, 52 progress |
| `/settings` | Edit preferences, city, theme |

## Supabase tables (Row Level Security on all of them)
- `profiles` (id → auth.users, username, display_name, city, interests_liked[], interests_hidden[], life_stage[], budget[], who_with[], theme, icon, points)
- `activities` (id, title, description, size, category, city nullable for at-home, budget, tags[], is_featured, business_name, image)
- `saved_activities` (user_id, activity_id)
- `weekly_picks` (user_id, week_start, activity_id, status: picked/completed)
- `logs` (id, user_id, activity_id, week_start, journal, people_met text[], photo_preset, points_earned, created_at)
- `friendships` (user_id, friend_id)
- `events` (id, city, title, date, location, description) + `event_rsvps` (user_id, event_id)
- `rewards` (id, milestone, type, sponsor_name, description) + `user_rewards` (user_id, reward_id, unlocked_at)

The streak and points are calculated from `logs` grouped by week, not stored separately.

## Build phases
1. **Setup:** create a Next.js app and GitHub repo, then a Supabase project with confirmation off, environment variables, and a Vercel deploy. Build the phone frame, tab bar, footer and theme tokens.
2. **Auth + onboarding:** signup/login/logout, profile creation, checkbox onboarding, settings.
3. **Seed data:** SQL seed for Pullman + Seattle + at-home activities, sponsors, rewards, events, and demo users with logs.
4. **Core loop:** Explore with ranking/filters, save, pick this week's adventure, Home banner, log form.
5. **Points & rewards:** points calculation, streak, milestone unlocks, profile, theme switching.
6. **Social lite:** add friend, feed, events + RSVP.
7. **History:** timeline, people met, 52 progress.
8. **Polish + deploy:** empty states, final Vercel deploy, demo walkthrough.

## Verification
- Run the app locally and check it in the browser preview at a laptop window size.
- Sign up a new account: onboarding → explore → save → pick → log. Then confirm that points and history update and that a second adventure can be added and logged in the same week (the streak bonus only applies once).
- Log in as the demo account: confirm the streak, unlocked rewards, feed and history all show seeded data.
- Change the city from Pullman to Seattle: confirm the suggestions change and at-home ideas still appear.
- Confirm Row Level Security: one user can't edit another user's logs or saves.
- Confirm the "Made for MIS325" footer is on every screen, then check the deployed Vercel URL works end to end.
