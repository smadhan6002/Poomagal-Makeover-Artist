# Poomagal Makeover Artist — Official Website

A luxury editorial bridal and professional makeup artistry web application built for **Poomagal Makeover Artist** (Vadakovai, Coimbatore, Tamil Nadu).

The website pairs an editorial beauty aesthetic with a real PostgreSQL + Supabase backend, secure administrator portal, Supabase Storage media management, appointment request workflow, and Vercel SPA deployment support.

---

## 1. Project Overview

- **Business Name:** Poomagal Makeover Artist (`Poomagalmakeoverartist`)
- **Location:** Second Floor, Yamuna Enclave, Vadakovai, Thiruvengada Street, Near Central Theatre, Coimbatore, Tamil Nadu – 641002
- **Google Plus Code:** `2X84+4C, Coimbatore, Tamil Nadu`
- **Phone:** `090253 23679`
- **Public Pages:** Home, About Us, Services, Portfolio, Gallery, Book Appointment, Contact Us, Privacy Policy
- **Protected Admin Routes:** `/admin/login` and `/admin`

### Honest Data & Publishing Rules Built Into the App

- **Draft Services:** Suggested service categories (`Bridal Makeup`, `Engagement Makeup`, `Reception Makeup`, `Party Makeup`, `HD Makeup`, `Photoshoot Makeup`, `Traditional Makeup`) are initialized as unpublished drafts (`is_published = false`) so only client-confirmed services appear publicly.
- **Demo Portfolio Labeling:** If no client portfolio photos are published yet, editorial placeholders appear clearly badged as **Demo Content** until genuine photos are uploaded in Admin.
- **Appointment Requests:** Submitting `/book` saves a `New` booking request with a generated reference (`PMA-YYMMDD-XXXX`)—bookings never auto-confirm without admin review.
- **Optional Settings:** Email, business hours, WhatsApp enquiry buttons, Instagram/Facebook links, and announcement bar remain hidden until configured inside the Admin Dashboard.

---

## 2. Technologies Used

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **Routing:** React Router DOM
- **Backend & Database:** Supabase (PostgreSQL with Row Level Security)
- **Authentication:** Supabase Auth + `admin_users` authorization table
- **Media Storage:** Supabase Storage (`site-assets`, `portfolio`, `services` buckets)
- **Icons:** Lucide React
- **Forms & Validation:** React Hook Form + Zod
- **Hosting:** Vercel (configured via `vercel.json`)

---

## 3. Installation Instructions

1. Ensure **Node.js 20+** and **npm** are installed.
2. Open a terminal inside the project directory and install dependencies:

```bash
npm install
```

3. Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

*(On Windows PowerShell: `Copy-Item .env.example .env`)*

---

## 4. Local Development Commands

```bash
# Start local Vite development server
npm run dev

# Run TypeScript type checking
npm run typecheck

# Create production build in dist/
npm run build

# Preview production build locally
npm run preview
```

---

## 5. Supabase Project Setup

1. Create a free or paid project at [https://supabase.com](https://supabase.com).
2. Wait for the database to finish provisioning.
3. Open **Project Settings → API** and note down:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **Publishable / Anon Key** (`VITE_SUPABASE_PUBLISHABLE_KEY`)

> **Security Note:** Never expose your `service_role` secret key in `.env` or any frontend file.

---

## 6. Database SQL Setup

1. In your Supabase dashboard, open **SQL Editor → New Query**.
2. Open the file [`supabase/schema.sql`](./supabase/schema.sql) from this repository, copy its full contents, and paste it into the SQL Editor.
3. Click **Run**.

This creates all 9 tables (`admin_users`, `service_categories`, `services`, `gallery_images`, `bookings`, `enquiries`, `testimonials`, `hero_banners`, `site_settings`), indexes, `updated_at` triggers, the `public.is_admin()` helper function, strict Row Level Security (RLS) policies, and initial verified business settings.

---

## 7. Storage Bucket Setup

Running `supabase/schema.sql` automatically creates the three required public-read, admin-write Storage buckets with a 5 MB upload limit and image MIME restrictions:

- `site-assets` — Logo, favicon, homepage hero banners, about section images
- `portfolio` — Portfolio and gallery makeover photography
- `services` — Service card images

If you create buckets manually in **Storage**, ensure their names match `site-assets`, `portfolio`, and `services`, set them to **Public** read, and verify the `storage.objects` policies from `supabase/schema.sql` are active.

---

## 8. Admin Account Creation

Public admin registration is intentionally disabled for security. Provision administrator accounts manually:

1. In your Supabase dashboard, go to **Authentication → Users → Add User → Create new user**.
2. Enter the studio owner's email address and a strong password, and check **Auto Confirm User**.
3. Copy the newly created user's **UUID** (`User UID`).
4. Open **SQL Editor** and run:

```sql
INSERT INTO public.admin_users (id, email, full_name, role, is_active)
VALUES (
  'PASTE-AUTH-USER-UUID-HERE',
  'owner@example.com',
  'Poomagal Studio Admin',
  'owner',
  true
);
```

5. Sign in at `/admin/login` using that email and password.

---

## 9. Environment Variable Configuration

Update your local `.env` file (and Vercel Project Environment Variables):

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-or-anon-key
VITE_SITE_URL=https://your-final-domain.com
```

- `VITE_SITE_URL` controls canonical URLs, Open Graph URLs, and build-time `sitemap.xml` + `robots.txt` generation. On Vercel deployments, if `VITE_SITE_URL` is not yet set, `vite.config.ts` automatically falls back to Vercel's `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` during build.

---

## 10. GitHub Synchronization

Initialize Git (if not already initialized) and push to your GitHub repository:

```bash
git init
git add .
git commit -m "Initial build: Poomagal Makeover Artist website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

`.gitignore` already excludes `node_modules/`, `dist/`, and `.env` so secrets are never committed.

---

## 11. Vercel Deployment

1. Log in to [https://vercel.com](https://vercel.com) and click **Add New → Project**.
2. Import your GitHub repository.
3. Vercel automatically detects **Vite** and reads `vercel.json`:
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - SPA Rewrite: all routes serve `/index.html` cleanly on direct visits and browser refresh.
4. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_SITE_URL` (once custom domain is assigned)
5. Click **Deploy**.

---

## 12. Post-Deployment Testing Checklist

After deploying to Vercel (and connecting Supabase):

1. Visit `/`, `/about`, `/services`, `/portfolio`, `/gallery`, `/book`, `/contact`, and `/privacy-policy` directly and refresh each URL to confirm SPA routing works with no 404s.
2. Submit a test booking on `/book` and verify a `PMA-...` booking reference appears and the row shows up under **Admin → Appointment Bookings**.
3. Submit a test enquiry on `/contact` and confirm it appears under **Admin → Customer Enquiries**.
4. Log in at `/admin/login` and verify unauthorized non-admin accounts are rejected.
5. Publish confirmed services in **Admin → Services Management** and verify only published services show on `/services`.
6. Upload genuine bridal/makeover photos in **Admin → Gallery Management** and verify they load on `/portfolio` and `/gallery` and open in full-screen zoom mode.
7. Update Business Info / Social Links / SEO Settings in Admin and verify changes reflect on the live site and footer.
8. Inspect `/robots.txt` and `/sitemap.xml` on your deployed Vercel URL.
