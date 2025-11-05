# App Trips

An Angular 20 application for browsing trips with sorting, detail view, and a cached "Trip of the Day". Built with TypeScript and Tailwind CSS, following clean code and SOLID principles. Includes unit tests for the most important pieces.

## Requirements implemented

- Home page lists trips with: name, basic traits (price, rating, verticalType, creationDate), and thumbnail
- Sorting by: price, creationDate, rating, name (title), verticalType
- Detail page with large image and all trip data including description
- Navigation preserves sort order via query params (links use `queryParamsHandling="preserve"`)
- "Trip of the Day" button on home; cached in `localStorage` per UTC day to remain stable throughout the day and navigation
- Bonus: score badge per trip based on rating, nrOfRatings, and co2 with three tiers: average, good, awesome

## Tech choices

- Angular Standalone Components, Signals, and SSR config (server rendering mode to avoid prerender param issues)
- Tailwind CSS for utility-first styling
- HttpClient with Fetch adapter
- Lightweight client caching for trip-of-the-day

## API

Base URL: `https://iy3ipnv3uc.execute-api.eu-west-1.amazonaws.com/Prod`

Endpoints used:

- `GET /v1/trips?sortBy=&sortOrder=&page=&limit=` — list trips
- `GET /v1/trips/:id` — trip details
- `GET /v1/trips/random/trip-of-the-day` — daily featured trip

See the API docs at `/Prod/docs`.

## Getting started

Prereqs: Node 20 LTS (recommended) and npm.

Install dependencies:

```bash
npm install
```

Start dev server:

```bash
npm start
# open http://localhost:4200/
```

Build production bundles (SSR):

```bash
npm run build
```

Serve SSR build locally:

```bash
npm run serve:ssr:trips
# open http://localhost:4000/
```

## Sorting and state preservation

Home reads/writes `sortBy`, `sortOrder`, `page` via query params. Navigating to a trip detail and back preserves these. Sorting by `verticalType` is applied client-side (API supports other fields directly).

## Trip of the Day

Selected via `GET /v1/trips/random/trip-of-the-day` and cached under key `trip-of-the-day:YYYY-MM-DD` (UTC) in `localStorage` so it remains the same for the whole day and all navigations.

## Score badge

Component: `app-score-badge` computes a score using rating, log-weighted review count, and a CO₂ penalty, mapping to tiers:

- average — neutral (gray)
- good — blue
- awesome — green

The exact formula is encapsulated in the component and covered by unit tests.

## Testing

Run unit tests:

```bash
npm test
```

What’s covered:

- `TripsService` integration with API and trip-of-day caching
- `HomeComponent` client-side sorting for `verticalType`
- `DetailComponent` basic data loading
- `ScoreBadgeComponent` tier calculation

## Performance and scalability notes

- Pagination supported via API parameters (`page`, `limit`) to avoid large payloads
- Client-side sorting used only for `verticalType` to minimize local processing
- Tailwind utilities keep CSS small; build purges unused styles
- Future: add virtual scrolling (e.g., Angular CDK) and server-driven filtering/tagging for very large datasets

## Internationalization/localization

- Currency and date rendering use Angular pipes; can be localized via `LOCALE_ID` and runtime locale data registration if needed

## Project structure (high-level)

- `src/app/models/trip.ts` — Trip interfaces and query params types
- `src/app/services/trips.service.ts` — API calls + trip-of-day cache
- `src/app/pages/home/*` — Home page (list, sorting, trip-of-day)
- `src/app/pages/detail/*` — Trip detail page
- `src/app/components/score-badge/*` — Score badge component

## Tailwind setup

- `tailwind.config.js` content globs `src/**/*.{html,ts}`
- `src/styles.css` includes `@tailwind base; @tailwind components; @tailwind utilities;`
- `postcss.config.js` uses `tailwindcss` and `autoprefixer`

## Clean code & SOLID highlights

- Single-responsibility components and service; clear model types
- Dependency inversion via `TripsService` abstraction and DI
- Pure/computed signals for derived UI state; minimal side effects
- Query-param router interactions kept in the page component
