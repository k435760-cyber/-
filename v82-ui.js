/* V82 UI — shell behaviour for v82-ui.css.
   1) sidebar brand + user block, 2) mobile bottom tab bar,
   3) strips decorative leading emoji from titles, buttons and labels. */
(function(){
  'use strict';

  var SVG = function(paths){
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  };
  var ICON = {
    cap: SVG('<path d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>'),
    home: SVG('<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .71-1.53l7-6a2 2 0 0 1 2.58 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
    note: SVG('<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>'),
    quiz: SVG('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m9 15 2 2 4-4"/>'),
    cal: SVG('<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
    menu: SVG('<path d="M4 6h16M4 12h16M4 18h16"/>'),
    settings: SVG('<path d="M20 7h-9M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>'),
    logout: SVG('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>')
  };

  function call(name){
    var args = Array.prototype.slice.call(arguments, 1);
    try { if (typeof window[name] === 'function') { return window[name].apply(window, args); } } catch (e) { if (window.__NW_DEBUG) { console.debug(e); } }
  }

  /* ---------- 1) Sidebar brand + user ---------- */
  function userName(){
    var u = window.activeUser;
    if (u && u.name) { return u.name; }
    var el = document.getElementById('user-name-text');
    return (el && el.textContent.trim()) || '';
  }
  function userInitial(){
    var el = document.getElementById('user-avatar');
    var t = el && el.textContent.trim();
    return t || (userName().charAt(0) || '·');
  }

  function ensureSidebar(){
    var sb = document.getElementById('main-sidebar');
    if (!sb) { return; }

    var brand = document.getElementById('ui-brand');
    if (!brand) {
      brand = document.createElement('div');
      brand.id = 'ui-brand';
      brand.className = 'ui-brand';
      brand.innerHTML = '<span class="ui-brand-mark">' + ICON.cap + '</span><span class="ui-brand-name">The New World</span>';
      brand.addEventListener('click', function(){ if (window.activeUser && window.activeUser.role !== '비회원') { call('navigate', 'home'); } });
    }
    if (sb.firstElementChild !== brand) { sb.insertBefore(brand, sb.firstChild); }

    var user = document.getElementById('ui-user');
    if (!user) {
      user = document.createElement('div');
      user.id = 'ui-user';
      user.className = 'ui-user';
      user.innerHTML =
        '<span class="ui-user-av" title="설정"></span>' +
        '<span class="ui-user-name"></span>' +
        '<button type="button" class="ui-user-btn" data-ui="settings" title="설정">' + ICON.settings + '</button>' +
        '<button type="button" class="ui-user-btn" data-ui="logout" title="로그아웃">' + ICON.logout + '</button>';
      user.querySelector('.ui-user-av').addEventListener('click', function(){ call('openSettingsModal'); });
      user.querySelector('[data-ui="settings"]').addEventListener('click', function(){ call('openSettingsModal'); });
      user.querySelector('[data-ui="logout"]').addEventListener('click', function(){ call('openLogoutModal'); });
    }
    if (sb.lastElementChild !== user) { sb.appendChild(user); }

    var av = user.querySelector('.ui-user-av'), nm = user.querySelector('.ui-user-name');
    var i = userInitial(), n = userName();
    if (av.textContent !== i) { av.textContent = i; }
    if (nm.textContent !== n) { nm.textContent = n; }
  }

  /* ---------- 2) Mobile tab bar ---------- */
  var TABS = [
    { view: 'home', label: '홈', icon: ICON.home },
    { view: 'notes', label: '노트', icon: ICON.note },
    { view: 'problems', label: '문제', icon: ICON.quiz },
    { view: 'timetable', label: '시간표', icon: ICON.cal },
    { view: '__menu', label: '전체', icon: ICON.menu }
  ];
  var lastView = null;

  function ensureTabbar(){
    if (document.getElementById('ui-tabbar')) { return; }
    var bar = document.createElement('nav');
    bar.id = 'ui-tabbar';
    bar.className = 'ui-tabbar';
    bar.setAttribute('aria-label', '주요 메뉴');
    bar.innerHTML = TABS.map(function(t){
      return '<button type="button" class="ui-tab" data-ui-tab="' + t.view + '">' + t.icon + '<span>' + t.label + '</span></button>';
    }).join('');
    bar.addEventListener('click', function(e){
      var b = e.target.closest('[data-ui-tab]');
      if (!b) { return; }
      var v = b.getAttribute('data-ui-tab');
      if (v === '__menu') { call('toggleSidebar'); return; }
      var sb = document.getElementById('main-sidebar');
      if (sb && sb.classList.contains('fixed')) { call('toggleSidebar'); }
      call('navigate', v);
      syncTabs(true);
      try { window.scrollTo(0, 0); } catch (err) {}
    });
    /* v74 css hides every body child after <footer>, so keep the bar before it */
    document.body.insertBefore(bar, document.body.firstChild);
    syncTabs(true);
  }

  function syncTabs(force){
    var v = window.currentViewName || 'home';
    if (!force && v === lastView) { return; }
    lastView = v;
    var tabs = document.querySelectorAll('#ui-tabbar [data-ui-tab]');
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute('data-ui-tab') === v) { tabs[i].setAttribute('aria-current', 'page'); }
      else { tabs[i].removeAttribute('aria-current'); }
    }
  }

  /* ---------- 3) Strip decorative leading emoji ---------- */
  var EMOJI;
  try {
    EMOJI = new RegExp('^[\\s\\u00A0]*(?:(?:\\p{Extended_Pictographic}|\\p{Regional_Indicator})(?:\\uFE0F|\\uFE0E|\\p{Emoji_Modifier}|\\u200D\\p{Extended_Pictographic})*[\\s\\u00A0]*)+', 'u');
  } catch (e) { EMOJI = null; }
  var STRIP_SEL = 'h1,h2,h3,button,label,summary,th,p.text-center,[role="tab"],#main-sidebar span.truncate,.v66-home-focus-btn strong,.v66-home-focus-head b';
  var SKIP_SEL = '[contenteditable="true"],#chat-messages-container,.study-note-paper,#study-note-paper,iframe,textarea,.ui-tabbar';
  /* emoji that carry state (locked, done, warning, rank...) are content, not decoration */
  var KEEP = /[\u{1F512}\u{1F513}\u2705\u274C\u26A0\u2B50\u2605\u2714\u2713\u2717\u{1F947}\u{1F948}\u{1F949}\u{1F534}\u{1F7E2}\u{1F7E1}]/u;

  function firstText(el){
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) { if (n.nodeValue && n.nodeValue.trim()) { return n; } }
    return null;
  }

  function strip(el){
    if (!EMOJI || !el || el.nodeType !== 1) { return; }
    if (el.closest(SKIP_SEL)) { return; }
    var t = firstText(el);
    if (!t) { return; }
    var v = t.nodeValue, m = EMOJI.exec(v);
    if (!m || KEEP.test(m[0])) { return; }
    var nv = v.slice(m[0].length);
    var rest = el.textContent.replace(v, '').trim();
    if (!nv.trim() && !rest) { return; } /* emoji-only control: keep */
    t.nodeValue = nv;
  }

  function scan(root){
    if (!root || root.nodeType !== 1) { return; }
    if (root.matches && root.matches(STRIP_SEL)) { strip(root); }
    var list = root.querySelectorAll ? root.querySelectorAll(STRIP_SEL) : [];
    for (var i = 0; i < list.length; i++) { strip(list[i]); }
    var p = root.parentElement;
    if (p && p.closest) { var host = p.closest(STRIP_SEL); if (host) { strip(host); } }
  }

  var queue = [], scheduled = false;
  function flush(){
    scheduled = false;
    var q = queue; queue = [];
    for (var i = 0; i < q.length; i++) { scan(q[i]); }
  }
  function enqueue(node){
    if (node.nodeType === 3) { node = node.parentElement; }
    if (!node || node.nodeType !== 1) { return; }
    queue.push(node);
    if (!scheduled) { scheduled = true; (window.requestAnimationFrame || setTimeout)(flush); }
  }

  /* ---------- 4) Desktop note editor: keep its header in view ----------
     Opening a note focuses the body after ~120ms, which scrolls the page past the editor's
     title bar on desktop. */
  function patchNoteEditorScroll(){
    var orig = window.showStudyNoteEditor;
    if (typeof orig !== 'function' || orig.__uiScroll) { return; }
    var wrapped = function(){
      var r = orig.apply(this, arguments);
      if (window.innerWidth >= 768) {
        var toTop = function(){
          var shell = document.getElementById('study-note-editor-shell');
          if (shell && !shell.classList.contains('note-app-mode')) { window.scrollTo({ top: 0, behavior: 'instant' }); }
        };
        /* the focus scroll is animated, so settle after it finishes */
        setTimeout(toTop, 300); setTimeout(toTop, 750);
      }
      return r;
    };
    wrapped.__uiScroll = true;
    window.showStudyNoteEditor = wrapped;
  }

  function boot(){
    patchNoteEditorScroll();
    ensureSidebar();
    ensureTabbar();
    scan(document.body);
    try {
      new MutationObserver(function(muts){
        for (var i = 0; i < muts.length; i++) {
          var added = muts[i].addedNodes;
          for (var j = 0; j < added.length; j++) { enqueue(added[j]); }
        }
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    setInterval(function(){ patchNoteEditorScroll(); ensureSidebar(); syncTabs(false); }, 600);
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', boot, { once: true }); }
  else { boot(); }
})();
