/* سكينة — views */
(function () {
  'use strict';
  var App = window.App;
  var V = App.views = {};
  var esc = App.esc;

  function q(sel, root) { return (root || document).querySelector(sel); }
  function on(el, ev, fn) { if (el) el.addEventListener(ev, fn); }
  function go(hash) { location.hash = hash; }

  /* ================= home ================= */
  V.home = function () {
    var st = App.state;
    var pct = App.percent();
    var cur = App.currentDay();
    var d = App.day(cur);
    var last = App.lastAssessment();
    var bk = App.book('panic-habib');
    var saved = bk.page || 0;

    var html = '';
    html += App.card(
      '<div class="row">' +
        '<img class="avatar" src="assets/img/portrait.jpg" alt="">' +
        '<div class="col">' +
          '<div class="name">أ/ حسين أيمن محمد</div>' +
          '<div class="muted small">أخصائي نفسي إكلينيكي</div>' +
          '<div class="teal small b">تطبيق علاج نوبة الهلع</div>' +
        '</div>' +
      '</div>');

    html += App.card(
      '<div class="row between"><div class="h2">تقدمك في البرنامج</div><div class="pct">' + pct + '٪</div></div>' +
      App.progressBar(pct) +
      '<div class="muted small mt8">أكملت ' + App.doneCount() + ' من 56 يومًا</div>' +
      '<div class="mt12 b">جلسة اليوم: يوم ' + cur + ' — ' + esc(d ? d.title : '') + '</div>' +
      '<a class="btn primary mt12" href="#/day/' + cur + '">افتح جلسة اليوم</a>' +
      '<a class="btn ghost mt8" href="#/program">كل أيام البرنامج</a>');

    if (last) {
      html += App.card(
        '<div class="h2">آخر تقييم</div>' +
        '<div class="mt8">' + esc(App.fmtDate(last.ts)) + ' — المؤشر العام: ' + last.total + ' من 100</div>' +
        (last.redFlags ? '<div class="danger small mt8">إجابات الفرز الطبي تستدعي تقييمًا طبيًا قبل تمارين التعرض.</div>' : '') +
        '<a class="btn ghost mt10" href="#/result">عرض النتيجة والمقارنة</a>');
    } else {
      html += App.card(
        '<div class="h2">ابدأ بالتقييم</div>' +
        '<p>قبل البدء، املأ استبيان المراقبة الذاتية ليكون خط أساس تقارن به تقدمك بعد أسابيع. النتيجة ليست تشخيصًا.</p>' +
        '<a class="btn primary mt10" href="#/assessment">التقييم الأول</a>');
    }

    html += App.card(
      '<div class="row between"><div class="gold small b">المكتبة</div></div>' +
      '<div class="row mt8">' +
        '<img class="cover-sm" src="' + App.data.book.cover + '" alt="">' +
        '<div class="col">' +
          '<div class="b">«' + esc(App.data.book.title) + '»</div>' +
          '<div class="muted small">' + esc(App.data.book.author) + ' • 88 صفحة</div>' +
          '<div class="muted small">' + (saved > 0 ? 'آخر ما قرأت: صفحة ' + (saved + 1) + ' من 88' : 'لم تبدأ القراءة بعد') + '</div>' +
        '</div>' +
      '</div>' +
      '<a class="btn primary mt12" href="#/book/panic-habib">' + (saved > 0 ? 'متابعة القراءة' : 'اقرأ الكتاب الآن') + '</a>' +
      '<a class="btn ghost mt8" href="#/library">كل الكتب</a>');

    var quick = [['الدروس', '#/lessons'], ['التمارين الصوتية', '#/audio'],
      ['الوقاية من الانتكاس', '#/relapse'], ['دليل العبور من النوبة', '#/emergency']];
    html += '<div class="grid">' + quick.map(function (x) {
      return '<a class="tile" href="' + x[1] + '">' + x[0] + '</a>';
    }).join('') + '</div>';

    html += App.card(
      '<div class="h2">تذكير يومي</div>' +
      '<p class="small muted">' + (st.reminder.on
        ? 'التذكير مفعّل الساعة ' + pad(st.reminder.hour) + ':' + pad(st.reminder.minute) + '. التطبيق يذكّرك عند فتحه.'
        : 'يمكنك تفعيل تذكير يومي في وقت تختاره، ويظهر داخل التطبيق عند فتحه.') + '</p>' +
      '<a class="btn ghost mt10" href="#/settings">إعداد التذكير</a>');

    html += '<p class="fine">هذا التطبيق أداة دعم وتدريب، وليس بديلًا عن التقييم أو العلاج عند أخصائي نفسي أو طبيب.</p>';
    html += '<p class="fine">كل بياناتك محفوظة على جهازك فقط. التطبيق يعمل بدون إنترنت بعد أول فتح.</p>';
    return html;
  };

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ================= program ================= */
  V.program = function () {
    var html = App.card(
      '<div class="h2">ثمانية أسابيع، 56 يومًا</div>' +
      '<p>كل يوم: شرح قصير، تمرين عملي، وواجب. الأيام مبنية على بعضها، والأفضل أن تمشي بالترتيب. يمكنك إعادة أي يوم.</p>' +
      App.progressBar(App.percent()) +
      '<div class="muted small mt8">أكملت ' + App.doneCount() + ' من 56 يومًا</div>');
    var cur = App.currentDay();
    App.data.days.weeks.forEach(function (w) {
      var rows = App.weekDays(w.n).map(function (d) {
        var done = App.isDone(d.n);
        return '<a class="dayrow" href="#/day/' + d.n + '">' +
          '<span class="badge ' + (done ? 'done' : '') + '">' + (done ? '✓' : d.n) + '</span>' +
          '<span class="col"><span class="' + (done ? '' : 'b') + '">' + esc(d.title) + '</span>' +
          '<span class="muted tiny">يوم ' + d.n + (d.n === cur && !done ? ' • التالي' : '') + (d.exposure ? ' • تعرض بيني' : '') + '</span></span>' +
          '<span class="chev">‹</span></a>';
      }).join('');
      html += App.card('<div class="row"><span class="weeknum">' + w.n + '</span>' +
        '<span class="col"><span class="b">الأسبوع ' + w.n + ': ' + esc(w.title) + '</span>' +
        '<span class="muted small">' + esc(w.sub) + '</span></span></div>' + rows);
    });
    return html;
  };

  /* ================= day ================= */
  V.day = function (p) {
    var n = parseInt(p[0], 10);
    var d = App.day(n);
    if (!d) return '<p>لم يتم العثور على محتوى هذا اليوم.</p>';
    var done = App.isDone(n);
    var html = App.card(
      '<div class="muted tiny">الأسبوع ' + d.week + ' • اليوم ' + d.n + ' من 56</div>' +
      '<h1>' + esc(d.title) + '</h1>' +
      (done ? '<div class="teal small b mt6">أنجزت هذا اليوم</div>' : ''));

    html += App.card('<div class="h2">الشرح</div>' + App.paras(d.teach));

    var exposureBlocked = false;
    if (d.exposure) {
      var st = App.state.exposure.state;
      if (st === 'cleared') {
        html += App.card('<div class="h2">بوابة السلامة: مؤكدة</div>' +
          '<p class="small muted">أكدت أنك راجعت الحالات التي تمنع تمارين التعرض البيني.</p>' +
          '<a class="btn ghost mt8" href="#/gate">مراجعة بوابة السلامة</a>');
      } else if (st === 'skipped') {
        html += App.card('<div class="h2">تم تخطي تمارين التعرض البيني</div>' +
          '<p>اخترت تخطي تمارين التعرض البيني. بقية البرنامج تعمل عاديًا، والأسبوع الخامس (التعرض في الواقع) متاح.</p>' +
          '<a class="btn ghost mt8" href="#/gate">مراجعة بوابة السلامة</a>');
        exposureBlocked = true;
      } else {
        html += App.card('<div class="h2">قبل تمرين اليوم: بوابة السلامة</div>' +
          '<p>تمارين التعرض البيني تُنتج أحاسيس جسدية عمدًا، ولا تناسب الجميع. راجع البوابة أولًا، ثم قرر.</p>' +
          '<a class="btn primary mt10" href="#/gate">افتح بوابة السلامة</a>');
        exposureBlocked = true;
      }
    }

    if (!exposureBlocked) {
      html += App.card(
        '<div class="h2">التمرين: ' + esc(d.ex_title) + '</div>' +
        App.steps(d.ex_steps) +
        '<div class="muted small mt12">' + esc(d.ex_record) + '</div>' +
        '<textarea id="rec" rows="4" placeholder="اكتب نتيجتك هنا">' + esc(App.record(n)) + '</textarea>' +
        '<button class="btn primary mt8" id="saveRec">حفظ النتيجة</button>');
    }

    html += App.card('<div class="h2">واجب اليوم</div><p>' + esc(d.homework) + '</p>');

    html += App.card(
      '<button class="btn ' + (done ? 'ghost' : 'primary') + '" id="toggleDone">' + (done ? 'إلغاء تسجيل الإنجاز' : 'أكملت هذا اليوم') + '</button>' +
      '<div class="row between mt10">' +
        (n > 1 ? '<a class="link" href="#/day/' + (n - 1) + '">‹ اليوم السابق</a>' : '<span></span>') +
        (n < 56 ? '<a class="link" href="#/day/' + (n + 1) + '">اليوم التالي ›</a>' : '<span></span>') +
      '</div>');

    if (n === 56) {
      html += App.card('<div class="h2">بعد الأسبوع الثامن</div>' +
        '<p>أكملت البرنامج. راجع قسم الوقاية من الانتكاس وضع روتين الاستمرار.</p>' +
        '<a class="btn ghost mt10" href="#/relapse">افتح الوقاية من الانتكاس</a>');
    }
    return html;
  };

  V.dayMount = function (p) {
    var n = parseInt(p[0], 10);
    on(App.el('saveRec'), 'click', function () {
      App.setRecord(n, App.el('rec').value);
      App.toast('تم حفظ نتيجتك');
    });
    on(App.el('toggleDone'), 'click', function () {
      var done = App.isDone(n);
      App.setDone(n, !done);
      App.toast(done ? 'أُلغي تسجيل الإنجاز' : 'تم تسجيل اليوم ' + n);
      App.render();
    });
  };

  /* ================= exposure gate ================= */
  V.gate = function () {
    var st = App.state.exposure.state;
    var conds = [
      'مرض في القلب أو الأوعية الدموية، أو خفقان غير منتظم معروف',
      'ارتفاع ضغط الدم غير المنضبط',
      'الربو أو مرض رئوي مزمن',
      'الصرع أو اضطراب عصبي',
      'الحمل أو فترة النفاس',
      'جراحة حديثة أو إصابة في الصدر أو البطن',
      'دوار شديد متكرر أو إغماء متكرر',
      'أعراض جديدة لم تُقيَّم طبيًا بعد (ألم صدر، ضيق نفس، خفقان)',
      'تناول منشطات، أو انسحاب من كحول أو مهدئات'
    ];
    var html = App.card('<h1>بوابة السلامة الطبية</h1>' +
      '<p>قبل تمارين التعرض البيني (إنتاج الأحاسيس الجسدية عمدًا)، يجب التأكد أن ذلك آمن لك. اقرأ القائمة التالية ببطء. هذه التمارين اختيارية، ويمكن تخطيها دون أن يتوقف بقية البرنامج.</p>');
    html += App.card('<div class="h2">حالات يجعل فيها التعرض البيني غير مناسب دون إشراف طبي</div>' +
      '<ul class="bullets">' + conds.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>');
    html += App.card(
      (st === 'cleared' ? '<div class="teal b">حالتك الحالية: مؤكدة</div><p class="small">أكدت أنك راجعت القائمة ولا توجد لديك حالة تمنع التمارين.</p>'
        : st === 'skipped' ? '<div class="gold b">حالتك الحالية: متخطاة</div><p class="small">اخترت تخطي تمارين التعرض البيني. يمكنك تغيير القرار في أي وقت.</p>'
        : '<p>اختر أحد الخيارين. القرار يُحفظ مع تاريخه.</p>') +
      '<button class="btn primary mt12" id="okGate">لا توجد لديّ هذه الحالات، ولديّ تقييم طبي مناسب</button>' +
      '<button class="btn ghost mt8" id="skipGate">لديّ إحدى هذه الحالات أو لست متأكدًا — تخطَّ التمارين</button>' +
      '<p class="fine mt10">إذا كانت لديك أي حالة من القائمة، أو أعراض لم تُقيَّم طبيًا، فابدأ بتقييم طبي. التخطي لا يقلل من قيمة بقية البرنامج.</p>');
    return html;
  };

  V.gateMount = function () {
    on(App.el('okGate'), 'click', function () {
      App.state.exposure = { state: 'cleared', ts: Date.now() };
      App.save(); App.toast('تم تأكيد بوابة السلامة'); history.back();
    });
    on(App.el('skipGate'), 'click', function () {
      App.state.exposure = { state: 'skipped', ts: Date.now() };
      App.save(); App.toast('تم تخطي تمارين التعرض البيني'); history.back();
    });
  };

  /* ================= lessons ================= */
  V.lessons = function () {
    var html = App.card('<div class="h2">دروس مختصرة</div>' +
      '<p>شرح مبسط لمفاهيم العلاج المعرفي السلوكي في الهلع. اقرأ الدرس المرتبط باليوم الذي تعمل عليه.</p>');
    App.data.lessons.forEach(function (l, i) {
      var prev = l.body.length > 70 ? l.body.slice(0, 70) + '…' : l.body;
      html += '<a class="card linkcard" href="#/lesson/' + l.id + '">' +
        '<span class="badge gold">' + (i + 1) + '</span>' +
        '<span class="col"><span class="b">' + esc(l.title) + '</span><span class="muted small">' + esc(prev) + '</span></span></a>';
    });
    return html;
  };

  V.lesson = function (p) {
    var l = App.lesson(p[0]);
    if (!l) return '<p>لم يتم العثور على الدرس.</p>';
    return App.card('<h1>' + esc(l.title) + '</h1>') +
      App.card(App.paras(l.body)) +
      App.card('<a class="btn ghost" href="#/lessons">كل الدروس</a>');
  };

  /* ================= assessment ================= */
  var A = { answers: {}, triggers: {} };

  V.assessment = function () {
    var def = App.data.assessment;
    if (!A.init) {
      def.sections.forEach(function (s) {
        if (s.kind === 'multi') return;
        s.items.forEach(function (it) { A.answers[it.id] = 0; });
      });
      A.init = true;
    }
    var html = App.card('<h1>استبيان المراقبة الذاتية</h1>' + App.paras(def.intro));
    def.sections.forEach(function (sec) {
      var body = '<div class="h2">' + esc(sec.title) + '</div>';
      if (sec.hint) body += '<div class="muted small">' + esc(sec.hint) + '</div>';
      sec.items.forEach(function (it) {
        body += '<div class="q">' + esc(it.q) + '</div>';
        if (sec.kind === 'scale' || sec.kind === 'yesno') {
          var labels = sec.kind === 'yesno' ? ['لا', 'نعم'] : sec.scale;
          body += '<div class="opts" data-item="' + it.id + '">' + labels.map(function (lab, idx) {
            return '<button class="opt' + ((A.answers[it.id] || 0) === idx ? ' sel' : '') +
              '" data-v="' + idx + '">' + esc(lab) + '</button>';
          }).join('') + '</div>';
        } else if (sec.kind === 'number') {
          body += '<div class="row between"><input type="range" min="0" max="' + (sec.max || 10) +
            '" value="' + (A.answers[it.id] || 0) + '" data-num="' + it.id + '"><b class="teal" id="v_' + it.id + '">' +
            (A.answers[it.id] || 0) + '</b></div>';
        } else if (sec.kind === 'multi') {
          body += '<button class="opt wide' + (A.triggers[it.id] ? ' sel' : '') + '" data-multi="' + it.id + '">' +
            esc(it.q) + '</button>';
        }
      });
      html += App.card(body);
    });
    html += App.card('<p class="small">' + esc(def.disclaimer) + '</p>' +
      '<button class="btn primary mt10" id="submitA">احسب النتيجة</button>' +
      '<button class="btn ghost mt8" id="resetA">إعادة تعيين الإجابات</button>');
    return html;
  };

  V.assessmentMount = function () {
    var main = App.el('main');
    main.querySelectorAll('.opts').forEach(function (group) {
      var item = group.getAttribute('data-item');
      group.querySelectorAll('.opt').forEach(function (btn) {
        on(btn, 'click', function () {
          A.answers[item] = parseInt(btn.getAttribute('data-v'), 10);
          group.querySelectorAll('.opt').forEach(function (b) { b.classList.remove('sel'); });
          btn.classList.add('sel');
        });
      });
    });
    main.querySelectorAll('[data-num]').forEach(function (inp) {
      var id = inp.getAttribute('data-num');
      on(inp, 'input', function () {
        A.answers[id] = parseInt(inp.value, 10);
        var lab = App.el('v_' + id);
        if (lab) lab.textContent = inp.value;
      });
    });
    main.querySelectorAll('[data-multi]').forEach(function (btn) {
      var id = btn.getAttribute('data-multi');
      on(btn, 'click', function () {
        A.triggers[id] = !A.triggers[id];
        btn.classList.toggle('sel', !!A.triggers[id]);
      });
    });
    on(App.el('resetA'), 'click', function () {
      A.answers = {}; A.triggers = {}; A.init = false; App.render();
    });
    on(App.el('submitA'), 'click', function () {
      var trig = Object.keys(A.triggers).filter(function (k) { return A.triggers[k]; });
      var result = App.score(A.answers, trig);
      App.state.assessments.push(result);
      App.save();
      A.answers = {}; A.triggers = {}; A.init = false;
      go('#/result');
    });
  };

  V.result = function () {
    var all = App.state.assessments;
    if (!all.length) {
      return App.card('<p>لا يوجد تقييم محفوظ بعد.</p><a class="btn primary mt10" href="#/assessment">ابدأ التقييم</a>');
    }
    var last = all[all.length - 1], first = all[0];
    var rows = [['freq', 'تكرار النوبات والقلق المتوقع'], ['severity', 'شدة الأعراض والتعطيل'],
      ['avoid', 'التجنب'], ['beliefs', 'الاعتقادات الكارثية']];
    var html = App.card('<h1>نتيجتك</h1>' +
      '<div class="muted small">تاريخ التقييم: ' + esc(App.fmtDate(last.ts)) + '</div>' +
      '<div class="big">' + last.total + ' / 100</div>' +
      '<div class="muted small">مؤشر المراقبة الذاتية: درجة أعلى تعني أعراضًا أكثر أو أشد. هذا ليس تشخيصًا.</div>');

    html += App.card('<div class="h2">المحاور</div>' + rows.map(function (r) {
      return '<div class="mt12"><div class="row between"><span>' + r[1] + '</span><b class="teal">' + last[r[0]] + '٪</b></div>' +
        App.progressBar(last[r[0]]) + '</div>';
    }).join('') + '<div class="muted small mt10">عدد المحفزات التي اخترتها: ' + (last.triggers ? last.triggers.length : 0) + '</div>');

    if (last.redFlags) {
      html += App.card('<div class="danger b">الفرز الطبي</div><p>أجبت بنعم على واحد أو أكثر من أسئلة الفرز الطبي. هذا لا يعني أن لديك مرضًا، لكنه يعني أن تقييمًا طبيًا مناسب قبل تمارين التعرض البيني، وقبل تفسير الأعراض كقلق فقط. اعرض الأمر على طبيب.</p>', 'warn');
    }

    if (all.length > 1) {
      html += App.card('<div class="h2">مقارنة بخط الأساس</div>' +
        '<div class="muted small">خط الأساس: ' + esc(App.fmtDate(first.ts)) + ' — ' + first.total + ' / 100</div>' +
        '<p>' + (last.total === first.total ? 'لا تغيير في المؤشر العام'
          : (last.total < first.total ? 'انخفاض ' + (first.total - last.total) + ' نقطة' : 'ارتفاع ' + (last.total - first.total) + ' نقطة')) + '</p>' +
        rows.map(function (r) {
          var d = last[r[0]] - first[r[0]];
          return '<div class="muted small">' + r[1] + ': ' + (d > 0 ? '+' : '') + d + ' نقطة</div>';
        }).join(''));
    }

    html += App.card('<a class="btn primary" href="#/assessment">أعد التقييم</a>' +
      '<a class="btn ghost mt8" href="#/home">الرئيسية</a>');
    return html;
  };

  /* ================= log ================= */
  V.log = function () {
    var entries = App.logSorted();
    var html = App.card('<div class="h2">السجل اليومي</div>' +
      '<p>سجّل كل يوم، حتى الأيام الهادئة. هذا ما نبني عليه الرسوم والمراجعة، وهو ليس امتحانًا.</p>' +
      '<a class="btn primary mt10" href="#/log/new">أضف تدوينة</a>');
    if (!entries.length) {
      return html + App.card('<p>لا توجد تدوينات بعد. أول تدوينة يمكن أن تكون عن اليوم، أو عن أقرب نوبة تتذكرها.</p>');
    }
    entries.forEach(function (e) {
      html += App.card(
        '<div class="row between"><span class="muted small">' + esc(App.fmtDateTime(e.ts)) + '</span>' +
        '<span class="tag ' + (e.attack ? 'gold' : 'soft') + '">' + (e.attack ? 'نوبة' : 'بدون نوبة') + '</span></div>' +
        '<div class="muted small mt6">الشدة: ' + e.intensity + '/10' + (e.duration > 0 ? ' • المدة: ' + e.duration + ' دقيقة' : '') + '</div>' +
        (e.triggers && e.triggers.length ? '<div class="muted small mt6">المحفزات: ' + esc(e.triggers.join('، ')) + '</div>' : '') +
        (e.thoughts ? '<div class="mt6 small">الأفكار: ' + esc(e.thoughts) + '</div>' : '') +
        (e.helped ? '<div class="mt4 small">ما ساعد: ' + esc(e.helped) + '</div>' : '') +
        '<div class="row mt8"><a class="link" href="#/log/edit/' + e.id + '">تعديل</a>' +
        '<button class="link danger" data-del="' + e.id + '">حذف</button></div>');
    });
    return html;
  };

  V.logMount = function () {
    document.querySelectorAll('[data-del]').forEach(function (btn) {
      on(btn, 'click', function () {
        if (!confirm('حذف هذه التدوينة؟ لا يمكن الرجوع بعد الحذف.')) return;
        App.deleteLog(btn.getAttribute('data-del'));
        App.toast('تم حذف التدوينة');
        App.render();
      });
    });
  };

  V.logForm = function (p) {
    var id = p[0] === 'new' ? null : p[0];
    var e = id ? App.findLog(id) : null;
    var now = Date.now();
    var entry = e || { id: 'e' + now, ts: now, attack: false, intensity: 0, duration: 0, triggers: [], thoughts: '', helped: '' };
    var trigItems = App.data.assessment.sections.filter(function (s) { return s.id === 'triggers'; })[0];
    var dateVal = new Date(entry.ts).toISOString().slice(0, 10);
    var html = App.card(
      '<div class="h2">' + (e ? 'تعديل التدوينة' : 'تدوينة جديدة') + '</div>' +
      '<label class="small muted">التاريخ</label>' +
      '<input type="date" id="fDate" value="' + dateVal + '">' +
      '<label class="small muted mt12">هل حدثت نوبة؟</label>' +
      '<div class="opts" id="fAttack"><button class="opt' + (entry.attack ? ' sel' : '') + '" data-v="1">نعم، حدثت نوبة</button>' +
      '<button class="opt' + (!entry.attack ? ' sel' : '') + '" data-v="0">لا، يوم بدون نوبة</button></div>' +
      '<label class="small muted mt12">شدة القلق أو النوبة (0 إلى 10): <b class="teal" id="vInt">' + entry.intensity + '</b></label>' +
      '<input type="range" id="fInt" min="0" max="10" value="' + entry.intensity + '">' +
      '<label class="small muted mt12">المدة بالدقائق (اختياري)</label>' +
      '<input type="number" id="fDur" min="0" value="' + (entry.duration || '') + '" placeholder="مثال: 15">' +
      '<label class="small muted mt12">المحفزات (اختر ما ينطبق)</label>' +
      '<div id="fTrig">' + trigItems.items.map(function (it) {
        return '<button class="opt wide' + (entry.triggers.indexOf(it.q) !== -1 ? ' sel' : '') + '" data-t="' + esc(it.q) + '">' + esc(it.q) + '</button>';
      }).join('') + '</div>' +
      '<label class="small muted mt12">الأفكار التي مرت بك</label>' +
      '<textarea id="fThoughts" rows="3" placeholder="اكتب الفكرة كما جاءت">' + esc(entry.thoughts) + '</textarea>' +
      '<label class="small muted mt12">ما ساعدك</label>' +
      '<textarea id="fHelped" rows="3" placeholder="تنفس، مشي، الاتصال بشخص...">' + esc(entry.helped) + '</textarea>' +
      '<button class="btn primary mt12" id="saveEntry">حفظ</button>' +
      (e ? '<button class="btn ghost mt8 danger" id="delEntry">حذف هذه التدوينة</button>' : ''));
    return html;
  };

  V.logFormMount = function (p) {
    var id = p[0] === 'new' ? null : p[0];
    var e = id ? App.findLog(id) : null;
    var attack = e ? !!e.attack : false;
    var intensity = e ? e.intensity : 0;
    var trig = e ? (e.triggers || []).slice() : [];

    document.querySelectorAll('#fAttack .opt').forEach(function (b) {
      on(b, 'click', function () {
        attack = b.getAttribute('data-v') === '1';
        document.querySelectorAll('#fAttack .opt').forEach(function (x) { x.classList.remove('sel'); });
        b.classList.add('sel');
      });
    });
    on(App.el('fInt'), 'input', function () {
      intensity = parseInt(this.value, 10);
      App.el('vInt').textContent = this.value;
    });
    document.querySelectorAll('#fTrig .opt').forEach(function (b) {
      on(b, 'click', function () {
        var v = b.getAttribute('data-t');
        var i = trig.indexOf(v);
        if (i === -1) trig.push(v); else trig.splice(i, 1);
        b.classList.toggle('sel', trig.indexOf(v) !== -1);
      });
    });
    on(App.el('saveEntry'), 'click', function () {
      var dstr = App.el('fDate').value;
      var ts = dstr ? new Date(dstr + 'T12:00:00').getTime() : Date.now();
      var dur = parseInt(App.el('fDur').value, 10);
      App.saveLog({
        id: e ? e.id : 'e' + Date.now(),
        ts: ts,
        attack: attack,
        intensity: intensity,
        duration: isNaN(dur) ? 0 : dur,
        triggers: trig,
        thoughts: App.el('fThoughts').value.trim(),
        helped: App.el('fHelped').value.trim()
      });
      App.toast('تم حفظ التدوينة');
      go('#/log');
    });
    on(App.el('delEntry'), 'click', function () {
      if (!confirm('حذف هذه التدوينة؟ لا يمكن الرجوع بعد الحذف.')) return;
      App.deleteLog(id);
      App.toast('تم حذف التدوينة');
      go('#/log');
    });
  };

  /* ================= charts ================= */
  V.charts = function () {
    var entries = App.logSorted();
    var html = App.card('<div class="h2">مستوى القلق مع الوقت</div>' +
      '<div class="muted small">شدة القلق أو النوبة في كل تدوينة، من 0 إلى 10</div>' +
      '<canvas id="cLine"></canvas>' + (entries.length ? '' : '<div class="muted small">لا توجد تدوينات بعد. أضف تدوينة من السجل ليظهر الرسم.</div>'));
    html += App.card('<div class="h2">تكرار النوبات</div>' +
      '<div class="muted small">عدد الأيام التي سجلت فيها نوبة، خلال الأسابيع الثمانية الماضية</div>' +
      '<canvas id="cBars"></canvas><div class="muted small mt8" id="cBarsSum"></div>');
    html += App.card('<div class="h2">التقدم في البرنامج</div>' +
      '<div class="row"><canvas id="cRing" style="width:110px"></canvas>' +
      '<div class="col"><div class="b">أكملت ' + App.doneCount() + ' من 56 يومًا</div>' +
      '<div class="muted small">كل أسبوع يحتوي سبعة أيام. يمكنك إعادة أي يوم.</div></div></div>' +
      '<canvas id="cWeeks"></canvas><div class="muted small">الأيام المكتملة في كل أسبوع (من 7)</div>');
    var all = App.state.assessments;
    if (!all.length) {
      html += App.card('<div class="h2">مؤشر التقييم</div><p>لم تملأ الاستبيان بعد. التقييم يعطيك خط أساس تقارن به.</p>' +
        '<a class="btn primary mt10" href="#/assessment">ابدأ التقييم</a>');
    } else {
      html += App.card('<div class="h2">مؤشر التقييم</div><canvas id="cAssess"></canvas>' +
        '<div class="muted small">درجة أعلى تعني أعراضًا أكثر أو أشد، وليست تشخيصًا.</div>' +
        '<a class="btn ghost mt10" href="#/result">تفاصيل النتيجة</a>');
    }
    return html;
  };

  V.chartsMount = function () {
    var entries = App.logSorted();
    var n = Math.min(21, entries.length);
    var vals = [], labels = [];
    for (var i = 0; i < n; i++) {
      var e = entries[n - 1 - i];
      vals.push(e.intensity);
      labels.push(new Date(e.ts).getDate() + '/' + (new Date(e.ts).getMonth() + 1));
    }
    App.charts.line('cLine', vals, labels);

    var now = Date.now(), week = 7 * 24 * 3600 * 1000;
    var counts = [0, 0, 0, 0, 0, 0, 0, 0], wl = [];
    for (var w = 0; w < 8; w++) {
      var end = now - (7 - w) * week, start = end - week;
      var dt = new Date(start);
      wl.push(dt.getDate() + '/' + (dt.getMonth() + 1));
      entries.forEach(function (e2) {
        if (e2.ts >= start && e2.ts < end && e2.attack) counts[w]++;
      });
    }
    App.charts.bars('cBars', counts, wl);
    var sum = counts.reduce(function (a, b) { return a + b; }, 0);
    if (App.el('cBarsSum')) App.el('cBarsSum').textContent = 'المجموع في الفترة: ' + sum;

    App.charts.ring('cRing', App.percent());
    var perWeek = [0, 0, 0, 0, 0, 0, 0, 0], labs = [];
    for (var k = 1; k <= 8; k++) {
      perWeek[k - 1] = App.state.done.filter(function (d) { return d > (k - 1) * 7 && d <= k * 7; }).length;
      labs.push(String(k));
    }
    App.charts.bars('cWeeks', perWeek, labs);

    var all = App.state.assessments;
    if (all.length) {
      App.charts.line('cAssess', all.map(function (a) { return a.total; }),
        all.map(function (a) { return new Date(a.ts).getDate() + '/' + (new Date(a.ts).getMonth() + 1); }));
    }
  };

  /* ================= audio ================= */
  var TRACKS = [
    { id: 'breathing', title: 'تنفس مهدئ ٤-٦', desc: 'شهيق أربع ثوانٍ وزفير ست ثوانٍ، مع توجيه صوتي هادئ.' },
    { id: 'grounding', title: 'تأريض: خمسة، أربعة، ثلاثة، اثنان، واحد', desc: 'توجيه الانتباه إلى المحيط عند القلق.' },
    { id: 'pmr', title: 'إرخاء عضلي تدريجي', desc: 'شد كل مجموعة عضلية خمس ثوانٍ ثم إرخاؤها عشر ثوانٍ.' },
    { id: 'calming', title: 'تهدئة قصيرة', desc: 'دقائق للعبور عبر موجة قلق أو لحظة تنشيط.' }
  ];
  var player = { audio: null, id: null, timer: null };

  V.audio = function () {
    var html = App.card('<div class="h2">مكتبة التمارين الصوتية</div>' +
      '<p>ملفات صوتية مدمجة تعمل بدون إنترنت. استخدمها كتمرين يومي، وليس كشرط للنجاة.</p>');
    TRACKS.forEach(function (t) {
      html += App.card(
        '<div class="b">' + esc(t.title) + '</div>' +
        '<div class="muted small mt4">' + esc(t.desc) + '</div>' +
        '<div class="bar mt12"><span id="p_' + t.id + '" style="width:0%"></span></div>' +
        '<div class="row between mt8"><span class="muted small" id="t_' + t.id + '">0:00</span>' +
        '<button class="btn mini" data-play="' + t.id + '">تشغيل</button></div>');
    });
    html += App.card('<p class="fine">إذا أزعجك أي تمرين أو شعرت بدوار شديد، توقف واجلس، وأعد التنفس الطبيعي.</p>');
    return html;
  };

  V.audioMount = function () {
    document.querySelectorAll('[data-play]').forEach(function (btn) {
      on(btn, 'click', function () {
        var id = btn.getAttribute('data-play');
        if (player.audio && player.id === id) {
          if (player.audio.paused) { player.audio.play(); btn.textContent = 'إيقاف مؤقت'; }
          else { player.audio.pause(); btn.textContent = 'تشغيل'; }
          return;
        }
        if (player.audio) { player.audio.pause(); }
        var a = new Audio('audio/' + id + '.mp3');
        player.audio = a; player.id = id;
        document.querySelectorAll('[data-play]').forEach(function (b) { b.textContent = 'تشغيل'; });
        btn.textContent = 'إيقاف مؤقت';
        a.play();
        clearInterval(player.timer);
        player.timer = setInterval(function () {
          var pct = a.duration ? (a.currentTime / a.duration * 100) : 0;
          var bar = App.el('p_' + id), lab = App.el('t_' + id);
          if (bar) bar.style.width = pct + '%';
          if (lab) lab.textContent = mmss(a.currentTime) + ' / ' + mmss(a.duration || 0);
        }, 400);
        a.onended = function () {
          btn.textContent = 'تشغيل';
          clearInterval(player.timer);
        };
      });
    });
  };

  function mmss(s) {
    s = Math.floor(s || 0);
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  }

  /* ================= emergency ================= */
  V.emergency = function () {
    var e = App.data.emergency;
    var html = App.card('<h1>' + esc(e.title) + '</h1>' + App.paras(e.intro));
    html += App.card('<div class="muted small">تنفس: شهيق ٤ ثوانٍ، زفير ٦ ثوانٍ</div>' +
      '<div class="pacer"><div class="pacerCircle" id="pacer"><span id="pacerText">شهيق</span></div></div>');
    html += App.card('<div class="h2">خطوات العبور</div>' + e.steps.map(function (s) {
      return '<div class="mt12"><div class="teal b">' + esc(s.t) + '</div><div class="mt4">' + esc(s.d) + '</div></div>';
    }).join(''));
    html += App.card('<div class="danger b">' + esc(e.urgentTitle) + '</div><ul class="bullets dangerList">' +
      e.urgent.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul>', 'warn');
    html += App.card('<p>' + esc(e.caution) + '</p>');
    html += App.card('<p>' + esc(e.note) + '</p>');
    html += App.card('<a class="btn ghost" href="#/home">رجوع</a>');
    return html;
  };

  V.emergencyMount = function () {
    var circle = App.el('pacer'), label = App.el('pacerText');
    if (!circle) return;
    var inhale = true;
    function cycle() {
      if (!document.body.contains(circle)) return;
      inhale = !inhale;
      circle.style.transition = 'transform ' + (inhale ? 4 : 6) + 's linear';
      circle.style.transform = 'scale(' + (inhale ? 1 : 0.55) + ')';
      label.textContent = inhale ? 'شهيق' : 'زفير';
      setTimeout(cycle, inhale ? 4000 : 6000);
    }
    circle.style.transform = 'scale(0.55)';
    setTimeout(cycle, 300);
  };

  /* ================= relapse ================= */
  V.relapse = function () {
    var r = App.state.relapse || {};
    return App.card('<h1>خطة الوقاية من الانتكاس</h1>' +
      '<p>اكتب هذه الأقسام وأنت هادئ، لأن التذكر يصبح أصعب عندما يبدأ القلق.</p>') +
      App.card('<div class="h2">علاماتي المبكرة</div><div class="muted small">ما الذي يسبق تدهورك عادة؟ (يوم 51)</div>' +
        '<textarea id="rSigns" rows="4" placeholder="مثال: أبدأ في فحص نبضي، أتجنب المصعد...">' + esc(r.signs || '') + '</textarea>') +
      App.card('<div class="h2">خطتي</div><div class="muted small">أول ثلاث خطوات أفعلها إذا عادت النوبة (يوم 52)</div>' +
        '<textarea id="rPlan" rows="4" placeholder="مثال: أعود لسجل الأفكار، أبدأ بتعرض صغير...">' + esc(r.plan || '') + '</textarea>') +
      App.card('<div class="h2">لماذا أفعل هذا؟</div><div class="muted small">أسبابك الشخصية (يوم 53)</div>' +
        '<textarea id="rReasons" rows="4" placeholder="مثال: أريد أن أسافر دون خوف...">' + esc(r.reasons || '') + '</textarea>') +
      App.card('<div class="h2">خطة الخمس خطوات</div><div class="muted small">تستخدمها في اللحظة (يوم 55)</div>' +
        '<textarea id="rFive" rows="5" placeholder="١. هذا تنشيط وليس خطرًا مؤكدًا&#10;٢. أترك الإحساس مكانه&#10;٣. أوجه انتباهي للخارج&#10;٤. أبطئ الزفير&#10;٥. أقرر بعد الهدوء">' +
        esc(r.five || '') + '</textarea>') +
      App.card('<button class="btn primary" id="saveRelapse">حفظ الخطة</button><p class="fine mt8">تُحفظ الخطة على جهازك فقط.</p>');
  };

  V.relapseMount = function () {
    on(App.el('saveRelapse'), 'click', function () {
      App.state.relapse = {
        signs: App.el('rSigns').value,
        plan: App.el('rPlan').value,
        reasons: App.el('rReasons').value,
        five: App.el('rFive').value
      };
      App.save();
      App.toast('تم حفظ الخطة');
    });
  };

  /* ================= settings ================= */
  V.settings = function () {
    var r = App.state.reminder;
    return App.card('<div class="h2">تذكير يومي</div>' +
      '<p>تذكير بتمرين اليوم وواجبه. في نسخة الويب لا يستطيع التطبيق إرسال إشعار وأنت خارج الصفحة؛ التذكير يظهر داخل التطبيق عند فتحه في الوقت المحدد أو بعده.</p>' +
      '<label class="row between mt12"><span>تفعيل التذكير</span>' +
      '<input type="checkbox" id="remOn" ' + (r.on ? 'checked' : '') + '></label>' +
      '<label class="small muted mt12">الوقت</label>' +
      '<input type="time" id="remTime" value="' + pad(r.hour) + ':' + pad(r.minute) + '">' +
      '<button class="btn primary mt12" id="saveRem">حفظ التذكير</button>' +
      '<p class="fine mt10">للتثبيت على الشاشة الرئيسية: من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية»، وسيفتح التطبيق بحجم الشاشة الكامل ويعمل بدون إنترنت.</p>') +
      App.card('<div class="h2">البيانات</div>' +
        '<p>كل ما تكتبه محفوظ في هذا المتصفح فقط على جهازك: التقييمات، السجل، نتائج التمارين، خطة الوقاية، وآخر صفحة قرأتها. لا يُرسل شيء إلى أي مكان، ولا يوجد أي تتبع.</p>' +
        '<button class="btn ghost danger" id="wipe">مسح كل البيانات</button>') +
      App.card('<div class="h2">عن التطبيق</div><p>سكينة — تطبيق علاج نوبة الهلع. برنامج تدريب ذاتي على مدى ثمانية أسابيع مبني على مبادئ العلاج المعرفي السلوكي.</p>' +
        '<a class="btn ghost mt10" href="#/about">تفاصيل أكثر</a>');
  };

  V.settingsMount = function () {
    on(App.el('saveRem'), 'click', function () {
      var t = App.el('remTime').value || '20:00';
      var parts = t.split(':');
      App.state.reminder = {
        on: App.el('remOn').checked,
        hour: parseInt(parts[0], 10) || 0,
        minute: parseInt(parts[1], 10) || 0,
        lastShown: App.state.reminder.lastShown || ''
      };
      App.save();
      App.toast(App.state.reminder.on ? 'تم تفعيل التذكير الساعة ' + pad(App.state.reminder.hour) + ':' + pad(App.state.reminder.minute) : 'تم إيقاف التذكير');
    });
    on(App.el('wipe'), 'click', function () {
      if (!confirm('سيتم حذف كل التقييمات والتدوينات والنتائج وخطة الوقاية من هذا المتصفح. لا يمكن الرجوع.')) return;
      App.reset();
      App.toast('تم مسح البيانات');
      go('#/home');
    });
  };

  /* ================= about ================= */
  V.about = function () {
    return App.card('<div class="row"><img class="avatar" src="assets/img/portrait.jpg" alt="">' +
      '<div class="col"><div class="b">أ/ حسين أيمن محمد</div>' +
      '<div class="muted small">أخصائي نفسي إكلينيكي</div>' +
      '<div class="teal small b">تطبيق علاج نوبة الهلع</div></div></div>') +
      App.card('<div class="h2">ما هو هذا التطبيق؟</div>' +
        '<p>برنامج تدريب ذاتي على مدى ثمانية أسابيع، مبني على مبادئ العلاج المعرفي السلوكي لاضطراب الهلع: فهم النوبة، وتعديل التفسير الكارثي للأحاسيس، وتقليل سلوكيات الأمان والتجنب، والتعرض المتدرج، والوقاية من الانتكاس.</p>' +
        '<p>كل المحتوى مكتوب ليكون واضحًا وغير مخفف: لا وعود بسرعة الشفاء، ولا تبسيط يخفي ما هو معقد.</p>') +
      App.card('<div class="h2">ما ليس عليه</div><ul class="bullets">' +
        '<li>ليس تشخيصًا: التقييم استبيان مراقبة ذاتية، ولا يشخّص اضطرابًا ولا يستبعد سببًا جسديًا.</li>' +
        '<li>ليس بديلًا عن العلاج: لا يغني عن تقييم أو علاج عند أخصائي نفسي أو طبيب نفسي.</li>' +
        '<li>لا يقدم أي نصيحة دوائية، ولا يقترح تغيير أي دواء.</li>' +
        '<li>لا يؤكد أن أعراضك «مجرد قلق»: ألم الصدر أو ضيق النفس يحتاج تقييمًا طبيًا عند الشك.</li>' +
        '</ul>') +
      App.card('<div class="h2">الخصوصية</div>' +
        '<p>كل ما تكتبه يبقى في متصفحك على جهازك: لا حساب، ولا خادم، ولا إحصاءات، ولا أي طلب لجهة خارجية. الصفحة تعمل بدون إنترنت بعد أول فتح.</p>') +
      App.card('<p class="fine">الإصدار 1.0 (نسخة الويب) — تعمل على المتصفحات الحديثة.</p>');
  };

  /* ================= more ================= */
  V.more = function () {
    var items = [
      ['المكتبة', '#/library', 'كتاب «نوبة الهلع» — أ.د. طارق علي الحبيب، 88 صفحة', true],
      ['التقييم والنتيجة', '#/result', 'استبيان المراقبة الذاتية وخط الأساس', false],
      ['الدروس', '#/lessons', 'ثمانية دروس في فهم الهلع والعلاج المعرفي السلوكي', false],
      ['التمارين الصوتية', '#/audio', 'تنفس، تأريض، إرخاء عضلي، تهدئة قصيرة', false],
      ['الوقاية من الانتكاس', '#/relapse', 'علاماتك، خطتك، أسبابك', false],
      ['السجل اليومي', '#/log', 'تدوينات النوبات والأيام الهادئة', false],
      ['الرسوم', '#/charts', 'القلق مع الوقت، تكرار النوبات، التقدم', false],
      ['التذكير والإعدادات', '#/settings', 'تذكير يومي، مسح البيانات', false],
      ['عن التطبيق', '#/about', 'ما هو، وما ليس عليه', false]
    ];
    var html = items.map(function (it) {
      return '<a class="card linkcard" href="' + it[1] + '">' +
        '<span class="col"><span class="row"><span class="b">' + it[0] + '</span>' +
        (it[3] ? '<span class="tag gold tiny">جديد</span>' : '') + '</span>' +
        '<span class="muted small">' + it[2] + '</span></span><span class="chev">‹</span></a>';
    }).join('');
    html += '<p class="fine center mt16">علاج نوبة الهلع — الإصدار 1.0 (ويب)</p>';
    return html;
  };

  /* ================= library ================= */
  V.library = function () {
    var b = App.data.book;
    var saved = App.book(b.id).page || 0;
    return App.card('<h1>المكتبة</h1>' +
      '<p>كتاب مرفق داخل التطبيق، يفتح بدون إنترنت. يمكنك القراءة من آخر صفحة وصلت إليها، ووضع علامات، والبحث داخل الكتاب.</p>') +
      App.card('<div class="row"><img class="cover" src="' + b.cover + '" alt="">' +
        '<div class="col"><div class="b">' + esc(b.title) + '</div>' +
        '<div class="muted small">' + esc(b.author) + '</div>' +
        '<div class="muted small">' + esc(b.sub) + '</div>' +
        '<div class="teal small b mt6">' + (saved > 0 ? 'آخر صفحة: ' + (saved + 1) + ' من ' + b.pages : 'لم تبدأ القراءة بعد') + '</div></div></div>' +
        '<a class="btn primary mt12" href="#/book/' + b.id + '">' + (saved > 0 ? 'متابعة القراءة' : 'افتح الكتاب') + '</a>') +
      App.card('<p class="fine">الكتاب مادة تدريبية مساندة. لا يستبدل تقييم أخصائي، والتمارين العملية في البرنامج تبقى الأساس.</p>');
  };

  V.book = function () {
    var b = App.data.book;
    var bk = App.book(b.id);
    var saved = bk.page || 0;
    var pct = saved === 0 ? 0 : Math.round((saved + 1) * 100 / b.pages);
    return App.card('<img class="bookcover" src="' + b.cover + '" alt="">' +
      '<h1 class="center">' + esc(b.title) + '</h1>' +
      '<div class="center">' + esc(b.author) + '</div>' +
      '<div class="center muted small">' + esc(b.sub) + '</div>' +
      '<div class="center muted small mt6">' + esc(b.note) + '</div>') +
      App.card('<div class="row between"><span>تقدم القراءة</span><b class="teal">' + pct + '٪</b></div>' +
        App.progressBar(pct) + '<div class="muted small mt8">صفحة ' + (saved + 1) + ' من ' + b.pages + '</div>') +
      App.card('<a class="btn primary" href="#/reader/' + b.id + '">' + (saved > 0 ? 'متابعة من صفحة ' + (saved + 1) : 'ابدأ القراءة') + '</a>' +
        '<button class="btn ghost mt8" id="fromStart">من البداية</button>' +
        '<a class="btn ghost mt8" href="#/search/' + b.id + '">بحث في الكتاب</a>' +
        '<a class="btn ghost mt8" href="#/bookmarks/' + b.id + '">العلامات (' + bk.marks.length + ')</a>') +
      App.card('<p class="fine">في القارئ: استخدم السهمين للتنقل، والشريط للانتقال السريع، والنجمة لوضع علامة على الصفحة.</p>');
  };

  V.bookMount = function () {
    on(App.el('fromStart'), 'click', function () {
      App.book('panic-habib').page = 0;
      App.save();
      go('#/reader/panic-habib');
    });
  };
})();
