/* التحليلات وسجل النشاط — عرض وقراءة أرقام الشغل الحقيقية */
(function () {
  var A = window.App, ICON = A.ICON, DAY = 86400000;

  /* ---------- أدوات ---------- */
  function startOfDay(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function monthNames() { return ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']; }
  function mShort(d) { return monthNames()[d.getMonth()].slice(0, 4).replace(/[ً-ْ]/g, ''); }
  function dLabel(d) { return d.getDate() + '/' + (d.getMonth() + 1); }

  function buckets(p) {
    var out = [], i, d, now = new Date();
    if (p === 'day') {
      for (i = 13; i >= 0; i--) { d = new Date(startOfDay(now) - i * DAY); out.push({ l: dLabel(d), from: d.getTime(), to: d.getTime() + DAY }); }
    } else if (p === 'week') {
      var ws = startOfDay(now) - ((now.getDay() + 1) % 7) * DAY;
      for (i = 9; i >= 0; i--) { var f = ws - i * 7 * DAY; out.push({ l: dLabel(new Date(f)), from: f, to: f + 7 * DAY }); }
    } else if (p === 'month') {
      for (i = 5; i >= 0; i--) {
        var s = new Date(now.getFullYear(), now.getMonth() - i, 1);
        out.push({ l: mShort(s), from: s.getTime(), to: new Date(s.getFullYear(), s.getMonth() + 1, 1).getTime() });
      }
    } else {
      for (i = 0; i < 12; i++) {
        var s2 = new Date(now.getFullYear(), i, 1);
        out.push({ l: mShort(s2), from: s2.getTime(), to: new Date(now.getFullYear(), i + 1, 1).getTime() });
      }
    }
    return out;
  }
  function inB(b, t) { var x = new Date(t).getTime(); return x >= b.from && x < b.to; }
  function niceMax(m) {
    if (m <= 4) return 4;
    var p = Math.pow(10, Math.floor(Math.log(m) / Math.LN10)), n = m / p;
    var f = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return f * p;
  }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }

  /* ---------- رسم ---------- */
  function chart(cfg) {
    var w = 640, h = cfg.h || 210, P = { t: 14, r: 40, b: 26, l: 10 };
    var labels = cfg.labels, n = labels.length || 1;
    var all = [];
    cfg.series.forEach(function (s) { all = all.concat(s.v); });
    var maxY = niceMax(Math.max.apply(null, all.concat([1])));
    var iw = w - P.l - P.r, ih = h - P.t - P.b;
    function X(i) { return P.l + (n === 1 ? iw / 2 : iw * i / (n - 1)); }
    function Y(v) { return P.t + ih - ih * (v / maxY); }
    var g = '', i;
    for (i = 0; i <= 4; i++) {
      var y = P.t + ih * i / 4, val = Math.round(maxY * (4 - i) / 4);
      g += '<line class="grid" x1="' + P.l + '" x2="' + (w - P.r) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>' +
        '<text class="axis" x="' + (w - 4) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end">' + val + '</text>';
    }
    var step = Math.ceil(n / 8), xl = '';
    labels.forEach(function (l, k) {
      if (k % step === 0 || k === n - 1) xl += '<text class="axis" x="' + X(k).toFixed(1) + '" y="' + (h - 6) + '" text-anchor="middle">' + l + '</text>';
    });
    var body = '';
    cfg.series.forEach(function (s, si) {
      var pts = s.v.map(function (v, k) { return [X(k), Y(v)]; });
      if (s.fill) {
        var d = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' L') +
          ' L' + X(n - 1).toFixed(1) + ',' + (P.t + ih) + ' L' + X(0).toFixed(1) + ',' + (P.t + ih) + ' Z';
        body += '<path class="ar" d="' + d + '"/>';
      }
      body += '<path class="' + (s.cls || 'ln') + '" d="M' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' L') + '"/>';
      if (s.dots) pts.forEach(function (p, k) {
        if (k === pts.length - 1 || k === 0) body += '<circle class="pt" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.2"/>';
      });
    });
    return '<svg class="anchart" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" role="img">' +
      '<defs><linearGradient id="anfill" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#2B5C8A" stop-opacity=".22"/><stop offset="100%" stop-color="#2B5C8A" stop-opacity="0"/></linearGradient></defs>' +
      g + xl + body + '</svg>';
  }

  function spark(vals) {
    var w = 120, h = 26, max = Math.max.apply(null, vals.concat([1])), min = Math.min.apply(null, vals);
    var rng = (max - min) || 1;
    var pts = vals.map(function (v, i) { return [(w * i / Math.max(vals.length - 1, 1)).toFixed(1), (h - 2 - (h - 4) * (v - min) / rng).toFixed(1)]; });
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' +
      '<path d="M' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' L') + '" fill="none" stroke="#3E7CB1" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  }

  function bars(items, total) {
    if (!items.length) return '<div class="anempty"><b>مفيش بيانات في الفترة دي</b><p>جرّب توسّع الفترة أو غيّر الفلتر</p></div>';
    var mx = Math.max.apply(null, items.map(function (x) { return x.v; })) || 1;
    return '<div class="anbars">' + items.map(function (x) {
      return '<div class="anbar"><span class="lb" title="' + A.esc(x.t) + '">' + A.esc(x.t) + '</span>' +
        '<span class="tr"><i style="width:' + Math.max(2, Math.round(x.v / mx * 100)) + '%"></i></span>' +
        '<span class="vl num">' + x.v + '<em>' + pct(x.v, total) + '%</em></span></div>';
    }).join('') + '</div>';
  }

  function countBy(list, key) {
    var m = {}, out = [];
    list.forEach(function (o) { var k = typeof key === 'function' ? key(o) : o[key]; m[k] = (m[k] || 0) + 1; });
    Object.keys(m).forEach(function (k) { out.push({ t: k, v: m[k] }); });
    out.sort(function (a, b) { return b.v - a.v; });
    return out;
  }

  window.An = { buckets: buckets, inB: inB, chart: chart, bars: bars, countBy: countBy, pct: pct, spark: spark, mShort: mShort, startOfDay: startOfDay };
})();

/* ================= التحليلات ================= */
(function () {
  var A = window.App, An = window.An, ICON = A.ICON;
  var PERIODS = [['day', 'يومي'], ['week', 'أسبوعي'], ['month', 'شهري'], ['year', 'سنوي']];
  var FUNNEL = [['new', 'جديد'], ['follow', 'متابعة'], ['interest', 'مهتم'], ['visit', 'معاينة'],
    ['quote', 'عرض سعر'], ['nego', 'تفاوض'], ['book', 'حجز'], ['contract', 'تعاقد'], ['won', 'مقفول']];

  function kpi(k, v, unit, d, sparkVals) {
    return '<div class="ank"><div class="k">' + k + '</div><div class="v num">' + v + (unit ? '<small>' + unit + '</small>' : '') + '</div>' +
      (d || '') + (sparkVals ? An.spark(sparkVals) : '') + '</div>';
  }
  function delta(cur, prev, invert) {
    if (!prev && !cur) return '<div class="d">مفيش حركة في الفترة دي</div>';
    var diff = cur - prev, up = diff >= 0, p = prev >= 5 ? Math.round(Math.abs(diff) / prev * 100) : 0;
    var cls = (up ? 'up' : 'dn');
    if (invert) cls = up ? 'dn' : 'up';
    return '<div class="d ' + cls + '">' + (up ? '▲' : '▼') + ' <b class="num">' + (diff > 0 ? '+' : '') + diff + '</b> عن السابق' +
      (p && p < 100 ? ' <span class="num">(' + p + '%)</span>' : '') + '</div>';
  }

  function view() {
    var p = A.state.anp || 'week';
    var bs = An.buckets(p), from = bs[0].from, to = bs[bs.length - 1].to, span = to - from;
    var leads = A.scope(), ids = {};
    leads.forEach(function (l) { ids[l.id] = 1; });
    var acts = A.DB.activities.filter(function (a) { return ids[a.leadId]; });
    var inP = function (t) { var x = new Date(t).getTime(); return x >= from && x < to; };
    var inPrev = function (t) { var x = new Date(t).getTime(); return x >= from - span && x < from; };
    var leadsP = leads.filter(function (l) { return inP(l.createdAt); });
    var leadsPrev = leads.filter(function (l) { return inPrev(l.createdAt); });
    var actsP = acts.filter(function (a) { return inP(a.at); });
    var calls = actsP.filter(function (a) { return a.type === 'call'; }).length;
    var wa = actsP.filter(function (a) { return a.type === 'whatsapp'; }).length;
    var vis = actsP.filter(function (a) { return a.type === 'visit'; }).length;
    var deals = A.scopedDeals();
    var wonP = deals.filter(function (d) { return d.status === 'won' && d.closedAt && inP(d.closedAt); });
    var wonAll = deals.filter(function (d) { return d.status === 'won'; });
    var conv = An.pct(wonAll.length, leads.length);
    var val = wonP.reduce(function (a, d) { return a + (d.value || 0); }, 0);
    var prevCalls = acts.filter(function (a) { return a.type === 'call' && inPrev(a.at); }).length;
    var sLeads = bs.map(function (b) { return leads.filter(function (l) { return An.inB(b, l.createdAt); }).length; });
    var sCalls = bs.map(function (b) { return acts.filter(function (a) { return a.type === 'call' && An.inB(b, a.at); }).length; });

    var head = '<div class="anhead"><div><div class="tt">التحليلات</div>' +
      '<div class="ss">حركة الليدز والنشاط والتحويل — ' + (A.ME.role === 'manager' ? 'كل الفريق' : 'نطاقك') + '</div></div>' +
      '<div class="sp"><div class="seg">' + PERIODS.map(function (x) {
        return '<button class="' + (p === x[0] ? 'on' : '') + '" data-act="anp" data-v="' + x[0] + '">' + x[1] + '</button>';
      }).join('') + '</div></div></div>';

    var kpis = '<div class="ankpis">' +
      kpi('ليدز جديدة', leadsP.length, '', delta(leadsP.length, leadsPrev.length), sLeads) +
      kpi('مكالمات', calls, '', delta(calls, prevCalls), sCalls) +
      kpi('رسائل واتساب', wa, '', '<div class="d">' + An.pct(wa, calls + wa + vis) + '% من إجمالي التواصل</div>') +
      kpi('زيارات ومعاينات', vis, '', '<div class="d">' + An.pct(vis, leadsP.length || 1) + '% من الليدز الجديدة</div>') +
      kpi('معدل التحويل', conv, '%', '<div class="d">' + wonAll.length + ' صفقة مقفولة من ' + leads.length + ' ليد</div>') +
      '</div>';

    var trend = '<div class="ancard"><div class="h"><span class="t">حركة الليدز والمكالمات</span>' +
      '<span class="s">' + (p === 'day' ? 'آخر 14 يوم' : p === 'week' ? 'آخر 10 أسابيع' : p === 'month' ? 'آخر 6 شهور' : 'السنة الحالية') + '</span>' +
      '<span class="m num">' + leadsP.length + ' ليد · ' + calls + ' مكالمة</span></div>' +
      '<div class="anlegend"><span><i style="background:#2B5C8A"></i>ليدز جديدة</span>' +
      '<span><i style="background:#9AA6B4"></i>مكالمات</span></div>' +
      An.chart({ labels: bs.map(function (b) { return b.l; }), series: [{ v: sLeads, fill: true, dots: true }, { v: sCalls, cls: 'ln2' }] }) +
      '</div>';

    var bySource = An.countBy(leadsP, 'source');
    var srcCard = '<div class="ancard"><div class="h"><span class="t">الليدز حسب المصدر</span>' +
      '<span class="m num">' + leadsP.length + '</span></div>' + An.bars(bySource, leadsP.length) + '</div>';

    var byProject = An.countBy(leadsP, 'project');
    var byInterest = An.countBy(leadsP, 'interest');
    var projCard = '<div class="ancard"><div class="h"><span class="t">الليدز حسب المشروع</span>' +
      '<span class="m num">' + leadsP.length + '</span></div>' + An.bars(byProject, leadsP.length) +
      '<div class="sub-h">حسب نوع الوحدة المطلوبة</div>' + An.bars(byInterest, leadsP.length) + '</div>';

    /* قمع التحويل */
    var order = FUNNEL.map(function (f) { return f[0]; });
    var idx = {};
    leads.forEach(function (l) {
      var i = order.indexOf(l.status);
      if (i >= 0) { for (var k = 0; k <= i; k++) idx[order[k]] = (idx[order[k]] || 0) + 1; }
    });
    var funnel = '<div class="ancard"><div class="h"><span class="t">قمع التحويل</span><span class="s">من الليد للمقفول</span></div>' +
      '<div class="anfunnel">' + FUNNEL.map(function (f, i) {
        var c = idx[f[0]] || 0, prev = i ? (idx[FUNNEL[i - 1][0]] || 0) : c;
        var step = i ? An.pct(c, prev) : 100;
        var w = Math.max(6, An.pct(c, idx['new'] || 1));
        return '<div class="anstep" data-act="wstage" data-v="' + f[0] + '" style="cursor:pointer" title="اعرض ليدز مرحلة ' + f[1] + '"><span class="sn">' + f[1] + '</span>' +
          '<span class="sb"><i style="width:' + w + '%"></i><b class="num">' + c + '</b></span>' +
          '<span class="cv num">' + (i ? '<b>' + step + '%</b> تحويل' : 'البداية') + '</span></div>';
      }).join('') + '</div></div>';

    /* أداء الفريق */
    var users = A.scopedUsers().filter(function (u) { return u.role !== 'manager'; });
    var rows = users.map(function (u) {
      var ul = leads.filter(function (l) { return l.ownerId === u.id; });
      var up = ul.filter(function (l) { return inP(l.createdAt); });
      var ua = actsP.filter(function (a) { return a.by === u.id; });
      var uw = wonAll.filter(function (d) { var l = A.leadOf(d.leadId); return l && l.ownerId === u.id; });
      return {
        u: u, leads: up.length, all: ul.length,
        calls: ua.filter(function (a) { return a.type === 'call'; }).length,
        wa: ua.filter(function (a) { return a.type === 'whatsapp'; }).length,
        vis: ua.filter(function (a) { return a.type === 'visit'; }).length,
        won: uw.length, conv: An.pct(uw.length, ul.length)
      };
    }).sort(function (a, b) { return (b.calls + b.wa + b.vis) - (a.calls + a.wa + a.vis); });

    var team = '<div class="ancard"><div class="h"><span class="t">أداء الفريق</span><span class="s">النشاط في الفترة المختارة</span></div>' +
      '<div class="tblwrap" style="margin:12px -18px -16px"><table class="tbl keephead"><thead><tr>' +
      '<th>الموظف</th><th class="n">ليدز</th><th class="n">مكالمات</th><th class="n">واتساب</th><th class="n">زيارات</th><th class="n">مقفول</th><th class="n">التحويل</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr data-act="team-open" data-v="' + r.u.id + '" style="cursor:pointer" title="ليدز ' + A.esc(r.u.name) + '"><td class="who"><div class="who2"><span class="av sm">' + A.esc(A.initials(r.u.name)) + '</span>' +
          '<span class="nm2">' + A.esc(r.u.name) + '<i class="mut">' + A.esc(A.roleName(r.u.role)) + '</i></span></div></td>' +
          '<td class="n num">' + r.leads + '</td><td class="n num">' + r.calls + '</td><td class="n num">' + r.wa + '</td>' +
          '<td class="n num">' + r.vis + '</td><td class="n num">' + r.won + '</td><td class="n num">' + r.conv + '%</td></tr>';
      }).join('') + '</tbody></table></div></div>';

    /* نشاط الفريق اليومي */
    var days = [];
    for (var i = 6; i >= 0; i--) { var d0 = An.startOfDay(Date.now() - i * 86400000); days.push({ t: d0, l: ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'][new Date(d0).getDay()] }); }
    var cells = [], mx = 1;
    users.forEach(function (u) {
      var row = days.map(function (d) {
        var c = acts.filter(function (a) { return a.by === u.id && new Date(a.at).getTime() >= d.t && new Date(a.at).getTime() < d.t + 86400000 && (a.type === 'call' || a.type === 'whatsapp' || a.type === 'visit'); }).length;
        if (c > mx) mx = c;
        return c;
      });
      cells.push({ u: u, row: row });
    });
    function hcls(c) { if (!c) return 'z'; var r = c / mx; return r > .75 ? 'h4' : r > .5 ? 'h3' : r > .25 ? 'h2' : 'h1'; }
    var heat = '<div class="ancard"><div class="h"><span class="t">نشاط الفريق اليومي</span><span class="s">مكالمات + واتساب + زيارات</span></div>' +
      '<table class="anheat"><thead><tr><th class="nm">الموظف</th>' + days.map(function (d) { return '<th>' + d.l + '</th>'; }).join('') + '</tr></thead><tbody>' +
      cells.map(function (c) {
        return '<tr><th class="nm">' + A.esc(c.u.name.split(' ')[0]) + '</th>' + c.row.map(function (v) {
          return '<td class="' + hcls(v) + '">' + (v || '—') + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';

    var body = head + kpis + '<div class="angrid">' + trend + srcCard + '</div>' +
      '<div class="angrid g2">' + projCard + funnel + '</div>' +
      team + '<div style="height:14px"></div>' + heat;
    return A.shell('التحليلات', 'أرقام الفريق', body, 'analytics');
  }
  window.An.view = view;
})();

/* ================= سجل النشاط ================= */
(function () {
  var A = window.App, An = window.An;
  var TYPES = [['all', 'الكل'], ['call', 'مكالمات'], ['whatsapp', 'واتساب'], ['visit', 'معاينات'], ['note', 'ملاحظات'], ['create', 'إنشاء'], ['assign', 'توزيع'], ['followup', 'متابعات']];
  var TN = { call: 'مكالمة', whatsapp: 'واتساب', visit: 'معاينة', note: 'ملاحظة', create: 'إنشاء', assign: 'توزيع', followup: 'متابعة', update: 'تعديل' };
  var CLS = { call: 'aub-call', whatsapp: 'aub-wa', visit: 'aub-visit', note: 'aub-note', create: 'aub-create', assign: 'aub-assign', followup: 'aub-followup', update: 'aub-note' };

  function dayLabel(t) {
    var d = An.startOfDay(t), today = An.startOfDay(Date.now());
    if (d === today) return 'اليوم';
    if (d === today - 86400000) return 'أمس';
    var x = new Date(d);
    return A.weekdayAr(x) + '، ' + x.getDate() + ' ' + A.monthAr(x) + ' ' + x.getFullYear();
  }

  function view() {
    var st = A.state.au || (A.state.au = { who: 'all', type: 'all', n: 40 });
    var leads = A.scope(), ids = {}, leadMap = {};
    leads.forEach(function (l) { ids[l.id] = 1; leadMap[l.id] = l; });
    var all = A.DB.activities.filter(function (a) { return ids[a.leadId]; })
      .sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
    var list = all.filter(function (a) {
      return (st.type === 'all' || a.type === st.type) && (st.who === 'all' || a.by === st.who);
    });
    var shown = list.slice(0, st.n);
    var users = A.DB.users;

    var head = '<div class="anhead"><div><div class="tt">سجل النشاط</div>' +
      '<div class="ss">مين عمل إيه وامتى — ' + list.length + ' حركة مسجلة</div></div>' +
      '<div class="sp"><div class="seg">' + TYPES.slice(0, 4).map(function (t) {
        return '<button class="' + (st.type === t[0] ? 'on' : '') + '" data-act="autype" data-v="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div></div></div>';

    var filters = '<div class="aufilters">' +
      '<select class="sel" data-act="auwho"><option value="all">كل الفريق</option>' +
      users.map(function (u) { return '<option value="' + u.id + '"' + (st.who === u.id ? ' selected' : '') + '>' + A.esc(u.name) + '</option>'; }).join('') +
      '</select>' +
      '<div class="chips">' + TYPES.slice(4).map(function (t) {
        return '<button class="chip ' + (st.type === t[0] ? 'on' : '') + '" data-act="autype" data-v="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div>' +
      '<span class="mut" style="font-size:11.5px">' + (st.who === 'all' ? 'كل الفريق' : A.esc((A.userOf(st.who) || {}).name || '')) + ' · ' + list.length + ' حركة</span></div>';

    var body = '', curDay = null, cnt = 0, dayRows = '';
    function flush() {
      if (dayRows) body += '<div class="auday">' + dayLabel(curDay) + '<span class="c num">' + cnt + ' حركة</span></div>' + dayRows;
      dayRows = ''; cnt = 0;
    }
    shown.forEach(function (a) {
      var d = An.startOfDay(a.at);
      if (curDay !== d) { flush(); curDay = d; }
      cnt++;
      var u = A.userOf(a.by) || { name: '—' };
      var l = leadMap[a.leadId] || { id: a.leadId, name: '—' };
      var txt = (a.text || '').replace(/\s+/g, ' ');
      if (txt.length > 90) txt = txt.slice(0, 90) + '…';
      dayRows += '<div class="aurow"><span class="tm num">' + A.fmtTime(a.at) + '</span>' +
        '<span class="who"><span class="av">' + A.esc(A.initials(u.name)) + '</span><b>' + A.esc(u.name) + '</b></span>' +
        '<span class="act"><span class="aubadge ' + (CLS[a.type] || 'aub-note') + '"><i></i>' + (TN[a.type] || a.type) + '</span></span>' +
        '<span class="tg"><a data-act="go" data-go="#/lead/' + A.esc(l.id) + '">' + A.esc(l.name) + '</a>' +
          (l.phone ? '<button class="ibtn xs" data-act="call" data-phone="' + A.esc(l.phone) + '" title="اتصال">' + A.ICON.phone + '</button>' +
            '<button class="ibtn xs" data-act="wa" data-phone="' + A.esc(l.phone) + '" title="واتساب">' + A.ICON.chat + '</button>' : '') + '</span>' +
        '<span class="dt">' + A.esc(txt) + '</span></div>';
    });
    flush();

    if (!list.length) body = '<div class="anempty"><div class="ic">' + A.ICON.list + '</div><b>مفيش حركة بالفلتر ده</b><p>جرّب تغيّر الشخص أو النوع، أو ارجع للكل</p></div>';

    var more = list.length > shown.length ?
      '<div class="aumore"><button class="btn sm" data-act="aumore">عرض ' + Math.min(40, list.length - shown.length) + ' حركة أقدم</button></div>' : '';

    return A.shell('سجل النشاط', 'كل حركة على الليدز', head + filters + '<div class="auwrap">' + body + more + '</div>', 'audit');
  }
  window.An.audit = view;
})();
