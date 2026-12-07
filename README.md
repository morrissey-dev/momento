# Momento

Momento creates shareable digital surprises with a staged greeting, a personal message, and optional photos. This project uses Next.js App Router, React, TypeScript, Tailwind CSS, and Supabase.

## Local setup

Requirements: Node.js 20 or newer and npm.

1. Install dependencies with `npm ci`.
2. Create a Supabase project and apply [`supabase/setup.sql`](supabase/setup.sql) in the Supabase SQL editor.
3. Copy `.env.example` to `.env.local` and fill in the project URL and **publishable** (formerly anon) key from Supabase Project Settings → API Keys.
4. Run `npm run dev`, then open [http://localhost:3000](http://localhost:3000).

The browser uses only the Supabase publishable key. Do not put a service-role or secret key in a `NEXT_PUBLIC_` variable or client code. The app reports missing local configuration when someone tries to create a surprise; it does not include or invent project credentials.

## Supabase schema and access

`supabase/setup.sql` creates the `surprises` and `memories` tables, enables RLS, creates the `surprise-photos` public Storage bucket with a 5 MB limit and JPEG/PNG/WebP restrictions, and installs the `get_public_surprise(uuid)` RPC. If a project already has tables from an earlier schema, review the SQL and reconcile any column or type differences before applying it; this repository contains no original schema/migrations to compare.

The client can insert and delete surprise and memory rows under RLS, but it has no direct table read policy. The recipient route calls the RPC, which returns only recipient-facing fields for the UUID in the requested share link. Surprise UUIDs are random bearer links: anyone who obtains a link can see that surprise and its photos. This is a share-link privacy model, not authentication or access control against someone with the link. Photo objects are in a public bucket so their public URLs work; anyone who obtains an object URL can view that image. Do not store highly sensitive information or photos here.

RLS and Storage policies validate database writes and constrain bucket upload type/size/path. Client-side checks are only for usability. This unauthenticated creator endpoint can still be used by automated clients and has no rate limiting or abuse controls; add a trusted server-side creation flow and rate limits before using this for a high-volume public launch.

Anonymous delete access is intentionally not granted. If creation fails after a photo upload or after the surprise row is written, the creator UI reports any cleanup that the publishable-key client could not complete; a Supabase administrator may need to remove those partial objects or rows. Add an authenticated server-side cleanup path before production if automatic rollback is required.

## Environment variables

| Variable | Used in | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser | Supabase publishable key governed by RLS |

No service-role key is required or used by this app. Keep `.env.local` out of source control.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Routes

- `/` — Momento landing page
- `/create` — creator flow and recipient preview
- `/surprise/[id]` — public recipient experience

The former `/test-supabase` diagnostic route has been removed.
