// Interactie voor de voorbeeldpagina (zonder de JS van de live site).
(function () {
  // sleepschuif voor/na: slepen met muis of vinger, of de pijltjestoetsen
  document.querySelectorAll('.vb-compare').forEach(function (c) {
    var r = c.querySelector('input'), down = false;
    function set(v) { v = Math.max(0, Math.min(100, v)); c.style.setProperty('--pos', v + '%'); r.value = v; }
    function fromX(x) { var b = c.getBoundingClientRect(); set((x - b.left) / b.width * 100); }
    c.addEventListener('pointerdown', function (e) { down = true; c.classList.add('dragging'); c.setPointerCapture(e.pointerId); fromX(e.clientX); });
    c.addEventListener('pointermove', function (e) { if (down) { fromX(e.clientX); e.preventDefault(); } });
    function up() { down = false; c.classList.remove('dragging'); }
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('dragstart', function (e) { e.preventDefault(); });
    r.addEventListener('input', function () { set(Number(r.value)); });
  });

  // voor en na: pijlen + teller
  var track = document.getElementById('vb-pairs'), counter = document.getElementById('vb-counter');
  if (track) {
    var n = track.children.length;
    function idx() { return Math.round(track.scrollLeft / track.children[0].offsetWidth); }
    track.addEventListener('scroll', function () { counter.textContent = (idx() + 1) + ' / ' + n; }, { passive: true });
    document.querySelectorAll('.vb-nav [data-dir]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = Math.max(0, Math.min(n - 1, idx() + Number(b.dataset.dir)));
        track.scrollTo({ left: track.children[i].offsetLeft - track.children[0].offsetLeft, behavior: 'smooth' });
      });
    });
  }

  // hoogte soepel laten meeschuiven bij open- en dichtklappen
  var EASE = 'height .38s cubic-bezier(.4,0,.2,1)';
  function slide(el, from, to, done) {
    el.style.overflow = 'hidden'; el.style.height = from + 'px';
    el.offsetHeight; // reflow
    el.style.transition = EASE; el.style.height = to + 'px';
    var end = function (e) {
      if (e && e.target !== el) return;
      el.removeEventListener('transitionend', end);
      el.style.transition = ''; el.style.height = ''; el.style.overflow = '';
      if (done) done();
    };
    el.addEventListener('transitionend', end);
  }

  // tarieven openklappen
  var more = document.getElementById('vb-rates-more');
  if (more) more.addEventListener('click', function () {
    var box = document.getElementById('vb-rates'), opening = !box.classList.contains('open');
    var h0 = box.offsetHeight;
    box.classList.toggle('open', opening); var h1 = box.offsetHeight;
    if (!opening) box.classList.add('open'); // rijen zichtbaar houden tot het dicht is
    more.firstChild.textContent = opening ? 'Minder tarieven ' : 'Alle tarieven (12) ';
    more.classList.toggle('is-open', opening);
    slide(box, h0, h1, function () { if (!opening) box.classList.remove('open'); });
  });

  // faq: één tegelijk open, schuift open en dicht
  function faqClose(it) {
    var a = it.querySelector('.vb-faq-a');
    slide(a, a.offsetHeight, 0);
    it.classList.remove('is-open');
  }
  function faqOpen(it) {
    var a = it.querySelector('.vb-faq-a');
    it.classList.add('is-open');
    slide(a, 0, a.scrollHeight);
  }
  document.querySelectorAll('.vb-faq-q').forEach(function (b) {
    b.setAttribute('aria-expanded', b.parentElement.classList.contains('is-open'));
    b.addEventListener('click', function () {
      var it = b.parentElement, was = it.classList.contains('is-open');
      document.querySelectorAll('.vb-faq-i.is-open').forEach(function (o) { faqClose(o); o.querySelector('.vb-faq-q').setAttribute('aria-expanded', 'false'); });
      if (!was) { faqOpen(it); b.setAttribute('aria-expanded', 'true'); }
    });
  });

  // vaste balk: zichtbaar zodra de heroknop uit beeld is, weg bij de afsluiter en footer
  var bar = document.getElementById('vb-sticky');
  var heroBtn = document.getElementById('vb-hero-btn');
  var stops = [document.getElementById('vb-cta'), document.querySelector('footer')];
  var past = false, seen = new Set();
  function upd() { bar.classList.toggle('on', past && seen.size === 0); }
  new IntersectionObserver(function (e) {
    past = !e[0].isIntersecting && e[0].boundingClientRect.top < 0; upd();
  }).observe(heroBtn);
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); }); upd();
  });
  stops.forEach(function (el) { if (el) io.observe(el); });
})();

// KliniekErvaringen-widget: pijlen laten scrollen (de swiper-JS van KE draait hier niet)
(function () {
  var w = document.querySelector('.vb-ke .ke-widget');
  if (!w) return;
  var track = w.querySelector('.swiper-wrapper');
  function go(d) { var s = track.children[0]; track.scrollBy({ left: d * (s.offsetWidth + 14), behavior: 'smooth' }); }
  var p = w.querySelector('.DTSC-ke_carousel_swiper-button-prev'), n = w.querySelector('.DTSC-ke_carousel_swiper-button-next');
  if (p) p.addEventListener('click', function () { go(-1); });
  if (n) n.addEventListener('click', function () { go(1); });
})();

// Swipekaarten (reviews, team): ook met de muis te slepen, zoals met een vinger
(function () {
  var tracks = [].slice.call(document.querySelectorAll('.vb-ke .swiper-wrapper, .vb-snap'));
  tracks.forEach(function (tr) {
    var down = false, moved = false, x0 = 0, s0 = 0;
    tr.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; x0 = e.clientX; s0 = tr.scrollLeft;
      tr.style.scrollSnapType = 'none'; tr.style.scrollBehavior = 'auto'; tr.classList.add('vb-grabbing');
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - x0; if (Math.abs(dx) > 4) moved = true;
      tr.scrollLeft = s0 - dx; e.preventDefault();
    });
    window.addEventListener('pointerup', function () {
      if (!down) return; down = false; tr.classList.remove('vb-grabbing');
      // na loslaten netjes op de dichtstbijzijnde kaart uitkomen
      var kids = [].slice.call(tr.children), base = kids[0].offsetLeft, best = 0, d = 1e9;
      kids.forEach(function (k) { var dd = Math.abs(k.offsetLeft - base - tr.scrollLeft); if (dd < d) { d = dd; best = k.offsetLeft - base; } });
      tr.style.scrollBehavior = 'smooth'; tr.scrollLeft = best;
      setTimeout(function () { tr.style.scrollSnapType = ''; tr.style.scrollBehavior = ''; }, 400);
    });
    tr.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    tr.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });
  // pijlen van de reviewwidget: grijs als je aan het begin of eind bent
  var w = document.querySelector('.vb-ke .ke-widget');
  if (w) {
    var tr = w.querySelector('.swiper-wrapper');
    var p = w.querySelector('.DTSC-ke_carousel_swiper-button-prev'), n = w.querySelector('.DTSC-ke_carousel_swiper-button-next');
    function st() {
      // zelfde kleuren als de widget zelf: zwart = actief, #DADBDD = begin of eind bereikt
      function paint(el, off) { if (!el) return; el.querySelector('path').setAttribute('stroke', off ? '#DADBDD' : '#000'); el.setAttribute('aria-disabled', off); }
      paint(p, tr.scrollLeft < 5);
      paint(n, tr.scrollLeft > tr.scrollWidth - tr.clientWidth - 5);
    }
    tr.addEventListener('scroll', st, { passive: true }); st();
  }
})();

// Smooth Facts: getallen tellen op zodra het blok in beeld komt, vanaf 1 (nooit 0)
(function () {
  var els = [].slice.call(document.querySelectorAll('.js-count-up'));
  if (!els.length || !('IntersectionObserver' in window)) return;
  function fmt(n, dots) { return dots ? n.toLocaleString('nl-NL') : String(n); }
  els.forEach(function (el) {
    var raw = el.textContent.trim(), dots = raw.indexOf('.') > -1;
    el.dataset.to = raw.replace(/\./g, ''); el.dataset.dots = dots ? '1' : '';
    el.textContent = '1';
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      var el = e.target, to = Number(el.dataset.to), t0 = null, dur = 1600;
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / dur), v = 1 + Math.round((to - 1) * (1 - Math.pow(1 - p, 3)));
        el.textContent = fmt(v, el.dataset.dots);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.4 });
  els.forEach(function (el) { io.observe(el); });
})();
