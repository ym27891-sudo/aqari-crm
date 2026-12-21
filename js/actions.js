/* الراوتر والأحداث والعمليات */
(function () {
  var A = window.App, V = window.Views;
  var ICON = A.ICON;

  function h(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  function el(id) { return document.getElementById(id); }
  function val(id) { var e = el(id); return e ? e.value.trim() : ''; }
  function num(id) { var v = val(id).replace(/[^\d.]/g, ''); return v ? parseFloat(v) : 0; }
  function localInput(d) {
    var x = new Date(d), p = function (n) { return n < 10 ? '0' + n : '' + n; };
    return x.getFullYear() + '-' + p(x.getMonth() + 1) + '-' + p(x.getDate()) + 'T' + p(x.getHours()) + ':' + p(x.getMinutes());
  }
  function tomorrow10() { var d = new Date(); d.setDate(d.getDate() + 1); d.setHours(10, 0, 0, 0); return d; }

  /* ---------- render ---------- */
  var lastHash = null;
  function render() {
    lastHash = location.hash;
    if (window.Extra && !A.DB.properties) { window.Extra.seedExtra(); }
    A.runRules();
    var r = A.parseHash();
    var html;
    if (!A.ME || r.name === 'login') html = V.login();
    else if (r.name === 'workspace') html = V.workspace();
    else if (r.name === 'lead') html = V.lead(r.id);
    else if (r.name === 'followups') html = V.followups();
    else if (r.name === 'new') html = V.newLead();
    else if (r.name === 'import') html = V.import();
    else if (r.name === 'deals') html = V.deals();
    else if (r.name === 'dash') html = V.dash();
    else if (r.name === 'analytics') html = window.An.view();
    else if (r.name === 'audit') html = window.An.audit();
    else if (r.name === 'reports') html = V.reports();
    else if (r.name === 'notifications') html = V.notifications();
    else if (r.name === 'settings') html = V.settings();
    else if (r.name === 'profile') html = V.profile();
    else if (r.name === 'properties') html = V.properties();
    else if (r.name === 'property') html = V.property(r.id);
    else if (r.name === 'brokers') html = V.brokers();
    else if (r.name === 'documents') html = V.documents();
    else if (r.name === 'checkins') html = V.checkins();
    else if (r.name === 'tasks') html = V.tasks();
    else if (r.name === 'calendar') html = V.calendar();
    else if (r.name === 'chat') html = V.chat();
    else if (r.name === 'team') html = V.team();
    else if (r.name === 'statuses') html = V.statuses();
    else if (r.name === 'more') html = V.more();
    else html = V.workspace();
    document.getElementById('app').innerHTML = html;
    if (r.name !== 'workspace') window.scrollTo(0, 0);
  }

  A.render = render;

  /* ---------- actions ---------- */
  function openTaskNew() {
    A.openModal('<h3>مهمة جديدة</h3><div class="field"><label>المهمة</label><input id="t-title" placeholder="متابعة عرض سعر"></div>' +
      '<div class="grid2"><div class="field"><label>النوع</label><select id="t-type">' +
      Object.keys(A.Extra.TTN).map(function (k) { return '<option value="' + k + '">' + A.Extra.TTN[k] + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>المُسند</label><select id="t-who">' + A.DB.users.map(function (u) { return '<option value="' + u.id + '"' + (u.id === A.ME.id ? ' selected' : '') + '>' + A.esc(u.name) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="grid2"><div class="field"><label>التاريخ</label><input id="t-date" type="date" value="' + new Date().toISOString().slice(0, 10) + '"></div>' +
      '<div class="field"><label>الوقت</label><input id="t-time" type="time" value="10:00"></div></div>' +
      '<div class="field"><label>الليد</label><select id="t-lead">' + A.scope().slice(0, 200).map(function (l) { return '<option value="' + l.id + '">' + A.esc(l.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="btnrow"><button class="btn primary" data-act="task-save">حفظ</button><button class="btn" data-act="close-modal">إلغاء</button></div>');
  }
  function openEventNew() {
    A.openModal('<h3>حدث جديد</h3><div class="field"><label>العنوان</label><input id="e-title" placeholder="معاينة وحدة"></div>' +
      '<div class="grid2"><div class="field"><label>التاريخ</label><input id="e-date" type="date" value="' + new Date().toISOString().slice(0, 10) + '"></div>' +
      '<div class="field"><label>الوقت</label><input id="e-time" type="time" value="11:00"></div></div>' +
      '<div class="grid2"><div class="field"><label>المدة (دقيقة)</label><input id="e-min" type="number" value="45"></div>' +
      '<div class="field"><label>المكان</label><input id="e-place" value="مقر الشركة"></div></div>' +
      '<div class="field"><label>الليد</label><select id="e-lead">' + A.scope().slice(0, 200).map(function (l) { return '<option value="' + l.id + '">' + A.esc(l.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="btnrow"><button class="btn primary" data-act="ev-save">حفظ</button><button class="btn" data-act="close-modal">إلغاء</button></div>');
  }
  function logActivity(leadId, type) {
    var l = A.leadOf(leadId); if (!l) return;
    var types = [['call', 'مكالمة'], ['whatsapp', 'واتساب'], ['visit', 'معاينة'], ['note', 'ملاحظة']];
    A.openModal('<h3>تسجيل نشاط</h3><div class="sub">' + A.esc(l.name) + ' · لازم تحدد المتابعة الجاية مع أي حفظ</div>' +
      '<div class="field"><label>نوع النشاط</label><select id="m-type">' + types.map(function (t) {
        return '<option value="' + t[0] + '"' + (t[0] === (type || 'call') ? ' selected' : '') + '>' + t[1] + '</option>';
      }).join('') + '</select></div>' +
      '<div class="field"><label>اللي حصل</label><textarea id="m-note" placeholder="اكتب ملخص سريع"></textarea></div>' +
      '<div class="field"><label>مدة المكالمة (دقايق)</label><input id="m-dur" inputmode="numeric" placeholder="3"></div>' +
      '<div class="field"><label>المتابعة الجاية *</label><input id="m-next" type="datetime-local" value="' + localInput(tomorrow10()) + '"></div>' +
      '<div class="field"><label>الأولوية</label><select id="m-pri">' + ['عالية', 'متوسطة', 'منخفضة'].map(function (p) { return '<option' + (p === 'متوسطة' ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select></div>' +
      '<div class="foot"><button class="btn" data-act="close-modal">إلغاء</button><button class="btn primary" data-act="save-log" data-id="' + l.id + '">حفظ</button></div>');
  }
  function saveLog(leadId) {
    var l = A.leadOf(leadId); if (!l) return;
    var next = val('m-next');
    if (!next) { A.toast('لازم تحدد ميعاد المتابعة الجاية'); return; }
    var type = val('m-type'), note = val('m-note') || ({ call: 'مكالمة', whatsapp: 'رسالة واتساب', visit: 'معاينة', note: 'ملاحظة' })[type];
    var at = new Date().toISOString();
    A.DB.activities.push({ id: 'A' + Date.now(), leadId: l.id, type: type, at: at, by: A.ME.id, dur: type === 'call' ? num('m-dur') : 0, text: note });
    l.lastNote = note; l.updatedAt = at;
    l.nextAt = new Date(next).toISOString(); l.nextPriority = val('m-pri');
    A.DB.followups.push({ id: 'F' + Date.now(), leadId: l.id, at: l.nextAt, priority: l.nextPriority, done: false, by: A.ME.id });
    A.DB.activities.push({ id: 'A' + Date.now() + 'f', leadId: l.id, type: 'followup', at: at, by: A.ME.id, text: 'تحديد متابعة: ' + A.relDay(l.nextAt) + ' ' + A.fmtTime(l.nextAt) });
    if (l.status === 'new') { l.status = 'follow'; A.DB.activities.push({ id: 'A' + Date.now() + 's', leadId: l.id, type: 'status', at: at, by: A.ME.id, text: 'جديد ← متابعة' }); }
    if (l.ownerId !== A.ME.id) A.pushNotif(l.ownerId, 'note', 'نشاط جديد على ليد ' + l.name, A.ME.name + ': ' + note, l.id);
    A.save(); A.closeModal(); render(); A.toast('تم تسجيل النشاط والمتابعة');
  }
  function openFollow(leadId) {
    var l = A.leadOf(leadId); if (!l) return;
    A.openModal('<h3>تحديد المتابعة</h3><div class="sub">' + A.esc(l.name) + '</div>' +
      '<div class="field"><label>الميعاد *</label><input id="m-next" type="datetime-local" value="' + localInput(l.nextAt ? new Date(l.nextAt) : tomorrow10()) + '"></div>' +
      '<div class="field"><label>الأولوية</label><select id="m-pri">' + ['عالية', 'متوسطة', 'منخفضة'].map(function (p) { return '<option' + (p === l.nextPriority ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select></div>' +
      '<div class="foot"><button class="btn" data-act="close-modal">إلغاء</button><button class="btn primary" data-act="save-follow" data-id="' + l.id + '">حفظ</button></div>');
  }
  function saveFollow(leadId) {
    var l = A.leadOf(leadId); if (!l) return;
    var next = val('m-next'); if (!next) { A.toast('اختار ميعاد'); return; }
    l.nextAt = new Date(next).toISOString(); l.nextPriority = val('m-pri'); l.updatedAt = new Date().toISOString();
    A.DB.followups.push({ id: 'F' + Date.now(), leadId: l.id, at: l.nextAt, priority: l.nextPriority, done: false, by: A.ME.id });
    A.DB.activities.push({ id: 'A' + Date.now(), leadId: l.id, type: 'followup', at: l.updatedAt, by: A.ME.id, text: 'تحديد متابعة: ' + A.relDay(l.nextAt) + ' ' + A.fmtTime(l.nextAt) });
    A.save(); A.closeModal(); render(); A.toast('اتحددت المتابعة');
  }
  function openStatus(leadId) {
    var l = A.leadOf(leadId); if (!l) return;
    A.openModal('<h3>تغيير الحالة</h3><div class="sub">' + A.esc(l.name) + ' · الحالة الحالية: ' + A.statusOf(l.status).name + '</div>' +
      '<div class="field"><label>الحالة الجديدة</label><select id="m-status">' + A.DB.statuses.map(function (s) {
        return '<option value="' + s.id + '"' + (s.id === l.status ? ' selected' : '') + '>' + A.esc(s.name) + '</option>';
      }).join('') + '</select></div>' +
      '<div class="field"><label>المتابعة الجاية (مطلوبة للحالات المفتوحة)</label><input id="m-next" type="datetime-local" value="' + localInput(l.nextAt ? new Date(l.nextAt) : tomorrow10()) + '"></div>' +
      '<div class="foot"><button class="btn" data-act="close-modal">إلغاء</button><button class="btn primary" data-act="save-status" data-id="' + l.id + '">حفظ</button></div>');
  }
  function saveStatus(leadId) {
    var l = A.leadOf(leadId); if (!l) return;
    var sid = val('m-status'), s = A.statusOf(sid), old = A.statusOf(l.status).name;
    if (s.kind === 'open' && !val('m-next')) { A.toast('الحالة المفتوحة محتاجة ميعاد متابعة'); return; }
    var at = new Date().toISOString();
    l.status = sid; l.updatedAt = at;
    if (s.kind === 'open') { l.nextAt = new Date(val('m-next')).toISOString(); }
    else { l.nextAt = null; }
    A.DB.activities.push({ id: 'A' + Date.now(), leadId: l.id, type: 'status', at: at, by: A.ME.id, text: old + ' ← ' + s.name });
    if (l.ownerId !== A.ME.id) A.pushNotif(l.ownerId, 'status', 'تغيير حالة — ' + l.name, old + ' ← ' + s.name, l.id);
    A.save(); A.closeModal(); render(); A.toast('اتغيرت الحالة');
  }
  function openConvert(leadId) {
    var l = A.leadOf(leadId); if (!l) return;
    A.openModal('<h3>تحويل لصفقة</h3><div class="sub">' + A.esc(l.name) + ' · القيمة مطلوبة</div>' +
      '<div class="field"><label>قيمة الصفقة (بالجنيه) *</label><input id="m-value" inputmode="numeric" placeholder="2400000"></div>' +
      '<div class="field"><label>الوحدة</label><input id="m-unit" value="' + A.esc(l.project) + ' — وحدة "></div>' +
      '<div class="field"><label>الإقفال المتوقع</label><input id="m-close" type="date" value="' + localInput(new Date(Date.now() + 14 * 86400000)).slice(0, 10) + '"></div>' +
      '<div class="foot"><button class="btn" data-act="close-modal">إلغاء</button><button class="btn primary" data-act="save-convert" data-id="' + l.id + '">تحويل</button></div>');
  }
  function saveConvert(leadId) {
    var l = A.leadOf(leadId); if (!l) return;
    var v = num('m-value');
    if (!v) { A.toast('اكتب قيمة الصفقة'); return; }
    var at = new Date().toISOString();
    var d = {
      id: 'D' + Date.now(), leadId: l.id, value: v, unit: val('m-unit') || l.project,
      stage: 'عرض سعر', ownerId: l.ownerId, createdAt: at,
      expectedClose: new Date(val('m-close') || Date.now() + 14 * 86400000).toISOString(), status: 'open', closedAt: null
    };
    A.DB.deals.push(d); l.dealId = d.id;
    var early = ['new', 'noans', 'follow', 'interest', 'visit'].indexOf(l.status) >= 0;
    if (early) l.status = 'quote';
    l.updatedAt = at;
    A.DB.activities.push({ id: 'A' + Date.now(), leadId: l.id, type: 'deal', at: at, by: A.ME.id, text: 'تحويل لصفقة بقيمة ' + A.moneyFull(v) });
    A.save(); A.closeModal(); A.state.tab = 'deal'; render(); A.toast('اتحولت لصفقة');
  }
  function openEdit(leadId) {
    var l = A.leadOf(leadId); if (!l) return;
    A.openModal('<h3>تعديل البيانات</h3><div class="sub">' + A.esc(l.name) + '</div>' +
      '<div class="field"><label>الاسم</label><input id="e-name" value="' + A.esc(l.name) + '"></div>' +
      '<div class="grid2"><div class="field"><label>الرقم</label><input id="e-phone" value="' + A.esc(l.phone) + '"></div>' +
      '<div class="field"><label>رقم بديل</label><input id="e-phone2" value="' + A.esc(l.phone2 || '') + '"></div></div>' +
      '<div class="grid2"><div class="field"><label>المصدر</label><select id="e-source">' + A.DB.sources.map(function (s) { return '<option' + (s === l.source ? ' selected' : '') + '>' + A.esc(s) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>المشروع</label><select id="e-project">' + A.DB.projects.map(function (p) { return '<option' + (p.name === l.project ? ' selected' : '') + '>' + A.esc(p.name) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="grid2"><div class="field"><label>الاهتمام</label><input id="e-interest" value="' + A.esc(l.interest) + '"></div>' +
      '<div class="field"><label>الميزانية</label><input id="e-budget" inputmode="numeric" value="' + l.budget + '"></div></div>' +
      '<div class="grid2"><div class="field"><label>التقييم (0-5)</label><input id="e-rating" inputmode="decimal" value="' + (l.rating || '') + '"></div>' +
      '<div class="field"><label>وسوم (بفاصلة)</label><input id="e-tags" value="' + A.esc((l.tags || []).join(', ')) + '"></div></div>' +
      '<div class="foot"><button class="btn" data-act="close-modal">إلغاء</button><button class="btn primary" data-act="save-edit" data-id="' + l.id + '">حفظ</button></div>');
  }
  function saveEdit(leadId) {
    var l = A.leadOf(leadId); if (!l) return;
    l.name = val('e-name') || l.name; l.phone = val('e-phone') || l.phone; l.phone2 = val('e-phone2');
    l.source = val('e-source'); l.project = val('e-project'); l.interest = val('e-interest');
    l.budget = num('e-budget') || l.budget; l.rating = Math.min(5, Math.max(0, parseFloat(val('e-rating')) || 0));
    l.tags = val('e-tags') ? val('e-tags').split(',').map(function (s) { return s.trim(); }).filter(Boolean) : [];
    l.updatedAt = new Date().toISOString();
    A.save(); A.closeModal(); render(); A.toast('اتحفظت البيانات');
  }
  function resetAdv() {
    A.state.adv = { status: [], owner: [], source: [], project: [], interest: [], tag: [], city: [], creator: [], campaign: [], quality: [], ctype: [], category: [], rating: 0, period: 'all', activity: 'all', due: 'all', flags: {} };
  }
  function quickCall(leadId, v) {
    var l = A.leadOf(leadId); if (!l) return;
    var noans = v === 'noans';
    var at = new Date().toISOString();
    var next = noans ? new Date(Date.now() + 3 * 3600000) : tomorrow10();
    l.status = noans ? 'noans' : 'follow';
    l.nextAt = next.toISOString(); l.nextPriority = noans ? 'عالية' : 'متوسطة';
    l.lastCallAt = at; l.updatedAt = at;
    l.lastNote = noans ? 'مكالمة — مردش' : 'مكالمة — رد';
    A.DB.activities.push({ id: 'A' + Date.now() + 'q', leadId: l.id, type: 'call', at: at, by: A.ME.id, dur: 0, text: l.lastNote });
    A.DB.activities.push({ id: 'A' + Date.now() + 's', leadId: l.id, type: 'status', at: at, by: A.ME.id, text: 'الحالة بقت ' + A.statusOf(l.status).name });
    A.DB.followups.push({ id: 'F' + Date.now() + 'q', leadId: l.id, at: l.nextAt, priority: l.nextPriority, done: false, by: A.ME.id });
    A.save(); A.closeModal(); render();
    A.toast(noans ? 'اتسجل مردش — المتابعة بعد 3 ساعات' : 'اتسجل رد — المتابعة بكرة 10 ص');
  }
  /* ---------- 8X-parity helpers: events + properties ---------- */
  function docAct(id, v) {
    var d = (A.DB.documents || []).filter(function (x) { return x.id === id; })[0]; if (!d) return;
    var now = new Date().toISOString();
    d.status = v;
    d.reviewedAt = v === 'pending' ? null : now;
    if (v === 'approved') d.note = 'تمت الموافقة';
    if (v === 'rejected') d.note = 'مرفوض — محتاج استكمال';
    if (v === 'pending') d.note = 'رجع للمراجعة';
    A.DB.activities.push({ id: 'A' + Date.now() + 'd' + v, leadId: d.leadId, type: 'note', at: now, by: A.ME.id, text: 'مستند «' + d.name + '» → ' + (v === 'approved' ? 'موافق عليه' : v === 'rejected' ? 'مرفوض' : 'قيد المراجعة') });
    A.save(); render();
    A.toast(v === 'approved' ? 'المستند اتوافق عليه' : v === 'rejected' ? 'المستند اترفض' : 'المستند رجع للمراجعة');
  }
  function ciIn() {
    var now = new Date().toISOString();
    A.DB.checkins = A.DB.checkins || [];
    A.DB.checkins.push({ id: 'ci' + Date.now(), userId: A.ME.id, inAt: now, outAt: null, note: '' });
    A.save(); render(); A.toast('اتسجل حضورك ' + A.fmtTime(now));
  }
  function ciOut() {
    var now = new Date().toISOString();
    var mine = (A.DB.checkins || []).filter(function (c) { return c.userId === A.ME.id && !c.outAt; })[0];
    if (!mine) { A.toast('مفيش حضور مفتوح'); return; }
    mine.outAt = now;
    A.save(); render(); A.toast('اتسجل انصرافك ' + A.fmtTime(now));
  }

  function propById(id) { return (A.DB.properties || []).filter(function (x) { return x.id === id; })[0]; }
  function propMoney(p) { return Math.round(p.price * 1e6).toLocaleString('en-US'); }

  function evOpen(id) {
    var e = (A.DB.events || []).filter(function (x) { return x.id === id; })[0]; if (!e) return;
    var l = e.leadId ? A.leadOf(e.leadId) : null;
    var ou = A.userOf(e.ownerId);
    A.openModal('<h3>' + A.esc(e.title) + '</h3><div class="sub">' + A.esc(e.leadName || 'بدون عميل') + (e.place ? ' · ' + A.esc(e.place) : '') + '</div>' +
      '<div class="grid2" style="margin-top:10px">' +
        '<div><div class="k">الموعد</div><div class="v num">' + A.fmtDate(e.startAt) + ' · ' + A.fmtTime(e.startAt) + '</div></div>' +
        '<div><div class="k">المدة</div><div class="v num">' + (e.minutes || 45) + ' دقيقة</div></div>' +
        '<div><div class="k">المسؤول</div><div class="v">' + A.esc(ou ? ou.name : '—') + '</div></div>' +
        '<div><div class="k">النوع</div><div class="v">' + A.esc(e.type === 'meeting' ? 'اجتماع' : e.type) + '</div></div></div>' +
      (l ? '<div class="actsheet">' +
        '<button data-act="call" data-phone="' + A.esc(l.phone) + '">اتصال</button>' +
        '<button data-act="wa" data-phone="' + A.esc(l.phone) + '">واتساب</button>' +
        '<button data-act="qk" data-v="answered" data-id="' + l.id + '">رد</button>' +
        '<button data-act="qk" data-v="noans" data-id="' + l.id + '">مردش</button>' +
        '<button data-act="follow" data-id="' + l.id + '">تحديد المتابعة الجاية</button>' +
        '<button data-act="open" data-id="' + l.id + '">فتح الليد</button></div>' : '') +
      '<div class="foot"><button class="btn" data-act="close-modal">إغلاق</button></div>');
  }

  var PROP_STATUS_AR = { available: 'متاحة', rented: 'مؤجرة', sold: 'مباعة', reserved: 'محجوزة', blocked: 'محجوب' };
  function propStat(id, v) {
    var p = propById(id); if (!p) return;
    p.status = v; p.updatedAt = new Date().toISOString();
    A.save(); render();
    A.toast('حالة الوحدة بقت ' + (PROP_STATUS_AR[v] || v));
  }
  function propCopy(id) {
    var p = propById(id); if (!p) return;
    try { navigator.clipboard.writeText(p.code); } catch (e) { }
    A.toast('اتنسخ كود الوحدة ' + p.code);
  }
  function propShare(id) {
    var p = propById(id); if (!p) return;
    var txt = 'وحدة ' + p.type + ' — ' + p.project + '\nكود: ' + p.code + '\nالمساحة: ' + p.area + ' متر مربع\nالسعر: ' + propMoney(p) + ' ج.م\nللتفاصيل كلمني.';
    window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank');
  }
  function propMore(id) {
    var p = propById(id); if (!p) return;
    A.openModal('<h3>إجراءات الوحدة</h3><div class="sub">' + A.esc(p.code) + ' · ' + A.esc(p.project) + ' · ' + A.esc(p.type) + '</div>' +
      '<div class="actsheet">' +
        '<button data-act="popen" data-id="' + p.id + '">فتح كارت الوحدة</button>' +
        '<button data-act="preq" data-id="' + p.id + '">طلب معاينة</button>' +
        '<button data-act="pshare" data-id="' + p.id + '">مشاركة على واتساب</button>' +
        '<button data-act="pcopy" data-id="' + p.id + '">نسخ الكود</button>' +
        '<button data-act="go" data-go="#/workspace">عملاء المشروع في مساحة العمل</button>' +
      '</div><div class="foot"><button class="btn" data-act="close-modal">إغلاق</button></div>');
  }
  function propReq(id) {
    var p = propById(id); if (!p) return;
    var ls = A.scope().filter(function (l) { return A.statusOf(l.status).kind === 'open'; }).slice(0, 60);
    var d = new Date(); d.setDate(d.getDate() + 1); d.setHours(12, 0, 0, 0);
    var dv = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    A.openModal('<h3>طلب معاينة</h3><div class="sub">' + A.esc(p.code) + ' · ' + A.esc(p.project) + '</div>' +
      '<div class="form"><label>العميل<select id="rq-lead">' + ls.map(function (l) {
        return '<option value="' + l.id + '"' + (l.project === p.project ? ' selected' : '') + '>' + A.esc(l.name) + ' — ' + A.esc(l.phone) + '</option>';
      }).join('') + '</select></label>' +
      '<label>التاريخ<input id="rq-date" type="date" value="' + dv + '"></label>' +
      '<label>الساعة<input id="rq-time" type="time" value="12:00"></label></div>' +
      '<div class="btnrow"><button class="btn primary" data-act="preq-save" data-id="' + p.id + '">احفظ المعاينة</button>' +
      '<button class="btn" data-act="close-modal">إلغاء</button></div>');
  }
  function propReqSave(id) {
    var p = propById(id); if (!p) return;
    var sel = el('rq-lead'); var l = sel ? A.leadOf(sel.value) : null;
    if (!l) { A.toast('اختار عميل'); return; }
    var at = new Date(val('rq-date') + 'T' + (val('rq-time') || '12:00') + ':00');
    if (isNaN(at.getTime())) { A.toast('التاريخ مش صح'); return; }
    var now = new Date().toISOString();
    A.DB.events.push({ id: 'ev' + Date.now(), title: 'معاينة ' + p.code + ' — ' + p.project, type: 'visit',
      startAt: at.toISOString(), minutes: 45, leadId: l.id, leadName: l.name, ownerId: A.ME.id, place: p.project });
    l.nextAt = at.toISOString(); l.nextPriority = 'عالية'; l.updatedAt = now;
    if (A.statusOf(l.status).kind === 'open' && (l.status === 'new' || l.status === 'noans' || l.status === 'follow')) l.status = 'visit';
    A.DB.followups.push({ id: 'F' + Date.now() + 'v', leadId: l.id, at: l.nextAt, priority: 'عالية', done: false, by: A.ME.id });
    A.DB.activities.push({ id: 'A' + Date.now() + 'v', leadId: l.id, type: 'visit', at: now, by: A.ME.id, text: 'معاينة ' + p.code + ' — ' + p.project });
    A.save(); A.closeModal(); render();
    A.toast('اتحجزت معاينة يوم ' + A.fmtDate(at.toISOString()) + ' الساعة ' + A.fmtTime(at.toISOString()));
  }

  function dupLead(leadId) {
    var l = A.leadOf(leadId); if (!l) return;
    var c = A.clone(l), at = new Date().toISOString();
    c.id = 'L' + Date.now();
    c.name = l.name + ' — نسخة';
    c.status = 'new'; c.nextAt = null; c.dealId = null; c.rating = 0;
    c.ownerId = A.ME.id; c.createdBy = A.ME.id;
    c.createdAt = at; c.updatedAt = at; c.lastCallAt = null;
    c.lastNote = 'نسخة من ليد رقم ' + (l.no || l.id);
    c.tags = (l.tags || []).slice();
    A.DB.leads.push(c);
    A.DB.activities.push({ id: 'A' + Date.now() + 'c', leadId: c.id, type: 'create', at: at, by: A.ME.id, text: 'نسخة من ' + l.name });
    A.save(); A.closeModal(); render(); A.toast('اتعملت نسخة جديدة من الليد');
  }
  function openMore(leadId) {
    var l = A.leadOf(leadId); if (!l) return;
    A.openModal('<h3>إجراءات الليد</h3><div class="sub">' + A.esc(l.name) + ' · ' + A.esc(l.phone) + '</div>' +
      '<div class="actsheet">' +
      '<button data-act="log" data-id="' + l.id + '">تسجيل نشاط</button>' +
      '<button data-act="follow" data-id="' + l.id + '">تحديد المتابعة الجاية</button>' +
      '<button data-act="status" data-id="' + l.id + '">تغيير الحالة</button>' +
      '<button data-act="assign" data-id="' + l.id + '">تعيين لموظف</button>' +
      '<button data-act="convert" data-id="' + l.id + '">تحويل لصفقة</button>' +
      '<button data-act="dup" data-id="' + l.id + '">نسخ الليد</button>' +
      '<button data-act="edit" data-id="' + l.id + '">تعديل البيانات</button>' +
      '<button data-act="open" data-id="' + l.id + '">فتح صفحة الليد</button>' +
      '</div><div class="foot"><button class="btn" data-act="close-modal">إغلاق</button></div>');
  }
  function openDist(leadId) {
    var l = A.leadOf(leadId); if (!l) return;
    var us = A.scopedUsers().filter(function (u) { return u.role !== 'manager'; });
    if (!us.length) { A.toast('مفيش موظفين متاحين للتوزيع'); return; }
    var load = {};
    us.forEach(function (u) { load[u.id] = A.DB.leads.filter(function (x) { return x.ownerId === u.id; }).length; });
    A.openModal('<h3>توزيع الليد على موظف</h3>' +
      '<div class="sub">' + A.esc(l.name) + ' · ' + A.esc(l.source) + ' · ' + A.esc(l.project) + '</div>' +
      '<div class="distbox"><div><span class="k">المصدر</span><span class="v">' + A.esc(l.source) + '</span></div>' +
      '<div><span class="k">الحملة</span><span class="v">' + A.esc(l.campaign || '—') + '</span></div>' +
      '<div><span class="k">الاهتمام</span><span class="v">' + A.esc(l.interest) + '</span></div>' +
      '<div><span class="k">الميزانية</span><span class="v num">' + A.moneyFull(l.budget) + '</span></div>' +
      '<div><span class="k">وارد بتاريخ</span><span class="v num">' + A.fmtDate(l.createdAt) + '</span></div>' +
      '<div><span class="k">الحالة الحالية</span><span class="v">' + A.esc(A.statusOf(l.status).name) + ' — غير موزّع</span></div></div>' +
      '<div class="field"><label>الموظف *</label><select id="m-owner">' + us.map(function (u) {
        return '<option value="' + u.id + '">' + A.esc(u.name) + ' — ' + A.roleName(u.role) + ' · ' + load[u.id] + ' ليد شغال عليه</option>';
      }).join('') + '</select></div>' +
      '<div class="field"><label>ملاحظة للموظف (اختياري)</label><input id="m-note" placeholder="مثال: عميل جاد ومحتاج مكالمة النهاردة"></div>' +
      '<div class="foot"><button class="btn" data-act="close-modal">إلغاء</button><button class="btn primary" data-act="save-dist" data-id="' + l.id + '">توزيع</button></div>');
  }
  function saveDist(leadId) {
    var l = A.leadOf(leadId); if (!l) return;
    var oid = val('m-owner');
    if (!oid) { A.toast('اختار موظف'); return; }
    var at = new Date().toISOString(), note = val('m-note');
    var u = A.userOf(oid);
    l.ownerId = oid; l.updatedAt = at;
    l.tags = (l.tags || []).filter(function (t) { return t !== 'وارد جديد'; });
    A.DB.activities.push({ id: 'A' + Date.now(), leadId: l.id, type: 'assign', at: at, by: A.ME.id, text: 'توزيع: غير موزّع ← ' + u.name + (note ? ' — ' + note : '') });
    A.pushNotif(oid, 'assign', 'ليد جديد اتوزّع عليك — ' + l.name, (note || ('من ' + A.ME.name + ' · ' + l.source)), l.id);
    A.save(); A.closeModal(); render(); A.toast('اتوزّع على ' + u.name);
  }
  function openAssign(leadId) {
    var l = A.leadOf(leadId); if (!l) return;
    var us = A.scopedUsers().filter(function (u) { return u.role !== 'manager'; });
    A.openModal('<h3>تعيين لموظف</h3><div class="sub">' + A.esc(l.name) + ' · المسؤول الحالي: ' + A.esc(l.ownerId ? A.userOf(l.ownerId).name : 'غير موزّع') + '</div>' +
      '<div class="field"><label>الموظف</label><select id="m-owner">' + us.map(function (u) {
        return '<option value="' + u.id + '"' + (u.id === l.ownerId ? ' selected' : '') + '>' + A.esc(u.name) + '</option>';
      }).join('') + '</select></div>' +
      '<div class="foot"><button class="btn" data-act="close-modal">إلغاء</button><button class="btn primary" data-act="save-assign" data-id="' + l.id + '">تعيين</button></div>');
  }
  function saveAssign(leadId) {
    var l = A.leadOf(leadId); if (!l) return;
    var oid = val('m-owner');
    if (oid === l.ownerId) { A.closeModal(); return; }
    var oldName = A.userOf(l.ownerId).name;
    l.ownerId = oid; l.updatedAt = new Date().toISOString();
    A.DB.activities.push({ id: 'A' + Date.now(), leadId: l.id, type: 'assign', at: l.updatedAt, by: A.ME.id, text: 'تعيين: ' + oldName + ' ← ' + A.userOf(oid).name });
    A.pushNotif(oid, 'assign', 'تعيين جديد — ' + l.name, 'اتحول لك من ' + oldName, l.id);
    A.save(); A.closeModal(); render(); A.toast('اتعيّن');
  }
  function openStage(dealId) {
    var d = A.dealOf(dealId); if (!d) return;
    A.openModal('<h3>نقل مرحلة</h3><div class="sub">' + A.esc(A.leadOf(d.leadId).name) + ' · المرحلة الحالية: ' + A.esc(d.stage) + '</div>' +
      '<div class="field"><label>المرحلة</label><select id="m-stage">' + ['عرض سعر', 'تفاوض', 'حجز', 'تعاقد'].map(function (s) {
        return '<option' + (s === d.stage ? ' selected' : '') + '>' + s + '</option>';
      }).join('') + '</select></div>' +
      '<div class="foot"><button class="btn" data-act="close-modal">إلغاء</button><button class="btn primary" data-act="save-stage" data-id="' + d.id + '">حفظ</button></div>');
  }
  function saveStage(dealId) {
    var d = A.dealOf(dealId); if (!d) return;
    var s = val('m-stage'), l = A.leadOf(d.leadId);
    d.stage = s;
    var map = { 'عرض سعر': 'quote', 'تفاوض': 'nego', 'حجز': 'book', 'تعاقد': 'contract' };
    if (l && map[s]) l.status = map[s];
    if (l) A.DB.activities.push({ id: 'A' + Date.now(), leadId: l.id, type: 'deal', at: new Date().toISOString(), by: A.ME.id, text: 'الصفقة اتنقلت لمرحلة ' + s });
    A.save(); A.closeModal(); render(); A.toast('اتنقلت المرحلة');
  }
  function openClose(dealId) {
    var d = A.dealOf(dealId); if (!d) return;
    A.openModal('<h3>إقفال الصفقة</h3><div class="sub">' + A.esc(A.leadOf(d.leadId).name) + ' · ' + A.moneyFull(d.value) + '</div>' +
      '<div class="muted" style="margin-bottom:12px">الإقفال بيثبت القيمة في أرقام الشهر وبيحرك حالة الليد.</div>' +
      '<div class="foot"><button class="btn" data-act="save-close" data-id="' + d.id + '" data-r="lost">خسرناها</button>' +
      '<button class="btn primary" data-act="save-close" data-id="' + d.id + '" data-r="won">كسبناها</button></div>');
  }
  function saveClose(dealId, res) {
    var d = A.dealOf(dealId); if (!d) return;
    var l = A.leadOf(d.leadId), at = new Date().toISOString();
    d.status = res; d.closedAt = at; d.stage = 'مقفولة';
    if (l) {
      l.status = res === 'won' ? 'won' : 'lost'; l.nextAt = null; l.updatedAt = at;
      A.DB.activities.push({ id: 'A' + Date.now(), leadId: l.id, type: 'deal', at: at, by: A.ME.id, text: (res === 'won' ? 'الصفقة اتقفلت — كسبناها · ' : 'الصفقة اتقفلت — خسرناها · ') + A.moneyFull(d.value) });
      A.pushNotif(l.ownerId, 'deal', (res === 'won' ? 'صفقة اتقفلت — ' : 'صفقة خسرناها — ') + l.name, A.moneyFull(d.value), l.id);
      A.DB.users.filter(function (u) { return (u.role === 'leader' || u.role === 'manager') && u.id !== l.ownerId; }).forEach(function (u) {
        A.pushNotif(u.id, 'deal', (res === 'won' ? 'صفقة اتقفلت — ' : 'صفقة خسرناها — ') + l.name, A.userOf(l.ownerId).name + ' · ' + A.moneyFull(d.value), l.id);
      });
    }
    A.save(); A.closeModal(); render(); A.toast(res === 'won' ? 'مبروك، الصفقة اتقفلت' : 'اتقفلت كخسارة');
  }

  /* ---------- new lead ---------- */
  function saveLead(again) {
    var name = val('f-name'), phone = val('f-phone');
    if (!name) { A.toast('الاسم مطلوب'); return; }
    if (!/^01\d{9}$/.test(phone)) { A.toast('الرقم لازم يبدأ بـ 01 ويكون 11 رقم'); return; }
    if (A.DB.leads.some(function (l) { return l.phone === phone; })) { A.toast('الرقم ده موجود بالفعل'); return; }
    var at = new Date().toISOString();
    var next = val('f-next');
    var l = {
      id: 'L' + Date.now(), name: name, phone: phone, phone2: val('f-phone2'),
      source: val('f-source'), campaign: '—', project: val('f-project'), interest: val('f-interest'),
      budget: num('f-budget'), status: 'new', rating: 0,
      ownerId: val('f-owner') || A.ME.id, createdBy: A.ME.id, createdAt: at, updatedAt: at,
      lastNote: val('f-note') || 'ليد جديد', tags: [], nextAt: next ? new Date(next).toISOString() : null,
      nextPriority: 'متوسطة', dealId: null
    };
    A.DB.leads.push(l);
    A.DB.activities.push({ id: 'A' + Date.now(), leadId: l.id, type: 'create', at: at, by: A.ME.id, text: 'تم إنشاء الليد من ' + l.source });
    if (l.ownerId !== A.ME.id) A.pushNotif(l.ownerId, 'assign', 'تعيين جديد — ' + l.name, 'ليد جديد اتحول لك من ' + A.ME.name, l.id);
    A.save();
    if (again) { render(); A.toast('اتضاف ' + l.name + ' — جاهز للي بعده'); }
    else { A.go('#/lead/' + l.id); A.toast('اتضاف الليد'); }
  }

  /* ---------- import ---------- */
  function loadXLSX() { return Promise.reject(new Error('offline')); }
  function normHeader(k) {
    return String(k || '').replace(/\s/g, '').replace(/[أإآ]/g, 'ا').toLowerCase();
  }
  function parseRows(rows) {
    var map = { 'الاسم': 'name', 'name': 'name', 'الرقم': 'phone', 'الهاتف': 'phone', 'phone': 'phone', 'الموبايل': 'phone',
      'المصدر': 'source', 'source': 'source', 'المشروع': 'project', 'project': 'project',
      'الاهتمام': 'interest', 'interest': 'interest', 'الميزانية': 'budget', 'budget': 'budget',
      'المسؤول': 'owner', 'owner': 'owner', 'ملاحظة': 'note', 'note': 'note' };
    var head = rows[0] || [], cols = {};
    head.forEach(function (k, i) { var n = map[normHeader(k)]; if (n) cols[n] = i; });
    var users = A.scopedUsers().filter(function (u) { return u.role !== 'manager'; });
    var out = [];
    for (var r = 1; r < rows.length; r++) {
      var row = rows[r]; if (!row || !row.length) continue;
      var o = {
        name: cols.name != null ? String(row[cols.name] || '').trim() : String(row[0] || '').trim(),
        phone: cols.phone != null ? String(row[cols.phone] || '').replace(/[^\d]/g, '') : String(row[1] || '').replace(/[^\d]/g, ''),
        source: cols.source != null ? String(row[cols.source] || '').trim() : '',
        project: cols.project != null ? String(row[cols.project] || '').trim() : '',
        interest: cols.interest != null ? String(row[cols.interest] || '').trim() : '',
        budget: cols.budget != null ? parseFloat(String(row[cols.budget] || '').replace(/[^\d.]/g, '')) || 0 : 0,
        ownerName: cols.owner != null ? String(row[cols.owner] || '').trim() : '',
        note: cols.note != null ? String(row[cols.note] || '').trim() : ''
      };
      if (!o.name && !o.phone) continue;
      var u = users.filter(function (x) { return x.name === o.ownerName; })[0] || users[0] || A.ME;
      o.ownerId = u.id; o.ownerName = u.name;
      o.status = !o.name || !/^01\d{9}$/.test(o.phone) ? 'bad' : A.DB.leads.some(function (l) { return l.phone === o.phone; }) ? 'dup' : 'ok';
      out.push(o);
    }
    return out;
  }
  function handleFile(f) {
    if (!f) return;
    var isCsv = /\.csv$/i.test(f.name);
    var reader = new FileReader();
    if (isCsv) {
      reader.onload = function () {
        var text = String(reader.result || '');
        var lines = text.split(/\r?\n/).filter(function (x) { return x.trim(); }).map(function (line) {
          var out = [], cur = '', q = false;
          for (var i = 0; i < line.length; i++) {
            var ch = line[i];
            if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
            else if (ch === ',' && !q) { out.push(cur); cur = ''; }
            else cur += ch;
          }
          out.push(cur); return out;
        });
        A.state.importRows = parseRows(lines); render(); A.toast('اتقرأ الملف');
      };
      reader.readAsText(f, 'utf-8');
    } else {
      A.toast('ملفات إكسل مش مدعومة أوفلاين — حوّل الملف CSV وارفع تاني');
    }
  }
  function doImport() {
    var rows = (A.state.importRows || []).filter(function (r) { return r.status === 'ok'; });
    if (!rows.length) return;
    var at = new Date().toISOString();
    rows.forEach(function (r, i) {
      var id = 'L' + Date.now() + i;
      A.DB.leads.push({
        id: id, name: r.name, phone: r.phone, phone2: '', source: r.source || A.DB.sources[0],
        campaign: '—', project: r.project || A.DB.projects[0].name, interest: r.interest || 'شقة 3 غرف',
        budget: r.budget || 0, status: 'new', rating: 0, ownerId: r.ownerId, createdBy: A.ME.id,
        createdAt: at, updatedAt: at, lastNote: r.note || 'مستورد من إكسل', tags: [], nextAt: null,
        nextPriority: 'متوسطة', dealId: null
      });
      A.DB.activities.push({ id: 'A' + Date.now() + i, leadId: id, type: 'create', at: at, by: A.ME.id, text: 'مستورد من ملف' });
      if (r.ownerId !== A.ME.id) A.pushNotif(r.ownerId, 'assign', 'تعيين جديد — ' + r.name, 'ليد مستورد اتحول لك من ' + A.ME.name, id);
    });
    A.pushNotif(A.ME.id, 'import', 'استيراد خلص', 'اتضاف ' + rows.length + ' ليد من الملف', null, 'imp' + Date.now());
    A.state.importRows = null;
    A.save(); render(); A.toast('اتضاف ' + rows.length + ' ليد');
  }
  function download(name, content, type) {
    var blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function template() {
    var csv = 'الاسم,الرقم,المصدر,المشروع,الاهتمام,الميزانية,المسؤول,ملاحظة\n' +
      'مثال أحمد,01000000000,حملة أ,مشروع تجريبي أ,شقة 3 غرف,2400000,محمد عادل,مهتم بالتقسيط\n';
    download('نموذج-الليدز.csv', '\ufeff' + csv, 'text/csv;charset=utf-8');
  }
  function exportRep() {
    var rows = A.scopedUsers().filter(function (u) { return u.role !== 'manager'; }).map(function (u) {
      var s = V.statsFor(u.id);
      return [u.name, A.roleName(u.role), s.leads, s.calls, s.wa, s.visits, s.deals, s.value, s.points].join(',');
    });
    download('تقرير-الفريق.csv', '\ufeff' + 'الموظف,الدور,ليدز,مكالمات,واتساب,معاينات,صفقات,القيمة,نقاط\n' + rows.join('\n'), 'text/csv;charset=utf-8');
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act'), id = t.getAttribute('data-id');
    switch (act) {
      case 'go': A.go(t.getAttribute('data-go')); break;
      case 'back': history.length > 1 ? history.back() : A.go('#/workspace'); break;
      case 'open': A.state.tab = 'info'; A.go('#/lead/' + id); break;
      case 'call': location.href = 'tel:' + t.getAttribute('data-phone'); break;
      case 'wa': {
        var p = t.getAttribute('data-phone') || '';
        window.open('https://wa.me/20' + p.replace(/^0/, ''), '_blank');
        break;
      }
      case 'filter': {
        var ff = t.getAttribute('data-f');
        if (ff === 'unassigned') resetAdv();
        A.state.filter = ff; A.state.page = 1; render(); break;
      }
      case 'dreset': A.state.dq = ''; A.state.dealFilter = 'all'; render(); break;
      case 'clear-q': A.state.q = ''; render(); break;
      case 'dxteam': A.state.dxTeam = t.getAttribute('data-v'); render(); break;
      case 'anp': A.state.anp = t.getAttribute('data-v'); render(); break;
      case 'autype': A.state.au = A.state.au || { who: 'all', type: 'all', n: 40 }; A.state.au.type = t.getAttribute('data-v'); A.state.au.n = 40; render(); break;
      case 'aumore': A.state.au.n = (A.state.au.n || 40) + 40; render(); break;
      case 'tsearch': { var box = document.getElementById('tnsearch'); if (box) { box.classList.toggle('open'); if (box.classList.contains('open')) { var gi = document.getElementById('gq'); if (gi) gi.focus(); } } break; }
      case 'dxside': A.state.dxSide = t.getAttribute('data-v'); render(); break;
      case 'tab': A.state.tab = t.getAttribute('data-tab'); render(); break;
      case 'log': logActivity(id, t.getAttribute('data-type')); break;
      case 'follow': openFollow(id); break;
      case 'status': openStatus(id); break;
      case 'convert': openConvert(id); break;
      case 'edit': openEdit(id); break;
      case 'assign': openAssign(id); break;
      case 'stage': openStage(id); break;
      case 'dist': openDist(id); break;
      case 'qk': quickCall(id, t.getAttribute('data-v')); break;
      case 'more': openMore(id); break;
      case 'dup': dupLead(id); break;
      case 'save-dist': saveDist(id); break;
      case 'audit-type': A.state.au = { who: 'all', type: t.getAttribute('data-v') || 'all', n: 40 }; A.go('#/audit'); break;
      case 'wsort': resetAdv(); A.state.filter = 'all'; A.state.q = ''; A.state.sort = t.getAttribute('data-v') || 'new'; A.state.page = 1; A.go('#/workspace'); break;
      case 'wstage': resetAdv(); A.state.adv.status = [t.getAttribute('data-v')]; A.state.filter = 'all'; A.state.page = 1; A.go('#/workspace'); break;
      case 'team-open': resetAdv(); A.state.adv.owner = [t.getAttribute('data-v')]; A.state.filter = 'all'; A.state.page = 1; A.go('#/workspace'); break;
      case 'adv-clear-all': resetAdv(); A.state.filter = 'all'; A.state.page = 1; render(); break;
      case 'close': openClose(id); break;
      case 'close-modal': A.closeModal(); break;
      case 'save-log': saveLog(id); break;
      case 'save-follow': saveFollow(id); break;
      case 'save-status': saveStatus(id); break;
      case 'save-convert': saveConvert(id); break;
      case 'save-edit': saveEdit(id); break;
      case 'save-assign': saveAssign(id); break;
      case 'save-stage': saveStage(id); break;
      case 'save-close': saveClose(id, t.getAttribute('data-r')); break;
      case 'docact': docAct(id, t.getAttribute('data-v')); break;
      case 'ciin': ciIn(); break;
      case 'ciout': ciOut(); break;
      case 'chattab': A.Extra.state.chatTab = t.getAttribute('data-v'); render(); break;
      case 'futab': A.state.fuTab = t.getAttribute('data-v'); render(); break;
      case 'caltype': A.Extra.state.calType = t.getAttribute('data-v'); render(); break;
      case 'calscope': A.Extra.state.calScope = t.getAttribute('data-v'); render(); break;
      case 'caltoday': A.Extra.state.calDate = null; render(); break;
      case 'caldate': A.Extra.state.calDate = t.value || null; render(); break;
      case 'evopen': evOpen(id); break;
      case 'pstat': propStat(id, t.value); break;
      case 'pmore': propMore(id); break;
      case 'pcopy': propCopy(id); break;
      case 'pshare': propShare(id); break;
      case 'preq': propReq(id); break;
      case 'preq-save': propReqSave(id); break;
      case 'login':
        A.ME = A.userOf(t.getAttribute('data-uid'));
        localStorage.setItem(A.UKEY, A.ME.id);
        A.runRules(); A.go('#/workspace'); render(); break;
      case 'logout':
        A.ME = null; localStorage.removeItem(A.UKEY); A.go('#/login'); render(); break;
      case 'notif': {
        var n = A.DB.notifications.filter(function (x) { return x.id === id; })[0];
        if (n) { n.read = true; A.save(); if (n.leadId && A.leadOf(n.leadId)) { A.state.tab = 'info'; A.go('#/lead/' + n.leadId); } else render(); }
        break;
      }
      case 'read-all':
        A.myNotifs().forEach(function (n) { n.read = true; }); A.save(); render(); break;
      case 'rep': A.state.rep = t.getAttribute('data-f'); render(); break;
      case 'dfilter': A.state.dealFilter = t.getAttribute('data-f'); render(); break;
      case 'wscope': A.state.wscope = t.getAttribute('data-v'); A.state.page = 1; render(); break;
      case 'wview': A.state.wview = t.getAttribute('data-v'); A.state.wviewSet = 1; render(); break;
      case 'wpage': A.state.page = Number(t.getAttribute('data-v')) || 1; render(); window.scrollTo(0, 0); break;
      case 'pjtab': A.Extra.state.pjTab = t.getAttribute('data-v'); render(); break;
      case 'pavail': A.Extra.state.pAvail = t.getAttribute('data-v'); render(); break;
      case 'pview': A.Extra.state.pView = t.getAttribute('data-v'); render(); break;
      case 'psel': A.Extra.state[{ type: 'pType', proj: 'pProj', sort: 'pSort' }[t.getAttribute('data-k')]] = t.value; render(); break;
      case 'pcode': break;
      case 'popen': A.go('#/property/' + id); break;
      case 'brkind': A.Extra.state.brKind = t.getAttribute('data-v'); render(); break;
      case 'doctab': A.Extra.state.docTab = t.getAttribute('data-v'); render(); break;
      case 'docst': A.Extra.state.docStatus = t.getAttribute('data-v'); render(); break;
      case 'cirange': A.Extra.state.ciRange = t.getAttribute('data-v'); render(); break;
      case 'taskf': A.Extra.state.taskFilter = t.getAttribute('data-v'); render(); break;
      case 'tasksel': A.Extra.state[{ type: 'taskType', who: 'taskWho' }[t.getAttribute('data-k')]] = (t.value || t.getAttribute('data-v')); render(); break;
      case 'task-done': {
        var tk = (A.DB.tasks || []).filter(function (x) { return x.id === id; })[0];
        if (tk) { tk.done = true; A.save(); render(); A.toast('المهمة اتقفلت'); }
        break;
      }
      case 'task-new': openTaskNew(); break;
      case 'calview': A.Extra.state.calView = t.getAttribute('data-v'); render(); break;
      case 'calnav': {
        var d = A.Extra.state.calDate ? new Date(A.Extra.state.calDate) : new Date();
        var step = parseInt(t.getAttribute('data-v'), 10) * (A.Extra.state.calView === 'day' ? 1 : A.Extra.state.calView === 'week' ? 7 : 30);
        d.setDate(d.getDate() + step); A.Extra.state.calDate = d.toISOString(); render(); break;
      }
      case 'ev-new': openEventNew(); break;
      case 'chat-send': {
        var ci = document.getElementById('chat-in');
        if (ci && ci.value.trim()) {
          A.DB.chat.push({ id: 'ms' + Date.now(), userId: A.ME.id, text: ci.value.trim(), at: new Date().toISOString() });
          A.save(); render(); A.toast('اتبعتت');
        }
        break;
      }
      case 'task-save': {
        var tt = document.getElementById('t-title'), td = document.getElementById('t-date'), tm = document.getElementById('t-time');
        if (!tt || !tt.value.trim()) { A.toast('اكتب اسم المهمة'); break; }
        var ld2 = document.getElementById('t-lead');
        var lobj = A.leadOf(ld2.value);
        A.DB.tasks.push({ id: 'tk' + Date.now(), title: tt.value.trim(), type: document.getElementById('t-type').value,
          leadId: ld2.value, leadName: lobj ? lobj.name : '', due: new Date(td.value + 'T' + tm.value + ':00').toISOString(),
          done: false, assigneeId: document.getElementById('t-who').value, source: 'يدوي', createdAt: new Date().toISOString() });
        A.save(); A.closeModal(); render(); A.toast('المهمة اتضافت'); break;
      }
      case 'ev-save': {
        var et = document.getElementById('e-title');
        if (!et || !et.value.trim()) { A.toast('اكتب عنوان الحدث'); break; }
        var ld3 = document.getElementById('e-lead'); var lo3 = A.leadOf(ld3.value);
        A.DB.events.push({ id: 'ev' + Date.now(), title: et.value.trim(), type: 'meeting',
          startAt: new Date(document.getElementById('e-date').value + 'T' + document.getElementById('e-time').value + ':00').toISOString(),
          minutes: parseInt(document.getElementById('e-min').value, 10) || 45, leadId: ld3.value, leadName: lo3 ? lo3.name : '',
          ownerId: A.ME.id, place: document.getElementById('e-place').value });
        A.save(); A.closeModal(); render(); A.toast('الحدث اتضاف'); break;
      }
      case 'pref': {
        var pk = t.getAttribute('data-k');
        A.DB.prefs = A.DB.prefs || {}; A.DB.prefs[pk] = !A.DB.prefs[pk]; A.save(); render(); break;
      }
      case 'pf-save': {
        var nm = document.getElementById('pf-name'), ph = document.getElementById('pf-phone'), em = document.getElementById('pf-email');
        if (nm && nm.value.trim()) A.ME.name = nm.value.trim();
        if (ph) A.ME.phone = ph.value.trim();
        if (em) A.ME.email = em.value.trim();
        var uu = A.DB.users.filter(function (x) { return x.id === A.ME.id; })[0];
        if (uu) { uu.name = A.ME.name; uu.phone = A.ME.phone; uu.email = A.ME.email; }
        A.save(); render(); A.toast('البيانات اتحفظت'); break;
      }
      case 'pw-open': A.openModal('<h3>تحديث كلمة المرور</h3><div class="sub">شكلي للتجربة — النسخة دي بدون باسورد</div>' +
        '<div class="field"><label>كلمة المرور الحالية</label><input type="password" id="pw1"></div>' +
        '<div class="field"><label>الجديدة</label><input type="password" id="pw2"></div>' +
        '<div class="field"><label>تأكيد الجديدة</label><input type="password" id="pw3"></div>' +
        '<div class="btnrow"><button class="btn primary" data-act="pw-save">حفظ</button><button class="btn" data-act="close-modal">إلغاء</button></div>'); break;
      case 'pw-save': {
        var p2 = document.getElementById('pw2'), p3 = document.getElementById('pw3');
        if (!p2 || !p2.value) { A.toast('اكتب كلمة المرور الجديدة'); break; }
        if (p2.value !== p3.value) { A.toast('كلمتين المرور مش متطابقين'); break; }
        A.closeModal(); A.toast('اتحدثت (شكلي في التجربة)'); break;
      }
      case 'st-edit': {
        var s0 = A.DB.statuses.filter(function (x) { return x.id === id; })[0];
        if (!s0) break;
        A.openModal('<h3>تعديل الحالة</h3><div class="field"><label>الاسم</label><input id="st-name" value="' + A.esc(s0.name) + '"></div>' +
          '<div class="field"><label>النوع</label><select id="st-kind">' +
          [['open', 'مفتوح'], ['won', 'مقفول'], ['lost', 'مرفوض']].map(function (k) { return '<option value="' + k + '"' + (s0.kind === k ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select></div>' +
          '<div class="btnrow"><button class="btn primary" data-act="st-save" data-id="' + id + '">حفظ</button><button class="btn" data-act="close-modal">إلغاء</button></div>'); break;
      }
      case 'st-save': {
        var s1 = A.DB.statuses.filter(function (x) { return x.id === id; })[0];
        if (s1) { s1.name = document.getElementById('st-name').value.trim() || s1.name; s1.kind = document.getElementById('st-kind').value; }
        A.save(); A.closeModal(); render(); A.toast('الحالة اتعدلت'); break;
      }
      case 'st-new': {
        A.openModal('<h3>حالة جديدة</h3><div class="field"><label>الاسم</label><input id="st-name" placeholder="مثال: في انتظار العميل"></div>' +
          '<div class="field"><label>النوع</label><select id="st-kind"><option value="open">مفتوح</option><option value="won">مقفول</option><option value="lost">مرفوض</option></select></div>' +
          '<div class="btnrow"><button class="btn primary" data-act="st-add">إضافة</button><button class="btn" data-act="close-modal">إلغاء</button></div>'); break;
      }
      case 'st-add': {
        var nmS = document.getElementById('st-name');
        if (!nmS || !nmS.value.trim()) { A.toast('اكتب اسم الحالة'); break; }
        A.DB.statuses.push({ id: 'st' + Date.now(), name: nmS.value.trim(), kind: document.getElementById('st-kind').value });
        A.save(); A.closeModal(); render(); A.toast('الحالة اتضافت'); break;
      }
      case 'adva': A.state.adv.activity = t.getAttribute('data-v'); render(); break;
      case 'advd': A.state.adv.due = t.getAttribute('data-v'); render(); break;
      case 'adv-open': A.state.advOpen = true; render(); break;
      case 'adv-close': A.state.advOpen = false; A.state.page = 1; render(); break;
      case 'adv-clear': {
        A.state.adv = { status: [], owner: [], source: [], project: [], interest: [], tag: [], city: [], creator: [], campaign: [], quality: [], ctype: [], category: [], rating: 0, period: 'all', activity: 'all', due: 'all', flags: {} };
        A.state.page = 1; render(); break;
      }
      case 'advt': {
        var k = t.getAttribute('data-k'), v = t.getAttribute('data-v'), arr = A.state.adv[k];
        var i = arr.indexOf(v);
        if (i >= 0) arr.splice(i, 1); else arr.push(v);
        A.state.page = 1; render(); break;
      }
      case 'advr': A.state.adv.rating = Number(t.getAttribute('data-v')) || 0; A.state.page = 1; render(); break;
      case 'advp': A.state.adv.period = t.getAttribute('data-v'); A.state.page = 1; render(); break;
      case 'advf': {
        var fv = t.getAttribute('data-v');
        A.state.adv.flags[fv] = !A.state.adv.flags[fv];
        A.state.page = 1; render(); break;
      }
      case 'dview': A.state.dview = t.getAttribute('data-v'); render(); break;
      case 'dashtab': A.state.dashTab = t.getAttribute('data-v'); render(); break;
      case 'stage-open': {
        resetAdv();
        A.state.adv.status = [t.getAttribute('data-v')];
        A.state.filter = 'all'; A.state.page = 1; A.go('#/workspace'); break;
      }
      case 'save-lead': saveLead(false); break;
      case 'save-lead-again': saveLead(true); break;
      case 'nftab': A.state.nfTab = t.getAttribute('data-v'); render(); break;
      case 'do-import': doImport(); break;
      case 'clear-import': A.state.importRows = null; render(); break;
      case 'template': template(); break;
      case 'export-rep': exportRep(); break;
      case 'export-json': download('crm-backup.json', JSON.stringify(A.DB, null, 1), 'application/json'); break;
      case 'reset':
        if (confirm('هترجع كل البيانات التجريبية من الأول؟')) { A.resetAll(); render(); A.toast('رجعت البيانات'); }
        break;
      case 'save-settings':
        A.DB.settings.reminderMinutes = Math.max(1, Math.round(num('s-rem') || 15)); A.save(); A.toast('اتحفظ'); break;
      case 'add-project': {
        var pn = val('s-proj'); if (!pn) return;
        A.DB.projects.push({ id: 'p' + Date.now(), name: pn }); A.save(); render(); A.toast('اتضاف المشروع'); break;
      }
      case 'add-source': {
        var sn = val('s-src'); if (!sn) return;
        A.DB.sources.push(sn); A.save(); render(); A.toast('اتضاف المصدر'); break;
      }
    }
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute('data-act') === 'pstat') {
      propStat(t.getAttribute('data-id'), t.value); return;
    }
    if (t && t.getAttribute && t.getAttribute('data-act') === 'caldate') {
      A.Extra.state.calDate = t.value || null; render(); return;
    }
    if (t && t.getAttribute && t.getAttribute('data-act') === 'sort') {
      A.state.sort = t.value; A.state.page = 1; render();
    }
    if (t && t.getAttribute && t.getAttribute('data-act') === 'dstage') {
      var d = A.dealOf(t.getAttribute('data-id'));
      if (!d) return;
      var l = A.leadOf(d.leadId), at = new Date().toISOString(), sg = t.value;
      d.stage = sg;
      var map = { 'عرض سعر': 'quote', 'تفاوض': 'nego', 'حجز': 'book', 'تعاقد': 'contract' };
      if (l && map[sg]) l.status = map[sg];
      if (l) l.updatedAt = at;
      if (l) A.DB.activities.push({ id: 'A' + Date.now() + 'd', leadId: l.id, type: 'deal', at: at, by: A.ME.id, text: 'الصفقة اتنقلت لمرحلة ' + sg });
      A.save(); render(); A.toast('اتنقلت لمرحلة ' + sg);
    }
  });

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute('data-act') === 'search') {
      A.state.q = t.value;
      var pos = t.selectionStart;
      render();
      var q = document.getElementById('q');
      if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (err) { } }
    }
    if (t && t.getAttribute && t.getAttribute('data-act') === 'dq') {
      A.state.dq = t.value;
      var dpos = t.selectionStart;
      render();
      var dq = document.getElementById('dq');
      if (dq) { dq.focus(); try { dq.setSelectionRange(dpos, dpos); } catch (err) { } }
      return;
    }
    if (t && t.getAttribute && t.getAttribute('data-act') === 'auwho') {
      A.state.au = A.state.au || { who: 'all', type: 'all', n: 40 }; A.state.au.who = t.value; A.state.au.n = 40; render(); return;
    }
    if (t && t.getAttribute && t.getAttribute('data-act') === 'gsearch') {
      A.state.q = t.value; A.state.filter = 'all';
      if (location.hash.indexOf('workspace') < 0) { location.hash = '#/workspace'; }
      else { render(); var g = document.getElementById('gq'); if (g) { g.focus(); } }
      return;
    }
    if (t && t.id === 'f-phone') {
      var hintEl = document.getElementById('f-phone-hint');
      if (hintEl) {
        var v = (t.value || '').replace(/\D/g, '');
        var dup = v.length >= 8 ? A.DB.leads.filter(function (l) { return l.phone === v || l.phone2 === v; })[0] : null;
        hintEl.innerHTML = !v ? '' : dup
          ? '<span class="late">الرقم ده موجود عند ' + A.esc(dup.name) + '</span> <button class="lnk" data-act="open" data-id="' + dup.id + '">افتحه</button>'
          : (/^01\d{9}$/.test(v) ? '<span class="ok">الرقم تمام ومش مكرر</span>' : '<span class="mut">لسه ناقص أرقام</span>');
      }
    }
    if (t && t.getAttribute && t.getAttribute('data-act') === 'fuq') {
      A.state.fuQ = t.value;
      var fpos = t.selectionStart; render();
      var fq = document.getElementById('fuq');
      if (fq) { fq.focus(); try { fq.setSelectionRange(fpos, fpos); } catch (err) { } }
      return;
    }
    if (t && t.getAttribute && t.getAttribute('data-act') === 'pcode') {
      A.Extra.state.pCode = t.value;
      var pos2 = t.selectionStart; render();
      var pc = document.getElementById('pcode');
      if (pc) { pc.focus(); try { pc.setSelectionRange(pos2, pos2); } catch (err) { } }
    }
    if (t && t.id === 'imp-file' && t.files && t.files[0]) handleFile(t.files[0]);
    if (t && t.id === 'json-file' && t.files && t.files[0]) {
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var obj = JSON.parse(rd.result);
          if (!obj.leads) throw 0;
          A.DB = obj; A.save(); render(); A.toast('اتقرأ الملف');
        } catch (err) { A.toast('ملف غير صالح'); }
      };
      rd.readAsText(t.files[0]);
    }
  });

  window.addEventListener('hashchange', function () { if (location.hash !== lastHash) render(); });

  /* ---------- init ---------- */
  function init() {
    A.load();
    if (!A.state.wviewSet) { A.state.wview = (window.innerWidth < 900) ? 'card' : 'list'; }
    var m = /[?&]as=([A-Za-z0-9]+)/.exec(location.search);
    if (m) {
      var uu = A.DB.users.filter(function (x) { return x.id === m[1]; })[0];
      if (uu) { A.ME = uu; localStorage.setItem(A.UKEY, uu.id); }
    }
    var uid = localStorage.getItem(A.UKEY);
    if (uid) { var u = A.DB.users.filter(function (x) { return x.id === uid; })[0]; if (u) A.ME = u; }
    if (!location.hash) location.hash = A.ME ? '#/workspace' : '#/login';
    A.runRules();
    render();
    setInterval(function () {
      var before = A.unread();
      A.runRules();
      if (A.unread() !== before && A.ME) render();
    }, 60000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.CRM_DEBUG = { render: render, saveLead: saveLead, doImport: doImport, logActivity: logActivity, saveLog: saveLog, saveConvert: saveConvert, saveClose: saveClose, parseRows: parseRows };
})();
