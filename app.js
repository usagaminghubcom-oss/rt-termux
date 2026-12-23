/* Nova Hacking — UI wiring (Termux-style shell + Python mode). */
(function () {
  'use strict';
  var RT = window.RT;
  var PYLIB = window.RTPython;

  var UI = {
    mr: {
      tabs: { shell: 'टर्मिनल', python: 'Python' },
      placeholderShell: 'कमांड लिही... (उदा. फाइल्स दाखव)',
      placeholderPy: 'Python कोड किंवा मराठी वाक्य... (उदा. 1 ते 10 पर्यंत छाप)',
      run: 'चालव',
      hint: 'खाली मराठी, हिंदी किंवा इंग्रजीत लिही. उदा. <b>फाइल्स दाखव</b>, <b>फोल्डर बनव test</b>, <b>आजची तारीख</b>. सगळ्या कमांडसाठी <b>मदत</b> टाइप कर.',
      pyWelcome: 'Python मोड सुरू!\nथेट Python कोड लिही — उदा. <b>print("नमस्कार")</b> — किंवा मराठी/हिंदीत लिही: <b>नमस्कार छाप</b>, <b>1 ते 10 पर्यंत छाप</b>, <b>5 आणि 3 ची बेरीज</b>.\nमी त्याचा Python कोड बनवून चालवतो आणि निकाल दाखवतो. मदतीसाठी <b>help()</b> किंवा <b>मदत</b>. बाहेर पडायला <b>exit</b>.',
      warn: 'हे ॲप फक्त शिकण्यासाठी आहे. याचा वापर करून कोणाच्या फोन, खातं किंवा नेटवर्कमध्ये जबरदस्तीने शिरायचं नाही. गैरवापर झाल्यास आमचा जबाबदार राहणार नाही — रोहन ठाकरे कडून माहिती.',
      warnOk: 'समजलं',
      pyDone: 'कोड चालला',
      pyFail: 'Python कोड चालला नाही. वरची चूक पहा.',
      unknownPy: "हे माझ्या Python मोडला समजलं नाही. help() किंवा मदत टाइप कर.",
      backToShell: 'टर्मिनलवर परत आलं.',
      findPh: 'स्क्रीनमध्ये शोध...',
      findNext: 'पुढे',
      findClose: 'बंद',
      menuHelp: 'मदत / Help',
      menuClear: 'स्क्रीन साफ कर',
      menuReset: 'रीसेट',
      pyHelp: [
        'Python मोड — मदत',
        '',
        '1) थेट Python कोड:',
        '   print("नमस्कार")',
        '   x = 5; print(x * 2)',
        '   for i in range(3): print(i)',
        "   (अनेक ओळींचा ब्लॉक हवा असेल तर ':' नंतरच्या ओळी स्पेसने सुरू कर; रिकामी ओळ = ब्लॉक चालव)",
        '',
        '2) मराठी/हिंदी वाक्य लिहिलं तर मी Python कोड बनवून चालवतो:',
        '   नमस्कार छाप          → print("नमस्कार")',
        '   1 ते 10 पर्यंत छाप    → for i in range(1, 11): print(i)',
        '   5 आणि 3 ची बेरीज    → print(a + b)',
        '   7 चा पाढा             → पाढ्याचा कोड',
        '   5 चा फॅक्टोरियल      → फॅक्टोरियलचा कोड',
        '   10 सम आहे का          → सम/विषम तपासणी',
        '   5 चा वर्ग / 3 चा घन  → वर्ग/घन',
        '   नमस्कार 3 वेळा छाप   → for loop ने छाप',
        '   नमस्कार उलटा छाप     → उलटा मजकूर',
        '',
        '3) चालतं: print, variables, if/elif/else, for, while, def, list, dict, string, f-string, range, len, sum, min, max, sorted, import math/random.',
        '   नाही: classes, files, input(), pip, इंटरनेट.',
        '',
        'बाहेर पडायला: exit'
      ].join('\n')
    },
    hi: {
      tabs: { shell: 'टर्मिनल', python: 'Python' },
      placeholderShell: 'कमांड लिखो... (जैसे फाइलें दिखाओ)',
      placeholderPy: 'Python कोड या हिंदी वाक्य... (जैसे 1 से 10 तक छापो)',
      run: 'चलाओ',
      hint: 'नीचे मराठी, हिंदी या अंग्रेज़ी में लिखो. जैसे <b>फाइलें दिखाओ</b>, <b>फ़ोल्डर बनाओ test</b>, <b>आज की तारीख</b>. सारे कमांड के लिए <b>मदद</b> टाइप करो.',
      pyWelcome: 'Python मोड शुरू!\nसीधा Python कोड लिखो — जैसे <b>print("नमस्ते")</b> — या हिंदी/मराठी में लिखो: <b>नमस्ते छापो</b>, <b>1 से 10 तक छापो</b>, <b>5 और 3 को जोड़ो</b>.\nमैं उसका Python कोड बनाकर चलाता हूँ और नतीजा दिखाता हूँ. मदद के लिए <b>help()</b> या <b>मदद</b>. बाहर निकलने के लिए <b>exit</b>.',
      warn: 'यह ऐप सिर्फ सीखने के लिए है। इसका इस्तेमाल करके किसी के फोन, खाते या नेटवर्क में ज़बरदस्ती घुसना नहीं है। गैरइस्तेमाल होने पर हमारी ज़िम्मेदारी नहीं रहेगी — रोहन ठाकरे की ओर से जानकारी।',
      warnOk: 'ठीक है',
      pyDone: 'कोड चला',
      pyFail: 'Python कोड नहीं चला. ऊपर की गलती देखो.',
      unknownPy: 'यह Python मोड को समझ नहीं आया. help() या मदद टाइप करो.',
      backToShell: 'टर्मिनल पर वापस आ गए.',
      findPh: 'स्क्रीन में खोजो...',
      findNext: 'आगे',
      findClose: 'बंद',
      menuHelp: 'मदद / Help',
      menuClear: 'स्क्रीन साफ करो',
      menuReset: 'रीसेट',
      pyHelp: [
        'Python मोड — मदद',
        '',
        '1) सीधा Python कोड:',
        '   print("नमस्ते")',
        '   x = 5; print(x * 2)',
        '   for i in range(3): print(i)',
        '   (कई लाइन का ब्लॉक चाहिए तो \':\' के बाद की लाइनें स्पेस से शुरू करो; खाली लाइन = ब्लॉक चलाओ)',
        '',
        '2) हिंदी/मराठी वाक्य लिखोगे तो मैं Python कोड बनाकर चलाऊँगा:',
        '   नमस्ते छापो          → print("नमस्ते")',
        '   1 से 10 तक छापो     → for i in range(1, 11): print(i)',
        '   5 और 3 को जोड़ो     → print(a + b)',
        '   7 का पाढ़ा           → पाढ़े का कोड',
        '   5 का फैक्टोरियल     → फैक्टोरियल का कोड',
        '   10 सम है क्या        → सम/विषम जाँच',
        '   5 का वर्ग / 3 का घन → वर्ग/घन',
        '   नमस्ते 3 बार छापो   → for loop से छाप',
        '   नमस्कार उलटा छाप       → उल्टा टेक्स्ट',
        '',
        '3) चलता है: print, variables, if/elif/else, for, while, def, list, dict, string, f-string, range, len, sum, min, max, sorted, import math/random.',
        '   नहीं: classes, files, input(), pip, इंटरनेट.',
        '',
        'बाहर निकलने के लिए: exit'
      ].join('\n')
    },
    en: {
      tabs: { shell: 'Terminal', python: 'Python' },
      placeholderShell: 'Type a command... (e.g. ls or फाइल्स दाखव)',
      placeholderPy: 'Python code or a Marathi/Hindi sentence... (e.g. 1 ते 10 पर्यंत छाप)',
      run: 'Run',
      hint: 'Type below in Marathi, Hindi or English. Try <b>फाइल्स दाखव</b>, <b>फोल्डर बनव test</b>, <b>आजची तारीख</b>, or plain <b>ls</b>. Type <b>help</b> for all commands.',
      pyWelcome: 'Python mode is on!\nType Python code directly — e.g. <b>print("hello")</b> — or type a Marathi/Hindi sentence: <b>नमस्कार छाप</b>, <b>1 ते 10 पर्यंत छाप</b>, <b>5 आणि 3 ची बेरीज</b>.\nI turn it into Python code, run it and show the result. <b>help()</b> for help. <b>exit</b> to go back.',
      warn: "This app is for learning only. Don't use it to force your way into anyone's phone, account or network. If it's misused, we take no responsibility — info from Rohan Thakare.",
      warnOk: 'Got it',
      pyDone: 'Code ran',
      pyFail: "The Python code didn't run. See the error above.",
      unknownPy: "Python mode didn't understand that. Type help() or help.",
      backToShell: 'Back to the terminal.',
      findPh: 'Find in screen...',
      findNext: 'Next',
      findClose: 'Close',
      menuHelp: 'Help',
      menuClear: 'Clear screen',
      menuReset: 'Reset',
      pyHelp: [
        'Python mode — help',
        '',
        '1) Real Python code:',
        '   print("hello")',
        '   x = 5; print(x * 2)',
        '   for i in range(3): print(i)',
        "   (for a multi-line block, indent the lines after ':' with spaces; an empty line runs the block)",
        '',
        '2) Marathi/Hindi sentences also work — I build Python code and run it:',
        '   नमस्कार छाप          → print("नमस्कार")',
        '   1 ते 10 पर्यंत छाप    → for i in range(1, 11): print(i)',
        '   5 आणि 3 ची बेरीज    → print(a + b)',
        '   7 चा पाढा             → table code',
        '   5 चा फॅक्टोरियल      → factorial code',
        '   10 सम आहे का          → even/odd check',
        '   5 चा वर्ग / 3 चा घन  → square / cube',
        '   नमस्कार 3 वेळा छाप   → print in a loop',
        '   नमस्कार उलटा छाप     → reversed text',
        '',
        '3) Works: print, variables, if/elif/else, for, while, def, list, dict, string, f-string, range, len, sum, min, max, sorted, import math/random.',
        '   Not included: classes, files, input(), pip, internet.',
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
  var drawerClear = byId('drawerClear');
  var drawerReset = byId('drawerReset');
  var moreHelp = byId('moreHelp');
  var moreClear = byId('moreClear');
  var moreReset = byId('moreReset');
  var plusBtn = byId('plusBtn');

  function ui() { return UI[state.lang]; }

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

  function updatePrompt() {
    promptEl.textContent = promptText();
  }

  function hasClass(el, c) {
    return (' ' + (el.className || '') + ' ').indexOf(' ' + c + ' ') >= 0;
  }
  function addClass(el, c) {
    if (!hasClass(el, c)) el.className = (el.className ? el.className + ' ' : '') + c;
  }
  function removeClass(el, c) {
    el.className = (' ' + (el.className || '') + ' ').replace(' ' + c + ' ', ' ').trim();
  }

  function appendLine(cls, text) {
    var d = document.createElement('div');
    d.className = 'entry ' + cls;
    d.textContent = text;
    screenEl.appendChild(d);
    return d;
  }

  function appendOutput(text) {
    var t = String(text);
    t = t.replace(/RT Terminal/g, 'Nova Hacking');
    if (t.charAt(t.length - 1) === '\n') t = t.slice(0, -1);
    var d = document.createElement('div');
    d.className = 'entry out';
    d.textContent = t;
    screenEl.appendChild(d);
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
    var l1 = document.createElement('div');
    l1.className = 'entry welcome-line';
    l1.innerHTML = '<span class="wl-dim">Welcome to </span><span class="wl-brand">Nova Hacking</span>';
    screenEl.appendChild(l1);
    appendLine('welcome-line', 'Termux Environment v0.118.0');
    appendLine('welcome-line', "Type 'help' for available commands");
    appendLine('dashline', '------------------------------');
    var d = document.createElement('div');
    d.className = 'entry demo-line';
    d.innerHTML = '<span class="demo-prompt">nova@linux:~$</span> <span class="demo-cmd">pkg install python</span><span class="demo-cursor">█</span>';
    screenEl.appendChild(d);
    var h = appendLine('hint', '');
    if (state.mode === 'python') h.innerHTML = ui().pyWelcome;
    else h.innerHTML = ui().hint;
  }

  function renderWelcome() {
    screenEl.innerHTML = '';
    renderWarningIfNeeded();
    renderHome();
    updateCursor();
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
    runBtn.textContent = u.run;
    findInput.placeholder = u.findPh;
    findNext.textContent = u.findNext;
    findClose.textContent = u.findClose;
    drawerHelp.textContent = u.menuHelp;
    drawerClear.textContent = u.menuClear;
    drawerReset.textContent = u.menuReset;
    moreHelp.textContent = u.menuHelp;
    moreClear.textContent = u.menuClear;
    moreReset.textContent = u.menuReset;
    updatePrompt();
    updateCursor();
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

  function setCaret(pos) {
    try { cmdEl.setSelectionRange(pos, pos); } catch (e) {}
  }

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
      if (k === 'ctrl') {
        if (ctrlArm) addClass(btns[i], 'active'); else removeClass(btns[i], 'active');
      }
      if (k === 'alt') {
        if (altArm) addClass(btns[i], 'active'); else removeClass(btns[i], 'active');
      }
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
    if (histPos < 0) {
      if (!list.length) return;
      histPos = list.length - 1;
      cmdEl.value = list[histPos] || '';
      setCaret(cmdEl.value.length);
      return;
    }
    if (histPos < list.length - 1) {
      histPos++;
      cmdEl.value = list[histPos] || '';
    } else {
      histPos = -1;
      cmdEl.value = '';
    }
    setCaret(cmdEl.value.length);
  }

  function onKey(k) {
    if (k === 'ctrl') { ctrlArm = !ctrlArm; altArm = false; syncMods(); return; }
    if (k === 'alt') { altArm = !altArm; ctrlArm = false; syncMods(); return; }
    switch (k) {
      case 'esc':
        cmdEl.value = '';
        pyBuffer = null;
        histPos = -1;
        updatePrompt();
        break;
      case 'pipe': insertText('|'); break;
      case 'tilde': insertText('~'); break;
      case 'caret': insertText('^'); break;
      case 'trash':
        cmdEl.value = '';
        pyBuffer = null;
        histPos = -1;
        updatePrompt();
        break;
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

  function submitShell(line) {
    var r;
    try { r = RT.runInput(shell, line, state.lang); }
    catch (e) { r = { kind: 'error', err: String(e && e.message ? e.message : e), explain: RT.MSG[state.lang].failed }; }
    if (r.kind === 'python') { setMode('python'); return; }
    if (r.kind === 'clear') { clearScreen(); return; }
    if (r.kind === 'reset') {
      screenEl.innerHTML = '';
      renderWarningIfNeeded();
      renderHome();
      if (r.cmd) appendLine('trans', '→ ' + r.cmd);
      if (r.explain) appendLine('explain', r.explain);
    } else if (r.kind === 'unknown') {
      appendLine('warn', r.explain || RT.MSG[state.lang].unknown);
    } else {
      if (r.cmd && r.translated) appendLine('trans', '→ ' + r.cmd);
      if (r.out) appendOutput(r.out);
      if (r.err) appendLine('err', r.err.replace(/\n$/, ''));
      if (r.explain) appendLine(r.kind === 'error' ? 'warn' : 'explain', r.explain);
    }
  }

  function runPyCode(code) {
    var trimmed = String(code).trim();
    if (!trimmed) return;
    var nat = null;
    if (!PYLIB.looksLikePython(trimmed)) {
      try { nat = PYLIB.natural(trimmed); } catch (e) { nat = null; }
    }
    var res;
    if (nat) {
      appendLine('trans', '→ Python:\n' + nat.code);
      res = py.run(nat.code);
      if (res.out) appendOutput(res.out);
      if (!res.ok) {
        appendLine('err', res.err);
        appendLine('warn', ui().pyFail);
      } else {
        appendLine('explain', PYLIB.explainNatural(nat.key, nat.args, state.lang));
      }
    } else {
      res = py.run(code);
      if (res.out) appendOutput(res.out);
      if (!res.ok) {
        appendLine('err', res.err);
        if (/[\u0900-\u097F]/.test(trimmed)) appendLine('warn', ui().unknownPy);
        else appendLine('warn', ui().pyFail);
      } else {
        appendLine('explain', ui().pyDone);
      }
    }
    persist();
  }

  function submitPython(line) {
    var u = ui();
    if (pyBuffer !== null) {
      if (line.trim() === '') {
        var code = pyBuffer;
        pyBuffer = null;
        runPyCode(code);
        updatePrompt();
        return;
      }
      if (/^[ \t]/.test(line) || /:\s*$/.test(line)) {
        pyBuffer += '\n' + line;
        updatePrompt();
        return;
      }
      var pending = pyBuffer;
      pyBuffer = null;
      runPyCode(pending);
      updatePrompt();
    }
    var t = line.trim();
    if (!t) return;
    pyHistory.push(t);
    var low = t.toLowerCase().replace(/\s+/g, ' ');
    if (low === 'exit' || low === 'quit' || low === 'बाहेर' || low === 'बंद' || low === 'बाहर') {
      setMode('shell');
      appendLine('explain', u.backToShell);
      return;
    }
    if (low === 'help' || low === 'help()' || low === 'मदत' || low === 'मदद') {
      appendOutput(u.pyHelp);
      return;
    }
    if (low === 'clear' || low === 'साफ' || low === 'साफ कर' || low === 'साफ करो') { clearScreen(); return; }
    if (/:\s*$/.test(t)) {
      pyBuffer = line;
      updatePrompt();
      return;
    }
    runPyCode(line);
  }

  function submit(raw) {
    var line = String(raw == null ? '' : raw).trim();
    if (!line && !(state.mode === 'python' && pyBuffer !== null)) return;
    var prefix = promptText() + ' ';
    var pl = document.createElement('div');
    pl.className = 'entry promptline';
    var ps1 = document.createElement('span');
    ps1.className = 'ps1';
    ps1.textContent = prefix;
    var typed = document.createElement('span');
    typed.className = 'typed';
    typed.textContent = line;
    pl.appendChild(ps1);
    pl.appendChild(typed);
    screenEl.appendChild(pl);

    if (state.mode === 'python') submitPython(line);
    else submitShell(line);

    histPos = -1;
    updatePrompt();
    updateCursor();
    screenEl.scrollTop = screenEl.scrollHeight;
    persist();
  }

  // ---------- find in screen ----------
  var hits = [];
  var hitIdx = -1;
  function clearHits() {
    for (var i = 0; i < hits.length; i++) removeClass(hits[i], 'hit');
    hits = [];
    hitIdx = -1;
  }
  function doFind() {
    var q = String(findInput.value || '').trim().toLowerCase();
    clearHits();
    if (!q || !screenEl.children) return;
    var kids = screenEl.children;
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      var txt = (el.textContent || '').toLowerCase();
      if (txt.indexOf(q) >= 0) { hits.push(el); addClass(el, 'hit'); }
    }
    if (hits.length) {
      hitIdx = 0;
      jumpHit();
    } else {
      appendLine('warn', '—');
    }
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

  // ---------- drawer / menu ----------
  function openDrawer(open) {
    if (open) { addClass(drawer, 'open'); addClass(scrim, 'open'); }
    else { removeClass(drawer, 'open'); removeClass(scrim, 'open'); }
  }
  function openMore(open) {
    if (open) addClass(moreMenu, 'open'); else removeClass(moreMenu, 'open');
  }
  function doHelp() {
    if (state.mode === 'python') appendOutput(ui().pyHelp);
    else submit('help');
  }
  function doClear() { clearScreen(); }
  function doReset() {
    if (state.mode === 'python') setMode('shell');
    submit('reset');
  }

  formEl.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var v = cmdEl.value;
    cmdEl.value = '';
    submit(v);
    try { cmdEl.focus(); } catch (e) {}
  });

  cmdEl.addEventListener('input', updateCursor);
  cmdEl.addEventListener('keyup', updateCursor);
  cmdEl.addEventListener('click', updateCursor);
  cmdEl.addEventListener('scroll', updateCursor);
  cmdEl.addEventListener('keydown', function (ev) {
    var key = (ev.key || '').toLowerCase();
    if (ev.ctrlKey || ctrlArm) {
      if (key === 'c') {
        ev.preventDefault();
        cmdEl.value = '';
        appendLine('trans', '^C');
        ctrlArm = false; syncMods(); updateCursor();
        return;
      }
      if (key === 'l') {
        ev.preventDefault();
        clearScreen();
        ctrlArm = false; syncMods();
        return;
      }
      if (key === 'u') {
        ev.preventDefault();
        cmdEl.value = '';
        ctrlArm = false; syncMods(); updateCursor();
        return;
      }
      ctrlArm = false; syncMods();
    }
    if (ev.key === 'ArrowUp') { ev.preventDefault(); histPrev(); updateCursor(); }
    else if (ev.key === 'ArrowDown') { ev.preventDefault(); histNext(); updateCursor(); }
    else if (ev.key === 'Home') { ev.preventDefault(); setCaret(0); updateCursor(); }
    else if (ev.key === 'End') { ev.preventDefault(); setCaret((cmdEl.value || '').length); updateCursor(); }
  });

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
  tabShell.addEventListener('click', function () { if (state.mode !== 'shell') setMode('shell'); });
  tabPython.addEventListener('click', function () { if (state.mode !== 'python') setMode('python'); });

  if (menuBtn) menuBtn.addEventListener('click', function () { openMore(false); openDrawer(!hasClass(drawer, 'open')); });
  if (scrim) scrim.addEventListener('click', function () { openDrawer(false); });
  if (plusBtn) plusBtn.addEventListener('click', function () { openDrawer(false); openMore(false); clearScreen(); });
  if (moreBtn) moreBtn.addEventListener('click', function () { openDrawer(false); openMore(!hasClass(moreMenu, 'open')); });
  if (drawerHelp) drawerHelp.addEventListener('click', function () { openDrawer(false); doHelp(); });
  if (drawerClear) drawerClear.addEventListener('click', function () { openDrawer(false); doClear(); });
  if (drawerReset) drawerReset.addEventListener('click', function () { openDrawer(false); doReset(); });
  if (moreHelp) moreHelp.addEventListener('click', function () { openMore(false); doHelp(); });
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
  if (findInput) findInput.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') { ev.preventDefault(); nextHit(); }
  });

  updateChrome();
  renderWelcome();
  updatePrompt();
  try { cmdEl.focus(); } catch (e) {}
})();
