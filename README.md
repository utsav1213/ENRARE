# ENRARE

Jewellery storefront demo: Next.js, TypeScript and Tailwind.

## Run it

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

## Where things are

- `src/data/products.json`: demo products
- `src/server/`: the only code that reads or writes data. Replace these functions when moving to Supabase.
- `src/app/api/`: local API (`/api/products`, `/api/products/[slug]`, `/api/newsletter`)
- `src/lib/listings.ts`: category and collection pages
- `src/lib/navigation.ts`: phone menu and footer links
- `public/placeholder/`: temporary images, see `CREDITS.md`

The bag and wishlist are stored in the visitor's browser. Newsletter sign-ups go to `.data/newsletter.jsonl`, which is not committed.

## Still to do

- Supabase database and customer accounts
- Admin area with image upload to Cloudflare
- Checkout and payments
- Real photography, product details, prices and page content
