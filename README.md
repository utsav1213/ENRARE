# ENRARE

Public website and private B2B jewellery catalogue: Next.js, TypeScript, Tailwind and Supabase.

- **Website** (`/`): one landing page to look at. Only Login opens another page.
- **Private catalogue** (`/login`, `/p/<code>`, `/catalogue`): invited customers filter designs and submit a selection. There are no prices.
- **Admin** (`/admin`): designs and folders, customers, submissions, PDFs.

## Run it

1. Create `.env.local` with `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `SESSION_SECRET` (`openssl rand -hex 32`), `SITE_URL`, `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. Never commit it.
2. In a new Supabase project, run `supabase/001_setup.sql` then `supabase/002_login_id.sql`, then `supabase/003_saved_catalogues.sql`, then `supabase/004_saved_gold.sql`, once each, in the SQL Editor.
3. `pnpm install`, then `pnpm dev`, and open http://localhost:3000.

Optional sample designs and a demo customer:

```bash
node --env-file=.env.local --experimental-strip-types scripts/add-sample-data.mts
```

## Where things are

- `src/server/`: the only code that reads or writes data. Every function checks who is asking.
- `src/app/actions.ts`, `src/app/admin-actions.ts`: what the browser may call.
- `src/app/(site)/page.tsx`: landing page banners and photos.
- `public/placeholder/`: temporary images, see `CREDITS.md`.

## Before going live

- Set `SITE_URL` to the real `https` address: customer links use it.
- Set a new `SESSION_SECRET` and an `ADMIN_PASSWORD` of at least 16 characters. Admin login stays off without one.
- Set `EASY_PASSWORDS` to `false` in `src/server/admin-customers.ts`, then give every customer a new password. Until then, anyone who knows a mobile number can log in.
- Delete the demo customer and sample designs.
- Replace placeholder photos, and add a privacy policy (customer names and mobile numbers are stored).
