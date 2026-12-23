/* Nova Hacking — UI (AI smart input + terminal + Python + फीचर टियर). */
(function () {
  'use strict';
  var RT = window.RT;
  var PYLIB = window.RTPython;
  var NF = window.NovaFeatures;
  var NTools = window.NovaTools;
  var Tier = window.NovaTier;
  var Brain = window.NovaBrain;

  var UI = {
    mr: {
      tabs: { shell: 'टर्मिनल', python: 'Python' },
      placeholderShell: 'काहीही लिही किंवा बोल — उदा. फाइल्स दाखव, Kali Linux इन्स्टॉल कर',
      placeholderPy: 'Python कोड किंवा मराठी वाक्य... (उदा. 1 ते 10 पर्यंत छाप)',
      run: '➤',
      welcome1: 'Welcome to Termux',
      welcome2: "Type 'help' for help.",
      hero: ['मराठी चालेल', 'हिंदी चलेगी', 'English will work'],
      thinking: 'करतोय…',
      pyWelcome: 'Python मोड सुरू!\nथेट Python कोड लिही — उदा. <b>print("नमस्कार")</b> — किंवा मराठी/हिंदीत लिही: <b>नमस्कार छाप</b>, <b>1 ते 10 पर्यंत छाप</b>, <b>5 आणि 3 ची बेरीज</b>.\nमी कोड बनअवून चालवतो आणि निकाल दाखवतो. बाहेर पडायला <b>exit</b>.',
      warn: 'हे ॲप फक्त शिकण्यासाठी आहे. याचा वापर करून कोणाच्या फोन, खातं किंवा नेटवर्कमध्ये जबरदस्तीने शिरायचं नाही. गैरवापर झाल्यास आमचा जबाबदार राहणार नाही — रोहन ठाकरे कडून माहिती.',
      warnOk: 'समजलं',
      pyDone: 'कोड चालला',
      pyFail: 'Python कोड चालला नाही. वरची चूक पहा.',
      backToShell: 'टर्मिनलवर परत आलं.',
      findPh: 'स्क्रीनमध्ये शोध...',
      findNext: 'पुढे',
      findClose: 'बंद',
      menuHelp: 'मदत / Help',
      menuFeatures: 'फीचर्स (50/100)',
      menuCode: 'कोड टाका (Pro 100)',
      menuNew: 'नवीन सेशन',
      menuClear: 'स्क्रीन साफ कर',
      menuReset: 'रीसेट',
      close: 'बंद कर',
      unlock: 'अनलॉक',
      codeTitle: 'कोड टाका',
      codeStatusFree: 'कोडशिवाय फ्री 50 फीचर चालू आहेत. कोड टाकल्यावर 100 फीचर + स्पीड मोड.',
      codeStatusPro: 'प्रो चालू आहे — 100/100 फीचर + स्पीड मोड ⚡',
      codeWrong: 'कोड चुकला — फ्री 50 फीचर चालू आहेत.',
      codeTrialOver: '3 दिवसाची मुदत संपली — फ्री 50 फीचर चालू आहेत.',
      ownAsk: 'हा तुझा स्वतःचा फोन आहे का? स्वतःच्या फोनवर प्रो कायम अनलॉक राहतो; दुसऱ्या फोनवर 3 दिवस.',
      ownYes: 'हो, माझा फोन — कायम',
      ownNo: 'दुसरा फोन — 3 दिवस',
      unlockedForever: 'प्रो कायम चालू! 100/100 + स्पीड मोड ⚡',
      unlockedTrial: 'प्रो 3 दिवसांसाठी चालू! 100/100 + स्पीड मोड ⚡',
      proLock: 'हे फीचर Pro (100) मध्ये आहे — कोड टाकल्यावर चालू होईल.',
      proLockBtn: 'कोड टाका',
      featuresTitle: 'फीचर्स',
      free: 'फ्री',
      pro: 'Pro',
      speedOn: 'स्पीड मोड ⚡ चालू',
      listening: 'ऐकतोय… बोल',
      micNo: 'या ब्राउझरमध्ये माइक नाही — Chrome मध्ये उघड',
      micErr: 'माइकसाठी परवानगी द्या',
      closest: 'जवळचं काम केलं:',
      pyHelp: [
        'Nova Hacking — Python मोड',
        '',
        '1) थेट Python कोड:',
        '   print("नमस्कार")',
        '   x = 5; print(x * 2)',
        '   for i in range(3): print(i)',
        '',
        '2) मराठी/हिंदी वाक्य लिहिलं तर कोड बनवून चालवतो:',
        '   नमस्कार छाप → print("नमस्कार")',
        '   1 ते 10 पर्यंत छाप → for loop',
        '   5 आणि 3 ची बेरीज → print(a + b)',
        '   7 चा पाढा / 5 चा फॅक्टोरियल / 10 सम आहे का',
        '',
        'बाहेर पडायला: exit'
      ].join('\n')
    },
    hi: {
      tabs: { shell: 'टर्मिनल', python: 'Python' },
      placeholderShell: 'कुछ भी लिखो या बोलो — जैसे फाइलें दिखाओ, Kali Linux इंस्टॉल करो',
      placeholderPy: 'Python कोड या हिंदी वाक्य... (जैसे 1 से 10 तक छापो)',
      run: '➤',
      welcome1: 'Welcome to Termux',
      welcome2: "Type 'help' for help.",
      hero: ['मराठी चालेल', 'हिंदी चलेगी', 'English will work'],
      thinking: 'कर रहा हूँ…',
      pyWelcome: 'Python मोड शुरू!\nसीधा Python कोड लिखो — जैसे <b>print("नमस्ते")</b> — या हिंदी/मराठी में लिखो: <b>नमस्ते छापो</b>, <b>1 से 10 तक छापो</b>.\nमैं कोड बनाकर चलाता हूँ और नतीजा दिखाता हूँ. बाहर निकलने के लिए <b>exit</b>.',
      warn: 'यह ऐप सिर्फ सीखने के लिए है। इसका इस्तेमाल करके किसी के फोन, खाते या नेटवर्क में ज़बरदस्ती घुसना नहीं है। गैरइस्तेमाल होने पर हमारी ज़िम्मेदारी नहीं रहेगी — रोहन ठाकरे की ओर से जानकारी।',
      warnOk: 'ठीक है',
      pyDone: 'कोड चला',
      pyFail: 'Python कोड नहीं चला. ऊपर की गलती देखो.',
      backToShell: 'टर्मिनल पर वापस आ गए.',
      findPh: 'स्क्रीन में खोजो...',
      findNext: 'आगे',
      findClose: 'बंद',
      menuHelp: 'मदद / Help',
      menuFeatures: 'फीचर्स (50/100)',
      menuCode: 'कोड डालो (Pro 100)',
      menuNew: 'नया सेशन',
      menuClear: 'स्क्रीन साफ करो',
      menuReset: 'रीसेट',
      close: 'बंद करो',
      unlock: 'अनलॉक',
      codeTitle: 'कोड डालो',
      codeStatusFree: 'बिना कोड फ्री 50 फीचर चालू हैं. कोड डालने पर 100 फीचर + स्पीड मोड.',
      codeStatusPro: 'प्रो चालू है — 100/100 फीचर + स्पीड मोड ⚡',
      codeWrong: 'कोड गलत — फ्री 50 फीचर चालू हैं.',
      codeTrialOver: '3 दिन की मुदत खत्म — फ्री 50 फीचर चालू हैं.',
      ownAsk: 'यह तुम्हारा अपना फोन है? अपने फोन पर प्रो हमेशा अनलॉक रहता है; दूसरे फोन पर 3 दिन.',
      ownYes: 'हाँ, मेरा फोन — हमेशा',
      ownNo: 'दूसरा फोन — 3 दिन',
      unlockedForever: 'प्रो हमेशा चालू! 100/100 + स्पीड मोड ⚡',
      unlockedTrial: 'प्रो 3 दिन के लिए चालू! 100/100 + स्पीड मोड ⚡',
      proLock: 'यह फीचर Pro (100) में है — कोड डालने पर चालू होगा.',
      proLockBtn: 'कोड डालो',
      featuresTitle: 'फीचर्स',
      free: 'फ्री',
      pro: 'Pro',
      speedOn: 'स्पीड मोड ⚡ चालू',
      listening: 'सुन रहा हूँ… बोलो',
      micNo: 'इस ब्राउज़र में माइक नहीं — Chrome में खोलो',
      micErr: 'माइक की अनुमति दो',
      closest: 'सबसे नज़दीकी काम किया:',
      pyHelp: [
        'Nova Hacking — Python मोड',
        '',
        '1) सीधा Python कोड:',
        '   print("नमस्ते")',
        '   x = 5; print(x * 2)',
        '',
        '2) हिंदी/मराठी वाक्य लिखोगे तो कोड बनाकर चलाऊँगा:',
        '   नमस्ते छापो → print("नमस्ते")',
        '   1 से 10 तक छापो → for loop',
        '',
        'बाहर निकलने के लिए: exit'
      ].join('\n')
    },
    en: {
      tabs: { shell: 'Terminal', python: 'Python' },
      placeholderShell: 'Type or say anything — e.g. show files, install Kali Linux',
      placeholderPy: 'Python code or a Marathi/Hindi sentence... (e.g. 1 ते 10 पर्यंत छाप)',
      run: '➤',
      welcome1: 'Welcome to Termux',
      welcome2: "Type 'help' for help.",
      hero: ['मराठी चालेल', 'हिंदी चलेगी', 'English will work'],
      thinking: 'Working…',
      pyWelcome: 'Python mode is on!\nType Python code — e.g. <b>print("hello")</b> — or a Marathi/Hindi sentence: <b>नमस्कार छाप</b>, <b>1 ते 10 पर्यंत छाप</b>.\nI build the code, run it and show the result. <b>exit</b> goes back.',
      warn: "This app is for learning only. Don't use it to force your way into anyone's phone, account or network. If it's misused, we take no responsibility — info from Rohan Thakare.",
      warnOk: 'Got it',
      pyDone: 'Code ran',
      pyFail: "The Python code didn't run. See the error above.",
      backToShell: 'Back to the terminal.',
      findPh: 'Find in screen...',
      findNext: 'Next',
      findClose: 'Close',
      menuHelp: 'Help',
      menuFeatures: 'Features (50/100)',
      menuCode: 'Enter code (Pro 100)',
      menuNew: 'New session',
      menuClear: 'Clear screen',
      menuReset: 'Reset',
      close: 'Close',
      unlock: 'Unlock',
      codeTitle: 'Enter code',
      codeStatusFree: 'Free 50 features work without a code. With the code: 100 features + speed mode.',
      codeStatusPro: 'Pro is on — 100/100 features + speed mode ⚡',
      codeWrong: 'Wrong code — free 50 features are on.',
      codeTrialOver: 'The 3 day trial has ended — free 50 features are on.',
      ownAsk: 'Is this your own phone? On your own phone Pro stays unlocked forever; on any other phone it works for 3 days.',
      ownYes: 'Yes, my phone — forever',
      ownNo: 'Other phone — 3 days',
      unlockedForever: 'Pro is on forever! 100/100 + speed mode ⚡',
      unlockedTrial: 'Pro is on for 3 days! 100/100 + speed mode ⚡',
      proLock: 'This feature is in Pro (100) — it unlocks with the code.',
      proLockBtn: 'Enter code',
      featuresTitle: 'Features',
      free: 'Free',
      pro: 'Pro',
      speedOn: 'Speed mode ⚡ is on',
      listening: 'Listening… speak',
      micNo: 'No microphone in this browser — open in Chrome',
      micErr: 'Allow the microphone',
      closest: 'Closest action done:',
      pyHelp: [
        'Nova Hacking — Python mode',
        '',
        '1) Real Python code:',
        '   print("hello")',
        '   x = 5; print(x * 2)',
        '',
        '2) Marathi/Hindi sentences also work:',
        '   नमस्कार छाप → print("नमस्कार")',
        '   1 ते 10 पर्यंत छाप → for loop',
        '',
        'To leave: exit'
      ].join('\n')
    }
  };

  var LS_KEY = 'rtterm_v1';
  var state = { lang: 'mr', mode: 'shell', fs: null, cwd: null, history: [], warnOk: false };
  try {
    var saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      for (var k in saved) if (Object.prototype.hasOwnProperty.call(saved, k)) state[k] = saved[k];
    }
  } catch (e) {}
  if (['mr', 'hi', 'en'].indexOf(state.lang) < 0) state.lang = 'mr';
  if (state.mode !== 'python') state.mode = 'shell';

  var shell = new RT.Shell({ lang: state.lang });
  if (state.fs) { try { shell.vfs = new RT.VFS(state.fs); } catch (e) {} }
  if (state.cwd) shell.cwd = state.cwd;
  if (Array.isArray(state.history)) shell.history = state.history;
  var py = new PYLIB.Interpreter();
  var pyBuffer = null;
  var pyHistory = [];
  var histPos = -1;
  var ctrlArm = false;
  var altArm = false;
  var pendingPro = null; // feature waiting for code unlock
  var busy = false;

  function byId(id) { return document.getElementById(id); }
  var screenEl = byId('screen');
  var cmdEl = byId('cmd');
  var formEl = byId('form');
  var promptEl = byId('prompt');
  var runBtn = byId('runBtn');
  var tabShell = byId('tabShell');
  var tabPython = byId('tabPython');
  var blockCursor = byId('blockCursor');
  var cursorMirror = byId('cursorMirror');
  var keysEl = byId('keys');
  var findBar = byId('findBar');
  var findInput = byId('findInput');
  var findNext = byId('findNext');
  var findClose = byId('findClose');
  var menuBtn = byId('menuBtn');
  var moreBtn = byId('moreBtn');
  var searchBtn = byId('searchBtn');
  var drawer = byId('drawer');
  var scrim = byId('scrim');
  var moreMenu = byId('moreMenu');
  var drawerHelp = byId('drawerHelp');
  var drawerFeatures = byId('drawerFeatures');
  var drawerCode = byId('drawerCode');
  var drawerNew = byId('drawerNew');
  var drawerClear = byId('drawerClear');
  var drawerReset = byId('drawerReset');
  var moreHelp = byId('moreHelp');
  var moreNew = byId('moreNew');
  var moreClear = byId('moreClear');
  var moreReset = byId('moreReset');
  var quickEl = byId('quick');
  var micBtn = byId('micBtn');
  var tierBtn = byId('tierBtn');
  var codeSheet = byId('codeSheet');
  var codeTitle = byId('codeTitle');
  var codeStatus = byId('codeStatus');
  var codeEntryWrap = byId('codeEntryWrap');
  var codeInput = byId('codeInput');
  var codeSubmit = byId('codeSubmit');
  var codeClose = byId('codeClose');
  var codeClose2 = byId('codeClose2');
  var ownAsk = byId('ownAsk');
  var ownAskText = byId('ownAskText');
  var ownYes = byId('ownYes');
  var ownNo = byId('ownNo');
  var codeMsg = byId('codeMsg');
  var featSheet = byId('featSheet');
  var featTitle = byId('featTitle');
  var featList = byId('featList');
  var featClose = byId('featClose');
  var toastEl = byId('toast');

  function ui() { return UI[state.lang]; }
  function isPro() { try { return Tier.status().pro; } catch (e) { return false; } }

  function persist() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({
        lang: state.lang, mode: state.mode, warnOk: state.warnOk,
        fs: shell.vfs.root, cwd: shell.cwd, history: shell.history.slice(-100)
      }));
    } catch (e) {}
  }

  function shortCwd() {
    var p = shell.cwd;
    if (p === RT.HOME) return '~';
    if (p.indexOf(RT.HOME + '/') === 0) return '~' + p.slice(RT.HOME.length);
    return p;
  }
  function promptText() {
    if (state.mode === 'python') return pyBuffer !== null ? '...' : '>>>';
    return 'nova@linux:' + shortCwd() + '$';
  }
  function updatePrompt() { promptEl.textContent = promptText(); }

  function hasClass(el, c) { return (' ' + (el.className || '') + ' ').indexOf(' ' + c + ' ') >= 0; }
  function addClass(el, c) { if (!hasClass(el, c)) el.className = (el.className ? el.className + ' ' : '') + c; }
  function removeClass(el, c) { el.className = (' ' + (el.className || '') + ' ').replace(' ' + c + ' ', ' ').trim(); }

  function appendLine(cls, text) {
    var d = document.createElement('div');
    d.className = 'entry ' + cls;
    d.textContent = text;
    screenEl.appendChild(d);
    return d;
  }
  function appendOutput(text) {
    var t = String(text);
    if (t.charAt(t.length - 1) === '\n') t = t.slice(0, -1);
    var d = document.createElement('div');
    d.className = 'entry out';
    d.textContent = t;
    screenEl.appendChild(d);
    return d;
  }
  function scrollBottom() { try { screenEl.scrollTop = screenEl.scrollHeight; } catch (e) {} }

  var toastTm = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    addClass(toastEl, 'show');
    if (toastTm) clearTimeout(toastTm);
    toastTm = setTimeout(function () { removeClass(toastEl, 'show'); }, 2200);
  }

  function renderWarningIfNeeded() {
    if (state.warnOk) return;
    var w = document.createElement('div');
    w.className = 'warnbanner';
    var p = document.createElement('div');
    p.textContent = ui().warn;
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = ui().warnOk;
    b.addEventListener('click', function () {
      state.warnOk = true;
      persist();
      if (w.parentNode) w.parentNode.removeChild(w);
    });
    w.appendChild(p);
    w.appendChild(b);
    screenEl.appendChild(w);
  }

  function renderHome() {
    appendLine('welcome-line', ui().welcome1);
    appendLine('welcome-line', ui().welcome2);
    var hr = document.createElement('hr');
    hr.className = 'divider';
    screenEl.appendChild(hr);
    var hero = document.createElement('div');
    hero.className = 'entry hero';
    hero.textContent = ui().hero.join('\n');
    screenEl.appendChild(hero);
    var demo = document.createElement('div');
    demo.className = 'entry demoline';
    demo.innerHTML = '<span class="demo-prompt">nova@linux:~$</span> <span class="demo-cursor">█</span>';
    screenEl.appendChild(demo);
  }

  function renderWelcome() {
    screenEl.innerHTML = '';
    renderWarningIfNeeded();
    renderHome();
    updateCursor();
  }

  function renderQuick() {
    if (!quickEl || !NF) return;
    quickEl.innerHTML = '';
    var pro = isPro();
    NF.QUICK.forEach(function (n) {
      var f = NF.byId(n);
      if (!f) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.setAttribute('data-n', String(f.n));
      var locked = (f.tier === 'pro' && !pro);
      b.textContent = f.name[state.lang] + (locked ? ' 🔒' : '');
      b.addEventListener('click', function () {
        if (locked) { smartFeature(f); return; }
        smartSubmit(f.name[state.lang] === 'Kali Linux इन्स्टॉल कर' ? 'Kali Linux इन्स्टॉल कर' : f.name[state.lang]);
      });
      quickEl.appendChild(b);
    });
  }

  function updateChrome() {
    var u = ui();
    document.querySelectorAll('.lang').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-lang') === state.lang);
    });
    document.querySelectorAll('.mode').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-mode') === state.mode);
    });
    tabShell.textContent = u.tabs.shell;
    tabPython.textContent = u.tabs.python;
    cmdEl.placeholder = state.mode === 'python' ? u.placeholderPy : u.placeholderShell;
    if (runBtn) runBtn.textContent = u.run;
    if (findInput) findInput.placeholder = u.findPh;
    if (findNext) findNext.textContent = u.findNext;
    if (findClose) findClose.textContent = u.findClose;
    if (drawerHelp) drawerHelp.textContent = u.menuHelp;
    if (drawerFeatures) drawerFeatures.textContent = u.menuFeatures;
    if (drawerCode) drawerCode.textContent = u.menuCode;
    if (drawerNew) drawerNew.textContent = u.menuNew;
    if (drawerClear) drawerClear.textContent = u.menuClear;
    if (drawerReset) drawerReset.textContent = u.menuReset;
    if (moreHelp) moreHelp.textContent = u.menuHelp;
    if (moreNew) moreNew.textContent = u.menuNew;
    if (moreClear) moreClear.textContent = u.menuClear;
    if (moreReset) moreReset.textContent = u.menuReset;
    if (codeTitle) codeTitle.textContent = u.codeTitle;
    if (codeSubmit) codeSubmit.textContent = u.unlock;
    if (codeClose) codeClose.textContent = u.close;
    if (codeClose2) codeClose2.textContent = u.close;
    if (ownYes) ownYes.textContent = u.ownYes;
    if (ownNo) ownNo.textContent = u.ownNo;
    if (ownAskText) ownAskText.textContent = u.ownAsk;
    if (featTitle) featTitle.textContent = u.featuresTitle;
    if (featClose) featClose.textContent = u.close;
    updateTierChrome();
    renderQuick();
    updatePrompt();
    updateCursor();
  }

  function updateTierChrome() {
    if (!tierBtn) return;
    var s = { pro: isPro() };
    var label = '';
    try { label = Tier.label(state.lang); } catch (e) {}
    tierBtn.textContent = label;
    if (s.pro) addClass(tierBtn, 'pro'); else removeClass(tierBtn, 'pro');
  }

  function setMode(mode) {
    state.mode = mode;
    pyBuffer = null;
    histPos = -1;
    cmdEl.value = '';
    updateChrome();
    renderWelcome();
    persist();
    try { cmdEl.focus(); } catch (e) {}
  }
  function clearScreen() {
    pyBuffer = null;
    renderWelcome();
    updatePrompt();
  }

  function updateCursor() {
    if (!blockCursor || !cursorMirror) return;
    var v = cmdEl.value || '';
    var pos = (typeof cmdEl.selectionStart === 'number') ? cmdEl.selectionStart : v.length;
    if (pos > v.length) pos = v.length;
    cursorMirror.textContent = v.slice(0, pos);
    var w = cursorMirror.offsetWidth || 0;
    var scroll = cmdEl.scrollLeft || 0;
    var maxW = (cmdEl.clientWidth || 220) - 10;
    var x = w - scroll;
    if (x < 0) x = 0;
    if (x > maxW) x = maxW;
    blockCursor.style.left = (8 + x) + 'px';
  }
  function setCaret(pos) { try { cmdEl.setSelectionRange(pos, pos); } catch (e) {} }
  function insertText(t) {
    var v = cmdEl.value || '';
    var s = (typeof cmdEl.selectionStart === 'number') ? cmdEl.selectionStart : v.length;
    var e = (typeof cmdEl.selectionEnd === 'number') ? cmdEl.selectionEnd : s;
    cmdEl.value = v.slice(0, s) + t + v.slice(e);
    setCaret(s + t.length);
    updateCursor();
    try { cmdEl.focus(); } catch (err) {}
  }
  function wordJump(dir) {
    var v = cmdEl.value || '';
    var p = (typeof cmdEl.selectionStart === 'number') ? cmdEl.selectionStart : v.length;
    if (dir < 0) {
      while (p > 0 && /\s/.test(v.charAt(p - 1))) p--;
      while (p > 0 && !/\s/.test(v.charAt(p - 1))) p--;
    } else {
      var n = v.length;
      while (p < n && !/\s/.test(v.charAt(p))) p++;
      while (p < n && /\s/.test(v.charAt(p))) p++;
    }
    setCaret(p);
  }
  function syncMods() {
    if (!keysEl) return;
    var btns = keysEl.querySelectorAll('.key');
    for (var i = 0; i < btns.length; i++) {
      var k = btns[i].getAttribute('data-k');
      if (k === 'ctrl') { if (ctrlArm) addClass(btns[i], 'active'); else removeClass(btns[i], 'active'); }
      if (k === 'alt') { if (altArm) addClass(btns[i], 'active'); else removeClass(btns[i], 'active'); }
    }
  }
  function histList() { return state.mode === 'python' ? pyHistory : shell.history; }
  function histPrev() {
    var list = histList();
    if (!list.length) return;
    if (histPos < 0) histPos = list.length - 1;
    else if (histPos > 0) histPos--;
    cmdEl.value = list[histPos] || '';
    setCaret(cmdEl.value.length);
  }
  function histNext() {
    var list = histList();
    if (histPos < 0) return;
    if (histPos < list.length - 1) { histPos++; cmdEl.value = list[histPos] || ''; }
    else { histPos = -1; cmdEl.value = ''; }
    setCaret(cmdEl.value.length);
  }
  function onKey(k) {
    if (k === 'ctrl') { ctrlArm = !ctrlArm; altArm = false; syncMods(); return; }
    if (k === 'alt') { altArm = !altArm; ctrlArm = false; syncMods(); return; }
    switch (k) {
      case 'esc':
      case 'trash':
        cmdEl.value = ''; pyBuffer = null; histPos = -1; updatePrompt();
        if (k === 'trash') updatePrompt();
        break;
      case 'pipe': insertText('|'); break;
      case 'tilde': insertText('~'); break;
      case 'caret': insertText('^'); break;
      case 'dash': insertText('-'); break;
      case 'bslash': insertText('\\'); break;
      case 'slash': insertText('/'); break;
      case 'home': setCaret(0); break;
      case 'end': setCaret((cmdEl.value || '').length); break;
      case 'left':
        if (altArm) { wordJump(-1); altArm = false; syncMods(); }
        else setCaret(Math.max(0, (cmdEl.selectionStart || 0) - 1));
        break;
      case 'right':
        if (altArm) { wordJump(1); altArm = false; syncMods(); }
        else setCaret(Math.min((cmdEl.value || '').length, (cmdEl.selectionStart || 0) + 1));
        break;
      case 'up': histPrev(); break;
      case 'down': histNext(); break;
      case 'pgup':
        screenEl.scrollTop = Math.max(0, (screenEl.scrollTop || 0) - Math.max(120, (screenEl.clientHeight || 400) * 0.8));
        break;
      case 'pgdn':
        screenEl.scrollTop = (screenEl.scrollTop || 0) + Math.max(120, (screenEl.clientHeight || 400) * 0.8);
        break;
    }
    updateCursor();
    try { cmdEl.focus(); } catch (e) {}
  }

  // ---------- output helpers ----------
  function addPromptLine(text) {
    var prefix = promptText() + ' ';
    var pl = document.createElement('div');
    pl.className = 'entry promptline';
    var ps1 = document.createElement('span');
    ps1.className = 'ps1';
    ps1.textContent = prefix;
    var typed = document.createElement('span');
    typed.className = 'typed';
    typed.textContent = text;
    pl.appendChild(ps1);
    pl.appendChild(typed);
    screenEl.appendChild(pl);
  }
  function addCmdLine(cmd) {
    if (!cmd) return;
    appendLine('cmdline', '▸ ' + String(cmd).replace(/\s+/g, ' ').trim());
  }

  function showLock(feat) {
    pendingPro = feat;
    var u = ui();
    appendLine('warn', u.proLock);
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = u.proLockBtn;
    b.style.cssText = 'background:#3ddc84;color:#02130a;border:none;border-radius:7px;padding:7px 14px;font:inherit;font-weight:700;cursor:pointer;align-self:flex-start';
    b.addEventListener('click', function () { openCodeSheet(); });
    screenEl.appendChild(b);
    scrollBottom();
  }

  function explainShell(res, cmd) {
    if (!res || !res.meta) return null;
    try { return RT.explainFor(res.meta.cmd, res, state.lang, { args: res.meta.args || [] }); }
    catch (e) { return null; }
  }

  // run one shell command from a plan; returns {ok,out,err,explain}
  function runOneShell(cmd) {
    var c = String(cmd).trim();
    if (!c) return { ok: false };
    if (c === 'python' || c === 'पायथन') {
      addCmdLine('python');
      setMode('python');
      return { ok: true, mode: true };
    }
    var res = shell.exec(c, state.lang);
    if (res.out && res.out.indexOf('RT Terminal') >= 0) res.out = res.out.replace(/RT Terminal/g, 'Nova Hacking');
    if (res.clear) {
      clearScreen();
      return { ok: true, clear: true };
    }
    if (res.reset) {
      return { ok: true, out: '', err: '', explain: explainShell(res, c) };
    }
    addCmdLine(c);
    var ok = res.code === 0 && !res.err;
    if (res.out) appendOutput(res.out);
    if (res.err) appendLine('err', String(res.err).replace(/\n$/, ''));
    return { ok: ok, out: res.out || '', err: res.err || '', explain: explainShell(res, c), res: res };
  }

  function runPythonCode(code, explainText) {
    var res = py.run(String(code));
    addCmdLine('python');
    if (res.out) appendOutput(res.out);
    if (!res.ok) {
      appendLine('err', res.err);
      appendLine('warn', ui().pyFail);
      return { ok: false };
    }
    if (explainText) appendLine('explain', explainText);
    else appendLine('explain', ui().pyDone);
    return { ok: true };
  }

  function showToolResult(tname, targ, feature, aiExplain, aiSay) {
    var out = null;
    try { out = NTools.run(tname, targ, state.lang, feature); } catch (e) { out = null; }
    if (!out) return { ok: false };
    addCmdLine(tname + (targ ? ' ' + targ : ''));
    if (out.out) appendOutput(out.out);
    var ex = aiExplain || out.explain;
    if (aiSay && aiSay !== ex) appendLine('sayline', aiSay);
    if (ex) appendLine('explain', ex);
    return { ok: true, handled: true };
  }

  // execute a plan (AI / local / closest)
  function execPlan(plan, rawText) {
    if (!plan) return { ok: false };
    var text = String(rawText == null ? '' : rawText);
    if (plan.mode === 'python') { setMode('python'); return { ok: true }; }
    if (plan.app === 'mic') { startMic(); return { ok: true }; }
    if (plan.app === 'speed') {
      if (isPro()) { toast(ui().speedOn); appendLine('explain', ui().speedOn); }
      else { var sf = NF.byId(100); showLock(sf); }
      return { ok: true };
    }
    var feat = plan.feat ? NF.byId(plan.feat) : null;
    if (feat && feat.tier === 'pro' && !isPro()) { showLock(feat); return { ok: true, locked: true }; }

    if (plan.python) {
      return runPythonCode(plan.python, plan.explain || plan.say);
    }
    if (plan.tool) {
      var parts = String(plan.tool).trim().split(/\s+/);
      var tname = parts.shift();
      var targ = parts.join(' ') || text;
      if (plan.featText) targ = plan.featText;
      var r = showToolResult(tname, targ, feat, plan.explain, plan.say);
      if (r.ok) return r;
    }
    if (plan.cmds && plan.cmds.length) {
      var allOk = true, didAny = false;
      for (var i = 0; i < plan.cmds.length; i++) {
        var rr = runOneShell(plan.cmds[i]);
        if (rr.mode || rr.clear) return { ok: true };
        didAny = true;
        if (!rr.ok) allOk = false;
        if (rr.explain && plan.cmds.length === 1) plan._detExplain = rr.explain;
        if (rr.err) break;
      }
      if (didAny) {
        var ex2 = plan.explain || plan.say || plan._detExplain;
        if (ex2) appendLine('explain', ex2);
        return { ok: allOk };
      }
    }
    if (feat) {
      var act = String(feat.action || '');
      if (act.indexOf('sim:') === 0) {
        var s = NTools.sim(act.slice(4), text, state.lang);
        addCmdLine(act.slice(4));
        if (s.out) appendOutput(s.out);
        if (plan.say) appendLine('sayline', plan.say);
        appendLine('explain', s.explain);
        return { ok: true };
      }
      if (act.indexOf('tool:') === 0) {
        return showToolResult(act.slice(5), plan.featText || text, feat, plan.explain, plan.say);
      }
      if (act.indexOf('shell:') === 0) {
        return runOneShell(act.slice(6));
      }
      if (act.indexOf('python:') === 0) {
        return runPythonCode(act.slice(7), plan.explain || plan.say);
      }
    }
    if (plan.explain) { appendLine('explain', plan.explain); return { ok: true }; }
    return { ok: false };
  }

  function isDirectCommand(t) {
    var first = String(t).trim().split(/\s+/)[0];
    if (/[\u0900-\u097F]/.test(t)) return false;
    if (!/^[a-z0-9_-]+$/i.test(first)) return false;
    return !!Brain.SHELL_CMDS[first.toLowerCase()];
  }

  function finishTurn() {
    histPos = -1;
    updatePrompt();
    updateCursor();
    scrollBottom();
    persist();
  }

  // main smart submit (shell/terminal mode)
  function smartSubmit(raw) {
    var line = String(raw == null ? '' : raw).trim();
    if (!line) return;
    if (busy) return;
    busy = true;
    addPromptLine(line);
    scrollBottom();

    if (isDirectCommand(line)) {
      var r = execPlan({ source: 'local', cmds: [line] }, line);
      if (!r.ok) {
        var p0 = Brain.localPlan(line, state.lang);
        if (p0 && !(p0.cmds && p0.cmds.length === 1 && p0.cmds[0] === line)) execPlan(p0, line);
      }
      busy = false;
      finishTurn();
      return;
    }

    var think = appendLine('thinking', ui().thinking);
    scrollBottom();
    var offline = !!window.RT_OFFLINE;
    var opts = { lang: state.lang, pro: isPro(), offline: offline, fetch: window.RT_FETCH };
    Promise.resolve().then(function () {
      return Brain.plan(line, opts);
    }).then(function (plan) {
      if (think && think.parentNode) think.parentNode.removeChild(think);
      if (!plan) plan = Brain.closestPlan(line, state.lang);
      var res = execPlan(plan, line);
      if (!res.ok && plan.source === 'ai') {
        var lp = Brain.localPlan(line, state.lang) || Brain.closestPlan(line, state.lang);
        if (lp) execPlan(lp, line);
      }
      busy = false;
      finishTurn();
    }).catch(function () {
      if (think && think.parentNode) think.parentNode.removeChild(think);
      var lp2 = Brain.localPlan(line, state.lang) || Brain.closestPlan(line, state.lang);
      execPlan(lp2, line);
      busy = false;
      finishTurn();
    });
  }

  // feature chip: runs its own action at once (no AI wait)
  function smartFeature(f) {
    var text = f.name[state.lang];
    if (f.n === 51) text = 'Kali Linux इन्स्टॉल कर';
    if (f.tier === 'pro' && !isPro()) {
      addPromptLine(text);
      showLock(f);
      finishTurn();
      return;
    }
    if (busy) return;
    busy = true;
    addPromptLine(text);
    var plan = Brain.featurePlan ? Brain.featurePlan(f) : { source: 'local', feat: f.n };
    plan.source = 'local';
    plan.featText = text;
    if (plan.tool) plan.tool = plan.tool + ' ' + text;
    var r = execPlan(plan, text);
    if (!r.ok && plan.tool) execPlan({ source: 'local', cmds: ['help'] }, text);
    busy = false;
    finishTurn();
  }

  // ---------- Python mode ----------
  function runPyCode(code) {
    var trimmed = String(code).trim();
    if (!trimmed) return;
    var nat = null;
    if (!PYLIB.looksLikePython(trimmed)) {
      try { nat = PYLIB.natural(trimmed); } catch (e) { nat = null; }
    }
    if (nat) {
      addCmdLine('python');
      var res = py.run(nat.code);
      if (res.out) appendOutput(res.out);
      if (!res.ok) { appendLine('err', res.err); appendLine('warn', ui().pyFail); }
      else appendLine('explain', PYLIB.explainNatural(nat.key, nat.args, state.lang));
      persist();
      return;
    }
    var r2 = py.run(code);
    addCmdLine('python');
    if (r2.out) appendOutput(r2.out);
    if (!r2.ok) {
      appendLine('err', r2.err);
      appendLine('warn', ui().pyFail);
    } else {
      appendLine('explain', ui().pyDone);
    }
    persist();
  }

  function pythonSmart(text, lineAdded) {
    var t = String(text == null ? '' : text).trim();
    if (!t) return;
    if (busy) return;
    if (!lineAdded) addPromptLine(t);
    scrollBottom();
    var low = t.toLowerCase().replace(/\s+/g, ' ');
    if (low === 'exit' || low === 'quit' || low === 'बाहेर' || low === 'बंद' || low === 'बाहर') {
      setMode('shell'); appendLine('explain', ui().backToShell); finishTurn(); return;
    }
    if (low === 'help' || low === 'help()' || low === 'मदत' || low === 'मदद') { appendOutput(ui().pyHelp); finishTurn(); return; }
    if (low === 'clear' || low === 'साफ' || low === 'साफ कर' || low === 'साफ करो') { clearScreen(); finishTurn(); return; }
    if (PYLIB.looksLikePython(t)) {
      if (/:\s*$/.test(t)) { pyBuffer = t; busy = false; finishTurn(); return; }
      runPyCode(t); finishTurn(); return;
    }
    var nat = null;
    try { nat = PYLIB.natural(t); } catch (e) {}
    if (nat) { pyHistory.push(t); runPyCode(t); finishTurn(); return; }

    // unknown sentence in Python mode: do the work with AI (Python code) or closest action
    busy = true;
    var think = appendLine('thinking', ui().thinking);
    var opts = { lang: state.lang, pro: isPro(), offline: !!window.RT_OFFLINE, fetch: window.RT_FETCH };
    Promise.resolve().then(function () {
      return Brain.planPython ? Brain.planPython(t, opts) : null;
    }).then(function (plan ) {
      if (think && think.parentNode) think.parentNode.removeChild(think);
      if (plan && plan.python) {
        pyHistory.push(t);
        var r = py.run(plan.python);
        addCmdLine('python');
        if (r.out) appendOutput(r.out);
        if (!r.ok) { appendLine('err', r.err); appendLine('warn', plan.explain || ui().pyFail); }
        else appendLine('explain', plan.explain || plan.say || ui().pyDone);
        busy = false; finishTurn(); return;
      }
      // try as a terminal request
      var lp = Brain.localPlan(t, state.lang);
      if (lp && (lp.cmds || lp.tool || lp.feat)) {
        setMode('shell');
        addPromptLine(t);
        execPlan(lp, t);
        busy = false;
        finishTurn(); return;
      }
      // closest: print what he wrote
      pyHistory.push(t);
      var safe = t.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      runPyCode('print("' + safe + '")');
      busy = false;
      finishTurn();
    }).catch(function () {
      if (think && think.parentNode) think.parentNode.removeChild(think);
      busy = false;
      finishTurn();
    });
  }

  function submitPythonLine(line) {
    if (pyBuffer !== null) {
      if (line.trim() === '') {
        var code = pyBuffer;
        pyBuffer = null;
        addPromptLine(line);
        runPyCode(code);
        updatePrompt();
        finishTurn();
        return;
      }
      if (/^[ \t]/.test(line) || /:\s*$/.test(line)) {
        pyBuffer += '\n' + line;
        addPromptLine(line);
        updatePrompt();
        return;
      }
      var pending = pyBuffer;
      pyBuffer = null;
      addPromptLine(line);
      runPyCode(pending);
      updatePrompt();
      pythonSmart(line, true);
      return;
    }
    pythonSmart(line);
  }

  // ---------- find in screen ----------
  var hits = [];
  var hitIdx = -1;
  function clearHits() {
    for (var i = 0; i < hits.length; i++) removeClass(hits[i], 'hit');
    hits = []; hitIdx = -1;
  }
  function doFind() {
    var q = String(findInput.value || '').trim().toLowerCase();
    clearHits();
    if (!q || !screenEl.children) return;
    var kids = screenEl.children;
    for (var i = 0; i < kids.length; i++) {
      var txt = (kids[i].textContent || '').toLowerCase();
      if (txt.indexOf(q) >= 0) { hits.push(kids[i]); addClass(kids[i], 'hit'); }
    }
    if (hits.length) { hitIdx = 0; jumpHit(); }
  }
  function jumpHit() {
    if (!hits.length) return;
    if (hitIdx >= hits.length) hitIdx = 0;
    if (hitIdx < 0) hitIdx = hits.length - 1;
    var el = hits[hitIdx];
    if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: 'center' }); } catch (e) {} }
  }
  function nextHit() {
    if (!hits.length) { doFind(); return; }
    hitIdx = (hitIdx + 1) % hits.length;
    jumpHit();
  }
  function closeFind() {
    removeClass(findBar, 'open');
    clearHits();
    findInput.value = '';
  }

  // ---------- drawer / menu / sheets ----------
  function openDrawer(open) {
    if (open) { addClass(drawer, 'open'); addClass(scrim, 'open'); }
    else { removeClass(drawer, 'open'); removeClass(scrim, 'open'); }
  }
  function openMore(open) {
    if (open) addClass(moreMenu, 'open'); else removeClass(moreMenu, 'open');
  }
  function doHelp() {
    if (state.mode === 'python') appendOutput(ui().pyHelp);
    else smartSubmit('help');
  }
  function doClear() { clearScreen(); }
  function doReset() {
    if (state.mode === 'python') setMode('shell');
    smartSubmit('reset');
  }
  function doNewSession() { clearScreen(); }

  function openSheet(el, open) {
    if (!el) return;
    if (open) addClass(el, 'open'); else removeClass(el, 'open');
  }

  function openCodeSheet() {
    openDrawer(false); openMore(false);
    if (!codeSheet) return;
    var u = ui();
    if (codeMsg) codeMsg.textContent = '';
    if (codeStatus) codeStatus.textContent = isPro() ? u.codeStatusPro : u.codeStatusFree;
    if (codeEntryWrap) codeEntryWrap.style.display = '';
    if (ownAsk) ownAsk.style.display = 'none';
    if (codeInput) codeInput.value = '';
    openSheet(codeSheet, true);
    try { if (codeInput) codeInput.focus(); } catch (e) {}
  }
  function closeCodeSheet() { openSheet(codeSheet, false); }

  function onCodeSubmit() {
    var u = ui();
    var val = codeInput ? codeInput.value : '';
    var r = Tier.tryCode(val);
    if (!r.ok) {
      if (codeMsg) codeMsg.textContent = r.reason === 'trial_over' ? u.codeTrialOver : u.codeWrong;
      return;
    }
    if (r.askOwn) {
      if (codeEntryWrap) codeEntryWrap.style.display = 'none';
      if (ownAsk) ownAsk.style.display = '';
      if (codeMsg) codeMsg.textContent = '';
      return;
    }
    // already active
    if (codeMsg) codeMsg.textContent = '';
    closeCodeSheet();
    afterTierChange(true);
  }

  function onOwnChoice(isOwn) {
    var u = ui();
    var st = Tier.chooseOwn(isOwn);
    closeCodeSheet();
    toast(st.permanent ? u.unlockedForever : u.unlockedTrial);
    afterTierChange(true);
  }

  function afterTierChange(justUnlocked) {
    updateTierChrome();
    renderQuick();
    if (featSheet && hasClass(featSheet, 'open')) renderFeatures();
    if (justUnlocked) {
      var u = ui();
      try { appendLine('explain', Tier.status().permanent ? u.unlockedForever : u.unlockedTrial); } catch (e) {}
    }
    if (pendingPro && justUnlocked) {
      var f = pendingPro;
      pendingPro = null;
      smartFeature(f);
    }
  }

  function renderFeatures() {
    if (!featList || !NF) return;
    var u = ui();
    featList.innerHTML = '';
    var pro = isPro();
    NF.LIST.forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'featitem' + ((f.tier === 'pro' && !pro) ? ' locked' : ' unlocked');
      var n = document.createElement('span'); n.className = 'n'; n.textContent = String(f.n);
      var name = document.createElement('span'); name.textContent = f.name[state.lang];
      var tag = document.createElement('span'); tag.className = 'tag';
      tag.textContent = f.tier === 'pro' ? (pro ? 'Pro ✓' : 'Pro 🔒') : u.free;
      b.appendChild(n); b.appendChild(name); b.appendChild(tag);
      b.addEventListener('click', function () {
        openSheet(featSheet, false);
        smartFeature(f);
      });
      featList.appendChild(b);
    });
  }
  function openFeatSheet() {
    openDrawer(false); openMore(false);
    renderFeatures();
    openSheet(featSheet, true);
  }

  // ---------- mic ----------
  var recog = null;
  function startMic() {
    var u = ui();
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast(u.micNo); return; }
    try {
      var rec = new SR();
      rec.lang = state.lang === 'hi' ? 'hi-IN' : (state.lang === 'en' ? 'en-IN' : 'mr-IN');
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      recog = rec;
      if (micBtn) addClass(micBtn, 'listening');
      toast(u.listening);
      rec.onresult = function (ev) {
        try {
          var txt = ev.results[0][0].transcript;
          cmdEl.value = '';
          smartSubmit(txt);
        } catch (e) {}
      };
      rec.onerror = function () { toast(u.micErr); };
      rec.onend = function () { if (micBtn) removeClass(micBtn, 'listening'); recog = null; };
      rec.start();
    } catch (e) { toast(u.micErr); }
  }

  // ---------- events ----------
  if (formEl) formEl.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var v = cmdEl.value;
    cmdEl.value = '';
    if (state.mode === 'python') submitPythonLine(String(v).trim());
    else smartSubmit(v);
    try { cmdEl.focus(); } catch (e) {}
  });
  if (cmdEl) {
    cmdEl.addEventListener('input', updateCursor);
    cmdEl.addEventListener('keyup', updateCursor);
    cmdEl.addEventListener('click', updateCursor);
    cmdEl.addEventListener('scroll', updateCursor);
    cmdEl.addEventListener('keydown', function (ev) {
      var key = (ev.key || '').toLowerCase();
      if (ev.ctrlKey || ctrlArm) {
        if (key === 'c') { ev.preventDefault(); cmdEl.value = ''; appendLine('trans', '^C'); ctrlArm = false; syncMods(); updateCursor(); return; }
        if (key === 'l') { ev.preventDefault(); clearScreen(); ctrlArm = false; syncMods(); return; }
        if (key === 'u') { ev.preventDefault(); cmdEl.value = ''; ctrlArm = false; syncMods(); updateCursor(); return; }
        ctrlArm = false; syncMods();
      }
      if (ev.key === 'ArrowUp') { ev.preventDefault(); histPrev(); updateCursor(); }
      else if (ev.key === 'ArrowDown') { ev.preventDefault(); histNext(); updateCursor(); }
      else if (ev.key === 'Home') { ev.preventDefault(); setCaret(0); updateCursor(); }
      else if (ev.key === 'End') { ev.preventDefault(); setCaret((cmdEl.value || '').length); updateCursor(); }
    });
  }
  document.querySelectorAll('.lang').forEach(function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-lang');
      if (l === state.lang) return;
      state.lang = l;
      shell.lang = l;
      updateChrome();
      renderWelcome();
      persist();
    });
  });
  document.querySelectorAll('.mode').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = b.getAttribute('data-mode');
      if (m !== state.mode) setMode(m);
    });
  });
  if (keysEl) {
    document.querySelectorAll('.key').forEach(function (b) {
      b.addEventListener('click', function () { onKey(b.getAttribute('data-k')); });
    });
  }
  if (tabShell) tabShell.addEventListener('click', function () { if (state.mode !== 'shell') setMode('shell'); });
  if (tabPython) tabPython.addEventListener('click', function () { if (state.mode !== 'python') setMode('python'); });
  if (menuBtn) menuBtn.addEventListener('click', function () { openMore(false); openDrawer(!hasClass(drawer, 'open')); });
  if (scrim) scrim.addEventListener('click', function () { openDrawer(false); });
  if (moreBtn) moreBtn.addEventListener('click', function () { openDrawer(false); openMore(!hasClass(moreMenu, 'open')); });
  if (drawerHelp) drawerHelp.addEventListener('click', function () { openDrawer(false); doHelp(); });
  if (drawerFeatures) drawerFeatures.addEventListener('click', openFeatSheet);
  if (drawerCode) drawerCode.addEventListener('click', openCodeSheet);
  if (drawerNew) drawerNew.addEventListener('click', function () { openDrawer(false); doNewSession(); });
  if (drawerClear) drawerClear.addEventListener('click', function () { openDrawer(false); doClear(); });
  if (drawerReset) drawerReset.addEventListener('click', function () { openDrawer(false); doReset(); });
  if (moreHelp) moreHelp.addEventListener('click', function () { openMore(false); doHelp(); });
  if (moreNew) moreNew.addEventListener('click', function () { openMore(false); doNewSession(); });
  if (moreClear) moreClear.addEventListener('click', function () { openMore(false); doClear(); });
  if (moreReset) moreReset.addEventListener('click', function () { openMore(false); doReset(); });
  if (searchBtn) searchBtn.addEventListener('click', function () {
    openDrawer(false); openMore(false);
    if (hasClass(findBar, 'open')) closeFind();
    else { addClass(findBar, 'open'); try { findInput.focus(); } catch (e) {} }
  });
  if (findNext) findNext.addEventListener('click', nextHit);
  if (findClose) findClose.addEventListener('click', closeFind);
  if (findInput) findInput.addEventListener('input', doFind);
  if (findInput) findInput.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); nextHit(); } });
  if (micBtn) micBtn.addEventListener('click', startMic);
  if (tierBtn) tierBtn.addEventListener('click', openCodeSheet);
  if (codeSubmit) codeSubmit.addEventListener('click', onCodeSubmit);
  if (codeClose) codeClose.addEventListener('click', closeCodeSheet);
  if (codeClose2) codeClose2.addEventListener('click', closeCodeSheet);
  if (ownYes) ownYes.addEventListener('click', function () { onOwnChoice(true); });
  if (ownNo) ownNo.addEventListener('click', function () { onOwnChoice(false); });
  if (codeInput) codeInput.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); onCodeSubmit(); } });
  if (featClose) featClose.addEventListener('click', function () { openSheet(featSheet, false); });

  updateChrome();
  renderWelcome();
  updatePrompt();
  try { cmdEl.focus(); } catch (e) {}

  // expose a few internals for the smoke test (not used by the UI)
  window.__nova = { smartSubmit: smartSubmit, pythonSmart: pythonSmart, execPlan: execPlan };
})();
