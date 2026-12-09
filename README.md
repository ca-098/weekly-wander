# 🏕️ Weekly Wander

**One new adventure every week.** Weekly Wander is a bucket-list app for 22–25-year-old recent grads,
especially people who just moved to a new city. Instead of one giant "someday" list, you plan adventures
**each week**, sized to fit your schedule:

| Size | What it means | Points |
|---|---|---|
| 🟢 Simple | At home or around the block | 10 |
| 🟡 Medium | Something new in town | 25 |
| 🔴 Large | Farther away or more time | 50 |

Log at least one adventure a week to keep your 🔥 streak going (+5 points per streak week on your first log each week).

**Live app:** https://weekly-wander.vercel.app/ · *Made for MIS325* (a school project, demo only).

## Features

- **Personalized onboarding:** checkbox interests ("into it" / "not for me"), life stage, budget, who you go with, and city (Pullman, WA or Seattle, WA).
- **Explore:** ideas for your city plus at-home ideas, ranked by featured sponsors first, then your interests. Filter by size and ♡ save for later.
- **Weekly plan:** add as many adventures to this week as you like, then log them with a journal prompt, the names of people you met, and a demo "photo" (preset postcards, no uploads).
- **Points and rewards:** milestones at 4 / 12 / 26 / 52 adventures unlock color themes, profile icons, badges and demo gift cards from fictional local sponsors.
- **Social (lite):** add friends by @username, a feed of friends' and nearby adventures, and pop-up events with RSVP. There's no chat, likes or comments on purpose.
- **History:** your year in review (X / 52), people you met, places you've been, skills you picked up, and a timeline.
- Designed for a **laptop browser**, shown as a phone-style app.

## Try it

Click **✨ Try the demo account** on the login page to explore a full account (Alex, Pullman, with a 12+ week streak,
rewards and friends). Or sign up to start fresh.

## Tech

- **Next.js 16** (App Router, Server Components, Server Actions) + **TypeScript** + **Tailwind CSS 4**
- **Supabase:** Postgres, email/password Auth (email confirmation off), and Row Level Security on every table
- **Vercel** for hosting, with auto-deploy from GitHub
- **No outside APIs:** Supabase is the only service. Activities, sponsors, events and rewards are seeded data.

## Run it locally

1. `npm install`
2. Create `.env.local` with your Supabase project's values:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
3. In the Supabase **SQL Editor**, run these in order:
   1. `supabase/schema.sql` (tables, security rules)
   2. `supabase/migrations/002_multiple_per_week.sql`
   3. `supabase/seed.sql` (activities, sponsors, rewards, events and demo users)
4. In Supabase → Authentication → Sign In / Providers → Email, turn **off** "Confirm email".
5. `npm run dev` and open http://localhost:3000

**Reset the demo:** re-run `supabase/seed.sql` any time. It wipes and recreates the demo users and their data
(other accounts are left alone).

## Project files

```
src/app/            screens (one folder per route) + actions/ (server actions)
src/components/     phone frame, tab bar, cards, forms
src/lib/            data helpers: adventures, weeks/streaks, rewards, themes
supabase/           schema, migrations, seed data
PLAN.md             the original product plan
DEMO.md             a 5-minute presentation walkthrough
```
