/* =====================================================================
   Konjam Delight - cinematic opening (intro.js)

   Scenes: 1 golden light and cocoa dust -> 2 chocolate slab breaks apart
           -> 3 logo and tagline -> 4 the page opens and the hero animates in.

   Settings (all optional). Add this to config.js to change the tagline:
     intro: { tagline: "A little bite of joy" }
   How often the intro plays is set by DAYS in the small guard script in
   the <head> of index.html. Adding ?intro=1 to the address forces a replay.
   ===================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var C = (typeof CONFIG !== 'undefined' && CONFIG) || {};
  var I = C.intro || {};
  var TAGLINE = I.tagline || 'A little bite of joy';
  var LOGO = C.logo || 'images/logo.png';
  var KEY = 'kd_intro_seen';
  var TOTAL = 6300;   // ms until the opening starts (matches --total in intro.css)

  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var byId = function (id) { return document.getElementById(id); };
  var rnd = function (a, b) { return Math.round(a + Math.random() * (b - a)); };

  var overlay = byId('intro');
  var slab = byId('introSlab');
  var piecesBox = byId('introPieces');
  var tagEl = byId('introTag');
  var skipBtn = byId('introSkip');
  var logoImg = byId('introLogo');

  var timers = [];
  var running = false;
  var fx = null;
  var onResize = null;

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

  /* ---------- Scene builders ---------- */
  function buildSlab(small) {
    var cols = small ? 4 : 6, rows = small ? 5 : 4;
    var cx = (cols - 1) / 2, cy = (rows - 1) / 2, maxd = Math.hypot(cx, cy), html = '';
    slab.style.setProperty('--cols', cols);
    slab.style.setProperty('--rows', rows);
    slab.style.setProperty('--ar', cols + '/' + rows);
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var dx = c - cx, dy = r - cy, dist = Math.hypot(dx, dy) / maxd, ang = Math.atan2(dy, dx);
        var spread = (520 + Math.random() * 520) * (small ? 0.6 : 1);
        html += '<i class="i-tile" style="--x:' + Math.round(Math.cos(ang) * spread) + 'px;--y:' + Math.round(Math.sin(ang) * spread) +
          'px;--z:' + rnd(60, 560) + 'px;--rx:' + rnd(-160, 160) + 'deg;--ry:' + rnd(-160, 160) + 'deg;--rz:' + rnd(-120, 120) +
          'deg;--d:' + Math.round(dist * 260 + Math.random() * 80) + 'ms"></i>';
      }
    }
    slab.innerHTML = html + '<i class="i-sheen"></i>';
  }

  var SHAPES = {
    heart: function (g) {
      return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 90C20 68 5 50 5 32 5 17 17 8 30 8c9 0 16 5 20 12 4-7 11-12 20-12 13 0 25 9 25 24 0 18-15 36-45 58z" fill="url(#' + g +
        ')" stroke="rgba(255,220,160,.35)" stroke-width="1.5"/><path d="M20 28c1-7 7-12 14-12" fill="none" stroke="rgba(255,236,200,.75)" stroke-width="4" stroke-linecap="round"/></svg>';
    },
    star: function (g) {
      return '<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,7 61,37 93,38 68,58 77,90 50,72 23,90 32,58 7,38 39,37" fill="url(#' + g +
        ')" stroke="url(#' + g + ')" stroke-width="5" stroke-linejoin="round"/><path d="M38 34l6-14" fill="none" stroke="rgba(255,248,220,.8)" stroke-width="4" stroke-linecap="round"/></svg>';
    },
    round: function (g) {
      return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="url(#' + g +
        ')"/><path d="M28 58c10-18 34-22 46-6" fill="none" stroke="rgba(253,234,197,.85)" stroke-width="6" stroke-linecap="round"/><path d="M30 30c4-6 10-10 16-11" fill="none" stroke="rgba(255,236,200,.6)" stroke-width="4" stroke-linecap="round"/></svg>';
    }
  };

  // x %, y %, shape, gradient, size px, depth px, end rotation, float seconds
  var PIECES = [
    [9, 24, 'heart', 'kdChoc', 120, 160, -14, 5.2],
    [88, 20, 'star', 'kdGold', 104, 120, 16, 6.1],
    [16, 74, 'round', 'kdChocR', 100, 200, 8, 5.6],
    [85, 72, 'heart', 'kdPurple', 128, 180, 12, 6.6],
    [32, 9, 'round', 'kdChocR', 70, 40, -6, 7.0],
    [70, 88, 'star', 'kdGold', 80, 60, -18, 5.8],
    [94, 46, 'heart', 'kdChoc', 76, 30, 20, 6.3],
    [5, 47, 'star', 'kdGold', 72, 80, -10, 7.2]
  ];

  function buildPieces(small) {
    var list = small ? PIECES.slice(0, 5) : PIECES, f = small ? 0.62 : 1, w = window.innerWidth, h = window.innerHeight, html = '';
    list.forEach(function (p, i) {
      var size = Math.round(p[4] * f);
      var ox = Math.round((50 - p[0]) / 100 * w * 0.8), oy = Math.round((50 - p[1]) / 100 * h * 0.8);
      html += '<div class="i-piece" style="left:' + p[0] + '%;top:' + p[1] + '%;width:' + size + 'px;margin:' + (-size / 2) + 'px 0 0 ' + (-size / 2) +
        'px;--ox:' + ox + 'px;--oy:' + oy + 'px;--z:' + p[5] + 'px;--r0:' + rnd(-90, 90) + 'deg;--r1:' + p[6] + 'deg;--d:' + (i * 110) + 'ms;--dur:' + p[7] +
        's"><div class="i-pi">' + SHAPES[p[2]](p[3]) + '</div></div>';
    });
    piecesBox.innerHTML = html;
  }

  function buildTag() {
    var n = 0;
    tagEl.textContent = '';
    tagEl.setAttribute('aria-label', TAGLINE);
    TAGLINE.split(' ').forEach(function (word, wi) {
      if (wi) tagEl.appendChild(document.createTextNode(' '));
      var w = document.createElement('span');
      w.className = 'w';
      w.setAttribute('aria-hidden', 'true');
      word.split('').forEach(function (ch) {
        var s = document.createElement('span');
        s.className = 'c';
        s.style.setProperty('--i', n++);
        s.textContent = ch;
        w.appendChild(s);
      });
      tagEl.appendChild(w);
    });
    var rule = document.createElement('i');
    rule.className = 'i-rule';
    tagEl.appendChild(rule);
  }

  /* ---------- Canvas: golden dust, cocoa motes and chocolate shards ---------- */
  function sprite(stops) {
    var s = document.createElement('canvas'), g;
    s.width = s.height = 48;
    g = s.getContext('2d');
    var gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    stops.forEach(function (st) { gr.addColorStop(st[0], st[1]); });
    g.fillStyle = gr;
    g.fillRect(0, 0, 48, 48);
    return s;
  }

  function startFx(small) {
    var cv = byId('introFx'), ctx = cv && cv.getContext && cv.getContext('2d');
    if (!ctx) return null;
    var dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2), W = 0, H = 0;
    var gold = sprite([[0, 'rgba(255,226,160,1)'], [0.3, 'rgba(255,190,90,.55)'], [1, 'rgba(255,170,70,0)']]);
    var cocoa = sprite([[0, 'rgba(140,82,46,1)'], [0.5, 'rgba(110,60,34,.6)'], [1, 'rgba(90,45,25,0)']]);
    var motes = [], shards = [], N = small ? 34 : 72, i;
    var palette = ['#6b3a22', '#8a5230', '#4a2515', '#d9b46a', '#a8683a'];
    var last = 0, t = 0, alpha = 0, raf = 0, alive = true;

    function size() {
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    for (i = 0; i < N; i++) motes.push({ x: Math.random() * W, y: Math.random() * H, z: Math.random(), ph: Math.random() * 6.28, g: Math.random() < 0.55 });

    function frame(now) {
      if (!alive) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016, k = Math.pow(0.12, dt), j;
      last = now; t += dt;
      alpha += (1 - alpha) * Math.min(1, dt * 1.4);
      ctx.clearRect(0, 0, W, H);
      for (j = 0; j < motes.length; j++) {
        var m = motes[j], s = (4 + m.z * 14) * (m.g ? 1 : 0.8);
        m.y -= (8 + m.z * 26) * dt;
        m.x += Math.sin(t * 0.6 + m.ph) * (0.15 + m.z * 0.4);
        if (m.y < -20) { m.y = H + 20; m.x = Math.random() * W; }
        ctx.globalAlpha = (m.g ? 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2 + m.ph)) : 0.45) * (0.35 + 0.65 * m.z) * alpha;
        ctx.drawImage(m.g ? gold : cocoa, m.x - s, m.y - s, s * 2, s * 2);
      }
      for (j = shards.length - 1; j >= 0; j--) {
        var p = shards[j];
        p.life -= dt;
        if (p.life <= 0) { shards.splice(j, 1); continue; }
        p.vx *= k; p.vy = p.vy * k + 30 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        ctx.globalAlpha = Math.min(1, p.life / p.max * 1.6);
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    return {
      resize: size,
      burst: function () {
        var n = small ? 16 : 36, a, sp;
        for (var b = 0; b < n; b++) {
          a = Math.random() * 6.283; sp = 160 + Math.random() * 480;
          shards.push({ x: W / 2, y: H / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 8,
            w: 5 + Math.random() * 11, h: 4 + Math.random() * 8, life: 1.4 + Math.random() * 1.2, max: 2.6, col: palette[b % palette.length] });
        }
      },
      stop: function () { alive = false; cancelAnimationFrame(raf); ctx.clearRect(0, 0, W, H); }
    };
  }

  /* ---------- Timeline ---------- */
  function play() {
    if (!overlay || running) return;
    running = true;
    var small = window.innerWidth < 700;
    window.scrollTo(0, 0);
    root.classList.add('intro-pending', 'intro-lock');
    overlay.className = 'intro';
    overlay.style.setProperty('--total', TOTAL + 'ms');
    logoImg.src = LOGO;
    buildSlab(small);
    buildPieces(small);
    buildTag();
    setInert(true);
    markSeen();
    fx = startFx(small);
    onResize = function () { if (fx) fx.resize(); };
    window.addEventListener('resize', onResize);
    void overlay.offsetWidth;
    overlay.classList.add('on');
    try { skipBtn.focus({ preventScroll: true }); } catch (e) { /* ignore */ }

    at(400, function () { overlay.classList.add('s-slab'); });
    at(2900, function () { overlay.classList.add('s-break'); if (fx) fx.burst(); });
    at(3150, function () { overlay.classList.add('s-pieces'); });
    at(3700, function () { overlay.classList.add('s-logo'); });
    at(4550, function () { overlay.classList.add('s-tag'); });
    at(TOTAL, function () { finish(false); });
  }

  function cleanup() {
    running = false;
    clearTimers();
    if (fx) { fx.stop(); fx = null; }
    if (onResize) { window.removeEventListener('resize', onResize); onResize = null; }
    root.classList.remove('intro-pending', 'intro-lock');
    overlay.className = 'intro';
    slab.innerHTML = '';
    piecesBox.innerHTML = '';
  }

  function finish(fast) {
    if (!running || overlay.classList.contains('s-out')) return;
    clearTimers();
    overlay.classList.add('s-out');
    if (fast) overlay.classList.add('fast');
    setInert(false);
    root.classList.remove('intro-lock');   // the shop is usable from this moment
    revealHero();
    timers.push(setTimeout(cleanup, fast ? 500 : 1000));
  }

  function addReplay() {
    var copy = document.querySelector('footer .copy');
    if (!copy || !overlay) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'replay';
    b.textContent = 'Replay intro';
    b.addEventListener('click', function () { play(); });
    copy.appendChild(b);
  }

  /* ---------- Start ---------- */
  function init() {
    if (reduce) { root.classList.remove('intro-pending', 'intro-lock'); return; }
    if (skipBtn) skipBtn.addEventListener('click', function () { finish(true); });
    document.addEventListener('keydown', function (e) { if (running && e.key === 'Escape') finish(true); });
    addReplay();
    if (overlay && root.classList.contains('intro-pending')) play();
    else {
      root.classList.remove('intro-pending', 'intro-lock');
      if (!location.hash) revealHero();   // returning visitors still get a soft hero entrance
    }
  }
  init();
})();
