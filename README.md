# SoftKart

SoftKart is a full-stack digital-products marketplace starter built with Next.js App Router, TypeScript, Tailwind CSS, SQLite, and a server-verified Razorpay payment flow.

## What is included

- Responsive marketplace homepage, catalog search/filter/sort/pagination, product details, cart, checkout, account, contact/support, About, FAQ, and policy pages.
- SQLite schema and automatically seeded categories and sample products. Sample products are visibly labeled **Demo data** and are not commercial product files.
- Email/password accounts, HTTP-only signed sessions, role-checked admin routes, profile updates, and optional one-time password recovery email.
- Admin tools for products, categories, featured placement, private product-file/image uploads, orders, customers, and discount coupons.
- Razorpay server-side order creation, signature and captured-payment verification, and a signed webhook endpoint.
- An explicitly labeled local test checkout. Test orders are stored as `test_paid`, excluded from sales revenue, and demo catalog items deliver only a sample text download; no money is collected.
- Five-minute, signed download URLs that are created only after a verified purchase and re-check the order before serving a private file.
- Security response headers, input validation, auth/contact rate limits, tests for payment signatures and order pricing, sitemap, and robots rules.

## Requirements

- Node.js 20.9 or newer (Node 26 is supported by this starter).
- npm.

## Run locally

1. Install packages:

   ```sh
   npm install
   ```

2. If `.env.local` does not already exist, copy `.env.example` to `.env.local`. Do not overwrite an existing local environment file.

   ```powershell
   if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
   ```

3. Generate a session secret and set it in `.env.local`:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   Set `SESSION_SECRET` to the generated value. Keep `.env.local` private; it is ignored by git.

4. Leave `PAYMENT_MODE=demo` and `NEXT_PUBLIC_PAYMENT_MODE=demo` for local work. No real payment credentials are needed. The checkout UI will clearly state that its test order does not collect money.

5. To create the first administrator, set both `ADMIN_EMAIL` and a unique, strong `ADMIN_PASSWORD` in `.env.local` **before the first run**. The account is created on database initialization. If the SQLite database already exists, adding these values will create the account the next time the app starts, as long as that email is not already registered. Remove the initial password from the environment after setup. Admins sign in at `/login` and open `/admin`.

6. Initialize the local database and start the app:

   ```sh
   npm run db:seed
   npm run dev
   ```

   Visit [http://localhost:3000](http://localhost:3000). The default database path is `./data/softkart.sqlite`; set `DATABASE_PATH` to change it. Seed products are inserted idempotently at first database initialization.

## Razorpay configuration

Keep test mode enabled until the provider account is ready. For a Razorpay integration:

1. Create API credentials in the Razorpay dashboard. Use test credentials for staging.
2. Set `PAYMENT_MODE=razorpay` and `NEXT_PUBLIC_PAYMENT_MODE=razorpay` in the server environment.
3. Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `NEXT_PUBLIC_RAZORPAY_KEY_ID` (the public key ID must match the server key ID).
4. Configure a Razorpay webhook to call `https://YOUR_DOMAIN/api/payments/webhook`, subscribe to `payment.captured`, and set the webhook signing secret as `RAZORPAY_WEBHOOK_SECRET`.
5. Set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS origin.

The secret key is used only by server routes. The server creates provider orders, validates the checkout signature, fetches the provider payment to confirm its captured status and amount, and also processes signed `payment.captured` webhooks. A browser callback alone cannot mark an order paid. Card details are handled by Razorpay and are never stored here. If checkout verification is temporarily unavailable, the order remains pending until verified. Configure capture behavior in Razorpay so the payment can reach `captured`.

## Password recovery email

Recovery remains safely disabled until all three values are configured: `RESEND_API_KEY`, `EMAIL_FROM`, and `NEXT_PUBLIC_SITE_URL`. The recovery token is random, stored only as a hash, expires after one hour, and can be used once. Set up and verify the sender domain with Resend before enabling the flow.

## Local database and private files

- The SQLite database is local and persistent; the app creates the schema automatically.
- Admin uploads are stored under `data/private/`, outside `public/`. Product images are served through an image route; downloadable files require a five-minute signed URL and an order that is still in a verified status. Real-money checkout is blocked until each product has an uploaded download file that exists on disk.
- Back up the database and private upload directory together.
- Never commit `.env.local`, database files, or uploaded customer/product files.

## Scripts

```sh
npm run dev       # local development server
npm run build     # production build
npm start         # serve a production build
npm run lint      # TypeScript type check
npm test          # focused business-logic tests
npm run db:seed   # initialize schema and idempotent demo seed data
```

## Deployment and production hardening

Deploy on a Node.js host with a persistent writable volume for both SQLite and `data/private`. This SQLite/local-disk setup is intended for a single application instance; it is **not serverless or multi-region storage**. For horizontal scaling, move data to PostgreSQL and uploads to private object storage, then use short-lived signed object links or a verified download proxy. Replace the in-memory rate limiter with a shared store such as Redis, configure trusted-proxy IP handling, and add centralized logs/alerts, backups, retention policies, and operational monitoring before production traffic.

Set all secrets through the deployment platform, use HTTPS, use Razorpay live credentials only after end-to-end testing, and review the sample Privacy, Terms, and Refund policy copy with legal counsel. The local demo checkout must not be presented as a real purchase. Recovery email, payment processing, and uploads stay disabled or unavailable until their required credentials and operational storage are configured.
