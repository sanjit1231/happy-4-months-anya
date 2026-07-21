# 🛋️ Loveseat — swipe to discover furniture

Tinder, but for furniture. A mobile-first swipe deck that mixes **national retailer / affiliate**
items with **local maker & seller** listings, filtered by distance from the user. Built for an
affiliate + local-seller monetization model.

> **Phase 1 / MVP:** no backend or database. All data lives in a local JSON file and the browser's
> `localStorage`. See the [TODOs](#todos) for what to wire up next.

---

## Features

- **Swipe deck** — full-screen card stack, one item at a time.
  - Swipe right / tap **✓** = _like_ → opens the item's affiliate or seller-contact link in a new tab, then advances.
  - Swipe left / tap **✗** = _pass_ → advances, no link.
  - Smooth animation via [`react-tinder-card`](https://github.com/3DJakob/react-tinder-card), mobile-first responsive layout.
  - Tracks swipe stats (total / right / left / liked items) in `localStorage`.
  - **End screen** when the deck runs out: _"You've seen everything! You liked X out of Y pieces."_ + restart.
- **Location filtering**
  - Requests browser geolocation on first load with a friendly prompt; falls back to **manual ZIP** if denied.
  - National items always show; **local items only appear within the search radius** (default 20 mi).
  - Distance is computed with the **Haversine formula** ([`lib/haversine.ts`](lib/haversine.ts)) — no external API — and shown on each local card (e.g. _"9.3 mi away"_).
  - **⚙️ Filter** control to change radius (10 / 20 / 50 mi) or reset location after load.
- **Local seller submission** at [`/sell`](app/sell/page.tsx)
  - Low-friction form (no login): shop name, item, price, description, image URL, contact method, ZIP.
  - ZIP → lat/lng via a static MVP lookup table ([`lib/zipLookup.ts`](lib/zipLookup.ts)).
  - On submit, builds a listing in the **same shape as the seed data** (`isLocal: true`), logs the full object to the console, and shows a confirmation. (No DB yet — see TODOs.)
- **Style report upsell** — after 15 swipes, a _"See your style profile — $7"_ modal appears. Click handler is stubbed (Stripe TODO).
- **Lightweight analytics** — every swipe is logged client-side and POSTed to [`/api/track`](app/api/track/route.ts), which `console.log`s server-side (includes local/national + distance).

## Tech stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · react-tinder-card · deploy target: **Vercel**.

## Project structure

```
app/
  layout.tsx            # shell, nav
  page.tsx              # home — dynamically loads the (client-only) SwipeDeck
  sell/page.tsx         # local seller submission page
  api/track/route.ts    # analytics sink (console.log for now)
components/
  SwipeDeck.tsx         # orchestrator: deck build, swipe state, stats, modals
  Card.tsx              # presentational card (image, name, price, source, distance)
  LocationPrompt.tsx    # geolocation request + ZIP fallback
  RadiusFilter.tsx      # ⚙️ radius + location settings sheet
  EndScreen.tsx         # deck-complete summary + restart
  StyleReportModal.tsx  # $7 style report upsell (Stripe stub)
  SellerSubmissionForm.tsx
lib/
  types.ts              # shared domain types
  data.ts               # single entry point for reading furniture (swap for API later)
  deck.ts               # buildDeck(): filter + attach distances
  haversine.ts          # distance util + formatting
  zipLookup.ts          # static ZIP -> lat/lng table (MVP)
  storage.ts            # localStorage helpers (stats, coords, radius)
  analytics.ts          # trackSwipe()
data/
  furniture.json        # ~30 seed items (national + local, clustered around Austin, TX)
```

## Getting started

```bash
npm install
npm run dev     # http://localhost:3000
```

Then:

```bash
npm run build   # production build
npm run start   # serve the production build
```

**Node 18.18+ required** (Next.js 14).

### Trying the location filter locally

The seed local listings are clustered around **Austin, TX**. To see the distance filter work:

- Allow geolocation and (if you're not in Austin) the local items will fall outside the radius — that's expected.
- Or use the **ZIP fallback / ⚙️ filter** with a supported test ZIP: `78701`, `78702`, `78704`, `78745`, `78758`, `78660`, `78664`… (full list in [`lib/zipLookup.ts`](lib/zipLookup.ts)). ZIP `10001` (NYC) is included as a "far away" control — it filters out every local item.

## Deploying to Vercel

1. Push this repo to GitHub.
2. Import it in Vercel — it auto-detects Next.js; no config needed.
3. Deploy. (Remote Unsplash images are already allow-listed in [`next.config.js`](next.config.js).)

## Data model

Two item shapes in `data/furniture.json` (see `lib/types.ts`):

```jsonc
// National / affiliate — always shown, no location
{ "id", "name", "price", "imageUrl", "retailer", "affiliateUrl", "isLocal": false }

// Local seller — distance-filtered
{ "id", "name", "price", "imageUrl", "sellerName", "contactUrl", "isLocal": true, "lat", "lng" }
```

The JSON is structured so you can swap in real affiliate feeds and real local-seller data without
touching the components — everything reads through `lib/data.ts`.

## TODOs

Clearly-marked `TODO`s in the code, in rough priority order:

1. **Real affiliate feeds** — replace the placeholder `affiliateUrl`s (currently tagged `?aff=loveseat_TODO`) and `data/furniture.json` with real, affiliate-tagged product feeds (Impact, Skimlinks, or per-retailer programs). Point `lib/data.ts` at the feed/API.
2. **Real geocoding for seller submissions** — swap the static `lib/zipLookup.ts` table for a geocoding API (US Census Geocoder is free, or Mapbox / Google) so any ZIP or address resolves to lat/lng.
3. **Stripe for the style report** — wire the stubbed handler in `components/StyleReportModal.tsx` to a Stripe Payment Link / Checkout Session, and generate the actual style profile from the user's liked items.
4. **Real backend / DB** — move beyond `localStorage` + JSON: persist submitted listings (`components/SellerSubmissionForm.tsx`), add a moderation queue for new local listings, store swipe analytics from `/api/track`, and add user accounts if/when needed.
5. **Image upload** — the seller form takes an image URL for MVP; add file upload backed by object storage (S3 / Vercel Blob / Cloudinary).
```
