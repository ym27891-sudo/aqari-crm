/* شاشات إضافية: عقارات، وسطاء، مستندات، حضور، مهام، تقويم، دردشة، فريق */
(function () {
  var A = window.App;
  var ICON = A.ICON;
  var E = {};

  function rnd(seed) { var x = seed; return function () { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
  var R = rnd(20261220);
  function pick(a) { return a[Math.floor(R() * a.length) % a.length]; }
  function ni(n) { return String(n).padStart(2, '0'); }

  var PROJECTS = ['مشروع تجريبي أ', 'مشروع تجريبي ب', 'مشروع تجريبي ج', 'مشروع تجريبي د', 'مشروع تجريبي هـ', 'مشروع تجريبي و'];
  var CITIES = ['الإسكندرية', 'الجيزة', 'القاهرة', 'الساحل الشمالي'];
  var TYPES = ['شقة', 'فيلا', 'مكتب', 'محل', 'شاليه', 'أرض'];
  var FINISH = ['متشطب', 'نصف تشطيب', 'طوب أحمر', 'سوبر لوكس'];
  var PAY = ['كاش', 'تقسيط'];
  var PST = ['available', 'available', 'available', 'rented', 'sold', 'reserved', 'blocked'];

  E.seedExtra = function () {
    var DB = A.DB;
    if (DB.properties) return;
    var users = DB.users;
    var creator = users[0].id;
    /* وسطاء */
    DB.brokers = [
      ['مكتب النخبة العقاري', 'office', 2.5], ['أحمد الشريف', 'freelance', 1.5], ['مكتب الدلتا للتسويق', 'office', 3],
      ['محمود عبد الرحمن', 'freelance', 1.25], ['مكتب الصفوة', 'office', 2.75], ['كريم مصطفى', 'freelance', 1.75],
      ['مكتب الأندلس', 'office', 2], ['هشام فتحي', 'freelance', 1.5], ['مكتب الرواد', 'office', 3.25], ['سامح جمال', 'freelance', 2],
      ['مكتب القاهرة العقاري', 'office', 2.5], ['نادر سمير', 'freelance', 1.25], ['مكتب النيل', 'office', 2.25], ['عمرو حسن', 'freelance', 1.75]
    ].map(function (b, i) {
      return {
        id: 'br' + (i + 1), name: b[0], kind: b[1], commission: b[2],
        phone: '01' + (i % 3 ? '1' : '2') + '0' + (1000000 + i * 137),
        ownerId: users[(i % 5) + 1].id, creatorId: creator,
        createdAt: new Date(2026, 0, 5 + i * 3).toISOString(), deals: 2 + (i % 7)
      };
    });
    /* مشاريع */
    DB.projects = PROJECTS.map(function (p, i) {
      return {
        id: 'pj' + (i + 1), name: p, developer: 'شركة ' + pick(['النخبة', 'الأندلس', 'الرواد', 'المستقبل']) + ' للتطوير',
        city: CITIES[i % CITIES.length], area: ['15 فدان', '8 أفدنة', '22 فدان', '6 أفدنة'][i % 4],
        units: 120 + i * 45, sold: 40 + i * 11, priceFrom: 2.2 + i * 0.6,
        status: i === 5 ? 'new' : 'selling', createdAt: new Date(2025, 6 + i, 12).toISOString()
      };
    });
    /* وحدات */
    DB.properties = [];
    for (var i = 0; i < 46; i++) {
      var t = TYPES[i % TYPES.length];
      var area = t === 'أرض' ? 300 + Math.floor(R() * 700) : t === 'محل' ? 45 + Math.floor(R() * 90) : t === 'مكتب' ? 70 + Math.floor(R() * 120) : 90 + Math.floor(R() * 160);
      var price = t === 'أرض' ? area * (0.006 + R() * 0.004) : area * (0.021 + R() * 0.014);
      var st = PST[i % PST.length];
      DB.properties.push({
        id: 'pr' + (i + 1), code: 'U-' + (10240 + i * 7), unitNo: (i % 3 ? 'A' : 'B') + '-' + (3 + (i % 12)),
        project: PROJECTS[i % PROJECTS.length], type: t, purpose: i % 7 === 0 ? 'إيجار' : 'بيع',
        area: area, beds: t === 'شقة' || t === 'فيلا' ? 2 + (i % 4) : 0, baths: t === 'شقة' || t === 'فيلا' ? 1 + (i % 3) : 1,
        price: Math.round(price * 100) / 100, priceM: Math.round(price * 1000 / area) / 1000,
        finishing: pick(FINISH), furnished: i % 5 === 0 ? 'مفروش' : 'غير مفروش',
        category: i % 9 === 0 ? 'تجاري' : 'سكني', payment: pick(PAY), floor: t === 'فيلا' || t === 'أرض' ? '—' : String(1 + (i % 9)),
        status: st, ownerId: DB.brokers[i % DB.brokers.length].id, creatorId: creator,
        city: CITIES[i % CITIES.length], createdAt: new Date(2026, 2 + (i % 9), 1 + (i % 27)).toISOString()
      });
    }
    /* مستندات */
    var DOCS = ['بطاقة رقم قومي', 'عقد بيع ابتدائي', 'إيصال مقدم الحجز', 'شهادة دخل', 'تحويل بنكي', 'توكيل رسمي', 'استمارة حجز', 'موافقة جهة التمويل'];
    DB.documents = [];
    for (var d = 0; d < 26; d++) {
      var lead = DB.leads[d % DB.leads.length];
      var s = ['submitted', 'approved', 'pending', 'rejected'][d % 4];
      DB.documents.push({
        id: 'dc' + (d + 1), name: pick(DOCS), leadId: lead.id, leadName: lead.name,
        status: s, by: DB.users[(d % 5) + 1].id,
        submittedAt: new Date(2026, 10, 2 + (d % 28), 9 + (d % 8), 10).toISOString(),
        reviewedAt: s === 'submitted' ? null : new Date(2026, 11, 1 + (d % 18), 12, 30).toISOString(),
        note: s === 'rejected' ? 'الصورة غير واضحة — مطلوب إعادة الرفع' : s === 'approved' ? 'تمت المراجعة والموافقة' : ''
      });
    }
    /* حضور */
    DB.checkins = [];
    for (var c = 0; c < 34; c++) {
      var u = DB.users[1 + (c % 5)];
      var back = (c % 7);
      var d0 = new Date(); d0.setDate(d0.getDate() - back);
      var inH = 8 + (c % 3);
      var inD = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate(), inH, 5 + (c % 40));
      var outD = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate(), 17 + (c % 2), 10 + (c % 45));
      DB.checkins.push({
        id: 'ci' + (c + 1), userId: u.id,
        inAt: inD.toISOString(),
        outAt: back === 0 && c < 4 ? null : outD.toISOString(),
        note: c % 6 === 0 ? 'زيارة ميدانية للمشروع' : ''
      });
    }
    /* مهام */
    var TT = ['call', 'whatsapp', 'visit', 'meeting', 'note', 'doc'];
    DB.tasks = [];
    for (var tk = 0; tk < 38; tk++) {
      var ld = DB.leads[(tk * 3) % DB.leads.length];
      var dayOff = (tk % 9) - 4;
      var dd = new Date(2026, 11, 20, 9 + (tk % 9), (tk % 4) * 15);
      dd.setDate(dd.getDate() + dayOff);
      DB.tasks.push({
        id: 'tk' + (tk + 1), title: pick(['متابعة عرض السعر', 'تأكيد معاينة', 'إرسال بروشور', 'مكالمة تعريفية', 'تحصيل مقدم الحجز', 'استكمال أوراق التمويل', 'تذكير بموعد التوقيع']),
        type: TT[tk % TT.length], leadId: ld.id, leadName: ld.name,
        due: dd.toISOString(), done: tk % 7 === 0, assigneeId: DB.users[(tk % 5) + 1].id,
        source: pick(['يدوي', 'من ليد', 'استيراد', 'تعيين']), createdAt: new Date(2026, 11, 12 + (tk % 8), 10, 0).toISOString()
      });
    }
    /* تقويم */
    var EVT = ['معاينة وحدة', 'اجتماع فريق', 'مكالمة عميل', 'توقيع عقد', 'متابعة عرض سعر'];
    DB.events = [];
    for (var ev = 0; ev < 26; ev++) {
      var lde = DB.leads[(ev * 5) % DB.leads.length];
      var st2 = new Date(2026, 11, 18 + (ev % 12), 9 + (ev % 8), (ev % 2) * 30);
      DB.events.push({
        id: 'ev' + (ev + 1), title: pick(EVT), type: TT[ev % 4],
        startAt: st2.toISOString(), minutes: [30, 45, 60, 90][ev % 4],
        leadId: lde.id, leadName: lde.name, ownerId: DB.users[(ev % 5) + 1].id,
        place: ev % 3 === 0 ? 'مقر الشركة' : pick(PROJECTS)
      });
    }
    /* دردشة الفريق */
    DB.chat = [
      ['u1', 'الاجتماع الأسبوعي بكرة ١٠ الصبح، كل واحد يجهّز أرقامه.'],
      ['u2', 'تمام، أنا عندي ٣ معاينات بكرة الصبح هحاول أخلصهم قبلها.'],
      ['u4', 'مشروع تجريبي ج نزلوا ٥ وحدات جديدة على السيستم.'],
      ['u3', 'شفتهم، الوحدات اللي في الدور التالت سعرها مناسب جدًا.'],
      ['u1', 'أي حد عنده عميل محتاج تقسيط طويل يبعتلي، في عرض جديد من المطور.'],
      ['u5', 'عندي اتنين، هبعتلك التفاصيل.'],
      ['u2', 'الليد اللي اسمه وليد مصطفى ده محتاج متابعة مني بكرة؟'],
      ['u1', 'أيوه هو عليك، متابعة قريبة.'],
      ['u3', 'حد عنده فكرة عن مواعيد تسليم مشروع تجريبي ب؟'],
      ['u6', 'المرحلة الأولى ديسمبر ٢٠٢٧.'],
      ['u4', 'تمام شكرًا.'],
      ['u1', 'برجاء تحديث حالة كل ليد بعد أي مكالمة، الأرقام في التقرير مش مطابقة.']
    ].map(function (m, i) {
      return { id: 'ms' + (i + 1), userId: m[0], text: m[1], at: new Date(2026, 11, 19 + Math.floor(i / 4), 10 + (i % 4), 5 + i * 3).toISOString() };
    });
    /* استكمال قائمة الحالات لـ25 حالة زي البرنامج */
    var MORE = [
      ['nonumber', 'رقم غير صحيح', 'lost'], ['notqual', 'غير مؤهل', 'lost'], ['budget', 'ميزانية غير مناسبة', 'lost'],
      ['pot', 'عميل محتمل', 'open'], ['fin', 'عرض تمويل', 'open'], ['waitapp', 'في انتظار الموافقة', 'open'],
      ['visit2', 'زيارة تانية', 'open'], ['priceneg', 'تفاوض على السعر', 'open'], ['docs', 'مستندات', 'open'],
      ['delivered', 'تم التسليم', 'won'], ['cancel', 'العقد اتلغى', 'lost'], ['dup', 'مكرر', 'lost'],
      ['old', 'عميل قديم', 'won'], ['ref', 'إحالة', 'open']
    ];
    MORE.forEach(function (m) {
      if (!DB.statuses.some(function (s) { return s.id === m[0]; })) DB.statuses.push({ id: m[0], name: m[1], kind: m[2] });
    });
    DB._extra = 1;
    A.save();
  };

  var S = { pjTab: 'units', pAvail: 'all', pType: 'all', pCode: '', pProj: 'all', pView: 'grid', pSort: 'new',
    brKind: 'all', docTab: 'sub', docStatus: 'all', ciRange: 'today', taskFilter: 'all',
    taskType: 'all', taskWho: 'all', calView: 'week', calDate: null };

  var AVAIL = [['all', 'الكل'], ['available', 'متاحة'], ['rented', 'مؤجرة'], ['sold', 'مباعة'], ['reserved', 'محجوزة'], ['blocked', 'محجوب']];
  var AVAILN = { available: 'متاحة', rented: 'مؤجرة', sold: 'مباعة', reserved: 'محجوزة', blocked: 'محجوب' };
  var AVAILC = { available: 'b-won', rented: 'b-visit', sold: 'b-new', reserved: 'b-quote', blocked: 'b-lost' };

  function pvBadge(s) { return '<span class="badge ' + (AVAILC[s] || 'b-follow') + '">' + (AVAILN[s] || s) + '</span>'; }
  function mil(v) { return '<span class="num">' + v.toFixed(1) + '</span> مليون'; }
  function brokerOf(id) { return (A.DB.brokers || []).filter(function (b) { return b.id === id; })[0]; }
  function userNm(id) { var u = A.userOf(id); return u ? u.name : '—'; }

  /* ---------- العقارات ---------- */
  var PIMG = [
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPSc0MjAnIGhlaWdodD0nMjYwJz48cmVjdCB3aWR0aD0nNDIwJyBoZWlnaHQ9JzI2MCcgZmlsbD0nI0VBRjBGOCcvPjxyZWN0IHg9JzQwJyB5PSczMCcgd2lkdGg9JzM0MCcgaGVpZ2h0PScyMzAnIGZpbGw9JyNDOUQ4RUEnLz48cmVjdCB4PSc0MCcgeT0nMzAnIHdpZHRoPSczNDAnIGhlaWdodD0nMTAnIGZpbGw9JyNGQkZERkYnIG9wYWNpdHk9JzAuNScvPjxyZWN0IHg9JzU2JyB5PSc1NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkRGRicvPjxyZWN0IHg9JzEyMCcgeT0nNTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGQkZERkYnLz48cmVjdCB4PScxODQnIHk9JzU0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGREZGJy8+PHJlY3QgeD0nMjQ4JyB5PSc1NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkRGRicvPjxyZWN0IHg9JzMxMicgeT0nNTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGQkZERkYnLz48cmVjdCB4PSc1NicgeT0nOTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGQkZERkYnLz48cmVjdCB4PScxMjAnIHk9Jzk0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGREZGJy8+PHJlY3QgeD0nMTg0JyB5PSc5NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkRGRicvPjxyZWN0IHg9JzI0OCcgeT0nOTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGQkZERkYnLz48cmVjdCB4PSczMTInIHk9Jzk0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGREZGJy8+PHJlY3QgeD0nNTYnIHk9JzEzNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkRGRicvPjxyZWN0IHg9JzEyMCcgeT0nMTM0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGREZGJy8+PHJlY3QgeD0nMTg0JyB5PScxMzQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGQkZERkYnLz48cmVjdCB4PScyNDgnIHk9JzEzNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkRGRicvPjxyZWN0IHg9JzMxMicgeT0nMTM0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGREZGJy8+PHJlY3QgeD0nNTYnIHk9JzE3NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkRGRicvPjxyZWN0IHg9JzEyMCcgeT0nMTc0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGREZGJy8+PHJlY3QgeD0nMTg0JyB5PScxNzQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGQkZERkYnLz48cmVjdCB4PScyNDgnIHk9JzE3NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkRGRicvPjxyZWN0IHg9JzMxMicgeT0nMTc0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGREZGJy8+PHJlY3QgeD0nNTYnIHk9JzIxNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkRGRicvPjxyZWN0IHg9JzEyMCcgeT0nMjE0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGREZGJy8+PHJlY3QgeD0nMTg0JyB5PScyMTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGQkZERkYnLz48cmVjdCB4PScyNDgnIHk9JzIxNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkRGRicvPjxyZWN0IHg9JzMxMicgeT0nMjE0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGREZGJy8+PHJlY3QgeD0nMTg2JyB5PScyMTgnIHdpZHRoPSc0OCcgaGVpZ2h0PSc0MicgZmlsbD0nI0M5RDhFQScgb3BhY2l0eT0nMC44NScvPjwvc3ZnPg==",
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPSc0MjAnIGhlaWdodD0nMjYwJz48cmVjdCB3aWR0aD0nNDIwJyBoZWlnaHQ9JzI2MCcgZmlsbD0nI0YxRjBFQycvPjxyZWN0IHg9JzQwJyB5PSczMCcgd2lkdGg9JzM0MCcgaGVpZ2h0PScyMzAnIGZpbGw9JyNEOEQzQzgnLz48cmVjdCB4PSc0MCcgeT0nMzAnIHdpZHRoPSczNDAnIGhlaWdodD0nMTAnIGZpbGw9JyNGREZDRjknIG9wYWNpdHk9JzAuNScvPjxyZWN0IHg9JzU2JyB5PSc1NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZERkNGOScvPjxyZWN0IHg9JzEyMCcgeT0nNTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGREZDRjknLz48cmVjdCB4PScxODQnIHk9JzU0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkRGQ0Y5Jy8+PHJlY3QgeD0nMjQ4JyB5PSc1NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZERkNGOScvPjxyZWN0IHg9JzMxMicgeT0nNTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGREZDRjknLz48cmVjdCB4PSc1NicgeT0nOTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGREZDRjknLz48cmVjdCB4PScxMjAnIHk9Jzk0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkRGQ0Y5Jy8+PHJlY3QgeD0nMTg0JyB5PSc5NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZERkNGOScvPjxyZWN0IHg9JzI0OCcgeT0nOTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGREZDRjknLz48cmVjdCB4PSczMTInIHk9Jzk0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkRGQ0Y5Jy8+PHJlY3QgeD0nNTYnIHk9JzEzNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZERkNGOScvPjxyZWN0IHg9JzEyMCcgeT0nMTM0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkRGQ0Y5Jy8+PHJlY3QgeD0nMTg0JyB5PScxMzQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGREZDRjknLz48cmVjdCB4PScyNDgnIHk9JzEzNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZERkNGOScvPjxyZWN0IHg9JzMxMicgeT0nMTM0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkRGQ0Y5Jy8+PHJlY3QgeD0nNTYnIHk9JzE3NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZERkNGOScvPjxyZWN0IHg9JzEyMCcgeT0nMTc0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkRGQ0Y5Jy8+PHJlY3QgeD0nMTg0JyB5PScxNzQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGREZDRjknLz48cmVjdCB4PScyNDgnIHk9JzE3NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZERkNGOScvPjxyZWN0IHg9JzMxMicgeT0nMTc0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkRGQ0Y5Jy8+PHJlY3QgeD0nNTYnIHk9JzIxNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZERkNGOScvPjxyZWN0IHg9JzEyMCcgeT0nMjE0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkRGQ0Y5Jy8+PHJlY3QgeD0nMTg0JyB5PScyMTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGREZDRjknLz48cmVjdCB4PScyNDgnIHk9JzIxNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZERkNGOScvPjxyZWN0IHg9JzMxMicgeT0nMjE0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkRGQ0Y5Jy8+PHJlY3QgeD0nMTg2JyB5PScyMTgnIHdpZHRoPSc0OCcgaGVpZ2h0PSc0MicgZmlsbD0nI0Q4RDNDOCcgb3BhY2l0eT0nMC44NScvPjwvc3ZnPg==",
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPSc0MjAnIGhlaWdodD0nMjYwJz48cmVjdCB3aWR0aD0nNDIwJyBoZWlnaHQ9JzI2MCcgZmlsbD0nI0VERjJFRScvPjxyZWN0IHg9JzQwJyB5PSczMCcgd2lkdGg9JzM0MCcgaGVpZ2h0PScyMzAnIGZpbGw9JyNDNkQ2QzknLz48cmVjdCB4PSc0MCcgeT0nMzAnIHdpZHRoPSczNDAnIGhlaWdodD0nMTAnIGZpbGw9JyNGOUZDRkEnIG9wYWNpdHk9JzAuNScvPjxyZWN0IHg9JzU2JyB5PSc1NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0Y5RkNGQScvPjxyZWN0IHg9JzEyMCcgeT0nNTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGOUZDRkEnLz48cmVjdCB4PScxODQnIHk9JzU0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRjlGQ0ZBJy8+PHJlY3QgeD0nMjQ4JyB5PSc1NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0Y5RkNGQScvPjxyZWN0IHg9JzMxMicgeT0nNTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGOUZDRkEnLz48cmVjdCB4PSc1NicgeT0nOTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGOUZDRkEnLz48cmVjdCB4PScxMjAnIHk9Jzk0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRjlGQ0ZBJy8+PHJlY3QgeD0nMTg0JyB5PSc5NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0Y5RkNGQScvPjxyZWN0IHg9JzI0OCcgeT0nOTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGOUZDRkEnLz48cmVjdCB4PSczMTInIHk9Jzk0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRjlGQ0ZBJy8+PHJlY3QgeD0nNTYnIHk9JzEzNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0Y5RkNGQScvPjxyZWN0IHg9JzEyMCcgeT0nMTM0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRjlGQ0ZBJy8+PHJlY3QgeD0nMTg0JyB5PScxMzQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGOUZDRkEnLz48cmVjdCB4PScyNDgnIHk9JzEzNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0Y5RkNGQScvPjxyZWN0IHg9JzMxMicgeT0nMTM0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRjlGQ0ZBJy8+PHJlY3QgeD0nNTYnIHk9JzE3NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0Y5RkNGQScvPjxyZWN0IHg9JzEyMCcgeT0nMTc0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRjlGQ0ZBJy8+PHJlY3QgeD0nMTg0JyB5PScxNzQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGOUZDRkEnLz48cmVjdCB4PScyNDgnIHk9JzE3NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0Y5RkNGQScvPjxyZWN0IHg9JzMxMicgeT0nMTc0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRjlGQ0ZBJy8+PHJlY3QgeD0nNTYnIHk9JzIxNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0Y5RkNGQScvPjxyZWN0IHg9JzEyMCcgeT0nMjE0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRjlGQ0ZBJy8+PHJlY3QgeD0nMTg0JyB5PScyMTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGOUZDRkEnLz48cmVjdCB4PScyNDgnIHk9JzIxNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0Y5RkNGQScvPjxyZWN0IHg9JzMxMicgeT0nMjE0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRjlGQ0ZBJy8+PHJlY3QgeD0nMTg2JyB5PScyMTgnIHdpZHRoPSc0OCcgaGVpZ2h0PSc0MicgZmlsbD0nI0M2RDZDOScgb3BhY2l0eT0nMC44NScvPjwvc3ZnPg==",
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPSc0MjAnIGhlaWdodD0nMjYwJz48cmVjdCB3aWR0aD0nNDIwJyBoZWlnaHQ9JzI2MCcgZmlsbD0nI0VFRjFGNycvPjxyZWN0IHg9JzQwJyB5PSczMCcgd2lkdGg9JzM0MCcgaGVpZ2h0PScyMzAnIGZpbGw9JyNDQ0QzRTInLz48cmVjdCB4PSc0MCcgeT0nMzAnIHdpZHRoPSczNDAnIGhlaWdodD0nMTAnIGZpbGw9JyNGQkZDRkUnIG9wYWNpdHk9JzAuNScvPjxyZWN0IHg9JzU2JyB5PSc1NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkNGRScvPjxyZWN0IHg9JzEyMCcgeT0nNTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGQkZDRkUnLz48cmVjdCB4PScxODQnIHk9JzU0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGQ0ZFJy8+PHJlY3QgeD0nMjQ4JyB5PSc1NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkNGRScvPjxyZWN0IHg9JzMxMicgeT0nNTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGQkZDRkUnLz48cmVjdCB4PSc1NicgeT0nOTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGQkZDRkUnLz48cmVjdCB4PScxMjAnIHk9Jzk0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGQ0ZFJy8+PHJlY3QgeD0nMTg0JyB5PSc5NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkNGRScvPjxyZWN0IHg9JzI0OCcgeT0nOTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGQkZDRkUnLz48cmVjdCB4PSczMTInIHk9Jzk0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGQ0ZFJy8+PHJlY3QgeD0nNTYnIHk9JzEzNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkNGRScvPjxyZWN0IHg9JzEyMCcgeT0nMTM0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGQ0ZFJy8+PHJlY3QgeD0nMTg0JyB5PScxMzQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGQkZDRkUnLz48cmVjdCB4PScyNDgnIHk9JzEzNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkNGRScvPjxyZWN0IHg9JzMxMicgeT0nMTM0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGQ0ZFJy8+PHJlY3QgeD0nNTYnIHk9JzE3NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkNGRScvPjxyZWN0IHg9JzEyMCcgeT0nMTc0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGQ0ZFJy8+PHJlY3QgeD0nMTg0JyB5PScxNzQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGQkZDRkUnLz48cmVjdCB4PScyNDgnIHk9JzE3NCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkNGRScvPjxyZWN0IHg9JzMxMicgeT0nMTc0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGQ0ZFJy8+PHJlY3QgeD0nNTYnIHk9JzIxNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkNGRScvPjxyZWN0IHg9JzEyMCcgeT0nMjE0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGQ0ZFJy8+PHJlY3QgeD0nMTg0JyB5PScyMTQnIHdpZHRoPSc1MicgaGVpZ2h0PSczMCcgcng9JzInIGZpbGw9JyNGQkZDRkUnLz48cmVjdCB4PScyNDgnIHk9JzIxNCcgd2lkdGg9JzUyJyBoZWlnaHQ9JzMwJyByeD0nMicgZmlsbD0nI0ZCRkNGRScvPjxyZWN0IHg9JzMxMicgeT0nMjE0JyB3aWR0aD0nNTInIGhlaWdodD0nMzAnIHJ4PScyJyBmaWxsPScjRkJGQ0ZFJy8+PHJlY3QgeD0nMTg2JyB5PScyMTgnIHdpZHRoPSc0OCcgaGVpZ2h0PSc0MicgZmlsbD0nI0NDRDNFMicgb3BhY2l0eT0nMC44NScvPjwvc3ZnPg=="
  ];

  function pvName(st) {
    var m = { available: 'متاحة', rented: 'مؤجرة', sold: 'مباعة', reserved: 'محجوزة', blocked: 'محجوبة' };
    return m[st] || st;
  }

  function viewProperties() {
    var all = A.DB.properties || [];
    var projs = A.DB.projects || [];
    var counts = {}; AVAIL.forEach(function (a) { counts[a[0]] = all.filter(function (p) { return a[0] === 'all' || p.status === a[0]; }).length; });

    var head = '<div class="wtabs">' +
      '<button class="' + (S.pjTab === 'units' ? 'on' : '') + '" data-act="pjtab" data-v="units">عقارات <span class="num">' + all.length + '</span></button>' +
      '<button class="' + (S.pjTab === 'projects' ? 'on' : '') + '" data-act="pjtab" data-v="projects">مشاريع <span class="num">' + projs.length + '</span></button></div>';

    if (S.pjTab === 'projects') {
      return A.shell('العقارات', 'المخزون العقاري', head + '<div class="pgrid">' + projs.map(function (p) {
        var pct = Math.round(p.sold / p.units * 100);
        return '<div class="pjcard">' +
          '<div class="r1"><div class="nm">' + A.esc(p.name) + '</div>' + (p.status === 'new' ? '<span class="badge b-new">جديد</span>' : '<span class="badge b-won">بيع</span>') + '</div>' +
          '<div class="mut">' + A.esc(p.developer) + '</div>' +
          '<div class="prow"><span class="k">المدينة</span><span class="v">' + A.esc(p.city) + '</span></div>' +
          '<div class="prow"><span class="k">المساحة</span><span class="v">' + A.esc(p.area) + '</span></div>' +
          '<div class="prow"><span class="k">الوحدات</span><span class="v num">' + p.units + '</span></div>' +
          '<div class="prow"><span class="k">المُباع</span><span class="v num">' + p.sold + ' · ' + pct + '%</span></div>' +
          '<div class="prow"><span class="k">يبدأ من</span><span class="v num">' + p.priceFrom.toFixed(1) + ' مليون</span></div>' +
          '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
          '</div>';
      }).join('') + '</div>', 'properties');
    }

    var list = all.filter(function (p) {
      if (S.pAvail !== 'all' && p.status !== S.pAvail) return false;
      if (S.pType !== 'all' && p.type !== S.pType) return false;
      if (S.pProj !== 'all' && p.project !== S.pProj) return false;
      if (S.pCode && (p.code + ' ' + p.unitNo + ' ' + p.project).toLowerCase().indexOf(S.pCode.toLowerCase()) < 0) return false;
      return true;
    });
    list.sort(function (a, b) { return S.pSort === 'price' ? b.price - a.price : new Date(b.createdAt) - new Date(a.createdAt); });

    head += '<div class="filtercard"><div class="fc-top"><div class="fc-right">' +
      '<button class="fcchip" data-act="pavail" data-v="all">الوحدة: كل الحالات</button>' +
      '</div><div class="fc-left"><button class="btn sm" data-act="pview" data-v="grid">' + ICON.home + ' شبكة</button>' +
      '<button class="btn sm" data-act="pview" data-v="list">' + ICON.list + ' قائمة</button></div></div>' +
      '<div class="fc-tools">' +
      '<select class="sel" data-act="psel" data-k="type"><option value="all">كل الأنواع</option>' +
      TYPES.map(function (t) { return '<option value="' + t + '"' + (S.pType === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>' +
      '<select class="sel" data-act="psel" data-k="proj"><option value="all">كل المشاريع</option>' +
      PROJECTS.map(function (t) { return '<option value="' + t + '"' + (S.pProj === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>' +
      '<div class="search">' + ICON.search + '<input id="pcode" placeholder="كود الوحدة أو رقمها" value="' + A.esc(S.pCode) + '" data-act="pcode"></div>' +
      '<select class="sel" data-act="psel" data-k="sort"><option value="new"' + (S.pSort === 'new' ? ' selected' : '') + '>الأحدث</option><option value="price"' + (S.pSort === 'price' ? ' selected' : '') + '>الأغلى</option></select>' +
      '<div class="seg"><button class="' + (S.pView === 'grid' ? 'on' : '') + '" data-act="pview" data-v="grid">' + ICON.home + '</button>' +
      '<button class="' + (S.pView === 'list' ? 'on' : '') + '" data-act="pview" data-v="list">' + ICON.list + '</button></div>' +
      '<span class="fcpages">إظهار <span class="num">1</span> إلى <span class="num">' + list.length + '</span> من <span class="num">' + list.length + '</span> سجل</span>' +
      '</div>' +
      '<div class="fc-chips"><div class="chips">' + AVAIL.map(function (a) {
      return '<button class="chip ' + (S.pAvail === a[0] ? 'on' : '') + '" data-act="pavail" data-v="' + a[0] + '">' + a[1] + '</button>';
    }).join('') + '</div></div></div>';

    if (!list.length) head += '<div class="empty">مفيش وحدات بالفلاتر دي</div>';
    else if (S.pView === 'grid') {
      head += '<div class="xplist">' + list.map(function (p) {
        var b = brokerOf(p.ownerId);
        var st = pvBadge(p.status);
        return '<div class="xprop ucardx" data-act="popen" data-id="' + p.id + '">' +
          '<div class="xp-body">' +
            '<div class="xp-main">' +
              '<div class="xp-title">' + A.esc(p.type) + ' - ' + p.area + ' متر مربع' + (p.purpose === 'إيجار' ? ' للإيجار' : ' للبيع') + '</div>' +
              '<div class="xp-sub">غير مسموح بالإطلاع</div>' +
              '<div class="xp-price"><b class="num">' + Math.round(p.price * 1e6).toLocaleString('en-US') + '</b> <span class="cur">ج.م</span>' +
              '<span class="xp-per num">ج.م ' + Math.round(p.priceM * 1000).toLocaleString('en-US') + ' / متر مربع</span></div>' +
              '<div class="xp-meta">' +
                '<span>' + p.area + ' متر مربع</span>' +
                '<span>' + (p.beds ? p.beds + ' غرف نوم' : 'استوديو') + '</span>' +
                '<span>' + p.baths + ' حمام</span>' +
                '<span>' + A.esc(p.finishing) + '</span>' +
                '<span>' + A.esc(p.furnished) + '</span>' +
              '</div>' +
              '<div class="xp-tags"><span class="tag tg-blue">' + A.esc(p.type) + ' - سكني</span>' +
                '<span class="tag tg-green">' + A.esc(p.purpose) + ' - ' + A.esc(p.payment) + '</span>' +
                '<span class="tag tg-purple">' + A.esc(p.category) + '</span></div>' +
              '<div class="xp-owner"><span class="av sm">' + A.esc(A.initials(b ? b.name : '—')) + '</span><span class="num"># ' + A.esc(p.unitNo) + '</span></div>' +
            '</div>' +
            '<div class="xp-img" style="background-image:url(\'' + PIMG[(p.code.charCodeAt(p.code.length - 1) || 0) % PIMG.length] + '\')"><span class="xp-badge">' + A.esc(pvName(p.status)) + '</span></div>' +
          '</div>' +
          '<div class="xp-foot"><span class="mut">آخر تحديث: ' + A.fmtDate(p.createdAt) + '</span>' +
            '<div class="xp-btns">' +
              '<select class="sel sm" data-act="pstat" data-id="' + p.id + '" title="حالة الوحدة">' + AVAIL.filter(function (a) { return a[0] !== 'all'; }).map(function (a) {
                return '<option value="' + a[0] + '"' + (p.status === a[0] ? ' selected' : '') + '>' + a[1] + '</option>';
              }).join('') + '</select>' +
              '<button class="btn sm primary" data-act="popen" data-id="' + p.id + '">عرض الوحدة</button>' +
              '<button class="btn sm" data-act="pmore" data-id="' + p.id + '" title="كل الإجراءات">⋯</button></div>' +
          '</div>' +
        '</div>';
      }).join('') + '</div>';
    } else {
      head += '<div class="card" style="padding:0;overflow:hidden"><div class="tblwrap"><table class="tbl"><thead><tr>' +
        '<th style="padding-right:12px">الوحدة</th><th>المشروع</th><th>النوع</th><th>الحالة</th><th class="n">المساحة</th><th class="n">السعر</th><th class="n">سعر المتر</th><th>الغرض</th><th>الوسيط</th><th class="n">الكود</th></tr></thead><tbody>' +
        list.map(function (p) {
          var b = brokerOf(p.ownerId);
          return '<tr data-act="popen" data-id="' + p.id + '" style="cursor:pointer">' +
            '<td class="who" style="padding-right:12px">' + A.esc(p.unitNo) + '</td><td>' + A.esc(p.project) + '</td><td>' + A.esc(p.type) + '</td>' +
            '<td>' + pvBadge(p.status) + '</td><td class="n">' + p.area + '</td><td class="n">' + p.price.toFixed(1) + ' م</td><td class="n">' + p.priceM.toFixed(2) + '</td>' +
            '<td>' + A.esc(p.purpose) + '</td><td>' + A.esc(b ? b.name : '—') + '</td><td class="n">' + A.esc(p.code) + '</td></tr>';
        }).join('') + '</tbody></table></div></div>';
    }
    return A.shell('العقارات', 'المخزون العقاري', head, 'properties');
  }

  function propLeads(p) {
    var ls = A.scope().filter(function (l) { return l.project === p.project && A.statusOf(l.status).kind === 'open'; })
      .sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); }).slice(0, 6);
    if (!ls.length) return '<div class="secttl"><div class="a">عملاء مهتمين بالمشروع</div></div><div class="card"><div class="empty sm">مفيش عملاء مفتوحين على المشروع ده</div></div>';
    return '<div class="secttl"><div class="a">عملاء مهتمين بالمشروع <span class="num muted">' + ls.length + '</span></div></div>' +
      '<div class="fulist tight">' + ls.map(function (l) {
        return '<div class="furow">' +
          '<div class="fu-l"><button class="fu-nm" data-act="open" data-id="' + l.id + '">' + A.esc(l.name) + '</button>' + window.Views.statusBadge(l.status) +
            '<div class="fu-meta"><span>' + A.esc(l.interest || '') + '</span><span class="sep">·</span><span>' + A.esc(A.userOf(l.ownerId) ? A.userOf(l.ownerId).name : '—') + '</span>' +
            (l.rating ? '<span class="sep">·</span><span class="num">' + l.rating.toFixed(1) + '</span>' : '') + '</div></div>' +
          '<div class="fu-ph"><span class="num">' + A.esc(l.phone) + '</span>' +
            '<button class="ibtn" data-act="call" data-phone="' + A.esc(l.phone) + '" title="اتصال">' + ICON.phone + '</button>' +
            '<button class="ibtn" data-act="wa" data-phone="' + A.esc(l.phone) + '" title="واتساب">' + ICON.chat + '</button></div>' +
          '<div class="fu-act"><button class="qk ok" data-act="qk" data-v="answered" data-id="' + l.id + '">رد</button>' +
            '<button class="qk no" data-act="qk" data-v="noans" data-id="' + l.id + '">مردش</button>' +
            '<button class="ibtn" data-act="more" data-id="' + l.id + '" title="كل الإجراءات">⋯</button></div></div>';
      }).join('') + '</div>';
  }

  function viewProperty(id) {
    var p = (A.DB.properties || []).filter(function (x) { return x.id === id; })[0];
    if (!p) return A.shell('وحدة', '', '<div class="empty">الوحدة غير موجودة</div>', 'properties');
    var b = brokerOf(p.ownerId);
    function row(k, v) { return '<div><div class="k">' + k + '</div><div class="v">' + v + '</div></div>'; }
    var body = '<div class="card" style="display:flex;gap:11px;align-items:center">' +
      '<div class="avatar" style="width:42px;height:42px;font-size:13px">' + A.esc(p.type.slice(0, 1)) + '</div>' +
      '<div style="flex:1"><div style="font-size:14px;font-weight:600">' + A.esc(p.type) + ' · ' + A.esc(p.project) + '</div>' +
      '<div class="muted num">' + A.esc(p.code) + ' · وحدة ' + A.esc(p.unitNo) + '</div></div>' + pvBadge(p.status) + '</div>' +
      '<div class="kpis" style="margin-top:10px">' +
      '<div class="kpi"><div class="k">السعر</div><div class="v num">' + p.price.toFixed(2) + '</div><div class="d">مليون ج.م</div></div>' +
      '<div class="kpi"><div class="k">سعر المتر</div><div class="v num">' + (p.priceM * 1000).toFixed(0) + '</div><div class="d">جنيه / م²</div></div>' +
      '<div class="kpi"><div class="k">المساحة</div><div class="v num">' + p.area + '</div><div class="d">متر مربع</div></div>' +
      '<div class="kpi"><div class="k">الغرف</div><div class="v num">' + (p.beds || '—') + '</div><div class="d">حمامات <span class="num">' + p.baths + '</span></div></div></div>' +
      '<div class="secttl"><div class="a">بيانات الوحدة</div></div>' +
      '<div class="card"><div class="grid2">' +
      row('النوع', A.esc(p.type)) + row('التصنيف', A.esc(p.category)) + row('الغرض', A.esc(p.purpose)) +
      row('التشطيب', A.esc(p.finishing)) + row('الفرش', A.esc(p.furnished)) + row('طريقة الدفع', A.esc(p.payment)) +
      row('الدور', A.esc(p.floor)) + row('المدينة', A.esc(p.city)) + row('المشروع', A.esc(p.project)) +
      row('الكود', '<span class="num">' + A.esc(p.code) + '</span>') + row('رقم الوحدة', '<span class="num">' + A.esc(p.unitNo) + '</span>') +
      row('تاريخ الإضافة', A.fmtDate(p.createdAt)) +
      '</div></div>' +
      '<div class="secttl"><div class="a">الوسيط والمنشئ</div></div>' +
      '<div class="card"><div class="grid2">' + row('الوسيط', A.esc(b ? b.name : '—')) +
      row('نسبة العمولة', b ? '<span class="num">' + b.commission + '%</span>' : '—') +
      row('المنشئ', A.esc(userNm(p.creatorId))) + '</div></div>' +
      '<div class="btnrow propact" style="margin-top:12px">' +
      '<select class="sel" data-act="pstat" data-id="' + p.id + '">' + AVAIL.filter(function (a) { return a[0] !== 'all'; }).map(function (a) {
        return '<option value="' + a[0] + '"' + (p.status === a[0] ? ' selected' : '') + '>حالة الوحدة: ' + a[1] + '</option>';
      }).join('') + '</select>' +
      '<button class="btn primary" data-act="preq" data-id="' + p.id + '">طلب معاينة</button>' +
      '<button class="btn" data-act="pshare" data-id="' + p.id + '">' + ICON.chat + ' مشاركة واتساب</button>' +
      '<button class="btn" data-act="pcopy" data-id="' + p.id + '">نسخ الكود</button>' +
      '<button class="btn" data-act="pmore" data-id="' + p.id + '">كل الإجراءات</button>' +
      '<button class="btn" data-act="go" data-go="#/properties">رجوع للعقارات</button></div>' + propLeads(p) +
      '';
    return A.shell('كارت الوحدة', p.project, body, 'properties');
  }

  /* ---------- الوسطاء ---------- */
  function viewBrokers() {
    var all = A.DB.brokers || [];
    var list = all.filter(function (b) { return S.brKind === 'all' || b.kind === S.brKind; });
    var head = '<div class="chips">' +
      [['all', 'الكل'], ['office', 'مكتب'], ['freelance', 'فريلانسر']].map(function (c) {
        var n = all.filter(function (b) { return c[0] === 'all' || b.kind === c[0]; }).length;
        return '<button class="chip ' + (S.brKind === c[0] ? 'on' : '') + '" data-act="brkind" data-v="' + c[0] + '">' + c[1] + ' <b class="num">' + n + '</b></button>';
      }).join('') + '</div>' +
      '<div class="secttl"><div class="a"><span class="num">' + list.length + '</span> وسيط</div></div>' +
      '<div class="card" style="padding:0;overflow:hidden"><div class="tblwrap"><table class="tbl"><thead><tr>' +
      '<th style="padding-right:12px">الاسم</th><th>النوع</th><th class="n">العمولة</th><th>المالك</th><th class="n">صفقات</th><th class="n">آخر تحديث</th><th class="ta-e">تواصل</th></tr></thead><tbody>' +
      list.map(function (b) {
        return '<tr><td class="who" style="padding-right:12px">' + A.esc(b.name) + '<div class="mut num">' + A.esc(b.phone) + '</div></td>' +
          '<td>' + (b.kind === 'office' ? 'مكتب' : 'فريلانسر') + '</td><td class="n">' + b.commission + '%</td>' +
          '<td>' + A.esc(userNm(b.ownerId)) + '</td><td class="n">' + b.deals + '</td><td class="n">' + A.fmtDate(b.createdAt) + '</td>' +
          '<td class="ta-e"><button class="ibtn" data-act="call" data-phone="' + A.esc(b.phone) + '" title="اتصال">' + ICON.phone + '</button>' +
          '<button class="ibtn" data-act="wa" data-phone="' + A.esc(b.phone) + '" title="واتساب">' + ICON.chat + '</button></td></tr>';
      }).join('') + '</tbody></table></div></div>';
    return A.shell('الوسطاء', 'شبكة الوسطاء', head, 'brokers');
  }

  /* ---------- المستندات ---------- */
  function viewDocuments() {
    var all = A.DB.documents || [];
    var subs = all.slice();
    var appr = all.filter(function (d) { return d.status !== 'submitted'; });
    var list = (S.docTab === 'sub' ? subs : appr).filter(function (d) { return S.docStatus === 'all' || d.status === S.docStatus; });
    var DN = { submitted: 'مقدّم', approved: 'موافق عليه', pending: 'قيد المراجعة', rejected: 'مرفوض' };
    var DC = { submitted: 'b-new', approved: 'b-won', pending: 'b-quote', rejected: 'b-lost' };
    var head = '<div class="wtabs">' +
      '<button class="' + (S.docTab === 'sub' ? 'on' : '') + '" data-act="doctab" data-v="sub">تقديمات المستندات <span class="num">' + subs.length + '</span></button>' +
      '<button class="' + (S.docTab === 'appr' ? 'on' : '') + '" data-act="doctab" data-v="appr">موافقات المستندات <span class="num">' + appr.length + '</span></button></div>' +
      '<div class="chips">' + [['all', 'الكل'], ['submitted', 'مقدّم'], ['pending', 'قيد المراجعة'], ['approved', 'موافق عليه'], ['rejected', 'مرفوض']].map(function (c) {
        return '<button class="chip ' + (S.docStatus === c[0] ? 'on' : '') + '" data-act="docst" data-v="' + c[0] + '">' + c[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="secttl"><div class="a"><span class="num">' + list.length + '</span> مستند</div></div>' +
      '<div class="scrollhint">اسحب الجدول أفقيًا لعرض باقي الأعمدة</div>' +
      '<div class="card" style="padding:0;overflow:hidden"><div class="tblwrap"><table class="tbl"><thead><tr>' +
      '<th style="padding-right:12px">المستند</th><th>الليد</th><th>الحالة</th><th class="n">التقديم</th><th class="n">المراجعة</th><th>ملاحظة</th><th class="ta-e">إجراء</th></tr></thead><tbody>' +
      (list.length ? list.map(function (d) {
        var open = d.status === 'submitted' || d.status === 'pending';
        return '<tr><td class="who" style="padding-right:12px">' + A.esc(d.name) + '</td>' +
          '<td><span data-act="open" data-id="' + d.leadId + '" style="cursor:pointer">' + A.esc(d.leadName) + '</span></td>' +
          '<td><span class="badge ' + DC[d.status] + '">' + DN[d.status] + '</span></td>' +
          '<td class="n">' + A.fmtDate(d.submittedAt) + '</td>' +
          '<td class="n">' + (d.reviewedAt ? A.fmtDate(d.reviewedAt) : '—') + '</td><td class="mut">' + A.esc(d.note || '—') + '</td>' +
          '<td class="ta-e">' + (open
            ? '<button class="qk ok" data-act="docact" data-v="approved" data-id="' + d.id + '">موافقة</button>' +
              '<button class="qk no" data-act="docact" data-v="rejected" data-id="' + d.id + '">رفض</button>'
            : '<button class="ibtn" data-act="docact" data-v="pending" data-id="' + d.id + '" title="رجّعها للمراجعة">↺</button>') +
          '</td></tr>';
      }).join('') : '<tr><td colspan="7" class="empty">مفيش مستندات هنا</td></tr>') + '</tbody></table></div></div>';
    return A.shell('المستندات', 'التقديمات والموافقات', head, 'documents');
  }

  /* ---------- تسجيلات الدخول ---------- */
  function viewCheckins() {
    var all = A.DB.checkins || [];
    var today = new Date().toDateString();
    var list = all.filter(function (c) {
      var t = new Date(c.inAt);
      if (S.ciRange === 'today') return t.toDateString() === today || Math.abs(t - Date.now()) < 864e5;
      return true;
    });
    list.sort(function (a, b) { return new Date(b.inAt) - new Date(a.inAt); });
    function dur(c) {
      if (!c.outAt) return 'مفتوح';
      var m = Math.round((new Date(c.outAt) - new Date(c.inAt)) / 60000);
      return Math.floor(m / 60) + ' س ' + ni(m % 60) + ' د';
    }
    var present = list.filter(function (c) { return !c.outAt; }).length;
    var head = '<div class="kpis k6">' +
      '<div class="kpi"><div class="k">مسجلين اليوم</div><div class="v num">' + list.length + '</div></div>' +
      '<div class="kpi"><div class="k">داخلين دلوقتي</div><div class="v num">' + present + '</div></div>' +
      '<div class="kpi"><div class="k">متوسط الساعات</div><div class="v num">' + (function () {
        var ds = list.filter(function (c) { return c.outAt; }).map(function (c) { return (new Date(c.outAt) - new Date(c.inAt)) / 36e5; });
        return ds.length ? (ds.reduce(function (a, b) { return a + b; }, 0) / ds.length).toFixed(1) : '0';
      })() + '</div></div>' +
      '<div class="kpi"><div class="k">زيارات ميدانية</div><div class="v num">' + list.filter(function (c) { return c.note; }).length + '</div></div></div>' +
      '<div class="wbar" style="margin-top:10px"><div class="chips">' + [['today', 'اليوم'], ['all', 'كل السجلات']].map(function (c) {
        return '<button class="chip ' + (S.ciRange === c[0] ? 'on' : '') + '" data-act="cirange" data-v="' + c[0] + '">' + c[1] + '</button>';
      }).join('') + '</div>' +
      (function () {
        var mine = list.filter(function (c) { return c.userId === A.ME.id; })[0];
        return mine && !mine.outAt
          ? '<button class="btn sm primary" data-act="ciout">تسجيل انصرافي</button>'
          : '<button class="btn sm primary" data-act="ciin">تسجيل حضوري</button>';
      })() + '</div>' +
      '<div class="card" style="padding:0;overflow:hidden;margin-top:8px"><div class="tblwrap"><table class="tbl keephead"><thead><tr>' +
      '<th style="padding-right:12px">الموظف</th><th class="n">الدخول</th><th class="n">الانصراف</th><th class="n">المدة</th><th>ملاحظة</th></tr></thead><tbody>' +
      list.map(function (c) {
        return '<tr><td class="who" style="padding-right:12px">' + A.esc(userNm(c.userId)) + '</td>' +
          '<td class="n">' + A.fmtDate(c.inAt) + ' · ' + A.fmtTime(c.inAt) + '</td>' +
          '<td class="n">' + (c.outAt ? A.fmtTime(c.outAt) : '<span class="late">لم يسجل</span>') + '</td>' +
          '<td class="n">' + dur(c) + '</td><td class="mut">' + A.esc(c.note || '—') + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
    return A.shell('تسجيلات الدخول', 'الحضور والانصراف', head, 'checkins');
  }


  /* ---------- الحالات ---------- */
  function viewStatuses() {
    var sts = A.DB.statuses;
    var head = '<div class="secttl"><div class="a"><span class="num">' + sts.length + '</span> حالة</div>' +
      '<div class="b muted">المدير بس يقدر يعدل</div></div>' +
      '<div class="card" style="padding:0;overflow:hidden"><div class="tblwrap"><table class="tbl keephead"><thead><tr>' +
      '<th style="padding-right:12px">الحالة</th><th>النوع</th><th class="n">ليدز</th><th class="n">إجراء</th></tr></thead><tbody>' +
      sts.map(function (s, i) {
        var n = A.DB.leads.filter(function (l) { return l.status === s.id; }).length;
        var KN = { open: 'مفتوح', won: 'مقفول', lost: 'مرفوض' };
        return '<tr><td class="who" style="padding-right:12px">' + A.esc(s.name) + '</td>' +
          '<td><span class="badge ' + (s.kind === 'won' ? 'b-won' : s.kind === 'lost' ? 'b-lost' : 'b-follow') + '">' + KN[s.kind] + '</span></td>' +
          '<td class="n"><button class="lnk num" data-act="wstage" data-v="' + s.id + '" title="اعرض ليدز الحالة دي">' + n + '</button></td>' +
          '<td class="n">' + (A.ME.role === 'manager' ? '<button class="btn sm" data-act="st-edit" data-id="' + s.id + '">تعديل</button>' : '—') + '</td></tr>';
      }).join('') + '</tbody></table></div></div>' +
      (A.ME.role === 'manager' ? '<div class="btnrow" style="margin-top:11px"><button class="btn primary" data-act="st-new">+ حالة جديدة</button></div>' : '');
    return A.shell('الحالات', 'قائمة حالات الليد', head, 'statuses');
  }


  /* ---------- البروفايل ---------- */
  function viewProfile2() {
    var s = A.ME.role === 'manager'
      ? { leads: A.scope().length, deals: A.scopedDeals().length, value: A.scopedDeals().reduce(function (t, d) { return t + (d.value || 0); }, 0), points: A.scope().reduce(function (t, l) { return t + Math.round((l.rating || 0) * 10); }, 0) }
      : window.Views.statsFor(A.ME.id);
    var prefs = A.DB.prefs || (A.DB.prefs = { followNotif: true, taskNotif: true, dealNotif: true, sound: false });
    function tog(k, label) {
      return '<div class="dl"><span class="k" style="font-size:12px">' + label + '</span>' +
        '<span class="sw ' + (prefs[k] ? 'on' : '') + '" data-act="pref" data-k="' + k + '"><i></i></span></div>';
    }
    var body = '<div class="card" style="display:flex;gap:11px;align-items:center">' +
      '<div class="avatar" style="width:46px;height:46px;font-size:14px">' + A.esc(A.initials(A.ME.name)) + '</div>' +
      '<div style="flex:1"><div style="font-size:14px;font-weight:600">' + A.esc(A.ME.name) + '</div>' +
      '<div class="muted">' + A.roleName(A.ME.role) + (A.ME.team ? ' · ' + (A.ME.team === 'A' ? 'فريق ١' : 'فريق ٢') : ' · كل الفرق') + '</div>' +
      '<div class="muted num">' + A.esc(A.ME.phone || '') + '</div></div></div>' +
      '<div class="kpis" style="margin-top:10px">' +
      '<div class="kpi"><div class="k">ليدزي</div><div class="v num">' + s.leads + '</div></div>' +
      '<div class="kpi"><div class="k">صفقاتي</div><div class="v num">' + s.deals + '</div></div>' +
      '<div class="kpi"><div class="k">قيمتي</div><div class="v num">' + A.money(s.value) + '</div><div class="d">مليون ج.م</div></div>' +
      '<div class="kpi"><div class="k">نقاطي</div><div class="v num">' + s.points + '</div></div></div>' +

      '<div class="secttl"><div class="a">بياناتي</div></div>' +
      '<div class="card"><div class="grid2">' +
      '<div class="field"><label>الاسم</label><input id="pf-name" value="' + A.esc(A.ME.name) + '"></div>' +
      '<div class="field"><label>الرقم</label><input id="pf-phone" value="' + A.esc(A.ME.phone || '') + '"></div>' +
      '<div class="field"><label>الإيميل</label><input id="pf-email" value="' + A.esc(A.ME.email || '') + '"></div>' +
      '<div class="field"><label>الدور</label><input value="' + A.roleName(A.ME.role) + '" disabled></div>' +
      '</div><button class="btn sm primary" data-act="pf-save">حفظ البيانات</button></div>' +

      '<div class="secttl"><div class="a">تفضيلاتي</div></div>' +
      '<div class="card">' + tog('followNotif', 'تنبيه المتابعات المستحقة') + tog('taskNotif', 'تنبيه المهام') +
      tog('dealNotif', 'تنبيه إغلاق الصفقات') + tog('sound', 'صوت التنبيه') + '</div>' +

      '<div class="secttl"><div class="a">الأمان</div></div>' +
      '<div class="card"><div class="btnrow"><button class="btn sm" data-act="pw-open">تحديث كلمة المرور</button>' +
      '<button class="btn sm" data-act="logout">خروج</button></div>' +
      '<div class="muted" style="margin-top:8px">النسخة دي بدون باسورد — بتختار مين إنت من الفريق. تحديث كلمة المرور شكلي للتجربة.</div></div>' +

      '<div class="secttl"><div class="a">روابط</div></div>' +
      '<div class="card" style="padding:0">' +
      [['#/reports', 'التقارير'], ['#/notifications', 'الإشعارات'], ['#/settings', 'الإعدادات'], ['#/statuses', 'الحالات'], ['#/import', 'استيراد ليدز']].map(function (x) {
        return '<button class="dl" style="width:100%;background:none;border:0;cursor:pointer;padding:11px 13px;text-align:right" data-act="go" data-go="' + x[0] + '">' +
          '<span class="k" style="color:var(--ink);font-size:12px">' + x[1] + '</span><span class="v muted">›</span></button>';
      }).join('') + '</div>';
    return A.shell('حسابي', A.ME.name, body, 'profile');
  }

  window.Views.profile = viewProfile2;
var TTN = { call: 'مكالمة', whatsapp: 'واتساب', visit: 'معاينة', meeting: 'اجتماع', note: 'ملاحظة', doc: 'مستند' };

  /* ---------- المهام ---------- */
  function viewTasks() {
    var all = (A.DB.tasks || []).filter(function (t) { return A.scope().some(function (l) { return l.id === t.leadId; }) || A.ME.role === 'manager'; });
    var now = new Date(); var todayEnd = new Date(now); todayEnd.setHours(23, 59, 59, 999);
    var tomorrowEnd = new Date(todayEnd); tomorrowEnd.setDate(tomorrowEnd.getDate() + 1);
    function bucket(t) {
      var d = new Date(t.due).getTime();
      if (t.done) return 'done';
      if (d < now.getTime()) return 'late';
      if (d <= todayEnd.getTime()) return 'today';
      if (d <= tomorrowEnd.getTime()) return 'tomorrow';
      return 'later';
    }
    var counts = {}; ['all', 'late', 'today', 'tomorrow', 'done'].forEach(function (k) {
      counts[k] = all.filter(function (t) { return k === 'all' || bucket(t) === k; }).length;
    });
    var list = all.filter(function (t) {
      if (S.taskFilter !== 'all' && bucket(t) !== S.taskFilter) return false;
      if (S.taskType !== 'all' && t.type !== S.taskType) return false;
      if (S.taskWho !== 'all' && t.assigneeId !== S.taskWho) return false;
      return true;
    }).sort(function (a, b) { return new Date(a.due) - new Date(b.due); });

    var head = '<div class="filtercard"><div class="fc-top"><div class="fc-right">' +
      '<button class="fcchip" data-act="taskf" data-v="all">كل المهام</button>' +
      '</div><div class="fc-left"><button class="btn sm" data-act="tasksel" data-k="who" data-v="' + A.ME.id + '">مهامي</button>' +
      '<button class="btn sm" data-act="tasksel" data-k="who" data-v="all">كل الفريق</button></div></div>' +
      '<div class="fc-chips"><div class="chips">' +
      [['all', 'الكل'], ['late', 'متأخرات'], ['today', 'اليوم'], ['tomorrow', 'الغد'], ['done', 'خلصت']].map(function (c) {
        return '<button class="chip ' + (S.taskFilter === c[0] ? 'on' : '') + '" data-act="taskf" data-v="' + c[0] + '">' + c[1] + ' <b class="num">' + counts[c[0]] + '</b></button>';
      }).join('') + '</div></div>' +
      '<div class="fc-tools">' +
      '<select class="sel" data-act="tasksel" data-k="type"><option value="all">كل الأنواع</option>' +
      Object.keys(TTN).map(function (k) { return '<option value="' + k + '"' + (S.taskType === k ? ' selected' : '') + '>' + TTN[k] + '</option>'; }).join('') + '</select>' +
      '<select class="sel" data-act="tasksel" data-k="who"><option value="all">كل المُسندين</option>' +
      A.DB.users.map(function (u) { return '<option value="' + u.id + '"' + (S.taskWho === u.id ? ' selected' : '') + '>' + A.esc(u.name) + '</option>'; }).join('') + '</select>' +
      '<button class="btn sm primary" data-act="task-new">+ مهمة جديدة</button>' +
      '<span class="fcpages">إظهار <span class="num">1</span> إلى <span class="num">' + list.length + '</span> من <span class="num">' + list.length + '</span> سجل</span></div></div>';

    head += '<div class="xlist">' + (list.length ? list.map(function (t) {
      var b = bucket(t);
      var u = A.userOf(t.assigneeId);
      return '<div class="lrow xrow trow" data-act="open" data-id="' + t.leadId + '">' +
        '<div class="xname"><span class="nm2">' + A.esc(t.leadName) + '</span>' +
        '<span class="score ' + (b === 'late' ? 'hot' : 'cold') + '">' + (TTN[t.type] || t.type) + '</span></div>' +
        '<div class="xphone"><span class="flag">مصر</span><span class="num">' + A.esc((A.leadOf(t.leadId) || {}).phone || '') + '</span>' +
        '<button class="ibtn" data-act="call" data-phone="' + A.esc((A.leadOf(t.leadId) || {}).phone || '') + '">' + ICON.phone + '</button>' +
        '<button class="ibtn" data-act="wa" data-phone="' + A.esc((A.leadOf(t.leadId) || {}).phone || '') + '">' + ICON.chat + '</button></div>' +
        '<div class="xnote"><b class="num">' + A.fmtDate(t.due) + ' · ' + A.fmtTime(t.due) + '</b> — ' + A.esc(t.title) +
        '<div class="xsub"><span>' + A.esc(u.name) + '</span><span>' + A.esc(t.source) + '</span><span class="num"># ' + A.esc(t.id.replace('tk', '')) + '</span></div></div>' +
        '<div class="xacts">' +
        (t.done ? '<span class="badge b-won">خلصت</span>' : '<button class="btn primary xfu" data-act="task-done" data-id="' + t.id + '">تم</button>') +
        (t.done ? '' : '<button class="qk ok" data-act="qk" data-v="answered" data-id="' + t.leadId + '" title="رد">رد</button>' +
          '<button class="qk no" data-act="qk" data-v="noans" data-id="' + t.leadId + '" title="مردش">مردش</button>') +
        '<button class="xico y" data-act="call" data-phone="' + A.esc((A.leadOf(t.leadId) || {}).phone || '') + '">' + ICON.phone + '</button>' +
        '<button class="xico p" data-act="wa" data-phone="' + A.esc((A.leadOf(t.leadId) || {}).phone || '') + '">' + ICON.chat + '</button>' +
        '<button class="xico g" data-act="open" data-id="' + t.leadId + '">' + ICON.cal + '</button>' +
        '</div></div>';
    }).join('') : '<div class="empty">مفيش مهام بالفلاتر دي</div>') + '</div>';
    return A.shell('المهام', 'متابعة الشغل اليومي', head, 'tasks');
  }

  /* ---------- التقويم ---------- */
  function viewCalendar() {
    var sc = S.calScope || (A.ME.role === 'manager' ? 'team' : 'mine');
    var tp = S.calType || 'all';
    var allEv = (A.DB.events || []).filter(function (e) { return sc === 'team' || e.ownerId === A.ME.id; });
    var all = allEv.filter(function (e) { return tp === 'all' || e.type === tp; }).sort(function (a, b) { return new Date(a.startAt) - new Date(b.startAt); });
    var base = S.calDate ? new Date(S.calDate) : new Date();
    var iso = base.getFullYear() + '-' + ni(base.getMonth() + 1) + '-' + ni(base.getDate());
    var types = [['all', 'الكل']].concat(Object.keys(TTN).map(function (k) { return [k, TTN[k]]; }));

    var head = '<div class="wbar calbar"><div class="seg">' +
      [['day', 'يوم'], ['week', 'أسبوع'], ['list', 'قائمة']].map(function (c) {
        return '<button class="' + (S.calView === c[0] ? 'on' : '') + '" data-act="calview" data-v="' + c[0] + '">' + c[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="seg"><button class="' + (sc === 'mine' ? 'on' : '') + '" data-act="calscope" data-v="mine">أنا</button>' +
        '<button class="' + (sc === 'team' ? 'on' : '') + '" data-act="calscope" data-v="team">فريقي</button></div>' +
      '<div class="calnav"><button class="btn sm" data-act="calnav" data-v="-1">‹</button>' +
      '<button class="btn sm" data-act="caltoday">اليوم</button>' +
      '<input class="sel num" type="date" value="' + iso + '" data-act="caldate">' +
      '<button class="btn sm" data-act="calnav" data-v="1">›</button></div>' +
      '<button class="btn sm primary" data-act="ev-new">+ حدث جديد</button></div>' +
      '<div class="chips calmix">' + types.map(function (c) {
        return '<button class="chip ' + (tp === c[0] ? 'on' : '') + '" data-act="caltype" data-v="' + c[0] + '">' + c[1] + '</button>';
      }).join('') + '</div>';

    function evRow(e) {
      var l = e.leadId ? A.leadOf(e.leadId) : null;
      return '<div class="evrow" data-act="evopen" data-id="' + e.id + '">' +
        '<div class="tm num">' + A.fmtTime(e.startAt) + '</div>' +
        '<div class="bd"><div class="t">' + A.esc(e.title) + '</div>' +
        '<div class="m">' + A.esc(e.leadName || '—') + ' · ' + A.esc(e.place || '') + ' · ' + (TTN[e.type] || e.type) + '</div></div>' +
        '<div class="ow">' + A.esc(userNm(e.ownerId)) + '</div>' +
        '<div class="evq">' + (l ? '<button class="qk ok" data-act="qk" data-v="answered" data-id="' + l.id + '">رد</button>' +
          '<button class="qk no" data-act="qk" data-v="noans" data-id="' + l.id + '">مردش</button>' +
          '<button class="ibtn" data-act="call" data-phone="' + A.esc(l.phone) + '" title="اتصال">' + ICON.phone + '</button>' +
          '<button class="ibtn" data-act="wa" data-phone="' + A.esc(l.phone) + '" title="واتساب">' + ICON.chat + '</button>' : '') + '</div></div>';
    }
    function sameDay(a, b) { return new Date(a).toDateString() === new Date(b).toDateString(); }
    function byDay(arr) {
      var out = '', last = '';
      arr.forEach(function (e) {
        var d = new Date(e.startAt), key = d.toDateString();
        if (key !== last) { out += '<div class="evday">' + A.dayName(d) + ' <span class="num">' + d.getDate() + '/' + (d.getMonth() + 1) + '</span></div>'; last = key; }
        out += evRow(e);
      });
      return out;
    }

    if (S.calView === 'list') {
      head += '<div class="card" style="padding:6px 12px">' + (all.length ? byDay(all) : '<div class="empty">مفيش أحداث</div>') + '</div>';
    } else if (S.calView === 'day') {
      var dayList = all.filter(function (e) { return sameDay(e.startAt, base); });
      head += '<div class="secttl"><div class="a">' + A.dayName(base) + ' · <span class="num">' + dayList.length + '</span> حدث</div></div>' +
        '<div class="card" style="padding:6px 12px">' + (dayList.length ? dayList.map(evRow).join('') : '<div class="empty">مفيش أحداث في اليوم ده</div>') + '</div>';
    } else {
      var start = new Date(base); start.setDate(start.getDate() - start.getDay());
      var days = []; for (var i = 0; i < 7; i++) { var d2 = new Date(start); d2.setDate(start.getDate() + i); days.push(d2); }
      head += '<div class="wk">' + days.map(function (d3) {
        var dl = all.filter(function (e) { return sameDay(e.startAt, d3); });
        return '<div class="wd ' + (sameDay(d3, new Date()) ? 'on' : '') + '"><div class="dh">' + A.dayName(d3) + '<span class="num">' + d3.getDate() + '</span></div>' +
          dl.map(function (e) { return '<button class="wev num" data-act="evopen" data-id="' + e.id + '">' + A.fmtTime(e.startAt) + ' ' + A.esc(e.title) + '</button>'; }).join('') + '</div>';
      }).join('') + '</div>';
      var wkStart = days[0].getTime(), wkEnd = days[6].getTime() + 86400000;
      var wkList = all.filter(function (e) { var t2 = new Date(e.startAt).getTime(); return t2 >= wkStart && t2 < wkEnd; });
      head += '<div class="secttl" style="margin-top:12px"><div class="a">أحداث الأسبوع · <span class="num">' + wkList.length + '</span></div></div>' +
        '<div class="card" style="padding:6px 12px">' + (wkList.length ? wkList.map(evRow).join('') : '<div class="empty">مفيش أحداث في الأسبوع ده</div>') + '</div>';
    }
    return A.shell('التقويم', 'المواعيد والأحداث', head, 'calendar');
  }

  /* ---------- دردشة الفريق ---------- */
  function viewChat() {
    var tab = S.chatTab || 'team';
    var tabs = '<div class="wtabs"><button class="' + (tab === 'team' ? 'on' : '') + '" data-act="chattab" data-v="team">دردشة الفريق</button>' +
      '<button class="' + (tab === 'clients' ? 'on' : '') + '" data-act="chattab" data-v="clients">عملاء للتواصل <span class="num">' +
      A.scope().filter(function (l) { return A.statusOf(l.status).kind === 'open'; }).length + '</span></button></div>';
    if (tab === 'clients') {
      var ls = A.scope().filter(function (l) { return A.statusOf(l.status).kind === 'open'; })
        .sort(function (a, b) { return (a.nextAt ? new Date(a.nextAt) : Infinity) - (b.nextAt ? new Date(b.nextAt) : Infinity); }).slice(0, 40);
      var body = '<div class="chips" style="margin:0 0 8px"><span class="mut" style="font-size:11.5px">اضغط واتساب يفتح المحادثة، ورد/مردش بيسجلوا المكالمة والمتابعة</span></div>' +
        '<div class="fulist">' + ls.map(function (l) {
          return '<div class="furow">' +
            '<div class="fu-l"><button class="fu-nm" data-act="open" data-id="' + l.id + '">' + A.esc(l.name) + '</button>' + window.Views.statusBadge(l.status) +
              '<div class="fu-meta"><span>' + A.esc(l.project) + '</span><span class="sep">·</span><span>' + A.esc(l.interest || '') + '</span>' +
              (l.nextAt ? '<span class="sep">·</span><span>' + A.relDay(l.nextAt) + '</span>' : '') + '</div></div>' +
            '<div class="fu-ph"><span class="num">' + A.esc(l.phone) + '</span>' +
              '<button class="ibtn" data-act="call" data-phone="' + A.esc(l.phone) + '" title="اتصال">' + ICON.phone + '</button>' +
              '<button class="ibtn" data-act="wa" data-phone="' + A.esc(l.phone) + '" title="واتساب">' + ICON.chat + '</button></div>' +
            '<div class="fu-act"><button class="qk ok" data-act="qk" data-v="answered" data-id="' + l.id + '">رد</button>' +
              '<button class="qk no" data-act="qk" data-v="noans" data-id="' + l.id + '">مردش</button>' +
              '<button class="ibtn" data-act="more" data-id="' + l.id + '" title="كل الإجراءات">⋯</button></div></div>';
        }).join('') + '</div>';
      return A.shell('الدردشة', 'تواصل داخلي ومحادثات العملاء', tabs + body, 'chat');
    }
    var msgs = (A.DB.chat || []).slice().sort(function (a, b) { return new Date(a.at) - new Date(b.at); });
    var head = tabs + '<div class="chatbox">' + msgs.map(function (m) {
      var u = A.userOf(m.userId);
      var mine = m.userId === A.ME.id;
      return '<div class="msg ' + (mine ? 'me' : '') + '">' +
        '<div class="avatar">' + A.esc(A.initials(u ? u.name : '؟')) + '</div>' +
        '<div class="bub"><div class="hd"><b>' + A.esc(u ? u.name : '—') + '</b><span class="num">' + A.fmtTime(m.at) + ' · ' + A.fmtDate(m.at) + '</span></div>' +
        '<div class="tx">' + A.esc(m.text) + '</div></div></div>';
    }).join('') + '</div>' +
      '<div class="chatin"><input id="chat-in" placeholder="اكتب رسالة للفريق…"><button class="btn primary" data-act="chat-send">إرسال</button></div>';
    return A.shell('دردشة الفريق', 'تواصل داخلي', head, 'chat');
  }

  /* ---------- الفريق والصلاحيات ---------- */
  function viewTeam() {
    var users = A.DB.users;
    var perms = [
      ['رؤية كل الليدز', 1, 0, 0], ['رؤية ليدز الفريق', 1, 1, 0], ['ليدزه فقط', 1, 1, 1],
      ['إضافة وتعديل ليد', 1, 1, 1], ['حذف ليد', 1, 0, 0], ['تعيين ليد لموظف', 1, 1, 0],
      ['تغيير الحالة', 1, 1, 1], ['إغلاق صفقة', 1, 1, 1], ['استيراد إكسل', 1, 1, 0],
      ['إدارة المستخدمين', 1, 0, 0], ['إدارة الحالات والإعدادات', 1, 0, 0], ['رؤية التقارير', 1, 1, 0]
    ];
    var head = '<div class="kpis k6">' +
      '<div class="kpi"><div class="k">المستخدمين</div><div class="v num">' + users.length + '</div></div>' +
      '<div class="kpi"><div class="k">مديرين</div><div class="v num">' + users.filter(function (u) { return u.role === 'manager'; }).length + '</div></div>' +
      '<div class="kpi"><div class="k">تيم ليدر</div><div class="v num">' + users.filter(function (u) { return u.role === 'leader'; }).length + '</div></div>' +
      '<div class="kpi"><div class="k">سيلز</div><div class="v num">' + users.filter(function (u) { return u.role === 'sales'; }).length + '</div></div>' +
      '<div class="kpi"><div class="k">الفرق</div><div class="v num">2</div></div>' +
      '<div class="kpi"><div class="k">إجمالي الهدف</div><div class="v num">' + (users.reduce(function (s, u) { return s + (u.target || 0); }, 0) / 1e6).toFixed(1) + '</div><div class="d">مليون ج.م</div></div></div>' +
      '<div class="secttl"><div class="a">المستخدمون</div></div>' +
      '<div class="card" style="padding:0;overflow:hidden"><div class="tblwrap"><table class="tbl keephead"><thead><tr>' +
      '<th style="padding-right:12px">الموظف</th><th>الدور</th><th class="n">الهدف</th><th class="n">ليدز</th><th class="n">صفقات</th><th class="n">نقاط</th><th class="ta-e">إجراء</th></tr></thead><tbody>' +
      users.map(function (u) {
        var st = window.Views.statsFor(u.id);
        return '<tr><td class="who" style="padding-right:12px">' + A.esc(u.name) + '<div class="mut num">' + A.esc(u.phone || '') + '</div></td>' +
          '<td>' + A.roleName(u.role) + (u.team ? ' · ' + (u.team === 'A' ? 'فريق ١' : 'فريق ٢') : '') + '</td>' +
          '<td class="n">' + (u.target ? (u.target / 1e6).toFixed(1) + ' م' : '—') + '</td>' +
          '<td class="n">' + st.leads + '</td><td class="n">' + st.deals + '</td><td class="n">' + st.points + '</td>' +
          '<td class="ta-e"><button class="btn sm" data-act="team-open" data-v="' + u.id + '">ليدزه</button>' +
          (u.phone ? '<button class="ibtn" data-act="call" data-phone="' + A.esc(u.phone) + '" title="اتصال">' + ICON.phone + '</button>' +
            '<button class="ibtn" data-act="wa" data-phone="' + A.esc(u.phone) + '" title="واتساب">' + ICON.chat + '</button>' : '') +
          '</td></tr>';
      }).join('') + '</tbody></table></div></div>' +
      '<div class="secttl"><div class="a">مصفوفة الصلاحيات</div></div>' +
      '<div class="card" style="padding:0;overflow:hidden"><div class="tblwrap"><table class="tbl keephead"><thead><tr>' +
      '<th style="padding-right:12px">الصلاحية</th><th class="n">مدير</th><th class="n">تيم ليدر</th><th class="n">سيلز</th></tr></thead><tbody>' +
      perms.map(function (p) {
        function m(v) { return v ? '<span class="tick">✓</span>' : '<span class="nope">—</span>'; }
        return '<tr><td class="who" style="padding-right:12px">' + p[0] + '</td><td class="n">' + m(p[1]) + '</td><td class="n">' + m(p[2]) + '</td><td class="n">' + m(p[3]) + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
    return A.shell('الفريق والصلاحيات', 'المستخدمين والأدوار', head, 'team');
  }


  /* ---------- المزيد (قائمة الشاشات للموبايل) ---------- */
  function viewMore() {
    var items = [
      ['#/followups', 'المتابعات', 'cal'], ['#/deals', 'الصفقات', 'case'], ['#/properties', 'العقارات', 'home'],
      ['#/brokers', 'الوسطاء', 'users'], ['#/documents', 'المستندات', 'doc'], ['#/checkins', 'الحضور', 'cal'],
      ['#/tasks', 'المهام', 'list'], ['#/calendar', 'التقويم', 'cal'], ['#/chat', 'دردشة الفريق', 'chat'],
      ['#/team', 'الفريق والصلاحيات', 'users'], ['#/statuses', 'الحالات', 'gear'], ['#/reports', 'التقارير', 'chart'],
      ['#/notifications', 'الإشعارات', 'bell'], ['#/import', 'إضافة / استيراد', 'doc'], ['#/settings', 'الإعدادات', 'gear'],
      ['#/profile', 'حسابي', 'user']
    ];
    var cnt = {};
    cnt['#/followups'] = A.scope().filter(function (l) { return l.nextAt && A.statusOf(l.status).kind === 'open'; }).length;
    cnt['#/deals'] = A.scopedDeals().length;
    cnt['#/properties'] = (A.DB.properties || []).length;
    cnt['#/brokers'] = (A.DB.brokers || []).length;
    cnt['#/documents'] = (A.DB.documents || []).length;
    cnt['#/checkins'] = (A.DB.checkins || []).length;
    cnt['#/tasks'] = (A.DB.tasks || []).length;
    cnt['#/calendar'] = (A.DB.events || []).length;
    cnt['#/chat'] = (A.DB.chat || []).length;
    cnt['#/team'] = A.DB.users.length;
    cnt['#/statuses'] = A.DB.statuses.length;
    cnt['#/notifications'] = A.myNotifs().filter(function (n) { return !n.read; }).length;
    var body = '<div class="card" style="padding:0;overflow:hidden">' + items.map(function (it) {
      return '<button class="dl" style="width:100%;background:none;border:0;cursor:pointer;padding:13px;text-align:right;border-bottom:1px solid var(--line2)" data-act="go" data-go="' + it[0] + '">' +
        '<span class="k" style="display:flex;align-items:center;gap:8px;color:var(--ink);font-size:12.5px">' + ICON[it[2]] + it[1] + '</span>' +
        '<span class="v muted">' + (cnt[it[0]] ? '<b class="num">' + cnt[it[0]] + '</b>' : '') + '<i class="chev"></i></span></button>';
    }).join('') + '</div>';
    return A.shell('المزيد', 'كل الشاشات', body, 'more');
  }

  window.Views.more = viewMore;
  window.Extra = E; A.Extra = E;
  window.Views = window.Views || {};
  window.Views.properties = viewProperties;
  window.Views.property = viewProperty;
  window.Views.brokers = viewBrokers;
  window.Views.documents = viewDocuments;
  window.Views.checkins = viewCheckins;
  window.Views.tasks = viewTasks;
  window.Views.calendar = viewCalendar;
  window.Views.chat = viewChat;
  window.Views.team = viewTeam;
  window.Views.statuses = viewStatuses;
  E.TTN = TTN;
  E.state = S;
})();
