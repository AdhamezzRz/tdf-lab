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
    var build = function () {
      var d = new FormData(form);
      var teeth = d.getAll('teeth');
      var lines = ['Hello TDF Digital Lab, I would like to send a case.', ''];
      if (d.get('name')) lines.push('From: ' + d.get('name').trim());
      lines.push('Service: ' + d.get('service'));
      if (teeth.length) lines.push('Teeth (FDI): ' + teeth.join(', ') + ' (' + teeth.length + (teeth.length === 1 ? ' unit)' : ' units)'));
      if (d.get('shade')) lines.push('Shade: ' + d.get('shade'));
      if (d.get('date')) lines.push('Needed by: ' + d.get('date'));
      if (d.get('notes') && d.get('notes').trim()) lines.push('Notes: ' + d.get('notes').trim());
      lines.push('', 'I will attach the scan files here.');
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
      var done = function () { copy.textContent = 'Copied'; setTimeout(function () { copy.textContent = 'Copy message'; }, 2000); };
      if (navigator.clipboard) { navigator.clipboard.writeText(text).then(done, function () {}); }
    });
    build();
  }
})();
