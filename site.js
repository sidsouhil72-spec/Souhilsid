(function () {
  var root = document.documentElement;
  root.classList.add('js');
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
  // One intro moment on load
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('ready'); }); });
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
