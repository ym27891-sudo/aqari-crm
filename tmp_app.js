/* عقاري CRM — تطبيق تجريبي بالكامل (بيانات وهمية) */
(function () {
  'use strict';
  var KEY = 'aqari_crm_v4', UKEY = 'aqari_crm_user';
  var DB = null, ME = null;

  /* ---------- storage ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { DB = JSON.parse(raw); return; }
    } catch (e) { }
    DB = clone(window.CRM_SEED);
    save();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { }
  }
  function resetAll() {
    DB = clone(window.CRM_SEED);
    save();
  }

  /* ---------- helpers ---------- */
  var DAY = 86400000;
  function userOf(id) { for (var i = 0; i < DB.users.length; i++) if (DB.users[i].id === id) return DB.users[i]; return { name: '—', role: 'sales', team: null }; }
  function statusOf(id) { for (var i = 0; i < DB.statuses.length; i++) if (DB.statuses[i].id === id) return DB.statuses[i]; return { id: id, name: id, kind: 'open' }; }
  function leadOf(id) { for (var i = 0; i < DB.leads.length; i++) if (DB.leads[i].id === id) return DB.leads[i]; return null; }
  function dealOf(id) { for (var i = 0; i < DB.deals.length; i++) if (DB.deals[i].id === id) return DB.deals[i]; return null; }
  function roleName(r) { return r === 'manager' ? 'مدير' : r === 'leader' ? 'تيم ليدر' : 'سيلز'; }
  function initials(n) { var p = String(n).split(' '); return (p[0] || '').charAt(0) + ' ' + (p[1] || '').charAt(0); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var MN_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var MN_SH = ['ينا','فبر','مار','أبر','ماي','يون','يول','أغس','سبت','أكت','نوف','ديس'];
  var WD_AR = ['الأحد','الاتنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  function monthAr(d) { return MN_AR[d.getMonth()]; }
  function monthShort(d) { return MN_SH[d.getMonth()]; }
  function weekdayAr(d) { return WD_AR[d.getDay()]; }
  function fmtDate(s) { if (!s) return '—'; var d = new Date(s); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function fmtTime(s) { if (!s) return ''; var d = new Date(s), h = d.getHours(), m = d.getMinutes(); var ap = h < 12 ? 'ص' : 'م'; h = h % 12; if (h === 0) h = 12; return h + ':' + pad(m) + ' ' + ap; }
  function dayName(s) { var d = new Date(s); return ['الأحد', 'الاتنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'][d.getDay()]; }
  function relDay(s) {
    if (!s) return '';
    var d = new Date(s), n = new Date();
    var a = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    var b = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
    var diff = Math.round((a - b) / DAY);
    if (diff === 0) return 'اليوم';
    if (diff === 1) return 'غدًا';
    if (diff === -1) return 'أمس';
    if (diff > 1 && diff < 7) return dayName(s);
    return fmtDate(s);
  }
  function money(v) { return (Math.round(v / 100000) / 10) + ' مليون'; }
  function moneyFull(v) { return Number(v).toLocaleString('en-US') + ' ج.م'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function nowISO() { return new Date().toISOString(); }
  function overdue(l) { return l.nextAt && new Date(l.nextAt).getTime() < Date.now() && statusOf(l.status).kind === 'open'; }
  function todayEnd() { var d = new Date(); d.setHours(23, 59, 59, 999); return d.getTime(); }

  /* ---------- permissions ---------- */
  function scope() {
    if (!ME) return [];
    if (ME.role === 'manager') return DB.leads;
    if (ME.role === 'leader') return DB.leads.filter(function (l) { return userOf(l.ownerId).team === ME.team; });
    return DB.leads.filter(function (l) { return l.ownerId === ME.id; });
  }
  function unassigned() { return DB.leads.filter(function (l) { return !l.ownerId; }); }
  function canSee(lead) { return scope().some(function (l) { return l.id === lead.id; }); }
  function scopedUsers() {
    if (ME.role === 'manager') return DB.users.filter(function (u) { return u.role !== 'manager'; });
    if (ME.role === 'leader') return DB.users.filter(function (u) { return u.team === ME.team; });
    return DB.users.filter(function (u) { return u.id === ME.id; });
  }
  function scopedDeals() {
    var ids = {}; scope().forEach(function (l) { ids[l.id] = 1; });
    return DB.deals.filter(function (d) { return ids[d.leadId]; });
  }
  function myNotifs() { return DB.notifications.filter(function (n) { return n.userId === ME.id; }).sort(function (a, b) { return new Date(b.at) - new Date(a.at); }); }
  function unread() { return myNotifs().filter(function (n) { return !n.read; }).length; }

  /* ---------- notifications engine ---------- */
  function pushNotif(userId, type, title, body, leadId, key) {
    if (key && DB.notifications.some(function (n) { return n.key === key; })) return;
    DB.notifications.push({ id: 'N' + Date.now() + Math.floor(Math.random() * 999), userId: userId, type: type, title: title, body: body, at: nowISO(), read: false, leadId: leadId || null, key: key || null });
  }
  function runRules() {
    var changed = false, t = Date.now(), soon = t + (DB.settings.reminderMinutes || 15) * 60000;
    var pending = {};
    DB.notifications.forEach(function (n) {
      if (!n.read && n.type === 'follow') pending[n.userId] = (pending[n.userId] || 0) + 1;
    });
    DB.leads.forEach(function (l) {
      if (!l.nextAt || statusOf(l.status).kind !== 'open') return;
      var at = new Date(l.nextAt).getTime();
      if (at <= t) {
        if ((pending[l.ownerId] || 0) >= 3) return;
        var k1 = 'follow:' + l.id + ':' + l.nextAt;
        if (!DB.notifications.some(function (n) { return n.key === k1; })) {
          pushNotif(l.ownerId, 'follow', 'متابعة مستحقة — ' + l.name, 'الميعاد كان ' + relDay(l.nextAt) + ' ' + fmtTime(l.nextAt) + ' · ' + l.project, l.id, k1);
          pending[l.ownerId] = (pending[l.ownerId] || 0) + 1; changed = true;
        }
      } else if (at <= soon) {
        var k2 = 'rem:' + l.id + ':' + l.nextAt;
        if (!DB.notifications.some(function (n) { return n.key === k2; })) {
          pushNotif(l.ownerId, 'reminder', 'تذكير قبل الموعد — ' + l.name, 'المتابعة بعد ' + Math.max(1, Math.round((at - t) / 60000)) + ' دقيقة', l.id, k2); changed = true;
        }
      }
    });
    if (changed) save();
  }

  /* ---------- toast + modal ---------- */
  var toastT;
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 2400);
  }
  function openModal(html) {
    var r = document.getElementById('modal-root');
    r.innerHTML = '<div class="ov" data-act="close-modal"></div><div class="modal">' + html + '</div>';
    r.classList.add('on');
  }
  function closeModal() { var r = document.getElementById('modal-root'); r.classList.remove('on'); r.innerHTML = ''; }

  /* ---------- routing ---------- */
  function go(h) { if (location.hash !== h) location.hash = h; if (window.App && window.App.render) window.App.render(); }
  function parseHash() {
    var h = (location.hash || '#/workspace').replace(/^#\/?/, '');
    var parts = h.split('/');
    return { name: parts[0] || 'workspace', id: parts[1] || null };
  }

  /* ---------- shell ---------- */
  var NAV = [
    { id: 'dash', t: 'اللوحة', icon: 'chart' },
    { id: 'workspace', t: 'مساحة العمل', icon: 'list' },
    { id: 'properties', t: 'العقارات', icon: 'home' },
    { id: 'analytics', t: 'التحليلات', icon: 'chart' },
    { id: 'more', t: 'المزيد', icon: 'users' }
  ];
  var ICON = {
    filter: '<svg class="ico" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M3.9 54.9C10.5 40.9 24.5 32 40 32H472c15.5 0 29.5 8.9 36.1 22.9s4.6 30.5-5.2 42.9L320 320.9V448c0 12.9-7.8 24.6-19.8 29.6s-25.7 2.2-34.9-6.9L197.6 403c-9.2-9.2-12-22.9-6.9-34.9S208 352 220 352h12V320.9L43 97.1C33 84.7 27.3 68.9 33.9 54.9z"/></svg>',
    help: '<svg class="ico" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM216 336h24V272H216c-13.3 0-24-10.7-24-24s10.7-24 24-24h48c13.3 0 24 10.7 24 24v88h8c13.3 0 24 10.7 24 24s-10.7 24-24 24H216c-13.3 0-24-10.7-24-24s10.7-24 24-24zm40-208a32 32 0 1 1 0 64 32 32 0 1 1 0-64z"/></svg>',
    list: '<svg class="ico" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M0 96C0 60.7 28.7 32 64 32H448c35.3 0 64 28.7 64 64V416c0 35.3-28.7 64-64 64H64c-35.3 0-64-28.7-64-64V96zm64 0v64h64V96H64zm384 0H192v64H448V96zM64 224v64h64V224H64zm384 0H192v64H448V224zM64 352v64h64V352H64zm384 0H192v64H448V352z"/></svg>',
    cal: '<svg class="ico" viewBox="0 0 448 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M128 0c17.7 0 32 14.3 32 32V64H288V32c0-17.7 14.3-32 32-32s32 14.3 32 32V64h48c26.5 0 48 21.5 48 48v48H0V112C0 85.5 21.5 64 48 64H96V32c0-17.7 14.3-32 32-32zM0 192H448V464c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V192zm64 80v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H80c-8.8 0-16 7.2-16 16zm128 0v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H208c-8.8 0-16 7.2-16 16zm144-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H336zM64 400v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H80c-8.8 0-16 7.2-16 16zm144-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H208zm112 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H336c-8.8 0-16 7.2-16 16z"/></svg>',
    case: '<svg class="ico" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M184 48H328c4.4 0 8 3.6 8 8V96H176V56c0-4.4 3.6-8 8-8zm-56 8V96H64C28.7 96 0 124.7 0 160v96H192 320 512V160c0-35.3-28.7-64-64-64H384V56c0-30.9-25.1-56-56-56H184c-30.9 0-56 25.1-56 56zM512 288H320v32c0 17.7-14.3 32-32 32H224c-17.7 0-32-14.3-32-32V288H0V416c0 35.3 28.7 64 64 64H448c35.3 0 64-28.7 64-64V288z"/></svg>',
    chart: '<svg class="ico" viewBox="0 0 448 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M160 80c0-26.5 21.5-48 48-48h32c26.5 0 48 21.5 48 48V432c0 26.5-21.5 48-48 48H208c-26.5 0-48-21.5-48-48V80zM0 272c0-26.5 21.5-48 48-48H80c26.5 0 48 21.5 48 48V432c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V272zM368 96h32c26.5 0 48 21.5 48 48V432c0 26.5-21.5 48-48 48H368c-26.5 0-48-21.5-48-48V144c0-26.5 21.5-48 48-48z"/></svg>',
    user: '<svg class="ico" viewBox="0 0 448 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M224 256A128 128 0 1 0 224 0a128 128 0 1 0 0 256zm-45.7 48C79.8 304 0 383.8 0 482.3C0 498.7 13.3 512 29.7 512H418.3c16.4 0 29.7-13.3 29.7-29.7C448 383.8 368.2 304 269.7 304H178.3z"/></svg>',
    bell: '<svg class="ico" viewBox="0 0 448 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M224 0c-17.7 0-32 14.3-32 32V51.2C119 66 64 130.6 64 208v18.8c0 47-17.3 92.4-48.5 127.6l-7.4 8.3c-8.4 9.4-10.4 22.9-5.3 34.4S19.4 416 32 416H416c12.6 0 24-7.4 29.2-18.9s3.1-25-5.3-34.4l-7.4-8.3C401.3 319.2 384 273.9 384 226.8V208c0-77.4-55-142-128-156.8V32c0-17.7-14.3-32-32-32zm45.3 493.3c12-12 18.7-28.3 18.7-45.3H224 160c0 17 6.7 33.3 18.7 45.3s28.3 18.7 45.3 18.7s33.3-6.7 45.3-18.7z"/></svg>',
    search: '<svg class="ico" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"/></svg>',
    plus: '<svg class="ico" viewBox="0 0 448 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M256 80c0-17.7-14.3-32-32-32s-32 14.3-32 32V224H48c-17.7 0-32 14.3-32 32s14.3 32 32 32H192V432c0 17.7 14.3 32 32 32s32-14.3 32-32V288H400c17.7 0 32-14.3 32-32s-14.3-32-32-32H256V80z"/></svg>',
    phone: '<svg class="ico" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M164.9 24.6c-7.7-18.6-28-28.5-47.4-23.2l-88 24C12.1 30.2 0 46 0 64C0 311.4 200.6 512 448 512c18 0 33.8-12.1 38.6-29.5l24-88c5.3-19.4-4.6-39.7-23.2-47.4l-96-40c-16.3-6.8-35.2-2.1-46.3 11.6L304.7 368C234.3 334.7 177.3 277.7 144 207.3L193.3 167c13.7-11.2 18.4-30 11.6-46.3l-40-96z"/></svg>',
    chat: '<svg class="ico" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M512 240c0 114.9-114.6 208-256 208c-37.1 0-72.3-6.4-104.1-17.9c-11.9 8.7-31.3 20.6-54.3 30.6C73.6 471.1 44.7 480 16 480c-6.5 0-12.3-3.9-14.8-9.9c-2.5-6-1.1-12.8 3.4-17.4l0 0 0 0 0 0 0 0 .3-.3c.3-.3 .7-.7 1.3-1.4c1.1-1.2 2.8-3.1 4.9-5.7c4.1-5 9.6-12.4 15.2-21.6c10-16.6 19.5-38.4 21.4-62.9C17.7 326.8 0 285.1 0 240C0 125.1 114.6 32 256 32s256 93.1 256 208z"/></svg>',
    back: '<svg class="ico" viewBox="0 0 320 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M310.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L242.7 256 73.4 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"/></svg>',
    gear: '<svg class="ico" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M495.9 166.6c3.2 8.7 .5 18.4-6.4 24.6l-43.3 39.4c1.1 8.3 1.7 16.8 1.7 25.4s-.6 17.1-1.7 25.4l43.3 39.4c6.9 6.2 9.6 15.9 6.4 24.6c-4.4 11.9-9.7 23.3-15.8 34.3l-4.7 8.1c-6.6 11-14 21.4-22.1 31.2c-5.9 7.2-15.7 9.6-24.5 6.8l-55.7-17.7c-13.4 10.3-28.2 18.9-44 25.4l-12.5 57.1c-2 9.1-9 16.3-18.2 17.8c-13.8 2.3-28 3.5-42.5 3.5s-28.7-1.2-42.5-3.5c-9.2-1.5-16.2-8.7-18.2-17.8l-12.5-57.1c-15.8-6.5-30.6-15.1-44-25.4L83.1 425.9c-8.8 2.8-18.6 .3-24.5-6.8c-8.1-9.8-15.5-20.2-22.1-31.2l-4.7-8.1c-6.1-11-11.4-22.4-15.8-34.3c-3.2-8.7-.5-18.4 6.4-24.6l43.3-39.4C64.6 273.1 64 264.6 64 256s.6-17.1 1.7-25.4L22.4 191.2c-6.9-6.2-9.6-15.9-6.4-24.6c4.4-11.9 9.7-23.3 15.8-34.3l4.7-8.1c6.6-11 14-21.4 22.1-31.2c5.9-7.2 15.7-9.6 24.5-6.8l55.7 17.7c13.4-10.3 28.2-18.9 44-25.4l12.5-57.1c2-9.1 9-16.3 18.2-17.8C227.3 1.2 241.5 0 256 0s28.7 1.2 42.5 3.5c9.2 1.5 16.2 8.7 18.2 17.8l12.5 57.1c15.8 6.5 30.6 15.1 44 25.4l55.7-17.7c8.8-2.8 18.6-.3 24.5 6.8c8.1 9.8 15.5 20.2 22.1 31.2l4.7 8.1c6.1 11 11.4 22.4 15.8 34.3zM256 336a80 80 0 1 0 0-160 80 80 0 1 0 0 160z"/></svg>',
    users: '<svg class="ico" viewBox="0 0 640 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M96 128a128 128 0 1 1 256 0A128 128 0 1 1 96 128zM0 482.3C0 383.8 79.8 304 178.3 304h91.4C368.2 304 448 383.8 448 482.3c0 16.4-13.3 29.7-29.7 29.7H29.7C13.3 512 0 498.7 0 482.3zM609.3 512H471.4c5.4-9.4 8.6-20.3 8.6-32v-8c0-60.7-27.1-115.2-69.8-151.8c2.4-.1 4.7-.2 7.1-.2h61.4C567.8 320 640 392.2 640 481.3c0 17-13.8 30.7-30.7 30.7zM432 256c-31 0-59-12.6-79.3-32.9C372.4 196.5 384 163.6 384 128c0-26.8-6.6-52.1-18.3-74.3C384.3 40.1 407.2 32 432 32c61.9 0 112 50.1 112 112s-50.1 112-112 112z"/></svg>',
    doc: '<svg class="ico" viewBox="0 0 384 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M64 0C28.7 0 0 28.7 0 64V448c0 35.3 28.7 64 64 64H320c35.3 0 64-28.7 64-64V160H256c-17.7 0-32-14.3-32-32V0H64zM256 0V128H384L256 0zM112 256H272c8.8 0 16 7.2 16 16s-7.2 16-16 16H112c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64H272c8.8 0 16 7.2 16 16s-7.2 16-16 16H112c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64H272c8.8 0 16 7.2 16 16s-7.2 16-16 16H112c-8.8 0-16-7.2-16-16s7.2-16 16-16z"/></svg>',
    home: '<svg class="ico" viewBox="0 0 576 512" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M575.8 255.5c0 18-15 32.1-32 32.1h-32l.7 160.2c0 2.7-.2 5.4-.5 8.1V472c0 22.1-17.9 40-40 40H456c-1.1 0-2.2 0-3.3-.1c-1.4 .1-2.8 .1-4.2 .1H416 392c-22.1 0-40-17.9-40-40V448 384c0-17.7-14.3-32-32-32H256c-17.7 0-32 14.3-32 32v64 24c0 22.1-17.9 40-40 40H160 128.1c-1.5 0-3-.1-4.5-.2c-1.2 .1-2.4 .2-3.6 .2H104c-22.1 0-40-17.9-40-40V360c0-.9 0-1.9 .1-2.8V287.6H32c-18 0-32-14-32-32.1c0-9 3-17 10-24L266.4 8c7-7 15-8 22-8s15 2 21 7L564.8 231.5c8 7 12 15 11 24z"/></svg>'
  };
  var TOPNAV = [
    { id: 'dash', t: 'لوحة التحكم', h: '#/dash', icon: 'home' },
    { id: 'analytics', t: 'التحليلات', h: '#/analytics', icon: 'chart' },
    { id: 'workspace', t: 'مساحة العمل', h: '#/workspace', icon: 'list' },
    { id: 'deals', t: 'الصفقات', h: '#/deals', icon: 'case' },
    { id: 'properties', t: 'العقارات', h: '#/properties', icon: 'home' }
  ];
  var RAILNAV = [
    { id: 'analytics', t: 'التحليلات', h: '#/analytics', icon: 'chart' },
    { id: 'audit', t: 'سجل النشاط', h: '#/audit', icon: 'list' },
    { id: 'workspace', t: 'مساحة العمل', h: '#/workspace', icon: 'filter' },
    { id: 'tasks', t: 'المهام', h: '#/tasks', icon: 'case' },
    { id: 'calendar', t: 'التقويم', h: '#/calendar', icon: 'cal' },
    { id: 'properties', t: 'العقارات', h: '#/properties', icon: 'home' },
    { id: 'brokers', t: 'الوسطاء', h: '#/brokers', icon: 'users' },
    { id: 'checkins', t: 'الحضور', h: '#/checkins', icon: 'cal' }
  ];
  var RAILBOTTOM = [
    { id: 'reports', t: 'التقارير', h: '#/reports', icon: 'chart' },
    { id: 'team', t: 'الفريق والصلاحيات', h: '#/team', icon: 'users' },
    { id: 'settings', t: 'الإعدادات', h: '#/settings', icon: 'gear' },
    { id: 'chat', t: 'دردشة الفريق', h: '#/chat', icon: 'chat' },
    { id: 'documents', t: 'المستندات', h: '#/documents', icon: 'doc' }
  ];
  function shell(title, eyebrow, body, activeTab) {
    var u = unread();
    return '<div class="app">' +
      '<header class="topnav">' +
        '<a class="tnlogo" href="#/dash" data-act="go" data-go="#/dash"><span class="tnmark">ع</span><span class="tnname">عقاري<small>CRM</small></span></a>' +
        '<div class="topicons tn-icons">' +
          '<div class="avatar" data-act="go" data-go="#/profile">' + esc(initials(ME.name)) + '</div>' +
          '<button class="tnicon iconbtn" title="الإشعارات" data-act="go" data-go="#/notifications">' + ICON.bell + (u ? '<span class="cnt num">' + u + '</span>' : '') + '</button>' +
          '<button class="tnicon iconbtn" title="دردشة الفريق" data-act="go" data-go="#/chat">' + ICON.chat + '</button>' +
          '<button class="tnicon iconbtn" title="التقويم" data-act="go" data-go="#/calendar">' + ICON.cal + '</button>' +
          '<button class="tnicon iconbtn" title="المهام" data-act="go" data-go="#/tasks">' + ICON.list + '</button>' +
          '<button class="tnicon iconbtn" title="إضافة" data-act="go" data-go="#/new">' + ICON.plus + '</button>' +
        '</div>' +
        '<div class="tnsearch" id="tnsearch"><button class="tnicon iconbtn tnsearch-btn" title="بحث" data-act="tsearch">' + ICON.search + '</button><input id="gq" placeholder="رقم الموبايل أو اسم العميل" data-act="gsearch"></div>' +
        '<nav class="tnlinks">' + TOPNAV.map(function (n) {
            return '<button class="tnlink' + (n.id === activeTab ? ' on' : '') + '" data-act="go" data-go="' + n.h + '">' + ICON[n.icon] + '<span>' + n.t + '</span></button>';
          }).join('') + '</nav>' +
      '</header>' +
      '<div class="appbody">' +
        '<nav class="rail">' +
          '<div class="rail-top">' + RAILNAV.map(function (n) {
            return '<button class="rlink' + (n.id === activeTab ? ' on' : '') + '" title="' + n.t + '" aria-label="' + n.t + '" data-act="go" data-go="' + n.h + '">' + ICON[n.icon] + '</button>';
          }).join('') + '</div>' +
          '<div class="rail-bot">' + RAILBOTTOM.map(function (n) {
            return '<button class="rlink' + (n.id === activeTab ? ' on' : '') + '" title="' + n.t + '" aria-label="' + n.t + '" data-act="go" data-go="' + n.h + '">' + ICON[n.icon] + '</button>';
          }).join('') + '</div>' +
        '</nav>' +
        '<main class="content">' +
          '<div class="crumb"><span data-act="go" data-go="#/dash">' + ICON.home + 'لوحة التحكم</span><i>›</i><b>' + esc(title) + '</b></div>' +
          '<div class="view">' + body + '</div>' +
          '<footer class="ft">' +
            '<div class="ft-links"><span>الشروط</span><span>الخصوصية</span></div>' +
            '<div class="ft-c">عقاري CRM — نسخة تجريبية · بيانات وهمية</div>' +
          '</footer>' +
        '</main>' +
      '</div>' +
      '<nav class="tabbar">' + NAV.map(function (n) {
        return '<button class="tab ' + (n.id === activeTab ? 'on' : '') + '" data-act="go" data-go="#/' + n.id + '">' + ICON[n.icon] + n.t +
          (n.id === 'followups' && dueCount() ? '<span class="cnt num">' + dueCount() + '</span>' : '') + '</button>';
      }).join('') + '</nav>' +
    '</div>';
  }
  function dueCount() {
    if (!ME) return 0;
    return scope().filter(function (l) { return l.nextAt && new Date(l.nextAt).getTime() <= todayEnd() && statusOf(l.status).kind === 'open'; }).length;
  }

  var state = { q: '', filter: 'all', tab: 'info', rep: 'month', importRows: null, wview: 'list', sort: 'next', page: 1, advOpen: false, dview: 'list', dealFilter: 'all',
    adv: { status: [], owner: [], source: [], project: [], interest: [], tag: [], city: [], creator: [], campaign: [], quality: [], ctype: [], category: [], rating: 0, period: 'all', activity: 'all', due: 'all', flags: {} } };

  /* ---------- export for other modules ---------- */
  window.App = {
    get DB() { return DB; }, set DB(v) { DB = v; },
    get ME() { return ME; }, set ME(v) { ME = v; },
    KEY: KEY, UKEY: UKEY,
    state: state, ICON: ICON, NAV: NAV,
    save: save, resetAll: resetAll, load: load, clone: clone,
    userOf: userOf, statusOf: statusOf, leadOf: leadOf, dealOf: dealOf,
    monthAr: monthAr, monthShort: monthShort, weekdayAr: weekdayAr,
    roleName: roleName, initials: initials, fmtDate: fmtDate, fmtTime: fmtTime, relDay: relDay, dayName: dayName,
    money: money, moneyFull: moneyFull, esc: esc, nowISO: nowISO, overdue: overdue, todayEnd: todayEnd,
    scope: scope, unassigned: unassigned, canSee: canSee, scopedUsers: scopedUsers, scopedDeals: scopedDeals,
    myNotifs: myNotifs, unread: unread, pushNotif: pushNotif, runRules: runRules,
    toast: toast, openModal: openModal, closeModal: closeModal,
    shell: shell, dueCount: dueCount, go: go, parseHash: parseHash
  };
})();
