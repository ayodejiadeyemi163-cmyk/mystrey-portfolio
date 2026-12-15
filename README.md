# Mystrey portfolio

One screen, never scrolling portfolio for Mystrey, a web developer in Lagos. The home page fits the browser: hero, a code built dive into the laptop, then a 3D shelf of 12 project books. Legal pages and `/admin` scroll normally.

## Run it

```bash
npm install
cp .env.example .env.local   # fill in the values you have
npm run dev
```

The site runs without Supabase: the home page falls back to `lib/projects-seed.ts`. The contact form and `/admin` need Supabase.

## Environment

| Name | Where | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | public | Full URL, used for canonical links and the same origin check |
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | Anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | Never imported in a client file |
| `RESEND_API_KEY` | server only | Email alerts for new messages |
| `CONTACT_TO_EMAIL` | server only | `devsbymystrey@gmail.com` |
| `ADMIN_EMAIL` | server only | `devsbymystrey@gmail.com` |
| `IP_HASH_SALT` | server only | Long random string |
| `NEXT_PUBLIC_GA_ID` | public | GA4 id, loaded only after consent |

## Supabase

1. Create a project.
2. Open the SQL editor and run `supabase/schema.sql`. Change the admin email inside if it changes.
3. Run `supabase/seed.sql` to insert the 12 books.
4. Authentication, Providers, Email: turn **Allow new users to sign up** off.
5. Authentication, Users, Add user: create the single owner with the admin email and a strong password.
6. Storage should now hold a public bucket named `screenshots`. The schema creates it.

## Admin

`/admin/login` (never linked from the public page).

- `/admin` reads messages. Mark read or unread, delete with confirm, copy the contact, reply by WhatsApp or email.
- `/admin/books` reorders books, toggles published, and edits name, category, status, colour, description, tags, URL and screenshot. Saving calls `revalidateTag('projects')`, so the shelf updates within a minute or sooner.

## Hero images

`public/hero/plate.png` and `public/hero/cutout.png` are the two layers of one photo. They must be the same size and aligned pixel for pixel. The cutout is the same photo with the wall removed and transparency added.

`tools/cutout.py` builds a cutout from a plate (Python with Pillow and NumPy). Replace both files with your own photo, run the script if you need a new cutout, then open the site with `?debug=1` and drag the four lid handles onto the laptop. Paste the printed values into `LID_QUAD` in `lib/lid.ts`.

## Deploy

1. Push the repository to GitHub.
2. Import it in Vercel.
3. Add every environment variable above for Production and Preview.
4. Deploy. Set `NEXT_PUBLIC_SITE_URL` to the final domain.

## Checks

```bash
npm run typecheck
npm run build
npm audit
```
