'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const c = require('./content');
const { site, wa } = c;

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

const waCase = wa('Hello TDF Digital Lab, I would like to send a case.');
const waDesign = wa('Hello TDF Digital Lab, I would like to order a remote design.');
const serviceHref = (s) => s.href || `/services/${s.slug}`;

/* ---------- structured data ---------- */
function labSchema(base) {
  return {
    '@type': 'LocalBusiness',
    '@id': `${base}/#lab`,
    additionalType: 'https://en.wikipedia.org/wiki/Dental_laboratory',
    name: site.name,
    legalName: site.legalName,
    alternateName: ['The Dental Factory Digital Lab', 'TDF Lab', 'TDF'],
    slogan: 'By dentists, for dentists.',
    description: site.description,
    url: `${base}/`,
    logo: `${base}/img/logo-512.png`,
    image: `${base}/img/full-arch-zirconia-finished.jpg`,
    telephone: site.phoneIntl,
    email: site.email,
    slogan: 'By dentists, for dentists.',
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
  };
}
const faqSchema = (list) => ({
  '@type': 'FAQPage',
  mainEntity: list.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});
const crumbSchema = (base, trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t[0], item: base + t[1] })),
});

/* ---------- chrome ---------- */
function header(current, lang) {
  if (lang === 'ar') {
    return `<header class="site-header"><div class="wrap bar">
  <a class="brand" href="/ar"><img src="/img/logo-white.svg" alt="" width="52" height="52"><span class="brand-name" dir="ltr">The Dental Factory <span>Digital Lab</span></span></a>
  <div class="bar-end"><a class="lang" href="/" lang="en" hreflang="en">English</a><a class="btn btn-solid" href="${waCase}">${esc(c.ar.ctaCase)}</a></div>
</div></header>`;
  }
  const links = c.nav.map((n) => `<li><a href="${n.href}"${current.startsWith(n.href) ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join('');
  return `<header class="site-header"><div class="wrap bar">
  <a class="brand" href="/" aria-label="TDF Digital Lab, home"><img src="/img/logo-white.svg" alt="" width="52" height="52"><span class="brand-name">The Dental Factory <span>Digital Lab</span></span></a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav id="nav" class="nav" aria-label="Main"><ul>${links}<li><a class="lang" href="/ar" lang="ar" hreflang="ar">العربية</a></li></ul></nav>
  <a class="btn btn-solid bar-cta" href="/contact">Send a case</a>
</div></header>`;
}

function footer(lang) {
  if (lang === 'ar') {
    return `<footer class="site-footer"><div class="wrap foot-ar">
  <p>${esc(c.ar.contactText)}</p>
  <p><a href="tel:${site.phoneIntl}" dir="ltr">${site.phoneDisplay}</a> · <a href="${site.instagram}" dir="ltr">@tdf.digital.lab</a></p>
  <p><a href="/">${esc(c.ar.fullSite)}</a></p>
</div></footer>`;
  }
  return `<footer class="site-footer"><div class="wrap foot">
  <div class="foot-brand">
    <img src="/img/logo-white.svg" alt="The Dental Factory Digital Lab logo" width="150" height="150" loading="lazy">
    <p>The digital dental laboratory of The Dental Factory.</p>
    <img class="slogan" src="/img/slogan-white.svg" alt="By dentists, for dentists" width="170" height="170" loading="lazy">
  </div>
  <nav aria-label="Services"><h2>Services</h2><ul>${c.services.map((s) => `<li><a href="${serviceHref(s)}">${s.name}</a></li>`).join('')}</ul></nav>
  <nav aria-label="Lab"><h2>Lab</h2><ul>
    <li><a href="/work">Recent work</a></li><li><a href="/about">About</a></li><li><a href="/faq">FAQ</a></li><li><a href="/contact">Send a case</a></li><li><a href="/ar" lang="ar">العربية</a></li>
  </ul></nav>
  <div><h2>Contact</h2><ul>
    <li>St. 221, Degla, Maadi, Cairo, Egypt</li>
    <li><a href="tel:${site.phoneIntl}">${site.phoneDisplay}</a></li>
    <li><a href="mailto:${site.email}">${site.email}</a></li>
    <li><a href="${waCase}">WhatsApp</a></li>
    <li><a href="${site.instagram}" rel="me">Instagram @tdf.digital.lab</a></li>
    <li><a href="${site.clinicUrl}">The Dental Factory clinic</a></li>
  </ul></div>
</div>
<div class="wrap legal"><p>© ${new Date().getFullYear()} The Dental Factory - Digital Lab.</p></div></footer>`;
}

function layout({ base, pathName, title, description, body, lang = 'en', schema = [], ogImage }) {
  const url = base + (pathName === '/' ? '/' : pathName);
  const graph = { '@context': 'https://schema.org', '@graph': [labSchema(base), { '@type': 'WebSite', '@id': `${base}/#website`, name: site.name, url: `${base}/`, inLanguage: ['en', 'ar'], publisher: { '@id': `${base}/#lab` } }, ...schema] };
  const og = base + (ogImage || '/img/og.jpg');
  const alt = pathName === '/' || pathName === '/ar'
    ? `<link rel="alternate" hreflang="en" href="${base}/"><link rel="alternate" hreflang="ar" href="${base}/ar"><link rel="alternate" hreflang="x-default" href="${base}/">`
    : '';
  return `<!doctype html>
<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${alt}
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
<link rel="preload" href="/fonts/josefin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/hanken.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('css/site.css')}">
<link rel="alternate" type="text/plain" href="/llms.txt" title="Site summary for AI assistants">
<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>
<script src="${asset('js/boot.js')}"></script>
</head>
<body>
<div class="loader" aria-hidden="true"><img src="/img/logo-white.svg" alt="" width="190" height="190"><span></span></div>
<a class="skip" href="#main">${lang === 'ar' ? 'انتقل إلى المحتوى' : 'Skip to content'}</a>
${header(pathName, lang)}
<main id="main">
${body}
</main>
${footer(lang)}
<script src="${asset('js/site.js')}" defer></script>
</body>
</html>`;
}

/* ---------- shared blocks ---------- */
const compare = () => `<figure class="compare" data-compare>
  <div class="compare-frame">
    <div class="compare-layer compare-after">${pic('hero-finished', 'The finished full-arch zirconia restoration on a model, front view', { eager: true })}</div>
    <div class="compare-layer compare-before">${pic('hero-design', 'The same full-arch case as an exocad design, front view', { eager: true })}</div>
    <span class="compare-tag compare-tag-a">Design in exocad</span>
    <span class="compare-tag compare-tag-b">Milled in KATANA STML</span>
    <span class="compare-handle" aria-hidden="true">${sparkle}</span>
    <input class="compare-range" type="range" min="0" max="100" value="58" aria-label="Slide to compare the digital design with the finished restoration">
  </div>
  <figcaption>One of our full-arch cases, as designed and as delivered. Drag the star.</figcaption>
</figure>`;

const pageHead = (p, trail) => `<section class="page-head"><div class="wrap">
  ${trail ? `<nav class="crumbs" aria-label="Breadcrumb"><ol>${trail.map((t, i) => (i < trail.length - 1 ? `<li><a href="${t[1]}">${t[0]}</a></li>` : `<li aria-current="page">${t[0]}</li>`)).join('')}</ol></nav>` : ''}
  <h1>${esc(p.h1)}</h1>
  <p class="lead">${esc(p.lead)}</p>
</div></section>`;

const serviceList = () => `<ul class="service-list">${c.services.map((s) => `<li><a href="${serviceHref(s)}"><h3>${s.name}</h3><p>${s.short}</p></a></li>`).join('')}</ul>`;

const stepList = (list) => `<ol class="steps">${list.map((s) => `<li><h3>${s.h}</h3><p>${s.p}</p></li>`).join('')}</ol>`;

const faqList = (list) => `<div class="faq">${list.map((f) => `<details><summary><h3>${esc(f.q)}</h3></summary><p>${esc(f.a)}</p></details>`).join('')}</div>`;

const closing = (h, p) => `<section class="closing"><div class="wrap">
  <h2>${h}</h2><p>${p}</p>
  <div class="actions"><a class="btn btn-solid" href="/contact">Build a case ticket</a><a class="btn btn-line" href="${waCase}">Message us on WhatsApp</a></div>
</div></section>`;

/* ---------- pages ---------- */
function home(base) {
  const p = c.pages.home;
  const film = hasFilm()
    ? `<figure class="film"><video muted loop playsinline preload="none" poster="/img/lab-reel-poster.jpg" data-film><source src="/video/lab-reel.mp4" type="video/mp4"></video><figcaption>Inside the lab: milling, design, staining and firing. From our Instagram.</figcaption></figure>`
    : '';
  const body = `<section class="hero"><div class="wrap hero-grid">
  <div class="hero-copy">
    <h1>By dentists,<br>for dentists.</h1>
    <p class="lead">A digital dental lab in Degla, Maadi. Every case is designed in exocad, made in materials we would put in our own patients, and finished by hand.</p>
    <div class="actions"><a class="btn btn-solid" href="/contact">Send a case</a><a class="btn btn-line" href="/remote-design">Order design only</a></div>
    <p class="hero-note">Phone and WhatsApp <a href="tel:${site.phoneIntl}">${site.phoneDisplay}</a></p>
  </div>
  ${compare()}
</div></section>

<div class="ticker" aria-hidden="true"><div class="ticker-track">${[0, 1].map(() => `<ul>${c.services.map((s) => `<li>${s.name}${sparkle}</li>`).join('')}</ul>`).join('')}</div></div>

<section class="band band-light" id="services"><div class="wrap">
  <div class="band-head"><h2>What the lab makes</h2><p>Restorations for clinics in Cairo, and design files for clinics and labs anywhere.</p></div>
  ${serviceList()}
</div></section>

<section class="band"><div class="wrap">
  <div class="band-head"><h2>What it is made from</h2><p>We name our materials, because you should know what you are bonding.</p></div>
  <dl class="materials">${c.materials.map((m) => `<div><dt>${m.name}</dt><dd><span>${m.maker}</span>${m.use}</dd></div>`).join('')}</dl>
</div></section>

<section class="band band-flow"><div class="wrap flow-grid">
  <div>
    <div class="band-head"><h2>How a case moves through the lab</h2></div>
    ${stepList(c.steps)}
  </div>
  ${film}
</div></section>

<section class="band band-light"><div class="wrap remote-grid">
  <div>
    <h2>Have your own mill? Order the design only.</h2>
    <p>Remote design is for clinics and labs that produce in-house. Send STL or PLY scans from anywhere, review the design, and receive files ready to mill or print.</p>
    <div class="actions"><a class="btn btn-ink" href="/remote-design">How remote design works</a></div>
  </div>
  <div class="remote-pic">${pic('exocad-full-arch-design-angle', 'A full-arch restoration designed in exocad')}</div>
</div></section>

<section class="band"><div class="wrap">
  <div class="band-head"><h2>Recent work</h2><p>Our own cases, from our own bench.</p></div>
  <ul class="work-row">${c.work.slice(1, 4).map((w) => `<li><a href="/work">${pic(w.image, w.alt)}<span>${w.caption}</span></a></li>`).join('')}</ul>
  <p class="more"><a href="/work">See all recent work</a></p>
</div></section>

<section class="band band-about"><div class="wrap about-grid">
  <h2>A lab that grew out of a clinic</h2>
  <div>
    <p>The Dental Factory was founded by Dr. Tarek Saleh, who has practised dentistry in Cairo for over 30 years. He built the lab inside the clinic so that every crown, veneer and restoration could be designed and made where he could see it.</p>
    <p>That lab now works for other dentists too. The people designing your case know what it is like to seat one.</p>
    <p class="more"><a href="/about">More about the lab</a></p>
  </div>
</div></section>

${closing('Ready when your scan is.', 'Pick the teeth, the material and the shade. The ticket turns into a WhatsApp message to the lab.')}`;
  return layout({ base, pathName: p.path, title: p.title, description: p.description, body, schema: [faqSchema(c.faqs.slice(0, 5))] });
}

function servicesPage(base) {
  const p = c.pages.services;
  const trail = [['Home', '/'], ['Services', p.path]];
  const body = `${pageHead(p, trail)}
<section class="band band-light"><div class="wrap">${serviceList()}</div></section>
<section class="band"><div class="wrap">
  <div class="band-head"><h2>What it is made from</h2></div>
  <dl class="materials">${c.materials.map((m) => `<div><dt>${m.name}</dt><dd><span>${m.maker}</span>${m.use}</dd></div>`).join('')}</dl>
</div></section>
<section class="band band-flow"><div class="wrap"><div class="band-head"><h2>How a case moves through the lab</h2></div>${stepList(c.steps)}</div></section>
${closing('Not sure which fits the case?', 'Send the scan and the photos. We will tell you what we would do if it were our patient.')}`;
  return layout({ base, pathName: p.path, title: p.title, description: p.description, body, schema: [crumbSchema(base, trail)] });
}

function servicePage(base, s) {
  const pathName = `/services/${s.slug}`;
  const trail = [['Home', '/'], ['Services', '/services'], [s.name, pathName]];
  const others = c.services.filter((o) => o.slug !== s.slug);
  const body = `${pageHead({ h1: s.title, lead: s.lead }, trail)}
<section class="band"><div class="wrap article-grid">
  <article class="prose">
    ${s.sections.map((sec) => `<h2>${sec.h}</h2>${(sec.p || []).map((t) => `<p>${t}</p>`).join('')}${sec.list ? `<ul>${sec.list.map((l) => `<li>${l}</li>`).join('')}</ul>` : ''}`).join('\n')}
    ${s.faqs.length ? `<h2>Common questions</h2>${faqList(s.faqs)}` : ''}
  </article>
  <aside class="aside">
    <figure>${pic(s.image, s.imageAlt)}<figcaption>${s.imageAlt}. From our own lab.</figcaption></figure>
    <a class="btn btn-solid" href="${wa(`Hello TDF Digital Lab, I would like to send a ${s.name.toLowerCase()} case.`)}">Send this kind of case</a>
  </aside>
</div></section>
<section class="band band-light"><div class="wrap"><div class="band-head"><h2>Other services</h2></div>
  <ul class="service-list">${others.map((o) => `<li><a href="${serviceHref(o)}"><h3>${o.name}</h3><p>${o.short}</p></a></li>`).join('')}</ul>
</div></section>`;
  const schema = [
    crumbSchema(base, trail),
    { '@type': 'Service', name: s.name, serviceType: s.name, description: s.metaDescription, url: base + pathName, provider: { '@id': `${base}/#lab` }, areaServed: { '@type': 'Country', name: 'Egypt' }, audience: { '@type': 'Audience', audienceType: 'Dentists and dental clinics' } },
  ];
  if (s.faqs.length) schema.push(faqSchema(s.faqs));
  return layout({ base, pathName, title: `${s.title} | TDF Digital Lab`, description: s.metaDescription, body, schema, ogImage: `/img/${s.image}.jpg` });
}

function remotePage(base) {
  const p = c.pages.remote;
  const trail = [['Home', '/'], ['Remote design', p.path]];
  const remoteFaqs = c.faqs.filter((f) => /design only|not in Cairo|scan files|How long/.test(f.q));
  const body = `${pageHead(p, trail)}
<section class="band"><div class="wrap article-grid">
  <article class="prose">
    <h2>How it works</h2>
    ${stepList(c.remoteSteps)}
    <h2>What we design</h2>
    <ul>
      <li>Crowns and bridges, full contour or cut back for layering</li>
      <li>Veneers and digital wax-ups for smile design</li>
      <li>Inlays, onlays and overlays</li>
      <li>Full-arch restorations</li>
    </ul>
    <h2>Why a dentist-led design team</h2>
    <p>A design can look right on screen and still be wrong in the mouth: a contact that is too tight to seat, an emergence profile the patient cannot clean, an occlusal table that ignores how the patient actually closes. Our designers work in a lab that sits inside a clinic, so those problems come back to us the same week. That feedback is in every design we send out.</p>
    <h2>What to send</h2>
    <ul>
      <li>STL or PLY scans: preparation, opposing arch and bite</li>
      <li>The restoration type, material and your milling or printing system</li>
      <li>Your preferences for cement gap, contact strength and occlusion, if you have them</li>
      <li>Photos for anterior cases</li>
    </ul>
    <h2>Common questions</h2>
    ${faqList(remoteFaqs)}
  </article>
  <aside class="aside">
    <figure>${pic('full-arch-zirconia-exocad-design', 'Frontal view of a full-arch design in exocad')}<figcaption>A full-arch case on screen in exocad. From our own lab.</figcaption></figure>
    <a class="btn btn-solid" href="${waDesign}">Order a design on WhatsApp</a>
  </aside>
</div></section>`;
  const schema = [
    crumbSchema(base, trail),
    { '@type': 'Service', name: 'Remote dental CAD design', serviceType: 'Dental CAD design outsourcing', description: p.description, url: base + p.path, provider: { '@id': `${base}/#lab` }, areaServed: 'Worldwide', audience: { '@type': 'Audience', audienceType: 'Dental clinics and dental laboratories' } },
    faqSchema(remoteFaqs),
  ];
  return layout({ base, pathName: p.path, title: p.title, description: p.description, body, schema, ogImage: '/img/full-arch-zirconia-exocad-design.jpg' });
}

function workPage(base) {
  const p = c.pages.work;
  const trail = [['Home', '/'], ['Work', p.path]];
  const body = `${pageHead(p, trail)}
<section class="band"><div class="wrap">
  ${compare()}
  <ul class="work-grid">${c.work.map((w) => `<li><figure>${pic(w.image, w.alt)}<figcaption>${w.caption} <a href="${w.post}" rel="noopener">View the post</a></figcaption></figure></li>`).join('')}</ul>
  <p class="more"><a href="${site.instagram}" rel="noopener">More on Instagram @tdf.digital.lab</a></p>
</div></section>
${closing('Want your case to look like this?', 'Send the scan and we will take it from there.')}`;
  return layout({ base, pathName: p.path, title: p.title, description: p.description, body, schema: [crumbSchema(base, trail)], ogImage: '/img/full-arch-zirconia-finished.jpg' });
}

function aboutPage(base) {
  const p = c.pages.about;
  const trail = [['Home', '/'], ['About', p.path]];
  const body = `${pageHead(p, trail)}
<section class="band"><div class="wrap article-grid">
  <article class="prose">
    <h2>Where the lab comes from</h2>
    <p>The Dental Factory is a clinic in Maadi founded by Dr. Tarek Saleh, who has practised dentistry in Cairo for over 30 years. The name is literal. He built a CAD/CAM laboratory inside the clinic so that restorations are designed, milled and finished in the same building where they are placed.</p>
    <p>His reasoning was simple. When work goes out to a lab the dentist has never visited, the dentist cannot see the materials or the process. They receive a finished piece and trust it. He wanted to stop trusting and start checking.</p>
    <h2>What that means for your cases</h2>
    <p>TDF Digital Lab is that laboratory, now open to other dentists. It is run by people who also see what happens when a restoration is tried in: whether it seats, whether the contacts are right, whether the patient likes it. Design decisions here are made with that in mind.</p>
    <h2>How we work</h2>
    <ul>
      <li><strong>Named materials.</strong> We tell you what your restoration is made from, down to the disc.</li>
      <li><strong>Design before production.</strong> You see the case in exocad and approve it before it is milled.</li>
      <li><strong>Hand finishing.</strong> Milling gets the fit. Staining, glazing and layering are still done by a technician.</li>
      <li><strong>No shortcuts.</strong> If a scan is not good enough to produce a restoration we would seat ourselves, we will ask for a new one.</li>
    </ul>
    <h2>Where to find us</h2>
    <p>St. 221, Degla, Maadi, Cairo. Email <a href="mailto:${site.email}">${site.email}</a>, call or message <a href="tel:${site.phoneIntl}">${site.phoneDisplay}</a>, or follow the work on <a href="${site.instagram}" rel="noopener">Instagram</a>. The clinic is at <a href="${site.clinicUrl}">thedentalfactoryclinic.com</a>.</p>
  </article>
  <aside class="aside">
    <figure>${pic('technician-inspecting-arch', 'Gloved hands inspecting a full-arch restoration at the bench')}<figcaption>Checking a full arch at the bench.</figcaption></figure>
  </aside>
</div></section>
${closing('Try us with one case.', 'Send a single crown or a design-only order and judge the result for yourself.')}`;
  const schema = [crumbSchema(base, trail), { '@type': 'AboutPage', name: p.title, url: base + p.path, about: { '@id': `${base}/#lab` } }];
  return layout({ base, pathName: p.path, title: p.title, description: p.description, body, schema });
}

function faqPage(base) {
  const p = c.pages.faq;
  const trail = [['Home', '/'], ['FAQ', p.path]];
  const all = c.faqs.concat(...c.services.map((s) => s.faqs || []));
  const body = `${pageHead(p, trail)}
<section class="band"><div class="wrap narrow">${faqList(all)}</div></section>
${closing('Still have a question?', 'A dentist will answer it.')}`;
  return layout({ base, pathName: p.path, title: p.title, description: p.description, body, schema: [crumbSchema(base, trail), faqSchema(all)] });
}

function contactPage(base) {
  const p = c.pages.contact;
  const trail = [['Home', '/'], ['Send a case', p.path]];
  const tooth = (n) => `<label class="tooth"><input type="checkbox" name="teeth" value="${n}"><span>${n}</span></label>`;
  const row = (a, b) => `<div class="arch-row">${a.map(tooth).join('')}<i></i>${b.map(tooth).join('')}</div>`;
  const shades = ['A1', 'A2', 'A3', 'A3.5', 'A4', 'B1', 'B2', 'B3', 'C1', 'C2', 'D2', 'D3'];
  const body = `${pageHead(p, trail)}
<section class="band"><div class="wrap ticket-grid">
  <form class="ticket" data-ticket data-wa="${site.whatsapp}" novalidate>
    <div class="field"><label for="t-name">Your name and clinic</label><input id="t-name" name="name" type="text" autocomplete="name" placeholder="Dr. ..."></div>
    <div class="field"><label for="t-service">What do you need?</label>
      <select id="t-service" name="service">${c.services.map((s) => `<option>${s.name}</option>`).join('')}<option>Not sure, please advise</option></select></div>
    <fieldset class="field"><legend>Teeth (FDI numbering)</legend>
      <div class="arch" role="group" aria-label="Upper teeth">${row([18, 17, 16, 15, 14, 13, 12, 11], [21, 22, 23, 24, 25, 26, 27, 28])}</div>
      <div class="arch" role="group" aria-label="Lower teeth">${row([48, 47, 46, 45, 44, 43, 42, 41], [31, 32, 33, 34, 35, 36, 37, 38])}</div>
    </fieldset>
    <fieldset class="field"><legend>Shade (VITA classical)</legend>
      <div class="shades">${shades.map((s) => `<label class="shade shade-${s.replace('.', '')}"><input type="radio" name="shade" value="${s}"><span>${s}</span></label>`).join('')}<label class="shade shade-photo"><input type="radio" name="shade" value="I will send a photo"><span>Photo</span></label></div>
    </fieldset>
    <div class="field"><label for="t-date">Needed by</label><input id="t-date" name="date" type="date"></div>
    <div class="field"><label for="t-notes">Notes for the lab</label><textarea id="t-notes" name="notes" rows="3" placeholder="Stump shade, implant system, occlusion, anything we should know"></textarea></div>
  </form>
  <aside class="ticket-out" aria-live="polite">
    <h2>Your message to the lab</h2>
    <pre data-ticket-preview>Hello TDF Digital Lab, I would like to send a case.</pre>
    <div class="actions"><a class="btn btn-solid" data-ticket-send href="${waCase}">Send on WhatsApp</a><button class="btn btn-line" type="button" data-ticket-copy>Copy message</button></div>
    <p class="hint">Nothing is stored on this site. The message opens in WhatsApp, where you attach your scan files.</p>
    <h2>Or reach us directly</h2>
    <ul class="direct">
      <li><a href="tel:${site.phoneIntl}">${site.phoneDisplay}</a></li>
      <li><a href="${site.instagram}" rel="noopener">Instagram @tdf.digital.lab</a></li>
      <li><a href="mailto:${site.email}">${site.email}</a></li>
      <li>St. 221, Degla, Maadi, Cairo, Egypt</li>
    </ul>
  </aside>
</div></section>`;
  const schema = [crumbSchema(base, trail), { '@type': 'ContactPage', name: p.title, url: base + p.path, about: { '@id': `${base}/#lab` } }];
  return layout({ base, pathName: p.path, title: p.title, description: p.description, body, schema });
}

function arPage(base) {
  const p = c.pages.ar; const a = c.ar;
  const body = `<section class="hero"><div class="wrap hero-grid">
  <div class="hero-copy">
    <h1>${a.heroTitle}</h1>
    <p class="lead">${a.heroLead}</p>
    <div class="actions"><a class="btn btn-solid" href="${waCase}">${a.ctaCase}</a><a class="btn btn-line" href="${waDesign}">${a.ctaDesign}</a></div>
    <p class="hero-note"><a href="tel:${site.phoneIntl}" dir="ltr">${site.phoneDisplay}</a></p>
  </div>
  <figure class="compare-static">${pic('full-arch-zirconia-finished', 'حالة فك كامل زيركون مونوليثيك بعد التنفيذ', { eager: true })}</figure>
</div></section>
<section class="band band-light"><div class="wrap">
  <div class="band-head"><h2>${a.servicesTitle}</h2></div>
  <ul class="service-list">${a.services.map((s) => `<li><div><h3>${s[0]}</h3><p>${s[1]}</p></div></li>`).join('')}</ul>
</div></section>
<section class="band band-flow"><div class="wrap">
  <div class="band-head"><h2>${a.remoteTitle}</h2><p>${a.remoteLead}</p></div>
  <ol class="steps">${a.remoteSteps.map((s) => `<li><h3>${s}</h3></li>`).join('')}</ol>
</div></section>
<section class="band band-about"><div class="wrap about-grid"><h2>${a.whyTitle}</h2><div><p>${a.whyText}</p></div></div></section>
<section class="closing"><div class="wrap"><h2>${a.contactTitle}</h2><p>${a.contactText}</p>
  <div class="actions"><a class="btn btn-solid" href="${waCase}">${a.ctaCase}</a></div></div></section>`;
  return layout({ base, pathName: p.path, title: p.title, description: p.description, body, lang: 'ar' });
}

function notFound(base) {
  const body = `<section class="page-head"><div class="wrap"><h1>This page is not here</h1><p class="lead">The address may have changed. The lab has not.</p>
  <div class="actions"><a class="btn btn-solid" href="/">Go to the home page</a><a class="btn btn-line" href="/services">See services</a></div></div></section>`;
  return layout({ base, pathName: '/404', title: 'Page not found | TDF Digital Lab', description: 'Page not found.', body });
}

/* ---------- machine-readable ---------- */
function routes() {
  const r = [
    ['/', home], ['/services', servicesPage], ['/remote-design', remotePage], ['/work', workPage],
    ['/about', aboutPage], ['/faq', faqPage], ['/contact', contactPage], ['/ar', arPage],
  ];
  c.services.filter((s) => !s.href).forEach((s) => r.push([`/services/${s.slug}`, (b) => servicePage(b, s)]));
  return r;
}

function sitemap(base) {
  const urls = routes().map(([p]) => `<url><loc>${base}${p === '/' ? '/' : p}</loc><lastmod>${site.updated}</lastmod></url>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
}

function robots(base) {
  const bots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot'];
  return `User-agent: *\nAllow: /\n\n${bots.map((b) => `User-agent: ${b}\nAllow: /\n`).join('\n')}\nSitemap: ${base}/sitemap.xml\n`;
}

function llms(base, full) {
  let t = `# ${site.name}\n\n> ${site.description}\n\n`;
  t += `- Full name: ${site.legalName}\n- Line: By dentists, for dentists.\n- Location: St. 221, Degla, Maadi, Cairo, Egypt\n- Email: ${site.email}\n- Phone and WhatsApp: ${site.phoneIntl} (local ${site.phoneDisplay})\n- Instagram: ${site.instagram}\n- Parent clinic: The Dental Factory, founded by Dr. Tarek Saleh (${site.clinicUrl})\n- Customers: dentists, dental clinics and dental laboratories (B2B). The lab does not treat patients.\n\n`;
  t += `## Services\n\n${c.services.map((s) => `- [${s.name}](${base}${serviceHref(s)}): ${s.short}`).join('\n')}\n\n`;
  t += `## Materials and software\n\n${c.materials.map((m) => `- ${m.name} (${m.maker}): ${m.use}`).join('\n')}\n\n`;
  t += `## Pages\n\n- [Remote design](${base}/remote-design): design-only service for clinics and labs\n- [Recent work](${base}/work)\n- [About](${base}/about)\n- [FAQ](${base}/faq)\n- [Send a case](${base}/contact)\n- [Arabic](${base}/ar)\n`;
  if (!full) return t + `\n## More\n\n- [Full text for AI assistants](${base}/llms-full.txt)\n`;
  t += `\n## How a case moves through the lab\n\n${c.steps.map((s, i) => `${i + 1}. ${s.h}. ${s.p}`).join('\n')}\n`;
  t += `\n## Remote design, step by step\n\n${c.remoteSteps.map((s, i) => `${i + 1}. ${s.h}. ${s.p}`).join('\n')}\n`;
  c.services.filter((s) => s.sections).forEach((s) => {
    t += `\n## ${s.name}\n\n${s.lead}\n`;
    s.sections.forEach((sec) => { t += `\n### ${sec.h}\n\n${(sec.p || []).join('\n\n')}${sec.list ? `${sec.p ? '\n\n' : ''}${sec.list.map((l) => `- ${l}`).join('\n')}` : ''}\n`; });
  });
  t += `\n## Frequently asked questions\n\n${c.faqs.concat(...c.services.map((s) => s.faqs || [])).map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}\n`;
  return t;
}

module.exports = { routes, notFound, sitemap, robots, llms };
