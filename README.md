# Design Engineer Portfolio

A responsive React + TypeScript portfolio with a private project manager at `/admin`. The admin lets you create, edit, publish, and delete projects and upload cover images. Supabase stores published content and images so changes appear for every visitor.

## One-time content manager setup

1. Create a project at [Supabase](https://supabase.com/dashboard) and copy the Project URL and publishable key from its **Connect** dialog. The site uses the publishable key with Row Level Security; never put a Supabase secret or service role key in this frontend.
2. Copy `.env.example` to `.env.local` and enter those values:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

3. In the Supabase SQL Editor, run [`supabase/portfolio.sql`](supabase/portfolio.sql). It creates the projects table, public read access for published projects, admin-only write policies, and the public image bucket with an 8 MB image limit.
4. In **Authentication → Users**, create your own user with your email and a strong password. Keep public signups disabled.
5. In the SQL Editor, grant the admin role to that account. Replace the email with the one you registered:

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
     || '{"role":"portfolio_admin"}'::jsonb
   where email = 'you@example.com';
   ```

6. Install dependencies and run the site:

   ```sh
   npm install
   npm run dev
   ```

   Open `http://localhost:5173/admin`, sign in, and add your projects. Sign out and visit the main page to see published projects.

For production, add the same two `VITE_SUPABASE_*` variables to your hosting provider, then redeploy. Use the same SQL migration and keep public signups disabled. Supabase's [React Auth quickstart](https://supabase.com/docs/guides/auth/quickstarts/react) and [Storage access control guide](https://supabase.com/docs/guides/storage/security/access-control) explain the services used here.

## Portfolio personalization

- Update the display name, location, availability, email, and social links in `src/App.tsx`.
- The initial local sample projects live in `src/data/projects.ts`; they appear when Supabase is not configured. Replace them with your real work or use the manager after setup.
- Add a real resume file and connect a download link if you want to publish one.

The initial Ledger, Orbit, and Fieldnotes entries are sample concepts, not real client work. Replace them before presenting the portfolio publicly.
