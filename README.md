# Trip Canvas

An interactive, zero-backend **Travel Itinerary, Packing & Multi-Currency Budget Planner** built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, and **Motion**.

Designed around a single versioned client store (`localStorage`), `trip-canvas` lets travelers organize day-by-day routes, track categorized packing lists, log local expenses with real-time home-currency conversion, and share formatted trip summaries in one tap.

🔗 **Live Demo:** https://trip-canvas-psi.vercel.app

---

## Key Features

* **Interactive Day-by-Day Itinerary Builder:**
  * Add, delete, and reorder stops within each day with smooth `motion/react` layout transitions
  * Color-coded activity categories (`Sightseeing`, `Food`, `Transit`, `Stay`, `Activity`)
  * One-tap **Open in Maps** links generated dynamically for every stop
* **Categorized Packing Checklist:**
  * Track items across `Documents`, `Outfits`, `Tech`, and `Essentials` with a live completion progress bar and quick-add input
* **Multi-Currency Budget & Expense Ledger:**
  * Log expenses in local trip currency (e.g., `SGD`) and view instant conversion to your home currency (e.g., `INR`) using an editable exchange rate
  * Visual category spend breakdown and planned-vs-spent budget tracking
* **Zero-Backend Persistence & Demo Reset:**
  * Automatically persists edits to `localStorage` (`trip-canvas:v1`) with an SSR-safe hydration gate
  * Preloaded with a complete **4-Day Singapore Family Escape** demo trip, plus one-click **Reset Demo** and **Create New Trip** flows
* **One-Tap Itinerary Export:** Copy a formatted text itinerary to the clipboard or share directly via WhatsApp.

---

## Architecture Overview

```text
src/
├── app/
│   ├── layout.tsx              # Root layout & typography setup
│   └── page.tsx                # Client boundary entry (ssr: false) preventing hydration mismatches
├── components/
│   ├── TripCanvasApp.tsx       # Responsive workspace (mobile tab bar / desktop split layout)
│   ├── TripHeader.tsx          # Destination banner, live budget bar, share & demo reset triggers
│   ├── ItineraryBoard.tsx      # Day tabs, animated timeline cards, stop reordering & add modal
│   ├── PackingDrawer.tsx       # Categorized checklist, filters & completion progress
│   └── BudgetLedger.tsx        # Multi-currency expense logger, exchange rate editor & breakdown
├── data/
│   └── demoTrip.ts             # Preloaded 4-day Singapore itinerary + empty trip factory
├── hooks/
│   └── useTripStore.ts         # Custom hook encapsulating localStorage sync & immutable CRUD actions
└── types/
    └── trip.ts                 # Strict TypeScript domain models (Trip, TripDay, ItineraryStop, etc.)