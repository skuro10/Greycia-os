# Greycia OS

A responsive desktop-style web experience built with React, TypeScript, and Vite.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy worldwide

The repository includes a Vercel configuration. Connect this repository to Vercel and deploy the project. A Vercel domain is available immediately; a custom domain can be added afterward.

Production builds include a PWA manifest and service worker for installation and offline app-shell loading.

## Scope

Greycia OS is a browser/PWA desktop experience. It can be reached worldwide through HTTPS, but browser data is local to each device unless a shared backend database and authentication provider are added. Browser apps cannot directly control the user's physical Wi-Fi or Bluetooth adapters.
