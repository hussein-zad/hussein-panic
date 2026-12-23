/* سكينة — router + shell */
(function () {
  'use strict';
  var App = window.App;
  var V = App.views;

  var ROUTES = [
    [/^#\/home$/, 'home', 'سكينة', V.home, null, null],
    [/^#\/program$/, 'program', 'البرنامج', V.program, null, null],
    [/^#\/day\/(\d+)$/, 'day', 'يوم', V.day, V.dayMount, null],
    [/^#\/gate$/, 'gate', 'بوابة السلامة', V.gate, V.gateMount, null],
    [/^#\/lessons$/, 'lessons', 'الدروس', V.lessons, null, null],
    [/^#\/lesson\/([\w-]+)$/, 'lesson', 'درس', V.lesson, null, null],
    [/^#\/assessment$/, 'assessment', 'التقييم', V.assessment, V.assessmentMount, null],
    [/^#\/result$/, 'result', 'النتيجة', V.result, null, null],
    [/^#\/log$/, 'log', 'السجل اليومي', V.log, V.logMount, null],
    [/^#\/log\/new$/, 'logForm', 'تدوينة', V.logForm, V.logFormMount, null],
    [/^#\/log\/edit\/([\w-]+)$/, 'logForm', 'تدوينة', V.logForm, V.logFormMount, null],
    [/^#\/charts$/, 'charts', 'الرسوم', V.charts, V.chartsMount, null],
    [/^#\/audio$/, 'audio', 'التمارين الصوتية', V.audio, V.audioMount, null],
    [/^#\/emergency$/, 'emergency', 'مساعدة عاجلة', V.emergency, V.emergencyMount, null],
    [/^#\/relapse$/, 'relapse', 'الوقاية من الانتكاس', V.relapse, V.relapseMount, null],
    [/^#\/settings$/, 'settings', 'التذكير والإعدادات', V.settings, V.settingsMount, null],
    [/^#\/about$/, 'about', 'عن التطبيق', V.about, null, null],
    [/^#\/more$/, 'more', 'المزيد', V.more, null, null],
    [/^#\/library$/, 'library', 'المكتبة', V.library, null, null],
    [/^#\/book\/([\w-]+)$/, 'book', 'الكتاب', V.book, V.bookMount, null],
    [/^#\/reader\/([\w-]+)$/, 'reader', 'قراءة', V.reader, V.readerMount, V.readerUnmount],
    [/^#\/search\/([\w-]+)$/, 'search', 'بحث في الكتاب', V.search, V.searchMount, null],
    [/^#\/bookmarks\/([\w-]+)$/, 'bookmarks', 'العلامات', V.bookmarks, V.bookmarksMount, null]
  ];

  var NAV = [
    ['الرئيسية', '#/home', ['home']],
    ['البرنامج', '#/program', ['program', 'day', 'gate', 'lessons', 'lesson']],
    ['المكتبة', '#/library', ['library', 'book', 'reader', 'search', 'bookmarks']],
    ['السجل', '#/log', ['log', 'logForm']],
    ['الرسوم', '#/charts', ['charts']],
    ['المزيد', '#/more', ['more', 'assessment', 'result', 'audio', 'relapse', 'settings', 'about', 'emergency']]
  ];

  var current = { unmount: null, name: '' };

  App.render = function () {
    var hash = location.hash || '#/home';
    var match = null, params = [];
    for (var i = 0; i < ROUTES.length; i++) {
      var m = hash.match(ROUTES[i][0]);
      if (m) { match = ROUTES[i]; params = m.slice(1); break; }
    }
    if (!match) {
      location.hash = '#/home';
      return;
    }
    if (current.unmount) { try { current.unmount(); } catch (e) {} }
    current = { unmount: match[5], name: match[1] };

    var title = match[2];
    if (match[1] === 'day') title = 'يوم ' + params[0];
    App.el('hdrTitle').textContent = title;

    var back = App.el('backBtn');
    back.style.visibility = (match[1] === 'home') ? 'hidden' : 'visible';

    App.el('main').innerHTML = match[3](params);
    window.scrollTo(0, 0);
    App.buildNav(match[1]);
    if (match[4]) { try { match[4](params); } catch (e) { console.error(e); } }
    App.checkReminder();
  };

  App.buildNav = function (name) {
    var nav = App.el('nav');
    nav.innerHTML = NAV.map(function (item) {
      var active = item[2].indexOf(name) !== -1;
      return '<a class="navitem' + (active ? ' active' : '') + '" href="' + item[1] + '">' +
        '<span class="dot"></span><span class="navlabel">' + item[0] + '</span></a>';
    }).join('');
  };

  /* in-app daily reminder (no push) */
  App.checkReminder = function () {
    var r = App.state.reminder;
    var banner = App.el('reminderBanner');
    if (!banner) return;
    if (!r.on) { banner.hidden = true; return; }
    var now = new Date();
    var mins = now.getHours() * 60 + now.getMinutes();
    var target = r.hour * 60 + r.minute;
    var today = App.todayKey();
    if (mins >= target && r.lastShown !== today) {
      banner.hidden = false;
      App.el('reminderText').textContent = 'حان وقت تمرين اليوم وواجبه — يوم ' + App.currentDay();
      App.el('reminderOpen').setAttribute('href', '#/day/' + App.currentDay());
      r.lastShown = today;
      App.save();
    } else {
      banner.hidden = true;
    }
  };

  function boot() {
    App.el('backBtn').addEventListener('click', function () { history.back(); });
    App.el('reminderClose').addEventListener('click', function () {
      App.el('reminderBanner').hidden = true;
    });
    App.loadData().then(function () {
      if (!location.hash) location.hash = '#/home';
      window.addEventListener('hashchange', App.render);
      App.render();
    }).catch(function (e) {
      App.el('main').innerHTML = '<div class="card"><p>تعذّر تحميل محتوى التطبيق. أعد تحميل الصفحة.</p></div>';
      console.error(e);
    });

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () {});
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
