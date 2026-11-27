# Bubble Shooter

A responsive Bubble Shooter arcade game built with Next.js App Router, React, Canvas, and local browser storage. The game is playable as a guest on desktop and mobile, and is ready to deploy to Vercel.

## Requirements

- Node.js 20.9+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Progress, high scores, daily rewards, and settings are saved in the current browser with `localStorage`; no account or database is required.

In Windows PowerShell, use `npm.cmd` in place of `npm` if script execution policy blocks the `npm.ps1` shim.

## Gameplay and modes

- **Classic:** Clear the board to finish a level. Complete levels to unlock the next one (100 procedural, seeded level layouts).
- **Time attack:** Score as much as possible in 90 seconds.
- **Daily challenge:** A date-seeded arrangement with limited shots; the layout is consistent for everyone on a given day.
- **Endless:** Survive as new rows are added every 18 seconds.
- Aim with a mouse, stylus, or touch; release the pointer to shoot. Match at least three connected bubbles. Bubbles no longer connected to the ceiling fall for bonus points.
- Rainbow, fire, bomb, precision-aim, and extra-shot power-ups have limited charges for each run.

The sound effects and light background melody are synthesized with the Web Audio API, so no third-party sound files are needed. Audio starts after the first player interaction and can be muted in the game or Settings.

## Commands

```bash
npm run dev       # local development
npm run lint      # Next.js ESLint checks
npm test          # gameplay engine unit tests
npm run build     # production build
npm start         # serve the production build
```

## Optional AdSense setup

Copy `.env.example` to `.env.local` and set the IDs supplied for your own approved AdSense account:

```env
NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-0000000000000000
NEXT_PUBLIC_ADSENSE_HOME_SLOT=0000000000
NEXT_PUBLIC_ADSENSE_GAME_SLOT=0000000000
NEXT_PUBLIC_ADSENSE_BETWEEN_LEVELS_SLOT=0000000000
```

An unconfigured placement shows a clearly labeled reserved ad-space panel. Configured ads load through the official AdSense script and remain outside the game canvas and gameplay controls. Only use valid publisher/slot IDs, obtain any legally required consent, and follow Google AdSense policies. Optional advertising is not required for gameplay.

## Deploy to Vercel

1. Push this folder as its own Git repository, or import the repository and set the Vercel project **Root Directory** to `bubble-shooter-game`.
2. Keep the framework preset as **Next.js** and the standard build command (`npm run build`).
3. Add the optional AdSense variables in the Vercel project environment settings only after the site and publisher account are approved.
4. Deploy. The site includes generated `sitemap.xml` and `robots.txt` routes and page metadata.

## Project map

- `app/` — home, gameplay, level map, daily challenge, scores, settings, privacy, and about pages
- `components/` — Canvas renderer, launcher, controls, dialogs, level cards, and ad placements
- `game/` — grid/physics, collision, matching, level generation, scoring, power-ups, and local save utilities
- `tests/` — focused Node.js tests for core gameplay rules
- `public/assets/` — reserved for original artwork, sounds, and icons
