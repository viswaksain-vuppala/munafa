# Munafa — the kirana counter copilot

**TakeOver'26 submission · Theme: Operations, Inventory & ERP · Problem statement: Intelligent Procurement**

**Built by Viswak Sain Vuppala**

Small perishable-goods retailers (kirana stores, small grocers) reorder by gut feel.
They either overorder and eat spoilage losses, or underorder and lose sales. Munafa
computes the optimal reorder quantity with a real **newsvendor model**, flags stock
that won't sell through before expiry, back-solves the **markdown %** needed to move
it, and has Claude translate the numbers into a recommendation the owner can act on —
in **English, Hindi, Telugu, or Tamil**.

The whole decision engine is pure client-side arithmetic. **It works with zero
internet.** Only the "Ask Munafa why" explanation touches the network, and it fails
soft: offline (or if the API call fails), the app composes a plain-language tip from
the same numbers on the device, clearly labelled as such.

## What's in the build

- **12-SKU demo dataset** ([data.js](data.js)) tuned so the model discriminates:
  3 items flagged for markdown, 3 for reorder, 6 healthy — it doesn't cry wolf.
- **Decision engine** ([engine.js](engine.js)) — newsvendor order-up-to level
  (Acklam inverse-normal-CDF, real critical ratio) + elasticity-based markdown,
  all local, all instant, zero network.
- **The expiry race** — every card's signature strip: one ruled timeline where the
  selling pace races the expiry pennant, paired with one plain sentence
  ("Expires in 1 day — ₹174 at risk if not discounted today").
- **Working summary tiles** — the three ledger totals are filters: markdown items,
  reorder-only items, or spoilage-risk items sorted worst-first. The two signals
  are kept strictly separate — a low-stock item never appears in the at-risk view.
  Tap again (or "Show all") to clear.
- **Real actions on both recommendations** — reorder cards carry a quantity stepper
  + "Order N units"; markdown cards carry a 5%-step discount stepper + "Apply N%
  off". Confirming stamps the card ("Ordered 8 ✓", "Marked down 65% ✓"),
  cancellable, and survives a refresh.
- **Activity panel** — every confirmed action lands in a "Recent activity" drawer
  (header button with a count badge), grouped under **Today / Yesterday / date**
  headers with a two-tile today summary up top (₹ in markdowns applied, units
  reordered) that counts up live as actions are confirmed. Every entry carries
  its own **Cancel** — undoing from the panel also drops the product's card back
  to its live recommendation — and "Clear log" still wipes the lot. Stored in
  localStorage on this device only; the UI says so plainly.
- **"Share today's actions"** — the honest answer to *where does an order
  actually go*. One tap formats today's confirmed actions into a plain-text,
  WhatsApp-ready message (`Munafa — stock actions for 7 July 2026` + one bullet
  per action, in the UI language). On phones it opens the native share sheet via
  the Web Share API; elsewhere it copies to the clipboard with a "Copied — paste
  it to your supplier" note. The shopkeeper sends it to their real supplier over
  whatever channel they already use — no fake supplier integration is claimed.
- **Category sections + chips** — Dairy / Bakery / Produce / Staples sections, the
  way a shopkeeper walks the shelves, plus quick-filter chips with live counts
  ("Produce 5"), derived from the data and combinable with the summary filters.
- **One icon system** — a hand-drawn duotone line-icon set in the app's palette.
  In the add sheet you just pick a category from a plain dropdown (Dairy, Produce,
  Bakery, Staples, Other) and the icon follows automatically.
- **Language toggle (EN / हिं / తె / த)** — switches every UI label *and* the language
  Claude answers in. No translation library; the serverless function just asks Claude
  for the selected language.
- **Add/edit stock sheet** — name, buy/sell price, stock, expiry, delivery days,
  recent daily sales. Saves to localStorage, recalculates and re-sorts instantly,
  no reload. Numeric keypads on phones; usable in under 30 seconds.
- **Offline-first** — the math never touches the network; "Ask Munafa why" fails
  soft to an on-device tip, and every answer carries a provenance tag:
  "Munafa AI · via internet" vs "Offline tip · made on this device".
- **Motion** — GSAP (CDN) load choreography: board → counter → totals count-up →
  category rules → cards → race strips draw in. Spring easings, press/hover
  micro-interactions, and the AI answer arrives as a "chit" — a paper slip that
  unfolds word by word. `prefers-reduced-motion` disables all of it.

## Run it locally

No build step. Two options:

```bash
# Option A — nothing to install (Node 18+):
cd munafa
cp .env.example .env.local   # paste your real Anthropic key (optional — see below)
node dev-server.js           # → http://localhost:4173

# Option B — the Vercel way:
npm i -g vercel
cd munafa
vercel dev
```

Without a key, everything still works — the reorder/markdown math is client-side and
"Ask Munafa why" falls back to the on-device tip. That fallback path is a feature,
not a degraded mode; demo it deliberately (airplane mode works).

## Deploy to Vercel

```bash
cd munafa
vercel          # first deploy — link/create the project
vercel --prod   # promote to production
```

Then in Vercel → Project → **Settings → Environment Variables**, add:

```
ANTHROPIC_API_KEY = <your key from console.anthropic.com>
```

Redeploy (`vercel --prod`) so the function picks it up.

> **Security note:** an earlier copy of `.env.example` in this starter contained a
> real API key, and `.env.example` is *not* gitignored. It's been replaced with a
> placeholder — **rotate that key** at console.anthropic.com before pushing anywhere
> public, and double-check `git log -p -- .env.example` if the repo already existed.

## Where things live

| File | What it does |
|---|---|
| [engine.js](engine.js) | Newsvendor + markdown math. Pure functions, untouched and validated — don't edit during the hackathon. |
| [data.js](data.js) | The 12 demo products. Edit numbers here to tune the demo. |
| [index.html](index.html) | Page structure: board, counter strip, proof, summary, grid, add/edit sheet. |
| [style.css](style.css) | The bahi-khata design system: ledger paper, shop board, stamps, the expiry race. |
| [app.js](app.js) | Rendering, i18n (all four languages), add/edit flow, offline states, GSAP choreography. |
| [api/recommend.js](api/recommend.js) | The one serverless function: builds the prompt, asks claude-sonnet-5 in the chosen language. |
| [dev-server.js](dev-server.js) | Local-only convenience server (statics + the API function). Not deployed. |

## Demo script (5 minutes)

1. **Load the page.** Let the choreography land, then read the three ledger totals
   out loud — items to mark down, items to reorder, rupees at risk. That's the pitch.
2. **Tap the "items to mark down" tile.** The grid filters to just the urgent items —
   point at Coriander's card: the red hatching is stock that won't sell in time, and
   the sentence under it says exactly what it costs ("Expires in 1 day — ₹174 at
   risk if not discounted today"). Tap "Show all" and point at Rice: tiny green
   sliver, pennant far away — the model isn't flagging everything.
3. **Act on both recommendations.** On Coriander, tap "Apply 70% off" — the card
   stamps "Marked down 70% ✓". On Bananas, bump the quantity and tap "Order 8
   units". Then open **Activity** in the header: both actions sit under a
   "Today" header, the summary tiles show the rupees and units, and they survive
   a refresh. Tap **"Share today's actions"** — on a phone the native share
   sheet opens with a WhatsApp-ready order message; that's how it reaches the
   supplier, no fake integration. Cancel one entry from the panel and point at
   the grid: the product's card flips back to its live recommendation.
4. **Tap a category chip** (Produce 5) to jump straight to one shelf; combine it
   with the markdown tile to see "produce that needs discounting today".
5. **Tap "Ask Munafa why"** on Toned Milk. Read the AI answer. Then switch the
   language toggle to हिं and ask again — same numbers, advice in Hindi.
6. **Go airplane mode** (or kill wifi) and tap "Ask Munafa why" again: an instant
   on-device tip, labelled "made on this device". Turn wifi back on. The numbers
   never blocked on the network at any point.
7. **Tap + Add stock**, enter something you "bought too much of" (big stock, short
   expiry), pick its category from the dropdown — the icon follows the category.
   It recalculates, files itself on the right shelf, and gets stamped with a
   markdown % — live, in front of the judges.
