(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Colour modes: light, dark, or match the device
  function current() { return root.dataset.theme || 'auto'; }
  function mark() {
    document.querySelectorAll('.modes button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.mode === current()));
    });
  }
  document.querySelectorAll('.modes button').forEach(function (b) {
    b.addEventListener('click', function () {
      root.dataset.theme = b.dataset.mode;
      try { localStorage.setItem('theme', b.dataset.mode); } catch (e) {}
      mark();
    });
  });
  mark();

  // Intro: hero lines, portrait and ring
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('ready'); }); });

  // Hero background: slow crossfade between real project frames
  var slides = document.querySelectorAll('.hero-bg img');
  if (slides.length > 1 && !still) {
    var i = 0;
    setInterval(function () {
      slides[i].classList.remove('on');
      i = (i + 1) % slides.length;
      slides[i].classList.add('on');
    }, 6000);
  }

  // Header: compact after scrolling, plus reading progress
  var bar = document.querySelector('.bar');
  var prog = document.querySelector('.progress span');
  function onScroll() {
    var y = window.scrollY || 0;
    if (bar) bar.classList.toggle('scrolled', y > 24);
    if (prog) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Active section in the navigation
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.bar-nav a[href^="#"], .bar-nav a[href*="/#"]'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { var id = a.getAttribute('href').split('#')[1]; if (id) byId[id] = a; });
    var navObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && byId[e.target.id]) {
          navLinks.forEach(function (a) { a.classList.remove('active'); });
          byId[e.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) navObs.observe(s); });
  }

  // Count the numbers up once, when they come into view
  function countUp(el) {
    var txt = el.textContent, m = txt.match(/^([^0-9]*)([0-9][0-9,]*)(.*)$/);
    if (!m) return;
    var target = parseInt(m[2].replace(/,/g, ''), 10);
    if (!target || target < 5 || target === 2020) return;
    var start = null, dur = 1400, comma = m[2].indexOf(',') >= 0;
    function fmt(n) { return comma ? n.toLocaleString('en-US') : String(n); }
    function step(t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = m[1] + fmt(Math.round(target * e)) + m[3];
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = m[1] + '0' + m[3];
    requestAnimationFrame(step);
  }

  // Reveal on scroll, staggered inside groups
  var targets = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !still) {
    targets.forEach(function (el) {
      el.classList.add('pre');
      Array.prototype.forEach.call(el.children, function (c, k) { c.style.setProperty('--i', k); });
    });
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        if (e.target.matches('.metrics dl')) e.target.querySelectorAll('dt').forEach(countUp);
        obs.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    targets.forEach(function (el) { obs.observe(el); });
  }

  // Project cards: play a short muted preview on hover
  if (finePointer && !still) {
    document.querySelectorAll('.card[data-preview]').forEach(function (card) {
      var media = card.querySelector('.card-media'), v = null, timer = null;
      card.addEventListener('mouseenter', function () {
        timer = setTimeout(function () {
          v = document.createElement('video');
          v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
          v.src = card.dataset.preview; v.className = 'card-preview';
          v.addEventListener('loadeddata', function () { v.classList.add('on'); try { v.currentTime = Math.min(4, v.duration / 4); } catch (e) {} });
          media.appendChild(v); var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
        }, 350);
      });
      card.addEventListener('mouseleave', function () {
        clearTimeout(timer);
        if (v) { v.pause(); v.remove(); v = null; }
      });
    });
  }

  // Logo walls: duplicate once so the marquee loops without a gap
  document.querySelectorAll('.marquee-track').forEach(function (t) {
    t.innerHTML += t.innerHTML;
    Array.prototype.forEach.call(t.children, function (c, k) { if (k >= t.children.length / 2) c.setAttribute('aria-hidden', 'true'); });
  });

  // Project filter
  var buttons = document.querySelectorAll('.chip-btn');
  if (buttons.length) {
    var cards = document.querySelectorAll('#all-cards .card');
    var apply = function (f) {
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.filter === f)); });
      cards.forEach(function (c) { c.hidden = f !== 'all' && c.dataset.tracks.split(' ').indexOf(f) < 0; });
    };
    buttons.forEach(function (b) { b.addEventListener('click', function () { apply(b.dataset.filter); history.replaceState(null, '', b.dataset.filter === 'all' ? location.pathname : '#' + b.dataset.filter); }); });
    var h = location.hash.slice(1);
    if (h && document.querySelector('.chip-btn[data-filter="' + h + '"]')) apply(h);
  }
})();
