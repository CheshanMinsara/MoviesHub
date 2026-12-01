# MoviesHubSL

**Live Site:** [movieshubsl.netlify.app](https://movieshubsl.netlify.app/)

MoviesHubSL is a dark-cinema movie, TV series, and anime streaming discovery web application built with React, TypeScript, Vite, and Tailwind CSS. It combines TMDB metadata, official title artwork, single-server adaptive playback, and local-first watch tracking inside a responsive layout.

---

## Features

- **Featured Hero Carousel**
  - Auto-advancing showcase of trending titles with ambient backdrop color extraction, official TMDB title logos, slide progress controls, and inline YouTube trailer modals.
- **Liquid-Glass Navigation & Instant Search**
  - Floating navigation pill and expandable search bar (`/` or `Ctrl/Cmd + K`) with debounced TMDB autocomplete results.
- **Catalog Filtering & Infinite Scroll**
  - Dedicated **Movies**, **TV Shows**, and **Anime** pages with filtering by genre, release year, language, country, and sort order.
- **Detailed Title Cover & Single-Server Player**
  - Displays official title logos, age ratings, runtime, storyline, production crew, box-office stats, circular cast/crew portraits, trailers, and recommendations.
  - Integrated single-server video player (`vidfast.vc`) with backdrop accent theming, native coming-soon release notices for unreleased titles, a TV season/episode viewer, and watched-episode tracking.
- **Personal Library & Watch Tracking**
  - Client-side persistence (`localStorage`) for **Continue Watching** (including `S·E` resume badges), **My List**, **Watch History** stats, and 5-star personal ratings.
- **PWA & Graceful Fallback**
  - Installable Progressive Web App via `vite-plugin-pwa`, backed by an offline local fallback catalog if `VITE_TMDB_API_KEY` is not set or the TMDB API is unreachable.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework** | React 18, TypeScript, Vite 5 (`@vitejs/plugin-react-swc`) |
| **Styling & UI** | Tailwind CSS 3, Radix UI primitives, Lucide Icons, Sonner |
| **Routing & Data** | React Router v6, TanStack React Query, TMDB API v3 |
| **SEO & PWA** | React Helmet Async, `vite-plugin-pwa` |
| **Contact Form** | EmailJS (`@emailjs/browser`) |

---

## Routes

| Path | Description |
| --- | --- |
| `/` | Homepage hero carousel, Continue Watching, Trending, Top Rated, Trailers, Now Playing, Upcoming, and Popular TV rows |
| `/movies` | Filterable movie catalog with infinite scroll |
| `/series` | Filterable TV series catalog with infinite scroll |
| `/anime` | Japanese animation catalog with genre, year, and sort filters |
| `/my-list` | Saved watchlist stored locally |
| `/history` | Recently watched titles and watch progress summary |
| `/search` | Full-page TMDB search results |
| `/:type/:id/:slug` | Title cover details, dual-server player, episodes, cast/crew, trailers, and recommendations |
| `/contact` | Contact form powered by EmailJS |
| `/terms`, `/disclaimer` | Legal and disclaimer pages |

---

## Local Development

### Prerequisites

- Node.js 18+ and npm

### Setup

1. **Clone the repository**

   ```bash
   git clone <YOUR_REPOSITORY_URL>
   cd <YOUR_REPOSITORY_FOLDER>
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env` file in the project root (already ignored by `.gitignore`):

   ```env
   VITE_TMDB_API_KEY=your_tmdb_v3_api_key
   ```

   > If `VITE_TMDB_API_KEY` is omitted, the app automatically falls back to the built-in local catalog in `src/lib/tmdbFallbackData.ts`.

4. **Start the development server**

   ```bash
   npm run dev
   ```

   The app runs on `http://localhost:3000`.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server on port 3000 |
| `npm run build` | Build production bundle into `dist/` |
| `npm run build:dev` | Build bundle in development mode |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the codebase |

---

## Deployment

`npm run build` outputs a static Single Page Application to `dist/`:

- **Netlify / Cloudflare Pages**: `public/_redirects` handles SPA client-side route fallbacks (`/* /index.html 200`).
- **Environment Variable**: Set `VITE_TMDB_API_KEY` in your hosting provider's environment settings before building.

---

## Legal & Attribution

- This product uses the [TMDB API](https://www.themoviedb.org/) for metadata and artwork, but is not endorsed or certified by TMDB.
- MoviesHubSL does not host or store any media files on its own servers; all video streams are embedded from third-party providers.
