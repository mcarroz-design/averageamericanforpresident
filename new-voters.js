// "I've never voted" walkthrough: turns the step list into a short, auto-playing,
// video-style player. Without JavaScript the steps simply show as a list.
(function () {
  var player = document.getElementById('nv-player');
  if (!player) return;
  var details = player.closest('details');
  var scenes = player.querySelectorAll('.scene');
  var bar = document.getElementById('nv-bar');
  var count = document.getElementById('nv-count');
  var playBtn = document.getElementById('nv-play');
  var SCENE_MS = 9000;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var i = 0, playing = false, start = 0, elapsed = 0, raf = null;

  player.classList.add('js');

  function show(n) {
    i = (n + scenes.length) % scenes.length;
    for (var k = 0; k < scenes.length; k++) scenes[k].classList.toggle('on', k === i);
    count.textContent = (i + 1) + ' / ' + scenes.length;
    elapsed = 0; start = performance.now();
    paint(0);
  }
  function paint(frac) {
    bar.style.width = (((i + frac) / scenes.length) * 100).toFixed(2) + '%';
  }
  function tick(now) {
    if (!playing) return;
    var t = elapsed + (now - start);
    if (t >= SCENE_MS) {
      if (i === scenes.length - 1) { paint(1); setPlaying(false); return; }
      show(i + 1);
    } else {
      paint(t / SCENE_MS);
    }
    raf = requestAnimationFrame(tick);
  }
  function setPlaying(on) {
    if (on === playing) return;
    if (on) {
      if (i === scenes.length - 1 && elapsed >= SCENE_MS) show(0);
      start = performance.now(); playing = true; raf = requestAnimationFrame(tick);
    } else {
      elapsed += performance.now() - start; playing = false; cancelAnimationFrame(raf);
    }
    playBtn.textContent = playing ? 'Pause' : 'Play';
    playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
  }

  document.getElementById('nv-prev').addEventListener('click', function () { show(i - 1); });
  document.getElementById('nv-next').addEventListener('click', function () { show(i + 1); });
  playBtn.addEventListener('click', function () { setPlaying(!playing); });

  show(0);
  playBtn.textContent = 'Play';
  // Hero "I've Never Voted" link opens the walkthrough as well as scrolling to it.
  var links = document.querySelectorAll('a[href="#first-vote"]');
  for (var L = 0; L < links.length; L++) links[L].addEventListener('click', function () {
    if (details && !details.open) details.open = true;
  });
  if (details) {
    details.addEventListener('toggle', function () {
      if (details.open) { show(0); setPlaying(!reduceMotion); }
      else setPlaying(false);
    });
  }
})();
