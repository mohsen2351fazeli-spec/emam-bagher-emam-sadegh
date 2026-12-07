/* ابزارهای مشترک */
(function () {
  'use strict';

  KZ.byId = {};
  KZ.imams.forEach(function (p) { KZ.byId[p.id] = p; });
  KZ.people.forEach(function (p) { KZ.byId[p.id] = p; });
  KZ.all = KZ.imams.concat(KZ.people);

  KZ.catById = {};
  KZ.cats.forEach(function (c) { KZ.catById[c.id] = c; });
  KZ.imams.forEach(function (m) { KZ.catById[m.id] = { id: m.id, name: 'ستاره‌ی منظومه', color: m.color, note: '' }; });

  KZ.reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  KZ.esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };

  /* تیره‌کردن یک رنگ هگز */
  KZ.shade = function (hex, f) {
    var h = hex.replace('#', '');
    var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    function m(v) { return Math.max(0, Math.min(255, Math.round(v * f))); }
    return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')';
  };
  KZ.rgba = function (hex, a) {
    var h = hex.replace('#', '');
    return 'rgba(' + parseInt(h.substr(0, 2), 16) + ',' + parseInt(h.substr(2, 2), 16) + ',' + parseInt(h.substr(4, 2), 16) + ',' + a + ')';
  };

  /* **درشت**، ⟦صلوات⟧ به حروف ریز، و [[id|پیوند]] */
  KZ.rich = function (s) {
    var out = KZ.esc(s);
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/⟦([^⟧]+)⟧/g, '<small class="hon">$1</small>');
    out = out.replace(/\[\[([a-z-]+)\|([^\]]+)\]\]/g, function (m, id, t) {
      var p = KZ.byId[id];
      if (!p) return t;
      var c = KZ.catById[p.cat].color;
      return '<a class="xref" href="#/p/' + id + '" data-go="' + id + '" style="--c:' + c + '">' + t + '</a>';
    });
    return out;
  };

  KZ.ease = {
    out: function (t) { return 1 - Math.pow(1 - t, 3); },
    inOut: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    soft: function (t) { return 1 - Math.pow(1 - t, 4); }
  };
  KZ.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  /* شماره‌ی نمایشی در فهرست */
  KZ.noLabel = function (p) { return p.star ? '' : KZ.fa(p.no); };

  /* ترتیب فهرست‌ها: به ترتیب بخش‌های کتاب */
  KZ.ordered = KZ.cats.map(function (c) {
    return KZ.people.filter(function (p) { return p.cat === c.id; });
  });
  KZ.flat = [].concat.apply([], KZ.ordered);

  KZ.isNarrow = function () { return window.innerWidth < 900; };
})();
