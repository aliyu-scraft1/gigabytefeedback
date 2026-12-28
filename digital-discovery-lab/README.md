# The Digital Discovery Lab

A separate, responsive platform for discovering AI tools, websites, creative applications, and digital resources. Demonstration content is labeled; ratings, prices, and personal testing claims are not fabricated.

## Run locally

1. Install Node.js 20 or newer.
2. Open this `digital-discovery-lab` folder in VS Code.
3. Run `npm install` in the integrated terminal.
4. Copy `.env.example` to `.env.local`.
5. For a public demo preview, leave service values blank. To enable the content-management system, configure a dedicated Supabase project using the steps below.
6. Run `npm run dev` and open `http://localhost:3000`.

## Supabase CMS and administrator

1. Create a Supabase project dedicated to The Digital Discovery Lab. Do not reuse another app's project or credentials.
2. Copy its project URL and publishable/anon key into `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
3. In Supabase SQL Editor, run `database/schema.sql`. This creates reviews and tutorials, demo seeds, a thumbnail bucket, an administrator allowlist, and row-level-security policies.
4. Create the first user in Supabase Authentication. Copy that user's UUID from the Users page, then run `insert into public.digital_discovery_admins (user_id) values ('YOUR_AUTH_USER_UUID');` in SQL Editor, replacing the placeholder with the UUID.
5. Restart the dev server and sign in at `/admin` with that Supabase account. The app checks the signed-in user against the allowlist, and database RLS restricts content CRUD to allowlisted admins.

The browser only receives the publishable/anon key. Never add a Supabase service-role key to frontend code or commit secrets. Thumbnail uploads accept JPEG, PNG, WebP, or AVIF and are limited to 5 MB by Storage configuration.

## Email integrations

Newsletter and contact forms validate input and explain when delivery is unavailable. To enable them, verify a sending domain with Resend and configure `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_TO_EMAIL`, and `RESEND_AUDIENCE_ID` in `.env.local`. Newsletter addresses are added to the configured Resend audience; admin subscriber listing requires both an authenticated allowlisted user and the Resend credentials.

The API has a small in-memory rate limit and a contact honeypot. Before a high-volume production launch, add a distributed limiter at the hosting layer or a managed rate-limiting service.

## Content guidelines

Sample products are clearly marked demonstrations, carry no ratings, and state that pricing is unverified. Demonstration notes explicitly do not claim personal testing. Replace them only with current verified information and your own documented testing. Policy pages are drafts; review them for your jurisdiction before launch. Contact/social details are not invented.

## Quality checks

From this folder run:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Deploy

Deploy `digital-discovery-lab` as its own Next.js application on a host that supports the App Router. Configure the same environment variables in the host dashboard, run the Supabase schema in your dedicated project, set up the first admin allowlist row, and verify forms before announcing the site. Keep `.env.local` out of source control.
