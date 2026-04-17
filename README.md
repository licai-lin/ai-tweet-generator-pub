# AI Tweet Generator

AI Tweet Generator is a Next.js app that helps users generate short, high-quality X (Twitter) post drafts from a simple prompt.

Users sign in with Supabase Auth, spend credits to generate tweet options with OpenAI, and can buy more credits through Stripe Checkout.

## Features

### Content generation

- Creates `3` tweet options per request.
- Uses multiple prompt styles and randomizes style selection for variety.
- Enforces short, X-ready output (under 280 characters in prompt rules).

### Language support

- Detects the user input language and returns tweets in that same language.

### Credits and usage control

- `1` generation consumes `1` credit.
- Credits are validated and deducted server-side.

### Authentication

- Supabase Auth with email OTP login.
- Supabase Auth with Google OAuth login.

### Payments

- Stripe Checkout session creation by tier.
- Stripe webhook flow that tops up credits in Supabase after successful payment.

### User experience

- Copy generated tweets to clipboard.
- Native share support with clipboard fallback.
- Checkout success notice showing added credits.

### SEO and discoverability

- Metadata, Open Graph image, Twitter image, robots, sitemap, and web manifest.
- JSON-LD structured data for organization, website, web app, and FAQ sections.

## Tech Stack

- Next.js `16` (App Router)
- React `19`
- TypeScript
- Tailwind CSS `4`
- Supabase (`auth + profiles table + RPC`)
- OpenAI API
- Stripe API

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create `.env.local` in the project root:

```env
# Public app URL
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# OpenAI
OPENAI_API_KEY=sk-...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY

# Stripe
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Stripe product/price mapping
STRIPE_PRICE_ID_STARTER=price_...
STRIPE_PRICE_ID_POPULAR=price_...
STRIPE_PRICE_ID_PRO=price_...

# Credits granted per successful payment (server-side)
STRIPE_PRICE_CREDITS_STARTER=100
STRIPE_PRICE_CREDITS_POPULAR=300
STRIPE_PRICE_CREDITS_PRO=1000

# Credits shown in pricing UI (client-side)
NEXT_PUBLIC_STRIPE_PRICE_CREDITS_STARTER=100
NEXT_PUBLIC_STRIPE_PRICE_CREDITS_POPULAR=300
NEXT_PUBLIC_STRIPE_PRICE_CREDITS_PRO=1000
```

### 3. Run development server

```bash
npm run dev
```

Open `http://localhost:3000`.

## Required Supabase Setup

This app expects:

- A `profiles` table keyed by user id with a `credits` column.
- An RPC function `increment_credits(user_id, amount)` used by the Stripe webhook route.

If either is missing, generation and credit top-up flows will fail.

## Project Structure

```text
src/
  app/
    actions.ts                 # Server action: generate tweets + deduct credits
    page.tsx                   # Main UI (auth, generation, pricing, FAQs)
    layout.tsx                 # Global metadata + structured data wrapper
    globals.css                # Global styles + Tailwind import

    api/
      checkout/route.ts        # Creates Stripe Checkout sessions
      webhook/route.ts         # Handles Stripe webhook, increments credits

    manifest.ts                # PWA-like manifest metadata
    robots.ts                  # robots.txt rules
    sitemap.ts                 # sitemap.xml route
    opengraph-image.tsx        # Dynamic Open Graph image
    twitter-image.tsx          # Dynamic Twitter/X preview image
    icon.tsx                   # Dynamic app icon
    apple-icon.tsx             # Dynamic Apple icon

  lib/
    supabase.ts                # Browser Supabase client

public/
  ...                          # Static assets
```

## Runtime Flow

1. User logs in with Supabase Auth.
2. User enters a prompt and clicks generate.
3. `generateTweetsAction` checks credits in Supabase.
4. Server calls OpenAI to generate 3 tweet options.
5. Server deducts one credit and returns the result.
6. User can copy/share output, or buy more credits via Stripe.
7. Stripe webhook calls Supabase RPC to add credits after successful payment.

## Scripts

- `npm run dev` - start local dev server
- `npm run build` - build for production
- `npm run start` - run production server
- `npm run lint` - run ESLint

## Environment Variable Guide

- `NEXT_PUBLIC_SITE_URL`: Base URL of the app for metadata, sitemap, and redirects.
- `OPENAI_API_KEY`: Key used to generate tweets with OpenAI.
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Public Supabase key for client-side auth.
- `SUPABASE_SERVICE_ROLE_KEY`: Server-only Supabase key for secure credit updates.
- `STRIPE_SECRET_KEY`: Server-side Stripe key for checkout and payments.
- `STRIPE_WEBHOOK_SECRET`: Secret for verifying Stripe webhook requests.
- `STRIPE_PRICE_ID_STARTER`: Stripe price ID for Starter plan.
- `STRIPE_PRICE_ID_POPULAR`: Stripe price ID for Popular plan.
- `STRIPE_PRICE_ID_PRO`: Stripe price ID for Pro plan.
- `STRIPE_PRICE_CREDITS_STARTER`: Credits granted for Starter purchase.
- `STRIPE_PRICE_CREDITS_POPULAR`: Credits granted for Popular purchase.
- `STRIPE_PRICE_CREDITS_PRO`: Credits granted for Pro purchase.
- `NEXT_PUBLIC_STRIPE_PRICE_CREDITS_STARTER`: Starter credits shown in UI.
- `NEXT_PUBLIC_STRIPE_PRICE_CREDITS_POPULAR`: Popular credits shown in UI.
- `NEXT_PUBLIC_STRIPE_PRICE_CREDITS_PRO`: Pro credits shown in UI.
