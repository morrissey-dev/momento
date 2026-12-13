# Momento

Momento creates shareable digital surprises with a staged greeting, a personal message, and optional photos. This project uses Next.js App Router, React, TypeScript, Tailwind CSS, and Supabase.

## Local setup

Requirements: Node.js 20 or newer and npm.

1. Install dependencies with `npm ci`.
2. Create a Supabase project and apply [`supabase/setup.sql`](supabase/setup.sql) in the Supabase SQL editor.
3. Copy `.env.example` to `.env.local` and fill in the project URL and **publishable** (formerly anon) key from Supabase Project Settings → API Keys.
4. To enable AI cutouts, add a server-side Leonardo API key as `LEONARDO_API_KEY`. This is optional; transparent PNG uploads work without it.
5. Run `npm run dev`, then open [http://localhost:3000](http://localhost:3000).

The browser uses only the Supabase publishable key. Do not put a service-role or secret key in a `NEXT_PUBLIC_` variable or client code. The app reports missing local configuration when someone tries to create a surprise; it does not include or invent project credentials.

## Supabase schema and access

`supabase/setup.sql` creates the `surprises` and `memories` tables, enables RLS, creates the `surprise-photos` public Storage bucket with a 5 MB limit and JPEG/PNG/WebP restrictions, and installs the `get_public_surprise(uuid)` RPC. For an existing project, apply the migrations required by its current schema: [`supabase/add-poster-foreground-image.sql`](supabase/add-poster-foreground-image.sql) for layered poster photos and copy, [`supabase/add-poster-layout-controls.sql`](supabase/add-poster-layout-controls.sql) for placement controls, [`supabase/add-birthday-poster-settings.sql`](supabase/add-birthday-poster-settings.sql) for birthday details and celebration settings, then [`supabase/add-poster-background-image.sql`](supabase/add-poster-background-image.sql) for the separate poster background and face-free filmstrip selection, then [`supabase/add-poster-composition-layouts.sql`](supabase/add-poster-composition-layouts.sql) to enable mirrored poster arrangements, and finally [`supabase/add-poster-editor-drag-range.sql`](supabase/add-poster-editor-drag-range.sql) to allow a wider vertical range when dragging poster text. These migrations are safe to rerun. If a project has a substantially older or customized schema, review and reconcile its column names and types before applying migrations; this repository does not contain the original production schema history.

The client can insert and delete surprise and memory rows under RLS, but it has no direct table read policy. The recipient route calls the RPC, which returns only recipient-facing fields for the UUID in the requested share link. Surprise UUIDs are random bearer links: anyone who obtains a link can see that surprise and its photos. This is a share-link privacy model, not authentication or access control against someone with the link. Photo objects are in a public bucket so their public URLs work; anyone who obtains an object URL can view that image. Do not store highly sensitive information or photos here.

RLS and Storage policies validate database writes and constrain bucket upload type/size/path. Client-side checks are only for usability. This unauthenticated creator endpoint can still be used by automated clients and has no rate limiting or abuse controls; add a trusted server-side creation flow and rate limits before using this for a high-volume public launch.

Anonymous delete access is intentionally not granted. If creation fails after a photo upload or after the surprise row is written, the creator UI reports any cleanup that the publishable-key client could not complete; a Supabase administrator may need to remove those partial objects or rows. Add an authenticated server-side cleanup path before production if automatic rollback is required.

## Environment variables

| Variable | Used in | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser | Supabase publishable key governed by RLS |
| `LEONARDO_API_KEY` | Server only | Optional Leonardo AI Remove BG API key |

No service-role key is required or used by this app. Keep `.env.local` out of source control.

AI background removal is optional and uses Leonardo AI's Remove BG API from the server-side `/api/remove-background` route. A creator must explicitly consent for each photo before it is sent; without consent, the photo stays in the browser until its normal creator-selected Supabase upload. The API key is never exposed to the browser. Leonardo receives the photo for processing; review its current privacy and retention terms before enabling this feature. Use provider account quotas and production rate limiting before making the feature publicly available.

## Checks

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

## Routes

- `/` — Momento landing page
- `/create` — creator flow and recipient preview
- `/surprise/[id]` — public recipient experience

The creator can drag the foreground portrait and poster text directly on the live poster preview; keyboard arrow keys and the fine-adjustment sliders remain available. The five saved colour themes now apply to both the poster and the personal-note stage. Existing databases must apply `supabase/add-poster-editor-drag-range.sql` after the earlier poster migrations to enable the expanded text-position range.

The recipient opening screen and personal-note screen use two continuous diagonal photo-filmstrip lanes. The lanes move in opposite directions along their tracks rather than scattering photos around the page. Creators manually choose which photos enter the filmstrip; they should select only photos without identifiable faces because Momento does not automatically detect faces. For the overlapping foreground-person effect in the poster, use a transparent PNG or the optional, consent-based Leonardo AI background-removal flow.

The former `/test-supabase` diagnostic route has been removed.
