/* سكينة — علاج نوبة الهلع : core */
(function () {
  'use strict';

  var App = window.App = {};
  var KEY = 'sakina.v1';

  var DEFAULT = {
    done: [],
    records: {},
    assessments: [],
    log: [],
    relapse: {},
    exposure: { state: '', ts: 0 },
    reminder: { on: false, hour: 20, minute: 0, lastShown: '' },
    books: {}
  };

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT));
      var o = JSON.parse(raw);
      for (var k in DEFAULT) if (!(k in o)) o[k] = JSON.parse(JSON.stringify(DEFAULT[k]));
      return o;
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT));
    }
  }

  var state = load();

  App.state = state;
  App.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  };
  App.reset = function () {
    state = JSON.parse(JSON.stringify(DEFAULT));
    App.state = state;
    App.save();
  };

  /* ---------- store helpers (mirror the Android app) ---------- */
  App.isDone = function (n) { return state.done.indexOf(n) !== -1; };
  App.setDone = function (n, on) {
    var i = state.done.indexOf(n);
    if (on && i === -1) state.done.push(n);
    if (!on && i !== -1) state.done.splice(i, 1);
    state.done.sort(function (a, b) { return a - b; });
    App.save();
  };
  App.doneCount = function () { return state.done.length; };
  App.percent = function () { return Math.round(state.done.length * 100 / 56); };
  App.currentDay = function () {
    for (var i = 1; i <= 56; i++) if (!App.isDone(i)) return i;
    return 56;
  };
  App.record = function (n) { return state.records[String(n)] || ''; };
  App.setRecord = function (n, t) { state.records[String(n)] = t; App.save(); };

  App.lastAssessment = function () {
    return state.assessments.length ? state.assessments[state.assessments.length - 1] : null;
  };
  App.firstAssessment = function () {
    return state.assessments.length ? state.assessments[0] : null;
  };

  App.logSorted = function () {
    return state.log.slice().sort(function (a, b) { return b.ts - a.ts; });
  };
  App.findLog = function (id) {
    for (var i = 0; i < state.log.length; i++) if (state.log[i].id === id) return state.log[i];
    return null;
  };
  App.saveLog = function (e) {
    var i = -1;
    for (var k = 0; k < state.log.length; k++) if (state.log[k].id === e.id) i = k;
    if (i === -1) state.log.push(e); else state.log[i] = e;
    App.save();
  };
  App.deleteLog = function (id) {
    state.log = state.log.filter(function (e) { return e.id !== id; });
    App.save();
  };

  App.book = function (id) {
    if (!state.books[id]) state.books[id] = { page: 0, marks: [] };
    return state.books[id];
  };

  /* ---------- formatting ---------- */
  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو',
    'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var AR_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  App.fmtDate = function (ts) {
    var d = new Date(ts);
    return d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  };
  App.fmtDateTime = function (ts) {
    var d = new Date(ts);
    var h = d.getHours(), m = d.getMinutes();
    return App.fmtDate(ts) + ' — ' + (h < 10 ? '0' + h : h) + ':' + (m < 10 ? '0' + m : m);
  };
  App.fmtDay = function (ts) {
    var d = new Date(ts);
    return AR_DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  };
  App.todayKey = function () {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  };

  App.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* ---------- dom ---------- */
  App.el = function (id) { return document.getElementById(id); };
  App.h = function (html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstElementChild;
  };
  App.toast = function (msg) {
    var t = App.el('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(App._toastT);
    App._toastT = setTimeout(function () { t.classList.remove('show'); }, 2200);
  };
  App.paras = function (text) {
    if (!text) return '';
    return String(text).split('\n\n').map(function (p) {
      return '<p>' + App.esc(p).replace(/\n/g, '<br>') + '</p>';
    }).join('');
  };
  App.steps = function (text) {
    if (!text) return '';
    var lines = String(text).split('\n').filter(function (l) { return l.trim(); })
      .map(function (l) { return l.trim(); });
    return '<ul class="steps">' + lines.map(function (l) {
      var numbered = /^[0-9\u0660-\u0669]+[)\u002e]/.test(l);
      return '<li' + (numbered ? ' class="plain"' : '') + '>' + App.esc(l) + '</li>';
    }).join('') + '</ul>';
  };
  App.card = function (inner, cls) {
    return '<section class="card ' + (cls || '') + '">' + inner + '</section>';
  };

  /* ---------- data ---------- */
  App.data = {};
  App.loadData = function () {
    var files = ['days', 'lessons', 'assessment', 'emergency', 'booktext'];
    return Promise.all(files.map(function (f) {
      var url = f === 'booktext' ? 'data/book_panic_text.json' : 'data/' + f + '.json';
      return fetch(url).then(function (r) { return r.json(); }).then(function (j) { App.data[f] = j; });
    })).then(function () {
      App.data.book = {
        id: 'panic-habib',
        title: 'نوبة الهلع',
        author: 'أ.د. طارق علي الحبيب',
        sub: 'بروفسور واستشاري الطب النفسي',
        note: 'عرض تقديمي في 88 صفحة',
        pages: 88,
        cover: 'book/cover.jpg',
        pageUrl: function (n) { return 'book/p-' + (n < 10 ? '0' + n : n) + '.jpg'; }
      };
    });
  };

  App.day = function (n) {
    var d = App.data.days.days;
    for (var i = 0; i < d.length; i++) if (d[i].n === n) return d[i];
    return null;
  };
  App.week = function (n) {
    var w = App.data.days.weeks;
    for (var i = 0; i < w.length; i++) if (w[i].n === n) return w[i];
    return null;
  };
  App.weekDays = function (n) {
    return App.data.days.days.filter(function (d) { return d.week === n; });
  };
  App.lesson = function (id) {
    var l = App.data.lessons;
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  };

  /* ---------- assessment scoring (same arithmetic as the app) ---------- */
  App.score = function (answers, triggers) {
    var def = App.data.assessment, out = {}, red = false;
    def.sections.forEach(function (sec) {
      if (sec.kind === 'multi') return;
      var maxPer = sec.kind === 'number' ? (sec.max || 10)
        : sec.kind === 'yesno' ? 1
        : Math.max(1, (sec.scale ? sec.scale.length : 4) - 1);
      var sum = 0;
      sec.items.forEach(function (it) {
        var v = answers[it.id] || 0;
        sum += v;
        if (sec.id === 'medical' && v === 1) red = true;
      });
      var max = maxPer * sec.items.length;
      out[sec.id] = max <= 0 ? 0 : Math.round(sum * 100 / max);
    });
    var total = Math.round(((out.freq || 0) + (out.severity || 0) + (out.avoid || 0) + (out.beliefs || 0)) / 4);
    return {
      ts: Date.now(), total: total,
      freq: out.freq || 0, severity: out.severity || 0, avoid: out.avoid || 0, beliefs: out.beliefs || 0,
      redFlags: red, triggers: triggers || []
    };
  };

  /* ---------- charts ---------- */
  App.charts = {};
  function canvas(id, w, h, cssW) {
    var c = App.el(id);
    if (!c) return null;
    var dpr = window.devicePixelRatio || 1;
    c.width = w * dpr; c.height = h * dpr;
    c.style.width = cssW || '100%'; c.style.maxWidth = '100%'; c.style.height = h + 'px';
    var ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);
    return { ctx: ctx, w: w, h: h };
  }

  App.charts.line = function (id, values, labels) {
    var c = canvas(id, 320, 170);
    if (!c) return;
    var ctx = c.ctx, w = c.w, h = c.h, padL = 26, padR = 8, padT = 10, padB = 22;
    var cw = w - padL - padR, ch = h - padT - padB;
    ctx.clearRect(0, 0, w, h);
    if (!values || values.length < 2) {
      ctx.fillStyle = '#6D726C'; ctx.font = '12px Tajawal, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('تحتاج تدوينتين على الأقل لعرض الخط', w / 2, h / 2);
      return;
    }
    ctx.strokeStyle = '#E3D9C5'; ctx.lineWidth = 1;
    for (var i = 0; i <= 2; i++) {
      var y = padT + ch * i / 2;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
    }
    ctx.fillStyle = '#6D726C'; ctx.font = '10px Tajawal, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('10', padL - 4, padT + 8);
    ctx.fillText('0', padL - 4, padT + ch + 4);
    var step = cw / (values.length - 1);
    ctx.beginPath();
    values.forEach(function (v, i2) {
      var x = padL + step * i2;
      var yy = padT + ch * (1 - Math.min(Math.max(v, 0), 10) / 10);
      if (i2 === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    });
    ctx.strokeStyle = '#1E5B54'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = '#1E5B54';
    values.forEach(function (v, i2) {
      var x = padL + step * i2;
      var yy = padT + ch * (1 - Math.min(Math.max(v, 0), 10) / 10);
      ctx.beginPath(); ctx.arc(x, yy, 2.6, 0, Math.PI * 2); ctx.fill();
    });
    if (labels && labels.length === values.length) {
      ctx.fillStyle = '#6D726C'; ctx.textAlign = 'center'; ctx.font = '9px Tajawal, sans-serif';
      var every = Math.max(1, Math.floor(values.length / 4));
      labels.forEach(function (lab, i3) {
        if (i3 % every !== 0) return;
        ctx.fillText(lab, padL + step * i3, h - 6);
      });
    }
  };

  App.charts.bars = function (id, values, labels) {
    var c = canvas(id, 320, 150);
    if (!c) return;
    var ctx = c.ctx, w = c.w, h = c.h, padB = 22, padT = 12;
    var ch = h - padB - padT;
    ctx.clearRect(0, 0, w, h);
    if (!values || !values.length) {
      ctx.fillStyle = '#6D726C'; ctx.font = '12px Tajawal, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('لا توجد بيانات بعد', w / 2, h / 2);
      return;
    }
    var max = 1;
    values.forEach(function (v) { if (v > max) max = v; });
    var slot = w / values.length;
    var bw = Math.min(slot * 0.5, 26);
    ctx.strokeStyle = '#E3D9C5';
    ctx.beginPath(); ctx.moveTo(0, padT + ch); ctx.lineTo(w, padT + ch); ctx.stroke();
    values.forEach(function (v, i) {
      var cx = slot * i + slot / 2;
      var bh = ch * v / max;
      ctx.fillStyle = v > 0 ? '#1E5B54' : '#D8E4E0';
      var x = cx - bw / 2, y = padT + ch - bh, r = 4;
      ctx.beginPath();
      ctx.moveTo(x, y + bh); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.lineTo(x + bw - r, y); ctx.quadraticCurveTo(x + bw, y, x + bw, y + r);
      ctx.lineTo(x + bw, y + bh); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6D726C'; ctx.textAlign = 'center'; ctx.font = '9px Tajawal, sans-serif';
      if (labels && labels[i] != null) ctx.fillText(String(labels[i]), cx, h - 6);
      if (v > 0) { ctx.fillStyle = '#1E5B54'; ctx.font = '10px Tajawal, sans-serif'; ctx.fillText(String(v), cx, y - 3); }
    });
  };

  App.charts.ring = function (id, percent) {
    var c = canvas(id, 110, 110, '110px');
    if (!c) return;
    var ctx = c.ctx, w = c.w, h = c.h, r = Math.min(w, h) / 2 - 8;
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 10; ctx.strokeStyle = '#E7DFCE';
    ctx.beginPath(); ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#1E5B54'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(w / 2, h / 2, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * percent / 100); ctx.stroke();
    ctx.fillStyle = '#23302E'; ctx.textAlign = 'center'; ctx.font = 'bold 20px Tajawal, sans-serif';
    ctx.fillText(percent + '٪', w / 2, h / 2 + 7);
  };

  App.progressBar = function (pct) {
    return '<div class="bar"><span style="width:' + Math.max(0, Math.min(100, pct)) + '%"></span></div>';
  };
})();
