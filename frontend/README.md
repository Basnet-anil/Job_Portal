# Job Portal

A React single-page app for job seekers and employers. Browse and filter job
openings, view job details, save jobs, manage applications, and post listings.

## Requirements

- Node.js and npm
- The Job Portal API running at `http://localhost:5000`

The Vite development server proxies requests from `/api` to the API server.

## Setup

```sh
npm install
npm run dev
```

## Scripts

- `npm run dev` starts the local development server.
- `npm run build` creates a production build in `dist/`.
- `npm run preview` serves the production build locally.
- `npm run lint` checks the client source with Oxlint.

The API server is maintained separately from this client repository.
