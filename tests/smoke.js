const fs = require('fs');
const path = require('path');
const RT = require(path.join(__dirname, '..', 'engine.js'));
const PY = require(path.join(__dirname, '..', 'python.js'));

function El(tag) {
  this.tag = tag; this.children = []; this.className = ''; this._text = ''; this._html = '';
  this.listeners = {}; this.attrs = {}; this.parentNode = null; this.value = '';
  this.placeholder = ''; this.style = {}; this.scrollTop = 0; this.scrollHeight = 0;
  this.clientHeight = 400; this.clientWidth = 240; this.scrollLeft = 0;
  this.selectionStart = 0; this.selectionEnd = 0; this.offsetWidth = 0;
}
Object.defineProperty(El.prototype, 'textContent', {
  get() { return this._text + this._html + this.children.map(c => c.textContent).join(''); },
  set(v) { this._text = String(v); this.children = []; this._html = ''; }
});
Object.defineProperty(El.prototype, 'innerHTML', {
  get() { return this._html + this.children.map(c => c.textContent).join(''); },
  set(v) { this._html = String(v); this._text = ''; this.children = []; }
});
El.prototype.appendChild = function (c) { this.children.push(c); c.parentNode = this; return c; };
El.prototype.removeChild = function (c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); c.parentNode = null; };
El.prototype.addEventListener = function (t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); };
El.prototype.getAttribute = function (k) { return this.attrs[k]; };
El.prototype.setAttribute = function (k, v) { this.attrs[k] = v; };
El.prototype.focus = function () {};
El.prototype.setSelectionRange = function (a, b) { this.selectionStart = a; this.selectionEnd = b; };
El.prototype.scrollIntoView = function () {};
El.prototype.classList = {
  toggle: function (c, on) {
    const parts = this._owner.className.split(/\s+/).filter(Boolean);
    const i = parts.indexOf(c);
    if (on === undefined) on = i < 0;
    if (on && i < 0) parts.push(c);
    if (!on && i >= 0) parts.splice(i, 1);
    this._owner.className = parts.join(' ');
  },
  add: function (c) { this.toggle(c, true); },
  remove: function (c) { this.toggle(c, false); }
};
El.prototype._bindClassList = function () { this.classList._owner = this; };

function makeEl(id) { const e = new El('div'); e.id = id; e._bindClassList(); return e; }
const ids = {};
['screen','cmd','form','prompt','runBtn','tabShell','tabPython','blockCursor','cursorMirror','keys',
 'findBar','findInput','findNext','findClose','menuBtn','moreBtn','searchBtn','plusBtn','drawer','scrim','moreMenu',
 'drawerHelp','drawerClear','drawerReset','moreHelp','moreClear','moreReset'].forEach(id => { ids[id] = makeEl(id); });
ids.cmd.selectionStart = 0; ids.cmd.selectionEnd = 0;
Object.defineProperty(ids.cmd, 'value', {
  get() { return this._value || ''; },
  set(v) { this._value = String(v); this.selectionStart = this._value.length; this.selectionEnd = this._value.length; }
});
const langBtns = ['mr','hi','en'].map(l => { const b = makeEl(''); b.attrs['data-lang'] = l; b._bindClassList(); return b; });
const modeBtns = ['shell','python'].map(m => { const b = makeEl(''); b.attrs['data-mode'] = m; b._bindClassList(); return b; });
const keyBtns = ['ctrl','left','down','right','tilde','pipe','caret','trash'].map(k => {
  const b = makeEl(''); b.attrs['data-k'] = k; b._bindClassList(); return b;
});
ids.keys.querySelectorAll = sel => sel === '.key' ? keyBtns : [];
[ids.drawer, ids.moreMenu, ids.findBar].forEach(el => {
  el.classList = {
    _owner: el,
    toggle(c, on) {
      const parts = el.className.split(/\s+/).filter(Boolean);
      const i = parts.indexOf(c);
      if (on === undefined) on = i < 0;
      if (on && i < 0) parts.push(c);
      if (!on && i >= 0) parts.splice(i, 1);
      el.className = parts.join(' ');
    },
    add(c) { this.toggle(c, true); },
    remove(c) { this.toggle(c, false); },
    contains(c) { return el.className.split(/\s+/).indexOf(c) >= 0; }
  };
});

const document = {
  getElementById: id => ids[id] || null,
  createElement: t => { const e = new El(t); e._bindClassList(); return e; },
  querySelectorAll: sel => sel === '.lang' ? langBtns : (sel === '.mode' ? modeBtns : (sel === '.key' ? keyBtns : []))
};
const store = {};
const localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } };
const window = { RT, RTPython: PY };

const appPath = path.join(__dirname, '..', 'app.js');
const code = fs.readFileSync(appPath, 'utf8');
new Function('window', 'document', 'localStorage', code)(window, document, localStorage);

function submit(text) {
  ids.cmd.value = text;
  ids.form.listeners.submit[0]({ preventDefault() {} });
}
function screenText() { return ids.screen.textContent; }
function check(cond, label) { if (!cond) { console.error('FAIL: ' + label); console.error(screenText().slice(-700)); process.exit(1); } console.log('ok  ' + label); }

// first open: warning shown with exact wording, no old words
check(screenText().includes('हे ॲप फक्त शिकण्यासाठी आहे.'), 'first-open warning shown (mr)');
check(screenText().includes('रोहन ठाकरे कडून माहिती'), 'warning has Rohan Thakare line');
check(!screenText().includes('छोटी-मोठी'), 'old warning words gone');

// mockup-style welcome
check(screenText().includes('Welcome to') && screenText().includes('Nova Hacking'), 'welcome line');
check(screenText().includes('Termux Environment v0.118.0'), 'termux env line');
check(screenText().includes("Type 'help' for available commands"), 'help line');
check(screenText().includes('pkg install python'), 'demo prompt line');
check(ids.prompt.textContent === 'nova@linux:~$', 'prompt like nova@linux:~$');

// shell commands
submit('फाइल्स दाखव');
check(screenText().includes('welcome.txt'), 'shell: फाइल्स दाखव lists files');
check(screenText().includes('→ ls'), 'shell: shows translated ls');
submit('फोल्डर बनव नाव test');
check(screenText().includes('→ mkdir -p test'), 'shell: mkdir translation');
submit('ls');
check(screenText().includes('test/'), 'shell: test folder listed');
submit('आजची तारीख');
check(/→ date/.test(screenText()), 'shell: date translated');

// extra keys
const key = k => keyBtns.find(b => b.attrs['data-k'] === k);
key('pipe').listeners.click[0]();
check(ids.cmd.value === '|', 'key: | inserted');
key('tilde').listeners.click[0]();
check(ids.cmd.value === '|~', 'key: ~ inserted');
key('caret').listeners.click[0]();
check(ids.cmd.value === '|~^', 'key: ^ inserted');
key('trash').listeners.click[0]();
check(ids.cmd.value === '', 'key: trash clears input');
key('down').listeners.click[0]();
check(ids.cmd.value === 'date', 'key: down recalls last command');
key('trash').listeners.click[0]();
key('ctrl').listeners.click[0]();
check(ids.keys.querySelectorAll('.key').find(b => b.attrs['data-k'] === 'ctrl').className.includes('active'), 'key: ctrl arms');
key('ctrl').listeners.click[0]();
ids.plusBtn.listeners.click[0]();
check(screenText().includes('Welcome to') && screenText().includes('Nova Hacking'), 'plus: new session welcome');

// Python mode
submit('python');
check(ids.prompt.textContent === '>>>', 'python mode via command');
submit('नमस्कार छाप');
check(screenText().includes('→ Python:') && screenText().includes('print("नमस्कार")'), 'python: natural shows code');
check(screenText().includes('मजकूर छापला'), 'python: natural explanation');
submit('1 ते 10 पर्यंत छाप');
check(screenText().includes('range(1, 11)'), 'python: range code shown');
submit('5 आणि 3 ची बेरीज');
check(screenText().includes('8'), 'python: add result');
submit('print("hello")');
check(screenText().includes('hello'), 'python: direct code');
submit('exit');
check(ids.prompt.textContent.endsWith('$'), 'python: exit back to shell');

// language switch
langBtns[2].listeners.click[0]();
check(ids.runBtn.textContent === 'Run', 'lang switch to en');
check(screenText().includes('This app is for learning only'), 'en warning text after switch');
submit('help');
check(screenText().includes('Nova Hacking — available commands'), 'en help text');
submit('ls');
check(screenText().includes('Listed'), 'en explanation');

// drawer, menu, search
ids.menuBtn.listeners.click[0]();
check(ids.drawer.className.includes('open'), 'menu opens drawer');
ids.scrim.listeners.click[0]();
check(!ids.drawer.className.includes('open'), 'scrim closes drawer');
ids.searchBtn.listeners.click[0]();
check(ids.findBar.className.includes('open'), 'search opens find bar');
ids.findInput.value = 'welcome';
ids.findInput.listeners.input[0]();
check(ids.screen.children.some(c => c.className.includes('hit')), 'find highlights matches');
ids.findClose.listeners.click[0]();
check(!ids.findBar.className.includes('open'), 'find closes');

// no Pally name anywhere in the app pages
const idx = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const appSrc = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
check(!/pally/i.test(idx) && !/pally/i.test(appSrc), 'no Pally name in app');
check(idx.includes('favicon.png') && idx.includes('assets/logo-white.png'), 'favicon + drawer logo referenced');
check(idx.includes('Made by Rohan Thakare'), 'footer Made by Rohan Thakare');
check(idx.includes('Nova Hacking'), 'app name Nova Hacking');
check(idx.includes('data-k="tilde"') && idx.includes('data-k="trash"'), 'mockup key row');

console.log('SMOKE PASSED');
