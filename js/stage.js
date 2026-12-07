/* ==========================================================================
   منظومه‌ی دوستاره، به شیوه‌ی نسخه‌ی خطی
   موتور کوچک و مستقل: دوربین با چرخش/زوم، پرسپکتیو، مدارهای شیب‌دار در فضا، مرتب‌سازی عمقی.
   دو ستاره (امام باقر و امام صادق) دور مرکز ثقلِ مشترک می‌گردند؛ سیاره‌های هر امام دور خودِ او،
   و سیاره‌های «هر دو» دور هر دو ستاره. مدارها با «قلم» روی کاغذ کشیده می‌شوند.
   ========================================================================== */
(function () {
  'use strict';

  var cats = KZ.cats, TAU = Math.PI * 2;
  var hero = document.getElementById('sky');
  var canvas = document.getElementById('sky-canvas');
  var ctx = canvas.getContext('2d');
  var stage = document.getElementById('stage');
  var tip = document.getElementById('tip');
  var tipB = tip.querySelector('b'), tipS = tip.querySelector('span');
  var uiEl = document.getElementById('hero-ui');
  var textEl = hero.querySelector('.hero-text');
  var headerEl = document.getElementById('top');

  /* ---------- پارامترهای فضا ---------- */
  /* ستاره‌ها: فاصله‌ی دو ستاره و جرم نسبی. امام صادق سنگین‌تر است و به مرکز ثقل نزدیک‌تر می‌ماند. */
  var DBIN = 0.72, MA = 0.42, MB = 0.58, PBIN = 78;
  var RA = DBIN * MB, RB = DBIN * MA;           /* دورِ ستاره‌ی باقر و صادق از مرکز ثقل */
  var BIN = { inc: 0.07, node: 0.4 };
  var BC = { cn: Math.cos(BIN.node), sn: Math.sin(BIN.node), ci: Math.cos(BIN.inc), si: Math.sin(BIN.inc) };

  /* مدارها: A دور باقر، B دور صادق، C دور هر دو */
  var RINGS = [
    { side: 'A', r: 0.14, inc: 0.10, node: 0.5, per: 46 },
    { side: 'B', r: 0.16, inc: -0.08, node: 1.2, per: 56 },
    { side: 'B', r: 0.26, inc: 0.12, node: 2.4, per: 82 },
    { side: 'B', r: 0.36, inc: -0.10, node: 3.6, per: 116 },
    { side: 'B', r: 0.46, inc: 0.07, node: 4.9, per: 156 },
    { side: 'C', r: 0.82, inc: 0.03, node: 0.7, per: 250 },
    { side: 'C', r: 0.91, inc: -0.06, node: 2.0, per: 310 },
    { side: 'C', r: 1.00, inc: 0.08, node: 3.3, per: 380 }
  ];
  var BASE = { A: 0, B: 1, C: 5 };
  var OUTER = 7;
  var OFFS = [0.3, 1.1, 2.0, 0.6, 1.7, 2.6, 0.9, 3.4];
  var D = 4.4;                                  /* فاصله‌ی دوربین، برای پرسپکتیو */
  var SEG = 180, NTICK = 72, NBIN = 6;

  var RC = RINGS.map(function (g) {
    return { cn: Math.cos(g.node), sn: Math.sin(g.node), ci: Math.cos(g.inc), si: Math.sin(g.inc) };
  });

  /* ---------- حالت دوربین ---------- */
  var cam = { yaw: 0.35, elev: 0.42, zoom: 1, vyaw: 0, goal: null, idle: 0 };
  var camDef = { yaw: 0.35, elev: 0.42, zoom: 1 };
  var cy_ = 0, sy_ = 0, cp_ = 1, sp_ = 0;
  var W = 0, H = 0, DPR = 1, cx = 0, cyc = 0, baseK = 400, K = 400;

  function setTrig() {
    cy_ = Math.cos(cam.yaw); sy_ = Math.sin(cam.yaw);
    cp_ = Math.cos(cam.elev); sp_ = Math.sin(cam.elev);
  }
  function view(x, y, z, o) {
    var x1 = x * cy_ + z * sy_, z1 = -x * sy_ + z * cy_;
    o.x = x1; o.y = y * cp_ - z1 * sp_; o.z = y * sp_ + z1 * cp_;
  }
  function proj(x, y, z, o) {
    view(x, y, z, o);
    var s = D / (D - o.z);
    o.s = s; o.n = o.z;
    o.sx = cx + o.x * s * K; o.sy = cyc - o.y * s * K;
  }
  /* نقطه‌ای روی مدار i با شعاع r و زاویه a، نسبت به مرکز همان مدار */
  function ringPt(i, r, a, o) {
    var c = RC[i], x = r * Math.cos(a), y = 0, z = r * Math.sin(a), t;
    t = x * c.cn - z * c.sn; z = x * c.sn + z * c.cn; x = t;
    t = y * c.ci - z * c.si; z = y * c.si + z * c.ci; y = t;
    t = x * c.cn + z * c.sn; z = -x * c.sn + z * c.cn; x = t;
    o.x = x; o.y = y; o.z = z;
  }
  /* نقطه‌ای روی مدار دو ستاره دور مرکز ثقل */
  function binPt(r, a, o) {
    var x = r * Math.cos(a), y = 0, z = r * Math.sin(a), t;
    t = x * BC.cn - z * BC.sn; z = x * BC.sn + z * BC.cn; x = t;
    t = y * BC.ci - z * BC.si; z = y * BC.si + z * BC.ci; y = t;
    t = x * BC.cn + z * BC.sn; z = -x * BC.sn + z * BC.cn; x = t;
    o.x = x; o.y = y; o.z = z;
  }

  /* ---------- ستاره‌ها ---------- */
  var starCfg = {
    baqir: { el: document.getElementById('sun-baqir'), hit: document.getElementById('hit-baqir'), sc: 0.9, off: 0 },
    sadiq: { el: document.getElementById('sun-sadiq'), hit: document.getElementById('hit-sadiq'), sc: 1.0, off: Math.PI }
  };
  var stars = KZ.imams.map(function (m) {
    var c = starCfg[m.id];
    var lab = document.createElement('span');
    lab.className = 'star-name'; lab.textContent = m.short; lab.style.setProperty('--c', m.color);
    stage.appendChild(lab);
    var obj = {
      p: m, cat: { color: m.color }, el: c.el, hit: c.hit, lab: lab, sc: c.sc, off: c.off, star: true,
      v: { x: 0, y: 0, z: 0, s: 1, n: 0, sx: 0, sy: 0 }, w: { x: 0, y: 0, z: 0 }, hot: false, lastZ: -1
    };
    return obj;
  });
  var starById = { baqir: stars[0], sadiq: stars[1] };
  var tmp = { x: 0, y: 0, z: 0 }, tmp2 = { x: 0, y: 0, z: 0, s: 1, n: 0, sx: 0, sy: 0 };

  function placeStars(t) {
    var a = 0.6 + (TAU / PBIN) * t;
    binPt(RA, a, tmp);
    stars[0].w.x = tmp.x; stars[0].w.y = tmp.y; stars[0].w.z = tmp.z;
    binPt(RB, a + Math.PI, tmp);
    stars[1].w.x = tmp.x; stars[1].w.y = tmp.y; stars[1].w.z = tmp.z;
    for (var i = 0; i < 2; i++) { var s = stars[i]; proj(s.w.x, s.w.y, s.w.z, s.v); }
  }

  /* ---------- ساخت سیاره‌ها ---------- */
  var planets = [], byId = {};
  KZ.ordered.forEach(function (list, ci) {
    var cat = cats[ci];
    list.forEach(function (p, j) {
      var ring = BASE[p.side] + p.ring;
      var el = document.createElement('button');
      el.type = 'button';
      el.className = 'pl pl-' + cat.id;
      el.setAttribute('data-id', p.id);
      el.style.setProperty('--c', cat.color);
      el.setAttribute('aria-label', p.name + '، ' + cat.name + '. ' + p.tag);
      el.innerHTML =
        '<span class="pl-body"><i class="pl-shade"></i><i class="pl-night"></i></span>' +
        (cat.ring ? '<span class="pl-ring"></span>' : '') +
        '<span class="pl-name">' + KZ.esc(p.short) + '</span>';
      stage.appendChild(el);
      var g = RINGS[ring];
      var obj = {
        p: p, ring: ring, cat: cat, el: el, side: p.side,
        th0: OFFS[ring] + (p.ri / p.rn) * TAU,
        w: TAU / g.per,
        t0: 1.15 + ring * 0.18 + j * 0.02,
        sc: catScale(cat),
        vis: 1, visT: 1, rf: 0, lastZ: -1, hot: false,
        v: { x: 0, y: 0, z: 0, s: 1, n: 0, sx: 0, sy: 0 }, wx: 0, wy: 0, wz: 0
      };
      planets.push(obj); byId[p.id] = obj;
    });
  });
  function catScale(c) { return c.id === 'ark' ? 1.1 : c.id === 'ijm' ? 0.95 : 0.84; }

  /* رنگ قلم هر مدار: ترکیب مرکب و رنگدانه‌ی همان دسته */
  var INK = [42, 32, 23];
  function pen(hex, k) {
    var h = hex.replace('#', ''), c = [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); });
    return c.map(function (v, i) { return Math.round(INK[i] * (1 - k) + v * k); }).join(',');
  }
  var SIDE_COLOR = { A: KZ.imams[0].color, B: KZ.imams[1].color, C: '#9a7226' };
  var PEN = RINGS.map(function (g) { return pen(SIDE_COLOR[g.side], 0.46); });
  var PEN_ON = RINGS.map(function (g) { return pen(SIDE_COLOR[g.side], 0.92); });
  var PEN_A = pen(SIDE_COLOR.A, 0.55), PEN_B = pen(SIDE_COLOR.B, 0.55);

  /* ---------- اندازه و برازش ---------- */
  var sizeUnit = 1, starUnit = 1;
  function fit() {
    W = hero.clientWidth; H = hero.clientHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';

    var narrow = W < 760;
    camDef.elev = narrow ? 1.05 : (W < 1100 ? (H > W * 1.05 ? 0.98 : 0.56) : 0.42);
    if (!cam.touched) { cam.elev = camDef.elev; cam.yaw = camDef.yaw; }

    var hh = headerEl ? headerEl.offsetHeight : 64;
    var safeT = Math.max(hh + 16, textEl.offsetTop + textEl.offsetHeight + 10);
    var safeB = H - uiEl.offsetHeight - 54;
    if (safeB - safeT < 220) safeB = safeT + 220;

    /* بیشینه‌ی گستره‌ی مدارهای بیرونی، با همه‌ی جهت‌های چرخش دوربین (شیب مدارها گستره را عوض می‌کند) */
    var save = { yaw: cam.yaw, elev: cam.elev }, o = {};
    cam.elev = camDef.elev;
    var K1 = K; K = 1; cx = 0; cyc = 0;
    var mx = 0, ymin = 1e9, ymax = -1e9, q = { x: 0, y: 0, z: 0 };
    for (var yw = 0; yw < TAU; yw += 0.45) {
      cam.yaw = yw; setTrig();
      for (var rg = 5; rg <= OUTER; rg++) {
        for (var a = 0; a < TAU; a += 0.1) {
          ringPt(rg, RINGS[rg].r + (rg === OUTER ? 0.07 : 0.02), a, q); proj(q.x, q.y, q.z, o);
          mx = Math.max(mx, Math.abs(o.sx)); ymin = Math.min(ymin, o.sy); ymax = Math.max(ymax, o.sy);
        }
      }
    }
    K = K1; cam.yaw = save.yaw; cam.elev = save.elev; setTrig();
    baseK = Math.min((W / 2 - (narrow ? 10 : 46)) / mx, (safeB - safeT) / (ymax - ymin));
    cx = W / 2;
    cyc = (safeT + safeB) / 2 - ((ymin + ymax) / 2) * baseK;
    sizeUnit = KZ.clamp(0.5 + 0.5 * (baseK / 520), 0.5, 1.15) * (narrow ? 0.9 : 1);
    starUnit = narrow ? 1.22 : 1;
  }

  /* ---------- وضعیت ---------- */
  var simT = 0, tScale = 1, tScaleT = 1, introT = KZ.reduced ? 99 : 0, last = 0;
  var hoverPl = null, focusPl = null, namesOn = false;
  var fSphere = null, fCat = null, inSet = null, setSize = 0;
  var visible = true, paused = false, running = false;
  var dragging = false, justDragged = false;
  var ringHas = [];

  function applyFilter() {
    inSet = (fSphere || fCat) ? function (p) { return (!fSphere || p.side === fSphere) && (!fCat || p.cat === fCat); } : null;
    setSize = 0;
    ringHas = RINGS.map(function () { return false; });
    planets.forEach(function (pl) {
      var m = inSet ? inSet(pl.p) : true;
      pl.member = !!(inSet && m);
      if (m) { setSize++; ringHas[pl.ring] = true; }
      pl.el.classList.toggle('off', !m);
      pl.el.tabIndex = m ? 0 : -1;
    });
    planets.forEach(function (pl) { pl.el.classList.toggle('member', pl.member && setSize <= 16); });
    starById.baqir.el.classList.toggle('dim', fSphere === 'B');
    starById.sadiq.el.classList.toggle('dim', fSphere === 'A');
    hero.classList.toggle('filtered', !!inSet);
  }

  /* ---------- حلقه‌ی اصلی ---------- */
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (!visible || paused) { last = now; return; }
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;

    introT += dt;
    tScaleT = KZ.reduced ? 0 : ((hoverPl || focusPl) ? 0.06 : 1);
    tScale += (tScaleT - tScale) * (1 - Math.exp(-4 * dt));
    simT += dt * tScale;

    if (cam.goal) {
      var f = 1 - Math.exp(-5 * dt);
      cam.yaw += (cam.goal.yaw - cam.yaw) * f;
      cam.elev += (cam.goal.elev - cam.elev) * f;
      cam.zoom += (cam.goal.zoom - cam.zoom) * f;
      if (Math.abs(cam.goal.yaw - cam.yaw) + Math.abs(cam.goal.elev - cam.elev) + Math.abs(cam.goal.zoom - cam.zoom) < 0.002) cam.goal = null;
    }
    if (!dragging) {
      cam.yaw += cam.vyaw * dt; cam.vyaw *= Math.exp(-2.6 * dt);
      cam.idle += dt;
      if (cam.idle > 2.5 && !KZ.reduced) cam.yaw += 0.04 * dt * (hoverPl || focusPl ? 0.15 : 1);
    }
    cam.elev = KZ.clamp(cam.elev, 0.10, 1.38);
    cam.zoom = KZ.clamp(cam.zoom, 0.7, 2.6);
    K = baseK * cam.zoom;
    setTrig();

    placeStars(simT);

    for (var i = 0; i < planets.length; i++) {
      var pl = planets[i];
      var rt = KZ.clamp((introT - pl.t0) / 1.7, 0, 1);
      pl.rf = KZ.ease.out(rt);
      var th = pl.th0 + pl.w * simT;
      var g = RINGS[pl.ring];
      ringPt(pl.ring, g.r * pl.rf, th, tmp);
      var c = g.side === 'A' ? stars[0].w : g.side === 'B' ? stars[1].w : null;
      if (c) { tmp.x += c.x; tmp.y += c.y; tmp.z += c.z; }
      proj(tmp.x, tmp.y, tmp.z, pl.v);
      pl.wx = tmp.x; pl.wy = tmp.y; pl.wz = tmp.z;
      pl.visT = inSet ? (pl.member ? 1 : 0.13) : 1;
      pl.vis += (pl.visT - pl.vis) * (1 - Math.exp(-7 * dt));
    }

    drawCanvas(now / 1000);
    updateDom();
    updateTip();
  }

  /* ---------- بوم: مدارها (قلم‌نی روی کاغذ) ---------- */
  function strokeBins(paths, rgb, alpha, lw, dash) {
    ctx.setLineDash(dash || []);
    for (var b = 0; b < NBIN; b++) {
      var dz = (b + 0.5) / NBIN;
      ctx.strokeStyle = 'rgba(' + rgb + ',' + ((0.26 + 0.7 * dz) * alpha).toFixed(3) + ')';
      ctx.lineWidth = (0.65 + 0.75 * dz) * lw;
      ctx.stroke(paths[b]);
    }
    ctx.setLineDash([]);
  }
  function newBins() { var p = []; for (var b = 0; b < NBIN; b++) p.push(new Path2D()); return p; }

  function drawCanvas(t) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    var o = tmp2, q2 = { x: 0, y: 0, z: 0 };
    var cA = stars[0].w, cB = stars[1].w;

    /* راه‌های دو ستاره دور مرکز ثقل، و رشته‌ی میان آن‌ها */
    var ip = KZ.ease.inOut(KZ.clamp((introT - 0.5) / 1.2, 0, 1));
    if (ip > 0) {
      var dimA = fSphere === 'B' ? 0.45 : 1, dimB = fSphere === 'A' ? 0.45 : 1;
      [[RA, PEN_A, dimA], [RB, PEN_B, dimB]].forEach(function (s) {
        var paths = newBins(), px = 0, py = 0, pn = 0, has = false;
        for (var k = 0; k <= 120; k++) {
          var ang = k / 120 * TAU; if (ang > ip * TAU) break;
          binPt(s[0], ang, q2); proj(q2.x, q2.y, q2.z, o);
          if (has) { var bi = binOf((o.n + pn) / 2); paths[bi].moveTo(px, py); paths[bi].lineTo(o.sx, o.sy); }
          px = o.sx; py = o.sy; pn = o.n; has = true;
        }
        strokeBins(paths, s[1], 0.62 * s[2], 0.9, [2, 5]);
      });
      /* رشته‌ی میان دو ستاره، با نقطه‌چین مرکب */
      proj(cA.x, cA.y, cA.z, o); var ax = o.sx, ay = o.sy;
      proj(cB.x, cB.y, cB.z, o); var bx = o.sx, by = o.sy;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
      ctx.setLineDash([1.5, 5]); ctx.strokeStyle = 'rgba(42,32,23,' + (0.4 * ip).toFixed(2) + ')'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.setLineDash([]);
      /* مرکز ثقل: چلیپای کوچک مثل علامت نقشه‌ها */
      proj(0, 0, 0, o);
      ctx.beginPath(); ctx.moveTo(o.sx - 5, o.sy); ctx.lineTo(o.sx + 5, o.sy); ctx.moveTo(o.sx, o.sy - 5); ctx.lineTo(o.sx, o.sy + 5);
      ctx.strokeStyle = 'rgba(42,32,23,' + (0.7 * ip).toFixed(2) + ')'; ctx.lineWidth = 1.2; ctx.stroke();
    }

    for (var ring = 0; ring < RINGS.length; ring++) {
      var g = RINGS[ring];
      var rp = KZ.ease.inOut(KZ.clamp((introT - (0.75 + ring * 0.14)) / 1.3, 0, 1));
      if (rp <= 0) continue;
      var lim = rp * TAU;
      var isOn = !!fSphere && fSphere === g.side;
      var on = inSet ? (isOn ? 1 : (ringHas[ring] ? 0.5 : 0.2)) : 1;
      var radii = ring === OUTER ? [g.r, g.r + 0.045] : [g.r];
      var rgb = isOn ? PEN_ON[ring] : PEN[ring];
      var c = g.side === 'A' ? cA : g.side === 'B' ? cB : null;

      for (var ri = 0; ri < radii.length; ri++) {
        var paths = newBins(), px = 0, py = 0, pn = 0, has = false;
        for (var sI = 0; sI <= SEG; sI++) {
          var ang = sI / SEG * TAU;
          if (ang > lim) break;
          ringPt(ring, radii[ri], ang, q2);
          if (c) { q2.x += c.x; q2.y += c.y; q2.z += c.z; }
          proj(q2.x, q2.y, q2.z, o);
          if (has) {
            var bi = binOf((o.n + pn) / 2);
            paths[bi].moveTo(px, py); paths[bi].lineTo(o.sx, o.sy);
          }
          px = o.sx; py = o.sy; pn = o.n; has = true;
        }
        strokeBins(paths, rgb, on * (ri ? 0.8 : 1), (isOn ? 1.5 : 1) * (ri ? 0.75 : 1));
      }

      /* لبه‌ی بیرونی مثل اسطرلاب: نوار درجه‌بندی میان دو خط */
      if (ring === OUTER) {
        var tp = newBins();
        for (var tI = 0; tI < NTICK; tI++) {
          var ta = tI / NTICK * TAU;
          if (ta > lim) break;
          var big = tI % 6 === 0, r1 = g.r, r2 = g.r + (big ? 0.045 : 0.02);
          ringPt(ring, r1, ta, q2); proj(q2.x, q2.y, q2.z, o);
          var x1 = o.sx, y1 = o.sy, n1 = o.n;
          ringPt(ring, r2, ta, q2); proj(q2.x, q2.y, q2.z, o);
          var bt = binOf((n1 + o.n) / 2);
          tp[bt].moveTo(x1, y1); tp[bt].lineTo(o.sx, o.sy);
        }
        ctx.lineWidth = 0.8;
        for (var bk = 0; bk < NBIN; bk++) {
          ctx.strokeStyle = 'rgba(' + rgb + ',' + ((0.22 + 0.6 * (bk + 0.5) / NBIN) * on).toFixed(3) + ')';
          ctx.stroke(tp[bk]);
        }
      }
    }
  }
  function binOf(n) { return Math.min(NBIN - 1, Math.max(0, Math.floor((n + 1) / 2 * NBIN))); }

  /* ---------- DOM: ستاره‌ها و سیاره‌ها ---------- */
  function updateDom() {
    var base = K * 0.00118 * starUnit * KZ.clamp(introT - 0.1, 0, 1.0) * (0.55 + 0.45 * KZ.ease.out(KZ.clamp(introT / 1.4, 0, 1)));
    for (var s = 0; s < 2; s++) {
      var st = stars[s], v = st.v, ss = base * st.sc;
      st.el.style.transform = 'translate3d(' + (v.sx - 100).toFixed(1) + 'px,' + (v.sy - 100).toFixed(1) + 'px,0) scale(' + ss.toFixed(4) + ')';
      var z = 5000 + Math.round(v.n * 1000) + (st.hot ? 400 : 0);
      if (z !== st.lastZ) { st.el.style.zIndex = z; st.lastZ = z; }
      var rr = 100 * ss * 0.98;
      st.lab.style.transform = 'translate3d(' + v.sx.toFixed(1) + 'px,' + (v.sy + rr + 3).toFixed(1) + 'px,0) translateX(-50%)';
      st.lab.style.opacity = (KZ.clamp(introT - 1.2, 0, 1) * (st.el.classList.contains('dim') ? 0.35 : 1)).toFixed(2);
    }

    for (var i = 0; i < planets.length; i++) {
      var pl = planets[i], pv = pl.v;
      var sc = sizeUnit * pv.s * pl.sc * (0.25 + 0.75 * pl.rf) * (pl.hot ? 1.3 : 1);
      pl.el.style.transform = 'translate3d(' + (pv.sx - 22).toFixed(1) + 'px,' + (pv.sy - 22).toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')';
      var z2 = 5000 + Math.round(pv.n * 1000) + (pl.hot ? 400 : 0) + (pl.member ? 60 : 0);
      if (z2 !== pl.lastZ) { pl.el.style.zIndex = z2; pl.lastZ = z2; }
      var depthF = 0.62 + 0.38 * KZ.clamp((pv.n + 1) / 1.7, 0, 1);
      var shown = pl.vis * KZ.clamp(pl.rf * 2, 0, 1);
      pl.el.style.opacity = (depthF * shown).toFixed(3);
      /* نام: فقط چهار ستونِ ارکان اربعه در نیمه‌ی جلویی؛ بقیه با اشاره یا دکمه‌ی «نام‌ها» */
      var na = 0;
      if (pl.cat.id === 'ark') {
        var fr = (pv.sy - cyc) / (K * 0.45), edge = (pv.sx < 56 || pv.sx > W - 56) ? 0 : 1;
        na = KZ.clamp((fr - 0.3) / 0.2, 0, 1) * shown * edge;
      }
      pl.el.style.setProperty('--na', na.toFixed(2));

      /* نور: از ستاره‌ی همان مدار؛ برای مدار مشترک، از نزدیک‌ترین ستاره */
      var src = pl.side === 'A' ? stars[0].w : pl.side === 'B' ? stars[1].w : nearer(pl);
      var L = tmp; view(src.x - pl.wx, src.y - pl.wy, src.z - pl.wz, L);
      var len = Math.sqrt(L.x * L.x + L.y * L.y + L.z * L.z) || 1;
      var lx = L.x / len, ly = L.y / len, lz = L.z / len;
      var ang = Math.atan2(-ly, lx) * 180 / Math.PI + 90;
      var lit = KZ.clamp(0.5 + 0.5 * lz, 0, 1);
      var parts = pl.el.firstChild.children;
      parts[0].style.transform = 'rotate(' + ang.toFixed(1) + 'deg)';
      parts[0].style.opacity = (0.3 + 0.7 * lit).toFixed(2);
      parts[1].style.opacity = ((1 - lit) * 0.88).toFixed(2);
    }
  }
  function nearer(pl) {
    var a = stars[0].w, b = stars[1].w;
    var da = (a.x - pl.wx) * (a.x - pl.wx) + (a.y - pl.wy) * (a.y - pl.wy) + (a.z - pl.wz) * (a.z - pl.wz);
    var db = (b.x - pl.wx) * (b.x - pl.wx) + (b.y - pl.wy) * (b.y - pl.wy) + (b.z - pl.wz) * (b.z - pl.wz);
    return da < db ? a : b;
  }

  var tipW = 0, tipH = 0;
  function updateTip() {
    var pl = hoverPl || focusPl;
    if (!pl) { if (tip.classList.contains('on')) tip.classList.remove('on'); return; }
    if (tip.getAttribute('data-id') !== pl.p.id) {
      tip.setAttribute('data-id', pl.p.id);
      tipB.textContent = pl.p.name;
      tipS.textContent = pl.star ? pl.p.tag + '، ستاره‌ی منظومه' : pl.p.tag;
      tip.style.setProperty('--c', pl.cat.color);
      tipW = tip.offsetWidth; tipH = tip.offsetHeight;
    }
    tip.classList.add('on');
    var tw = tipW, th = tipH;
    var rad = pl.star ? 100 * K * 0.00118 * starUnit * pl.sc * 0.98 : 15 * sizeUnit * pl.v.s * pl.sc * 1.3;
    var x = KZ.clamp(pl.v.sx - tw / 2, 8, W - tw - 8);
    var y = pl.v.sy - rad - th - 10;
    if (y < 72) y = pl.v.sy + rad + 12;
    tip.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
  }

  /* ---------- رویدادها: سیاره‌ها و ستاره‌ها ---------- */
  function setHot(pl, on) { pl.hot = on; pl.el.classList.toggle('hot', on); }
  function wire(pl, el, openFrom) {
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !dragging) { hoverPl = pl; setHot(pl, true); } });
    el.addEventListener('pointerleave', function () { if (hoverPl === pl) hoverPl = null; if (focusPl !== pl) setHot(pl, false); });
    el.addEventListener('focus', function () { focusPl = pl; setHot(pl, true); });
    el.addEventListener('blur', function () { if (focusPl === pl) focusPl = null; if (hoverPl !== pl) setHot(pl, false); });
    el.addEventListener('click', function () {
      var r = hero.getBoundingClientRect();
      KZ.openDossier(pl.p.id, { x: r.left + pl.v.sx, y: r.top + pl.v.sy, el: el });
    });
  }
  planets.forEach(function (pl) { wire(pl, pl.el); });
  stars.forEach(function (st) { wire(st, st.hit); });

  /* ---------- رویدادها: چرخاندن دوربین ---------- */
  var pointers = {}, pinch0 = 0, zoom0 = 1, downX = 0, downY = 0, lastX = 0, lastY = 0, lastT = 0, isTouch = false;
  stage.addEventListener('pointerdown', function (e) {
    if (e.button && e.button !== 0) return;
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    downX = lastX = e.clientX; downY = lastY = e.clientY; lastT = performance.now();
    isTouch = e.pointerType === 'touch';
    cam.goal = null; cam.vyaw = 0; cam.idle = 0;
    if (Object.keys(pointers).length === 2) { pinch0 = pdist(); zoom0 = cam.zoom; }
  });
  stage.addEventListener('pointermove', function (e) {
    if (!pointers[e.pointerId]) return;
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (Object.keys(pointers).length === 2) {
      if (pinch0) { cam.zoom = KZ.clamp(zoom0 * pdist() / pinch0, 0.7, 2.6); cam.touched = true; }
      return;
    }
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    if (!dragging) {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6) return;
      dragging = true; hero.classList.add('dragging');
      try { stage.setPointerCapture(e.pointerId); } catch (_) { }
      if (hoverPl) { setHot(hoverPl, false); hoverPl = null; }
      dx = e.clientX - downX; dy = e.clientY - downY;
    }
    var now = performance.now(), dtm = Math.max(8, now - lastT);
    cam.yaw += dx * 0.0062;
    if (!isTouch) cam.elev += dy * 0.0046;
    cam.vyaw = KZ.clamp(dx * 0.0062 / (dtm / 1000), -4, 4) * 0.8;
    cam.touched = true; cam.idle = 0;
    lastX = e.clientX; lastY = e.clientY; lastT = now;
  });
  function endPtr(e) {
    delete pointers[e.pointerId];
    if (Object.keys(pointers).length < 2) pinch0 = 0;
    if (!Object.keys(pointers).length && dragging) {
      dragging = false; justDragged = true; hero.classList.remove('dragging');
      setTimeout(function () { justDragged = false; }, 60);
    }
  }
  stage.addEventListener('pointerup', endPtr);
  stage.addEventListener('pointercancel', endPtr);
  stage.addEventListener('click', function (e) { if (justDragged) { e.stopPropagation(); e.preventDefault(); } }, true);
  function pdist() { var k = Object.keys(pointers); var a = pointers[k[0]], b = pointers[k[1]]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; }

  stage.addEventListener('wheel', function (e) {
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); cam.goal = null; cam.zoom = KZ.clamp(cam.zoom * Math.exp(-e.deltaY * 0.01), 0.7, 2.6); cam.touched = true; cam.idle = 0; }
  }, { passive: false });
  stage.addEventListener('dblclick', function (e) { if (e.target === stage) reset(); });

  hero.addEventListener('keydown', function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    var k = e.key, used = true;
    if (k === 'ArrowLeft') cam.yaw -= 0.12;
    else if (k === 'ArrowRight') cam.yaw += 0.12;
    else if (k === 'ArrowUp') cam.elev -= 0.08;
    else if (k === 'ArrowDown') cam.elev += 0.08;
    else if (k === '+' || k === '=') cam.zoom *= 1.12;
    else if (k === '-' || k === '_') cam.zoom /= 1.12;
    else if (k === '0') reset();
    else used = false;
    if (used) { cam.touched = true; cam.idle = 0; cam.goal = null; if (k.indexOf('Arrow') === 0) e.preventDefault(); }
  });

  function reset() { cam.goal = { yaw: camDef.yaw, elev: camDef.elev, zoom: 1 }; cam.touched = false; cam.vyaw = 0; }
  document.getElementById('btn-reset').addEventListener('click', reset);
  document.getElementById('btn-zoom-in').addEventListener('click', function () { cam.goal = null; cam.zoom *= 1.2; cam.touched = true; });
  document.getElementById('btn-zoom-out').addEventListener('click', function () { cam.goal = null; cam.zoom /= 1.2; cam.touched = true; });
  var btnNames = document.getElementById('btn-names');
  btnNames.addEventListener('click', function () {
    namesOn = !namesOn; hero.classList.toggle('names-on', namesOn); btnNames.setAttribute('aria-pressed', namesOn);
  });

  /* ---------- راهنما: مدارها و بخش‌های کتاب ---------- */
  var catBox = document.getElementById('cat-chips'), sphBox = document.getElementById('sphere-chips'), caption = document.getElementById('const-caption');
  var sideCount = { A: 0, B: 0, C: 0 };
  KZ.people.forEach(function (p) { sideCount[p.side]++; });
  cats.forEach(function (c, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'key-i'; b.style.setProperty('--c', c.color); b.setAttribute('data-cat', c.id);
    b.setAttribute('aria-pressed', 'false'); b.title = c.note;
    b.innerHTML = '<i class="kd kd-' + c.id + '"></i><span>' + KZ.esc(c.name) + '</span><em>' + KZ.fa(KZ.ordered[i].length) + '</em>';
    b.addEventListener('click', function () { setCat(fCat === c.id ? null : c.id); });
    catBox.appendChild(b);
  });
  ['A', 'B', 'C'].forEach(function (id) {
    var sp = KZ.spheres[id];
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'star-i sph-' + id; b.setAttribute('data-sphere', id); b.setAttribute('aria-pressed', 'false');
    b.title = sp.short;
    b.innerHTML = '<span>' + KZ.esc(sp.name) + '</span><em>' + KZ.fa(sideCount[id]) + '</em>';
    b.addEventListener('click', function () { setSphere(fSphere === id ? null : id); });
    sphBox.appendChild(b);
  });
  function syncChips() {
    [].forEach.call(catBox.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cat') === fCat); });
    [].forEach.call(sphBox.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-sphere') === fSphere); });
    applyFilter();
    var h = '';
    if (fSphere && fCat) {
      h = '<strong>' + KZ.esc(KZ.catById[fCat].name) + '</strong> در ' + KZ.esc(KZ.spheres[fSphere].name) + ' <span class="cc-n">' + KZ.fa(setSize) + ' نفر</span>';
    } else if (fSphere) {
      h = '<strong>' + KZ.esc(KZ.spheres[fSphere].name) + '</strong> ' + KZ.esc(KZ.spheres[fSphere].short) + ' <span class="cc-n">' + KZ.fa(setSize) + ' نفر</span>';
    } else if (fCat) {
      var k = KZ.catById[fCat];
      h = '<strong>' + KZ.esc(k.name) + '</strong> ' + KZ.esc(k.note) + ' <span class="cc-n">' + KZ.fa(setSize) + ' نفر</span>';
    }
    if (h) { caption.innerHTML = h; caption.classList.add('on'); } else { caption.classList.remove('on'); caption.textContent = ''; }
  }
  function setCat(id) { fCat = id; syncChips(); }
  function setSphere(id) { fSphere = id; syncChips(); }

  /* ---------- راه‌اندازی ---------- */
  function start() {
    if (running) return; running = true; last = performance.now(); requestAnimationFrame(frame);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0 }).observe(hero);
  }
  if ('ResizeObserver' in window) {
    var rt; new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(fit, 60); }).observe(hero);
  } else window.addEventListener('resize', fit);
  document.fonts && document.fonts.ready.then(fit);

  applyFilter(); fit(); setTrig(); start();

  KZ.stage = {
    setCat: setCat, setSphere: setSphere, reset: reset,
    pause: function (v) { paused = v; if (!v) last = performance.now(); },
    pos: function (id) {
      var pl = byId[id] || starById[id]; if (!pl) return null;
      var r = hero.getBoundingClientRect(); return { x: r.left + pl.v.sx, y: r.top + pl.v.sy, el: pl.star ? pl.hit : pl.el };
    },
    el: function (id) { var pl = byId[id] || starById[id]; return pl ? (pl.star ? pl.hit : pl.el) : null; }
  };
})();
