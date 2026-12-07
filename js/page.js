/* ==========================================================================
   صفحه: عنوان، دو ستاره، نوار زمان، دیباچه، فهرست، منابع، مسیریابی
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var baqir = KZ.imams[0], sadiq = KZ.imams[1];

  /* ---------- عنوان: کلمه‌به‌کلمه، هرگز حرف‌به‌حرف (حروف فارسی به هم می‌چسبند) ---------- */
  var h1 = $('#h1');
  h1.innerHTML = h1.textContent.trim().split(/\s+/).map(function (w, i) {
    return '<span class="w" style="--i:' + i + '">' + KZ.esc(w) + '</span>';
  }).join(' ');

  /* ---------- هدر ---------- */
  var top = $('#top');
  function onScroll() { top.classList.toggle('solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('.brand').addEventListener('click', function () {
    if (KZ.dossierIsOpen()) return;
    window.scrollTo({ top: 0, behavior: KZ.reduced ? 'auto' : 'smooth' });
  });
  var navLinks = [].slice.call(document.querySelectorAll('.top-nav a'));
  if ('IntersectionObserver' in window) {
    var secs = navLinks.map(function (a) { return $(a.getAttribute('href')); });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (e.isIntersecting) {
          navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
          var a = navLinks[secs.indexOf(e.target)]; if (a) a.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { if (s) io.observe(s); });
  }

  /* ---------- راهنمای مدارها و بخش‌ها در موبایل: ورقی که باز و بسته می‌شود ---------- */
  (function sheet() {
    var btn = $('#fbtn'), ui = $('#hero-ui'), box = $('#filters');
    if (!btn || !ui || !box) return;
    function set(on) { ui.classList.toggle('f-open', on); btn.setAttribute('aria-expanded', on ? 'true' : 'false'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!ui.classList.contains('f-open')); });
    box.addEventListener('click', function (e) { if (e.target.closest('.key-i, .star-i')) setTimeout(function () { set(false); }, 120); });
    document.addEventListener('click', function (e) { if (!e.target.closest('#filters, #fbtn')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  })();

  /* ---------- پدر و پسر ---------- */
  (function duo() {
    var sideCount = { A: 0, B: 0, C: 0 };
    KZ.people.forEach(function (p) { sideCount[p.side]++; });
    $('#duo-lead').textContent = 'امام باقر پدر امام صادق است. اگر ولادت امام صادق را سال ۸۳ بدانیم، حدود سی‌ویک سال از عمر پسر در کنار پدر گذشت. در سال ۱۱۴ پدر از دنیا رفت و پسر امامت را به دست گرفت و سی‌وچهار سال ادامه داد.';

    var hasSide = { baqir: 'A', sadiq: 'B' };
    $('#spread').innerHTML = KZ.imams.map(function (m) {
      var facts = m.facts.map(function (f) { return '<div><dt>' + KZ.esc(f[0]) + '</dt><dd>' + KZ.esc(f[1]) + '</dd></div>'; }).join('');
      return '<article class="leaf leaf-' + m.id + '" style="--c:' + m.color + '">' +
        '<svg class="leaf-star" viewBox="-100 -100 200 200" aria-hidden="true"><use href="#' + m.mark + '"/></svg>' +
        '<p class="leaf-ord">' + (m.id === 'baqir' ? 'ستاره‌ی نخست' : 'ستاره‌ی دوم') + '</p>' +
        '<h3>' + KZ.esc(m.name) + '</h3>' +
        '<p class="leaf-tag">' + KZ.esc(m.tag) + '، ' + KZ.esc(m.life) + '</p>' +
        '<p class="leaf-lede">' + KZ.esc(m.lede) + '</p>' +
        '<dl class="leaf-facts">' + facts + '</dl>' +
        '<button class="btn" type="button" data-open="' + m.id + '">پرونده‌ی کامل ' + KZ.esc(m.short.replace('امام ', 'امام ')) + '</button>' +
        '</article>';
    }).join('');
    $('#spread').addEventListener('click', function (e) {
      var b = e.target.closest('[data-open]'); if (!b) return;
      var r = b.getBoundingClientRect();
      KZ.openDossier(b.getAttribute('data-open'), { x: r.left + r.width / 2, y: r.top + r.height / 2, el: b });
    });

    var lg = [
      { id: 'A', t: 'مدار امام باقر', d: 'کسانی که نام امام باقر در شرح حالشان بیشتر می‌آید. فقط پنج نفرند؛ بیشترِ یارانِ او در کتاب با امام صادق هم دیده می‌شوند.', svg: '<circle r="9" fill="#1f7a63" stroke="#2a2017" stroke-width="1.2"/><ellipse rx="22" ry="22" fill="none" stroke="#2a2017" stroke-width="1" opacity=".6"/><circle cx="22" r="4" fill="#c99a2e" stroke="#2a2017" stroke-width="1"/>' },
      { id: 'B', t: 'مدار امام صادق', d: 'کسانی که نام امام صادق در شرح حالشان بیشتر می‌آید. این مدار پرجمعیت‌ترین است و چهار حلقه دارد.', svg: '<circle r="9" fill="#a8392b" stroke="#2a2017" stroke-width="1.2"/><circle r="17" fill="none" stroke="#2a2017" stroke-width="1" opacity=".6"/><circle r="26" fill="none" stroke="#2a2017" stroke-width="1" opacity=".6"/><circle cx="17" r="3.6" fill="#3b62b3" stroke="#2a2017" stroke-width="1"/><circle cx="-18" cy="19" r="3.6" fill="#8160ac" stroke="#2a2017" stroke-width="1"/><circle cx="-6" cy="-26" r="3.6" fill="#b07a3c" stroke="#2a2017" stroke-width="1"/>' },
      { id: 'C', t: 'مدار مشترک', d: 'کسانی که هر دو امام در شرح حالشان آمده‌اند، مثل چهار ستونِ حدیث؛ زراره، برید، محمد بن مسلم و ابوبصیر. این‌ها دور هر دو ستاره می‌گردند.', svg: '<circle cx="-9" r="6" fill="#1f7a63" stroke="#2a2017" stroke-width="1.1"/><circle cx="9" r="6" fill="#a8392b" stroke="#2a2017" stroke-width="1.1"/><ellipse rx="29" ry="22" fill="none" stroke="#2a2017" stroke-width="1" opacity=".6"/><circle cx="29" r="4" fill="#c99a2e" stroke="#2a2017" stroke-width="1"/>' }
    ];
    $('#lg-grid').innerHTML = lg.map(function (g) {
      return '<div class="lg" data-side="' + g.id + '"><svg viewBox="-34 -30 68 60" aria-hidden="true">' + g.svg + '</svg><div><h4>' + g.t + ' <em>' + KZ.fa(sideCount[g.id]) + ' نفر</em></h4><p>' + g.d + '</p><button type="button" class="lg-go" data-side="' + g.id + '">در منظومه نشانشان بده</button></div></div>';
    }).join('');
    $('#lg-grid').addEventListener('click', function (e) {
      var b = e.target.closest('.lg-go'); if (!b || !KZ.stage) return;
      KZ.stage.setCat(null); KZ.stage.setSphere(b.getAttribute('data-side'));
      var h = $('#sky'); if (h) h.scrollIntoView({ behavior: KZ.reduced ? 'auto' : 'smooth' });
    });
  })();

  /* ---------- نوار زمان (دسکتاپ) ---------- */
  var Y0 = 46, Y1 = 160, Y_B_BIRTH = 57, Y_B_IMAM = 95, Y_S_BIRTH = 83, Y_S_IMAM = 114, Y_S_END = 148;
  var SHORT = { muawiya: 'معاویه', yazid: 'یزید', abdulmalik: 'عبدالملک', walid: 'ولید', sulayman: 'سلیمان', umar: 'عمر', yazid2: 'یزید دوم', hisham: 'هشام', last: 'امویان', saffah: 'سفّاح', mansur: 'منصور' };
  (function timeline() {
    var span = Y1 - Y0;
    var tl = $('#tl'), card = $('#caliph-card');
    var pos = function (y) { return ((y - Y0) / span * 100).toFixed(3) + '%'; };
    var h = '<div class="tl-axis">';
    for (var y = Y0; y <= Y1; y++) {
      var big = y % 10 === 0, mid = y % 5 === 0;
      if (!(big || mid)) continue;
      h += '<i class="tk ' + (big ? 'tk-b' : 'tk-m') + '" style="right:' + pos(y) + '">' + (big ? '<b>' + KZ.fa(y) + '</b>' : '') + '</i>';
    }
    h += '</div>';
    /* جای نوشته‌ی هر رویداد: سطح و جهت، چیده‌شده تا ساقه‌ها از نوشته‌ی دیگری نگذرند */
    var lay = { 57: [1, 'rgt'], 61: [2, 'lft'], 83: [1, ''], 95: [2, ''], 100: [1, 'lft'], 114: [3, ''], 122: [2, ''], 132: [1, ''], 148: [2, ''] };
    KZ.events.forEach(function (e) {
      var l = lay[e.y] || [1, ''];
      h += '<div class="ev ev-l' + l[0] + (l[1] ? ' ev-' + l[1] : '') + (e.who ? ' ev-w-' + e.who : '') + '" style="right:' + pos(e.y) + '"><span class="ev-stem"></span><span class="ev-dot"></span><span class="ev-txt"><b>' + KZ.esc(e.t) + '</b><em>' + KZ.fa(e.y) + ' قمری' + (e.d && e.d.length <= 22 && e.y !== 57 ? '، ' + KZ.esc(e.d) : '') + '</em></span></div>';
    });
    /* عمر هر امام و دوره‌ی امامت‌اش: یک نوار برای هر ستاره، بخش طلایی = امامت */
    function life(cls, a, b, c, label1, label2) {
      return '<div class="bar bar-life ' + cls + '" style="right:' + pos(a) + ';width:' + ((c - a) / span * 100).toFixed(3) + '%"><span class="bl-l" style="width:' + ((b - a) / (c - a) * 100).toFixed(3) + '%"><i>' + label1 + '</i></span><span class="bl-i"><i>' + label2 + '</i></span></div>';
    }
    h += life('bar-b', Y_B_BIRTH, Y_B_IMAM, Y_S_IMAM, 'امام باقر، ۵۷ سال زندگی', 'امامت ۱۹ سال');
    h += life('bar-s', Y_S_BIRTH, Y_S_IMAM, Y_S_END, 'امام صادق، ۶۵ سال زندگی', 'امامت ۳۴ سال');
    KZ.caliphs.forEach(function (c, i) {
      var sn = SHORT[c.id] || c.name;
      h += '<button type="button" class="band band-' + c.id + (i % 2 ? ' band-o' : '') + '" data-i="' + i + '" style="right:' + pos(c.from) + ';width:' + ((c.to - c.from) / span * 100).toFixed(3) + '%" aria-label="' + KZ.esc(c.name) + '، ' + KZ.fa(c.from) + ' تا ' + KZ.fa(c.to) + '"><span>' + ((c.to - c.from) * 7.7 >= sn.length * 8.5 + 12 ? KZ.esc(sn) : '') + '</span></button>';
    });
    tl.innerHTML = h;
    var chips = document.createElement('div'); chips.className = 'tabs'; chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'دوره‌های حکومت');
    KZ.caliphs.forEach(function (c, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tab'; b.setAttribute('data-i', i); b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span>' + KZ.esc(c.name) + '</span><em>' + KZ.fa(c.from) + ' تا ' + KZ.fa(c.to) + '</em>';
      chips.appendChild(b);
    });
    var key = document.createElement('p'); key.className = 'tl-key'; key.setAttribute('aria-hidden', 'true');
    key.innerHTML = '<span><i class="k-um"></i>امویان</span><span><i class="k-ab"></i>عباسیان</span>';
    card.parentNode.insertBefore(key, card);
    card.parentNode.insertBefore(chips, card);
    function both(c) {
      var a = Math.max(0, Math.min(c.to, Y_S_IMAM) - Math.max(c.from, Y_B_IMAM));
      var b = Math.max(0, Math.min(c.to, Y_S_END) - Math.max(c.from, Y_S_IMAM));
      var s = [];
      if (a) s.push(KZ.fa(a) + ' سال از امامت امام باقر');
      if (b) s.push(KZ.fa(b) + ' سال از امامت امام صادق');
      return s.length ? '، هم‌زمان با ' + s.join(' و ') : '';
    }
    function pick(i) {
      var c = KZ.caliphs[i];
      [].forEach.call(chips.children, function (b, k) { b.setAttribute('aria-pressed', k === i); });
      [].forEach.call(tl.querySelectorAll('.band'), function (b, k) { b.classList.toggle('on', k === i); });
      card.innerHTML = '<h3>' + KZ.esc(c.name) + '</h3><p class="cc-years">' + KZ.fa(c.from) + ' تا ' + KZ.fa(c.to) + ' قمری' + both(c) + '</p><p>' + KZ.esc(c.text) + '</p>';
      card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    }
    chips.addEventListener('click', function (e) { var b = e.target.closest('.tab'); if (b) pick(+b.getAttribute('data-i')); });
    tl.addEventListener('click', function (e) { var b = e.target.closest('.band'); if (b) pick(+b.getAttribute('data-i')); });
    pick(7);
    if ('IntersectionObserver' in window && !KZ.reduced) {
      var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { tl.classList.add('in'); o.disconnect(); } }, { threshold: 0.25 });
      o.observe(tl);
    } else tl.classList.add('in');
  })();

  /* ---------- زمانه‌ی عمودی (تلفن و تبلت) ----------
     سه ستون حاشیه (امام باقر، امام صادق، خلافت)، رویدادها با خطِ درجه، و مهری که سالِ نقطه‌ی خوانش را می‌نویسد.
     سال، میان نشانه‌های چیده‌شده درون‌یابی می‌شود تا مهر هنگام پایین رفتن مثل کیلومترشمار بچرخد. */
  (function vtimeline() {
    var root = $('#vtl'); if (!root) return;
    var cal = KZ.caliphs;
    var Y_FIRST = KZ.events[0].y, Y_LAST = Y_S_END;
    var evs = KZ.events.slice().sort(function (a, b) { return a.y - b.y; });
    function yrs(n) { return n === 1 ? 'یک سال' : KZ.fa(n) + ' سال'; }
    function evHtml(e) {
      var cls = 'vev' + (e.y === Y_B_IMAM || e.y === Y_S_IMAM ? ' vev-gold' : '') + (e.y === Y_LAST ? ' vev-end' : '') + (e.who ? ' vev-' + e.who : '');
      return '<div class="' + cls + '" data-y="' + e.y + '"><span class="vev-y">' + KZ.fa(e.y) + '</span><div class="vev-t"><b>' + KZ.esc(e.t) + '</b>' + (e.d ? '<span>' + KZ.esc(e.d) + '</span>' : '') + '</div></div>';
    }
    var h = '<p class="vtl-key" aria-hidden="true"><span><i class="k-b"></i>امام باقر</span><span><i class="k-s"></i>امام صادق</span><span><i class="k-cal"></i>امویان</span><span><i class="k-ab"></i>عباسیان</span><span><i class="k-gold"></i>دوره‌ی امامت</span></p>';
    h += '<div class="vtl-seal" aria-hidden="true"><div class="vs-y"><b id="vs-y">' + KZ.fa(Y_FIRST) + '</b><small>قمری</small></div><i class="vs-sep"></i><div class="vs-m"><p class="vs-c" id="vs-c"></p><p class="vs-a" id="vs-a1"></p><p class="vs-a" id="vs-a2"></p></div></div>';
    h += '<div class="vtl-main"><div class="vtl-spine" aria-hidden="true"><i class="sp sp-bl"></i><i class="sp sp-bi"></i><i class="sp sp-sl"></i><i class="sp sp-si"></i>';
    cal.forEach(function (c, i) { h += '<i class="sp sp-c sp-c' + i + '"></i>'; });
    h += '</div><div class="vtl-rail" aria-hidden="true"><i class="vtl-nib"></i></div><div class="vtl-body">';
    cal.forEach(function (c, i) {
      var d = c.to - c.from;
      var ob = Math.max(0, Math.min(c.to, Y_S_IMAM) - Math.max(c.from, Y_B_IMAM)), os = Math.max(0, Math.min(c.to, Y_S_END) - Math.max(c.from, Y_S_IMAM));
      var notes = [];
      if (ob) notes.push(yrs(ob) + ' از امامت امام باقر');
      if (os) notes.push(yrs(os) + ' از امامت امام صادق');
      var len = yrs(d) + ' (' + KZ.fa(c.from) + ' تا ' + KZ.fa(c.to) + ')' + (notes.length ? '؛ هم‌زمان با ' + notes.join(' و ') : '');
      h += '<section class="vch vch-' + i + '" aria-label="' + KZ.esc(c.name) + '"><header class="vch-h"><p class="vch-yrs">' + KZ.fa(c.from) + ' تا ' + KZ.fa(c.to) + ' قمری</p><h3>' + KZ.esc(c.name) + '</h3><p class="vch-len">' + len + '</p><p class="vch-t">' + KZ.esc(c.text) + '</p></header>';
      evs.filter(function (e) { return e.y >= c.from && (e.y < c.to || (i === cal.length - 1 && e.y <= c.to)); }).forEach(function (e) { h += evHtml(e); });
      h += '</section>';
    });
    h += '</div></div>';
    root.innerHTML = h;

    var elY = $('#vs-y'), elC = $('#vs-c'), elA1 = $('#vs-a1'), elA2 = $('#vs-a2');
    var main = $('.vtl-main', root), body = $('.vtl-body', root), chs = [].slice.call(root.querySelectorAll('.vch'));
    var spBL = $('.sp-bl', root), spBI = $('.sp-bi', root), spSL = $('.sp-sl', root), spSI = $('.sp-si', root);
    var spC = [].slice.call(root.querySelectorAll('.sp-c'));
    var anchors = [], chTop = [], bodyEnd = 0, evEl = {};

    function topOf(el) { var t = 0; while (el && el !== main) { t += el.offsetTop; el = el.offsetParent; } return t; }
    function dotY(el) { var n = el.querySelector('.vev-y'); return topOf(n) + n.offsetHeight * 0.52; }
    function box(el, a, b) { el.style.top = a.toFixed(1) + 'px'; el.style.height = Math.max(0, b - a).toFixed(1) + 'px'; }

    function measure() {
      anchors = []; chTop = [];
      [].forEach.call(root.querySelectorAll('.vev'), function (el) {
        var y = +el.getAttribute('data-y'); evEl[y] = el; anchors.push({ t: dotY(el), y: y });
      });
      chs.forEach(function (el, i) { var t = topOf(el.querySelector('.vch-h')); chTop.push(t); anchors.push({ t: t, y: cal[i].from }); });
      bodyEnd = topOf(body) + body.offsetHeight;
      anchors.push({ t: bodyEnd, y: cal[cal.length - 1].to });
      anchors.sort(function (a, b) { return a.t - b.t || a.y - b.y; });
      /* ستون امام باقر: عمر (هاشور) تا امامت (طلایی) تا رحلت */
      var tb0 = dotY(evEl[Y_B_BIRTH]), tb1 = dotY(evEl[Y_B_IMAM]), tb2 = dotY(evEl[Y_S_IMAM]);
      var ts0 = dotY(evEl[Y_S_BIRTH]), ts2 = dotY(evEl[Y_LAST]);
      box(spBL, tb0, tb1); box(spBI, tb1, tb2);
      box(spSL, ts0, tb2); box(spSI, tb2, ts2);
      chs.forEach(function (el, i) {
        box(spC[i], chTop[i] + 2, (i < chs.length - 1 ? chTop[i + 1] : bodyEnd) - 3);
      });
    }
    function yearAt(pos) {
      var a = anchors, n = a.length;
      if (!n) return Y_FIRST;
      if (pos <= a[0].t) return a[0].y;
      if (pos >= a[n - 1].t) return a[n - 1].y;
      for (var i = 0; i < n - 1; i++) {
        if (pos < a[i + 1].t) {
          var sp = a[i + 1].t - a[i].t;
          return a[i].y + (sp > 0 ? (a[i + 1].y - a[i].y) * (pos - a[i].t) / sp : 0);
        }
      }
      return a[n - 1].y;
    }
    function caliphAt(pos) {
      if (pos < chTop[0]) return -1;
      for (var i = chTop.length - 1; i >= 0; i--) if (pos >= chTop[i]) return i;
      return -1;
    }
    function ageLine(name, birth, imam, end, y, rahlat) {
      if (y < birth) return name + ': هنوز به دنیا نیامده';
      if (y > end) return name + ': ' + rahlat;
      return name + ': ' + (y === birth ? 'سال ولادت' : KZ.fa(y - birth) + ' ساله') + (y >= imam ? '، امام' : '');
    }

    var raf = 0, lastY = -1, lastC = -2;
    function update() {
      raf = 0;
      var r = root.getBoundingClientRect(), H = window.innerHeight;
      if (r.bottom < -60 || r.top > H + 60 || !anchors.length) return;
      var rm = main.getBoundingClientRect();
      var pos = H * 0.5 - rm.top;
      var p = Math.max(0, Math.min(1, pos / rm.height));
      main.style.setProperty('--p', (p * 100).toFixed(2) + '%');
      var y = Math.floor(yearAt(pos) + 0.001), ci = caliphAt(pos);
      if (y !== lastY) {
        lastY = y; elY.textContent = KZ.fa(y);
        elA1.textContent = ageLine('باقر', Y_B_BIRTH, Y_B_IMAM, 114, y, 'از دنیا رفته');
        elA2.textContent = ageLine('صادق', Y_S_BIRTH, Y_S_IMAM, Y_S_END, y, 'از دنیا رفته');
        elY.classList.remove('t'); void elY.offsetWidth; elY.classList.add('t');
      }
      if (ci !== lastC) { lastC = ci; elC.textContent = ci < 0 ? 'سال‌های نخست' : cal[ci].name; }
    }
    function queue() { if (!raf) raf = requestAnimationFrame(update); }
    function remeasure() { measure(); lastY = -1; lastC = -2; queue(); }

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', remeasure);
    if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(body);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
    remeasure();

    if ('IntersectionObserver' in window && !KZ.reduced) {
      var io2 = new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io2.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
      [].forEach.call(root.querySelectorAll('.vev, .vch-h'), function (el) { io2.observe(el); });
      root.classList.add('live');
    }
  })();

  /* ---------- دیباچه: همان متن کتاب، بی‌کم‌وکاست ---------- */
  (function preface() {
    var P = KZ.preface, body = $('#pf-body'), h = '';
    var n = P.length;
    P.forEach(function (t, i) {
      if (i < 2) h += '<p class="pf-inv">' + KZ.rich(t) + '</p>';
      else if (i >= n - 2) h += '<p class="pf-sig' + (i === n - 1 ? ' pf-name' : '') + '">' + KZ.rich(t) + '</p>';
      else h += '<p class="pf-p">' + KZ.rich(t) + '</p>';
    });
    body.innerHTML = h;
    /* جمله‌ی پایانی صفحه، از همان دیباچه */
    var k = P[2].indexOf('گیرد.'), q = k > -1 ? P[2].slice(0, k + 5) : P[2];
    $('#outro-q').innerHTML = KZ.rich(q);
  })();

  /* ---------- فهرست و جست‌وجو ---------- */
  (function index() {
    var box = $('#groups'), q = $('#q'), cnt = $('#finder-count');
    var html = '';
    function row(p) {
      var no = p.star ? '<svg class="r-star" viewBox="-100 -100 200 200" aria-hidden="true"><use href="#' + p.mark + '"/></svg>' : KZ.noLabel(p);
      return '<li data-q="' + KZ.esc(norm(p.name + ' ' + p.short + ' ' + p.tag + ' ' + p.life)) + '"><a class="row" href="#/p/' + p.id + '" data-go="' + p.id + '"><span class="r-no">' + no + '</span><span class="r-main"><b>' + KZ.esc(p.name) + '</b><small>' + KZ.esc(p.tag) + '</small></span></a></li>';
    }
    /* بخش یکم کتاب: خودِ دو امام */
    html += '<section class="grp grp-stars" data-cat="stars" style="--c:#9a7226"><header class="grp-h"><span class="grp-orb grp-duo"></span><h3>دو امام</h3><p>بخش یکم کتاب</p></header><ul class="rows">';
    KZ.imams.forEach(function (m) { html += row(m); });
    html += '</ul></section>';
    KZ.ordered.forEach(function (list, i) {
      var c = KZ.cats[i];
      html += '<section class="grp" data-cat="' + c.id + '" style="--c:' + c.color + '"><header class="grp-h"><span class="grp-orb' + (c.ring ? ' ring' : '') + '"></span><h3>' + KZ.esc(c.name) + '</h3><p>' + KZ.esc(c.note) + '<em>' + KZ.fa(list.length) + ' نفر</em></p></header>';
      /* مقدمه‌ی بخش، اگر کتاب برایش نوشته باشد (بخش بانوان) */
      var pi = KZ.partIntro && KZ.partIntro[c.id];
      if (pi && pi.length) {
        html += '<details class="part-intro"><summary><span>مقدمه‌ی بخش ' + KZ.esc(c.name) + '</span></summary><div class="pi-in">' +
          pi.map(function (s) { return '<article class="sec"><h4 class="pi-t">' + KZ.esc(s.t) + '</h4>' + KZ.sectionHTML(s) + '</article>'; }).join('') +
          '</div></details>';
      }
      html += '<ul class="rows">';
      list.forEach(function (p) { html += row(p); });
      html += '</ul></section>';
    });
    box.innerHTML = html;
    box.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-go]'); if (!a) return; e.preventDefault();
      var r = a.getBoundingClientRect();
      KZ.openDossier(a.getAttribute('data-go'), { x: Math.min(Math.max(e.clientX, 0), innerWidth), y: r.top + r.height / 2, el: a });
    });
    function norm(s) {
      return s.replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[ً-ٰٟ‌‏‎]/g, '')
        .replace(/ۀ/g, 'ه').replace(/[ةۃ]/g, 'ه').replace(/[أإآ]/g, 'ا').replace(/\s+/g, ' ').toLowerCase().trim();
    }
    var rows = [].slice.call(box.querySelectorAll('li[data-q]')), grps = [].slice.call(box.querySelectorAll('.grp'));
    function filter() {
      var s = norm(q.value), n = 0;
      rows.forEach(function (li) { var ok = !s || li.getAttribute('data-q').indexOf(s) > -1; li.hidden = !ok; if (ok) n++; });
      grps.forEach(function (g) { g.hidden = !!s && !g.querySelector('li:not([hidden])'); });
      cnt.textContent = s ? (n ? KZ.fa(n) + ' نتیجه' : 'نتیجه‌ای پیدا نشد. بخشی از نام را بنویسید، مثلاً «زراره».') : '';
    }
    q.addEventListener('input', filter);
  })();

  /* ---------- منابع ---------- */
  (function sources() {
    var S = KZ.sources || [];
    $('#src-n').textContent = KZ.fa(S.length) + ' منبع';
    $('#src-list').innerHTML = S.map(function (t) { return '<li>' + KZ.esc(t) + '</li>'; }).join('');
  })();

  /* ---------- پیوندهای درون‌متنی در همه‌جا ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.xref'); if (!a || a.closest('#dossier')) return;
    e.preventDefault(); KZ.openDossier(a.getAttribute('data-go'), { x: e.clientX, y: e.clientY, el: a });
  });

  /* ---------- مسیریابی با hash ---------- */
  function route() {
    var h = location.hash, m = h.match(/^#\/p\/([a-z-]+)/);
    if (m && KZ.byId[m[1]]) KZ.openDossier(m[1], null);
    else if (KZ.dossierIsOpen()) KZ.closeDossier();
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('popstate', route);
  window.addEventListener('kz-route', route);
  route();
})();
