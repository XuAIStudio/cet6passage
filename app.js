(function () {
  'use strict';

  /* ---------------- 工具 ---------------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var DAY = 86400000;
  var now = function () { return Date.now(); };

  var I = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4-4"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    checkc: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.7 7.7-5.5 5.5a1 1 0 0 1-1.4 0l-2.5-2.5a1 1 0 1 1 1.4-1.4l1.8 1.8 4.8-4.8a1 1 0 1 1 1.4 1.4Z"/></svg>',
    vol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    aa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2.5 18 4.5-12 4.5 12M4 14h6"/><path d="M14.5 11.2c.6-.9 1.6-1.4 2.8-1.4 1.9 0 3.2 1.1 3.2 3V18M20.5 14.6c-.9-.4-1.9-.5-2.8-.5-1.8 0-3.2.8-3.2 2.1 0 1.2 1 1.9 2.3 1.9 1.7 0 3.7-1 3.7-3.5"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7.5c-1.6-1.6-4.2-2.5-8-2.5v13c3.8 0 6.4.9 8 2.5 1.6-1.6 4.2-2.5 8-2.5V5c-3.8 0-6.4.9-8 2.5Z"/><path d="M12 7.5v13"/></svg>',
    mark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 21 12 17 6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2Z"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" stroke-width="2.6"/></svg>',
    logo: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#2c6a55"/><rect x="8" y="9" width="16" height="2.4" rx="1.2" fill="#f4efe4"/><rect x="8" y="14.8" width="5" height="2.4" rx="1.2" fill="#f4efe4"/><rect x="14.6" y="13.6" width="9.4" height="4.8" rx="1.4" fill="#f1cf6b"/><rect x="8" y="20.6" width="11" height="2.4" rx="1.2" fill="#f4efe4"/></svg>'
  };

  /* ---------------- 存储 ---------------- */
  var KEY = 'cet6passage.v1';
  var DEF_SET = { size: 2, theme: 'auto', gloss: 'tap', trans: 'tap', level: 'b1' };
  function blank() { return { known: {}, book: {}, prog: {}, last: null, set: Object.assign({}, DEF_SET) }; }
  var S = (function () {
    var d = blank();
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw && typeof raw === 'object') {
        d = Object.assign(d, raw);
        d.set = Object.assign({}, DEF_SET, raw.set || {});
      }
    } catch (e) { /* 隐私模式等读不了就用空记录 */ }
    return d;
  })();
  var saveT = 0;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }, 120);
  }
  window.addEventListener('pagehide', function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } });

  /* ---------------- 数据 ---------------- */
  var IDX = null, W = null, CH = {};
  function getJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }); }
  function chapter(n) { return CH[n] || (CH[n] = getJSON('data/ch' + n + '.json').catch(function (e) { delete CH[n]; throw e; })); }
  function chMeta(n) { return IDX.chapters[n - 1]; }

  // 词条的状态：0 生词、1 在生词本、2 认识
  function st(i) { return S.known[i] ? 2 : S.book[i] ? 1 : 0; }
  function lvClass(lv) { return lv[0] === 'A' ? 'lA' : lv === 'B1' ? 'lB1' : lv === 'B2' ? 'lB2' : 'lC'; }
  function isHard(lv) { return lv === 'B2' || lv[0] === 'C'; }
  function gloss1(zh) {
    var g = zh.replace(/（[^）]*）|\([^)]*\)/g, '').replace(/^(?:[a-z]+\.\s*)+/i, '').split(/[，,；;、]/)[0].trim();
    return g || zh;
  }
  function knownCount() { return Object.keys(S.known).length; }
  function bookIds() { return Object.keys(S.book).map(Number); }
  function dueIds() { var t = now(); return bookIds().filter(function (i) { return (S.book[i].due || 0) <= t; }); }
  function unknownIn(c) { var n = 0; for (var k = 0; k < c.words.length; k++) if (!S.known[c.words[k]]) n++; return n; }

  // 段落里的 [[原词|编号]]
  var RX = /\[\[([^|\]]+)\|(\d+)\]\]/g;
  function plain(en) { return en.replace(RX, '$1'); }
  function renderEn(en) {
    var out = '', last = 0, m;
    RX.lastIndex = 0;
    while ((m = RX.exec(en))) {
      out += esc(en.slice(last, m.index));
      var i = +m[2], w = W[i], s = st(i);
      var cls = 'w ' + lvClass(w.lv) + (isHard(w.lv) ? ' hard' : '') + (s === 2 ? ' known' : s === 1 ? ' book' : '');
      out += '<span class="' + cls + '" data-i="' + i + '" data-g="' + esc(gloss1(w.zh)) + '">' + esc(m[1]) + '</span>';
      last = RX.lastIndex;
    }
    return out + esc(en.slice(last));
  }
  // 取出含某词的那一句，词加粗
  function sentenceOf(en, wid) {
    var parts = en.replace(/([.!?]["”’)]?)\s+(?=["“(\[]?[A-Z0-9\[])/g, '$1\u0001').split('\u0001');
    var tag = '|' + wid + ']]', hit = parts.find(function (p) { return p.indexOf(tag) >= 0; }) || parts[0];
    var out = '', last = 0, m;
    RX.lastIndex = 0;
    while ((m = RX.exec(hit))) {
      out += esc(hit.slice(last, m.index));
      out += +m[2] === wid ? '<b>' + esc(m[1]) + '</b>' : esc(m[1]);
      last = RX.lastIndex;
    }
    return out + esc(hit.slice(last));
  }

  /* ---------------- 外观设置 ---------------- */
  var mqDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function applySet() {
    var h = document.documentElement, t = S.set.theme;
    if (t === 'auto') t = mqDark && mqDark.matches ? 'dark' : 'light';
    h.dataset.theme = t;
    h.dataset.size = S.set.size;
    var bg = getComputedStyle(h).getPropertyValue('--bg').trim();
    var meta = $('meta[name="theme-color"]:not([media])');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'theme-color'; document.head.appendChild(meta); }
    meta.content = bg;
    var art = $('.art');
    if (art) art.className = artClass();
  }
  if (mqDark && mqDark.addEventListener) mqDark.addEventListener('change', applySet);
  function artClass() {
    return 'art' + (S.set.gloss === 'all' ? ' g-all' : S.set.gloss === 'hard' ? ' g-hard' : '') +
      (S.set.level === 'b1' ? ' lv-b1' : S.set.level === 'b2' ? ' lv-b2' : '');
  }

  /* ---------------- 外壳 ---------------- */
  var app = $('#app');
  app.innerHTML =
    '<header class="bar" id="bar"></header>' +
    '<main id="main"></main>' +
    '<nav class="tabs" id="tabs" aria-label="主导航"></nav>' +
    '<div class="sheet-wrap" id="sheet" hidden><div class="scrim"></div><section class="sheet" role="dialog" aria-modal="true"><div class="grab"></div><div class="sheet-body"></div></section></div>' +
    '<div class="toast" id="toast" role="status" aria-live="polite"></div>';
  var bar = $('#bar'), main = $('#main'), tabs = $('#tabs');

  var TABS = [['#/', '阅读', I.book, 'home'], ['#/book', '生词本', I.mark, 'book'], ['#/words', '词表', I.list, 'words']];
  function tabsHTML(cur, top) {
    return TABS.map(function (t) {
      var badge = '';
      if (!top && t[3] === 'book') { var d = dueIds().length; if (d) badge = '<span class="badge num">' + (d > 99 ? '99+' : d) + '</span>'; }
      return '<a href="' + t[0] + '" class="' + (t[3] === cur ? 'on' : '') + '"' + (t[3] === cur ? ' aria-current="page"' : '') + '>' + (top ? '' : t[2]) + '<span>' + t[1] + '</span>' + badge + '</a>';
    }).join('');
  }
  function setBar(opt) {
    var h = '<div class="bar-in' + (opt.back ? ' has-back' : '') + '">';
    if (opt.back) h += '<a class="ib" href="' + opt.back + '" data-back aria-label="返回">' + I.back + '</a>';
    if (opt.brand) h += '<a class="brand" href="#/">' + I.logo + '<span>六级长文</span></a><nav class="toptabs">' + tabsHTML(opt.tab, true) + '</nav>';
    if (opt.title != null) h += '<div class="bar-title' + (opt.fade ? ' fade' : '') + '">' + esc(opt.title) + '</div>';
    h += (opt.right || '') + '</div>';
    if (opt.progress) h += '<div class="readbar" id="readbar"></div>';
    bar.innerHTML = h;
    document.body.classList.toggle('no-tabs', !opt.tab);
    tabs.innerHTML = opt.tab ? tabsHTML(opt.tab, false) : '';
  }
  function view(html, cls) {
    main.innerHTML = '<div class="view enter' + (cls ? ' ' + cls : '') + '">' + html + '</div>';
    return main.firstChild;
  }
  window.addEventListener('scroll', function () { bar.classList.toggle('scrolled', window.scrollY > 4); }, { passive: true });
  var stack = [];
  bar.addEventListener('click', function (e) {
    var a = e.target.closest('[data-back]');
    if (a && stack.length > 1) { e.preventDefault(); history.back(); }
  });

  /* ---------------- 弹层 ---------------- */
  var sheet = $('#sheet'), sheetBody = $('.sheet-body', sheet), sheetEl = $('.sheet', sheet), onSheetClose = null, lastFocus = null;
  function openSheet(html, onClose) {
    if (onSheetClose) { var f = onSheetClose; onSheetClose = null; f(); }
    sheetBody.innerHTML = html;
    sheetBody.scrollTop = 0;
    onSheetClose = onClose || null;
    if (sheet.hidden) {
      lastFocus = document.activeElement;
      sheet.hidden = false;
      sheetEl.style.transform = '';
      requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add('open'); }); });
    }
    sheetEl.setAttribute('tabindex', '-1');
    setTimeout(function () { try { sheetEl.focus({ preventScroll: true }); } catch (e) { } }, 60);
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.classList.remove('open');
    sheetEl.style.transform = '';
    if (onSheetClose) { var f = onSheetClose; onSheetClose = null; f(); }
    setTimeout(function () { if (!sheet.classList.contains('open')) sheet.hidden = true; }, 280);
    if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) { }
  }
  $('.scrim', sheet).addEventListener('click', closeSheet);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  // 下拉关闭
  (function () {
    var y0 = null, dy = 0, grab = $('.grab', sheet);
    function start(e) { if (e.target === grab || sheetBody.scrollTop <= 0) { y0 = e.touches[0].clientY; dy = 0; } }
    sheetEl.addEventListener('touchstart', start, { passive: true });
    sheetEl.addEventListener('touchmove', function (e) {
      if (y0 == null) return;
      dy = e.touches[0].clientY - y0;
      if (dy > 0) { sheetEl.classList.add('drag'); sheetEl.style.transform = 'translateY(' + dy + 'px)'; }
      else if (sheetBody.scrollTop > 0) { y0 = null; }
    }, { passive: true });
    sheetEl.addEventListener('touchend', function () {
      if (y0 == null) return;
      sheetEl.classList.remove('drag');
      if (dy > 90) closeSheet(); else sheetEl.style.transform = '';
      y0 = null;
    });
  })();

  var toastEl = $('#toast'), toastT = 0;
  function toast(msg, undo) {
    toastEl.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button type="button">撤销</button>' : '');
    if (undo) $('button', toastEl).onclick = function () { undo(); hideToast(); };
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(hideToast, undo ? 4000 : 2000);
  }
  function hideToast() { toastEl.classList.remove('on'); }

  /* ---------------- 发音 ---------------- */
  var audio = null;
  function say(word, btn, quiet) {
    try {
      if (audio) audio.pause();
      audio = new Audio('https://dict.youdao.com/dictvoice?audio=' + encodeURIComponent(word) + '&type=2');
      if (btn) { btn.classList.add('playing'); audio.onended = audio.onerror = audio.onpause = function () { btn.classList.remove('playing'); }; }
      var p = audio.play();
      if (p && p.catch) p.catch(function () { if (btn) btn.classList.remove('playing'); if (!quiet) tts(word); });
    } catch (e) { if (!quiet) tts(word); }
  }
  function tts(text) {
    if (!window.speechSynthesis) return;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = 0.9;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }

  /* ---------------- 记词动作 ---------------- */
  function setState(i, s, from) {
    var prev = { known: S.known[i], book: S.book[i] };
    delete S.known[i]; delete S.book[i];
    if (s === 2) S.known[i] = now();
    if (s === 1) S.book[i] = { added: now(), due: now(), ivl: 0, ease: 2.5, reps: 0, from: from || null };
    save(); paintWord(i);
    return function undo() {
      delete S.known[i]; delete S.book[i];
      if (prev.known) S.known[i] = prev.known;
      if (prev.book) S.book[i] = prev.book;
      save(); paintWord(i); refreshCounts();
    };
  }
  function paintWord(i) {
    var s = st(i);
    $$('.w[data-i="' + i + '"]').forEach(function (el) {
      el.classList.toggle('known', s === 2);
      el.classList.toggle('book', s === 1);
    });
    refreshCounts();
  }
  function refreshCounts() {
    var cur = tabs.querySelector('a.on');
    if (tabs.innerHTML) tabs.innerHTML = tabsHTML(cur ? TABS.find(function (t) { return t[0] === cur.getAttribute('href'); })[3] : null, false);
    var r = $('#endrest'); if (r && curReader) updateEnd();
  }

  /* ---------------- 单词卡 ---------------- */
  function wordSheet(i, ctx) {
    var w = W[i], s = st(i);
    var surf = ctx && ctx.surface;
    var lemma = surf && surf.toLowerCase() !== w.w.toLowerCase() ? surf : null;
    var h = '<div class="wd-h"><div><div class="wd-w">' + esc(lemma || w.w) + '</div>' +
      '<div class="wd-p">' + (w.p && !lemma ? '<span class="wd-ipa">/' + esc(w.p) + '/</span>' : '') + '<span class="lv">' + w.lv + '</span></div></div>' +
      '<button class="say" type="button" aria-label="发音">' + I.vol + '</button></div>';
    if (lemma) h += '<div class="wd-lemma">原形 <b>' + esc(w.w) + '</b>' + (w.p ? '　<span class="wd-ipa">/' + esc(w.p) + '/</span>' : '') + '</div>';
    h += '<div class="wd-zh">' + esc(w.zh) + '</div>';
    h += '<div class="wd-ex" id="wdex" hidden></div>';
    h += '<div class="wd-act">';
    if (s === 0) h += '<div class="btns"><button class="btn" data-a="known">认识</button><button class="btn pri" data-a="book">加入生词本</button></div>';
    if (s === 1) h += '<div class="btns"><button class="btn" data-a="unbook">移出生词本</button><button class="btn pri" data-a="known">已经记住了</button></div>';
    if (s === 2) h += '<div class="btns"><button class="btn" data-a="unknown">其实不认识</button><button class="btn pri" data-a="book">加入生词本</button></div>';
    if (ctx && ctx.jump) h += '<button class="btn block" style="margin-top:10px" data-a="jump">去原文看看</button>';
    h += '</div>';
    if (s === 2) h += '<div class="wd-state">' + I.check + '<span>已标为认识</span></div>';
    if (s === 1) h += '<div class="wd-state"><span>在生词本里</span></div>';

    openSheet(h, function () { $$('.w.sel').forEach(function (e) { e.classList.remove('sel'); }); });
    var sayBtn = $('.say', sheetBody);
    sayBtn.onclick = function () { say(w.w, sayBtn); };
    $$('[data-a]', sheetBody).forEach(function (b) {
      b.onclick = function () {
        var a = b.dataset.a, undo;
        if (a === 'jump') { closeSheet(); var o = w.o[0]; location.hash = '#/read/' + o[0] + '/' + o[1] + '/' + i; return; }
        if (a === 'known') { undo = setState(i, 2); toast('已标为认识', undo); }
        if (a === 'book') { undo = setState(i, 1, ctx && ctx.from); toast('已加入生词本', undo); }
        if (a === 'unbook' || a === 'unknown') { undo = setState(i, 0); toast(a === 'unbook' ? '已移出生词本' : '已改回生词', undo); }
        closeSheet();
        if (ctx && ctx.after) ctx.after();
      };
    });
    // 别的章节里的例句
    var here = ctx && ctx.from ? ctx.from[0] : 0;
    var picks = [], seen = {};
    w.o.forEach(function (o) { if (o[0] !== here && !seen[o[0]] && picks.length < 2) { seen[o[0]] = 1; picks.push(o); } });
    if (!picks.length && !here) picks = w.o.slice(0, 1);
    if (picks.length) {
      Promise.all(picks.map(function (o) { return chapter(o[0]); })).then(function (chs) {
        var box = $('#wdex', sheetBody); if (!box) return;
        var hh = '<div class="wd-ex-k"><span>' + (here ? '在别的章节' : '例句') + '</span><span class="num">全书出现 ' + w.c + ' 次</span></div>';
        picks.forEach(function (o, k) {
          var b = chs[k].blocks[o[1]];
          hh += '<a class="ex" href="#/read/' + o[0] + '/' + o[1] + '/' + i + '"><p>' + sentenceOf(b.en, i) + '</p><small>第 ' + o[0] + ' 章　' + esc(chMeta(o[0]).title) + '</small></a>';
        });
        box.innerHTML = hh; box.hidden = false;
        $$('.ex', box).forEach(function (a) { a.addEventListener('click', function () { closeSheet(); }); });
      }).catch(function () { });
    }
  }

  /* ---------------- 设置 ---------------- */
  function seg(key, opts) {
    return '<div class="seg" role="radiogroup">' + opts.map(function (o) {
      var on = String(S.set[key]) === String(o[0]);
      return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-k="' + key + '" data-v="' + o[0] + '">' + o[1] + '</button>';
    }).join('') + '</div>';
  }
  function settingsSheet(full) {
    var h = '<div class="set-h">阅读设置</div>' +
      '<div class="set-row"><div class="set-k">字号</div>' + seg('size', [[1, '<span class="size-a" style="font-size:13px">A</span>'], [2, '<span class="size-a" style="font-size:16px">A</span>'], [3, '<span class="size-a" style="font-size:19px">A</span>'], [4, '<span class="size-a" style="font-size:22px">A</span>']]) + '</div>' +
      '<div class="set-row"><div class="set-k">背景</div>' + seg('theme', [['auto', '跟随系统'], ['light', '<i class="sw" style="background:#faf8f4"></i>白'], ['sepia', '<i class="sw" style="background:#f4ecdb"></i>护眼'], ['dark', '<i class="sw" style="background:#1b1e1c"></i>夜间']]) + '</div>' +
      '<div class="set-row"><div class="set-k">单词释义</div>' + seg('gloss', [['tap', '点词再看'], ['hard', '难词标在上方'], ['all', '全部标在上方']]) + '</div>' +
      '<div class="set-row"><div class="set-k">中文翻译</div>' + seg('trans', [['tap', '点“译”再看'], ['show', '一直显示']]) + '</div>' +
      '<div class="set-row"><div class="set-k">划线标出</div>' + seg('level', [['all', '全部 2140 词'], ['b1', 'B1 及以上'], ['b2', 'B2 及以上']]) + '</div>';
    if (full) h += '<div class="set-row"><div class="set-k">学习记录</div><div class="set-links">' +
      '<button class="btn sm" data-x="export">导出</button><button class="btn sm" data-x="import">导入</button><button class="btn sm" data-x="reset" style="color:var(--danger)">清空</button></div></div>';
    openSheet(h);
    sheetBody.addEventListener('click', onSet);
    function onSet(e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) {
        var k = b.dataset.k, v = b.dataset.v;
        S.set[k] = k === 'size' ? +v : v; save();
        $$('[data-k="' + k + '"]', sheetBody).forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
        applySet();
        if (k === 'trans' && curReader) $$('.p', main).forEach(function (p) { showZh(p, v === 'show'); });
      }
      if (b.dataset.x === 'export') exportData();
      if (b.dataset.x === 'import') importData();
      if (b.dataset.x === 'reset') {
        if (confirm('清空全部阅读进度、生词本和已认识的词？')) { var keep = S.set; Object.assign(S, blank()); S.set = keep; save(); closeSheet(); route(); toast('已清空'); }
      }
    }
    var prevClose = onSheetClose;
    onSheetClose = function () { sheetBody.removeEventListener('click', onSet); if (prevClose) prevClose(); };
  }
  function exportData() {
    var blob = new Blob([JSON.stringify({ app: 'cet6passage', v: 1, at: new Date().toISOString(), data: S })], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '六级长文学习记录_' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function importData() {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
    inp.onchange = function () {
      var f = inp.files[0]; if (!f) return;
      f.text().then(function (t) {
        var j = JSON.parse(t), d = j && j.data;
        if (!d || typeof d.known !== 'object' || typeof d.book !== 'object') throw new Error('bad');
        S.known = d.known; S.book = d.book; S.prog = d.prog || {}; S.last = d.last || null;
        save(); closeSheet(); route(); toast('已导入');
      }).catch(function () { toast('文件读不出来'); });
    };
    inp.click();
  }

  /* ---------------- 首页 ---------------- */
  function ring(p) {
    var r = 9, c = 2 * Math.PI * r;
    return '<svg class="ring" viewBox="0 0 24 24" width="20" height="20"><circle class="r0" cx="12" cy="12" r="' + r + '"/><circle class="r1" cx="12" cy="12" r="' + r + '" stroke-dasharray="' + (c * p).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg>';
  }
  function chRow(c) {
    var p = S.prog[c.n] || {}, u = unknownIn(c);
    var stt = p.done ? I.checkc : p.pct > 0.02 ? ring(p.pct) : '';
    return '<a class="ch' + (p.done ? ' done' : '') + '" href="#/read/' + c.n + '">' +
      '<span class="ch-n num">' + c.n + '</span>' +
      '<span class="ch-main"><span class="ch-t">' + esc(c.title) + '</span><span class="ch-m"><span>约 ' + c.min + ' 分钟</span><span class="num">' + (u ? '生词 ' + u : '生词都认识了') + '</span></span></span>' +
      '<span class="ch-s" aria-label="' + (p.done ? '已读完' : p.pct ? '读到 ' + Math.round(p.pct * 100) + '%' : '') + '">' + stt + '</span></a>';
  }
  function home() {
    setBar({ brand: true, tab: 'home', right: '<a class="ib" href="#/words?focus=1" aria-label="查词">' + I.search + '</a><button class="ib" id="setbtn" aria-label="设置">' + I.sliders + '</button>' });
    $('#setbtn').onclick = function () { settingsSheet(true); };
    var last = S.last && chMeta(S.last) ? S.last : 1, lp = S.prog[last] || {};
    if (lp.done && last < 41) { last = last + 1; lp = S.prog[last] || {}; }
    var lc = chMeta(last), started = !!S.last;
    var secName = lp.sec || lc.secs[0] || '';
    var pct = Math.round((lp.pct || 0) * 100);
    var k = knownCount(), due = dueIds().length, bk = bookIds().length;
    var h = '<div class="home-side">' +
      '<a class="card cont" href="#/read/' + last + '">' +
      '<div class="cont-k">' + (started ? '继续阅读' : '开始阅读') + '</div>' +
      '<div class="cont-n">第 ' + last + ' 章</div><div class="cont-t">' + esc(lc.title) + '</div>' +
      '<div class="cont-s">' + esc(secName) + '</div>' +
      '<div class="prog"><div class="prog-b"><i style="width:' + pct + '%"></i></div><span class="num">' + (pct ? pct + '%' : '约 ' + lc.min + ' 分钟') + '</span></div></a>' +
      '<div class="card stats">' +
      '<a class="stat" href="#/words?f=known"><b class="num">' + k + '<small>/ 2140</small></b><span>认识的词</span></a>' +
      '<a class="stat" href="#/book"><b class="num">' + bk + '</b><span>生词本</span></a>' +
      '<a class="stat' + (due ? ' due' : '') + '" href="' + (due ? '#/review' : '#/book') + '"><b class="num">' + due + '</b><span>待复习</span></a></div>' +
      '<div class="foot-links side-only"><a href="#/sources">资料来源 ' + IDX.sources.length + ' 条</a></div></div><div class="home-main">';
    var g0 = IDX.chapters.filter(function (c) { return c.group === 0; }), g1 = IDX.chapters.filter(function (c) { return c.group === 1; });
    var d0 = g0.filter(function (c) { return (S.prog[c.n] || {}).done; }).length, d1 = g1.filter(function (c) { return (S.prog[c.n] || {}).done; }).length;
    h += '<div class="h-sec"><span>主题篇</span><span class="num">' + d0 + ' / ' + g0.length + '</span></div><div class="card chs">' + g0.map(chRow).join('') + '</div>';
    h += '<div class="h-sec"><span>补充篇</span><span class="num">' + d1 + ' / ' + g1.length + '</span></div><div class="card chs">' + g1.map(chRow).join('') + '</div>';
    h += '<div class="foot-links main-only"><a href="#/sources">资料来源 ' + IDX.sources.length + ' 条</a></div></div>';
    view('<div class="home">' + h + '</div>', 'wide');
  }

  /* ---------------- 阅读页 ---------------- */
  var curReader = null;
  function showZh(p, on) {
    var zh = $('.zh', p), b = $('.pt[data-t="tr"]', p);
    if (!zh) return;
    zh.hidden = !on;
    if (b) { b.classList.toggle('on', on); b.setAttribute('aria-expanded', on); }
  }
  function reader(n, blk, wid) {
    n = +n;
    var c = chMeta(n);
    if (!c) { location.replace('#/'); return; }
    setBar({ back: '#/', title: '第 ' + n + ' 章　' + c.title, fade: true, progress: true, right: '<button class="ib" id="setbtn" aria-label="阅读设置">' + I.aa + '</button>' });
    $('#setbtn').onclick = function () { settingsSheet(false); };
    var v = view('<div class="loading"><div class="spin"></div></div>');
    var token = curReader = { n: n }, curData = null;
    chapter(n).then(function (data) {
      if (curReader !== token) return;
      var showTr = S.set.trans === 'show';
      var h = '<article class="' + artClass() + '"><header class="art-h"><div class="art-n">第 ' + n + ' 章</div><h1>' + esc(c.title) + '</h1>' +
        '<div class="art-m"><span>约 ' + c.min + ' 分钟</span><span class="num">' + c.paras + ' 段</span><span class="num">' + c.words.length + ' 个六级词</span></div></header>';
      data.blocks.forEach(function (b, k) {
        if (b.h) { h += '<h2 class="sec" data-b="' + k + '">' + esc(b.h) + '</h2>'; return; }
        h += '<div class="p ' + b.k + '" data-b="' + k + '"><p class="en" lang="en">' + renderEn(b.en) +
          (b.zh ? '<button class="pt' + (showTr ? ' on' : '') + '" data-t="tr" aria-expanded="' + showTr + '" aria-label="中文翻译">译</button>' : '') +
          (b.src ? '<button class="pt" data-t="src" aria-label="出处">出处</button>' : '') + '</p>' +
          (b.zh ? '<p class="zh"' + (showTr ? '' : ' hidden') + '>' + esc(b.zh) + '</p>' : '') + '</div>';
      });
      h += '</article><div class="end" id="end"></div>';
      v.innerHTML = h;
      curData = data;
      updateEnd();
      // 回到上次读到的地方
      var p = S.prog[n] || {}, target = blk != null ? +blk : p.done ? null : p.b;
      var el = target != null ? $('[data-b="' + target + '"]', v) : null;
      if (el && target > 0) window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - bar.offsetHeight - 12));
      else window.scrollTo(0, 0);
      if (el && wid != null) $$('.w[data-i="' + wid + '"]', el).forEach(function (w) { w.classList.add('flash'); });
      S.last = n;
      S.prog[n] = Object.assign({ pct: 0, b: 0 }, S.prog[n] || {});
      save();
      onScroll();
    }).catch(function () {
      v.innerHTML = '<div class="empty"><b>这一章没加载出来</b><p>检查一下网络再试</p><button class="btn sm" style="margin-top:16px" onclick="location.reload()">重新加载</button></div>';
    });

    v.addEventListener('click', function (e) {
      var w = e.target.closest('.w');
      if (w) {
        var i = +w.dataset.i, b = +w.closest('.p').dataset.b;
        $$('.w.sel').forEach(function (x) { x.classList.remove('sel'); });
        w.classList.add('sel');
        wordSheet(i, { surface: w.textContent, from: [n, b] });
        return;
      }
      var t = e.target.closest('.pt');
      if (t) {
        var p = t.closest('.p');
        if (t.dataset.t === 'tr') { var zh = $('.zh', p), on = zh.hidden; showZh(p, on); if (on) { zh.classList.remove('in'); void zh.offsetWidth; zh.classList.add('in'); } }
        if (t.dataset.t === 'src') {
          var bb = curData.blocks[+p.dataset.b];
          openSheet('<div class="src-sheet-k">出处</div><div class="src-sheet">' + esc(bb.src) + '</div>');
        }
      }
    });
    curReader.endHook = function () {
      var end = $('#end');
      end.addEventListener('click', function (e) {
        var b = e.target.closest('[data-end]'); if (!b) return;
        var ids = c.words.filter(function (i) { return st(i) === 0; });
        var t = now();
        ids.forEach(function (i) { S.known[i] = t; });
        save(); ids.forEach(paintWord);
        toast(ids.length + ' 个词标为认识', function () { ids.forEach(function (i) { delete S.known[i]; }); save(); ids.forEach(paintWord); });
      });
    };
  }
  function updateEnd() {
    var end = $('#end'); if (!end || !curReader) return;
    var n = curReader.n, c = chMeta(n), nx = n < 41 ? chMeta(n + 1) : null;
    var rest = c.words.filter(function (i) { return st(i) === 0; }).length;
    var inBook = c.words.filter(function (i) { return st(i) === 1; }).length;
    var h = '<div class="card end-card"><div class="end-k">第 ' + n + ' 章读完了</div><div class="end-t">' + esc(c.title) + '</div>';
    if (rest) h += '<div class="end-row" id="endrest"><span>还有 <b class="num">' + rest + '</b> 个词没标记</span><button class="btn sm" data-end="known">都标为认识</button></div>';
    else h += '<div class="end-row" id="endrest"><span>这一章的词都标记过了' + (inBook ? '，<b class="num">' + inBook + '</b> 个在生词本' : '') + '</span></div>';
    h += '</div>';
    if (nx) h += '<a class="card next" href="#/read/' + (n + 1) + '"><div><small>下一章</small><b>' + esc(nx.title) + '</b></div>' + I.next + '</a>';
    else h += '<a class="card next" href="#/"><div><small>全部读完了</small><b>回到目录</b></div>' + I.next + '</a>';
    var first = !end.dataset.ready;
    end.innerHTML = h;
    if (first) { end.dataset.ready = 1; curReader.endHook(); }
  }
  var scrollRaf = 0;
  function onScroll() {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(function () {
      scrollRaf = 0;
      if (!curReader || !curReader.n || location.hash.indexOf('#/read/') !== 0) return;
      var n = curReader.n, doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight, pct = max > 0 ? Math.min(1, window.scrollY / max) : 1;
      var rb = $('#readbar'); if (rb) rb.style.width = (pct * 100).toFixed(2) + '%';
      var t = $('.bar-title.fade'); if (t) t.classList.toggle('on', window.scrollY > 120);
      var p = S.prog[n]; if (!p) return;
      var top = bar.offsetHeight + 8, cur = null;
      $$('[data-b]', main).some(function (el) { if (el.getBoundingClientRect().bottom > top) { cur = el; return true; } return false; });
      if (cur) {
        p.b = +cur.dataset.b;
        var sec = cur.classList.contains('sec') ? cur : null, e = cur;
        while (!sec && e) { e = e.previousElementSibling; if (e && e.classList.contains('sec')) sec = e; }
        p.sec = sec ? sec.textContent : '';
      }
      p.pct = Math.max(p.pct || 0, pct);
      var end = $('#end');
      if (end && end.innerHTML && end.getBoundingClientRect().top < window.innerHeight - 40 && !p.done) { p.done = true; p.pct = 1; }
      save();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------- 生词本 ---------------- */
  function bookPage() {
    setBar({ brand: true, tab: 'book', right: '<button class="ib" id="setbtn" aria-label="设置">' + I.sliders + '</button>' });
    $('#setbtn').onclick = function () { settingsSheet(true); };
    var ids = bookIds().sort(function (a, b) { return S.book[b].added - S.book[a].added; });
    var due = dueIds().length;
    var h = '<div class="page-h"><h1>生词本</h1><span class="num">' + ids.length + ' 个词</span></div>';
    if (!ids.length) {
      h += '<div class="card empty">' + I.mark + '<b>还没有生词</b><p>读文章时点一下划线的词，就能加进来</p></div>';
      view(h); return;
    }
    var nextDue = Math.min.apply(null, ids.map(function (i) { return S.book[i].due; }));
    h += '<div class="card rv"><div><b>' + (due ? due + ' 个词该复习了' : '今天的复习做完了') + '</b><span>' +
      (due ? '大约 ' + Math.max(1, Math.round(due * 8 / 60)) + ' 分钟' : '下一次在 ' + whenText(nextDue)) + '</span></div>' +
      (due ? '<a class="btn pri" href="#/review">开始复习</a>' : '<a class="btn" href="#/review?all=1">再过一遍</a>') + '</div>';
    h += '<div class="card wl">' + ids.map(function (i) {
      var w = W[i], b = S.book[i];
      return '<button class="wr" data-i="' + i + '"><span class="wr-main"><span class="wr-w">' + esc(w.w) + '</span>' + (w.p ? '<span class="wr-ipa">/' + esc(w.p) + '/</span>' : '') +
        '<span class="wr-zh">' + esc(w.zh) + '</span></span><span class="wr-s">' + (b.due <= now() ? '待复习' : whenText(b.due)) + '</span></button>';
    }).join('') + '</div>';
    var v = view(h);
    v.addEventListener('click', function (e) {
      var r = e.target.closest('.wr'); if (!r) return;
      var i = +r.dataset.i, b = S.book[i];
      wordSheet(i, { jump: true, from: b && b.from, after: function () { setTimeout(bookPage, 260); } });
    });
  }
  function whenText(t) {
    var d = Math.ceil((t - now()) / DAY);
    if (d <= 0) return '今天';
    if (d === 1) return '明天';
    if (d < 30) return d + ' 天后';
    return Math.round(d / 30) + ' 个月后';
  }

  /* ---------------- 复习 ---------------- */
  function review(all) {
    var ids = all ? bookIds() : dueIds();
    ids.sort(function () { return Math.random() - 0.5; });
    var queue = ids.slice(), total = ids.length, tally = { again: 0, hard: 0, good: 0 }, done = 0;
    setBar({ back: '#/book', title: '', right: '<span class="ib txt num" id="rvcount"></span>' });
    var v = view('<div class="rvw" id="rvw"></div>');
    function ivlFor(b, grade) {
      if (grade === 'again') return 0;
      if (grade === 'hard') return Math.max(1, Math.round((b.ivl || 1) * 1.2));
      return b.reps === 0 ? 1 : b.reps === 1 ? 3 : Math.round(Math.max(b.ivl, 1) * b.ease);
    }
    function label(d) { return d === 0 ? '马上再看' : d === 1 ? '明天' : d < 30 ? d + ' 天后' : Math.round(d / 30) + ' 个月后'; }
    function show() {
      $('#rvcount').textContent = total ? Math.min(done + 1, total) + ' / ' + total : '';
      var box = $('#rvw', v);
      if (!queue.length) {
        $('#rvcount').textContent = '';
        box.innerHTML = '<div class="card rvw-done">' + (total ? '<b>复习完了</b><div class="rvw-tally"><div><strong class="num">' + tally.good + '</strong>记得</div><div><strong class="num">' + tally.hard + '</strong>模糊</div><div><strong class="num">' + tally.again + '</strong>忘了</div></div>' : '<b>现在没有要复习的词</b>') +
          '<a class="btn pri" href="#/book">回生词本</a></div>';
        return;
      }
      var i = queue[0], w = W[i], b = S.book[i];
      if (!b) { queue.shift(); show(); return; }
      var o = b.from || w.o[0];
      box.innerHTML = '<div class="card rvw-card"><div class="rvw-w"><b>' + esc(w.w) + '</b><button class="say" type="button" aria-label="发音">' + I.vol + '</button></div>' +
        (w.p ? '<div class="rvw-ipa">/' + esc(w.p) + '/</div>' : '') +
        '<p class="rvw-ex" id="rvex" lang="en"></p><div class="rvw-src" id="rvsrc"></div>' +
        '<div class="rvw-ans" id="rvans"><button class="btn pri block" id="reveal">看释义</button></div></div>';
      var sb = $('.say', box); sb.onclick = function () { say(w.w, sb); };
      chapter(o[0]).then(function (d) {
        var ex = $('#rvex', box); if (!ex) return;
        ex.innerHTML = sentenceOf(d.blocks[o[1]].en, i);
        $('#rvsrc', box).textContent = '第 ' + o[0] + ' 章　' + chMeta(o[0]).title;
      });
      $('#reveal', box).onclick = function () {
        var dA = ivlFor(b, 'again'), dH = ivlFor(b, 'hard'), dG = ivlFor(b, 'good');
        $('#rvans', box).innerHTML = '<div class="rvw-zh"><span class="lv" style="margin-right:8px;vertical-align:3px">' + w.lv + '</span>' + esc(w.zh) + '</div>' +
          '<div class="rvw-btns"><button class="btn b-again" data-g="again">忘了<small>' + label(dA) + '</small></button>' +
          '<button class="btn" data-g="hard">模糊<small>' + label(dH) + '</small></button>' +
          '<button class="btn pri" data-g="good">记得<small>' + label(dG) + '</small></button></div>';
        $$('[data-g]', box).forEach(function (x) { x.onclick = function () { grade(i, x.dataset.g); }; });
      };
      say(w.w, null, true);
    }
    function grade(i, g) {
      var b = S.book[i], d = ivlFor(b, g);
      tally[g]++;
      if (g === 'again') { b.ease = Math.max(1.3, b.ease - 0.2); b.reps = 0; b.ivl = 0; b.due = now(); queue.push(queue.shift()); }
      else {
        if (g === 'hard') b.ease = Math.max(1.3, b.ease - 0.15);
        b.ivl = d; b.reps++; b.due = now() + d * DAY - 3600000; queue.shift(); done++;
      }
      save(); show();
    }
    show();
  }

  /* ---------------- 词表 ---------------- */
  var wordsState = { q: '', f: 'all' };
  function wordsPage(params) {
    if (params.f) wordsState.f = params.f;
    setBar({ brand: true, tab: 'words', right: '<button class="ib" id="setbtn" aria-label="设置">' + I.sliders + '</button>' });
    $('#setbtn').onclick = function () { settingsSheet(true); };
    var v = view('<div class="search">' + I.search + '<input id="q" type="search" placeholder="搜英文或中文" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" value="' + esc(wordsState.q) + '"><button class="ib" id="qx" aria-label="清除"' + (wordsState.q ? '' : ' hidden') + '>' + I.x + '</button></div>' +
      '<div class="chips" id="chips"></div><div class="count-line num" id="cnt"></div><div class="card wl" id="wl"></div><div class="card empty" id="wempty" hidden><b>没找到</b><p>换个拼写或中文意思试试</p></div><div class="more" id="more"></div>');
    var order = W.map(function (_, i) { return i; }).sort(function (a, b) { return W[a].w.toLowerCase() < W[b].w.toLowerCase() ? -1 : 1; });
    var list = [], shown = 0, io = null;
    function counts() {
      var c = { all: W.length, new: 0, book: 0, known: 0 };
      W.forEach(function (_, i) { var s = st(i); c[s === 0 ? 'new' : s === 1 ? 'book' : 'known']++; });
      return c;
    }
    function chips() {
      var c = counts();
      $('#chips', v).innerHTML = [['all', '全部'], ['new', '未标记'], ['book', '生词本'], ['known', '认识']].map(function (x) {
        return '<button class="chip' + (wordsState.f === x[0] ? ' on' : '') + '" data-f="' + x[0] + '">' + x[1] + '<span class="num">' + c[x[0]] + '</span></button>';
      }).join('');
    }
    function filter() {
      var q = wordsState.q.trim().toLowerCase(), f = wordsState.f;
      list = order.filter(function (i) {
        var s = st(i);
        if (f === 'new' && s !== 0) return false;
        if (f === 'book' && s !== 1) return false;
        if (f === 'known' && s !== 2) return false;
        if (!q) return true;
        var w = W[i];
        return /[a-z]/.test(q) ? w.w.toLowerCase().indexOf(q) >= 0 : w.zh.indexOf(q) >= 0;
      });
      if (q && /[a-z]/.test(q)) list.sort(function (a, b) { return (W[a].w.toLowerCase().indexOf(q) === 0 ? 0 : 1) - (W[b].w.toLowerCase().indexOf(q) === 0 ? 0 : 1); });
      shown = 0; $('#wl', v).innerHTML = '';
      $('#cnt', v).textContent = q ? '找到 ' + list.length + ' 个' : '';
      $('#wl', v).hidden = !list.length;
      $('#wempty', v).hidden = !!list.length;
      renderMore();
    }
    function row(i) {
      var w = W[i], s = st(i);
      return '<button class="wr" data-i="' + i + '"><span class="wr-main"><span class="wr-w">' + esc(w.w) + '</span>' + (w.p ? '<span class="wr-ipa">/' + esc(w.p) + '/</span>' : '') +
        '<span class="wr-zh">' + esc(w.zh) + '</span></span><span class="wr-s"><span class="lv">' + w.lv + '</span>' +
        (s === 2 ? I.check : s === 1 ? '<i class="mk" aria-label="在生词本"></i>' : '') + '</span></button>';
    }
    function renderMore() {
      var box = $('#wl', v), q = wordsState.q.trim(), h = '', prevL = shown ? W[list[shown - 1]].w[0].toUpperCase() : '';
      var end = Math.min(list.length, shown + 150);
      for (var k = shown; k < end; k++) {
        var i = list[k], L = W[i].w[0].toUpperCase();
        if (!q && L !== prevL) { h += '<div class="letter">' + L + '</div>'; prevL = L; }
        h += row(i);
      }
      box.insertAdjacentHTML('beforeend', h);
      shown = end;
    }
    chips(); filter();
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) { if (es[0].isIntersecting && shown < list.length) renderMore(); }, { rootMargin: '600px' });
      io.observe($('#more', v));
    }
    var q = $('#q', v), qt = 0;
    q.addEventListener('input', function () { clearTimeout(qt); qt = setTimeout(function () { wordsState.q = q.value; $('#qx', v).hidden = !q.value; filter(); window.scrollTo(0, 0); }, 120); });
    $('#qx', v).onclick = function () { q.value = ''; wordsState.q = ''; this.hidden = true; filter(); q.focus(); };
    if (params.focus) setTimeout(function () { q.focus(); }, 50);
    v.addEventListener('click', function (e) {
      var c = e.target.closest('.chip');
      if (c) { wordsState.f = c.dataset.f; chips(); filter(); return; }
      var r = e.target.closest('.wr');
      if (r) {
        var i = +r.dataset.i;
        wordSheet(i, { jump: true, after: function () { setTimeout(function () { chips(); var el = $('.wr[data-i="' + i + '"]', v); if (el) el.outerHTML = row(i); }, 10); } });
      }
    });
  }

  /* ---------------- 资料来源、关于 ---------------- */
  function sourcesPage() {
    setBar({ back: '#/', title: '资料来源' });
    view('<div class="page-h"><h1>资料来源</h1><span class="num">' + IDX.sources.length + ' 条</span></div><ol class="card srcs">' +
      IDX.sources.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>');
  }
  /* ---------------- 路由 ---------------- */
  function route() {
    closeSheet();
    var cur = location.hash || '#/';
    if (stack.length > 1 && stack[stack.length - 2] === cur) stack.pop(); else if (stack[stack.length - 1] !== cur) stack.push(cur);
    var hsh = cur, qi = hsh.indexOf('?'), path = qi >= 0 ? hsh.slice(0, qi) : hsh, params = {};
    if (qi >= 0) hsh.slice(qi + 1).split('&').forEach(function (kv) { var p = kv.split('='); params[p[0]] = decodeURIComponent(p[1] || ''); });
    var seg = path.replace(/^#\/?/, '').split('/');
    if (seg[0] !== 'read') curReader = null;
    switch (seg[0]) {
      case 'read': reader(seg[1], seg[2], seg[3]); break;
      case 'book': bookPage(); break;
      case 'review': review(!!params.all); break;
      case 'words': wordsPage(params); break;
      case 'sources': sourcesPage(); break;
      default: home();
    }
    if (seg[0] !== 'read') window.scrollTo(0, 0);
    bar.classList.toggle('scrolled', window.scrollY > 4);
  }
  window.addEventListener('hashchange', route);

  applySet();
  main.innerHTML = '<div class="loading"><div class="spin"></div></div>';
  Promise.all([getJSON('data/index.json'), getJSON('data/words.json')]).then(function (r) {
    IDX = r[0]; W = r[1];
    route();
  }).catch(function () {
    main.innerHTML = '<div class="view"><div class="empty"><b>没加载出来</b><p>检查一下网络再试</p><button class="btn sm" style="margin-top:16px" onclick="location.reload()">重新加载</button></div></div>';
  });

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
  }
})();
