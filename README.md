# BBS — Luxury Fashion E-Commerce

A production-grade full-stack storefront: Next.js 14 (App Router) +
Supabase (Postgres/RLS) + Auth.js (real Google/Facebook/Apple OAuth) +
Stripe Checkout. Dark liquid-glass design system, cinematic intro,
custom cursor, magnetic buttons.

This is real, runnable code — not a mock. It will not do anything
until you plug in real credentials below, the same as any production
app would require.

## Stack

| Layer      | Choice                                            |
|------------|----------------------------------------------------|
| Frontend   | Next.js 14 App Router, React 18, TypeScript, Tailwind |
| Auth       | Auth.js (NextAuth v5) — Google, Facebook, Apple OAuth |
| Database   | Supabase (Postgres) via `@supabase/ssr` + service-role client |
| Payments   | Stripe Checkout + webhooks |
| State      | Zustand (cart), React Server Components (catalog/orders) |
| Animation  | Framer Motion |

## 1. Install

```bash
npm install
cp .env.example .env.local
```

## 2. Supabase

1. Create a project at supabase.com.
2. Settings → API: copy the Project URL, anon key, and service_role
   key into `.env.local`.
3. SQL Editor → run `supabase/schema.sql` once. It creates every
   table, RLS policy, the `handle_new_user` trigger, and a starter
   product so the storefront isn't empty.
4. Read the identity-mapping note near the top of that file — this
   app authenticates with Auth.js, not Supabase's own GoTrue auth, so
   cart/order writes go through server-only Route Handlers rather than
   relying on Postgres RLS for authorization. That's intentional and
   documented in the SQL comments.

## 3. Google OAuth

1. console.cloud.google.com → APIs & Services → Credentials → Create
   OAuth client ID (Web application).
2. Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
   (and your production URL later).
3. Put the client ID/secret in `.env.local`.

## 4. Facebook OAuth

1. developers.facebook.com → Create App → Consumer.
2. Add the "Facebook Login" product.
3. Valid OAuth Redirect URI: `http://localhost:3000/api/auth/callback/facebook`
4. Put the App ID/Secret in `.env.local`.

## 5. Apple Sign In

Apple requires a paid Developer account and a signed JWT as the client
secret (not a static string):

1. Create an App ID with "Sign in with Apple" enabled.
2. Create a Services ID — this is `APPLE_CLIENT_ID`.
3. Create a Sign in with Apple key, download the `.p8` file.
4. Set `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_CLIENT_ID`,
   `APPLE_PRIVATE_KEY_PATH` in your shell, then run:
   ```bash
   npm run generate:apple-secret
   ```
   Paste the output into `APPLE_CLIENT_SECRET`. It expires in ~180
   days — re-run before then.
5. Return URL: `https://yourdomain.com/api/auth/callback/apple`
   (Apple does not allow `localhost` — test Apple sign-in on a real
   domain, e.g. with `ngrok` or a Vercel preview URL).

The "Continue with Apple" button only renders on macOS/iOS/iPadOS —
this is detected client-side in `app/login/page.tsx` and hidden
everywhere else, per Apple's Human Interface Guidelines.

## 6. Stripe

1. dashboard.stripe.com → Developers → API keys → copy the secret key
   (`sk_test_...` while testing) into `STRIPE_SECRET_KEY`.
2. For local webhook testing:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
   Copy the printed `whsec_...` into `STRIPE_WEBHOOK_SECRET`.
3. In production, create a webhook endpoint in the Stripe dashboard
   pointed at `https://yourdomain.com/api/webhooks/stripe`, listening
   for `checkout.session.completed` and `checkout.session.expired`,
   and use its signing secret instead.

Orders are written to Supabase as `pending` when checkout starts, and
flipped to `paid` (cart cleared, shipping address recorded) only when
the webhook verifies Stripe's signature — never trust the client
redirect alone for fulfillment.

## 7. Run it

```bash
npm run dev
```

Visit `http://localhost:3000` — middleware redirects you to `/login`
(there is no guest mode or skip button, by design). Sign in with a
real provider, land on `/shop`.

To become an admin, flip your row in Supabase:
```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```
`/admin` becomes visible in the navbar and lets you add products.

## Project structure

```
app/
  login/                  liquid-glass sign-in (Google/Facebook/Apple)
  shop/                   catalog + product detail
  cart/, checkout/        cart page, Stripe redirect, success page
  account/                order history
  admin/                  product management (admin-only)
  api/
    auth/[...nextauth]/   Auth.js route handler
    cart/                 server-side cart CRUD
    checkout/             creates the real Stripe Checkout Session
    webhooks/stripe/      verifies Stripe signature, fulfills orders
    products/             public read + admin-only writes
auth.ts                   Auth.js config (providers, Supabase adapter)
middleware.ts             gates every route behind a real session
components/
  intro/                  cinematic logo intro (plays once per session)
  cursor/                 custom glow cursor + magnetic button
  background/             animated aurora background
  ui/, layout/, shop/      glass primitives, navbar/footer, catalog UI
supabase/schema.sql        full DB schema, RLS policies, seed data
scripts/generate-apple-secret.ts
```

## Design system

- Palette: void black (`#0B0B12`), glass white overlays, aurora pink
  (`#FF6FB5`) → violet (`#8B5CF6`) → cyan (`#5EEAD4`), champagne gold
  accent (`#E8C99B`) for price/luxury emphasis.
- Type: Fraunces (display/serif, used sparingly for headlines and the
  wordmark) + Inter (body/UI) + Space Grotesk (mono labels).
- Motion respects `prefers-reduced-motion`; the custom cursor and
  magnetic buttons only activate on fine-pointer (desktop) devices —
  touch devices get normal native behavior.

## Known limitations / next steps

- Shipping rates are flat (Stripe's `shipping_address_collection`
  only); wire up Stripe Tax or a rates table for real shipping costs.
- No inventory decrement on purchase yet — add a `stock -= quantity`
  update inside the webhook handler once you're ready.
- No email receipts — add a transactional email provider (Resend,
  Postmark) call inside the webhook's `checkout.session.completed`
  branch.
- Admin UI covers create/list; add edit/delete routes the same way as
  `app/api/products/route.ts` (`PATCH`/`DELETE` handlers + admin
  guard) if you need them.
