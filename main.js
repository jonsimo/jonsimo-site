/* jonsimo.com — root console.
   No dependencies, no network calls. The page is a complete, usable link
   list without this file; everything here is decoration or an easter egg.

   Easter-egg rule: every egg is either PASSIVE (it happens to you) or
   CLICKABLE (you find it by poking something). Nothing is on a key combo,
   because nobody discovers a key combo. */
(function () {
  "use strict";

  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ═══ Dwell-gated expand ═══════════════════════════════════════
     Project boxes only open after a short hold, so sweeping the cursor
     across them to navigate doesn't make each one half-animate. Keyboard
     focus opens immediately. */
  (function () {
    var DWELL = 80;    // ms the cursor must rest ON THE LOGO before a box opens

    /* ── FLIP morph ────────────────────────────────────────────────
       The open/closed layout snaps (see styles.css); we measure before and after
       and animate the DIFFERENCE with transforms, so the wordmark glides and scales
       as one piece instead of re-flowing every frame. The tile's height eases on the
       same curve (it is out of flow, so nothing else on the page moves); because its
       content is centred, the content drifts by half the height delta — folded into
       the start offset below. */
    var DUR = 420, EASE = "cubic-bezier(.45,0,.2,1)";
    var FLIP_MQ = matchMedia("(hover:hover) and (pointer:fine) and (min-width:721px)");

    function parts(tile) {
      return {
        type: tile.querySelector(".n-t") || tile.querySelector(".lock > .type"),
        icon: tile.querySelector(".lock > .n-m") || tile.querySelector(".lock > .mark"),
        kind: tile.querySelector(".kind"),
        meta: tile.querySelector(".meta")
      };
    }
    function snap(tile, p) {
      var T = tile.getBoundingClientRect(), o = { h: T.height };
      ["type", "icon", "kind", "meta"].forEach(function (k) {
        var b = p[k].getBoundingClientRect();
        o[k] = { x: b.left - T.left, y: b.top - T.top, w: b.width, h: b.height };
      });
      return o;
    }
    function morph(tile, change) {
      if (reduced || !FLIP_MQ.matches || !tile.animate) { change(); return; }
      var p = parts(tile);
      if (!p.type || !p.icon || !p.kind || !p.meta) { change(); return; }
      var a = snap(tile, p);                       // where everything visibly is right now
      (tile._flip || []).forEach(function (x) { x.cancel(); });
      tile._flip = [];
      change();                                    // snap to the new layout (+ box-open/close events)
      var b = snap(tile, p), opening = tile.classList.contains("open");
      var dc = (b.h - a.h) / 2;                    // centred content slides by half the height change
      function move(A, B, scale) {
        var s = scale && B.w && B.h ? " scale(" + (A.w / B.w) + "," + (A.h / B.h) + ")" : "";
        return "translate(" + (A.x - B.x) + "px," + (A.y - B.y + dc) + "px)" + s;
      }
      function play(el, frames, extra) {
        var o = { duration: DUR, easing: EASE, fill: "backwards" };
        for (var k in extra) o[k] = extra[k];
        tile._flip.push(el.animate(frames, o));
      }
      tile._flip.push(tile.animate(
        [{ height: a.h + "px", minHeight: a.h + "px" }, { height: b.h + "px", minHeight: b.h + "px" }],
        { duration: DUR, easing: EASE }));
      p.type.style.transformOrigin = "0 0";
      play(p.type, [{ transform: move(a.type, b.type, true) }, { transform: "none" }]);
      play(p.icon, [{ transform: move(a.icon, b.icon, false), opacity: opening ? 0 : 1 },
                    { transform: "none", opacity: opening ? 1 : 0 }]);
      play(p.kind, [{ transform: move(a.kind, b.kind, false) }, { transform: "none" }]);
      if (opening)
        play(p.meta, [{ transform: move(a.meta, b.meta, false), opacity: 0 }, { transform: "none", opacity: 1 }],
             { delay: DUR * 0.3, duration: DUR * 0.7 });
    }

    $$(".tile[data-brand]").forEach(function (tile) {
      var logo = tile.querySelector(".lock");   // the condensed logo itself
      if (!logo) return;
      var t = null;
      function open()  { clearTimeout(t); if (tile.classList.contains("open")) return;
                         morph(tile, function () { tile.classList.add("open"); tile.dispatchEvent(new CustomEvent("box-open")); }); }
      function close() { clearTimeout(t); if (!tile.classList.contains("open")) return;
                         morph(tile, function () { tile.classList.remove("open"); tile.dispatchEvent(new CustomEvent("box-close")); }); }
      // only a rest ON THE LOGO opens it — sweeping the box to navigate won't
      logo.addEventListener("pointerenter", function () {
        clearTimeout(t); t = setTimeout(open, DWELL);
      });
      logo.addEventListener("pointerleave", function () { clearTimeout(t); }); // cancel pending; stay open if already open
      // once open, stays open until the cursor leaves the whole tile
      tile.addEventListener("pointerleave", close);
      tile.addEventListener("pointercancel", close);
      tile.addEventListener("focusin", open);
      tile.addEventListener("focusout", close);
    });
  })();

  var yr = $("#yr");
  if (yr) yr.textContent = String(new Date().getFullYear());

  /* ── typed tagline ────────────────────────────────────────────── */
  var LINE = "active projects — select a channel";
  var typed = $("#typed");
  if (typed) {
    if (reduced) {
      typed.textContent = LINE;
    } else {
      var ti = 0;
      (function tick() {
        typed.textContent = LINE.slice(0, ti++);
        if (ti <= LINE.length) setTimeout(tick, 34);
      })();
    }
  }

  /* ── pointer tilt on the tiles ────────────────────────────────── */
  if (!reduced && matchMedia("(hover: hover)").matches) {
    $$(".tile").forEach(function (tile) {
      tile.addEventListener("pointermove", function (e) {
        var r = tile.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        tile.style.transform =
          "translateY(-2px) perspective(900px) rotateX(" + (-dy * 2.2).toFixed(2) +
          "deg) rotateY(" + (dx * 2.6).toFixed(2) + "deg)";
      });
      tile.addEventListener("pointerleave", function () { tile.style.transform = ""; });
    });
  }

  /* ═══ EGG 1 (click) — the prompt glyph power-cycles the tube ═══════
     This used to be a blinking block cursor, which read as a text field
     you could type into. The bare ">" makes no such promise. */
  var prefixEl = $("#prefix");
  if (prefixEl) prefixEl.addEventListener("click", degauss);

  function degauss() {
    if (reduced) return;
    document.body.classList.remove("degauss");
    void document.body.offsetWidth;               // restart the animation
    document.body.classList.add("degauss");
    setTimeout(function () { document.body.classList.remove("degauss"); }, 950);
  }


  /* ═══ EGG 3 (passive) — the screensaver ══════════════════════════
     A DVD-bounce, but the corner hit is the whole point, so it is not
     left to chance: on some bounces the logo genuinely AIMS at a corner
     and misses by a sampled margin. Most attempts miss visibly, a few
     kiss the corner, and roughly one in forty lands it exactly — about
     one perfect corner per five minutes of watching. */
  var IDLE_MS   = 12000;   // 12s
  var SPEED     = 118;     // px/sec, roughly the pace of the real thing
  var ATTEMPT_P = 0.38;    // chance a bounce becomes a run at a corner
  var COLORS    = ["#4ef1cc", "#11cab8", "#1986ff", "#f7d507", "#ff6fc8", "#ff4d4d", "#7ef7e0"];
  var MIN_ANGLE = 0.30;    // ~17deg — never let a path flatten onto an axis

  var saver = $("#saver"), mark = $("#saver-mark");
  var idleTimer = null, raf = null, last = 0;
  var x = 0, y = 0, vx = 0, vy = 0, ci = 0;

  function bounds() {
    return {
      w: Math.max(1, saver.clientWidth  - mark.offsetWidth),
      h: Math.max(1, saver.clientHeight - mark.offsetHeight)
    };
  }

  function recolor() {
    ci = (ci + 1) % COLORS.length;
    mark.style.color = COLORS[ci];
  }

  /* Force the heading back off the axes and re-normalise the speed. Without
     this the logo can end up with a near-zero vertical component and spend the
     rest of the session tracking left-right along one line. */
  function shape() {
    var sp = Math.hypot(vx, vy) || SPEED;
    var q  = Math.atan2(Math.abs(vy), Math.abs(vx));
    if (q < MIN_ANGLE)               q = MIN_ANGLE;
    if (q > Math.PI / 2 - MIN_ANGLE) q = Math.PI / 2 - MIN_ANGLE;
    vx = Math.cos(q) * sp * (vx < 0 ? -1 : 1);
    vy = Math.sin(q) * sp * (vy < 0 ? -1 : 1);
  }

  /* Sampled miss distance, in px, for one corner attempt. */
  function missDistance() {
    var r = Math.random();
    if (r < 0.05) return 0;                    // dead on
    if (r < 0.12)  return 2 + Math.random() * 8;  // kisses it
    return 12 + Math.random() * 55;               // visible near miss
  }

  /* Point the logo at a corner, offset by `err` along the wall it will
     reach first. Called right after a wall bounce, so a straight line to
     any corner on the far side is always a legal path. */
  function aimAtCorner(b) {
    var cx = vx > 0 ? b.w : 0;
    var cy = vy > 0 ? b.h : 0;
    var err = missDistance();

    // Push the aim point off the corner along whichever edge keeps it inside.
    var tx = cx, ty = cy;
    if (Math.random() < 0.5) tx += (cx === 0 ? err : -err);
    else                     ty += (cy === 0 ? err : -err);

    var dx = tx - x, dy = ty - y;
    var len = Math.hypot(dx, dy);
    if (!len) return false;

    // Refuse a run that would leave the logo crawling along a wall — those are
    // the paths that used to flatten the whole thing out.
    var q = Math.atan2(Math.abs(dy), Math.abs(dx));
    if (q < MIN_ANGLE || q > Math.PI / 2 - MIN_ANGLE) return false;

    vx = (dx / len) * SPEED;
    vy = (dy / len) * SPEED;
    return true;
  }

  /* ── Confetti ──────────────────────────────────────────────────
     A perfect corner hit pops confetti out of the logo: paper rectangles + a few
     round bits, fired radially FAST, then bled off by heavy drag (the inertia
     dies in ~half a second) so each flake settles into a slow flutter and drifts
     down at its own terminal speed. No fading — every flake is sized to fall off
     the bottom of the screen, and the whole show is over by CONFETTI_MS. The loop
     only runs while there is confetti to draw. */
  var CONFETTI_MS = 4000;
  var POP_DRAG    = 6;      // 1/s — bleeds the pop speed: coasts speed/6 px then hangs
  var confetti = $("#saver-confetti"), cg = confetti && confetti.getContext("2d");
  var bits = [], craf = null, cprev = 0, CW = 0, CH = 0;

  function sizeConfetti() {
    if (!confetti) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    CW = saver.clientWidth; CH = saver.clientHeight;
    confetti.width = Math.round(CW * dpr); confetti.height = Math.round(CH * dpr);
    cg.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function burst(ox, oy, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = 900 + Math.random() * 1500;                 // fast pop
      // terminal fall speed: sized so the flake clears the bottom edge between ~2.7s
      // and ~3.5s (after the ~0.6s pop), leaving margin before CONFETTI_MS.
      var T  = 3.5 + Math.random() * 0.9;
      var up = Math.max(0, -Math.sin(a)) * sp / POP_DRAG;   // how far the pop carries it UP, which it must fall back
      var vt = Math.max(70, (CH - oy + 80 + up) / (T - 0.6));
      bits.push({
        x: ox, y: oy,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vt: vt,
        w: 6 + Math.random() * 7, h: 3 + Math.random() * 4,
        rot: Math.random() * 6.3, vr: (Math.random() - 0.5) * 10,
        flut: Math.random() * 6.3, vf: 4 + Math.random() * 6,
        life: 0, ttl: CONFETTI_MS / 1000,
        round: Math.random() < 0.18,
        col: COLORS[(Math.random() * COLORS.length) | 0]
      });
    }
    if (!craf) { cprev = 0; craf = requestAnimationFrame(confettiStep); }
  }

  function confettiStep(now) {
    if (!cprev) cprev = now;
    var dt = Math.min((now - cprev) / 1000, 0.05); cprev = now;
    cg.clearRect(0, 0, CW, CH);
    for (var i = bits.length - 1; i >= 0; i--) {
      var b = bits[i];
      b.life += dt;
      if (b.life >= b.ttl || b.y > CH + 30) { bits.splice(i, 1); continue; }
      var k = 1 - Math.exp(-POP_DRAG * dt);          // exponential drag toward the resting drift
      b.vx += (Math.sin(b.flut * 0.5) * 28 - b.vx) * k;   // pop speed bleeds off; leaves a gentle sway
      b.vy += (b.vt - b.vy) * k;                           // ...and settles to the slow fall
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.rot += b.vr * dt; b.flut += b.vf * dt;
      cg.fillStyle = b.col;
      cg.save();
      cg.translate(b.x, b.y); cg.rotate(b.rot);
      if (b.round) { cg.beginPath(); cg.arc(0, 0, b.h * 0.7, 0, 6.3); cg.fill(); }
      else cg.fillRect(-b.w / 2, -b.h / 2 * Math.cos(b.flut), b.w, b.h * Math.cos(b.flut));
      cg.restore();
    }
    craf = bits.length ? requestAnimationFrame(confettiStep) : null;
    if (!craf) cg.clearRect(0, 0, CW, CH);
  }

  function clearConfetti() {
    bits = [];
    if (craf) cancelAnimationFrame(craf);
    craf = null;
    if (cg) cg.clearRect(0, 0, CW, CH);
  }

  function celebrate() {
    if (cg) {
      var ox = x + mark.offsetWidth / 2, oy = y + mark.offsetHeight / 2;
      burst(ox, oy, 220);
    }
    mark.classList.remove("corner");
    void mark.offsetWidth;
    mark.classList.add("corner");
    setTimeout(function () { mark.classList.remove("corner"); }, 1400);
  }

  function step(now) {
    if (!last) last = now;
    var dt = Math.min((now - last) / 1000, 0.05);   // clamp tab-switch jumps
    last = now;

    var b = bounds();
    x += vx * dt;
    y += vy * dt;

    var hitX = false, hitY = false;
    if (x <= 0)      { x = 0;   vx = Math.abs(vx);  hitX = true; }
    else if (x >= b.w) { x = b.w; vx = -Math.abs(vx); hitX = true; }
    if (y <= 0)      { y = 0;   vy = Math.abs(vy);  hitY = true; }
    else if (y >= b.h) { y = b.h; vy = -Math.abs(vy); hitY = true; }

    if (hitX || hitY) {
      recolor();
      if (hitX && hitY) { celebrate(); shape(); }               // the corner
      else if (!(Math.random() < ATTEMPT_P && aimAtCorner(b))) shape();
    }

    mark.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
    raf = requestAnimationFrame(step);
  }

  function startSaver() {
    if (reduced || !saver || !saver.hidden) return;
    saver.hidden = false;
    sizeConfetti();
    var b = bounds();
    x = 40 + Math.random() * Math.max(1, b.w - 80);
    y = 40 + Math.random() * Math.max(1, b.h - 80);
    var a = (Math.random() * 0.5 + 0.25) * Math.PI;
    vx = Math.cos(a) * SPEED * (Math.random() < 0.5 ? -1 : 1);
    vy = Math.sin(a) * SPEED * (Math.random() < 0.5 ? -1 : 1);
    shape();                                        // guarantee a diagonal
    mark.style.color = COLORS[ci];
    last = 0;
    raf = requestAnimationFrame(step);
  }

  function stopSaver() {
    if (!saver || saver.hidden) return;
    saver.hidden = true;
    mark.classList.remove("corner");
    clearConfetti();
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }

  function poke() {
    stopSaver();
    clearTimeout(idleTimer);
    idleTimer = setTimeout(startSaver, IDLE_MS);
  }

  if (saver && mark) {
    ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "focusin"]
      .forEach(function (ev) { addEventListener(ev, poke, { passive: true }); });
    addEventListener("resize", function () {
      if (saver.hidden) return;
      sizeConfetti();
      var b = bounds();
      x = Math.min(x, b.w);
      y = Math.min(y, b.h);
    });
    poke();
  }
  /* ═══ Vector Drift — ambient shooter sim ═════════════════════════
     Runs only while the VD tile is hovered/focused, and never under
     reduced motion. Purely decorative: no collisions, no score. */
  (function () {
    var tile = document.querySelector('.tile[data-brand="vd"]');
    if (!tile) return;
    var canvas = tile.querySelector('.sim');
    if (!canvas || reduced) return;
    var g = canvas.getContext('2d');
    var imgP = new Image(); imgP.src = 'assets/sim-player.png';
    var imgG = new Image(); imgG.src = 'assets/sim-grunt.png';

    var CY = '#4ef1cc', HOT = '#eafff8', FOE = 'rgba(126,247,224,.9)';
    var W = 0, H = 0, DPR = 1, raf = null, prev = 0;
    var stars = [], enemies = [], bullets = [], player = {};

    function size() {
      var r = tile.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      DPR = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function mkEnemy(i) {
      return {
        baseX: W * (0.26 + 0.24 * i), x: 0, y: -46 - i * 52,
        sway: Math.random() * 6, spd: 20 + Math.random() * 14,
        fire: 1 + Math.random() * 2, s: Math.max(34, W * 0.058)
      };
    }
    function reset() {
      stars = [];
      for (var i = 0; i < 46; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, z: Math.random() * 0.8 + 0.2 });
      enemies = [mkEnemy(0), mkEnemy(1), mkEnemy(2)];
      bullets = [];
      player = { x: W / 2, y: H - 28, phase: Math.random() * 6, cool: 0, s: Math.max(36, W * 0.064) };
    }

    // Real Vector Drift sprites: the flown player ship and an axiom grunt,
    // drawn with a neon glow. Native colours — cyan player, green grunts.
    function sprite(img, x, y, h, glow, hue) {
      if (!img.complete || !img.naturalWidth) return;
      var w = h * img.naturalWidth / img.naturalHeight;
      g.save();
      g.shadowColor = hue; g.shadowBlur = glow;
      g.drawImage(img, x - w / 2, y - h / 2, w, h);
      // a second pass with no blur keeps the linework crisp over its own glow
      g.shadowBlur = 0; g.drawImage(img, x - w / 2, y - h / 2, w, h);
      g.restore();
    }

    function frame(ts) {
      if (!prev) prev = ts;
      var dt = Math.min(0.05, (ts - prev) / 1000); prev = ts;
      g.clearRect(0, 0, W, H);

      // starfield
      g.shadowBlur = 0;
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        st.y += (34 + st.z * 110) * dt;
        if (st.y > H) { st.y = 0; st.x = Math.random() * W; }
        g.strokeStyle = 'rgba(120,247,224,' + (0.12 + st.z * 0.5).toFixed(3) + ')';
        g.lineWidth = st.z * 1.4;
        g.beginPath(); g.moveTo(st.x, st.y); g.lineTo(st.x, st.y - (2 + st.z * 11)); g.stroke();
      }

      // enemies
      for (var e = 0; e < enemies.length; e++) {
        var en = enemies[e];
        en.y += en.spd * dt; en.sway += dt;
        en.x = en.baseX + Math.sin(en.sway * 1.3) * W * 0.07;
        if (en.y > H + 46) { en.y = -46; en.baseX = W * (0.18 + Math.random() * 0.64); }
        sprite(imgG, en.x, en.y, en.s, 9, CY);
        en.fire -= dt;
        if (en.fire <= 0) { en.fire = 1.4 + Math.random() * 2; bullets.push({ x: en.x, y: en.y + en.s * 0.4, foe: 1 }); }
      }

      // player
      player.phase += dt;
      player.x = W / 2 + Math.sin(player.phase * 0.9) * W * 0.30;
      sprite(imgP, player.x, player.y, player.s, 11, CY);
      // thruster flicker
      g.shadowColor = CY; g.shadowBlur = 8; g.strokeStyle = 'rgba(126,247,224,.6)';
      for (var f = 0; f < 3; f++) {
        g.globalAlpha = 0.5 - f * 0.14;
        g.beginPath(); g.moveTo(player.x, player.y + player.s * 0.42);
        g.lineTo(player.x, player.y + player.s * 0.42 + 10 + f * 7 + Math.random() * 6); g.stroke();
      }
      g.globalAlpha = 1;
      player.cool -= dt;
      if (player.cool <= 0) { player.cool = 0.24; bullets.push({ x: player.x, y: player.y - player.s * 0.5, foe: 0 }); }

      // bullets
      g.shadowBlur = 8;
      for (var b = bullets.length - 1; b >= 0; b--) {
        var bl = bullets[b];
        bl.y += (bl.foe ? 165 : -300) * dt;
        g.strokeStyle = bl.foe ? FOE : HOT; g.shadowColor = bl.foe ? CY : CY;
        g.lineWidth = bl.foe ? 1.5 : 2;
        g.beginPath(); g.moveTo(bl.x, bl.y); g.lineTo(bl.x, bl.y + (bl.foe ? 8 : -10)); g.stroke();
        if (bl.y < -14 || bl.y > H + 14) bullets.splice(b, 1);
      }

      raf = requestAnimationFrame(frame);
    }

    function start() { if (raf) return; tile.classList.add('playing'); size(); reset(); prev = 0; raf = requestAnimationFrame(frame); }
    function stop() { tile.classList.remove('playing'); if (raf) cancelAnimationFrame(raf); raf = null; if (g) g.clearRect(0, 0, W, H); }

    tile.addEventListener('box-open', start);
    tile.addEventListener('box-close', stop);
    window.addEventListener('resize', function () { if (raf) size(); });
  })();

  /* ═══ Lazy Editor Helper cameos ═════════════════════════════════
     While the box is open, short cut-outs from the meme lean in at random:
     random bit, random side, random gap, tearing on the way in and out.
     The sprite sheets (5 frames a row) only download on the first open. */
  (function () {
    var tile = document.querySelector('.tile[data-brand="leh"]');
    var canvas = tile && tile.querySelector('.fx canvas');
    var g = canvas && canvas.getContext('2d');
    if (!g || reduced) return;

    var FW = canvas.width, FH = canvas.height, COLS = 5, FPS = 12;
    var HEAD_X = .44;                          // where his head sits across a frame
    // Only the still, sweating, stressed stretches of the meme: no lunges or flailing.
    var BITS = [['stare', 27], ['lean', 25], ['glare', 24], ['frown', 26]];
    var sheets = null, bag = [], last = null, timer = 0, raf = 0;

    function between(a, b) { return a + Math.random() * (b - a); }
    function load() {
      if (sheets) return;
      sheets = BITS.map(function (bit) {
        var img = new Image();
        img.src = 'assets/leh-meme-' + bit[0] + '.webp';
        return { img: img, frames: bit[1] };
      });
    }
    function pick() {                          // shuffle bag, never the same bit twice running
      if (!bag.length) {
        bag = sheets.slice();
        for (var i = bag.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1)), t = bag[i]; bag[i] = bag[j]; bag[j] = t;
        }
        if (bag[bag.length - 1] === last) bag.unshift(bag.pop());
      }
      last = bag.pop();
      return last;
    }
    // Stand his head in the free space beside the lockup, on a random side.
    function place() {
      var box = tile.getBoundingClientRect(), wide = canvas.offsetWidth;
      var mark = tile.querySelector('.mark').getBoundingClientRect();
      var type = tile.querySelector('.type').getBoundingClientRect();
      var head = Math.random() < .5 ? (mark.left - box.left) / 2
                                    : (type.right - box.left + box.width) / 2;
      var half = wide * .21;                   // head plus headphones: never cut by the edge
      head = Math.min(Math.max(head + between(-12, 12), half), box.width - half);
      canvas.style.left = Math.round(head - wide * HEAD_X) + 'px';
    }
    function draw(sheet, f, torn) {
      var sx = (f % COLS) * FW, sy = Math.floor(f / COLS) * FH;
      g.clearRect(0, 0, FW, FH);
      if (!torn) { g.drawImage(sheet.img, sx, sy, FW, FH, 0, 0, FW, FH); return; }
      for (var y = 0, h; y < FH; y += h) {     // horizontal slices, shoved sideways
        h = Math.min(Math.round(between(12, 46)), FH - y);
        var dx = between(-30, 30);
        g.drawImage(sheet.img, sx, sy + y, FW, h, dx, y, FW, h);
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = .3;
        g.drawImage(sheet.img, sx, sy + y, FW, h, dx + 12, y, FW, h);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
      }
    }
    function later(a, b) { timer = setTimeout(play, between(a, b)); }
    function play() {
      var sheet = pick();
      if (!sheet.img.complete || !sheet.img.naturalWidth) { later(250, 400); return; }
      place();
      var t0 = null, shown = -1;
      raf = requestAnimationFrame(function step(now) {
        if (t0 === null) t0 = now;
        var f = Math.floor((now - t0) / 1000 * FPS);
        if (f >= sheet.frames) { g.clearRect(0, 0, FW, FH); raf = 0; later(900, 3200); return; }
        if (f !== shown) { shown = f; draw(sheet, f, f < 2 || f >= sheet.frames - 2); }
        raf = requestAnimationFrame(step);
      });
    }
    function stop() {
      clearTimeout(timer);
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      g.clearRect(0, 0, FW, FH);
    }

    tile.addEventListener('box-open', function () { stop(); load(); later(500, 900); });
    tile.addEventListener('box-close', stop);
  })();

  /* ═══ Showcase facades — click a poster to load the video inline ═══ */
  $$(".facade[data-embed]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var src = btn.getAttribute("data-embed");
      if (!src) return;
      var media = btn.closest(".media");
      var f = document.createElement("iframe");
      f.src = src;
      f.title = btn.getAttribute("aria-label") || "Video";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.setAttribute("allowfullscreen", "");
      f.referrerPolicy = "strict-origin-when-cross-origin";
      f.loading = "eager";
      media.innerHTML = "";
      media.appendChild(f);
    });
  });
  /* ═══ Alpha Tracker console — free-flowing boot log ═══════════════
     In the spirit of the vectordrift.io boot console: a typed command, then
     a burst of fast machine output, then a hold — not a uniform crawl. Each
     line carries its own "wait before the next" so the rhythm breathes.
     Grows down from empty, then scrolls up, looping while hovered. */
  (function () {
    var tile = document.querySelector('.tile[data-brand="at"]');
    var fx = tile && tile.querySelector('.fx');
    var el = fx && fx.querySelector('.console');
    if (!el) return;
    // [class, text, ms-before-next-line]
    var LINES = [
      ['c', '$ at boot --cold', 300],
      ['',  '  VD-DEV RELAY 2.13 · 8192K TRACK RAM', 60],
      ['',  '  resolving board topology ...', 70],
      ['k', '  ✓ 6 sprints · 142 tasks linked', 620],
      ['c', '$ at sync --project vector-drift', 220],
      ['',  '  pulling deltas ...', 60],
      ['',  '  · boss/broodmother   +3', 45],
      ['',  '  · fx/vector-burst    +7', 45],
      ['',  '  · audio/cues         +2', 45],
      ['k', '  ✓ merged · tree clean', 700],
      ['c', '$ at build --target staging', 240],
      ['',  '  [compile] shaders  ] 41%', 42],
      ['',  '  [compile] shaders  ] 78%', 42],
      ['',  '  [compile] shaders  ] 100%', 55],
      ['',  '  [pack] build 0.9.14', 55],
      ['',  '  [upload] 4.2 MB/s  ] 100%', 60],
      ['k', '  ✓ deployed in 11.3s', 760],
      ['c', '$ at status', 260],
      ['',  '  in-progress 18 · review 5 · done 119', 500],
      ['c', '$ at test --suite feel', 220],
      ['',  '  running 64 checks ...', 70],
      ['k', '  ✓ 64 passed · 0 failed', 640],
      ['c', '$ git commit -m "wire pods + jaw rig"', 220],
      ['',  '  4 files changed, 213 insertions(+)', 520],
      ['c', '$ at watch --changes', 300],
      ['',  '  fs event  boss_broodmother.svg', 55],
      ['',  '  rebuild ] tracing 388 segments', 55],
      ['k', '  ✓ sprite hot-reloaded', 900]
    ];
    function mkLine(idx) {
      var r = LINES[idx % LINES.length];
      var s = document.createElement('span');
      if (r[0]) s.className = r[0];
      s.textContent = r[1];
      return s;
    }
    var ptr = 0, running = false, timer = null, pending = 0;

    function schedule(d) {
      if (!running) return;
      timer = setTimeout(tick, d * (0.82 + Math.random() * 0.36));   // jitter
    }
    function tick() {
      if (!running) return;
      var idx = ptr++;
      var delay = LINES[idx % LINES.length][2] || 120;
      var line = mkLine(idx);
      el.appendChild(line);
      if (el.offsetHeight <= fx.clientHeight) { schedule(delay); return; }
      pending = delay;                              // scroll up one line, then wait
      var lh = line.offsetHeight || 16;
      el.style.transition = 'none';
      el.style.transform = 'translateY(0)';
      requestAnimationFrame(function () {
        if (!running) return;
        el.style.transition = 'transform .09s linear';
        el.style.transform = 'translateY(-' + lh + 'px)';
      });
    }
    function onEnd(e) {
      if (e.propertyName !== 'transform' || !running) return;
      el.style.transition = 'none';
      if (el.firstChild) el.removeChild(el.firstChild);
      el.style.transform = 'translateY(0)';
      schedule(pending);
    }
    function start() {
      if (running) return;
      running = true;
      el.innerHTML = '';
      el.style.transition = 'none';
      el.style.transform = 'translateY(0)';
      ptr = 0;
      if (reduced) {
        for (var i = 0; el.offsetHeight <= fx.clientHeight && i < LINES.length * 2; i++)
          el.appendChild(mkLine(ptr++));
        return;
      }
      el.addEventListener('transitionend', onEnd);
      timer = setTimeout(tick, 40);
    }
    function stop() {
      running = false;
      clearTimeout(timer);
      el.removeEventListener('transitionend', onEnd);
    }
    tile.addEventListener('box-open', start);
    tile.addEventListener('box-close', stop);
  })();
})();
