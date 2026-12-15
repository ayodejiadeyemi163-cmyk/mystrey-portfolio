# Mystrey portfolio

One screen, never scrolling portfolio for Mystrey, a web developer in Lagos. The home page fits the browser: hero, a code built dive into the laptop, then a 3D shelf of 9 project books with a List view fallback. Legal pages and `/admin` scroll normally.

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
| `NEXT_PUBLIC_SITE_URL` | public | Full URL. Set to `https://mystrey.vercel.app`. Used for canonical links, Open Graph, sitemap, robots, JSON-LD and the contact form origin check |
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
3. Run `supabase/seed.sql` to insert the 9 books.
4. Authentication, Providers, Email: turn **Allow new users to sign up** off.
5. Authentication, Users, Add user: create the single owner with the admin email and a strong password.
6. Storage should now hold a public bucket named `screenshots`. The schema creates it.

## Domain

Main address: `https://mystrey.vercel.app`.

Owner steps in Vercel:

1. Open the project on vercel.com.
2. Go to Project Settings, Domains.
3. Add `mystrey.vercel.app`.
4. Make `mystrey.vercel.app` the primary domain. Vercel then redirects `mystrey-portfolio.vercel.app` and preview URLs to it.
5. In Project Settings, Environment Variables, set `NEXT_PUBLIC_SITE_URL=https://mystrey.vercel.app` for Production and Preview, then redeploy.

The contact form accepts the site URL, the current deployment host, the production host and preview hosts. In development it also accepts localhost.

## Database links

If Supabase is connected and the `projects` table is filled, the database wins over the seed. Run this SQL in the SQL editor to set the live links and remove the three old books:

```sql
update public.projects set url = 'https://phamus-vogue.vercel.app' where slug = 'phamus-vogue';
update public.projects set url = 'https://love-cottage.vercel.app' where slug = 'love-cottage';
update public.projects set url = 'https://incora-six.vercel.app' where slug = 'udalla-global-concepts';
update public.projects set url = 'https://uyi-anam-nkwa.vercel.app' where slug = 'uyi-anam-nkwa';
update public.projects set url = 'https://prochess-v2-ashen.vercel.app' where slug = 'openings-endgames-trainer';
update public.projects set url = null where slug = 'prochess-academy';
delete from public.projects where slug in ('chessstream-africa', 'photographer-portfolio', 'bumpa-alternative');
```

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
