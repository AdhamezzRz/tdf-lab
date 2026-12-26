# TDF Digital Lab website

Website for The Dental Factory - Digital Lab (Degla, Maadi, Cairo). Node.js + Express, no build step.

    npm install
    npm start        # http://localhost:3000

- `src/content.js` holds all copy, services, FAQs and contact details.
- `src/render.js` builds the pages, JSON-LD, sitemap, robots.txt, llms.txt and llms-full.txt.
- `public/` holds styles, script, fonts, images and the film.
- Set `SITE_URL` (for example `https://example.com`) in the host's environment variables so
  canonical links, the sitemap and structured data use the real domain.
- See `CONTENT-TO-CONFIRM.md` for facts the lab still needs to confirm.

## Languages

Every page exists in English and Arabic (`/ar/...`). English text is in `src/content.js`, Arabic in `src/content.ar.js`, and interface labels for both in `src/ui.js`.

## Online design orders

- `/order` and `/ar/order`: a dentist uploads scan files and case details. They get an order number and a private link (`/track/<order>/<token>`) where they see the status, read and send messages, download files from the lab, and approve a preview or ask for changes.
- `/admin`: the lab's side. Sign in with the password in the `ADMIN_PASSWORD` environment variable. List orders, download scans, send previews and final files, message the dentist, change the status, delete an order.
- Orders are stored on disk in `DATA_DIR` (default: `tdf-lab-data` in the home folder, outside the app so deploys do not erase it). Back this folder up.
- There is no email or automatic alert. The dentist is asked to tell the lab on WhatsApp after ordering, and the lab checks `/admin`.
- Limits: 12 files per upload, 150 MB each, listed file types only.

Environment variables: `ADMIN_PASSWORD` (required for `/admin`), `DATA_DIR` (optional), `SITE_URL` (set when the domain is connected).

### Email alerts

Each new request, message, approval, change request and extra upload is emailed to `MAIL_TO` (default `dentfactory.lab@gmail.com`) with the case details and a link to the order in `/admin`. Scan files are not attached; they are downloaded from the order.
Needs `SMTP_USER` and `SMTP_PASS` (for Gmail: the address and a Google app password). Optional: `SMTP_HOST`, `SMTP_PORT`.
