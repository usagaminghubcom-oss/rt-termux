/* UI smoke test with a fake DOM: node tests/smoke.js */
const fs = require('fs');
const path = require('path');
const RT = require(path.join(__dirname, '..', 'engine.js'));
const PY = require(path.join(__dirname, '..', 'python.js'));

function El(tag) { this.tag = tag; this.children = []; this.className = ''; this._text = ''; this._html = ''; this.listeners = {}; this.attrs = {}; this.parentNode = null; this.value = ''; this.placeholder = ''; }
Object.defineProperty(El.prototype, 'textContent', {
  get() { return this._text + this.children.map(c => c.textContent).join(''); },
  set(v) { this._text = String(v); this.children = []; }
});
Object.defineProperty(El.prototype, 'innerHTML', {
  get() { return this._html + this.children.map(c => c.textContent).join(''); },
  set(v) { this._html = String(v); this.children = []; }
});
El.prototype.appendChild = function (c) { this.children.push(c); c.parentNode = this; return c; };
El.prototype.removeChild = function (c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); c.parentNode = null; };
El.prototype.addEventListener = function (t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); };
El.prototype.getAttribute = function (k) { return this.attrs[k]; };
El.prototype.focus = function () {};
El.prototype.classList = { toggle: function () {} };

const ids = {};
['screen','cmd','form','chips','prompt','runBtn','tabShell','tabPython'].forEach(id => { ids[id] = new El('div'); ids[id].id = id; });
const langBtns = ['mr','hi','en'].map(l => { const b = new El('button'); b.attrs['data-lang'] = l; return b; });

const document = {
  getElementById: id => ids[id],
  createElement: t => new El(t),
  querySelectorAll: sel => sel === '.lang' ? langBtns : []
};
const store = {};
const localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } };
const window = { RT, RTPython: PY };

const code = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
new Function('window', 'document', 'localStorage', code)(window, document, localStorage);

function submit(text) {
  ids.cmd.value = text;
  ids.form.listeners.submit[0]({ preventDefault() {} });
}
function screenText() { return ids.screen.textContent; }
function check(cond, label) { if (!cond) { console.error('FAIL: ' + label); console.error(screenText().slice(-500)); process.exit(1); } console.log('ok  ' + label); }

check(screenText().includes('गैरवापर'), 'first-open warning shown (mr)');
submit('फाइल्स दाखव');
check(screenText().includes('welcome.txt'), 'shell: फाइल्स दाखव lists files');
check(screenText().includes('→ ls'), 'shell: shows translated ls');
submit('फोल्डर बनव नाव test');
check(screenText().includes('→ mkdir -p test'), 'shell: mkdir translation');
submit('ls');
check(screenText().includes('test/'), 'shell: test folder listed');
submit('आजची तारीख');
check(/→ date/.test(screenText()), 'shell: date translated');
submit('python');
check(ids.tabPython.listeners.click.length === 1 && ids.prompt.textContent === '>>>', 'python mode via command');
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
langBtns[2].listeners.click[0]();
check(ids.runBtn.textContent === 'Run', 'lang switch to en');
submit('help');
check(screenText().includes('RT Terminal — available commands'), 'en help text');
submit('ls');
check(screenText().includes('Listed'), 'en explanation');
console.log('SMOKE PASSED');
