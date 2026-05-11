# Standalone Todo UI

Small React + Vite todo app with a direct Supabase connection.

## What It Does

- Loads tasks from the `todo` table in Supabase
- Creates new tasks with a title and detail
- Toggles task completion
- Deletes tasks
- Shows a progress summary and a small quick-notes panel

## Stack

- React 19
- Vite
- TypeScript
- Supabase JavaScript client

## Setup

Create `.env`:

```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
```

Install and run:

```bash
pnpm install
pnpm dev
```

The app runs on `http://localhost:3000`.

## Main Files

- `src/App.tsx` - main UI and task actions
- `src/supabase-client.ts` - Supabase client setup
- `src/data.ts` - shared types and quick notes
- `src/styles.css` - styling
- `vite.config.ts` - exposes env values to the browser