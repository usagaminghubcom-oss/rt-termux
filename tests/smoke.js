const fs = require('fs');
const path = require('path');
const RT = require(path.join(__dirname, '..', 'engine.js'));
const PY = require(path.join(__dirname, '..', 'python.js'));
const NF = require(path.join(__dirname, '..', 'features.js'));
const NT = require(path.join(__dirname, '..', 'tools.js'));
const TIER = require(path.join(__dirname, '..', 'tier.js'));
const BRAIN = require(path.join(__dirname, '..', 'brain.js'));

function El(tag) {
  this.tag = tag; this.children = []; this.className = ''; this._text = ''; this._html = '';
  this.listeners = {}; this.attrs = {}; this.parentNode = null; this.value = '';
  this.placeholder = ''; this.style = {}; this.scrollTop = 0; this.scrollHeight = 0;
  this.clientHeight = 400; this.clientWidth = 240; this.scrollLeft = 0;
  this.selectionStart = 0; this.selectionEnd = 0; this.offsetWidth = 0; this.id = '';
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
El.prototype._bindClassList = function () {
  const owner = this;
  this.classList = {
    toggle(c, on) {
      const parts = owner.className.split(/\s+/).filter(Boolean);
      const i = parts.indexOf(c);
      if (on === undefined) on = i < 0;
      if (on && i < 0) parts.push(c);
      if (!on && i >= 0) parts.splice(i, 1);
      owner.className = parts.join(' ');
    },
    add(c) { this.toggle(c, true); },
    remove(c) { this.toggle(c, false); },
    contains(c) { return owner.className.split(/\s+/).indexOf(c) >= 0; }
  };
};

function makeEl(id) { const e = new El('div'); e.id = id; e._bindClassList(); return e; }
const ids = {};
['screen','cmd','form','prompt','runBtn','tabShell','tabPython','blockCursor','cursorMirror','keys',
 'findBar','findInput','findNext','findClose','menuBtn','moreBtn','searchBtn','drawer','scrim','moreMenu',
 'drawerHelp','drawerFeatures','drawerCode','drawerNew','drawerClear','drawerReset',
 'moreHelp','moreNew','moreClear','moreReset','quick','micBtn','tierBtn',
 'codeSheet','codeTitle','codeStatus','codeEntryWrap','codeInput','codeSubmit','codeClose','codeClose2',
 'ownAsk','ownAskText','ownYes','ownNo','codeMsg','featSheet','featTitle','featList','featClose','toast'
].forEach(id => { ids[id] = makeEl(id); });
ids.cmd.selectionStart = 0; ids.cmd.selectionEnd = 0;
Object.defineProperty(ids.cmd, 'value', {
  get() { return this._value || ''; },
  set(v) { this._value = String(v); this.selectionStart = this._value.length; this.selectionEnd = this._value.length; }
});
const langBtns = ['mr','hi','en'].map(l => { const b = makeEl(''); b.attrs['data-lang'] = l; return b; });
const modeBtns = ['shell','python'].map(m => { const b = makeEl(''); b.attrs['data-mode'] = m; return b; });
const keyBtns = ['esc','pipe','dash','home','up','end','pgup','ctrl','alt','bslash','slash','left','down','right','pgdn'].map(k => {
  const b = makeEl(''); b.attrs['data-k'] = k; return b;
});
// nested children (quick chips, feat list) need querySelector-like classList already bound by createElement
ids.keys.querySelectorAll = sel => sel === '.key' ? keyBtns : [];

const document = {
  getElementById: id => ids[id] || null,
  createElement: t => { const e = new El(t); e._bindClassList(); return e; },
  querySelectorAll: sel => sel === '.lang' ? langBtns : (sel === '.mode' ? modeBtns : (sel === '.key' ? keyBtns : []))
};
const store = {};
const localStorage = {
  getItem: k => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: k => { delete store[k]; }
};

// fake AI provider: returns JSON plans for the smoke flow
let aiCalls = 0;
function aiReply(text) {
  aiCalls++;
  if (/kali/i.test(text)) return { feat: 51, explain: 'Kali Linux इन्स्टॉल करतोय (AI)' };
  if (/फाइल्स/.test(text)) return { cmds: ['ls'], explain: 'AI: फाइल्स दाखवल्या' };
  if (/सहा बाय सात/.test(text)) return { python: 'print(6*7)', explain: 'AI: Python कोड' };
  if (/फोटो/.test(text)) return { cmds: ['ls'], say: 'AI: फोटो फोल्डर दाखवतोय' };
  return null;
}
function fakeFetch(url, req) {
  const body = JSON.parse(req.body);
  const userText = body.messages[body.messages.length - 1].content;
  const plan = aiReply(userText);
  if (!plan) return Promise.resolve({ ok: false, status: 500, text: () => Promise.resolve('no') });
  return Promise.resolve({
    ok: true, status: 200,
    text: () => Promise.resolve(JSON.stringify({ choices: [{ message: { content: JSON.stringify(plan) } }] }))
  });
}

global.localStorage = localStorage;
global.RT = RT; global.RTPython = PY; global.NovaFeatures = NF; global.NovaTools = NT; global.NovaTier = TIER; global.NovaBrain = BRAIN;
const window = {
  RT, RTPython: PY, NovaFeatures: NF, NovaTools: NT, NovaTier: TIER, NovaBrain: BRAIN,
  RT_FETCH: fakeFetch, RT_OFFLINE: false, localStorage: localStorage
};

const code = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
new Function('window', 'document', 'localStorage', code)(window, document, localStorage);

const wait = (ms) => new Promise(r => setTimeout(r, ms || 15));
function submit(text) {
  ids.cmd.value = text;
  ids.form.listeners.submit[0]({ preventDefault() {} });
}
function screenText() { return ids.screen.textContent; }
function check(cond, label) { if (!cond) { console.error('FAIL: ' + label); console.error(screenText().slice(-900)); process.exit(1); } console.log('ok  ' + label); }

async function main() {
  // first open: warning exact wording + mockup welcome
  check(screenText().includes('हे ॲप फक्त शिकण्यासाठी आहे.'), 'first-open warning shown (mr)');
  check(screenText().includes('रोहन ठाकरे कडून माहिती'), 'warning has Rohan Thakare line');
  check(screenText().includes('Welcome to Termux'), 'welcome line like mockup');
  check(screenText().includes("Type 'help' for help."), 'help line like mockup');
  check(screenText().includes('मराठी चालेल') && screenText().includes('हिंदी चलेगी') && screenText().includes('English will work'), 'hero 3 languages');
  check(ids.prompt.textContent === 'nova@linux:~$', 'prompt like nova@linux:~$');
  check(ids.tierBtn.textContent.includes('50/100'), 'tier chip shows free 50/100');
  check(ids.quick.children.length === 6, 'six quick buttons');
  check(ids.quick.children.some(c => c.textContent.includes('Kali Linux इन्स्टॉल कर')), 'quick button Kali Linux इन्स्टॉल कर');

  // free Kalin chip → pro lock card (not "नाही")
  ids.quick.children.find(c => c.textContent.includes('Kali Linux')).listeners.click[0]();
  await wait();
  const lastLines = ids.screen.children.slice(-3).map(c => c.textContent).join(' ');
  check(lastLines.includes('Pro (100)'), 'Kali locked for free → pro message');
  check(!lastLines.includes('नाही'), 'no refusal word for locked feature');

  // code entry: wrong code stays free
  ids.tierBtn.listeners.click[0]();
  check(ids.codeSheet.className.includes('open'), 'code sheet opens');
  ids.codeInput.value = '111111';
  ids.codeSubmit.listeners.click[0]();
  check(ids.codeMsg.textContent.includes('कोड चुकला'), 'wrong code message, still free');
  check(!TIER.status().pro, 'still free after wrong code');

  // right code → ask own phone → yes → forever + pending Kali feature runs
  ids.codeInput.value = '779806';
  ids.codeSubmit.listeners.click[0]();
  check(ids.ownAsk.style.display === '', 'own-phone question appears');
  ids.ownYes.listeners.click[0]();
  await wait(60);
  check(TIER.status().permanent && TIER.status().pro, 'owner phone → pro forever');
  check(ids.tierBtn.textContent.includes('100/100'), 'tier chip shows pro 100/100');
  check(screenText().includes('proot-distro install'), 'pending Kali feature ran after unlock');
  check(screenText().includes('डेमो'), 'browser demo note shown for simulated Kali');

  // trial on another phone = 3 days
  TIER.reset();
  let r = TIER.tryCode('779806');
  check(r.ok && r.askOwn, 'code asks own-phone on new device');
  let st = TIER.chooseOwn(false);
  check(st.pro && !st.permanent && Math.abs(st.leftMs - 3 * 86400000) < 5000, 'other phone → 3 day trial');
  let r2 = TIER.tryCode('779806');
  check(r2.ok && r2.active, 'code active during trial');
  // simulate expiry
  const savedTier = JSON.parse(store['nova_tier_v1']);
  savedTier.proExp = Date.now() - 1000;
  store['nova_tier_v1'] = JSON.stringify(savedTier);
  let r3 = TIER.tryCode('779806');
  check(!r3.ok && r3.reason === 'trial_over', 'trial over after 3 days');
  TIER.reset();

  // AI path: sentence → AI plan → cmd runs → explain in his language; command small/secondary
  submit('फाइल्स आणि फोटो दाखव');
  await wait(60);
  check(screenText().includes('▸ ls'), 'AI plan shows small command line');
  check(screenText().includes('welcome.txt'), 'AI plan ran ls and showed files');
  check(screenText().includes('AI: फाइल्स दाखवल्या'), 'AI reply shown in Marathi');

  // offline: local rules then closest, never "मला समजलं नाही"
  window.RT_OFFLINE = true;
  submit('फोल्डर बनव नाव testabc');
  await wait(30);
  check(screenText().includes('▸ mkdir -p testabc'), 'offline local rule translated');
  submit('5 चा पाढा');
  await wait(30);
  check(screenText().includes('5 × 1 = 5'), 'offline feature tool: table');
  submit('झुप झुप ललाला गुप गुप');
  await wait(30);
  check(screenText().includes('उपलब्ध'), 'offline closest action shows help list');
  check(!screenText().includes('मला समजलं नाही'), 'never says "मला समजलं नाही"');
  check(!screenText().includes('मदत टाइप'), 'never says "मदत टाइप करा"');
  window.RT_OFFLINE = false;

  // direct shell command runs at once
  submit('ls');
  await wait(10);
  check(screenText().includes('testabc/'), 'direct ls runs locally');

  // Python mode: natural sentence + AI python plan
  submit('python');
  await wait(10);
  check(ids.prompt.textContent === '>>>', 'python mode via command');
  submit('नमस्कार छाप');
  await wait(10);
  check(screenText().includes('नमस्कार'), 'python natural print works');
  submit('सहा बाय सात');
  await wait(60);
  check(screenText().includes('42'), 'python AI plan runs code');
  submit('exit');
  await wait(10);
  check(ids.prompt.textContent.endsWith('$'), 'python exit back to shell');

  // features sheet: 100 features listed
  ids.drawerFeatures.listeners.click[0]();
  check(ids.featSheet.className.includes('open'), 'features sheet opens');
  check(ids.featList.children.length === 100, '100 features listed');
  ids.featClose.listeners.click[0]();

  // language switch (English) updates chrome + quick chips
  langBtns[2].listeners.click[0]();
  await wait(10);
  check(ids.cmd.placeholder.includes('Type or say anything'), 'english placeholder after switch');
  check(ids.quick.children.some(c => c.textContent.includes('Show files')), 'english quick chips');
  check(screenText().includes('This app is for learning only'), 'english warning after switch');
  submit('help');
  await wait(10);
  check(screenText().includes('available commands'), 'english help text');

  // no old unknown phrases anywhere in the sources
  ['index.html', 'app.js', 'engine.js', 'features.js', 'tools.js', 'tier.js', 'brain.js'].forEach(f => {
    const src = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    check(!/pally/i.test(src), 'no Pally name in ' + f);
  });
  const idx = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  check(idx.includes('favicon.png') && idx.includes('assets/logo-white.png'), 'favicon + drawer logo referenced');
  check(idx.includes('Made by Rohan Thakare'), 'footer Made by Rohan Thakare');
  check(idx.includes('micBtn') && idx.includes('tierBtn') && idx.includes('codeInput'), 'smart bar, mic, code entry present');

  console.log('SMOKE PASSED');
}
main().catch(e => { console.error(e); process.exit(1); });
