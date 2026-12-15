# My Gym

Personal Ukrainian workout PWA built with React, TypeScript and Vite.

## Local development

```sh
npm ci
npm run dev
```

```sh
npm test
npm run build
npm run preview
```

## Data

Dexie manages the local IndexedDB database `my-gym`. Each set edit and workout note is saved immediately. Database errors are shown in the interface. Records stay on this browser/device; there is no cloud synchronization. Browser data deletion and device loss can remove records. Export JSON backups regularly from **Мої дані**. Import validates the complete backup before writing and adds missing records transactionally without overwriting existing records. Schema version: 1.

## Scope

Includes the Monday workout from the supplied conversation, set tracking with additional sets, rest timer, history, notes, backup export/import, and generated offline service worker. Other days deliberately have no invented workouts. Exercise media, program editing, progress charts, body weight tracking and cloud sync are not implemented yet.

Production build generates the manifest, install icons and service worker through vite-plugin-pwa (https://github.com/vite-pwa/vite-plugin-pwa). Serve `dist` over HTTPS for phone installation. Load online once before using offline. Updates activate after existing app tabs close, avoiding mid-workout reloads. GitHub Actions builds, tests and deploys main to https://olehrovenskyi.github.io/my-gym/. GitHub Pages is enabled for this public repository.

Weekly schedule: Monday–Friday gym, Saturday rest, Sunday boxing. iPhone layout uses safe-area insets, 46px touch targets and a home-screen icon.

Known dependency audit: four moderate findings in transitive offline build tooling (glob/minimatch via workbox-build). Compatible automatic fixes were unavailable; no forced downgrade applied.
