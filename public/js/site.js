(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header state and scroll reveals
  var root = document.documentElement;
  var onScroll = function () { root.classList.toggle('scrolled', window.scrollY > 24); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    var groups = '.band-head, .service-list > li, .materials > div, .steps > li, .work-row > li, .work-grid > li, .about-grid > *, .remote-grid > div:not(.remote-pic), .closing .wrap > *, .prose > *, .faq > details, .ticket > *, .ticket-out, .foot > *, .aside > *';
    document.querySelectorAll(groups).forEach(function (el) {
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.classList.add('rv');
      el.style.setProperty('--i', Math.min(i, 6));
      io.observe(el);
    });
    document.querySelectorAll('.film, .remote-pic').forEach(function (el) { el.classList.add('rv-img'); io.observe(el); });
  }

  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
  }

  // Design / finished comparison
  document.querySelectorAll('[data-compare]').forEach(function (el, i) {
    var range = el.querySelector('.compare-range');
    var set = function () { el.style.setProperty('--pos', range.value + '%'); };
    range.addEventListener('input', function () { el.classList.remove('intro'); set(); });
    if (i === 0 && !reduce) {
      el.classList.add('intro');
      el.addEventListener('animationend', function () { el.classList.remove('intro'); set(); }, { once: true });
    } else { set(); }
  });

  // Ambient film: only plays while on screen, never with reduced motion
  var film = document.querySelector('[data-film]');
  if (film && !reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { film.play().catch(function () {}); } else { film.pause(); }
      });
    }, { threshold: 0.35 }).observe(film);
  } else if (film) { film.setAttribute('controls', ''); }

  // Case ticket -> WhatsApp message
  var form = document.querySelector('[data-ticket]');
  if (form) {
    var preview = document.querySelector('[data-ticket-preview]');
    var send = document.querySelector('[data-ticket-send]');
    var copy = document.querySelector('[data-ticket-copy]');
    var number = form.getAttribute('data-wa');
    var m = JSON.parse(form.getAttribute('data-msg'));
    var build = function () {
      var d = new FormData(form);
      var teeth = d.getAll('teeth');
      var lines = [m.hello, ''];
      if (d.get('name')) lines.push(m.from + ': ' + d.get('name').trim());
      lines.push(m.service + ': ' + d.get('service'));
      if (teeth.length) lines.push(m.teeth + ': ' + teeth.join(', ') + ' (' + teeth.length + ' ' + (teeth.length === 1 ? m.unit : m.units) + ')');
      if (d.get('shade')) lines.push(m.shade + ': ' + d.get('shade'));
      if (d.get('date')) lines.push(m.date + ': ' + d.get('date'));
      if (d.get('notes') && d.get('notes').trim()) lines.push(m.notes + ': ' + d.get('notes').trim());
      lines.push('', m.attach);
      var text = lines.join('\n');
      preview.textContent = text;
      send.href = 'https://wa.me/' + number + '?text=' + encodeURIComponent(text);
      return text;
    };
    form.addEventListener('input', build);
    form.addEventListener('change', build);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    copy.addEventListener('click', function () {
      var text = build();
      var done = function () { copy.textContent = m.copied; setTimeout(function () { copy.textContent = m.copy; }, 2000); };
      if (navigator.clipboard) { navigator.clipboard.writeText(text).then(done, function () {}); }
    });
    build();
  }

  // Copy buttons (order link)
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var label = b.textContent;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(b.getAttribute('data-copy')).then(function () {
          b.textContent = b.getAttribute('data-copied'); setTimeout(function () { b.textContent = label; }, 2000);
        }, function () {});
      }
    });
  });

  // Chosen files: show names and sizes
  document.querySelectorAll('[data-files]').forEach(function (input) {
    var list = input.parentNode.querySelector('[data-file-list]');
    input.addEventListener('change', function () {
      list.textContent = '';
      Array.prototype.forEach.call(input.files, function (f) {
        var li = document.createElement('li');
        var a = document.createElement('span'); a.textContent = f.name; a.dir = 'auto';
        var b = document.createElement('span'); b.textContent = (f.size / 1048576).toFixed(1) + ' MB'; b.dir = 'ltr';
        li.appendChild(a); li.appendChild(b); list.appendChild(li);
      });
    });
  });

  // Design order: upload with progress
  var order = document.querySelector('[data-order]');
  if (order && window.XMLHttpRequest && window.FormData) {
    var bar = order.querySelector('[data-progress]');
    var submit = order.querySelector('[data-order-submit]');
    var errorBox = order.querySelector('[data-order-error]');
    var label = submit.textContent;
    order.addEventListener('submit', function (e) {
      if (!order.checkValidity()) { return; }
      e.preventDefault();
      var xhr = new XMLHttpRequest();
      var fail = function (text) {
        errorBox.textContent = text || order.getAttribute('data-error');
        errorBox.hidden = false; bar.hidden = true; submit.disabled = false; submit.textContent = label;
        errorBox.scrollIntoView({ block: 'center' });
      };
      xhr.open('POST', order.getAttribute('action'));
      xhr.setRequestHeader('X-Requested-With', 'fetch');
      xhr.upload.addEventListener('progress', function (ev) {
        if (ev.lengthComputable) {
          var p = Math.round((ev.loaded / ev.total) * 100);
          bar.style.setProperty('--p', p + '%');
          submit.textContent = order.getAttribute('data-sending') + ' ' + p + '%';
        }
      });
      xhr.addEventListener('load', function () {
        var r = null;
        try { r = JSON.parse(xhr.responseText); } catch (err) { /* not json */ }
        if (r && r.ok && r.url) { window.location.href = r.url; } else { fail(r && r.error); }
      });
      xhr.addEventListener('error', function () { fail(); });
      errorBox.hidden = true; bar.hidden = false; submit.disabled = true;
      xhr.send(new FormData(order));
    });
  }
})();
