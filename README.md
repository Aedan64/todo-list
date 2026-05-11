# Standalone React UI Clone

This folder is a separate React app that recreates the current todo UI without using any API-route framework.

## What this project is

- A clean-room copy of the visual UI only
- Fully separate from the parent `todo` app
- Uses Supabase directly from the browser for task data
- Reads Supabase settings from `process.env` values injected by Vite's Node config

## Project structure

- `index.html`: browser entry point
- `src/main.tsx`: mounts React into the page
- `src/App.tsx`: main screen component and Supabase-backed task behavior
- `src/data.ts`: shared UI types and note content
- `src/supabase-client.ts`: creates the Supabase client from `process.env`
- `src/env.d.ts`: typed environment variable declarations
- `src/styles.css`: all page styling
- `vite.config.ts`: Node-side config that reads `.env` and exposes safe client values

## How it works

The app uses Vite on Node.js for local development, and Vite reads `.env` values before the browser bundle is built. The browser code then reads those values from `process.env`.

That means:

- no API routes
- no server actions
- no framework-specific backend code
- direct Supabase reads and writes from the client

## Environment variables

Create `standalone-ui/.env` with:

```bash
SUPABASE_URL=your-project-url
SUPABASE_ANON_KEY=your-anon-key
```

## Run it

```bash
pnpm install
pnpm dev
```

This repo includes a local `.npmrc` with `ignore-workspace=true` so `pnpm` treats this folder as its own project even though it sits inside the parent `todo` workspace. `package.json` also pins `pnpm` and sets a Node engine so the repo defaults to a standard Node.js workflow.

Then open the local Vite URL shown in the terminal.
