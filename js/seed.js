/* بيانات تجريبية بالكامل — أسماء وأرقام مخترعة، مفيش أي بيانات حقيقية */
(function () {
  var rnd = (function (a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  })(20261220);
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function int(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function uid(p, i) { return p + String(1000 + i); }

  var DAY = 86400000;
  var now = Date.now();
  function iso(t) { return new Date(t).toISOString(); }

  var users = [
    { id: 'u1', name: 'ياسر عبد الحكيم', role: 'manager', team: null, target: 0 },
    { id: 'u2', name: 'محمد عادل', role: 'leader', team: 'A', target: 15000000 },
    { id: 'u3', name: 'سارة فتحي', role: 'sales', team: 'A', target: 10000000 },
    { id: 'u4', name: 'كريم فؤاد', role: 'sales', team: 'A', target: 8000000 },
    { id: 'u5', name: 'منى عبد الله', role: 'leader', team: 'B', target: 12000000 },
    { id: 'u6', name: 'رامي سعيد', role: 'sales', team: 'B', target: 8000000 }
  ];
  var teams = [{ id: 'A', name: 'فريق ١' }, { id: 'B', name: 'فريق ٢' }];
  var owners = ['u2', 'u3', 'u4', 'u5', 'u6'];

  var statuses = [
    { id: 'new', name: 'جديد', kind: 'open' },
    { id: 'noans', name: 'لم يتم الرد', kind: 'open' },
    { id: 'follow', name: 'متابعة', kind: 'open' },
    { id: 'interest', name: 'مهتم', kind: 'open' },
    { id: 'visit', name: 'معاينة', kind: 'open' },
    { id: 'quote', name: 'عرض سعر', kind: 'open' },
    { id: 'nego', name: 'تفاوض', kind: 'open' },
    { id: 'book', name: 'حجز', kind: 'open' },
    { id: 'contract', name: 'تعاقد', kind: 'open' },
    { id: 'won', name: 'مقفول', kind: 'won' },
    { id: 'lost', name: 'مرفوض', kind: 'lost' },
    { id: 'later', name: 'مؤجل', kind: 'open' }
  ];

  var projects = [
    { id: 'p1', name: 'مشروع تجريبي أ' },
    { id: 'p2', name: 'مشروع تجريبي ب' },
    { id: 'p3', name: 'مشروع تجريبي ج' },
    { id: 'p4', name: 'مشروع تجريبي د' }
  ];
  var sources = ['ماركتينج', 'إعلان فيسبوك', 'واتساب', 'اتصال مباشر', 'معرض', 'توصية عميل', 'موقع الشركة'];
  var campaigns = {
    'إعلان فيسبوك': ['حملة أ — شقق 3 غرف', 'حملة ب — تاون هاوس', 'حملة ج — شقق 2 غرف', 'حملة د — مكاتب'],
    'واتساب': ['حملة واتساب ديسمبر'],
    'اتصال مباشر': ['—'],
    'معرض': ['معرض سيتي ستارز'],
    'توصية عميل': ['توصية — عملاء قدامى'],
    'موقع الشركة': ['زوار الموقع'],
    'ماركتينج': ['حملة ماركتينج — ديسمبر', 'حملة ماركتينج — شقق']
  };
  var interests = ['شقة 2 غرف', 'شقة 3 غرف', 'تاون هاوس', 'فيلا', 'مكتب إداري', 'محل تجاري'];
  var tagsPool = ['تقسيط', 'مستعجل', 'مستثمر', 'كاش', 'معاينة', 'بيسأل على الإيجار'];

  var fn = ['أحمد', 'محمود', 'مصطفى', 'إبراهيم', 'خالد', 'طارق', 'هشام', 'شريف', 'عمر', 'يوسف', 'أمير', 'زياد',
    'حسام', 'أيمن', 'وليد', 'نادر', 'سامح', 'تامر', 'رأفت', 'علاء', 'هدى', 'منال', 'رانيا', 'دينا', 'نورهان',
    'شيماء', 'ياسمين', 'إيمان', 'سلمى', 'مروة', 'هبة', 'أمنية', 'نهى', 'غادة', 'لبنى', 'مي'];
  var ln = ['شعبان', 'مصطفى', 'السيد', 'عبد الرحمن', 'فهمي', 'سليم', 'الشرقاوي', 'رمضان', 'الجندي', 'عبد العال',
    'حسنين', 'شوقي', 'بدوي', 'الشامي', 'قنديل', 'عبد اللطيف', 'سالم', 'الحلواني', 'منصور', 'زكي', 'العشري', 'حجازي'];

  var notes = [
    'طلب معاينة يوم السبت، متاح بعد 5 م.',
    'بيسأل عن التقسيط على 7 سنين.',
    'محتاج يعرف موعد التسليم.',
    'قال السعر عالي، طلب خصم 5%.',
    'هيبعت صورة البطاقة بكرة.',
    'معاه أخوه الشهر الجاي يقرر.',
    'مستني عرض سعر مكتوب.',
    'اتفقنا على مكالمة تانية بعد المقابلة.',
    'مهتم بمكتب إداري مش سكني.',
    'بيدور على حاجة قريبة من المدرسة.'
  ];

  var used = {}, names = [];
  while (names.length < 113) {
    var n = pick(fn) + ' ' + pick(ln);
    if (!used[n]) { used[n] = 1; names.push(n); }
  }

  var statusPlan = [];
  function addSt(id, k) { for (var i = 0; i < k; i++) statusPlan.push(id); }
  addSt('won', 23); addSt('lost', 8); addSt('contract', 3); addSt('book', 5); addSt('nego', 8);
  addSt('quote', 11); addSt('visit', 14); addSt('interest', 10); addSt('follow', 15); addSt('noans', 6);
  addSt('new', 8); addSt('later', 2);

  var leads = [], deals = [], activities = [], followups = [];
  var dealStageByStatus = { quote: 'عرض سعر', nego: 'تفاوض', book: 'حجز', contract: 'تعاقد', won: 'مقفولة' };

  for (var i = 0; i < 113; i++) {
    var st = statusPlan[i] || 'follow';
    var owner = owners[i % owners.length];
    var created = now - int(3, 70) * DAY - int(0, 20) * 3600000;
    var lead = {
      id: uid('L', i),
      name: names[i],
      phone: '0100000' + String(1000 + i).slice(-4),
      phone2: rnd() < 0.25 ? '0110000' + String(2000 + i).slice(-4) : '',
      source: pick(sources),
      project: pick(projects).name,
      interest: pick(interests),
      budget: int(12, 48) * 100000,
      status: st,
      rating: rnd() < 0.15 ? 0 : Math.round((2.8 + rnd() * 2.1) * 10) / 10,
      ownerId: owner,
      createdBy: rnd() < 0.5 ? owner : pick(owners),
      createdAt: iso(created),
      updatedAt: iso(created),
      lastNote: pick(notes),
      tags: rnd() < 0.5 ? [pick(tagsPool)] : [],
      nextAt: null,
      nextPriority: 'متوسطة',
      dealId: null,
      no: '10' + (240 + i),
      city: pick(['الجيزة', 'القاهرة', '6 أكتوبر', 'الشيخ زايد', 'مدينة نصر', 'المعادي', 'طنطا', 'الإسكندرية']),
      job: pick(['مهندس', 'محاسب', 'طبيب', 'موظف بنك', 'صاحب شركة', 'مدرس', 'مقاول', 'محامي']),
      company: pick(['—', 'شركة النيل للبترول', 'بنك مصر', 'مستشفى السلام', 'مقاولات الأمل', 'مدرسة النور']),
      gender: rnd() < 0.3 ? 'أنثى' : 'ذكر',
      quality: pick(['ممتاز', 'جيد جداً', 'جيد', 'مقبول']),
      customerType: pick(['عميل جديد', 'جاد', 'غير جاد']),
      category: pick(['عميل محتمل', 'الفئة أ', 'الفئة ب', 'الفئة ج']),
      lastCallAt: null
    };
    lead.campaign = pick(campaigns[lead.source] || ['—']);

    // activities
    var acts = [];
    acts.push({ id: lead.id + '-a0', leadId: lead.id, type: 'create', at: lead.createdAt, by: lead.createdBy, text: 'تم إنشاء الليد من ' + lead.source });
    var n = int(1, 4);
    var t = created;
    for (var k = 0; k < n; k++) {
      t = t + Math.floor((now - created) / (n + 1));
      var typ = pick(['call', 'call', 'whatsapp', 'note', 'visit', 'call', 'whatsapp']);
      if (typ === 'visit' && st !== 'visit' && st !== 'won' && st !== 'quote' && st !== 'nego' && st !== 'book' && st !== 'contract') typ = 'call';
      acts.push({
        id: lead.id + '-a' + (k + 1),
        leadId: lead.id,
        type: typ,
        at: iso(t),
        by: lead.ownerId,
        dur: typ === 'call' ? int(1, 9) : 0,
        text: typ === 'note' ? pick(notes) : (typ === 'visit' ? 'معاينة في ' + lead.project : pick(notes))
      });
    }
    for (var ci = acts.length - 1; ci >= 0; ci--) { if (acts[ci].type === 'call') { lead.lastCallAt = acts[ci].at; break; } }
    lead.updatedAt = acts[acts.length - 1].at;
    lead.lastNote = acts[acts.length - 1].text;
    activities = activities.concat(acts);

    // follow-up
    if (st !== 'won' && st !== 'lost') {
      var r = rnd();
      if (r > 0.17) {
        var at;
        if (r < 0.36) at = now - int(1, 5) * DAY + int(0, 6) * 3600000;          // متأخرة
        else if (r < 0.58) at = new Date().setHours(int(10, 19), pick([0, 15, 30, 45]), 0, 0); // اليوم
        else if (r < 0.78) at = new Date(now + DAY).setHours(int(10, 18), 0, 0, 0);
        else at = now + int(2, 12) * DAY;
        lead.nextAt = iso(at);
        lead.nextPriority = pick(['عالية', 'متوسطة', 'متوسطة', 'منخفضة']);
        followups.push({ id: 'F' + lead.id, leadId: lead.id, at: lead.nextAt, priority: lead.nextPriority, done: false, by: lead.ownerId });
      }
    }

    // deals
    if (dealStageByStatus[st]) {
      var value = int(11, 26) * 100000;
      var d = {
        id: uid('D', deals.length),
        leadId: lead.id,
        value: value,
        unit: lead.project + ' — وحدة ' + int(1, 60),
        stage: dealStageByStatus[st],
        ownerId: owner,
        createdAt: lead.updatedAt,
        expectedClose: iso(now + int(-6, 25) * DAY),
        status: st === 'won' ? 'won' : 'open',
        closedAt: st === 'won' ? lead.updatedAt : null
      };
      lead.dealId = d.id;
      deals.push(d);
    } else if (st === 'lost' && rnd() < 0.5) {
      var d2 = {
        id: uid('D', deals.length), leadId: lead.id, value: int(11, 22) * 100000,
        unit: lead.project + ' — وحدة ' + int(1, 60), stage: 'مقفولة', ownerId: owner,
        createdAt: lead.updatedAt, expectedClose: iso(now - int(1, 20) * DAY),
        status: 'lost', closedAt: lead.updatedAt
      };
      lead.dealId = d2.id;
      deals.push(d2);
    }
    leads.push(lead);
  }

  /* ---------- ليدز غير موزّعة (جايّة من الحملات ومستنية التوزيع) ---------- */
  var unassignedSources = ['ماركتينج', 'إعلان فيسبوك', 'واتساب', 'ماركتينج', 'إعلان فيسبوك', 'واتساب', 'ماركتينج'];
  var unassignedNames = ['سيف الدين منصور', 'هالة رمضان', 'عمرو الشامي', 'ندى قنديل', 'باسم الحلواني', 'ريهام زكي', 'فادي العشري'];
  for (var ui = 0; ui < unassignedNames.length; ui++) {
    var uCreated = now - int(0, 3) * DAY - int(1, 9) * 3600000;
    var uSrc = unassignedSources[ui];
    var uLead = {
      id: 'L' + (2001 + ui),
      name: unassignedNames[ui],
      phone: '0100000' + String(3000 + ui).slice(-4),
      phone2: '',
      source: uSrc,
      project: pick(projects).name,
      interest: pick(interests),
      budget: int(14, 42) * 100000,
      status: 'new',
      rating: 0,
      ownerId: null,
      createdBy: 'u1',
      createdAt: iso(uCreated),
      updatedAt: iso(uCreated),
      lastNote: 'وارد جديد من ' + uSrc + ' — مستني توزيع',
      tags: ['وارد جديد'],
      nextAt: null,
      nextPriority: 'عالية',
      dealId: null,
      no: '10' + (360 + ui),
      city: pick(['الجيزة', 'القاهرة', '6 أكتوبر', 'الشيخ زايد', 'المعادي']),
      job: pick(['مهندس', 'محاسب', 'طبيب', 'موظف بنك', 'صاحب شركة']),
      company: pick(['—', 'شركة النيل للبترول', 'بنك مصر', 'مستشفى السلام']),
      gender: ui % 2 ? 'أنثى' : 'ذكر',
      quality: 'جيد',
      customerType: 'عميل جديد',
      category: 'عميل محتمل',
      campaign: pick(campaigns[uSrc] || ['—']),
      lastCallAt: null
    };
    activities.push({ id: uLead.id + '-a0', leadId: uLead.id, type: 'create', at: uLead.createdAt, by: 'u1', text: 'وارد جديد من ' + uSrc + ' — في قائمة غير موزّع' });
    leads.push(uLead);
  }

  // إشعارات بداية
  var notifications = [];
  var notifT = [
    ['follow', 'متابعة مستحقة', 'الميعاد فات، محتاج تكلم العميل'],
    ['assign', 'تعيين جديد', 'ليد جديد اتحول ليك'],
    ['reminder', 'تذكير قبل الموعد', 'المتابعة بعد 15 دقيقة'],
    ['deal', 'صفقة اتقفلت', 'مبروك، صفقة جديدة اتقفلت']
  ];
  var ni = 0;
  users.forEach(function (u) {
    var mine = leads.filter(function (l) { return l.ownerId === u.id; });
    var count = u.role === 'manager' ? 4 : 3;
    for (var q = 0; q < count; q++) {
      var t2 = notifT[(ni + q) % notifT.length];
      var lead = mine[q % (mine.length || 1)] || null;
      notifications.push({
        id: 'N' + (++ni), userId: u.id, type: t2[0], title: t2[1],
        body: lead ? (t2[2] + ' — ' + lead.name) : t2[2],
        at: iso(now - int(1, 30) * 3600000), read: q > 1, leadId: lead ? lead.id : null
      });
    }
  });

  window.CRM_SEED = {
    version: 1,
    seededAt: iso(now),
    users: users, teams: teams, statuses: statuses, projects: projects,
    sources: sources, leads: leads, deals: deals, activities: activities,
    followups: followups, notifications: notifications,
    settings: { reminderMinutes: 15, companyName: 'عقاري CRM' }
  };
})();
