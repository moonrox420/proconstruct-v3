# ProConstruct AI

AI-powered construction blueprint **takeoff & estimating** platform. Upload a
blueprint, pick a trade, and Gemini Vision returns a structured material takeoff
that is saved to your private cloud vault. Includes a punchlist, an AI consultant
chat, and per-user real-time sync via Firebase.

> **Stack:** Vite + React 18 · Tailwind CSS · Firebase (Auth + Firestore + Cloud
> Functions) · Google Gemini.

---

## Security model (read this first)

The Gemini API key is **never shipped to the browser**. All AI calls go through
authenticated Firebase **Cloud Functions** (`functions/index.js`) where the key
lives as a server-side secret. The client (`src/lib/gemini.js`) only ever calls
those callable functions.

A **dev-only escape hatch** (`VITE_USE_DIRECT_GEMINI=true`) lets you call Gemini
directly from the browser for local testing without deploying functions. It logs
a loud warning and must **never** be enabled in a hosted/production environment.

Firestore is locked down by `firestore.rules`: every document lives under
`/artifacts/{appId}/users/{uid}/…` and is readable/writable only by that
authenticated user.

---

## Prerequisites

- Node.js 18+
- A Firebase project (Firestore + Authentication enabled)
- Firebase CLI: `npm install -g firebase-tools`
- A Google Gemini API key ([aistudio.google.com](https://aistudio.google.com/app/apikey))
- Cloud Functions require the **Blaze (pay-as-you-go)** plan to make outbound
  calls to the Gemini API. (Free-tier quotas are generous; you only pay past them.)

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Create your environment file
cp .env.example .env
#   → fill in the VITE_FIREBASE_* values from Firebase Console
#     (Project Settings → Your apps → SDK setup and configuration)

# 3. Enable Anonymous auth
#   Firebase Console → Authentication → Sign-in method → Anonymous → Enable

# 4. Deploy Firestore security rules
firebase deploy --only firestore:rules

# 5. Configure the Gemini key as a server-side secret and deploy functions
cd functions && npm install && cd ..
firebase functions:secrets:set GEMINI_API_KEY      # paste your key when prompted
firebase deploy --only functions
```

Make sure `VITE_FUNCTIONS_REGION` in `.env` matches the region the functions
deploy to (default `us-central1`).

---

## Run

```bash
npm run dev        # start the dev server (http://localhost:5173)
npm run build      # production build → dist/
npm run preview    # preview the production build
npm run lint       # ESLint (zero warnings enforced)
npm run format     # Prettier
npm run test       # Vitest (watch mode)
npm run test:run   # Vitest (single run, used in CI)
npm run coverage   # test coverage report
```

### Local development without deploying functions

Set these in `.env` to call Gemini directly from the browser (LOCAL ONLY):

```env
VITE_USE_DIRECT_GEMINI=true
VITE_GEMINI_DEV_KEY=your-gemini-key
```

### Using the Firebase Emulator Suite

```bash
firebase emulators:start
# then set VITE_USE_EMULATORS=true in .env
```

---

## Deploy (Firebase Hosting)

```bash
npm run build
firebase deploy        # hosting + functions + firestore rules
```

---

## Project structure

```text
pro-construct/
├── .github/workflows/         CI (lint+test+build) and manual Firebase deploy
├── functions/                 Secure backend (Gemini proxy, callable functions)
│   └── index.js
├── public/                    favicon, manifest.webmanifest, sw.js (service worker)
├── src/
│   ├── components/            Header, Sidebar, MobileNav, SettingsModal, ErrorBoundary, Spinner
│   ├── config/                trades.jsx (trade dictionary), nav.js
│   ├── context/               AuthContext, SettingsContext, ToastContext
│   ├── hooks/                 useUserCollection, useFocusTrap
│   ├── lib/                   firebase, auth, gemini, takeoff, pricing, printTakeoff,
│   │                          collections, i18n, format, monitoring
│   ├── test/                  Vitest setup
│   ├── views/                 Dashboard, Estimator, Vault, Punchlist, Chat
│   ├── App.jsx                App shell (auth gating, routing, lazy views)
│   ├── main.jsx               Entry point + providers + SW registration
│   └── index.css              Tailwind layers + HUD styles
├── *.test.js                  Co-located unit tests (lib + components)
├── .env.example
├── firebase.json              Hosting + Functions + Firestore + emulators
├── firestore.rules            Per-user lockdown
├── tailwind.config.js
├── vite.config.js
└── package.json
```

---

## Features

- **Dashboard** — live estimate count, **computed** total value, open tasks, recent activity.
- **Estimator** — upload/camera capture, 5 trades, AI takeoff with inline results, **blueprint zoom & pan**, auto-save, and **PDF / CSV / JSON** export.
- **Real cost engine** — the AI returns quantities; dollar totals are computed from an **editable unit-cost table** (per CY/SF/LF/EA/…) you control in Settings, not guessed by the model.
- **Vault** — saved takeoffs with expandable line items + per-line costs, delete, PDF & CSV export.
- **Punchlist** — task CRUD with priorities and completion toggles, synced in real time.
- **Consult** — construction consultant chat backed by Gemini, with persisted history.
- **Settings** — company branding, four-language UI (EN/ES/PT/PL), interface blend, editable unit costs, logout.
- **Installable PWA** with **offline support** — app shell cached via a service worker, Firestore data cached via the persistent local cache for poor-signal job sites.
- **Resilient AI** — schema validation + auto-repair of model output (handles code-fenced/partial JSON), retry with model fallback in the Cloud Function.
- Toast notifications, modal focus-trap, ARIA labels, responsive desktop sidebar / mobile bottom-nav, code-split views, global error boundary, and a lightweight error-monitoring seam.

## Testing & CI

- **Vitest + React Testing Library** cover the AI parser/repair, the pricing engine, formatters, and components. Run `npm run test:run` or `npm run coverage`.
- **GitHub Actions**: `.github/workflows/ci.yml` lints, tests, and builds on every push/PR. `.github/workflows/deploy.yml` is a manual ("Run workflow") deploy to Firebase — set `FIREBASE_TOKEN` and `FIREBASE_PROJECT_ID` repo secrets first.

## Dependencies — intentionally lean

PDF export, toasts, zoom/pan, focus-trap, offline/PWA, and error monitoring are all implemented **without third-party UI libraries** (browser print, a small toast context, CSS transforms, a focus-trap hook, a hand-written service worker + Firestore persistence, and a monitoring shim). Fewer dependencies = smaller bundle, faster installs, and less supply-chain surface.

---

## What's new in v3

- **Real estimating engine**: editable unit-cost table; totals are computed from quantities, not guessed by the model.
- **PDF takeoff export**, **blueprint zoom/pan**, **toasts**, and a **modal focus-trap**.
- **Installable PWA + offline** (service worker + Firestore persistent cache).
- **AI output hardening** (schema validation + repair) and **error monitoring** seam.
- **Vitest + RTL test suite** and **GitHub Actions CI/deploy**.
- All of the above added with **zero new third-party runtime dependencies**.

## What changed from v1

This started as a full production rewrite. Highlights:

- **Security:** moved the Gemini key off the client into a Cloud Functions proxy; added Firestore security rules, `.gitignore`, and `.env.example`.
- **Removed dead/duplicate code:** consolidated two `App` versions, two Firebase initializers, two estimator components, and a standalone HTML clone into one coherent app.
- **Tooling:** real Tailwind + PostCSS build (no more CDN), ESLint + Prettier, npm scripts.
- **Completed features:** Punchlist CRUD and Consultant Chat are now fully implemented and persisted; Settings (branding, language, theme, logout) is wired up.
- **Quality:** error boundary, hardened AI JSON parsing with retry/fallback, lazy-loaded views, memoized derived data, accessibility labels, and i18n.

```

```
