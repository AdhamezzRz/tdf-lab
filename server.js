'use strict';
const path = require('path');
const express = require('express');
const compression = require('compression');
const { routes, notFound, sitemap, robots, llms } = require('./src/render');
const mountOrders = require('./src/orders');

const app = express();
const PORT = process.env.PORT || 3000;
// Set SITE_URL once the domain is connected, e.g. https://example.com (no trailing slash).
const SITE_URL = (process.env.SITE_URL || '').replace(/\/+$/, '');

app.disable('x-powered-by');
app.set('trust proxy', true);
app.use(compression());

const baseOf = (req) => SITE_URL || `${req.protocol}://${req.get('host')}`;

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; media-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'",
  });
  // One address per page: no trailing slash, lower case.
  if (req.path.length > 1 && req.path.endsWith('/')) {
    return res.redirect(301, req.path.replace(/\/+$/, '') + req.url.slice(req.path.length));
  }
  next();
});

app.use(express.static(path.join(__dirname, 'public'), {
  index: false,
  setHeaders(res, file) {
    res.set('Cache-Control', /\.(woff2|webp|jpg|png|ico|mp4)$/.test(file) ? 'public, max-age=2592000' : 'public, max-age=604800');
  },
}));

const pageLinks = (base) => [
  `<${base}/llms.txt>; rel="describedby"; type="text/plain"`,
  `<${base}/sitemap.xml>; rel="sitemap"`,
].join(', ');

for (const [route, render] of routes()) {
  app.get(route, (req, res) => {
    const base = baseOf(req);
    res.set({ 'Cache-Control': 'public, max-age=300', Link: pageLinks(base), Vary: 'Accept-Encoding' });
    res.type('html').send(render(base));
  });
}

app.get('/sitemap.xml', (req, res) => res.type('application/xml').send(sitemap(baseOf(req))));
app.get('/robots.txt', (req, res) => res.type('text/plain').send(robots(baseOf(req))));
app.get('/llms.txt', (req, res) => res.type('text/plain; charset=utf-8').send(llms(baseOf(req), false)));
app.get('/llms-full.txt', (req, res) => res.type('text/plain; charset=utf-8').send(llms(baseOf(req), true)));
mountOrders(app, baseOf);

app.use((req, res) => res.status(404).type('html').send(notFound(baseOf(req), req.path.startsWith('/ar/') ? 'ar' : 'en')));

app.listen(PORT, () => console.log(`TDF Digital Lab listening on ${PORT}`));
