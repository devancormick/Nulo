# Nulo

Pet food subscription platform with storefront, customer account portal, and back office admin — built with React, TypeScript, Vite, Tailwind CSS, and DatabasePad (Supabase-compatible).

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, shadcn/ui (Radix UI)
- **Database**: DatabasePad (Supabase-compatible PostgreSQL), schema `prj_UBbYe52dnGoo`
- **DB Client**: `@supabase/supabase-js`
- **Routing**: React Router v6
- **Payments**: Stripe (`@stripe/react-stripe-js`)
- **State**: TanStack Query v5

## Project Structure

```
src/
├── pages/
│   ├── HomePage.tsx              # Storefront home
│   ├── ShopPage.tsx              # Product listing
│   ├── CollectionPage.tsx        # Collection view
│   ├── ProductDetailPage.tsx     # Product detail
│   ├── CartPage.tsx              # Cart
│   ├── CheckoutPage.tsx          # Checkout + Stripe payment
│   ├── OrderConfirmationPage.tsx # Post-order confirmation
│   ├── BuildPlanPage.tsx         # AI-powered plan builder
│   ├── account/
│   │   └── SubscriptionsPage.tsx # Customer subscription management
│   └── backoffice/
│       ├── Login.tsx             # Admin login
│       ├── Dashboard.tsx         # KPIs + revenue chart
│       ├── Subscriptions.tsx     # Subscription management
│       ├── Orders.tsx            # Order management
│       ├── Customers.tsx         # Customer list
│       ├── CustomerDetail.tsx    # Customer profile
│       ├── Products.tsx          # Product catalogue
│       ├── Automations.tsx       # CRM flow management
│       └── Settings.tsx          # Staff + activity log
├── components/
│   ├── backoffice/BackOfficeLayout.tsx
│   ├── site/                     # Header, Footer, ProductCard
│   └── ui/                       # shadcn/ui components
├── contexts/
│   ├── CartContext.tsx
│   └── AppContext.tsx
└── lib/
    ├── supabase.ts               # DB client (schema configured)
    ├── subscriptions.ts
    └── format.ts
Database/
├── database.sql                  # Full PostgreSQL schema dump
└── functions/                    # Edge functions (calculate-tax, create-payment-intent, recommend-plan)
```

## Database Tables

| Prefix | Tables |
|--------|--------|
| `ecom_` | `products`, `collections`, `product_collections`, `customers`, `orders`, `order_items`, `packages`, `product_options`, `product_variants` |
| `hk_` | `subscriptions`, `pets`, `staff`, `activity_log` |
| `crm_` | `flows`, `flow_steps`, `flow_logs`, `contacts`, `contact_lists`, `lists`, `campaigns`, `events`, `appointments`, `calendars`, `availability` |

## Getting Started

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

## Back Office

Navigate to `/backoffice/login`.

**Demo credentials:** `admin@nulo.com` / `nulo2024`

On first login, add a staff row in `hk_staff` with your email to use DB-based auth. The demo bypass (`nulo2024`) always works as a fallback.

## Seeding Data

The Automations page auto-seeds `crm_flows` on first visit. For the storefront to display products, insert rows into `ecom_products` with `status = 'active'` via the back office Products page or directly in the database.

## Edge Functions

| Function | Purpose |
|----------|---------|
| `calculate-tax` | Computes tax based on subtotal + country |
| `create-payment-intent` | Creates a Stripe PaymentIntent |
| `recommend-plan` | AI-powered pet food plan recommendation |

## Environment

The database URL and anon key are configured directly in [src/lib/supabase.ts](src/lib/supabase.ts). For production, move these to environment variables:

```ts
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
```
