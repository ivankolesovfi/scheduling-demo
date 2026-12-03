# Scheduling demo

A browser-based evaluation demo for planning fictional cleaning shifts. It provides a weekly calendar, employee and client directories, adding, editing and deleting shifts, and clear handling of scheduling conflicts.

The interface is available in Finnish and English. All records in the demo are fictional.

## Technology

- React + Vite
- Supabase (managed PostgreSQL database and API)
- CSS modules in the application source

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local environment file from the example:

   ```bash
   cp .env.example .env
   ```

3. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` with the values from the Supabase project.

4. Start the application:

   ```bash
   npm run dev
   ```

## Checks

```bash
npm run lint
npm run build
```

## Deploying with Vercel

1. Push this project to a GitHub repository. Do not commit `.env`.
2. In Vercel, select **Add New → Project** and import the repository.
3. Vercel detects Vite automatically. If needed, use `npm run build` as the build command and `dist` as the output directory.
4. Add the following environment variables in **Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy. Every later push to the production branch creates an updated deployment automatically.

## Demo-data note

The hosted version is intended only for an evaluation with fictional data. Do not add real personal or confidential information. The publishable Supabase key is safe to use in a browser; never add a Supabase `service_role` or secret key to Vercel or to the client application.
