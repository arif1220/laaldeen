# LAALDEEN & SON'S — Tiles Crafts

Architectural surfaces, precision tile installation showcase, tile estimator, and site-survey enquiry management platform.

## Local Development

```bash
npm install
npm run dev
```

Runs the Express API + Vite React frontend at `http://localhost:3000`.

## Scripts

- `npm run dev` — Start development server (`tsx server.ts`)
- `npm test` — Run unit tests (`tileCalculator` & backend `AppStore`)
- `npm run lint` — TypeScript check (`tsc --noEmit`)
- `npm run build` — Production Vite client build (`dist/`)
- `npm run build:hostinger` — Build both client (`dist/`) and bundled Node server (`server.js`)
- `npm run build:public_html` — Build static `deploy_public_html/` bundle (frontend + `.htaccess` + PHP/MySQL API)
- `npm start` — Start production Express server (`node server.ts`)

## Deployment (GitHub -> Hostinger)

See [HOSTINGER_DEPLOY.md](./HOSTINGER_DEPLOY.md) for step-by-step GitHub Actions auto-deploy (`public_html` + MySQL) and Hostinger Node.js App instructions.
