# Iqama UI

A React-based display app for the Iqama Engine. Shows live prayer times, countdown to the next prayer, and a dynamic sky scene that reflects the time of day.

## Screenshots

### Mobile App

<p float="left">
  <img src="demo/mobile 1.png" alt="Mobile view — prayer times" width="300" />
  <img src="demo/mobile 2.png" alt="Mobile view — hero banner" width="300" />
</p>

### Embeddable Widget

<img src="demo/widget.png" alt="Embeddable prayer widget" width="500" />

## Features

- Live countdown to the next Azan and Iqama
- Dynamic sky scene (dawn, day, dusk, night) driven by the current prayer
- Moon phase visualization based on the Hijri calendar date
- Today / Tomorrow prayer schedule table
- Iqama Rules admin tab and URL-based simulator

## Getting Started

### Prerequisites

- Node.js 22.12+
- npm 10+
- A running [Iqama Engine](https://github.com/abudayah/iqama-engine) instance

### Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` in `.env` to the engine base URL (without the `/api` suffix). The app is available at `http://localhost:5173`.

The configured API origin must match the browser origin exactly because it is also used by the Content-Security-Policy. The engine's `CORS_ORIGIN` must include the frontend origin.

### Checks

```bash
npm run lint
npm test
npm run build
```

## Project structure

```
src/
  api/          API client and error types
  components/   UI components
  hooks/        React hooks
  logic/        Pure functions (no React)
  pages/        Route-level pages
  services/     Backend service functions
  store/        Configuration store
  types/        Shared TypeScript types
  i18n/         English/Arabic resources
```

## License

MIT

Built with [React](https://react.dev/) + [Vite](https://vite.dev/) • Powered by [iqama-engine](https://github.com/abudayah/iqama-engine)
