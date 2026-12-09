# Weekly Wander: 5-minute demo walkthrough

**Before you present:** re-run `supabase/seed.sql` in the Supabase SQL Editor so the demo account is fresh
(anyone who clicked "Try the demo" has been adding to it). Open https://weekly-wander.vercel.app/ in a
full-screen laptop browser.

## 1. The problem (30 sec)
- Recent grads in a new city want to explore, but bucket lists are one giant "someday" list.
- Weekly Wander makes it **weekly** and **sized to your schedule**: Simple, Medium or Large.

## 2. Sign up as a new user (1 min)
1. Click **Create an account**, then enter a name, username, email and a password (6+ characters).
2. Onboarding: pick a city and check a few interests. Point out "Not for me" (those get hidden).
3. Home: the **"New week! Pick your adventure"** banner, a 🔥 0 streak, and **0/52**.

## 3. The weekly loop (1.5 min)
1. **Explore:** Featured sponsors are first, then your interests. Use the size tabs and tap ♡ to save one.
2. Open an adventure and tap **Add to this week ✓**. Home now shows it with **Log it**.
3. Add a second one ("you can do more than one a week").
4. **Log it:** tap **📷 Add photo** and pick a postcard (demo, no uploads), write a journal line and type a name you met.
5. Home now shows the streak 🔥 1, points earned and **1/52**.

## 4. The demo account: a year in (1.5 min)
1. Log out, then click **✨ Try the demo account** (Alex, Pullman).
2. **Profile:** a 12-week streak, badges, the 🦊 icon, the Golden Hour theme, and a **$10 gift card from Palouse Peak Climbing Gym**
   (fictional sponsor matched to Alex's interests). Switch the theme to show it changes the whole app.
3. **Social:** the feed of friends' adventures, then **Friends** (add `@sam_okafor` by username), then **Events** (RSVP to a pop-up).
4. **History:** tap **12/52 this year →** on Home to show the year in review: people met, places, skills and the timeline.

## 5. Wrap-up (30 sec)
- Built with Next.js, Supabase (Auth + Postgres with row-level security) and Vercel, with **no outside APIs**.
- Business model idea: local businesses pay to be **Featured** and to sponsor milestone rewards.
- Future ideas: real photo uploads, maps, more cities and push reminders.
