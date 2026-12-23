/* RT Terminal — UI wiring (shell + Python mode). */
(function () {
  'use strict';
  var RT = window.RT;
  var PYLIB = window.RTPython;

  var UI = {
    mr: {
      welcome: 'नमस्कार रोहन! हे <b>RT Terminal</b> आहे — तुझं स्वतःचं टर्मिनल.\nखाली मराठी, हिंदी किंवा इंग्रजीत लिही. उदा. <b>फाइल्स दाखव</b>, <b>फोल्डर बनव test</b>, <b>आजची तारीख</b>.\nसगळ्या कमांडसाठी <b>मदत</b> टाइप कर. Python साठी वर <b>Python</b> दाब किंवा <b>python</b> लिही.',
      pyWelcome: 'Python मोड सुरू!\nथेट Python कोड लिही — उदा. <b>print("नमस्कार")</b> — किंवा मराठी/हिंदीत लिही: <b>नमस्कार छाप</b>, <b>1 ते 10 पर्यंत छाप</b>, <b>5 आणि 3 ची बेरीज</b>.\nमी त्याचा Python कोड बनवून चालवतो आणि निकाल दाखवतो. मदतीसाठी <b>help()</b> किंवा <b>मदत</b>. बाहेर पडायला <b>exit</b>.',
      placeholderShell: 'कमांड लिही... (उदा. फाइल्स दाखव)',
      placeholderPy: 'Python कोड किंवा मराठी वाक्य... (उदा. 1 ते 10 पर्यंत छाप)',
      run: 'चालव',
      tabs: { shell: 'टर्मिनल', python: 'Python' },
      chipsShell: ['फाइल्स दाखव', 'फोल्डर बनव test', 'फाइल दाखव welcome.txt', 'आजची तारीख', 'मदत'],
      chipsPy: ['नमस्कार छाप', '1 ते 10 पर्यंत छाप', '5 आणि 3 ची बेरीज', '7 चा पाढा', 'print("नमस्कार")'],
      warn: 'हे फक्त शिकायला व स्वतःच्या डिव्हाइससाठी; कोणाच्या फोन/खात्यात जबरदस्तीने शिरायचं नाही — गैरवापर केल्यास जबाबदारी वापरणाऱ्याची.',
      warnOk: 'समजलं',
      pyDone: 'कोड चालला',
      pyFail: 'Python कोड चालला नाही. वरची चूक पहा.',
      unknownPy: "हे माझ्या Python मोडला समजलं नाही. help() किंवा मदत टाइप कर.",
      backToShell: 'टर्मिनलवर परत आलं.',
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
      welcome: 'नमस्ते रोहन! यह <b>RT Terminal</b> है — तुम्हारा अपना टर्मिनल.\nनीचे मराठी, हिंदी या अंग्रेज़ी में लिखो. जैसे <b>फाइलें दिखाओ</b>, <b>फ़ोल्डर बनाओ test</b>, <b>आज की तारीख</b>.\nसारे कमांड देखने के लिए <b>मदद</b> टाइप करो. Python के लिए ऊपर <b>Python</b> दबाओ या <b>python</b> लिखो.',
      pyWelcome: 'Python मोड शुरू!\nसीधा Python कोड लिखो — जैसे <b>print("नमस्ते")</b> — या हिंदी/मराठी में लिखो: <b>नमस्ते छापो</b>, <b>1 से 10 तक छापो</b>, <b>5 और 3 को जोड़ो</b>.\nमैं उसका Python कोड बनाकर चलाता हूँ और नतीजा दिखाता हूँ. मदद के लिए <b>help()</b> या <b>मदद</b>. बाहर निकलने के लिए <b>exit</b>.',
      placeholderShell: 'कमांड लिखो... (जैसे फाइलें दिखाओ)',
      placeholderPy: 'Python कोड या हिंदी वाक्य... (जैसे 1 से 10 तक छापो)',
      run: 'चलाओ',
      tabs: { shell: 'टर्मिनल', python: 'Python' },
      chipsShell: ['फाइलें दिखाओ', 'फ़ोल्डर बनाओ test', 'फ़ाइल दिखाओ welcome.txt', 'आज की तारीख', 'मदद'],
      chipsPy: ['नमस्ते छापो', '1 से 10 तक छापो', '5 और 3 को जोड़ो', '7 का पाढा', 'print("नमस्ते")'],
      warn: 'यह सिर्फ़ सीखने और अपने डिवाइस के लिए है; किसी के फ़ोन/खाते में ज़बरदस्ती घुसना नहीं — दुरुपयोग की ज़िम्मेदारी इस्तेमाल करने वाले की.',
      warnOk: 'ठीक है',
      pyDone: 'कोड चला',
      pyFail: 'Python कोड नहीं चला. ऊपर की गलती देखो.',
      unknownPy: 'यह Python मोड को समझ नहीं आया. help() या मदद टाइप करो.',
      backToShell: 'टर्मिनल पर वापस आ गए.',
      pyHelp: [
        'Python मोड — मदद',
        '',
        '1) सीधा Python कोड:',
        '   print("नमस्ते")',
        '   x = 5; print(x * 2)',
        '   for i in range(3): print(i)',
        "   (कई लाइन का ब्लॉक चाहिए तो ':' के बाद की लाइनें स्पेस से शुरू करो; खाली लाइन = ब्लॉक चलाओ)",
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
      welcome: 'Namaskar Rohan! This is <b>RT Terminal</b> — your own terminal.\nType below in Marathi, Hindi or English, e.g. <b>फाइल्स दाखव</b>, <b>फोल्डर बनव test</b>, <b>आजची तारीख</b>, or plain <b>ls</b>.\nType <b>help</b> to see all commands. For Python, tap <b>Python</b> above or type <b>python</b>.',
      pyWelcome: 'Python mode is on!\nType Python code directly — e.g. <b>print("hello")</b> — or type a Marathi/Hindi sentence: <b>नमस्कार छाप</b>, <b>1 ते 10 पर्यंत छाप</b>, <b>5 आणि 3 ची बेरीज</b>.\nI turn it into Python code, run it and show the result. <b>help()</b> for help. <b>exit</b> to go back.',
      placeholderShell: 'Type a command... (e.g. ls or फाइल्स दाखव)',
      placeholderPy: 'Python code or a Marathi/Hindi sentence... (e.g. 1 ते 10 पर्यंत छाप)',
      run: 'Run',
      tabs: { shell: 'Terminal', python: 'Python' },
      chipsShell: ['ls', 'create folder test', 'cat welcome.txt', 'date', 'help'],
      chipsPy: ['print("hello")', '1 ते 10 पर्यंत छाप', '5 आणि 3 ची बेरीज', '7 चा पाढा', 'help()'],
      warn: "This is only for learning and for your own device; do not force your way into anyone's phone/account — misuse is the user's responsibility.",
      warnOk: 'Got it',
      pyDone: 'Code ran',
      pyFail: "The Python code didn't run. See the error above.",
      unknownPy: "Python mode didn't understand that. Type help() or help.",
      backToShell: 'Back to the terminal.',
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

  var screenEl = document.getElementById('screen');
  var cmdEl = document.getElementById('cmd');
  var formEl = document.getElementById('form');
  var chipsEl = document.getElementById('chips');
  var promptEl = document.getElementById('prompt');
  var runBtn = document.getElementById('runBtn');
  var tabShell = document.getElementById('tabShell');
  var tabPython = document.getElementById('tabPython');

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

  function updatePrompt() {
    if (state.mode === 'python') promptEl.textContent = pyBuffer !== null ? '...' : '>>>';
    else promptEl.textContent = shortCwd() + ' $';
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

  function renderWelcome() {
    screenEl.innerHTML = '';
    renderWarningIfNeeded();
    var d = document.createElement('div');
    d.className = 'entry welcome';
    d.innerHTML = state.mode === 'python' ? ui().pyWelcome : ui().welcome;
    screenEl.appendChild(d);
  }

  function buildChips() {
    chipsEl.innerHTML = '';
    var list = state.mode === 'python' ? ui().chipsPy : ui().chipsShell;
    list.forEach(function (label) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = label;
      b.addEventListener('click', function () { submit(label); });
      chipsEl.appendChild(b);
    });
  }

  function updateChrome() {
    document.querySelectorAll('.lang').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-lang') === state.lang);
    });
    tabShell.textContent = ui().tabs.shell;
    tabPython.textContent = ui().tabs.python;
    tabShell.classList.toggle('active', state.mode === 'shell');
    tabPython.classList.toggle('active', state.mode === 'python');
    cmdEl.placeholder = state.mode === 'python' ? ui().placeholderPy : ui().placeholderShell;
    runBtn.textContent = ui().run;
    buildChips();
    updatePrompt();
  }

  function setMode(mode) {
    state.mode = mode;
    pyBuffer = null;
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

  function submitShell(line) {
    var r;
    try { r = RT.runInput(shell, line, state.lang); }
    catch (e) { r = { kind: 'error', err: String(e && e.message ? e.message : e), explain: RT.MSG[state.lang].failed }; }
    if (r.kind === 'python') { setMode('python'); return; }
    if (r.kind === 'clear') { clearScreen(); return; }
    if (r.kind === 'reset') {
      screenEl.innerHTML = '';
      renderWarningIfNeeded();
      var wd = document.createElement('div');
      wd.className = 'entry welcome';
      wd.innerHTML = ui().welcome;
      screenEl.appendChild(wd);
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
    var prefix = state.mode === 'python' ? (pyBuffer !== null ? '... ' : '>>> ') : shell.prompt() + ' ';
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

    updatePrompt();
    screenEl.scrollTop = screenEl.scrollHeight;
    persist();
  }

  formEl.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var v = cmdEl.value;
    cmdEl.value = '';
    submit(v);
    try { cmdEl.focus(); } catch (e) {}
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
  tabShell.addEventListener('click', function () { if (state.mode !== 'shell') setMode('shell'); });
  tabPython.addEventListener('click', function () { if (state.mode !== 'python') setMode('python'); });

  updateChrome();
  renderWelcome();
  updatePrompt();
  try { cmdEl.focus(); } catch (e) {}
})();
