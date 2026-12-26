'use strict';
/*
 * Online design orders: upload form, a private tracking page per order, and a lab admin area.
 * Orders live on disk outside the app folder (deploys replace the app folder), one folder per order.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const multer = require('multer');
const nodemailer = require('nodemailer');
const { kit } = require('./render');

const MB = 1024 * 1024;
const MAX_FILE = 150 * MB;
const MAX_FILES = 12;
const ALLOWED = ['.stl', '.ply', '.obj', '.dcm', '.3mf', '.zip', '.7z', '.rar', '.pdf', '.jpg', '.jpeg', '.png', '.webp', '.heic', '.xml', '.txt', '.html', '.dentalproject', '.constructioninfo', '.mp4', '.mov'];
const STATUSES = ['received', 'designing', 'preview', 'changes', 'approved', 'delivered', 'closed'];
const ID_RE = /^TDF-\d{6}-[A-Z0-9]{5}$/;

function pickDataDir() {
  const tries = [process.env.DATA_DIR, path.join(os.homedir(), 'tdf-lab-data'), path.join(__dirname, '..', 'data')].filter(Boolean);
  for (const dir of tries) {
    try { fs.mkdirSync(path.join(dir, 'orders'), { recursive: true }); fs.mkdirSync(path.join(dir, 'tmp'), { recursive: true }); fs.accessSync(dir, fs.constants.W_OK); return dir; } catch (e) { /* next */ }
  }
  return null;
}
const DATA = pickDataDir();

const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
const safeName = (n) => clean(path.basename(String(n || 'file')), 120).replace(/[^\w.\- ()\u0600-\u06FF]/g, '_') || 'file';
const now = () => new Date().toISOString();
const fmtSize = (n) => (n >= MB ? `${(n / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const fmtDate = (iso) => iso.slice(0, 16).replace('T', ' ');
const same = (a, b) => { const x = Buffer.from(String(a)); const y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

/* ---------- storage ---------- */
const orderDir = (id) => path.join(DATA, 'orders', id);
function readOrder(id) {
  if (!DATA || !ID_RE.test(id)) return null;
  try { return JSON.parse(fs.readFileSync(path.join(orderDir(id), 'order.json'), 'utf8')); } catch (e) { return null; }
}
function writeOrder(o) {
  const file = path.join(orderDir(o.id), 'order.json');
  o.updated = now();
  fs.writeFileSync(`${file}.tmp`, JSON.stringify(o, null, 1));
  fs.renameSync(`${file}.tmp`, file);
}
function listOrders() {
  if (!DATA) return [];
  return fs.readdirSync(path.join(DATA, 'orders')).filter((d) => ID_RE.test(d)).map(readOrder).filter(Boolean)
    .sort((a, b) => (a.created < b.created ? 1 : -1));
}
function newId() {
  const d = new Date();
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (;;) {
    const id = `TDF-${ymd}-${Array.from(crypto.randomBytes(5), (b) => abc[b % abc.length]).join('')}`;
    if (!fs.existsSync(orderDir(id))) return id;
  }
}
function adopt(o, uploads, by) {
  const dir = path.join(orderDir(o.id), 'files');
  fs.mkdirSync(dir, { recursive: true });
  (uploads || []).forEach((f) => {
    fs.renameSync(f.path, path.join(dir, f.filename));
    o.files.push({ id: crypto.randomBytes(6).toString('hex'), name: safeName(f.originalname), stored: f.filename, size: f.size, by, at: now() });
  });
}
const discard = (uploads) => (uploads || []).forEach((f) => fs.unlink(f.path, () => {}));

/* ---------- email to the lab ---------- */
const mailTo = () => process.env.MAIL_TO || 'dentfactory.lab@gmail.com';
const mailReady = () => !!(process.env.SMTP_USER && process.env.SMTP_PASS);
let transport = null;
function notify(base, o, what, extra) {
  if (!mailReady()) return;
  if (!transport) {
    const port = Number(process.env.SMTP_PORT) || 465;
    transport = nodemailer.createTransport({ host: process.env.SMTP_HOST || 'smtp.gmail.com', port, secure: port === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS.replace(/\s+/g, '') } });
  }
  const one = (v) => String(v || '').replace(/[\r\n]+/g, ' ');
  const rows = [['Name', o.contact.name], ['Clinic or lab', o.contact.clinic], ['Location', o.contact.country], ['WhatsApp', o.contact.phone], ['Email', o.contact.email], ['Request', o.info.kind], ['Restoration', o.info.resto], ['Teeth (FDI)', o.info.teeth], ['Material', o.info.material], ['Shade', o.info.shade], ['Needed by', o.info.date], ['Instructions', o.info.notes]].filter((r) => r[1]);
  const files = o.files.filter((f) => f.by === 'client');
  const text = [
    `${what} ${o.id}`, '',
    extra ? `${extra}\n` : '',
    rows.map((r) => `${r[0]}: ${r[1]}`).join('\n'), '',
    files.length ? `Files (${files.length}):\n${files.map((f) => `- ${f.name} (${fmtSize(f.size)})`).join('\n')}` : 'No files attached.', '',
    `Open the request, download files and reply:\n${base}/admin/order/${o.id}`,
  ].join('\n');
  const mail = { from: `"TDF Digital Lab website" <${process.env.SMTP_USER}>`, to: mailTo(), subject: one(`${what} ${o.id} - ${o.contact.name}`).slice(0, 180), text };
  if (/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(o.contact.email)) mail.replyTo = o.contact.email;
  transport.sendMail(mail).catch((e) => console.error('mail failed', e.message));
}

/* ---------- small guards ---------- */
const hits = new Map();
function limited(key, max, windowMs) {
  const t = Date.now();
  const list = (hits.get(key) || []).filter((x) => t - x < windowMs);
  if (list.length >= max) { hits.set(key, list); return true; }
  list.push(t); hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return false;
}
function sameOrigin(req, res, next) {
  const origin = req.get('origin');
  if (origin) {
    let host = '';
    try { host = new URL(origin).host; } catch (e) { /* bad header */ }
    if (host !== req.get('host')) return res.status(403).type('text/plain').send('Forbidden');
  }
  next();
}
function privatePage(req, res, next) {
  res.set({ 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'same-origin' });
  next();
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(DATA, 'tmp')),
    filename: (req, file, cb) => cb(null, crypto.randomBytes(12).toString('hex') + path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '')),
  }),
  limits: { fileSize: MAX_FILE, files: MAX_FILES, fields: 80, fieldSize: 20000 },
  fileFilter: (req, file, cb) => (ALLOWED.includes(path.extname(file.originalname).toLowerCase()) ? cb(null, true) : cb(new Error('type'))),
});
const takeFiles = (req, res) => new Promise((resolve) => {
  if (!DATA) return resolve('generic');
  upload.array('files', MAX_FILES)(req, res, (err) => {
    if (!err) return resolve(null);
    discard(req.files);
    resolve(err.message === 'type' ? 'type' : err.code === 'LIMIT_FILE_SIZE' ? 'size' : 'generic');
  });
});

/* ---------- admin session ---------- */
const adminPass = () => process.env.ADMIN_PASSWORD || '';
const sign = (v) => crypto.createHmac('sha256', crypto.createHash('sha256').update(`tdf-admin:${adminPass()}`).digest()).update(v).digest('hex');
function isAdmin(req) {
  if (!adminPass()) return false;
  const m = /(?:^|;\s*)tdf_admin=(\d+)\.([a-f0-9]{64})/.exec(req.headers.cookie || '');
  return !!m && Number(m[1]) > Date.now() && same(sign(m[1]), m[2]);
}

module.exports = function mount(app, baseOf) {
  const form = express.urlencoded({ extended: false, limit: '40kb' });

  /* ---------- order form ---------- */
  const fileInput = (o, id, need = true) => `<div class="field"><label for="${id}">${o.files}</label>
      <input id="${id}" name="files" type="file" multiple${need ? ' required' : ''} accept="${ALLOWED.join(',')}" data-files>
      <p class="hint">${o.filesHelp}</p><ul class="file-list" data-file-list></ul></div>`;

  function orderPage(lang, base, error, v = {}) {
    const k = kit(lang); const { t, c, L, esc } = k; const o = t.orderP; const p = c.pages.order;
    const trail = k.trailOf(o.crumb, p.path);
    const val = (n) => esc(v[n] || '');
    const body = `${k.pageHead(p, trail)}
<section class="band"><div class="wrap ticket-grid">
  <form class="ticket order" method="post" action="${L('/order')}" enctype="multipart/form-data" data-order data-sending="${esc(o.sending)}" data-error="${esc(o.errors.generic)}">
    ${error ? `<p class="notice notice-bad" role="alert">${esc(o.errors[error] || o.errors.generic)}</p>` : ''}
    <p class="notice notice-bad" role="alert" hidden data-order-error></p>
    <h2>${o.you}</h2>
    <div class="field-row">
      <div class="field"><label for="o-name">${o.name}</label><input id="o-name" name="name" type="text" autocomplete="name" required maxlength="120" value="${val('name')}"></div>
      <div class="field"><label for="o-clinic">${o.clinic}</label><input id="o-clinic" name="clinic" type="text" autocomplete="organization" maxlength="120" value="${val('clinic')}"></div>
    </div>
    <div class="field-row">
      <div class="field"><label for="o-phone">${o.phone}</label><input id="o-phone" name="phone" type="tel" autocomplete="tel" required maxlength="30" dir="ltr" placeholder="+20 ..." value="${val('phone')}"></div>
      <div class="field"><label for="o-email">${o.email}</label><input id="o-email" name="email" type="email" autocomplete="email" maxlength="120" dir="ltr" value="${val('email')}"></div>
    </div>
    <div class="field"><label for="o-country">${o.country}</label><input id="o-country" name="country" type="text" autocomplete="address-level2" maxlength="120" value="${val('country')}"></div>
    <p class="hp" aria-hidden="true"><label>Website <input name="website" type="text" tabindex="-1" autocomplete="off"></label></p>

    <h2>${o.caseH}</h2>
    <fieldset class="field"><legend>${o.kind}</legend>
      <div class="choices">${o.kinds.map((x, i) => `<label class="choice"><input type="radio" name="kind" value="${i}"${i === 0 ? ' checked' : ''}><span>${x}</span></label>`).join('')}</div>
    </fieldset>
    <div class="field"><label for="o-resto">${o.resto}</label>
      <select id="o-resto" name="resto">${c.services.filter((s) => !s.href).map((s) => `<option>${s.name}</option>`).join('')}<option>${o.unsure}</option></select></div>
    ${k.toothChart(o)}
    <div class="field"><label for="o-material">${o.material}</label><input id="o-material" name="material" type="text" maxlength="200" placeholder="${esc(o.materialPh)}" value="${val('material')}"></div>
    <div class="field-row">
      <div class="field"><label for="o-shade">${o.shade}</label><input id="o-shade" name="shade" type="text" maxlength="80" placeholder="${esc(o.shadePh)}" value="${val('shade')}"></div>
      <div class="field"><label for="o-date">${o.date}</label><input id="o-date" name="date" type="date" value="${val('date')}"></div>
    </div>
    <div class="field"><label for="o-notes">${o.notes}</label><textarea id="o-notes" name="notes" rows="4" maxlength="4000" placeholder="${esc(o.notesPh)}">${val('notes')}</textarea></div>

    <h2>${o.filesH}</h2>
    ${fileInput(o, 'o-files', false)}
    <label class="check"><input type="checkbox" name="consent" value="1" required><span>${o.consent}</span></label>
    <div class="actions"><button class="btn btn-solid" type="submit" data-order-submit>${o.submit}</button></div>
    <div class="progress" hidden data-progress><span></span></div>
  </form>
  <aside class="ticket-out">
    <h2>${o.sideH}</h2>
    <ol class="next">${o.side.map((x) => `<li>${x}</li>`).join('')}</ol>
    <p class="hint">${o.privacy}</p>
    <h2>${t.contactP.directH}</h2>
    <ul class="direct">
      <li><a href="${k.waCase}">WhatsApp</a> <a href="tel:${k.site.phoneIntl}" dir="ltr">${k.site.phoneDisplay}</a></li>
      <li><a href="mailto:${k.site.email}" dir="ltr">${k.site.email}</a></li>
    </ul>
  </aside>
</div></section>`;
    return k.layout({ base, pathName: L(p.path), title: p.title, description: p.description, body, schema: [k.crumbSchema(base, trail)] });
  }

  async function createOrder(lang, req, res) {
    const k = kit(lang); const o = k.t.orderP;
    const wantsJson = req.get('x-requested-with') === 'fetch';
    const fail = (code, status) => {
      discard(req.files);
      return wantsJson ? res.status(status || 400).json({ ok: false, error: o.errors[code] || o.errors.generic }) : res.status(status || 400).type('html').send(orderPage(lang, baseOf(req), code, req.body || {}));
    };
    if (limited(`order:${req.ip}`, 6, 3600e3)) return fail('rate', 429);
    const err = await takeFiles(req, res);
    if (err) return fail(err, err === 'size' ? 413 : 400);
    const b = req.body || {};
    if (b.website) { discard(req.files); return wantsJson ? res.json({ ok: true, url: k.L('/') }) : res.redirect(303, k.L('/')); }
    const name = clean(b.name, 120); const phone = clean(b.phone, 30);
    if (!name || !phone || !b.consent) return fail('required');
    const teeth = [].concat(b.teeth || []).map((x) => clean(x, 2)).filter((x) => /^[1-4][1-8]$/.test(x)).slice(0, 32);
    const order = {
      id: newId(), token: crypto.randomBytes(20).toString('hex'), lang, created: now(), status: 'received',
      contact: { name, clinic: clean(b.clinic, 120), phone, email: clean(b.email, 120), country: clean(b.country, 120) },
      info: { kind: o.kinds[['0', '1', '2'].includes(b.kind) ? Number(b.kind) : 0], resto: clean(b.resto, 120), teeth: teeth.join(', '), material: clean(b.material, 200), shade: clean(b.shade, 80), date: /^\d{4}-\d{2}-\d{2}$/.test(b.date || '') ? b.date : '', notes: clean(b.notes, 4000) },
      files: [], messages: [],
    };
    try {
      fs.mkdirSync(orderDir(order.id), { recursive: true });
      adopt(order, req.files, 'client');
      writeOrder(order);
    } catch (e) { console.error('order save failed', e.message); return fail('generic', 500); }
    notify(baseOf(req), order, 'New request');
    const url = `${k.L('/track')}/${order.id}/${order.token}?new=1`;
    return wantsJson ? res.json({ ok: true, url }) : res.redirect(303, url);
  }

  /* ---------- tracking page ---------- */
  const fileRows = (list, hrefBase, label, esc) => (list.length
    ? `<ul class="files">${list.map((f) => `<li><span dir="auto">${esc(f.name)}</span><small dir="ltr">${fmtSize(f.size)} · ${fmtDate(f.at)}</small><a class="btn btn-line btn-small" href="${hrefBase}/file/${f.id}">${label}</a></li>`).join('')}</ul>`
    : '');
  const thread = (o, t, esc) => (o.messages.length
    ? `<ul class="thread">${o.messages.map((m) => `<li class="from-${m.by}"><strong>${m.by === 'lab' ? t.lab : t.you}</strong> <small dir="ltr">${fmtDate(m.at)}</small><p dir="auto">${esc(m.text).replace(/\n/g, '<br>')}</p></li>`).join('')}</ul>`
    : `<p class="hint">${t.noMsg}</p>`);

  function trackPage(lang, base, o, isNew, self) {
    const k = kit(lang); const { t, esc } = k; const x = t.trackP;
    const flow = ['received', 'designing', 'preview', 'approved', 'delivered'];
    const at = o.status === 'changes' ? 2 : o.status === 'closed' ? 4 : flow.indexOf(o.status);
    const rows = [['name', o.contact.name], ['clinic', o.contact.clinic], ['country', o.contact.country], ['phone', o.contact.phone], ['email', o.contact.email], ['kind', o.info.kind], ['resto', o.info.resto], ['teeth', o.info.teeth], ['material', o.info.material], ['shade', o.info.shade], ['date', o.info.date], ['notes', o.info.notes], ['created', fmtDate(o.created)]].filter((r) => r[1]);
    const mine = o.files.filter((f) => f.by === 'client'); const labs = o.files.filter((f) => f.by === 'lab');
    const open = o.status !== 'closed';
    const body = `<section class="page-head"><div class="wrap">
  <h1>${x.title} <span dir="ltr">${o.id}</span></h1>
  <p class="lead">${x.status}: <strong>${x.statuses[o.status]}</strong>. ${x.statusHelp[o.status]}</p>
  <ol class="status-steps">${flow.map((s, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}">${x.statuses[s]}</li>`).join('')}</ol>
</div></section>
<section class="band"><div class="wrap ticket-grid">
  <div class="ticket">
    ${isNew ? `<div class="notice notice-good"><h2>${x.savedH}</h2><p>${x.saved}</p>
      <div class="actions"><button class="btn btn-solid" type="button" data-copy="${esc(base + self)}" data-copied="${esc(x.copied)}">${x.copy}</button><a class="btn btn-line" href="${k.wa(x.tellMsg(o.id))}" rel="noopener">${x.tell}</a></div></div>` : ''}
    <div><h2>${x.labFiles}</h2>${fileRows(labs, self, x.download, esc) || `<p class="hint">${x.none}</p>`}</div>
    <div><h2>${x.thread}</h2>${thread(o, x, esc)}</div>
    ${open ? `<form class="stack" method="post" action="${self}/message">
      <div class="field"><label for="m-text">${x.msgLabel}</label><textarea id="m-text" name="text" rows="3" maxlength="3000"></textarea></div>
      <div class="actions"><button class="btn btn-line" type="submit" name="action" value="message">${x.sendMsg}</button>${o.status === 'preview' ? `<button class="btn btn-solid" type="submit" name="action" value="approve">${x.approve}</button><button class="btn btn-line" type="submit" name="action" value="changes">${x.changes}</button>` : ''}</div>
    </form>
    <form class="stack" method="post" action="${self}/files" enctype="multipart/form-data">
      ${fileInput({ files: x.addFiles, filesHelp: t.orderP.filesHelp }, 'a-files')}
      <div class="actions"><button class="btn btn-line" type="submit">${x.upload}</button></div>
    </form>` : ''}
  </div>
  <aside class="ticket-out">
    <h2>${x.summary}</h2>
    <dl class="summary">${rows.map((r) => `<div><dt>${x.fields[r[0]]}</dt><dd dir="auto">${esc(r[1])}</dd></div>`).join('')}</dl>
    <h2>${x.yourFiles}</h2>
    ${fileRows(mine, self, x.download, esc) || `<p class="hint">${x.none}</p>`}
  </aside>
</div></section>`;
    return k.layout({ base, pathName: k.L('/track'), title: `${x.title} ${o.id} | TDF Digital Lab`, description: x.title, body, noindex: true });
  }

  function findForClient(req) {
    const o = readOrder(req.params.id);
    return o && same(o.token, req.params.token) ? o : null;
  }
  function sendFile(res, o, fid) {
    const f = o.files.find((x) => x.id === fid);
    const file = f && path.join(orderDir(o.id), 'files', path.basename(f.stored));
    if (!f || !fs.existsSync(file)) return res.status(404).type('text/plain').send('Not found');
    res.set('X-Content-Type-Options', 'nosniff');
    return res.download(file, f.name);
  }
  const missing = (lang, req, res) => {
    const k = kit(lang); const x = k.t.trackP;
    const body = `<section class="page-head"><div class="wrap"><h1>${x.notFoundH}</h1><p class="lead">${x.notFound}</p><div class="actions"><a class="btn btn-solid" href="${k.waCase}">WhatsApp</a></div></div></section>`;
    res.status(404).type('html').send(k.layout({ base: baseOf(req), pathName: k.L('/track'), title: x.notFoundH, description: x.notFoundH, body, noindex: true }));
  };

  ['en', 'ar'].forEach((lang) => {
    const k = kit(lang); const pre = k.L('/track');
    app.get(k.L('/order'), (req, res) => res.set('Cache-Control', 'no-store').type('html').send(orderPage(lang, baseOf(req))));
    app.post(k.L('/order'), sameOrigin, (req, res) => createOrder(lang, req, res));

    app.get(`${pre}/:id/:token`, privatePage, (req, res) => {
      const o = findForClient(req);
      if (!o) return missing(lang, req, res);
      res.type('html').send(trackPage(lang, baseOf(req), o, req.query.new === '1', `${pre}/${o.id}/${o.token}`));
    });
    app.get(`${pre}/:id/:token/file/:fid`, privatePage, (req, res) => {
      const o = findForClient(req);
      return o ? sendFile(res, o, req.params.fid) : missing(lang, req, res);
    });
    app.post(`${pre}/:id/:token/message`, privatePage, sameOrigin, form, (req, res) => {
      const o = findForClient(req);
      if (!o) return missing(lang, req, res);
      const back = `${pre}/${o.id}/${o.token}`;
      if (o.status === 'closed' || limited(`msg:${o.id}`, 30, 3600e3)) return res.redirect(303, back);
      const text = clean(req.body.text, 3000); const action = req.body.action;
      const x = k.t.trackP;
      if (o.status === 'preview' && action === 'approve') { o.status = 'approved'; o.messages.push({ by: 'client', text: text || x.approve, at: now() }); }
      else if (o.status === 'preview' && action === 'changes') { if (!text) return res.redirect(303, back); o.status = 'changes'; o.messages.push({ by: 'client', text, at: now() }); }
      else if (text) o.messages.push({ by: 'client', text, at: now() });
      else return res.redirect(303, back);
      writeOrder(o);
      notify(baseOf(req), o, o.status === 'approved' && action === 'approve' ? 'Design approved' : action === 'changes' ? 'Changes requested' : 'New message on', `Message from the dentist:\n${o.messages[o.messages.length - 1].text}`);
      res.redirect(303, back);
    });
    app.post(`${pre}/:id/:token/files`, privatePage, sameOrigin, async (req, res) => {
      const o = findForClient(req);
      if (!o) return missing(lang, req, res);
      const back = `${pre}/${o.id}/${o.token}`;
      if (o.status === 'closed' || o.files.length > 60 || limited(`up:${o.id}`, 10, 3600e3)) return res.redirect(303, back);
      const err = await takeFiles(req, res);
      if (!err && (req.files || []).length) { adopt(o, req.files, 'client'); writeOrder(o); notify(baseOf(req), o, 'More files added to', `${req.files.length} new file(s).`); }
      res.redirect(303, back);
    });
  });

  /* ---------- lab admin ---------- */
  const A = kit('en'); const esc = A.esc; const S = A.t.trackP;
  const adminShell = (req, title, inner) => A.layout({ base: baseOf(req), pathName: '/admin', title: `${title} | TDF admin`, description: 'Lab admin', noindex: true,
    body: `<section class="page-head page-head-slim"><div class="wrap"><h1>${esc(title)}</h1></div></section><section class="band"><div class="wrap admin">${inner}</div></section>` });
  const needAdmin = (req, res, next) => (isAdmin(req) ? next() : res.redirect(303, '/admin'));

  app.get('/admin', privatePage, (req, res) => {
    if (!adminPass()) return res.type('html').send(adminShell(req, 'Lab admin', '<p class="notice notice-bad">Admin is switched off. Set the ADMIN_PASSWORD environment variable for this website in Hostinger, then redeploy.</p>'));
    if (!isAdmin(req)) {
      return res.type('html').send(adminShell(req, 'Lab admin', `<form class="stack login" method="post" action="/admin/login">
        ${req.query.e ? '<p class="notice notice-bad" role="alert">Wrong password, or too many tries. Wait a few minutes and try again.</p>' : ''}
        <div class="field"><label for="a-pass">Password</label><input id="a-pass" name="password" type="password" autocomplete="current-password" required></div>
        <div class="actions"><button class="btn btn-solid" type="submit">Sign in</button></div></form>`));
    }
    const list = listOrders();
    const rows = list.map((o) => `<tr><td><a href="/admin/order/${o.id}">${o.id}</a></td><td>${fmtDate(o.created)}</td><td>${esc(o.contact.name)}${o.contact.clinic ? `<br><small>${esc(o.contact.clinic)}</small>` : ''}</td><td>${esc(o.info.resto)}<br><small>${esc(o.info.kind)}</small></td><td>${o.files.length}</td><td><span class="pill pill-${o.status}">${S.statuses[o.status]}</span></td></tr>`).join('');
    res.type('html').send(adminShell(req, 'Design orders', `${DATA ? '' : '<p class="notice notice-bad">No writable storage folder. Orders cannot be saved.</p>'}
      <div class="admin-bar"><p>${list.length} order${list.length === 1 ? '' : 's'}. New orders need the price and turnaround confirmed with the dentist. ${mailReady() ? `Each request is also emailed to ${esc(mailTo())}.` : 'Email alerts are off: add SMTP_PASS in Hostinger.'}</p><form method="post" action="/admin/logout"><button class="btn btn-line btn-small" type="submit">Sign out</button></form></div>
      ${list.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Order</th><th>Sent (UTC)</th><th>From</th><th>Case</th><th>Files</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p class="hint">No orders yet.</p>'}`));
  });

  app.post('/admin/login', privatePage, sameOrigin, form, (req, res) => {
    if (!adminPass() || limited(`login:${req.ip}`, 8, 900e3) || !same(crypto.createHash('sha256').update(String(req.body.password || '')).digest('hex'), crypto.createHash('sha256').update(adminPass()).digest('hex'))) return res.redirect(303, '/admin?e=1');
    const exp = String(Date.now() + 12 * 3600e3);
    res.set('Set-Cookie', `tdf_admin=${exp}.${sign(exp)}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=43200${req.secure ? '; Secure' : ''}`);
    res.redirect(303, '/admin');
  });
  app.post('/admin/logout', privatePage, sameOrigin, (req, res) => {
    res.set('Set-Cookie', 'tdf_admin=; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=0');
    res.redirect(303, '/admin');
  });

  app.get('/admin/order/:id', privatePage, needAdmin, (req, res) => {
    const o = readOrder(req.params.id);
    if (!o) return res.status(404).type('html').send(adminShell(req, 'Order not found', '<p><a href="/admin">Back to orders</a></p>'));
    const self = `/admin/order/${o.id}`;
    const link = `${baseOf(req)}${o.lang === 'ar' ? '/ar' : ''}/track/${o.id}/${o.token}`;
    const rows = [['Name', o.contact.name], ['Clinic or lab', o.contact.clinic], ['Location', o.contact.country], ['WhatsApp', o.contact.phone], ['Email', o.contact.email], ['Order type', o.info.kind], ['Restoration', o.info.resto], ['Teeth', o.info.teeth], ['Material', o.info.material], ['Shade', o.info.shade], ['Needed by', o.info.date], ['Instructions', o.info.notes], ['Language', o.lang === 'ar' ? 'Arabic' : 'English'], ['Sent (UTC)', fmtDate(o.created)]].filter((r) => r[1]);
    const waDigits = o.contact.phone.replace(/[^\d]/g, '').replace(/^00/, '').replace(/^0(?=1\d{9}$)/, '20');
    res.type('html').send(adminShell(req, `Order ${o.id}`, `<p><a href="/admin">Back to orders</a></p>
    <div class="ticket-grid">
      <div class="ticket">
        <div><h2>Files from the dentist</h2>${fileRows(o.files.filter((f) => f.by === 'client'), self, 'Download', esc) || '<p class="hint">None.</p>'}</div>
        <div><h2>Files you sent</h2>${fileRows(o.files.filter((f) => f.by === 'lab'), self, 'Download', esc) || '<p class="hint">None yet.</p>'}</div>
        <form class="stack" method="post" action="${self}/files" enctype="multipart/form-data">
          <h2>Send files to the dentist</h2>
          <div class="field"><label for="l-files">Preview images or design files</label><input id="l-files" name="files" type="file" multiple required data-files><ul class="file-list" data-file-list></ul></div>
          <div class="field"><label for="l-set">Then set the status to</label><select id="l-set" name="status"><option value="preview">Preview ready (dentist can approve or ask for changes)</option><option value="delivered">Files delivered (final files)</option><option value="">Leave the status as it is</option></select></div>
          <div class="actions"><button class="btn btn-solid" type="submit">Upload and send</button></div>
        </form>
        <div><h2>Messages</h2>${thread(o, { lab: 'Lab', you: 'Dentist', noMsg: 'No messages yet.' }, esc)}</div>
        <form class="stack" method="post" action="${self}/message">
          <div class="field"><label for="l-text">Message to the dentist</label><textarea id="l-text" name="text" rows="3" maxlength="3000" placeholder="Price, turnaround, questions about the scan"></textarea></div>
          <div class="field"><label for="l-status">Status</label><select id="l-status" name="status">${STATUSES.map((s) => `<option value="${s}"${s === o.status ? ' selected' : ''}>${S.statuses[s]}</option>`).join('')}</select></div>
          <div class="actions"><button class="btn btn-solid" type="submit">Save</button></div>
        </form>
      </div>
      <aside class="ticket-out">
        <h2>Order</h2>
        <dl class="summary">${rows.map((r) => `<div><dt>${r[0]}</dt><dd dir="auto">${esc(r[1])}</dd></div>`).join('')}</dl>
        <h2>Dentist's private link</h2>
        <p class="hint">They got this after ordering. Send it again if they lost it.</p>
        <div class="actions"><button class="btn btn-line btn-small" type="button" data-copy="${esc(link)}" data-copied="Copied">Copy link</button>${waDigits.length >= 10 ? `<a class="btn btn-line btn-small" rel="noopener" href="https://wa.me/${waDigits}?text=${encodeURIComponent(`TDF Digital Lab: your design order ${o.id}\n${link}`)}">WhatsApp them</a>` : ''}</div>
        <form class="stack danger" method="post" action="${self}/delete">
          <h2>Delete this order</h2>
          <label class="check"><input type="checkbox" name="sure" value="1" required><span>Delete the order and all its files for good.</span></label>
          <div class="actions"><button class="btn btn-line btn-small" type="submit">Delete</button></div>
        </form>
      </aside>
    </div>`));
  });
  app.post('/admin/order/:id/delete', privatePage, sameOrigin, needAdmin, form, (req, res) => {
    const o = readOrder(req.params.id);
    if (o && req.body.sure === '1') fs.rmSync(orderDir(o.id), { recursive: true, force: true });
    res.redirect(303, o && req.body.sure !== '1' ? `/admin/order/${o.id}` : '/admin');
  });
  app.get('/admin/order/:id/file/:fid', privatePage, needAdmin, (req, res) => {
    const o = readOrder(req.params.id);
    return o ? sendFile(res, o, req.params.fid) : res.status(404).type('text/plain').send('Not found');
  });
  app.post('/admin/order/:id/message', privatePage, sameOrigin, needAdmin, form, (req, res) => {
    const o = readOrder(req.params.id);
    if (!o) return res.redirect(303, '/admin');
    const text = clean(req.body.text, 3000);
    if (text) o.messages.push({ by: 'lab', text, at: now() });
    if (STATUSES.includes(req.body.status)) o.status = req.body.status;
    writeOrder(o);
    res.redirect(303, `/admin/order/${o.id}`);
  });
  app.post('/admin/order/:id/files', privatePage, sameOrigin, needAdmin, (req, res) => {
    const o = readOrder(req.params.id);
    if (!o || !DATA) return res.redirect(303, '/admin');
    multer({ dest: path.join(DATA, 'tmp'), limits: { fileSize: 500 * MB, files: 20 } }).array('files', 20)(req, res, (err) => {
      if (err) { discard(req.files); return res.redirect(303, `/admin/order/${o.id}`); }
      (req.files || []).forEach((f) => { const ext = path.extname(f.originalname).toLowerCase().replace(/[^.a-z0-9]/g, ''); fs.renameSync(f.path, f.path + ext); f.path += ext; f.filename += ext; });
      adopt(o, req.files, 'lab');
      if (['preview', 'delivered'].includes(req.body.status)) o.status = req.body.status;
      writeOrder(o);
      res.redirect(303, `/admin/order/${o.id}`);
    });
  });

  app.get('/healthz', (req, res) => res.type('text/plain').send(`ok storage=${DATA ? 'yes' : 'no'} admin=${adminPass() ? 'on' : 'off'} mail=${mailReady() ? 'on' : 'off'}`));
};
