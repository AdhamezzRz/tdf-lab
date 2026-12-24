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
