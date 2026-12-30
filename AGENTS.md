# onion-frontend-v2 — AI Agent Guide

Customer-facing digital QR menu, shopping cart, and WhatsApp/MercadoPago ordering web app (`onion.ar`).

## Stack & Runtime Requirements

- **Node.js**: Node 24 (or 22.22+) recommended (`nvm use 24`)
- **Package Manager**: npm (`package-lock.json`)
- **Framework**: Nuxt `4.7.x` (Nitro `2.14+`, Vite `8`, Vue `3.5` `<script setup lang="ts">`)
- **UI**: Vuetify `4.4+` (`vuetify-nuxt-module`), Sass (`assets/css/main.scss`, `helpers.scss`, `vuetify.css`)
- **State**: Nuxt `useState` + `composables/useStore.ts` (Pinia `4` is also installed via `@pinia/nuxt`)
- **i18n**: `@nuxtjs/i18n` v10 (`es` default, `en`, `ar`; `strategy: "no_prefix"`, translations in `i18n/i18n.config.ts`)
- **Linting**: `@nuxt/eslint` flat config (`eslint.config.mjs`)

## Local Development Commands

```bash
nvm use 24

# Install dependencies
npm install

# Start dev server on http://localhost:3000 targeting local backend
NUXT_PUBLIC_API_URL=http://localhost/api npm run dev

# Lint / autofix
npm run lint
npm run lint:fix

# Build / static generate / preview
npm run build
npm run generate
npm run preview
```

## Environment Variables & API URL Resolution

Runtime config in `nuxt.config.ts`:
- `runtimeConfig.public.apiUrl` — overridden by `NUXT_PUBLIC_API_URL` (use **no trailing slash**, e.g. `http://localhost/api`, because pages interpolate `${config.public.apiUrl}/${route.params.commerce}`).
- `runtimeConfig.public.useDynamicApiUrl` — overridden by `NUXT_PUBLIC_USE_DYNAMIC_API_URL` (`true` derives `https://api.<host>/api` in `server/middleware/api-url.ts` and client fetches; `false` uses `apiUrl` directly).
- `PORT=3000`
- **Local dev note**: `.env` may currently point `NUXT_PUBLIC_API_URL` to production (`https://api.onion.com.ar/api`). Override it via env var or update `.env` when testing against local `onion-backend-v2`.
- **Static prerendering**: `nuxt.config.ts` defines a `prerender:routes` hook that fetches `https://api.onion.ar/api/commerces` to pre-generate `/{commerce.name}` routes during `npm run generate`.

## Architecture

- **`app.vue`**: Initializes global `useState` stores (`commerce`, `cart`, `order`), detects browser locale, manages Vuetify dark/light theme toggle, and renders the conditional `<v-footer>`.
- **`pages/`**:
  - `index.vue` — Landing placeholder page.
  - `[commerce]/index.vue` — Commerce menu page. Performs SSR metadata fetch (`GET {apiUrl}/{commerce}?simplified=true`) for SEO/head tags, then client-side `useLazyFetch` for full commerce/menu data and applies `commerce.dark_theme`.
  - `[commerce]/[product].vue` — Product detail & option selection page (`GET {apiUrl}/products/{product}`).
  - `[commerce]/cart.vue` — Cart review page.
  - `[commerce]/order.vue` — Checkout page (branch, delivery/takeaway method, personal details, payment method, submit).
- **`components/`**: Feature-grouped auto-imported Vue components:
  - `Commerce/` (`Body`, `Categories`, `Products/`, `Title`, `Links`, `CartButton`, `Skeleton`)
  - `Product/` (`index.vue`, `ActionButton.vue`)
  - `Cart/` (`Header`, `Products/`, `Details`, `ActionButton`)
  - `Order/` (`Header`, `CommerceDetails/`, `DeliveryDetails/`, `PersonalDetails/`, `PayMethod/`, `ActionButton`, `SelectionButton`)
  - Top-level shared components: `AppBar.vue`, `ImageDialog.vue`.
- **`composables/`**:
  - `useStore.ts` — Computed selectors (`search`, `filteredCategories`, `subtotalCalc`) backed by `useState`.
  - `useScroller.ts` — Category/menu scroll helper.
- **`interfaces/`**: TypeScript interfaces (`commerce.ts`, `commerceData.ts`, `product.ts`, `cart.ts`, `order.ts`).
- **`services/`**: Plain JS service classes for checkout flow:
  - `order.service.js` — Orchestrates order submission (optional MercadoPago link + WhatsApp redirect).
  - `orderTextMessage.service.js` — Formats order summary text for WhatsApp.
  - `whatsapp.service.js` — Builds WhatsApp URL.
  - `mercadopago.service.js` — Calls `POST {API_URL}checkout/preferences` (note: currently reads `process.env.API_URL || process.env.NUXT_PUBLIC_API_BASE` and calls `$fetch.post`, which may need updating to `useRuntimeConfig()` / `$fetch(url, { method: 'POST', body })` if touched).

## Conventions & Verification

- Use Vue 3 Composition API with `<script setup lang="ts">` and types from `~/interfaces/`.
- Keep translations synchronized across `es`, `en`, and `ar` in `i18n/i18n.config.ts`.
- Verify changes with `npm run lint` and by loading a commerce route (e.g., `http://localhost:3000/marlon`) against the running backend.
- **Production Deployment**: Deployed statically on **Netlify** for `onion.ar` (also compatible with SSR via `npm run build`). When building on the 1 GB UpCloud VPS, constrain heap memory: `NODE_OPTIONS="--max-old-space-size=1024" npm run generate`.
