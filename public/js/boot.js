(function (d) {
  var h = d.documentElement;
  h.classList.add('js');
  try {
    if (sessionStorage.getItem('tdf-seen')) { h.classList.add('seen'); } else { sessionStorage.setItem('tdf-seen', '1'); }
  } catch (e) { h.classList.add('seen'); }
})(document);
