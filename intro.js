/* =====================================================================
   Konjam Delight - opening intro video (intro.js)

   Plays assets/videos/intro.mp4 full screen when a visitor
   first opens the site, then fades into the homepage.

   - Skip intro button (and the Esc key) ends it at any moment.
   - It plays once, then not again for DAYS days (set in the guard script
     in the <head> of index.html). ?intro=1 forces it, ?intro=0 skips it.
   - If the video cannot play (blocked, slow, broken) the intro is skipped
     automatically so a visitor is never stuck.
   - Visitors who prefer reduced motion never see it.
   - To replace the video, put a new file in assets/videos/ and change
     VIDEO_SRC here and in the small script under #intro in index.html.
   ===================================================================== */
(function () {
  'use strict';

  var VIDEO_SRC = 'assets/videos/intro.mp4';
  var KEY = 'kd_intro_seen';
  var START_TIMEOUT = 5000;   // ms to wait for the video to begin before skipping
  var STALL_TIMEOUT = 5000;   // ms without progress mid-video before skipping
  var root = document.documentElement;

  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var overlay = document.getElementById('intro');
  var video = document.getElementById('introVideo');
  var skipBtn = document.getElementById('introSkip');
  var soundBtn = document.getElementById('introSound');

  var running = false;
  var timers = [];
  var lastTime = -1;

  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function markSeen() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) { /* storage blocked */ } }

  // Keep the shop behind the intro out of reach for keyboards and screen readers while it plays
  function setInert(on) {
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el === overlay || /^(SCRIPT|NOSCRIPT)$/.test(el.tagName)) return;
      if (on) el.setAttribute('inert', ''); else el.removeAttribute('inert');
    });
  }

  function revealHero() {
    if (reduce) return;
    root.classList.remove('hero-reveal');
    void root.offsetWidth;
    root.classList.add('hero-reveal');
  }

  function setSoundLabel() {
    if (!soundBtn) return;
    soundBtn.textContent = video.muted ? 'Sound on' : 'Sound off';
    soundBtn.setAttribute('aria-pressed', video.muted ? 'false' : 'true');
  }

  /* ---------- Playback ---------- */
  function onPlaying() {
    clearTimers();
    overlay.style.setProperty('--total', Math.round((video.duration || 4) * 1000) + 'ms');
    overlay.classList.add('on');              // starts the thin progress bar
    if (soundBtn) soundBtn.hidden = false;
    watchStall();
  }

  // If playback freezes part-way (slow network), give up after a few seconds
  function watchStall() {
    clearTimers();
    lastTime = video.currentTime;
    at(STALL_TIMEOUT, function () {
      if (!running) return;
      if (video.currentTime === lastTime && !video.ended) finish(true);
      else watchStall();
    });
  }

  function onEnded() { finish(false); }
  function onFail() { finish(true); }

  function play() {
    if (!overlay || !video || running) return;
    running = true;
    window.scrollTo(0, 0);
    root.classList.add('intro-pending', 'intro-lock');
    overlay.className = 'intro';
    overlay.classList.remove('on');
    setInert(true);
    markSeen();
    try { skipBtn.focus({ preventScroll: true }); } catch (e) { /* ignore */ }

    video.muted = true;                       // browsers only allow autoplay when muted
    setSoundLabel();
    if (soundBtn) soundBtn.hidden = true;
    video.addEventListener('playing', onPlaying);
    video.addEventListener('ended', onEnded);
    video.addEventListener('error', onFail);

    if (!video.getAttribute('src')) video.src = VIDEO_SRC;
    try { video.currentTime = 0; } catch (e) { /* not ready yet */ }
    var p = video.play();
    if (p && p.catch) p.catch(onFail);        // autoplay blocked -> skip straight to the homepage
    at(START_TIMEOUT, function () { if (video.paused || video.readyState < 3) finish(true); });
  }

  function cleanup() {
    running = false;
    clearTimers();
    video.removeEventListener('playing', onPlaying);
    video.removeEventListener('ended', onEnded);
    video.removeEventListener('error', onFail);
    try { video.pause(); } catch (e) { /* ignore */ }
    video.muted = true;
    root.classList.remove('intro-pending', 'intro-lock');
    overlay.className = 'intro';
  }

  function finish(fast) {
    if (!running || overlay.classList.contains('s-out')) return;
    clearTimers();
    overlay.classList.add('s-out');
    if (fast) overlay.classList.add('fast');
    setInert(false);
    root.classList.remove('intro-lock');      // the shop is usable from this moment
    revealHero();
    timers.push(setTimeout(cleanup, fast ? 500 : 1000));
  }

  function addReplay() {
    var copy = document.querySelector('footer .copy');
    if (!copy || !overlay || !video) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'replay';
    b.textContent = 'Replay intro';
    b.addEventListener('click', play);
    copy.appendChild(b);
  }

  /* ---------- Start ---------- */
  function init() {
    if (reduce || !overlay || !video) { root.classList.remove('intro-pending', 'intro-lock'); return; }
    skipBtn.addEventListener('click', function () { finish(true); });
    if (soundBtn) soundBtn.addEventListener('click', function () {
      video.muted = !video.muted;
      if (!video.muted) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
      setSoundLabel();
    });
    document.addEventListener('keydown', function (e) { if (running && e.key === 'Escape') finish(true); });
    addReplay();
    if (root.classList.contains('intro-pending')) play();
    else if (!location.hash) revealHero();    // returning visitors still get a soft hero entrance
  }
  init();
})();
