/* الشاشات */
(function () {
  var A = window.App;
  var ICON = A.ICON;

  function statusBadge(id) {
    var s = A.statusOf(id);
    var cls = s.kind === 'won' ? 'b-won' : s.kind === 'lost' ? 'b-lost'
      : (s.id === 'new' ? 'b-new' : s.id === 'visit' ? 'b-visit'
        : (s.id === 'quote' || s.id === 'nego' || s.id === 'book' || s.id === 'contract') ? 'b-quote' : 'b-follow');
    return '<span class="badge ' + cls + '">' + A.esc(s.name) + '</span>';
  }
  function nextLabel(l) {
    if (!l.nextAt) return '<span class="late">بدون متابعة</span>';
    var t = new Date(l.nextAt).getTime();
    if (t < Date.now()) {
      var mins = Math.round((Date.now() - t) / 60000);
      var dd = Math.round(mins / 1440);
      var d = mins < 60 ? mins + ' د' : mins < 1440 ? Math.round(mins / 60) + ' س' : dd === 1 ? 'يوم' : dd === 2 ? 'يومين' : dd <= 10 ? dd + ' أيام' : dd + ' يوم';
      return '<span class="late">متأخرة ' + d + '</span>';
    }
    return A.relDay(l.nextAt) + ' ' + A.fmtTime(l.nextAt);
  }
  function matchLead(l, q, f) {
    var open = A.statusOf(l.status).kind === 'open';
    if (f === 'nofollow' && !(open && !l.nextAt)) return false;
    if (f === 'unassigned' && l.ownerId) return false;
    if (f === 'late' && !A.overdue(l)) return false;
    if (f === 'today') {
      if (!l.nextAt || !open) return false;
      var t = new Date(l.nextAt).getTime();
      if (t > A.todayEnd()) return false;
      if (t < new Date().setHours(0, 0, 0, 0) && !A.overdue(l)) return false;
    }
    if (q) {
      var s = (l.name + ' ' + l.phone + ' ' + (l.phone2 || '') + ' ' + l.project + ' ' + l.interest + ' ' + l.source + ' ' + (l.campaign || '')).toLowerCase();
      if (s.indexOf(q.toLowerCase()) < 0) return false;
    }
    return true;
  }
  function kv(k, v) { return '<div><div class="k">' + k + '</div><div class="v">' + v + '</div></div>'; }
  function actName(t) {
    return ({ call: 'مكالمة', whatsapp: 'واتساب', visit: 'معاينة', note: 'ملاحظة', status: 'تغيير حالة', create: 'إنشاء ليد', followup: 'متابعة', deal: 'صفقة', assign: 'تعيين' })[t] || t;
  }

  /* ---------- login ---------- */
  function viewLogin() {
    return '<div class="login"><div class="box">' +
      '<div class="logo"><div class="mark">ع</div><div class="bt" style="font-size:16px">عقاري CRM</div></div>' +
      '<div class="demoflag">نموذج تجريبي — كل الأسماء والأرقام وهمية</div>' +
      '<h1>ادخل كواحد من الفريق</h1>' +
      '<div class="sub">نسخة تجريبية ببيانات وهمية — اختر مين إنت وشوف فرق الصلاحيات</div>' +
      A.DB.users.map(function (x) {
        return '<button class="ucard" data-act="login" data-uid="' + x.id + '">' +
          '<div class="avatar">' + A.esc(A.initials(x.name)) + '</div>' +
          '<div><div class="nm">' + A.esc(x.name) + '</div><div class="rl">' + A.roleName(x.role) +
          (x.team ? ' · ' + (x.team === 'A' ? 'فريق ١' : 'فريق ٢') : ' · كل الفرق') + '</div></div>' +
          '<div class="go"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 3l4 4-4 4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
          '</button>';
      }).join('') +
      '<div class="note">كل الأسماء والأرقام والصفقات هنا مخترعة للعرض فقط.<br>مفيش أي بيانات من أي شركة حقيقية.</div>' +
      '</div></div>';
  }

  /* ---------- workspace ---------- */
  function advCount() {
    var a = A.state.adv, n = 0;
    ['status', 'owner', 'source', 'project', 'interest', 'tag', 'city', 'creator', 'campaign', 'quality', 'ctype', 'category'].forEach(function (k) { n += (a[k] || []).length; });
    if (a.rating) n++;
    if (a.period !== 'all') n++;
    if (a.activity && a.activity !== 'all') n++;
    if (a.due && a.due !== 'all') n++;
    Object.keys(a.flags || {}).forEach(function (k) { if (a.flags[k]) n++; });
    return n;
  }
  function matchAdv(l) {
    var a = A.state.adv, d = new Date(l.createdAt).getTime(), now = Date.now();
    if (a.status.length && a.status.indexOf(l.status) < 0) return false;
    if (a.owner.length && a.owner.indexOf(l.ownerId) < 0) return false;
    if (a.source.length && a.source.indexOf(l.source) < 0) return false;
    if (a.project.length && a.project.indexOf(l.project) < 0) return false;
    if (a.interest.length && a.interest.indexOf(l.interest) < 0) return false;
    if (a.tag.length && !(l.tags || []).some(function (t) { return a.tag.indexOf(t) >= 0; })) return false;
    if (a.rating && (l.rating || 0) < a.rating) return false;
    if ((a.city || []).length && a.city.indexOf(l.city) < 0) return false;
    if ((a.creator || []).length && a.creator.indexOf(l.creatorId) < 0) return false;
    if ((a.campaign || []).length && a.campaign.indexOf(l.campaign) < 0) return false;
    if ((a.quality || []).length && a.quality.indexOf(l.quality) < 0) return false;
    if ((a.ctype || []).length && a.ctype.indexOf(l.customerType) < 0) return false;
    if ((a.category || []).length && a.category.indexOf(l.category) < 0) return false;
    if (a.activity && a.activity !== 'all') {
      var la = l.lastCallAt ? new Date(l.lastCallAt).getTime() : 0;
      var alim = a.activity === 'none' ? 0 : Date.now() - Number(a.activity) * 86400000;
      if (a.activity === 'none') { if (la) return false; } else if (la < alim) return false;
    }
    if (a.due && a.due !== 'all') {
      if (!l.nextAt) { if (a.due !== 'none') return false; }
      else {
        var nd = new Date(l.nextAt).getTime(), te = A.todayEnd();
        if (a.due === 'late' && nd >= Date.now()) return false;
        if (a.due === 'today' && (nd < Date.now() || nd > te)) return false;
        if (a.due === 'tomorrow' && (nd <= te || nd > te + 86400000)) return false;
        if (a.due === 'week' && (nd <= te || nd > te + 7 * 86400000)) return false;
        if (a.due === 'none') return false;
      }
    }
    if (a.period !== 'all') {
      var lim = a.period === 'today' ? new Date().setHours(0, 0, 0, 0) : now - Number(a.period) * 86400000;
      if (d < lim) return false;
    }
    var f = a.flags || {};
    if (f.nofollow && !(A.statusOf(l.status).kind === 'open' && !l.nextAt)) return false;
    if (f.late && !A.overdue(l)) return false;
    if (f.today && !(l.nextAt && new Date(l.nextAt).getTime() <= A.todayEnd())) return false;
    if (f.deal && !l.dealId) return false;
    return true;
  }
  function uniq(arr) { var o = {}, r = []; arr.forEach(function (x) { if (x && !o[x]) { o[x] = 1; r.push(x); } }); return r; }
  function filterPanel() {
    if (!A.state.advOpen) return '';
    var a = A.state.adv;
    function grp(title, items, key) {
      return '<div class="pgroup"><div class="gt">' + title + '</div><div class="pchips">' + items.map(function (it) {
        var on = a[key].indexOf(it.v) >= 0;
        return '<button class="pchip ' + (on ? 'on' : '') + '" data-act="advt" data-k="' + key + '" data-v="' + A.esc(it.v) + '">' + A.esc(it.t) + '</button>';
      }).join('') + '</div></div>';
    }
    var statuses = A.DB.statuses.map(function (s) { return { v: s.id, t: s.name }; });
    var owners = A.scopedUsers().filter(function (u) { return u.role !== 'manager'; }).map(function (u) { return { v: u.id, t: u.name }; });
    var srcs = A.DB.sources.map(function (s) { return { v: s, t: s }; });
    var projs = A.DB.projects.map(function (p) { return { v: p.name, t: p.name }; });
    var ints = uniq(A.scope().map(function (l) { return l.interest; })).map(function (s) { return { v: s, t: s }; });
    var tags = uniq([].concat.apply([], A.scope().map(function (l) { return l.tags || []; }))).map(function (s) { return { v: s, t: s }; });
    var ratings = [{ v: 3, t: '3 وأعلى' }, { v: 3.5, t: '3.5 وأعلى' }, { v: 4, t: '4 وأعلى' }, { v: 4.5, t: '4.5 وأعلى' }];
    var periods = [{ v: 'today', t: 'اليوم' }, { v: '7', t: 'آخر 7 أيام' }, { v: '30', t: 'آخر 30 يوم' }, { v: '90', t: 'آخر 90 يوم' }];
    var flags = [{ v: 'nofollow', t: 'بدون متابعة' }, { v: 'late', t: 'مهام متأخرة' }, { v: 'today', t: 'متابعة اليوم' }, { v: 'deal', t: 'عندها صفقة' }];
    var html = '<div class="panel"><div class="panelin">' +
      '<div class="panelhead"><div class="t">تصفية متقدمة</div>' +
      '<button class="btn sm" data-act="adv-close">إغلاق</button></div>' +
      grp('حالة الليد', statuses, 'status') +
      grp('المسؤول', owners, 'owner') +
      grp('المصدر', srcs, 'source') +
      grp('المشروع', projs, 'project') +
      grp('الاهتمام', ints, 'interest') +
      grp('الوسوم', tags, 'tag') +
      grp('المحافظة', uniq(A.scope().map(function (l) { return l.city; })).map(function (s) { return { v: s, t: s }; }), 'city') +
      grp('المنشئ', A.DB.users.map(function (u) { return { v: u.id, t: u.name }; }), 'creator') +
      grp('الحملات', uniq(A.scope().map(function (l) { return l.campaign; })).map(function (s) { return { v: s, t: s }; }), 'campaign') +
      grp('الجودة', uniq(A.scope().map(function (l) { return l.quality; })).map(function (s) { return { v: s, t: s }; }), 'quality') +
      grp('نوع العميل', uniq(A.scope().map(function (l) { return l.customerType; })).map(function (s) { return { v: s, t: s }; }), 'ctype') +
      grp('التصنيف', uniq(A.scope().map(function (l) { return l.category; })).map(function (s) { return { v: s, t: s }; }), 'category') +
      '<div class="pgroup"><div class="gt">التقييم</div><div class="pchips">' + ratings.map(function (r) {
        return '<button class="pchip ' + (a.rating === r.v ? 'on' : '') + '" data-act="advr" data-v="' + r.v + '">' + r.t + '</button>';
      }).join('') + '</div></div>' +
      '<div class="pgroup"><div class="gt">فترة الإنشاء</div><div class="pchips">' + periods.map(function (p) {
        return '<button class="pchip ' + (a.period === p.v ? 'on' : '') + '" data-act="advp" data-v="' + p.v + '">' + p.t + '</button>';
      }).join('') + '</div></div>' +
      '<div class="pgroup"><div class="gt">مدة آخر نشاط</div><div class="pchips">' +
      [['all', 'الكل'], ['1', 'آخر يوم'], ['7', 'آخر أسبوع'], ['30', 'آخر شهر'], ['none', 'بدون نشاط']].map(function (p) {
        return '<button class="pchip ' + ((a.activity || 'all') === p[0] ? 'on' : '') + '" data-act="adva" data-v="' + p[0] + '">' + p[1] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="pgroup"><div class="gt">نوع الاستحقاق</div><div class="pchips">' +
      [['all', 'الكل'], ['late', 'متأخر'], ['today', 'اليوم'], ['tomorrow', 'غدًا'], ['week', 'هذا الأسبوع'], ['none', 'بدون موعد']].map(function (p) {
        return '<button class="pchip ' + ((a.due || 'all') === p[0] ? 'on' : '') + '" data-act="advd" data-v="' + p[0] + '">' + p[1] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="pgroup"><div class="gt">توجلات</div><div class="pchips">' + flags.map(function (f) {
        return '<button class="pchip ' + (a.flags[f.v] ? 'on' : '') + '" data-act="advf" data-v="' + f.v + '">' + f.t + '</button>';
      }).join('') + '</div></div>' +
      '<div class="pfoot"><button class="btn primary" data-act="adv-close">تطبيق</button>' +
      '<button class="btn" data-act="adv-clear">مسح الكل</button></div>' +
      '</div></div>';
    return html;
  }
  function viewWorkspace() {
    var all = A.scope();
    var st = A.state;
    if (!st.adv.flags) st.adv.flags = {};
    ['city','creator','campaign','quality','ctype','category'].forEach(function (k) { if (!st.adv[k]) st.adv[k] = []; });
    if (st.adv.activity === undefined) st.adv.activity = 'all';
    if (st.adv.due === undefined) st.adv.due = 'all';
    if (st.wscope === 'mine') all = all.filter(function (l) { return l.ownerId === A.ME.id; });
    var counts = {
      all: all.length,
      unassigned: all.filter(function (l) { return !l.ownerId; }).length,
      nofollow: all.filter(function (l) { return A.statusOf(l.status).kind === 'open' && !l.nextAt; }).length,
      late: all.filter(A.overdue).length,
      today: all.filter(function (l) { return l.nextAt && A.statusOf(l.status).kind === 'open' && new Date(l.nextAt).getTime() <= A.todayEnd(); }).length
    };
    var list = all.filter(function (l) { return matchLead(l, st.q, st.filter) && matchAdv(l); });
    var sk = st.sort || 'next';
    list.sort(function (a, b) {
      if (sk === 'new') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sk === 'rating') return (b.rating || 0) - (a.rating || 0);
      if (sk === 'name') return String(a.name).localeCompare(String(b.name), 'ar');
      var x = a.nextAt ? new Date(a.nextAt).getTime() : 9e15, y = b.nextAt ? new Date(b.nextAt).getTime() : 9e15;
      if (x !== y) return x - y;
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });
    var per = 25, total = list.length, pages = Math.max(1, Math.ceil(total / per));
    if (st.page > pages) st.page = 1;
    var slice = list.slice((st.page - 1) * per, st.page * per);
    var chips = [['all', 'الكل'], ['unassigned', 'غير موزّع'], ['nofollow', 'بدون متابعة'], ['late', 'مهام متأخرة'], ['today', 'اليوم']];
    var advn = advCount();

    var head = '<div class="filtercard">';
    head += '<div class="fc-top"><div class="fc-right">' +
      '<button class="fcchip' + (advn ? ' on' : '') + '" data-act="adv-open">نوع مكالمة العملاء: كل العملاء</button>' +
      '<button class="btn sm savedf" data-act="adv-open">' + ICON.list + ' الفلاتر المحفوظة</button>' +
      '<button class="btn sm" data-act="adv-open">' + ICON.list + ' تصفية' + (advn ? ' <span class="num">' + advn + '</span>' : '') + '</button>' +
      '</div><div class="fc-left">' +
      (A.ME.role !== 'sales'
        ? '<button class="btn sm' + (st.wscope !== 'mine' ? ' primary' : '') + '" data-act="wscope" data-v="all">' + (A.ME.role === 'manager' ? 'كل الفريق' : 'فريقي') + '</button>' +
          '<button class="btn sm' + (st.wscope === 'mine' ? ' primary' : '') + '" data-act="wscope" data-v="mine">أنا</button>'
        : '') +
      '</div></div>';
    head += '<div class="fc-chips"><div class="chips">' + chips.map(function (c) {
      return '<button class="chip ' + (st.filter === c[0] ? 'on' : '') + '" data-act="filter" data-f="' + c[0] + '">' + c[1] + ' <b class="num">' + counts[c[0]] + '</b></button>';
    }).join('') + '</div></div>';
    head += '<div class="fc-tools">' +
      '<div class="search">' + ICON.search + '<input id="q" placeholder="بحث" value="' + A.esc(st.q) + '" data-act="search">' +
      (st.q ? '<button class="btn sm" data-act="clear-q">مسح</button>' : '') + '</div>' +
      '<select class="sel" data-act="sort"><option value="next"' + (sk === 'next' ? ' selected' : '') + '>ترتيب حسب</option>' +
      '<option value="new"' + (sk === 'new' ? ' selected' : '') + '>الأحدث</option>' +
      '<option value="rating"' + (sk === 'rating' ? ' selected' : '') + '>أعلى تقييم</option>' +
      '<option value="name"' + (sk === 'name' ? ' selected' : '') + '>الاسم</option></select>' +
      '<div class="seg wseg"><button class="' + (st.wview !== 'card' ? 'on' : '') + '" data-act="wview" data-v="list">' + ICON.list + '</button>' +
      '<button class="' + (st.wview === 'card' ? 'on' : '') + '" data-act="wview" data-v="card">' + ICON.home + '</button></div>' +
      '<span class="fcpages">إظهار <span class="num">' + (total ? (st.page - 1) * per + 1 : 0) + '</span> إلى <span class="num">' + Math.min(total, st.page * per) + '</span> من <span class="num">' + total + '</span> سجل</span>' +
      '</div>';

    var pills = '';
    if (advn) {
      var pa = [];
      function lbl(k, v) {
        if (k === 'status') return A.statusOf(v).name;
        if (k === 'owner') return A.userOf(v).name;
        return v;
      }
      function pv(k, label) { st.adv[k].forEach(function (v) { pa.push('<span class="pill">' + label + ': <b>' + A.esc(lbl(k, v)) + '</b><x data-act="advt" data-k="' + k + '" data-v="' + A.esc(v) + '">×</x></span>'); }); }
      pv('owner', 'مسؤول'); pv('source', 'مصدر'); pv('project', 'مشروع'); pv('interest', 'اهتمام'); pv('tag', 'وسم');
      pv('city', 'محافظة'); pv('campaign', 'حملة'); pv('quality', 'جودة'); pv('ctype', 'نوع'); pv('category', 'تصنيف');
      if (st.adv.activity && st.adv.activity !== 'all') pa.push('<span class="pill">آخر نشاط <b>' + st.adv.activity + '</b><x data-act="adva" data-v="all">×</x></span>');
      if (st.adv.due && st.adv.due !== 'all') pa.push('<span class="pill">استحقاق <b>' + st.adv.due + '</b><x data-act="advd" data-v="all">×</x></span>');
      if (st.adv.rating) pa.push('<span class="pill">تقييم <b>' + st.adv.rating + '+</b><x data-act="advr" data-v="0">×</x></span>');
      if (st.adv.period !== 'all') pa.push('<span class="pill">فترة <b>' + st.adv.period + '</b><x data-act="advp" data-v="all">×</x></span>');
      Object.keys(st.adv.flags).forEach(function (k) { if (st.adv.flags[k]) pa.push('<span class="pill"><b>' + ({ nofollow: 'بدون متابعة', late: 'متأخرة', today: 'اليوم', deal: 'عندها صفقة' }[k]) + '</b><x data-act="advf" data-v="' + k + '">×</x></span>'); });
      pills = '<div class="pills">' + pa.join('') + '<button class="btn sm" data-act="adv-clear">مسح الفلاتر</button></div>';
    }

    var banner = '';
    var stg = (st.adv.status && st.adv.status.length) ? st.adv.status.map(function (x) { return A.statusOf(x).name; }).join('، ') : '';
    var fLbl = stg ? ((st.adv.status.length === 1 ? 'مرحلة: ' : 'مراحل: ') + stg)
      : st.filter === 'unassigned' ? 'غير موزّع'
      : st.filter === 'late' ? 'مهام متأخرة'
      : st.filter === 'today' ? 'اليوم'
      : st.filter === 'nofollow' ? 'بدون متابعة'
      : (st.adv.owner && st.adv.owner.length === 1) ? ('مسؤول: ' + A.userOf(st.adv.owner[0]).name) : '';
    if (advn || (st.filter && st.filter !== 'all')) {
      banner = '<div class="fbanner"><span class="fbi">' + ICON.filter + '</span><b>الفلتر شغال</b>' +
        (fLbl ? '<span class="fbl">' + A.esc(fLbl) + '</span>' : '') +
        '<span class="fbc"><b class="num">' + total + '</b> ليد مطابق</span>' +
        '<button class="btn sm" data-act="adv-clear-all">إلغاء الفلتر</button></div>';
    }
    var ua = '';
    if (counts.unassigned && st.filter !== 'unassigned') {
      ua = '<div class="ualert"><span class="udot"></span><div class="utx"><b><span class="num">' + counts.unassigned + '</span> ليد غير موزّع</b>' +
        '<span>وارد جديد من الحملات — محتاج توزيع على موظف</span></div>' +
        '<button class="btn sm primary" data-act="filter" data-f="unassigned">افتح قائمة غير موزّع</button></div>';
    }
    var body = head + ua + banner + pills;

    if (!list.length) body += '<div class="empty">مفيش ليدز بالفلاتر دي</div>';
    else if (window.innerWidth < 760) {
      body += '<div class="clist">' + slice.map(function (l) {
        var u = A.userOf(l.ownerId);
        return '<div class="ccard" data-act="open" data-id="' + l.id + '">' +
          '<div class="cl1"><span class="av">' + A.esc(A.initials(l.name)) + '</span>' +
          '<span class="cnm">' + A.esc(l.name) + '</span>' +
          '<span class="crate num">' + (l.rating ? l.rating.toFixed(1) : '—') + '</span>' + statusBadge(l.status) + '</div>' +
          '<div class="cl2">' + A.esc(l.project) + ' · ' + A.esc(l.lastNote) + '</div>' +
          '<div class="cl3"><span class="num">' + A.esc(l.phone) + '</span><span class="sep">·</span>' + nextLabel(l) +
          '<span class="sep">·</span><span class="who">' + (l.ownerId ? A.esc(u.name) : 'غير موزّع') + '</span></div>' +
          '<div class="cl4">' +
          '<button class="ico" data-act="call" data-phone="' + A.esc(l.phone) + '">' + ICON.phone + '</button>' +
          '<button class="ico" data-act="wa" data-phone="' + A.esc(l.phone) + '">' + ICON.chat + '</button>' +
          '<button class="ico" data-act="log" data-id="' + l.id + '">+' + '</button>' +
          '<span class="src">' + A.esc(l.source) + '</span></div></div>';
      }).join('') + '</div>';
    } else if (st.wview === 'card') {
      body += '<div class="rows">' + slice.map(function (l) {
        var u = A.userOf(l.ownerId);
        return '<div class="lrow" data-act="open" data-id="' + l.id + '">' +
          '<div class="ltop"><span class="av">' + A.esc(A.initials(l.name)) + '</span><span class="lname">' + A.esc(l.name) + '</span>' + statusBadge(l.status) +
          '<span class="rating">' + (l.rating ? '<span class="num">' + l.rating.toFixed(1) + '</span>' : 'لا يوجد تقييم') + '</span></div>' +
          '<div class="lnote">' + A.esc(l.lastNote) + '</div>' +
          '<div class="lmeta"><span>' + nextLabel(l) + '</span><span class="sep">·</span><span class="who">' + (l.ownerId ? A.esc(u.name) : 'غير موزّع') + '</span>' +
          '<span class="sep">·</span><span class="num">' + A.esc(l.phone) + '</span></div>' +
          '<div class="lacts">' +
          '<button class="btn sm" data-act="call" data-phone="' + A.esc(l.phone) + '">' + ICON.phone + ' اتصال</button>' +
          '<button class="btn sm" data-act="wa" data-phone="' + A.esc(l.phone) + '">' + ICON.chat + ' واتساب</button>' +
          '<button class="btn sm" data-act="log" data-id="' + l.id + '">تسجيل</button>' +
          '<button class="btn sm primary" data-act="open" data-id="' + l.id + '">افتح</button>' +
          '</div></div>';
      }).join('') + '</div>';
    } else {
      body += '<div class="wlist"><div class="whead"><span>العميل</span><span>الرقم</span><span>المشروع والاهتمام</span><span>المصدر</span><span>المسؤول</span><span>المتابعة</span><span>الحالة</span><span class="ta-e">إجراء</span></div>' +
        slice.map(function (l) {
          var u = A.userOf(l.ownerId);
          var hot = (l.rating || 0) >= 4;
          return '<div class="wrow" data-act="open" data-id="' + l.id + '">' +
            '<div class="wcell wnm"><span class="av">' + A.esc(A.initials(l.name)) + '</span>' +
              '<span class="wtx"><b>' + A.esc(l.name) + '</b>' +
              '<span class="wsub">' + (l.rating ? '<span class="score ' + (hot ? 'hot' : 'cold') + ' num">' + l.rating.toFixed(1) + '</span>' : '<span class="muted">بدون تقييم</span>') +
              '<span class="wnote">' + A.esc(l.lastNote || '') + '</span></span></span>' +
              (l.ownerId ? '' : '<span class="unb">غير موزّع</span>') + '</div>' +
            '<div class="wcell wph"><span class="num">' + A.esc(l.phone) + '</span>' +
              (l.phone2 ? '<button class="ph2 num" data-act="open" data-id="' + l.id + '" title="فيه رقم تاني">+1</button>' : '') + '</div>' +
            '<div class="wcell wpr"><b>' + A.esc(l.project) + '</b><span>' + A.esc(l.interest) + '</span></div>' +
            '<div class="wcell wsr">' + A.esc(l.source) + '<span>' + A.esc(l.campaign || '—') + '</span></div>' +
            '<div class="wcell wow">' + (l.ownerId ? '<span class="av sm">' + A.esc(A.initials(u.name)) + '</span>' + A.esc(u.name) : '<span class="muted">—</span>') + '</div>' +
            '<div class="wcell wnx">' + nextLabel(l) + '</div>' +
            '<div class="wcell wst"><button class="badgebtn" data-act="status" data-id="' + l.id + '" title="تغيير الحالة">' + statusBadge(l.status) + '</button></div>' +
            '<div class="wcell wac">' +
              (!l.ownerId
                ? '<button class="qk go" data-act="dist" data-id="' + l.id + '" title="وزّع الليد على موظف">توزيع</button>'
                : A.statusOf(l.status).kind !== 'open'
                  ? '<button class="qk go" data-act="open" data-id="' + l.id + '" title="الليد مقفول — افتحه">مقفول</button>'
                  : '<button class="qk ok" data-act="qk" data-v="answered" data-id="' + l.id + '" title="رد — يسجل مكالمة والمتابعة بكرة">رد</button>' +
                    '<button class="qk no" data-act="qk" data-v="noans" data-id="' + l.id + '" title="مردش — يسجل مكالمة والمتابعة بعد 3 ساعات">مردش</button>') +
              '<button class="ibtn" data-act="call" data-phone="' + A.esc(l.phone) + '" title="اتصال">' + ICON.phone + '</button>' +
              '<button class="ibtn" data-act="wa" data-phone="' + A.esc(l.phone) + '" title="واتساب">' + ICON.chat + '</button>' +
              '<button class="ibtn" data-act="more" data-id="' + l.id + '" title="كل الإجراءات">⋯</button>' +
            '</div></div>';
        }).join('') + '</div>';
    }
    if (pages > 1) {
      body += '<div class="pager"><button class="btn sm" data-act="wpage" data-v="' + Math.max(1, st.page - 1) + '"' + (st.page === 1 ? ' disabled' : '') + '>السابق</button>' +
        '<span>عرض <span class="num">' + ((st.page - 1) * per + 1) + '</span>-<span class="num">' + Math.min(total, st.page * per) + '</span> من <span class="num">' + total + '</span></span>' +
        '<button class="btn sm" data-act="wpage" data-v="' + Math.min(pages, st.page + 1) + '"' + (st.page === pages ? ' disabled' : '') + '>التالي</button></div>';
    }
    body += '<button class="fab" data-act="go" data-go="#/new">' + ICON.plus + '</button>';
    body += filterPanel();
    return A.shell('مساحة العمل', A.ME.role === 'manager' ? 'كل الفريق' : A.ME.role === 'leader' ? 'فريقي' : 'ليدزي', body, 'workspace');
  }

  function statusOf2(l){ return A.statusOf(l.status); }

  /* ---------- lead card ---------- */
  function viewLead(id) {
    var l = A.leadOf(id);
    if (!l || !A.canSee(l)) return A.shell('مش متاح', '', '<div class="empty">الليد ده مش متاح لحسابك</div>', 'workspace');
    var u = A.userOf(l.ownerId), deal = l.dealId ? A.dealOf(l.dealId) : null;
    var acts = A.DB.activities.filter(function (a) { return a.leadId === l.id; }).sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
    var fups = acts.filter(function (a) { return a.type === 'followup'; });
    var tab = A.state.tab;
    var tabs = [['info', 'المعلومات', 0], ['acts', 'الأنشطة', acts.length], ['fups', 'المتابعات', fups.length], ['deal', 'الصفقة', 0]];

    var head = '<div style="display:flex;align-items:flex-start;gap:9px;margin-bottom:10px">' +
      '<button class="back" data-act="back">' + ICON.back + '</button>' +
      '<div style="flex:1;min-width:0"><div class="ltop"><span style="font-size:17px;font-weight:600">' + A.esc(l.name) + '</span>' + statusBadge(l.status) + '</div>' +
      '<div class="muted" style="margin-top:3px">' + (l.rating ? '<span class="num">' + l.rating.toFixed(1) + '</span> · ' : '') +
      A.esc(l.project) + ' · ' + A.esc(u.name) + ' · <span class="num">' + A.esc(l.phone) + '</span></div></div></div>';

    var quick = '<div class="quick">' +
      '<button class="q" data-act="call" data-phone="' + A.esc(l.phone) + '">' + ICON.phone.replace('width="13" height="13"', 'width="16" height="16"') + 'اتصال</button>' +
      '<button class="q" data-act="wa" data-phone="' + A.esc(l.phone) + '">' + ICON.chat.replace('width="13" height="13"', 'width="16" height="16"') + 'واتساب</button>' +
      '<button class="q" data-act="follow" data-id="' + l.id + '">' + ICON.cal.replace('width="19" height="19"', 'width="16" height="16"') + 'متابعة</button>' +
      '<button class="q" data-act="qk" data-v="answered" data-id="' + l.id + '">رد</button>' +
      '<button class="q" data-act="qk" data-v="noans" data-id="' + l.id + '">مردش</button>' +
      '<button class="q" data-act="dup" data-id="' + l.id + '">نسخ</button>' +
      '<button class="q ' + (deal ? '' : 'on') + '" data-act="convert" data-id="' + l.id + '">' + ICON.plus.replace('width="20" height="20"', 'width="16" height="16"') + (deal ? 'الصفقة' : 'صفقة') + '</button>' +
      '</div>';

    var tabbar = '<div class="tabs">' + tabs.map(function (t) {
      return '<button class="t ' + (tab === t[0] ? 'on' : '') + '" data-act="tab" data-tab="' + t[0] + '">' + t[1] + (t[2] ? ' <i class="num">' + t[2] + '</i>' : '') + '</button>';
    }).join('') + '</div>';

    var content = '';
    if (tab === 'info') {
      var calls = acts.filter(function (a) { return a.type === 'call'; }).length;
      var was = acts.filter(function (a) { return a.type === 'whatsapp'; }).length;
      var vis = acts.filter(function (a) { return a.type === 'visit'; }).length;
      function sec(t) { return '<div class="secttl" style="margin:0 0 7px"><div class="a">' + t + '</div></div>'; }
      content = '<div class="card" style="margin-top:10px">' + sec('بيانات أساسية') +
        '<div class="kv kv3">' +
        kv('الاسم', A.esc(l.name)) +
        kv('التقييم', l.rating ? '<span class="num">' + l.rating.toFixed(1) + '</span> من 5' : 'لا يوجد تقييم') +
        kv('الحالة', statusBadge(l.status)) +
        kv('نوع العميل', A.esc(l.customerType || '—')) +
        kv('التصنيف', A.esc(l.category || '—')) +
        kv('الجودة', A.esc(l.quality || '—')) +
        kv('الاهتمام', A.esc(l.interest)) +
        kv('المشروع', A.esc(l.project)) +
        kv('الميزانية', '<span class="num">' + A.money(l.budget) + '</span> ج.م') +
        kv('الوسوم', l.tags && l.tags.length ? l.tags.map(function (t) { return '<span class="tag">' + A.esc(t) + '</span>'; }).join('') : '—') +
        '</div></div>' +
        '<div class="card">' + sec('تواصل وبيانات شخصية') +
        '<div class="kv kv3">' +
        kv('الرقم', '<span class="num">' + A.esc(l.phone) + '</span>') +
        kv('رقم بديل', l.phone2 ? '<span class="num">' + A.esc(l.phone2) + '</span>' : '—') +
        kv('المحافظة', A.esc(l.city || '—')) +
        kv('الوظيفة', A.esc(l.job || '—')) +
        kv('الشركة', A.esc(l.company || '—')) +
        kv('النوع', A.esc(l.gender || '—')) +
        '</div></div>' +
        '<div class="card">' + sec('المصدر والتواريخ') +
        '<div class="kv kv3">' +
        kv('المصدر', A.esc(l.source)) +
        kv('الحملة', A.esc(l.campaign || '—')) +
        kv('رقم الليد', '<span class="num">' + A.esc(l.no || '—') + '</span>') +
        kv('المسؤول', l.ownerId ? A.esc(u.name) : '<span class="unb">غير موزّع</span>') +
        kv('المنشئ', A.esc(A.userOf(l.createdBy).name)) +
        kv('تاريخ الإنشاء', '<span class="num">' + A.fmtDate(l.createdAt) + '</span>') +
        kv('آخر تحديث', A.relDay(l.updatedAt) + ' <span class="num">' + A.fmtTime(l.updatedAt) + '</span>') +
        kv('آخر مكالمة', l.lastCallAt ? A.relDay(l.lastCallAt) + ' <span class="num">' + A.fmtTime(l.lastCallAt) + '</span>' : '—') +
        kv('المتابعة الجاية', l.nextAt ? nextLabel(l) + ' <span class="num">' + A.fmtTime(l.nextAt) + '</span>' : 'لا يوجد') +
        '</div></div>' +
        '<div class="card">' + sec('ملخص النشاط') +
        '<div class="kv kv3">' +
        kv('مكالمات', '<span class="num">' + calls + '</span>') +
        kv('واتساب', '<span class="num">' + was + '</span>') +
        kv('معاينات', '<span class="num">' + vis + '</span>') +
        '</div>' +
        '<div class="kv" style="margin-top:8px">' + kv('الملاحظة الأخيرة', A.esc(l.lastNote)) + '</div>' +
        '<div class="btnrow" style="margin-top:12px">' +
        '<button class="btn sm" data-act="edit" data-id="' + l.id + '">تعديل البيانات</button>' +
        '<button class="btn sm" data-act="status" data-id="' + l.id + '">تغيير الحالة</button>' +
        (A.ME.role !== 'sales' ? '<button class="btn sm" data-act="assign" data-id="' + l.id + '">تعيين لموظف</button>' : '') +
        '</div></div>';
    } else if (tab === 'acts') {

      content = '<div class="btnrow" style="margin:10px 0">' +
        '<button class="btn primary sm" data-act="log" data-id="' + l.id + '">تسجيل نشاط</button>' +
        '<button class="btn sm" data-act="log" data-id="' + l.id + '" data-type="note">ملاحظة</button></div>' +
        (acts.length ? '<div class="card"><div class="tl">' + acts.map(function (a, i) {
          return '<div class="ev ' + (i === 0 ? 'now' : '') + '"><div class="h"><b>' + actName(a.type) + '</b>' +
            (a.dur ? '<span>·</span><span class="num">' + a.dur + '</span><span>د</span>' : '') +
            '<span>·</span><span>' + A.relDay(a.at) + ' <span class="num">' + A.fmtTime(a.at) + '</span></span>' +
            '<span>·</span><span>' + A.esc(A.userOf(a.by).name) + '</span></div>' +
            '<div class="x">' + A.esc(a.text) + '</div></div>';
        }).join('') + '</div></div>' : '<div class="empty">مفيش أنشطة لسه</div>');
    } else if (tab === 'fups') {
      var open = l.nextAt
        ? '<div class="fs"><div class="r1"><div><div class="k">المتابعة القادمة</div><div class="when">' + A.relDay(l.nextAt) + ' · <span class="num">' + A.fmtTime(l.nextAt) + '</span></div></div>' +
          '<div class="pri">أولوية ' + A.esc(l.nextPriority) + '</div></div>' +
          '<div class="r2"><button class="fb solid" data-act="log" data-id="' + l.id + '">تم</button>' +
          '<button class="fb" data-act="follow" data-id="' + l.id + '">تأجيل</button>' +
          '<div class="rem">تذكير قبل الموعد بـ <span class="num">' + (A.DB.settings.reminderMinutes || 15) + '</span> د</div></div></div>'
        : '<div class="card" style="margin-top:10px"><div class="muted">مفيش متابعة محددة لهذا الليد.</div>' +
          '<button class="btn primary sm" style="margin-top:8px" data-act="follow" data-id="' + l.id + '">حدد متابعة</button></div>';
      content = open + '<div class="secttl"><div class="a">متابعات فاتت</div></div>' +
        (fups.length ? '<div class="card"><div class="tl">' + fups.map(function (a) {
          return '<div class="ev"><div class="h"><b>متابعة</b><span>·</span><span>' + A.relDay(a.at) + ' <span class="num">' + A.fmtTime(a.at) + '</span></span><span>·</span><span>' + A.esc(A.userOf(a.by).name) + '</span></div><div class="x">' + A.esc(a.text) + '</div></div>';
        }).join('') + '</div></div>' : '<div class="empty">مفيش متابعات مسجلة</div>');
    } else {
      if (deal) {
        content = '<div class="card" style="margin-top:10px">' +
          '<div class="dl"><span class="k">القيمة</span><span class="v num">' + A.moneyFull(deal.value) + '</span></div>' +
          '<div class="dl"><span class="k">الوحدة</span><span class="v">' + A.esc(deal.unit) + '</span></div>' +
          '<div class="dl"><span class="k">المرحلة</span><span class="v">' + A.esc(deal.stage) + '</span></div>' +
          '<div class="dl"><span class="k">الإقفال المتوقع</span><span class="v num">' + A.fmtDate(deal.expectedClose) + '</span></div>' +
          '<div class="dl"><span class="k">الحالة</span><span class="v">' + (deal.status === 'won' ? '<span class="ok">مقفولة — كسبناها</span>' : deal.status === 'lost' ? '<span class="late">مقفولة — خسرناها</span>' : 'مفتوحة') + '</span></div>' +
          '<div class="btnrow" style="margin-top:12px">' + (deal.status === 'open'
            ? '<button class="btn sm" data-act="stage" data-id="' + deal.id + '">نقل مرحلة</button><button class="btn sm primary" data-act="close" data-id="' + deal.id + '">إقفال الصفقة</button>' : '') +
          '</div></div>';
      } else {
        content = '<div class="card" style="margin-top:10px"><div class="muted">الليد ده لسه مش صفقة. حوّله لصفقة بقيمة عشان يدخل في شاشة الصفقات والأرقام.</div>' +
          '<button class="btn primary sm" style="margin-top:9px" data-act="convert" data-id="' + l.id + '">تحويل لصفقة</button></div>';
      }
    }
    return A.shell('كارت الليد', l.name, head + quick + tabbar + content, 'workspace');
  }

  /* ---------- follow-ups ---------- */
  function viewFollowups() {
    var st = A.state;
    var all = A.scope().filter(function (l) { return l.nextAt && A.statusOf(l.status).kind === 'open'; });
    var now = Date.now(), end = A.todayEnd(), tom = end + 86400000;
    function bucket(l) { var t = new Date(l.nextAt).getTime(); return t < now ? 'late' : t <= end ? 'today' : t <= tom ? 'tom' : 'later'; }
    var counts = { late: 0, today: 0, tom: 0, later: 0 };
    all.forEach(function (l) { counts[bucket(l)]++; });
    var tab = st.fuTab || 'all';
    var q = (st.fuQ || '').toLowerCase();
    var list = all.filter(function (l) {
      if (tab !== 'all' && bucket(l) !== tab) return false;
      if (q && (l.name + ' ' + l.phone + ' ' + l.project + ' ' + (l.interest || '')).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    list.sort(function (a, b) { return new Date(a.nextAt) - new Date(b.nextAt); });

    var chips = [['all', 'الكل', all.length], ['late', 'متأخرات', counts.late], ['today', 'النهاردة', counts.today], ['tom', 'بكرة', counts.tom], ['later', 'لاحقًا', counts.later]];
    var head = '<div class="wbar fubar"><div class="chips">' + chips.map(function (c) {
      return '<button class="chip ' + (tab === c[0] ? 'on' : '') + '" data-act="futab" data-v="' + c[0] + '">' + c[1] + ' <span class="num">' + c[2] + '</span></button>';
    }).join('') + '</div>' +
      '<div class="search">' + ICON.search + '<input id="fuq" placeholder="اسم أو رقم أو مشروع" value="' + A.esc(st.fuQ || '') + '" data-act="fuq"></div></div>';

    function row(l) {
      var u = A.userOf(l.ownerId);
      var b = bucket(l);
      return '<div class="furow ' + b + '">' +
        '<div class="fu-l">' +
          '<button class="fu-nm" data-act="open" data-id="' + l.id + '">' + A.esc(l.name) + '</button>' + statusBadge(l.status) +
          '<div class="fu-meta"><span class="' + (b === 'late' ? 'late-t' : '') + '">' + A.relDay(l.nextAt) + ' · <span class="num">' + A.fmtTime(l.nextAt) + '</span></span>' +
            '<span class="sep">·</span><span>' + A.esc(l.project) + '</span>' +
            '<span class="sep">·</span><span>أولوية ' + A.esc(l.nextPriority || 'متوسطة') + '</span>' +
            '<span class="sep">·</span><span>' + A.esc(u ? u.name : '—') + '</span>' +
            '<span class="sep">·</span><span>' + A.esc(l.source) + '</span></div>' +
          (l.lastNote ? '<div class="fu-note">' + A.esc(l.lastNote) + '</div>' : '') +
        '</div>' +
        '<div class="fu-ph"><span class="num">' + A.esc(l.phone) + '</span>' +
          '<button class="ibtn" data-act="call" data-phone="' + A.esc(l.phone) + '" title="اتصال">' + ICON.phone + '</button>' +
          '<button class="ibtn" data-act="wa" data-phone="' + A.esc(l.phone) + '" title="واتساب">' + ICON.chat + '</button></div>' +
        '<div class="fu-act">' +
          '<button class="qk ok" data-act="qk" data-v="answered" data-id="' + l.id + '" title="رد — يسجل مكالمة والمتابعة بكرة">رد</button>' +
          '<button class="qk no" data-act="qk" data-v="noans" data-id="' + l.id + '" title="مردش — المتابعة بعد 3 ساعات">مردش</button>' +
          '<button class="btn sm" data-act="follow" data-id="' + l.id + '">تأجيل</button>' +
          '<button class="btn sm primary" data-act="log" data-id="' + l.id + '">تم</button>' +
          '<button class="ibtn" data-act="more" data-id="' + l.id + '" title="كل الإجراءات">⋯</button>' +
        '</div></div>';
    }
    var body = head + (list.length ? '<div class="fulist">' + list.map(row).join('') + '</div>' : '<div class="empty">مفيش متابعات في الفلتر ده. جرّب «الكل».</div>');
    body += '<div class="fufoot muted">«رد» أو «مردش» بيسجلوا مكالمة ويحددوا المتابعة الجاية لوحدهم. عندك <span class="num">' + all.length + '</span> متابعة مفتوحة.</div>';
    return A.shell('المتابعات', 'شغل النهاردة', body, 'followups');
  }

  /* ---------- new lead ---------- */
  function viewNew() {
    var us = A.scopedUsers().filter(function (u) { return u.role !== 'manager'; });
    var body = '<div class="card">' +
      '<div class="field"><label>الاسم *</label><input id="f-name" placeholder="اسم العميل"></div>' +
      '<div class="grid2">' +
      '<div class="field"><label>الرقم *</label><input id="f-phone" inputmode="numeric" placeholder="01xxxxxxxxx" data-act="fphone"><div id="f-phone-hint" class="fhint"></div></div>' +
      '<div class="field"><label>رقم بديل</label><input id="f-phone2" inputmode="numeric"></div>' +
      '</div>' +
      '<div class="grid2">' +
      '<div class="field"><label>المصدر *</label><select id="f-source">' + A.DB.sources.map(function (s) { return '<option>' + A.esc(s) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>المشروع *</label><select id="f-project">' + A.DB.projects.map(function (p) { return '<option>' + A.esc(p.name) + '</option>'; }).join('') + '</select></div>' +
      '</div>' +
      '<div class="grid2">' +
      '<div class="field"><label>الاهتمام</label><select id="f-interest">' + ['شقة 2 غرف', 'شقة 3 غرف', 'تاون هاوس', 'فيلا', 'مكتب إداري', 'محل تجاري'].map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>الميزانية (بالجنيه)</label><input id="f-budget" inputmode="numeric" placeholder="2400000"></div>' +
      '</div>' +
      '<div class="field"><label>المسؤول *</label><select id="f-owner">' + us.map(function (u) { return '<option value="' + u.id + '">' + A.esc(u.name) + ' — ' + A.roleName(u.role) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>ملاحظة</label><textarea id="f-note" placeholder="إيه اللي العميل عايزه"></textarea></div>' +
      '<div class="field"><label>أول متابعة (اختياري — لو سبتها فاضية الليد هيظهر في «بدون متابعة»)</label><input id="f-next" type="datetime-local"></div>' +
      '<div class="btnrow"><button class="btn primary" data-act="save-lead">حفظ الليد</button>' +
      '<button class="btn" data-act="save-lead-again">حفظ وإضافة تانية</button>' +
      '<button class="btn" data-act="go" data-go="#/workspace">إلغاء</button></div>' +
      '</div>' +
      '<div class="secttl"><div class="a">استيراد من إكسل</div></div>' +
      '<div class="card"><div class="muted">تقدر تستورد ليدز من ملف إكسل أو CSV. الأعمدة: الاسم، الرقم، المصدر، المشروع، الاهتمام، الميزانية، المسؤول.</div>' +
      '<div class="btnrow" style="margin-top:9px"><button class="btn" data-act="go" data-go="#/import">افتح الاستيراد</button>' +
      '<button class="btn" data-act="template">تنزيل نموذج</button></div></div>';
    return A.shell('ليد جديد', 'إضافة أو استيراد', body, 'workspace');
  }

  /* ---------- import ---------- */
  function viewImport() {
    var rows = A.state.importRows;
    var body = '<div class="card">' +
      '<div class="muted">اختار ملف CSV. الأعمدة المطلوبة: الاسم، الرقم، المصدر، المشروع، الاهتمام، الميزانية، المسؤول.</div>' +
      '<div class="btnrow" style="margin-top:10px">' +
      '<label class="btn primary" style="cursor:pointer">اختار ملف<input type="file" id="imp-file" accept=".csv,text/csv" style="display:none"></label>' +
      '<button class="btn" data-act="template">تنزيل نموذج</button></div></div>';
    if (rows && rows.length) {
      var ok = rows.filter(function (r) { return r.status === 'ok'; }).length;
      var dup = rows.filter(function (r) { return r.status === 'dup'; }).length;
      var bad = rows.filter(function (r) { return r.status === 'bad'; }).length;
      body += '<div class="secttl"><div class="a">معاينة <span class="num">' + rows.length + '</span> صف</div>' +
        '<div class="b muted">جاهز <span class="num">' + ok + '</span> · مكرر <span class="num">' + dup + '</span> · ناقص <span class="num">' + bad + '</span></div></div>' +
        '<div class="card" style="padding:0;overflow:hidden"><div class="tblwrap"><table class="tbl" style="padding:0 12px"><thead><tr>' +
        '<th style="padding-right:12px">الاسم</th><th class="n">الرقم</th><th>المشروع</th><th>المسؤول</th><th class="n">الحالة</th></tr></thead><tbody>' +
        rows.slice(0, 60).map(function (r) {
          return '<tr><td class="who" style="padding-right:12px">' + A.esc(r.name || '—') + '</td>' +
            '<td class="n num">' + A.esc(r.phone || '—') + '</td>' +
            '<td>' + A.esc(r.project || '—') + '</td>' +
            '<td>' + A.esc(r.ownerName || '—') + '</td>' +
            '<td class="n">' + (r.status === 'ok' ? '<span class="ok">جاهز</span>' : r.status === 'dup' ? '<span class="late">مكرر</span>' : '<span class="late">ناقص</span>') + '</td></tr>';
        }).join('') + '</tbody></table></div></div>' +
        '<div class="btnrow" style="margin-top:11px"><button class="btn primary" data-act="do-import"' + (ok ? '' : ' disabled') + '>استورد <span class="num">' + ok + '</span> ليد</button>' +
        '<button class="btn" data-act="clear-import">إلغاء</button></div>';
    }
    return A.shell('الاستيراد', 'من إكسل', body, 'new');
  }

  /* ---------- deals ---------- */
  /* ---------- deals ---------- */
  function stageName(d) { return d.status === 'won' ? 'مقفولة — كسبناها' : d.status === 'lost' ? 'مقفولة — خسرناها' : d.stage; }
  function viewDeals() {
    var ds = A.scopedDeals();
    var st = A.state.dealFilter || 'all';
    var q = (A.state.dq || '').trim().toLowerCase();
    var view = A.state.dview === 'table' ? 'table' : 'board';
    var sum = function (arr) { return arr.reduce(function (a, d) { return a + d.value; }, 0); };
    var counts = {
      all: ds.length,
      open: ds.filter(function (d) { return d.status === 'open'; }).length,
      won: ds.filter(function (d) { return d.status === 'won'; }).length,
      lost: ds.filter(function (d) { return d.status === 'lost'; }).length
    };
    var openV = sum(ds.filter(function (d) { return d.status === 'open'; }));
    var wonV = sum(ds.filter(function (d) { return d.status === 'won'; }));
    var lostV = sum(ds.filter(function (d) { return d.status === 'lost'; }));
    var closed = counts.won + counts.lost;
    var rate = closed ? Math.round(counts.won / closed * 100) : 0;
    var avg = counts.all ? Math.round(sum(ds) / counts.all) : 0;
    var chips = [['all', 'الكل'], ['open', 'مفتوحة'], ['won', 'مكسبة'], ['lost', 'خسرناها']];

    var rows = ds.filter(function (d) {
      if (st === 'open' && d.status !== 'open') return false;
      if (st === 'won' && d.status !== 'won') return false;
      if (st === 'lost' && d.status !== 'lost') return false;
      if (!q) return true;
      var l = A.leadOf(d.leadId) || { name: '' };
      return ((l.name || '') + ' ' + (d.unit || '') + ' ' + (d.stage || '') + ' ' + d.id + ' ' + (d.ownerId ? A.userOf(d.ownerId).name : '')).toLowerCase().indexOf(q) > -1;
    });
    rows.sort(function (a, b) { return b.value - a.value; });

    function ownerName(d) { return d.ownerId ? A.userOf(d.ownerId).name : 'غير موزّع'; }
    function statPill(d) {
      if (d.status === 'won') return '<span class="dpill ok">مكسبة</span>';
      if (d.status === 'lost') return '<span class="dpill no">خاسرة</span>';
      return '<span class="dpill op">مفتوحة</span>';
    }

    var head = '<div class="anhead"><div><div class="tt">الصفقات</div>' +
      '<div class="ss">كل صفقة مربوطة بليد ومسؤول ومرحلة — <span class="num">' + counts.all + '</span> صفقة بقيمة <span class="num">' + A.money(sum(ds)) + '</span> مليون ج.م</div></div>' +
      '<div class="sp"><div class="seg">' +
      '<button type="button" class="' + (view === 'board' ? 'on' : '') + '" data-act="dview" data-v="board">بورد</button>' +
      '<button type="button" class="' + (view === 'table' ? 'on' : '') + '" data-act="dview" data-v="table">جدول</button>' +
      '</div></div></div>';

    var kpis = '<div class="dpkpis">' +
      '<div class="dpk"><span class="k">قيمة مفتوحة</span><span class="v num">' + A.money(openV) + ' <small>مليون ج.م</small></span><span class="s"><b class="num">' + counts.open + '</b> صفقة شغالة</span></div>' +
      '<div class="dpk"><span class="k">قيمة مكسبة</span><span class="v num">' + A.money(wonV) + ' <small>مليون ج.م</small></span><span class="s"><b class="num">' + counts.won + '</b> صفقة مقفولة</span></div>' +
      '<div class="dpk"><span class="k">قيمة خاسرة</span><span class="v num">' + A.money(lostV) + ' <small>مليون ج.م</small></span><span class="s"><b class="num">' + counts.lost + '</b> صفقة</span></div>' +
      '<div class="dpk"><span class="k">معدل الإغلاق</span><span class="v num">' + rate + ' <small>%</small></span><span class="s">من <b class="num">' + closed + '</b> صفقة مقفولة</span></div>' +
      '<div class="dpk"><span class="k">متوسط الصفقة</span><span class="v num">' + A.money(avg) + ' <small>مليون ج.م</small></span><span class="s">على كل الصفقات</span></div>' +
      '</div>';

    var bar = '<div class="dbar"><div class="chips">' + chips.map(function (c) {
      return '<button type="button" class="chip ' + (st === c[0] ? 'on' : '') + '" data-act="dfilter" data-f="' + c[0] + '">' + c[1] + ' <b class="num">' + counts[c[0]] + '</b></button>';
    }).join('') + '</div>' +
      '<div class="search dsearch">' + ICON.search + '<input id="dq" placeholder="ابحث باسم العميل أو الوحدة" value="' + A.esc(A.state.dq || '') + '" data-act="dq"></div>' +
      '<span class="dcount"><b class="num">' + rows.length + '</b> صفقة معروضة</span></div>';

    var body = head + kpis + bar;

    if (!rows.length) {
      body += '<div class="dempty"><div class="ic">' + ICON.case + '</div><b>مفيش صفقات بالفلتر ده</b>' +
        '<p>' + (q ? 'مفيش صفقة بالاسم اللي بتدور عليه. جرّب جزء من الاسم أو امسح البحث.' : 'الفلاتر الحالية مش مطابقة لأي صفقة. اختار «الكل» تشوف كل الصفقات.') + '</p>' +
        '<button type="button" class="btn sm" data-act="dreset">امسح البحث والفلتر</button></div>';
    } else if (view === 'board') {
      var stages = [['عرض سعر', 'quote'], ['تفاوض', 'nego'], ['حجز', 'book'], ['تعاقد', 'contract'], ['مقفولة', 'closed']];
      body += '<div class="dboard">' + stages.map(function (sg) {
        var arr = rows.filter(function (d) { return sg[1] === 'closed' ? d.status !== 'open' : (d.status === 'open' && d.stage === sg[0]); });
        return '<section class="dcol"><header class="dcol-h"><span class="dt">' + sg[0] + '</span>' +
          '<span class="dc"><b class="num">' + arr.length + '</b> · <span class="num">' + A.money(sum(arr)) + '</span> م</span></header>' +
          '<div class="dcol-b">' + (arr.length ? arr.map(function (d) {
            var l = A.leadOf(d.leadId) || { name: '—' };
            return '<article class="ddeal" data-act="open" data-id="' + d.leadId + '" tabindex="0">' +
              '<div class="dd-top"><span class="dd-nm">' + A.esc(l.name) + '</span>' +
              '<span class="dd-v num">' + Math.round(d.value).toLocaleString('en-US') + '<small>ج.م</small></span></div>' +
              '<div class="dd-unit">' + A.esc(d.unit) + '</div>' +
              '<div class="dd-meta"><span class="av sm">' + A.esc(A.initials(ownerName(d))) + '</span>' +
              '<span class="dd-own">' + A.esc(ownerName(d)) + '</span>' +
              '<span class="dd-dt num">' + A.fmtDate(d.expectedClose) + '</span>' + statPill(d) + '</div>' +
              (d.status === 'open'
                ? '<div class="dd-acts"><button type="button" class="dd-b" data-act="stage" data-id="' + d.id + '">نقل مرحلة</button>' +
                  '<button type="button" class="dd-b pr" data-act="close" data-id="' + d.id + '">إقفال</button></div>'
                : '') +
              '</article>';
          }).join('') : '<div class="dcol-e">مفيش صفقات في المرحلة دي</div>') + '</div></section>';
      }).join('') + '</div>';
    } else {
      body += '<div class="card dtablecard"><div class="tblwrap"><table class="tbl keephead"><thead><tr>' +
        '<th>العميل</th><th>الوحدة</th><th>المرحلة</th><th class="ta-l">القيمة</th><th>المسؤول</th><th>الإقفال المتوقع</th><th>الحالة</th><th>إجراء</th>' +
        '</tr></thead><tbody>' + rows.map(function (d) {
          var l = A.leadOf(d.leadId) || { name: '—' };
          return '<tr data-act="open" data-id="' + d.leadId + '">' +
            '<td><div class="dtc"><span class="av sm">' + A.esc(A.initials(l.name)) + '</span><b>' + A.esc(l.name) + '</b></div></td>' +
            '<td class="dtu">' + A.esc(d.unit) + '</td>' +
            '<td><span class="dstage">' + A.esc(d.stage) + '</span></td>' +
            '<td class="ta-l num dv">' + Math.round(d.value).toLocaleString('en-US') + ' <small>ج.م</small></td>' +
            '<td>' + A.esc(ownerName(d)) + '</td>' +
            '<td class="num">' + A.fmtDate(d.expectedClose) + '</td>' +
            '<td>' + statPill(d) + '</td>' +
            '<td>' + (d.status === 'open'
              ? '<select class="sel dsel" data-act="dstage" data-id="' + d.id + '">' + ['عرض سعر', 'تفاوض', 'حجز', 'تعاقد'].map(function (sg) {
                return '<option value="' + sg + '"' + (sg === d.stage ? ' selected' : '') + '>' + sg + '</option>';
              }).join('') + '</select>'
              : '<span class="muted">—</span>') + '</td>' +
            '</tr>';
        }).join('') + '</tbody></table></div></div>';
    }
    return A.shell('الصفقات', 'المراحل والإقفال', body, 'deals');
  }

  /* ---------- dashboard ---------- */
  function monthStart() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1).getTime(); }
  function inMonth(iso) { return iso && new Date(iso).getTime() >= monthStart(); }

  function statsFor(uid) {
    var leads = A.DB.leads.filter(function (l) { return !uid || l.ownerId === uid; });
    var ids = {}; leads.forEach(function (l) { ids[l.id] = 1; });
    var acts = A.DB.activities.filter(function (a) { return ids[a.leadId] && inMonth(a.at); });
    var deals = A.DB.deals.filter(function (d) { return ids[d.leadId]; });
    var won = deals.filter(function (d) { return d.status === 'won' && inMonth(d.closedAt); });
    var newLeads = leads.filter(function (l) { return inMonth(l.createdAt); });
    return {
      leads: leads.length,
      newLeads: newLeads.length,
      calls: acts.filter(function (a) { return a.type === 'call'; }).length,
      wa: acts.filter(function (a) { return a.type === 'whatsapp'; }).length,
      visits: acts.filter(function (a) { return a.type === 'visit'; }).length,
      notes: acts.filter(function (a) { return a.type === 'note'; }).length,
      deals: won.length,
      value: won.reduce(function (a, d) { return a + d.value; }, 0),
      points: acts.filter(function (a) { return a.type === 'call'; }).length * 1 + acts.filter(function (a) { return a.type === 'visit'; }).length * 3 + won.length * 20
    };
  }

  function stageCards(leads, byStatus) {
    var total = leads.length || 1;
    var list = A.DB.statuses.filter(function (s) { return s.kind !== 'lost'; });
    return '<div class="card"><div class="ch"><div class="t">كل المعلومات</div><div class="m"><span class="num">' + leads.length + '</span> ليد</div></div>' +
      '<div class="stagegrid">' + list.map(function (s) {
        var v = byStatus[s.id] || 0, pc = (v / total * 100).toFixed(2);
        return '<div class="stagecard" data-act="stage-open" data-v="' + s.id + '">' +
          '<div class="r"><span class="cnt num">' + v + '</span><span class="pc num">' + pc + '%</span></div>' +
          '<div class="lb">' + A.esc(s.name) + '</div></div>';
      }).join('') + '</div></div>';
  }
  function leaderCard(rows) {
    return '<div class="card"><div class="ch"><div class="t">ترتيب الفريق</div><div class="m">ديسمبر · بالنقط</div></div>' +
      rows.map(function (r, i) {
        return '<div class="lbrow">' +
          '<span class="av">' + A.esc(A.initials(r.u.name)) + '</span>' +
          '<div class="t" style="flex:1;min-width:0"><b>' + A.esc(r.u.name) + '</b><span>' + A.roleName(r.u.role) + ' · ' + r.s.deals + ' صفقة</span></div>' +
          '<div style="text-align:left"><div class="pts num">' + r.s.points + '</div><div class="muted" style="font-size:9.5px">نقطة</div></div>' +
          '<span class="rk num ' + (i === 0 ? 'g' : i === 1 ? 's' : 'b') + '">' + (i + 1) + '</span></div>';
      }).join('') + '</div>';
  }
  function meetingsCard(leads) {
    var arr = leads.filter(function (l) { return l.nextAt && A.statusOf(l.status).kind === 'open'; })
      .sort(function (a, b) { return new Date(a.nextAt) - new Date(b.nextAt); }).slice(0, 4);
    var MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return '<div class="card"><div class="ch"><div class="t">المواعيد القادمة</div><div class="m"><span class="num">' + arr.length + '</span></div></div>' +
      (arr.length ? arr.map(function (l) {
        var d = new Date(l.nextAt);
        return '<div class="meet" data-act="open" data-id="' + l.id + '" style="cursor:pointer">' +
          '<div class="datebadge"><span class="d num">' + d.getDate() + '</span><span class="mo">' + MN[d.getMonth()] + '</span></div>' +
          '<div style="flex:1;min-width:0"><b style="font-size:12px">' + A.esc(l.name) + '</b>' +
          '<div class="muted" style="font-size:10.5px">' + A.esc(l.project) + ' · ' + A.esc(A.userOf(l.ownerId).name) + '</div></div>' +
          '<div style="text-align:left;font-size:11px">' + nextLabel(l) + '<br><span class="num muted">' + A.fmtTime(l.nextAt) + '</span></div></div>';
      }).join('') : '<div class="muted" style="font-size:12px">مفيش مواعيد</div>') + '</div>';
  }
  function donutCard(acts) {
    var calls = acts.filter(function (a) { return a.type === 'call'; }).length;
    var was = acts.filter(function (a) { return a.type === 'whatsapp'; }).length;
    var vis = acts.filter(function (a) { return a.type === 'visit'; }).length;
    var tot = calls + was + vis || 1;
    var R = 34, C = 2 * Math.PI * R;
    var a1 = calls / tot * C, a2 = was / tot * C, a3 = vis / tot * C;
    return '<div class="card"><div class="ch"><div class="t">أنشطة اليوم</div><div class="m">المكالمات والرسايل والمعاينات</div></div>' +
      '<div class="donutwrap"><svg width="92" height="92" viewBox="0 0 92 92">' +
      '<circle cx="46" cy="46" r="' + R + '" fill="none" stroke="#EDEAE2" stroke-width="11"/>' +
      '<circle cx="46" cy="46" r="' + R + '" fill="none" stroke="#3D5A78" stroke-width="11" stroke-dasharray="' + a1 + ' ' + (C - a1) + '" transform="rotate(-90 46 46)"/>' +
      '<circle cx="46" cy="46" r="' + R + '" fill="none" stroke="#8FA6BC" stroke-width="11" stroke-dasharray="' + a2 + ' ' + (C - a2) + '" stroke-dashoffset="' + (-a1) + '" transform="rotate(-90 46 46)"/>' +
      '<circle cx="46" cy="46" r="' + R + '" fill="none" stroke="#C9D6E2" stroke-width="11" stroke-dasharray="' + a3 + ' ' + (C - a3) + '" stroke-dashoffset="' + (-(a1 + a2)) + '" transform="rotate(-90 46 46)"/>' +
      '<text x="46" y="51" text-anchor="middle" font-size="17" font-weight="600" fill="#22303B">' + (calls + was + vis) + '</text></svg>' +
      '<div class="dlegend"><div><i style="background:#3D5A78"></i>مكالمات <b class="num">' + calls + '</b></div>' +
      '<div><i style="background:#8FA6BC"></i>واتساب <b class="num">' + was + '</b></div>' +
      '<div><i style="background:#C9D6E2"></i>معاينات <b class="num">' + vis + '</b></div></div></div></div>';
  }
  function tabsCard(leads) {
    var tab = A.state.dashTab || 'feed';
    var tabs = [['feed', 'أحدث الأنشطة'], ['new', 'ليدز جديدة'], ['assign', 'التعيينات الحديثة'], ['deal', 'عندها صفقات']];
    var ids = {}; leads.forEach(function (l) { ids[l.id] = 1; });
    var items = '';
    if (tab === 'feed') {
      items = A.DB.activities.filter(function (a) { return ids[a.leadId]; })
        .sort(function (a, b) { return new Date(b.at) - new Date(a.at); }).slice(0, 7).map(function (a) {
          var l = A.leadOf(a.leadId);
          return '<div class="ev"><div class="h"><b>' + actName(a.type) + '</b><span>·</span><span>' + A.esc(l ? l.name : '—') + '</span>' +
            '<span>·</span><span>' + A.relDay(a.at) + ' <span class="num">' + A.fmtTime(a.at) + '</span></span>' +
            '<span>·</span><span>' + A.esc(A.userOf(a.by).name) + '</span></div><div class="x">' + A.esc(a.text) + '</div></div>';
        }).join('');
    } else if (tab === 'new') {
      items = leads.slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); }).slice(0, 7).map(function (l) {
        return '<div class="ev"><div class="h"><b>' + A.esc(l.name) + '</b><span>·</span><span>' + A.esc(l.source) + '</span>' +
          '<span>·</span><span class="num">' + A.fmtDate(l.createdAt) + '</span></div>' +
          '<div class="x">' + A.esc(l.project) + ' · ' + A.esc(l.interest) + ' · <span class="num">' + A.money(l.budget) + '</span> ج.م</div></div>';
      }).join('');
    } else if (tab === 'assign') {
      items = leads.filter(function (l) { return l.createdBy !== l.ownerId; })
        .sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); }).slice(0, 7).map(function (l) {
          return '<div class="ev"><div class="h"><b>' + A.esc(l.name) + '</b><span>·</span><span>من ' + A.esc(A.userOf(l.createdBy).name) + '</span>' +
            '<span>·</span><span>إلى ' + A.esc(A.userOf(l.ownerId).name) + '</span></div><div class="x">' + A.esc(l.project) + ' · ' + statusBadge(l.status) + '</div></div>';
        }).join('');
    } else {
      items = leads.filter(function (l) { return l.dealId; }).slice(0, 7).map(function (l) {
        var d = A.dealOf(l.dealId);
        return '<div class="ev"><div class="h"><b>' + A.esc(l.name) + '</b><span>·</span><span>' + A.esc(d ? d.stage : '') + '</span></div>' +
          '<div class="x">' + A.esc(d ? d.unit : '') + ' · <span class="num">' + A.money(d ? d.value : 0) + '</span> ج.م</div></div>';
      }).join('');
    }
    return '<div class="card"><div class="wtabs" style="margin-bottom:6px">' + tabs.map(function (t) {
      return '<button class="' + (tab === t[0] ? 'on' : '') + '" data-act="dashtab" data-v="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div><div class="feed">' + (items || '<div class="muted" style="font-size:12px">مفيش حاجة هنا</div>') + '</div></div>';
  }
  function targetsCard(rows, targetTotal, value) {
    return '<div class="card"><div class="ch"><div class="t">أهداف الشهر</div><div class="m"><span class="num">' + A.money(value) + '</span> من <span class="num">' + A.money(targetTotal) + '</span> مليون</div></div>' +
      rows.map(function (r) {
        var pct = r.u.target ? Math.min(100, Math.round(r.s.value / r.u.target * 100)) : 0;
        return '<div class="trow"><div class="h"><div class="nm">' + A.esc(r.u.name) + '</div><div class="vl"><span class="num">' + A.money(r.s.value) + '</span> من <span class="num">' + A.money(r.u.target) + '</span> مليون · <span class="num">' + pct + '%</span></div></div>' +
          '<div class="ttrack"><div class="tfill" style="width:' + pct + '%"></div></div></div>';
      }).join('') + '</div>';
  }
  function recentDealsCard(deals) {
    var arr = deals.slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); }).slice(0, 6);
    return '<div class="card"><div class="ch"><div class="t">آخر الصفقات</div><div class="m"><span class="num">' + deals.length + '</span> صفقة</div></div>' +
      (arr.length ? arr.map(function (d) {
        var l = A.leadOf(d.leadId);
        return '<div class="mini" data-act="open" data-id="' + d.leadId + '" style="cursor:pointer"><span class="av">' + A.esc(A.initials(l ? l.name : '—')) + '</span>' +
          '<div class="t"><b>' + A.esc(l ? l.name : '—') + '</b><span>' + A.esc(d.stage) + ' · ' + A.esc(A.userOf(d.ownerId).name) + '</span></div>' +
          '<div style="font-size:11.5px;text-align:left;font-weight:600;color:var(--navy)" class="num">' + A.money(d.value) + ' م' +
          (d.status === 'won' ? '<br><span class="ok" style="font-weight:500">مكسبة</span>' : d.status === 'lost' ? '<br><span class="late" style="font-weight:500">خاسرة</span>' : '') + '</div></div>';
      }).join('') : '<div class="muted" style="font-size:12px">مفيش صفقات لسه</div>') + '</div>';
  }
  function viewDash() {
    var leads = A.scope();
    var ids = {}; leads.forEach(function (l) { ids[l.id] = 1; });
    var acts = A.DB.activities.filter(function (a) { return ids[a.leadId] && inMonth(a.at); });
    var deals = A.scopedDeals();
    var won = deals.filter(function (d) { return d.status === 'won' && inMonth(d.closedAt); });
    var value = won.reduce(function (a, d) { return a + d.value; }, 0);
    var newLeads = leads.filter(function (l) { return inMonth(l.createdAt); }).length;
    var wonAll = deals.filter(function (d) { return d.status === 'won'; }).length;
    var conv = leads.length ? Math.round(wonAll / leads.length * 100) : 0;
    var calls = acts.filter(function (a) { return a.type === 'call'; }).length;

    var byStatus = {};
    A.DB.statuses.forEach(function (s) { byStatus[s.id] = 0; });
    leads.forEach(function (l) { byStatus[l.status] = (byStatus[l.status] || 0) + 1; });

    var users = A.scopedUsers().filter(function (u) { return u.role !== 'manager'; });
    var rows = users.map(function (u) { return { u: u, s: statsFor(u.id) }; });
    rows.sort(function (a, b) { return b.s.points - a.s.points; });
    var targetTotal = users.reduce(function (a, u) { return a + (u.target || 0); }, 0);

    var totalL = leads.length || 1;
    var pctOf = function (n, base) { return ((n / (base || totalL)) * 100).toFixed(2) + '%'; };
    var openDeals = deals.filter(function (d) { return d.status === 'open'; }).length;
    var wonDeals = deals.filter(function (d) { return d.status === 'won'; }).length;
    var visits = acts.filter(function (a) { return a.type === 'visit'; }).length;
    var msgs = acts.filter(function (a) { return a.type === 'whatsapp'; }).length;

    var cells = [
      ['ليد جديد', byStatus['new'] || 0, totalL, 'stage-open', 'new'],
      ['لم يتم الرد', byStatus['noans'] || 0, totalL, 'stage-open', 'noans'],
      ['متابعة', byStatus['follow'] || 0, totalL, 'stage-open', 'follow'],
      ['مهتم', byStatus['interest'] || 0, totalL, 'stage-open', 'interest'],
      ['معاينة', byStatus['visit'] || 0, totalL, 'stage-open', 'visit'],
      ['عرض سعر', byStatus['quote'] || 0, totalL, 'stage-open', 'quote'],
      ['تفاوض', byStatus['nego'] || 0, totalL, 'stage-open', 'nego'],
      ['حجز', byStatus['book'] || 0, totalL, 'stage-open', 'book'],
      ['تعاقد', byStatus['contract'] || 0, totalL, 'stage-open', 'contract'],
      ['مقفول', byStatus['won'] || 0, totalL, 'stage-open', 'won'],
      ['مرفوض', byStatus['lost'] || 0, totalL, 'stage-open', 'lost'],
      ['مؤجل', byStatus['later'] || 0, totalL, 'stage-open', 'later'],
      ['إجمالي الليدز', leads.length, totalL, 'go', '#/workspace'],
      ['صفقات مفتوحة', openDeals, deals.length || 1, 'go', '#/deals'],
      ['صفقات مكسبة', wonDeals, deals.length || 1, 'go', '#/deals'],
      ['نسبة التحويل', conv + '%', 0, 'go', '#/analytics']
    ];
    var grid = cells.map(function (c) {
      var p = c[2] ? pctOf(c[1], c[2]) : '';
      var attr = c[3] === 'go' ? 'data-act="go" data-go="' + c[4] + '"' : 'data-act="stage-open" data-v="' + c[4] + '"';
      return '<button type="button" class="dxst" ' + attr + ' title="' + A.esc(c[0]) + ' — اعرض التفاصيل">' +
        '<span class="dxst-t"><span class="p num">' + p + '</span><span class="n num">' + c[1] + '</span></span>' +
        '<span class="dxst-l">' + c[0] + '</span></button>';
    }).join('');

    var teamTab = A.state.dxTeam || 'day';
    var teamRows = rows.slice(0, 7).map(function (r, i) {
      var pts = teamTab === 'day' ? Math.round(r.s.points / 22) : r.s.points;
      return '<button type="button" class="dxp" data-act="team-open" data-v="' + r.u.id + '" title="ليدز ' + A.esc(r.u.name) + '">' +
        '<span class="rk num">' + (i + 1) + '</span>' +
        '<span class="av">' + A.esc(A.initials(r.u.name)) + '</span>' +
        '<span class="tx"><b>' + A.esc(r.u.name) + '</b><i>' + A.esc(A.roleName(r.u.role)) + '</i>' +
        '<u class="num">' + pts + ' نقطة</u></span></button>';
    }).join('');

    var meetings = leads.filter(function (l) { return l.nextAt; }).sort(function (a, b) { return new Date(a.nextAt) - new Date(b.nextAt); }).slice(0, 2);
    var recentDeals = deals.filter(function (d) { return d.status === 'won'; }).slice(0, 2);
    var sideTab = A.state.dxSide || 'meet';
    var sideItems = (sideTab === 'meet' ? meetings.map(function (l) {
      var d = new Date(l.nextAt);
      return '<button type="button" class="dxev" data-act="open" data-id="' + l.id + '"><span class="dt"><b class="num">' + d.getDate() + '</b><i>' + A.monthShort(d) + '</i></span>' +
        '<span class="tx"><b>' + A.esc(l.name) + '</b><i>' + A.esc(l.interest || 'متابعة') + '</i></span>' +
        '<span class="tm num">' + A.fmtTime(l.nextAt) + '</span></button>';
    }) : recentDeals.map(function (d) {
      var l = A.leadOf(d.leadId) || { name: '—' };
      return '<button type="button" class="dxev" data-act="open" data-id="' + d.leadId + '"><span class="dt ok"><b>✓</b></span>' +
        '<span class="tx"><b>' + A.esc(l.name) + '</b><i>' + A.esc(d.stage) + '</i></span>' +
        '<span class="tm num">' + A.money(d.value) + '</span></button>';
    })).join('') || '<div class="empty sm">مفيش حاجة قريبة</div>';

    var now = new Date();
    var body = '<div class="dxhead"><div class="layoutchip"><span class="dot"></span>عقاري CRM</div></div>' +
      '<div class="dxrow">' +
        '<div class="dxcol dxside">' +
          '<div class="dxwel">' +
            '<div class="dxwel-top"><span class="av lg">' + A.esc(A.initials(A.ME.name)) + '</span>' +
              '<span class="tx"><b>أهلاً ' + A.esc(A.ME.name.split(' ')[0]) + '</b><i>' + A.esc(A.roleName(A.ME.role)) + '</i></span></div>' +
            '<div class="dxwel-dt num">' + A.weekdayAr(now) + '، ' + now.getDate() + ' ' + A.monthAr(now) + ' ' + now.getFullYear() + ' — ' + A.fmtTime(now) + '</div>' +
          '</div>' +
          '<div class="card dxcard">' +
            '<div class="dxseg"><button class="' + (sideTab === 'meet' ? 'on' : '') + '" data-act="dxside" data-v="meet">الاجتماعات القادمة</button>' +
              '<button class="' + (sideTab === 'deals' ? 'on' : '') + '" data-act="dxside" data-v="deals">الصفقات الأخيرة</button></div>' +
            sideItems +
          '</div>' +
          '<div class="card dxcard">' +
            '<div class="dxcard-h">أنشطة اليوم</div>' +
            '<div class="dxcard-s">المكالمات والرسائل والاجتماعات</div>' +
            '<div class="dxdonut-wrap"><button type="button" class="dxdonut" data-act="audit-type" data-v="all" title="اعرض كل الأنشطة" style="background:conic-gradient(#2B5C8A 0 ' + Math.round(calls / Math.max(calls + msgs + visits, 1) * 100) + '%,#2F7D5B ' + Math.round(calls / Math.max(calls + msgs + visits, 1) * 100) + '% ' + Math.round((calls + msgs) / Math.max(calls + msgs + visits, 1) * 100) + '%,#8C6BB1 ' + Math.round((calls + msgs) / Math.max(calls + msgs + visits, 1) * 100) + '% 100%)">' +
              '<span class="num">' + (calls + msgs + visits) + '</span></button>' +
              '<div class="dxleg">' +
              '<button type="button" data-act="audit-type" data-v="call"><i style="background:#2B5C8A"></i>مكالمات <b class="num">' + calls + '</b></button>' +
              '<button type="button" data-act="audit-type" data-v="whatsapp"><i style="background:#2F7D5B"></i>رسائل <b class="num">' + msgs + '</b></button>' +
              '<button type="button" data-act="audit-type" data-v="visit"><i style="background:#8C6BB1"></i>زيارات <b class="num">' + visits + '</b></button></div></div>' +
          '</div>' +
        '</div>' +
        '<div class="dxcol dxteamc">' +
          '<div class="card dxcard dxteam">' +
            '<div class="dxseg"><button class="' + (teamTab === 'day' ? 'on' : '') + '" data-act="dxteam" data-v="day">اليوم</button>' +
              '<button class="' + (teamTab === 'week' ? 'on' : '') + '" data-act="dxteam" data-v="week">الأسبوع</button></div>' +
            teamRows +
          '</div>' +
        '</div>' +
        '<div class="dxcol dxmainc">' +
          '<div class="dxinfo"><button class="dxf" title="تصفية" data-act="go" data-go="#/workspace">' + ICON.filter + '</button>' +
            '<span>كل المعلومات: <b class="num">' + leads.length + '</b></span><span class="dxhint">اضغط أي مرحلة تشوف ليدزها في مساحة العمل</span></div>' +
          '<div class="dxgrid">' + grid + '</div>' +
          '<div class="dxmore"><button class="dxmore-b" data-act="go" data-go="#/statuses">عرض المزيد من المراحل</button>' +
            '<div class="dxchips">' +
              '<button type="button" data-act="audit-type" data-v="all">أحدث الأنشطة</button>' +
              '<button type="button" data-act="wsort" data-v="new">العملاء الجدد</button>' +
              '<button type="button" data-act="audit-type" data-v="followup">التحديثات الحديثة</button>' +
              '<button type="button" data-act="wstage" data-v="interest">العملاء المحتملون</button></div></div>' +
        '</div>' +
      '</div>';
    var tEnd = A.todayEnd();
    var tList = leads.filter(function (l) { return l.nextAt && new Date(l.nextAt).getTime() <= tEnd && A.statusOf(l.status).kind === 'open'; })
      .sort(function (a, b) { return new Date(a.nextAt) - new Date(b.nextAt); }).slice(0, 5);
    var tStrip = '<div class="dxcard dx-today card" style="margin-top:12px">' +
      '<div class="dxcard-h">متابعات النهاردة واللي فاتت <span class="num muted">' + tList.length + '</span>' +
        '<button class="b" data-act="go" data-go="#/followups">الكل</button></div>' +
      (tList.length ? '<div class="fulist tight">' + tList.map(function (l) {
        return '<div class="furow">' +
          '<div class="fu-l"><button class="fu-nm" data-act="open" data-id="' + l.id + '">' + A.esc(l.name) + '</button>' + statusBadge(l.status) +
            '<div class="fu-meta"><span class="' + (new Date(l.nextAt).getTime() < Date.now() ? 'late-t' : '') + '">' + A.relDay(l.nextAt) + ' · <span class="num">' + A.fmtTime(l.nextAt) + '</span></span>' +
            '<span class="sep">·</span><span>' + A.esc(l.project) + '</span></div></div>' +
          '<div class="fu-ph"><span class="num">' + A.esc(l.phone) + '</span>' +
            '<button class="ibtn" data-act="call" data-phone="' + A.esc(l.phone) + '" title="اتصال">' + ICON.phone + '</button>' +
            '<button class="ibtn" data-act="wa" data-phone="' + A.esc(l.phone) + '" title="واتساب">' + ICON.chat + '</button></div>' +
          '<div class="fu-act"><button class="qk ok" data-act="qk" data-v="answered" data-id="' + l.id + '">رد</button>' +
            '<button class="qk no" data-act="qk" data-v="noans" data-id="' + l.id + '">مردش</button>' +
            '<button class="ibtn" data-act="more" data-id="' + l.id + '" title="كل الإجراءات">⋯</button></div></div>';
      }).join('') + '</div>' : '<div class="empty sm">مفيش متابعات مستحقة النهاردة</div>') + '</div>';
    body += tStrip;
    return A.shell('لوحة التحكم', A.ME.role === 'manager' ? 'كل الفريق' : A.ME.role === 'leader' ? 'فريقي' : 'أرقامي', body, 'dash');
  }

  function kpi(k, v, unit, sub) {
    return '<div class="kpi' + (sub ? ' wide' : '') + '"><div class="k">' + k + '</div><div class="v"><span class="num">' + v + '</span>' + (unit ? ' <small>' + unit + '</small>' : '') + '</div>' +
      (sub ? '<div class="d">' + sub + '</div>' : '') + '</div>';
  }

  /* ---------- reports ---------- */
  function viewReports() {
    var rep = A.state.rep || 'month';
    var from = rep === 'month' ? monthStart() : rep === '30' ? Date.now() - 30 * 86400000 : 0;
    var users = A.scopedUsers().filter(function (u) { return u.role !== 'manager'; });
    var rows = users.map(function (u) {
      var leads = A.DB.leads.filter(function (l) { return l.ownerId === u.id && new Date(l.createdAt).getTime() >= from; });
      var ids = {}; leads.forEach(function (l) { ids[l.id] = 1; });
      var acts = A.DB.activities.filter(function (a) { return ids[a.leadId]; });
      var deals = A.DB.deals.filter(function (d) { return ids[d.leadId] && d.status === 'won' && new Date(d.closedAt).getTime() >= from; });
      var first = 0, cnt = 0;
      leads.forEach(function (l) {
        var own = A.DB.activities.filter(function (a) { return a.leadId === l.id && a.type !== 'create'; }).sort(function (a, b) { return new Date(a.at) - new Date(b.at); });
        if (own.length) { first += (new Date(own[0].at) - new Date(l.createdAt)) / 3600000; cnt++; }
      });
      return {
        u: u, leads: leads.length,
        calls: acts.filter(function (a) { return a.type === 'call'; }).length,
        wa: acts.filter(function (a) { return a.type === 'whatsapp'; }).length,
        visits: acts.filter(function (a) { return a.type === 'visit'; }).length,
        deals: deals.length,
        value: deals.reduce(function (a, d) { return a + d.value; }, 0),
        conv: leads.length ? Math.round(deals.length / leads.length * 100) : 0,
        resp: cnt ? (first / cnt).toFixed(1) : '—'
      };
    });
    var body = '<div class="chips">' + [['month', 'هذا الشهر'], ['30', 'آخر 30 يوم'], ['all', 'كل الفترة']].map(function (c) {
      return '<button class="chip ' + (rep === c[0] ? 'on' : '') + '" data-act="rep" data-f="' + c[0] + '">' + c[1] + '</button>';
    }).join('') + '</div>' +
      '<div class="card" style="padding:0;overflow:hidden"><div class="tblwrap"><table class="tbl keephead"><thead><tr>' +
      '<th style="padding-right:12px">الموظف</th><th class="n">ليدز</th><th class="n">مكالمات</th><th class="n">واتساب</th><th class="n">معاينات</th><th class="n">صفقات</th><th class="n">القيمة</th><th class="n">تحويل</th><th class="n">أول رد (س)</th>' +
      '</tr></thead><tbody>' + rows.map(function (r) {
        return '<tr data-act="team-open" data-v="' + r.u.id + '" style="cursor:pointer" title="اعرض ليدز ' + A.esc(r.u.name) + ' في مساحة العمل"><td class="who" style="padding-right:12px">' + A.esc(r.u.name) + '</td>' +
          '<td class="n">' + r.leads + '</td><td class="n">' + r.calls + '</td><td class="n">' + r.wa + '</td><td class="n">' + r.visits + '</td>' +
          '<td class="n">' + r.deals + '</td><td class="n">' + A.money(r.value) + ' م</td><td class="n">' + r.conv + '%</td><td class="n">' + r.resp + '</td></tr>';
      }).join('') +
        '<tr class="rep-tot"><td class="who" style="padding-right:12px">الإجمالي</td>' +
        '<td class="n">' + rows.reduce(function (a, r) { return a + r.leads; }, 0) + '</td>' +
        '<td class="n">' + rows.reduce(function (a, r) { return a + r.calls; }, 0) + '</td>' +
        '<td class="n">' + rows.reduce(function (a, r) { return a + r.wa; }, 0) + '</td>' +
        '<td class="n">' + rows.reduce(function (a, r) { return a + r.visits; }, 0) + '</td>' +
        '<td class="n">' + rows.reduce(function (a, r) { return a + r.deals; }, 0) + '</td>' +
        '<td class="n">' + A.money(rows.reduce(function (a, r) { return a + r.value; }, 0)) + ' م</td>' +
        '<td class="n">—</td><td class="n">—</td></tr>' +
        '</tbody></table></div></div>' +
      '<div class="btnrow" style="margin-top:11px"><button class="btn" data-act="export-rep">تصدير CSV</button>' +
      '<button class="btn" data-act="go" data-go="#/analytics">التحليلات</button>' +
      '<button class="btn" data-act="go" data-go="#/audit">سجل النشاط</button></div>' +
      '<div class="secttl"><div class="a">حسب المشروع</div></div>' +
      '<div class="card" style="padding:0;overflow:hidden"><div class="tblwrap"><table class="tbl keephead"><thead><tr><th style="padding-right:12px">المشروع</th><th class="n">ليدز</th><th class="n">صفقات</th><th class="n">القيمة</th></tr></thead><tbody>' +
      A.DB.projects.map(function (p) {
        var ls = A.scope().filter(function (l) { return l.project === p.name; });
        var ids = {}; ls.forEach(function (l) { ids[l.id] = 1; });
        var ds = A.DB.deals.filter(function (d) { return ids[d.leadId] && d.status === 'won'; });
        return '<tr><td class="who" style="padding-right:12px">' + A.esc(p.name) + '</td><td class="n">' + ls.length + '</td><td class="n">' + ds.length + '</td><td class="n">' + A.money(ds.reduce(function (a, d) { return a + d.value; }, 0)) + ' م</td></tr>';
      }).join('') + '</tbody></table></div></div>';
    return A.shell('التقارير', 'أرقام محسوبة من الشغل', body, 'reports');
  }

  /* ---------- notifications ---------- */
  function viewNotifications() {
    var list = A.myNotifs();
    var un = list.filter(function (n) { return !n.read; }).length;
    var nf = A.state.nfTab || 'all';
    var shown = nf === 'unread' ? list.filter(function (n) { return !n.read; }) : list;
    var body = '<div class="wbar"><div class="chips">' +
      '<button class="chip ' + (nf === 'all' ? 'on' : '') + '" data-act="nftab" data-v="all">الكل <span class="num">' + list.length + '</span></button>' +
      '<button class="chip ' + (nf === 'unread' ? 'on' : '') + '" data-act="nftab" data-v="unread">غير مقروء <span class="num">' + un + '</span></button></div>' +
      (un ? '<button class="btn sm" data-act="read-all">تحديد الكل كمقروء</button>' : '') + '</div>' +
      (shown.length ? '<div class="nlist">' + shown.map(function (n) {
        return '<div class="ni ' + (n.read ? 'read' : '') + '" data-act="notif" data-id="' + n.id + '">' +
          '<div class="dot"></div><div class="c"><div class="t">' + A.esc(n.title) + '</div><div class="b">' + A.esc(n.body) + '</div></div>' +
          '<div class="side"><div class="tm num">' + A.relDay(n.at) + ' ' + A.fmtTime(n.at) + '</div>' + (!n.read ? '<div class="go">افتح</div>' : '') + '</div></div>';
      }).join('') + '</div>' : '<div class="empty">' + (nf === 'unread' ? 'مفيش إشعارات غير مقروءة' : 'مفيش إشعارات') + '</div>');
    return A.shell('الإشعارات', 'آخر التحديثات', body, 'workspace');
  }

  /* ---------- settings ---------- */
  function viewSettings() {
    var isMgr = A.ME.role === 'manager';
    var body = '<div class="secttl"><div class="a">التذكير</div></div>' +
      '<div class="card"><div class="field"><label>التذكير قبل ميعاد المتابعة (بالدقايق)</label>' +
      '<input id="s-rem" inputmode="numeric" value="' + (A.DB.settings.reminderMinutes || 15) + '"></div>' +
      '<button class="btn sm primary" data-act="save-settings">حفظ</button></div>' +
      '<div class="secttl"><div class="a">المشاريع</div></div>' +
      '<div class="card">' + A.DB.projects.map(function (p) { return '<div class="dl"><span class="k">' + A.esc(p.name) + '</span><span class="v muted">' + A.scope().filter(function (l) { return l.project === p.name; }).length + ' ليد</span></div>'; }).join('') +
      (isMgr ? '<div class="field" style="margin-top:10px"><label>إضافة مشروع</label><input id="s-proj" placeholder="اسم المشروع"></div><button class="btn sm" data-act="add-project">إضافة</button>' : '') + '</div>' +
      '<div class="secttl"><div class="a">المصادر</div></div>' +
      '<div class="card">' + A.DB.sources.map(function (s) { return '<div class="dl"><span class="k">' + A.esc(s) + '</span><span class="v muted">' + A.scope().filter(function (l) { return l.source === s; }).length + ' ليد</span></div>'; }).join('') +
      (isMgr ? '<div class="field" style="margin-top:10px"><label>إضافة مصدر</label><input id="s-src" placeholder="اسم المصدر"></div><button class="btn sm" data-act="add-source">إضافة</button>' : '') + '</div>' +
      '<div class="secttl"><div class="a">حالات الليد</div></div>' +
      '<div class="card">' + A.DB.statuses.map(function (s) {
        return '<div class="dl"><span class="k">' + A.esc(s.name) + '</span><span class="v muted">' + (s.kind === 'won' ? 'مقفول' : s.kind === 'lost' ? 'مرفوض' : 'مفتوح') + ' · ' + A.scope().filter(function (l) { return l.status === s.id; }).length + '</span></div>';
      }).join('') + '</div>' +
      '<div class="secttl"><div class="a">الفريق والأهداف</div></div>' +
      '<div class="card" style="padding:0;overflow:hidden"><div class="tblwrap"><table class="tbl keephead"><thead><tr><th style="padding-right:12px">الموظف</th><th>الدور</th><th>الفريق</th><th class="n">الهدف الشهري</th></tr></thead><tbody>' +
      A.DB.users.map(function (u) {
        return '<tr><td class="who" style="padding-right:12px">' + A.esc(u.name) + '</td><td>' + A.roleName(u.role) + '</td><td>' + (u.team ? (u.team === 'A' ? 'فريق ١' : 'فريق ٢') : '—') + '</td>' +
          '<td class="n">' + (u.target ? A.money(u.target) + ' م' : '—') + '</td></tr>';
      }).join('') + '</tbody></table></div></div>' +
      '<div class="secttl"><div class="a">البيانات</div></div>' +
      '<div class="card"><div class="muted">البيانات محفوظة في المتصفح اللي إنت فاتح منه. تقدر تصدّرها كملف وترجع تستوردها في جهاز تاني.</div>' +
      '<div class="btnrow" style="margin-top:9px"><button class="btn sm" data-act="export-json">تصدير نسخة</button>' +
      '<label class="btn sm" style="cursor:pointer">استيراد نسخة<input type="file" id="json-file" accept=".json" style="display:none"></label>' +
      '<button class="btn sm" data-act="reset">إرجاع البيانات التجريبية</button></div></div>';
    return A.shell('الإعدادات', 'ضبط النظام', body, 'settings');
  }

  /* ---------- profile ---------- */
  function viewProfile() {
    var s = statsFor(A.ME.id);
    var body = '<div class="card" style="display:flex;gap:11px;align-items:center">' +
      '<div class="avatar" style="width:44px;height:44px;font-size:14px">' + A.esc(A.initials(A.ME.name)) + '</div>' +
      '<div><div style="font-size:14px;font-weight:600">' + A.esc(A.ME.name) + '</div>' +
      '<div class="muted">' + A.roleName(A.ME.role) + (A.ME.team ? ' · ' + (A.ME.team === 'A' ? 'فريق ١' : 'فريق ٢') : ' · كل الفرق') + '</div></div></div>' +
      '<div class="kpis" style="margin-top:10px">' +
      '<div class="kpi"><div class="k">ليدزي</div><div class="v num">' + s.leads + '</div></div>' +
      '<div class="kpi"><div class="k">صفقاتي</div><div class="v num">' + s.deals + '</div></div>' +
      '<div class="kpi"><div class="k">قيمتي</div><div class="v num">' + A.money(s.value) + '</div><div class="d">مليون ج.م</div></div>' +
      '<div class="kpi"><div class="k">نقاطي</div><div class="v num">' + s.points + '</div></div></div>' +
      '<div class="secttl"><div class="a">روابط</div></div>' +
      '<div class="card" style="padding:0">' +
      [['#/reports', 'التقارير'], ['#/notifications', 'الإشعارات'], ['#/settings', 'الإعدادات'], ['#/import', 'استيراد ليدز']].map(function (x) {
        return '<button class="dl" style="width:100%;background:none;border:0;cursor:pointer;padding:11px 13px;text-align:right" data-act="go" data-go="' + x[0] + '">' +
          '<span class="k" style="color:var(--ink);font-size:12px">' + x[1] + '</span><span class="v muted">›</span></button>';
      }).join('') + '</div>' +
      '<div class="btnrow" style="margin-top:12px"><button class="btn" data-act="logout">تغيير المستخدم</button></div>';
    return A.shell('حسابي', A.ME.name, body, 'profile');
  }

  window.Views = {
    login: viewLogin, workspace: viewWorkspace, lead: viewLead, followups: viewFollowups,
    newLead: viewNew, import: viewImport, deals: viewDeals, dash: viewDash,
    reports: viewReports, notifications: viewNotifications, settings: viewSettings, profile: viewProfile,
    statusBadge: statusBadge, statsFor: statsFor, actName: actName
  };
})();
