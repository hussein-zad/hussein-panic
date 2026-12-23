/* سكينة — library reader, search, bookmarks */
(function () {
  'use strict';
  var App = window.App;
  var V = App.views;
  var esc = App.esc;

  function on(el, ev, fn) { if (el) el.addEventListener(ev, fn); }
  function go(hash) { location.hash = hash; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function bookState() {
    var b = App.data.book;
    var st = App.book(b.id);
    if (st.page >= b.pages) st.page = b.pages - 1;
    if (st.page < 0) st.page = 0;
    return st;
  }

  /* ---------- reader ---------- */
  V.reader = function (p) {
    var b = App.data.book;
    var st = bookState();
    var page = st.page;
    var marked = st.marks.indexOf(page) !== -1;
    return App.card(
      '<div class="row between">' +
        '<span class="b" id="pgLabel">صفحة ' + (page + 1) + ' من ' + b.pages + '</span>' +
        '<span class="row">' +
          '<button class="star" id="star" title="علامة">' + (marked ? '★' : '☆') + '</button>' +
          '<a class="link" href="#/search/' + b.id + '">بحث</a>' +
          '<a class="link" href="#/bookmarks/' + b.id + '">العلامات</a>' +
        '</span>' +
      '</div>' +
      '<div class="pagewrap"><img id="pageImg" src="' + b.pageUrl(page + 1) + '" alt="صفحة ' + (page + 1) + '"></div>' +
      '<input type="range" id="seek" min="1" max="' + b.pages + '" value="' + (page + 1) + '">' +
      '<div class="row between mt8">' +
        '<button class="btn mini" id="prev">‹ السابق</button>' +
        '<button class="btn mini" id="next">التالي ›</button>' +
      '</div>');
  };

  V.readerMount = function () {
    var b = App.data.book;
    var st = bookState();
    var img = App.el('pageImg');
    var label = App.el('pgLabel');
    var seek = App.el('seek');
    var star = App.el('star');

    function paint(n, save) {
      if (n < 0) n = 0;
      if (n > b.pages - 1) n = b.pages - 1;
      st.page = n;
      if (save) App.save();
      img.src = b.pageUrl(n + 1);
      label.textContent = 'صفحة ' + (n + 1) + ' من ' + b.pages;
      seek.value = n + 1;
      star.textContent = st.marks.indexOf(n) !== -1 ? '★' : '☆';
      star.classList.toggle('on', st.marks.indexOf(n) !== -1);
      if (n + 1 < b.pages) {
        var pre = new Image();
        pre.src = b.pageUrl(n + 2);
      }
    }

    paint(st.page, false);

    on(App.el('prev'), 'click', function () { paint(st.page - 1, true); });
    on(App.el('next'), 'click', function () { paint(st.page + 1, true); });
    on(seek, 'change', function () { paint(parseInt(seek.value, 10) - 1, true); });
    on(seek, 'input', function () { label.textContent = 'صفحة ' + seek.value + ' من ' + b.pages; });
    on(star, 'click', function () {
      var i = st.marks.indexOf(st.page);
      if (i === -1) { st.marks.push(st.page); App.toast('أُضيفت علامة على صفحة ' + (st.page + 1)); }
      else { st.marks.splice(i, 1); App.toast('أُزيلت العلامة'); }
      App.save();
      paint(st.page, false);
    });

    // keyboard navigation
    document.onkeydown = function (e) {
      if (e.key === 'ArrowLeft') paint(st.page + 1, true);
      if (e.key === 'ArrowRight') paint(st.page - 1, true);
    };
  };

  V.readerUnmount = function () { document.onkeydown = null; };

  /* ---------- search ---------- */
  function normalize(s) {
    if (!s) return '';
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i), c = s.charCodeAt(i);
      if (c >= 0x064B && c <= 0x065F) continue;
      if (c === 0x0670) continue;
      if (c === 0x0640) { out += ' '; continue; }
      if (ch === 'أ' || ch === 'إ' || ch === 'آ') ch = 'ا';
      else if (ch === 'ى') ch = 'ي';
      else if (ch === 'ة') ch = 'ه';
      else if (ch === 'ؤ') ch = 'و';
      else if (ch === 'ئ') ch = 'ي';
      var ok = (ch >= '\u0621' && ch <= '\u064A') || (ch >= '0' && ch <= '9') ||
        (ch >= 'A' && ch <= 'Z') || (ch >= 'a' && ch <= 'z') || ch === ' ';
      out += ok ? ch : ' ';
    }
    return out.replace(/\s+/g, ' ').trim();
  }

  function snippetFor(text, words) {
    var lines = String(text).split('\n');
    for (var i = 0; i < lines.length; i++) {
      var nl = normalize(lines[i]);
      for (var j = 0; j < words.length; j++) {
        if (words[j].length < 2) continue;
        if (nl.indexOf(words[j]) !== -1) {
          var s = lines[i].trim();
          return s.length > 110 ? s.slice(0, 110) + '…' : s;
        }
      }
    }
    var t = String(text).trim();
    return t.length > 110 ? t.slice(0, 110) + '…' : t;
  }

  V.search = function () {
    var b = App.data.book;
    return App.card('<h1>بحث في الكتاب</h1>' +
      '<p class="small muted">اكتب كلمة أو أكثر. البحث يعمل داخل نص الكتاب، ويظهر رقم الصفحة.</p>' +
      '<input type="search" id="q" placeholder="مثال: العلاج السلوكي">' +
      '<button class="btn primary mt10" id="runSearch">ابحث</button>') +
      '<div id="results"></div>' +
      App.card('<a class="btn ghost" href="#/book/' + b.id + '">رجوع إلى الكتاب</a>');
  };

  V.searchMount = function () {
    var b = App.data.book;
    var pages = App.data.booktext.pages;
    function run() {
      var q = App.el('q').value.trim();
      var box = App.el('results');
      box.innerHTML = '';
      var norm = normalize(q);
      if (norm.length < 2) {
        box.innerHTML = App.card('<p class="small muted">اكتب كلمتين على الأقل.</p>');
        return;
      }
      var words = norm.split(' ');
      var hits = [];
      for (var i = 0; i < pages.length && hits.length < 40; i++) {
        var txt = pages[i] || '';
        if (!txt) continue;
        var nt = normalize(txt), all = true;
        for (var j = 0; j < words.length; j++) {
          if (words[j].length < 2) continue;
          if (nt.indexOf(words[j]) === -1) { all = false; break; }
        }
        if (all) hits.push({ page: i, snippet: snippetFor(txt, words) });
      }
      if (!hits.length) {
        box.innerHTML = App.card('<p>لا توجد نتائج مطابقة. جرّب كلمة أقصر، أو كلمة واحدة من الجملة.</p>');
        return;
      }
      box.innerHTML = '<p class="small muted center">النتائج: ' + hits.length + '</p>' + hits.map(function (h) {
        return '<a class="card linkcard" href="#/reader/' + b.id + '" data-page="' + h.page + '">' +
          '<span class="col"><span class="teal b">صفحة ' + (h.page + 1) + '</span>' +
          '<span class="small">' + esc(h.snippet) + '</span></span></a>';
      }).join('');
      box.querySelectorAll('[data-page]').forEach(function (a) {
        a.addEventListener('click', function (ev) {
          ev.preventDefault();
          App.book(b.id).page = parseInt(a.getAttribute('data-page'), 10);
          App.save();
          go('#/reader/' + b.id);
        });
      });
    }
    on(App.el('runSearch'), 'click', run);
    on(App.el('q'), 'keydown', function (e) { if (e.key === 'Enter') run(); });
  };

  /* ---------- bookmarks ---------- */
  V.bookmarks = function () {
    var b = App.data.book;
    var st = bookState();
    var marks = st.marks.slice().sort(function (a, b2) { return a - b2; });
    var html = App.card('<h1>العلامات</h1><div class="small muted">علاماتك في «' + esc(b.title) + '»: ' + marks.length + '</div>');
    if (!marks.length) {
      html += App.card('<p>لا توجد علامات بعد. أثناء القراءة اضغط النجمة ★ في أعلى الصفحة لوضع علامة.</p>');
    }
    marks.forEach(function (pg) {
      var txt = (App.data.booktext.pages[pg] || '').replace(/\n/g, ' ');
      if (txt.length > 130) txt = txt.slice(0, 130) + '…';
      if (!txt.trim()) txt = 'صفحة بدون نص قابل للاستخراج';
      html += '<div class="card"><div class="row between"><a class="teal b" href="#/reader/' + b.id + '" data-open="' + pg + '">صفحة ' + (pg + 1) + '</a>' +
        '<button class="link danger" data-del="' + pg + '">حذف</button></div>' +
        '<div class="muted small mt6">' + esc(txt) + '</div></div>';
    });
    html += App.card('<a class="btn primary" href="#/reader/' + b.id + '">افتح الكتاب</a>');
    return html;
  };

  V.bookmarksMount = function () {
    var b = App.data.book;
    var st = bookState();
    document.querySelectorAll('[data-open]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        st.page = parseInt(a.getAttribute('data-open'), 10);
        App.save();
        go('#/reader/' + b.id);
      });
    });
    document.querySelectorAll('[data-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pg = parseInt(btn.getAttribute('data-del'), 10);
        var i = st.marks.indexOf(pg);
        if (i !== -1) st.marks.splice(i, 1);
        App.save();
        App.toast('أُزيلت العلامة');
        App.render();
      });
    });
  };
})();
