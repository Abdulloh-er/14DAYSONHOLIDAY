# PROJECT 14

PROJECT 14 is a local-first 14-day personal productivity and challenge tracker. It records missions, focus work, English speaking practice, movement, development milestones, evidence, analytics, and final report data in the browser.

## Challenge

- Start: December 26, 2026
- End: January 8, 2027
- Timezone: Asia/Jakarta
- Duration: 14 days

## Stack

- React 19
- Vite
- Tailwind CSS
- React Router
- Dexie / IndexedDB
- Recharts
- Motion for React
- Lucide React
- date-fns
- Zod
- React Hook Form

## Run locally

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```powershell
npm run build
npm run preview
```

## Tests

```powershell
npm test
npm run lint
npm run build
```

## Data and privacy

All application records are stored in browser IndexedDB. No backend or cloud database is used. Export JSON from Settings to create a portable backup. Evidence files are included in export and encoded for transport.

Clearing browser storage removes the local challenge unless an export backup is kept.

## Appearance

Settings provides Light, Dark, and System appearance modes. System mode follows the operating-system preference and reacts to changes.

## Data model

Dexie uses versioned tables for challenge, missions, tasks, focus sessions, speaking sessions, movement sessions, milestones, development logs, evidence, evidence files, daily reviews, timer state, and settings.

## Timer behavior

Focus timers persist their active state in IndexedDB. They use timestamps and explicit paused durations rather than interval increments. Refreshing restores the active timer. Paused time is excluded, multiple active timers are prevented, and only completed timers create focus records.

## Known limitations

- Public deployments cannot access data from another browser or device.
- Evidence file storage depends on browser IndexedDB limits.
- Archive state is manual and is not enforced from the end date.
- Optional microphone recording is not included in the MVP.

## Deployment

The project builds to `dist/`. Deploy that directory to any static host that supports SPA routes, and configure the host to rewrite unknown routes to `index.html`.
