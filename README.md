# Virtual Pharmacology Laboratory

Interactive educational web app for pharmacology students: rat dose calculations, tablet powder equivalence, theoretical dilution, and administration volume math — with clear safety boundaries between classroom calculations and validated injectable formulations.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Framer Motion, Lucide, Recharts
- Zustand (persisted to `localStorage`)

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

This repo includes `.github/workflows/deploy.yml`. On push to `main`, GitHub Actions builds and publishes to Pages.

1. In the repo on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. After the workflow succeeds, the site is at `https://<your-username>.github.io/<repo-name>/`.

The workflow sets `VITE_BASE` to `/repo-name/` so assets load correctly on project Pages.

## Disclaimer

Default example data (Diazepam, Phenobarbitone, saline) are for teaching only. This tool does not provide veterinary prescribing or preparation instructions.