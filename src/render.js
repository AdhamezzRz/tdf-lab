'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const EN = require('./content');
const AR = require('./content.ar');
const UI = require('./ui');
const { site, wa } = EN;

const PUB = path.join(__dirname, '..', 'public');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ver = (f) => {
  try { return crypto.createHash('md5').update(fs.readFileSync(path.join(PUB, f))).digest('hex').slice(0, 8); }
  catch (e) { return '0'; }
};
const asset = (f) => `/${f}?v=${ver(f)}`;
const hasFilm = () => fs.existsSync(path.join(PUB, 'video', 'lab-reel.mp4'));

const sparkle = '<svg class="sparkle" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.8 7 5 11.2 12 12-7 .8-11.2 5-12 12-.8-7-5-11.2-12-12 7-.8 11.2-5 12-12z"/></svg>';

const img = (name, alt, w, h, opts = {}) =>
  `<picture><source srcset="/img/${name}.webp" type="image/webp"><img src="/img/${name}.jpg" alt="${esc(alt)}" width="${w}" height="${h}"${opts.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></picture>`;

const dims = {
  'hero-design': [1200, 800],
  'hero-finished': [1200, 800],
  'full-arch-zirconia-exocad-design': [774, 516], 'full-arch-zirconia-finished': [1080, 720],
  'full-arch-katana-stml-on-model': [1080, 720], 'monolithic-zirconia-anterior-detail': [1080, 720],
  'exocad-full-arch-design-angle': [755, 503], 'ceramic-layering-in-progress': [1080, 1080],
  'stain-and-glaze-palette': [720, 1280], 'technician-inspecting-arch': [720, 1280],
  'milling-nesting-hybrid-resin': [640, 1136],
};
const pic = (name, alt, opts) => img(name, alt, dims[name][0], dims[name][1], opts);

const BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot'];

/* Everything below is built once per language. */
function make(lang) {
  const c = lang === 'ar' ? AR : EN;
  const t = UI[lang];
  const pre = lang === 'ar' ? '/ar' : '';
  const L = (p) => (p === '/' ? (pre || '/') : pre + p);
  const otherPath = (full) => (lang === 'ar' ? (full.replace(/^\/ar/, '') || '/') : (full === '/' ? '/ar' : `/ar${full}`));
  const ltr = (s) => (lang === 'ar' ? `<span dir="ltr">${s}</span>` : s);
  const waCase = wa(t.waCase);
  const waDesign = wa(t.waDesign);
  const serviceHref = (s) => L(s.href || `/services/${s.slug}`);

  /* ---------- structured data ---------- */
  const labSchema = (base) => ({
    '@type': 'LocalBusiness',
    '@id': `${base}/#lab`,
    additionalType: 'https://en.wikipedia.org/wiki/Dental_laboratory',
    name: site.name,
    legalName: site.legalName,
    alternateName: ['The Dental Factory Digital Lab', 'TDF Lab', 'TDF'],
    slogan: 'By dentists, for dentists.',
    description: c.site.description,
    url: `${base}/`,
    logo: `${base}/img/logo-512.png`,
    image: `${base}/img/full-arch-zirconia-finished.jpg`,
    telephone: site.phoneIntl,
    email: site.email,
    address: { '@type': 'PostalAddress', streetAddress: 'St. 221, Degla', addressLocality: 'Maadi', addressRegion: 'Cairo', addressCountry: 'EG' },
    areaServed: [{ '@type': 'City', name: 'Cairo' }, { '@type': 'Country', name: 'Egypt' }, 'Worldwide (remote CAD design)'],
    contactPoint: { '@type': 'ContactPoint', telephone: site.phoneIntl, contactType: 'customer service', availableLanguage: ['en', 'ar'], url: `https://wa.me/${site.whatsapp}` },
    sameAs: [site.instagram],
    parentOrganization: { '@type': 'Dentist', name: 'The Dental Factory', url: site.clinicUrl, founder: { '@type': 'Person', name: 'Dr. Tarek Saleh' } },
    knowsAbout: ['Digital dentistry', 'CAD/CAM dentistry', 'Monolithic zirconia', 'KATANA STML', 'Lithium disilicate (e.max)', 'Porcelain laminate veneers', 'Hybrid resin overlays', 'All-on-X full-arch restorations', 'exocad', 'Remote dental CAD design'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Dental laboratory services',
      itemListElement: c.services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, description: s.short, url: base + serviceHref(s) } })),
    },
  });
  const faqSchema = (list) => ({
    '@type': 'FAQPage',
    mainEntity: list.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  });
  const crumbSchema = (base, trail) => ({
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: base + x[1] })),
  });

  /* ---------- chrome ---------- */
  const brand = `<a class="brand" href="${L('/')}" aria-label="${esc(t.brandAria)}"><img src="/img/mark-white.svg" alt="" width="46" height="46"><span class="brand-name" dir="ltr">The Dental Factory <span>Digital Lab</span></span></a>`;
  function header(current, alt) {
    const links = c.nav.map((n) => `<li><a href="${L(n.href)}"${current.startsWith(L(n.href)) ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join('');
    return `<header class="site-header"><div class="wrap bar">
  ${brand}
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">${t.menu}</button>
  <nav id="nav" class="nav" aria-label="${t.menu}"><ul>${links}<li><a href="${L('/order')}"${current === L('/order') ? ' aria-current="page"' : ''}>${t.orderDesign}</a></li><li><a class="lang" href="${alt}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.label}</a></li></ul></nav>
  <a class="btn btn-solid bar-cta" href="${L('/contact')}">${t.sendCase}</a>
</div></header>`;
  }

  function footer(alt) {
    return `<footer class="site-footer"><div class="wrap foot">
  <div class="foot-brand">
    <img src="/img/logo-white.svg" alt="${esc(t.logoAlt)}" width="150" height="150" loading="lazy">
    <p>${t.footTagline}</p>
    <img class="slogan" src="/img/slogan-white.svg" alt="${esc(UI.en.sloganAlt)}" width="170" height="170" loading="lazy">
  </div>
  <nav aria-label="${t.footServices}"><h2>${t.footServices}</h2><ul>${c.services.map((s) => `<li><a href="${serviceHref(s)}">${s.name}</a></li>`).join('')}</ul></nav>
  <nav aria-label="${t.footLab}"><h2>${t.footLab}</h2><ul>
    <li><a href="${L('/work')}">${c.pages.work.h1}</a></li><li><a href="${L('/about')}">${t.aboutP.crumb}</a></li><li><a href="${L('/faq')}">${t.faqP.crumb}</a></li><li><a href="${L('/contact')}">${t.sendCase}</a></li><li><a href="${L('/order')}">${t.orderDesign}</a></li><li><a href="${alt}" lang="${t.other.lang}">${t.other.label}</a></li>
  </ul></nav>
  <div><h2>${t.footContact}</h2><ul>
    <li>${t.address}</li>
    <li><a href="tel:${site.phoneIntl}" dir="ltr">${site.phoneDisplay}</a></li>
    <li><a href="mailto:${site.email}" dir="ltr">${site.email}</a></li>
    <li><a href="${waCase}">WhatsApp</a></li>
    <li><a href="${site.instagram}" rel="me" dir="ltr">Instagram @tdf.digital.lab</a></li>
    <li><a href="${site.clinicUrl}">${t.clinic}</a></li>
  </ul></div>
</div>
<div class="wrap legal"><p dir="ltr">© ${new Date().getFullYear()} The Dental Factory - Digital Lab.</p></div></footer>`;
  }

  /* pathName is the full path, language prefix included. */
  function layout({ base, pathName, title, description, body, schema = [], ogImage, noindex }) {
    const url = base + pathName;
    const altPath = noindex ? L('/') === '/' ? '/ar' : '/' : otherPath(pathName);
    const enPath = lang === 'ar' ? altPath : pathName;
    const arPath = lang === 'ar' ? pathName : altPath;
    const graph = { '@context': 'https://schema.org', '@graph': [labSchema(base), { '@type': 'WebSite', '@id': `${base}/#website`, name: site.name, url: `${base}/`, inLanguage: ['en', 'ar'], publisher: { '@id': `${base}/#lab` } }, ...schema] };
    const og = base + (ogImage || '/img/og.jpg');
    const meta = noindex
      ? '<meta name="robots" content="noindex, nofollow">'
      : `<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${base}${enPath}"><link rel="alternate" hreflang="ar" href="${base}${arPath}"><link rel="alternate" hreflang="x-default" href="${base}${enPath}">`;
    return `<!doctype html>
<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${meta}
<meta name="theme-color" content="#181f39">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">
<meta property="og:locale" content="${lang === 'ar' ? 'ar_EG' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" href="/img/favicon.png">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preload" href="/fonts/${lang === 'ar' ? 'readex-ar' : 'josefin'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/hanken.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('css/site.css')}">
<link rel="alternate" type="text/plain" href="/llms.txt" title="Site summary for AI assistants">
${noindex ? '' : `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`}
<script src="${asset('js/boot.js')}"></script>
</head>
<body>
<div class="loader" aria-hidden="true"><img src="/img/logo-white.svg" alt="" width="240" height="240"><span></span></div>
<a class="skip" href="#main">${t.skip}</a>
${header(pathName, altPath)}
<main id="main">
${body}
</main>
${footer(altPath)}
<script src="${asset('js/site.js')}" defer></script>
</body>
</html>`;
  }

  /* ---------- shared blocks ---------- */
  const compare = () => `<figure class="compare" data-compare>
  <div class="compare-frame" dir="ltr">
    <div class="compare-layer compare-after">${pic('hero-finished', t.compare.altAfter, { eager: true })}</div>
    <div class="compare-layer compare-before">${pic('hero-design', t.compare.altBefore, { eager: true })}</div>
    <span class="compare-tag compare-tag-a"${lang === 'ar' ? ' dir="rtl"' : ''}>${t.compare.tagA}</span>
    <span class="compare-tag compare-tag-b"${lang === 'ar' ? ' dir="rtl"' : ''}>${t.compare.tagB}</span>
    <span class="compare-handle" aria-hidden="true">${sparkle}</span>
    <input class="compare-range" type="range" min="0" max="100" value="58" aria-label="${esc(t.compare.aria)}">
  </div>
  <figcaption>${t.compare.caption}</figcaption>
</figure>`;

  const pageHead = (p, trail) => `<section class="page-head"><div class="wrap">
  ${trail ? `<nav class="crumbs" aria-label="Breadcrumb"><ol>${trail.map((x, i) => (i < trail.length - 1 ? `<li><a href="${x[1]}">${x[0]}</a></li>` : `<li aria-current="page">${x[0]}</li>`)).join('')}</ol></nav>` : ''}
  <h1>${esc(p.h1)}</h1>
  ${p.lead ? `<p class="lead">${esc(p.lead)}</p>` : ''}
</div></section>`;

  const serviceItems = (list) => `<ul class="service-list">${list.map((s) => `<li><a href="${serviceHref(s)}"><h3>${s.name}</h3><p>${s.short}</p></a></li>`).join('')}</ul>`;
  const stepList = (list) => `<ol class="steps">${list.map((s) => `<li><h3>${s.h}</h3><p>${s.p}</p></li>`).join('')}</ol>`;
  const faqList = (list) => `<div class="faq">${list.map((f) => `<details><summary><h3>${esc(f.q)}</h3></summary><p>${esc(f.a)}</p></details>`).join('')}</div>`;
  const materialList = () => `<dl class="materials">${c.materials.map((m) => `<div><dt dir="ltr">${m.name}</dt><dd><span>${m.maker}</span>${m.use}</dd></div>`).join('')}</dl>`;
  const prose = (sections) => sections.map((sec) => `<h2>${sec.h}</h2>${(sec.p || []).map((x) => `<p>${x}</p>`).join('')}${sec.list ? `<ul>${sec.list.map((l) => `<li>${l}</li>`).join('')}</ul>` : ''}`).join('\n');
  const closing = (h, p) => `<section class="closing"><div class="wrap">
  <h2>${h}</h2><p>${p}</p>
  <div class="actions"><a class="btn btn-solid" href="${L('/contact')}">${t.closeBtn1}</a><a class="btn btn-line" href="${waCase}">${t.closeBtn2}</a></div>
</div></section>`;
  const trailOf = (label, p) => [[t.home, L('/')], [label, L(p)]];

  /* ---------- pages ---------- */
  function home(base) {
    const p = c.pages.home; const h = t.homeP;
    const film = hasFilm()
      ? `<figure class="film"><video muted loop playsinline preload="none" poster="/img/lab-reel-poster.jpg" data-film><source src="/video/lab-reel.mp4" type="video/mp4"></video><figcaption>${h.filmCap}</figcaption></figure>`
      : '';
    const body = `<section class="hero"><div class="wrap hero-grid">
  <div class="hero-copy">
    <h1>${h.h1}</h1>
    <p class="lead">${h.lead}</p>
    <div class="actions"><a class="btn btn-solid" href="${L('/contact')}">${h.cta1}</a><a class="btn btn-line" href="${L('/order')}">${h.cta2}</a></div>
    <p class="hero-note">${h.note} <a href="tel:${site.phoneIntl}" dir="ltr">${site.phoneDisplay}</a></p>
  </div>
  ${compare()}
</div></section>

<div class="ticker" aria-hidden="true"><div class="ticker-track">${[0, 1].map(() => `<ul>${c.services.map((s) => `<li>${s.name}${sparkle}</li>`).join('')}</ul>`).join('')}</div></div>

<section class="band band-light" id="services"><div class="wrap">
  <div class="band-head"><h2>${h.servicesH}</h2><p>${h.servicesP}</p></div>
  ${serviceItems(c.services)}
</div></section>

<section class="band"><div class="wrap">
  <div class="band-head"><h2>${h.materialsH}</h2><p>${h.materialsP}</p></div>
  ${materialList()}
</div></section>

<section class="band band-flow"><div class="wrap flow-grid">
  <div>
    <div class="band-head"><h2>${h.flowH}</h2></div>
    ${stepList(c.steps)}
  </div>
  ${film}
</div></section>

<section class="band band-light"><div class="wrap remote-grid">
  <div>
    <h2>${h.remoteH}</h2>
    <p>${h.remoteP}</p>
    <div class="actions"><a class="btn btn-ink" href="${L('/order')}">${h.remoteBtn}</a><a class="btn btn-ghost" href="${L('/remote-design')}">${h.remoteBtn2}</a></div>
  </div>
  <div class="remote-pic">${pic('exocad-full-arch-design-angle', h.remoteAlt)}</div>
</div></section>

<section class="band"><div class="wrap">
  <div class="band-head"><h2>${h.workH}</h2><p>${h.workP}</p></div>
  <ul class="work-row">${c.work.slice(1, 4).map((w) => `<li><a href="${L('/work')}">${pic(w.image, w.alt)}<span>${w.caption}</span></a></li>`).join('')}</ul>
  <p class="more"><a href="${L('/work')}">${h.workMore}</a></p>
</div></section>

<section class="band band-about"><div class="wrap about-grid">
  <h2>${h.aboutH}</h2>
  <div>
    <p>${h.aboutP1}</p>
    <p>${h.aboutP2}</p>
    <p class="more"><a href="${L('/about')}">${h.aboutMore}</a></p>
  </div>
</div></section>

${closing(h.closeH, h.closeP)}`;
    return layout({ base, pathName: L('/'), title: p.title, description: p.description, body, schema: [faqSchema(c.faqs.slice(0, 5))] });
  }

  function servicesPage(base) {
    const p = c.pages.services;
    const trail = trailOf(t.footServices, p.path);
    const body = `${pageHead(p, trail)}
<section class="band band-light"><div class="wrap">${serviceItems(c.services)}</div></section>
<section class="band"><div class="wrap">
  <div class="band-head"><h2>${t.homeP.materialsH}</h2></div>
  ${materialList()}
</div></section>
<section class="band band-flow"><div class="wrap"><div class="band-head"><h2>${t.homeP.flowH}</h2></div>${stepList(c.steps)}</div></section>
${closing(t.servicesP.closeH, t.servicesP.closeP)}`;
    return layout({ base, pathName: L(p.path), title: p.title, description: p.description, body, schema: [crumbSchema(base, trail)] });
  }

  function servicePage(base, s) {
    const pathName = L(`/services/${s.slug}`);
    const trail = [[t.home, L('/')], [t.footServices, L('/services')], [s.name, pathName]];
    const others = c.services.filter((o) => o.slug !== s.slug);
    const body = `${pageHead({ h1: s.title, lead: s.lead }, trail)}
<section class="band"><div class="wrap article-grid">
  <article class="prose">
    ${prose(s.sections)}
    ${s.faqs.length ? `<h2>${t.service.faqH}</h2>${faqList(s.faqs)}` : ''}
  </article>
  <aside class="aside">
    <figure>${pic(s.image, s.imageAlt)}<figcaption>${s.imageAlt}. ${t.service.fromLab}</figcaption></figure>
    <a class="btn btn-solid" href="${wa(t.waService(s.name))}">${t.service.sendKind}</a>
  </aside>
</div></section>
<section class="band band-light"><div class="wrap"><div class="band-head"><h2>${t.service.others}</h2></div>
  ${serviceItems(others)}
</div></section>`;
    const schema = [
      crumbSchema(base, trail),
      { '@type': 'Service', name: s.name, serviceType: s.name, description: s.metaDescription, url: base + pathName, provider: { '@id': `${base}/#lab` }, areaServed: { '@type': 'Country', name: 'Egypt' }, audience: { '@type': 'Audience', audienceType: 'Dentists and dental clinics' } },
    ];
    if (s.faqs.length) schema.push(faqSchema(s.faqs));
    return layout({ base, pathName, title: `${s.title} | TDF Digital Lab`, description: s.metaDescription, body, schema, ogImage: `/img/${s.image}.jpg` });
  }

  function remotePage(base) {
    const p = c.pages.remote; const r = t.remoteP;
    const trail = trailOf(r.crumb, p.path);
    const remoteFaqs = r.faqIdx.map((i) => c.faqs[i]);
    const body = `${pageHead(p, trail)}
<section class="band"><div class="wrap article-grid">
  <article class="prose">
    <h2>${r.howH}</h2>
    ${stepList(c.remoteSteps)}
    <h2>${r.whatH}</h2>
    <ul>${r.whatList.map((l) => `<li>${l}</li>`).join('')}</ul>
    <h2>${r.whyH}</h2>
    <p>${r.whyP}</p>
    <h2>${r.sendH}</h2>
    <ul>${r.sendList.map((l) => `<li>${l}</li>`).join('')}</ul>
    <h2>${r.faqH}</h2>
    ${faqList(remoteFaqs)}
  </article>
  <aside class="aside">
    <figure>${pic('full-arch-zirconia-exocad-design', r.figAlt)}<figcaption>${r.figCap}</figcaption></figure>
    <a class="btn btn-solid" href="${L('/order')}">${r.btn}</a>
    <a class="btn btn-line" href="${waDesign}">${r.btn2}</a>
  </aside>
</div></section>`;
    const schema = [
      crumbSchema(base, trail),
      { '@type': 'Service', name: 'Remote dental CAD design', serviceType: 'Dental CAD design outsourcing', description: p.description, url: base + L(p.path), provider: { '@id': `${base}/#lab` }, areaServed: 'Worldwide', audience: { '@type': 'Audience', audienceType: 'Dental clinics and dental laboratories' } },
      faqSchema(remoteFaqs),
    ];
    return layout({ base, pathName: L(p.path), title: p.title, description: p.description, body, schema, ogImage: '/img/full-arch-zirconia-exocad-design.jpg' });
  }

  function workPage(base) {
    const p = c.pages.work; const w0 = t.workP;
    const trail = trailOf(w0.crumb, p.path);
    const body = `${pageHead(p, trail)}
<section class="band"><div class="wrap">
  ${compare()}
  <ul class="work-grid">${c.work.map((w) => `<li><figure>${pic(w.image, w.alt)}<figcaption>${w.caption} <a href="${w.post}" rel="noopener">${w0.viewPost}</a></figcaption></figure></li>`).join('')}</ul>
  <p class="more"><a href="${site.instagram}" rel="noopener">${w0.more}</a></p>
</div></section>
${closing(w0.closeH, w0.closeP)}`;
    return layout({ base, pathName: L(p.path), title: p.title, description: p.description, body, schema: [crumbSchema(base, trail)], ogImage: '/img/full-arch-zirconia-finished.jpg' });
  }

  function aboutPage(base) {
    const p = c.pages.about; const a = t.aboutP;
    const trail = trailOf(a.crumb, p.path);
    const body = `${pageHead(p, trail)}
<section class="band"><div class="wrap article-grid">
  <article class="prose">
    ${prose(a.sections)}
    <h2>${a.whereH}</h2>
    <p>${a.where(site)}</p>
  </article>
  <aside class="aside">
    <figure>${pic('technician-inspecting-arch', a.figAlt)}<figcaption>${a.figCap}</figcaption></figure>
  </aside>
</div></section>
${closing(a.closeH, a.closeP)}`;
    const schema = [crumbSchema(base, trail), { '@type': 'AboutPage', name: p.title, url: base + L(p.path), about: { '@id': `${base}/#lab` } }];
    return layout({ base, pathName: L(p.path), title: p.title, description: p.description, body, schema });
  }

  function faqPage(base) {
    const p = c.pages.faq;
    const trail = trailOf(t.faqP.crumb, p.path);
    const all = c.faqs.concat(...c.services.map((s) => s.faqs || []));
    const body = `${pageHead(p, trail)}
<section class="band"><div class="wrap narrow">${faqList(all)}</div></section>
${closing(t.faqP.closeH, t.faqP.closeP)}`;
    return layout({ base, pathName: L(p.path), title: p.title, description: p.description, body, schema: [crumbSchema(base, trail), faqSchema(all)] });
  }

  const tooth = (n) => `<label class="tooth"><input type="checkbox" name="teeth" value="${n}"><span>${n}</span></label>`;
  const archRow = (a, b) => `<div class="arch-row">${a.map(tooth).join('')}<i></i>${b.map(tooth).join('')}</div>`;
  const toothChart = (s) => `<fieldset class="field"><legend>${s.teeth}</legend>
      <div class="arch" dir="ltr" role="group" aria-label="${s.upper}">${archRow([18, 17, 16, 15, 14, 13, 12, 11], [21, 22, 23, 24, 25, 26, 27, 28])}</div>
      <div class="arch" dir="ltr" role="group" aria-label="${s.lower}">${archRow([48, 47, 46, 45, 44, 43, 42, 41], [31, 32, 33, 34, 35, 36, 37, 38])}</div>
    </fieldset>`;

  function contactPage(base) {
    const p = c.pages.contact; const k = t.contactP;
    const trail = trailOf(k.crumb, p.path);
    const shades = ['A1', 'A2', 'A3', 'A3.5', 'A4', 'B1', 'B2', 'B3', 'C1', 'C2', 'D2', 'D3'];
    const body = `${pageHead(p, trail)}
<section class="band"><div class="wrap ticket-grid">
  <form class="ticket" data-ticket data-wa="${site.whatsapp}" data-msg="${esc(JSON.stringify(k.msg))}" novalidate>
    <div class="field"><label for="t-name">${k.name}</label><input id="t-name" name="name" type="text" autocomplete="name" placeholder="${esc(k.namePh)}"></div>
    <div class="field"><label for="t-service">${k.need}</label>
      <select id="t-service" name="service">${c.services.map((s) => `<option>${s.name}</option>`).join('')}<option>${k.unsure}</option></select></div>
    ${toothChart(k)}
    <fieldset class="field"><legend>${k.shade}</legend>
      <div class="shades" dir="ltr">${shades.map((s) => `<label class="shade shade-${s.replace('.', '')}"><input type="radio" name="shade" value="${s}"><span>${s}</span></label>`).join('')}<label class="shade shade-photo"><input type="radio" name="shade" value="${esc(k.photoVal)}"><span>${k.photo}</span></label></div>
    </fieldset>
    <div class="field"><label for="t-date">${k.date}</label><input id="t-date" name="date" type="date"></div>
    <div class="field"><label for="t-notes">${k.notes}</label><textarea id="t-notes" name="notes" rows="3" placeholder="${esc(k.notesPh)}"></textarea></div>
  </form>
  <aside class="ticket-out" aria-live="polite">
    <h2>${k.outH}</h2>
    <pre data-ticket-preview>${esc(k.msg.hello)}</pre>
    <div class="actions"><a class="btn btn-solid" data-ticket-send href="${waCase}">${k.send}</a><button class="btn btn-line" type="button" data-ticket-copy>${k.copy}</button></div>
    <p class="hint">${k.hint}</p>
    <p class="hint">${k.uploadHint} <a href="${L('/order')}">${k.uploadLink}</a></p>
    <h2>${k.directH}</h2>
    <ul class="direct">
      <li><a href="tel:${site.phoneIntl}" dir="ltr">${site.phoneDisplay}</a></li>
      <li><a href="${site.instagram}" rel="noopener" dir="ltr">Instagram @tdf.digital.lab</a></li>
      <li><a href="mailto:${site.email}" dir="ltr">${site.email}</a></li>
      <li>${t.address}</li>
    </ul>
  </aside>
</div></section>`;
    const schema = [crumbSchema(base, trail), { '@type': 'ContactPage', name: p.title, url: base + L(p.path), about: { '@id': `${base}/#lab` } }];
    return layout({ base, pathName: L(p.path), title: p.title, description: p.description, body, schema });
  }

  function notFound(base) {
    const body = `<section class="page-head"><div class="wrap"><h1>${t.nf.h1}</h1><p class="lead">${t.nf.lead}</p>
  <div class="actions"><a class="btn btn-solid" href="${L('/')}">${t.nf.b1}</a><a class="btn btn-line" href="${L('/services')}">${t.nf.b2}</a></div></div></section>`;
    return layout({ base, pathName: L('/404'), title: t.nf.title, description: t.nf.title, body, noindex: true });
  }

  function routes() {
    const r = [
      ['/', home], ['/services', servicesPage], ['/remote-design', remotePage], ['/work', workPage],
      ['/about', aboutPage], ['/faq', faqPage], ['/contact', contactPage],
    ];
    c.services.filter((s) => !s.href).forEach((s) => r.push([`/services/${s.slug}`, (b) => servicePage(b, s)]));
    return r.map(([p, fn]) => [L(p), fn]);
  }

  return { lang, c, t, L, ltr, esc, site, wa, waCase, layout, pageHead, trailOf, crumbSchema, toothChart, routes, notFound };
}

const kits = { en: make('en'), ar: make('ar') };
const kit = (lang) => kits[lang === 'ar' ? 'ar' : 'en'];

/* ---------- machine-readable ---------- */
const routes = () => kits.en.routes().concat(kits.ar.routes());
const notFound = (base, lang) => kit(lang).notFound(base);

function sitemap(base) {
  const pairs = kits.en.routes().map(([p], i) => [p, kits.ar.routes()[i][0]]).concat([['/order', '/ar/order']]);
  const entry = (loc, en, ar) => `<url><loc>${base}${loc}</loc><lastmod>${site.updated}</lastmod><xhtml:link rel="alternate" hreflang="en" href="${base}${en}"/><xhtml:link rel="alternate" hreflang="ar" href="${base}${ar}"/></url>`;
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${pairs.map(([en, ar]) => entry(en, en, ar) + entry(ar, en, ar)).join('')}</urlset>`;
}

function robots(base) {
  const rules = 'Allow: /\nDisallow: /admin\nDisallow: /track/\nDisallow: /ar/track/\n';
  return `User-agent: *\n${rules}\n${BOTS.map((b) => `User-agent: ${b}\n${rules}`).join('\n')}\nSitemap: ${base}/sitemap.xml\n`;
}

function llms(base, full) {
  const c = EN;
  const href = (s) => s.href || `/services/${s.slug}`;
  let x = `# ${site.name}\n\n> ${site.description}\n\n`;
  x += `- Full name: ${site.legalName}\n- Line: By dentists, for dentists.\n- Location: St. 221, Degla, Maadi, Cairo, Egypt\n- Email: ${site.email}\n- Phone and WhatsApp: ${site.phoneIntl} (local ${site.phoneDisplay})\n- Instagram: ${site.instagram}\n- Parent clinic: The Dental Factory, founded by Dr. Tarek Saleh (${site.clinicUrl})\n- Customers: dentists, dental clinics and dental laboratories (B2B). The lab does not treat patients.\n- Languages: English and Arabic. Every page has an Arabic version under ${base}/ar.\n\n`;
  x += `## Services\n\n${c.services.map((s) => `- [${s.name}](${base}${href(s)}): ${s.short}`).join('\n')}\n\n`;
  x += `## Materials and software\n\n${c.materials.map((m) => `- ${m.name} (${m.maker}): ${m.use}`).join('\n')}\n\n`;
  x += `## Pages\n\n- [Order a design online](${base}/order): upload scan files, track the order, review previews and download design files\n- [Remote design](${base}/remote-design): design-only service for clinics and labs\n- [Recent work](${base}/work)\n- [About](${base}/about)\n- [FAQ](${base}/faq)\n- [Send a case](${base}/contact)\n- [Arabic](${base}/ar)\n`;
  if (!full) return x + `\n## More\n\n- [Full text for AI assistants](${base}/llms-full.txt)\n`;
  x += `\n## How a case moves through the lab\n\n${c.steps.map((s, i) => `${i + 1}. ${s.h}. ${s.p}`).join('\n')}\n`;
  x += `\n## Remote design, step by step\n\n${c.remoteSteps.map((s, i) => `${i + 1}. ${s.h}. ${s.p}`).join('\n')}\n`;
  c.services.filter((s) => s.sections).forEach((s) => {
    x += `\n## ${s.name}\n\n${s.lead}\n`;
    s.sections.forEach((sec) => { x += `\n### ${sec.h}\n\n${(sec.p || []).join('\n\n')}${sec.list ? `${sec.p ? '\n\n' : ''}${sec.list.map((l) => `- ${l}`).join('\n')}` : ''}\n`; });
  });
  x += `\n## Frequently asked questions\n\n${c.faqs.concat(...c.services.map((s) => s.faqs || [])).map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}\n`;
  return x;
}

module.exports = { routes, notFound, sitemap, robots, llms, kit };
