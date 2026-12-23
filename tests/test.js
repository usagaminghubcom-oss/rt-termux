/* RT Terminal tests: run with `node tests/test.js` */
const assert = require('assert');
const path = require('path');
const RT = require(path.join(__dirname, '..', 'engine.js'));
const PY = require(path.join(__dirname, '..', 'python.js'));

let passed = 0;
function check(cond, label) { assert.ok(cond, label); passed++; }
function eq(actual, expected, label) {
  assert.strictEqual(actual, expected, label + ' (got ' + JSON.stringify(actual) + ', want ' + JSON.stringify(expected) + ')');
  passed++;
}

// ---------- shell translator: Marathi ----------
[
  ['फाइल्स दाखव', 'ls'], ['फाइल्स दाखवा', 'ls'], ['यादी दाखव', 'ls'],
  ['फोल्डर बनव नाव test', 'mkdir -p test'], ['फोल्डर तयार कर test', 'mkdir -p test'],
  ['फाइल बनव a.txt', 'touch a.txt'], ['फाइल दाखव welcome.txt', 'cat welcome.txt'],
  ['welcome.txt वाच', 'cat welcome.txt'], ['आजची तारीख', 'date'], ['मी कोण', 'whoami'],
  ['कुठे आहे', 'pwd'], ['मदत', 'help'], ['साफ कर', 'clear'],
  ['notes मध्ये जा', 'cd notes'], ['फोल्डरमध्ये जा notes', 'cd notes'], ['बाहेर जा', 'cd ..'],
  ['हटव a.txt', 'rm a.txt'], ['फाइल हटव a.txt', 'rm a.txt'], ['फोल्डर हटव test', 'rm -r test'],
  ['कॉपी a.txt b.txt', 'cp a.txt b.txt'], ['a.txt ची कॉपी b.txt मध्ये कर', 'cp a.txt b.txt'],
  ['हलव a.txt b.txt', 'mv a.txt b.txt'], ['छाप नमस्कार', 'echo नमस्कार'],
  ['फाइल test.txt मध्ये नमस्कार लिही', 'echo नमस्कार > test.txt'], ['सिस्टम माहिती', 'uname -a']
].forEach(([inp, want]) => eq(RT.analyze(inp).cmd, want, 'MR: ' + inp));

// ---------- shell translator: Hindi ----------
[
  ['फाइलें दिखाओ', 'ls'], ['फ़ोल्डर बनाओ test', 'mkdir -p test'], ['फ़ाइल बनाओ a.txt', 'touch a.txt'],
  ['फ़ाइल दिखाओ welcome.txt', 'cat welcome.txt'], ['तारीख', 'date'], ['आज की तारीख', 'date'],
  ['मदद', 'help'], ['साफ करो', 'clear'], ['फ़ोल्डर में जाओ notes', 'cd notes'],
  ['notes में जाओ', 'cd notes'], ['a.txt हटाओ', 'rm a.txt'], ['हटाओ a.txt', 'rm a.txt'],
  ['कॉपी करो a.txt b.txt', 'cp a.txt b.txt'], ['a.txt की कॉपी b.txt', 'cp a.txt b.txt'],
  ['मूव करो a.txt b.txt', 'mv a.txt b.txt'], ['छापो नमस्कार', 'echo नमस्कार'],
  ['कौन हूँ', 'whoami'], ['कहाँ हूँ', 'pwd'], ['सिस्टम की जानकारी', 'uname -a']
].forEach(([inp, want]) => eq(RT.analyze(inp).cmd, want, 'HI: ' + inp));

// ---------- shell translator: English phrases + direct ----------
[
  ['show files', 'ls'], ['list', 'ls'], ['create folder test', 'mkdir -p test'],
  ['new folder test', 'mkdir -p test'], ['create file a.txt', 'touch a.txt'],
  ['show file welcome.txt', 'cat welcome.txt'], ['read welcome.txt', 'cat welcome.txt'],
  ['delete a.txt', 'rm a.txt'], ['copy a.txt b.txt', 'cp a.txt b.txt'],
  ['move a.txt b.txt', 'mv a.txt b.txt'], ['print hello', 'echo hello'],
  ['where am i', 'pwd'], ['who am i', 'whoami'], ['what is the date', 'date'],
  ['open folder notes', 'cd notes'], ['go to notes', 'cd notes'],
  ['ls', 'ls'], ['ls -la', 'ls -la'], ['mkdir test', 'mkdir test'],
  ['echo hello world', 'echo hello world'], ['cat welcome.txt', 'cat welcome.txt'],
  ['pwd', 'pwd'], ['date', 'date'], ['whoami', 'whoami'], ['help', 'help'],
  ['clear', 'clear'], ['rm a.txt', 'rm a.txt'], ['cp a.txt b.txt', 'cp a.txt b.txt'],
  ['mv a.txt b.txt', 'mv a.txt b.txt']
].forEach(([inp, want]) => eq(RT.analyze(inp).cmd, want, 'EN: ' + inp));
eq(RT.analyze('हा काय आहे').type, 'unknown', 'unknown marathi sentence');
eq(RT.analyze('python').type, 'python', 'python command switches mode');
eq(RT.analyze('पायथन').type, 'python', 'paythan command switches mode');

// ---------- shell behaviour ----------
function newShell() { return new RT.Shell(); }
let sh = newShell();
let r = RT.runInput(sh, 'फाइल्स दाखव', 'mr');
eq(r.kind, 'ok', 'ls kind');
check(r.out.includes('welcome.txt') && r.out.includes('notes/'), 'ls listing');
check(r.explain.includes('आयटम'), 'ls marathi explanation');
r = RT.runInput(sh, 'फोल्डर बनव नाव test', 'mr');
eq(r.kind, 'ok', 'mkdir ok'); eq(r.cmd, 'mkdir -p test', 'mkdir cmd');
check(sh.vfs.node('/home/rohan/test'), 'folder created');
r = RT.runInput(sh, 'ls', 'en'); check(r.out.includes('test/'), 'ls shows test'); check(r.explain.includes('Listed'), 'ls en explain');
r = RT.runInput(sh, 'notes मध्ये जा', 'mr'); eq(sh.cwd, '/home/rohan/notes', 'cd');
r = RT.runInput(sh, 'कुठे आहे', 'mr'); eq(r.out.trim(), '/home/rohan/notes', 'pwd out');
r = RT.runInput(sh, 'cd ..', 'mr'); eq(sh.cwd, '/home/rohan', 'cd ..');
r = RT.runInput(sh, 'फाइल बनव a.txt', 'mr'); check(sh.vfs.node('/home/rohan/a.txt'), 'touch');
r = RT.runInput(sh, 'echo hello > a.txt', 'en'); eq(sh.vfs.readFile('/home/rohan/a.txt'), 'hello\n', 'redirect');
r = RT.runInput(sh, 'फाइल दाखव a.txt', 'mr'); eq(r.out, 'hello\n', 'cat mr');
r = RT.runInput(sh, 'कॉपी a.txt b.txt', 'mr'); eq(sh.vfs.readFile('/home/rohan/b.txt'), 'hello\n', 'cp');
r = RT.runInput(sh, 'हलव b.txt c.txt', 'mr'); check(!sh.vfs.node('/home/rohan/b.txt') && sh.vfs.readFile('/home/rohan/c.txt') === 'hello\n', 'mv');
r = RT.runInput(sh, 'हटव c.txt', 'mr'); check(!sh.vfs.node('/home/rohan/c.txt'), 'rm');
r = RT.runInput(sh, 'फाइल test.txt मध्ये नमस्कार लिही', 'mr'); eq(sh.vfs.readFile('/home/rohan/test.txt'), 'नमस्कार\n', 'write');
r = RT.runInput(sh, 'छाप नमस्कार भावा', 'mr'); eq(r.out, 'नमस्कार भावा\n', 'echo');
r = RT.runInput(sh, 'आजची तारीख', 'mr'); check(/^[A-Z][a-z]{2} [A-Z][a-z]{2} \d{2} \d{2}:\d{2}:\d{2}/.test(r.out), 'date format ' + r.out);
r = RT.runInput(sh, 'मी कोण', 'mr'); eq(r.out.trim(), 'rohan', 'whoami');
r = RT.runInput(sh, 'मदत', 'mr'); check(r.out.includes('फाइल्स दाखव'), 'mr help');
r = RT.runInput(sh, 'help', 'en'); check(r.out.includes('list files'), 'en help');
r = RT.runInput(sh, 'help', 'hi'); check(r.out.includes('फाइलें दिखाओ'), 'hi help');
r = RT.runInput(sh, 'ls | cat', 'en'); check(r.out.includes('welcome.txt'), 'pipeline');
r = RT.runInput(sh, 'echo one && echo two', 'en'); eq(r.out, 'one\ntwo\n', '&&');
r = RT.runInput(sh, 'rm notes', 'en'); eq(r.kind, 'error', 'rm dir no -r');
r = RT.runInput(sh, 'rm -r notes', 'en'); check(!sh.vfs.node('/home/rohan/notes'), 'rm -r');
r = RT.runInput(sh, 'tree', 'en'); check(r.out.includes('welcome.txt'), 'tree');
r = RT.runInput(sh, 'history', 'en'); check(r.out.includes('ls'), 'history');
r = RT.runInput(sh, 'अजीब गोष्ट', 'mr'); eq(r.kind, 'unknown', 'unknown');
r = RT.runInput(sh, 'no_such_cmd_xyz', 'en'); check(r.err.includes('not found'), 'shell not found');
r = RT.runInput(sh, 'clear', 'mr'); eq(r.kind, 'clear', 'clear');
r = RT.runInput(sh, 'reset', 'mr'); eq(sh.cwd, '/home/rohan', 'reset cwd'); check(!!sh.vfs.node('/home/rohan/notes'), 'reset restores');

// persistence round trip
let s3 = newShell();
RT.runInput(s3, 'mkdir -p keep/deep', 'en');
RT.runInput(s3, 'echo hi > keep/deep/x.txt', 'en');
let s4 = new RT.Shell({ vfs: JSON.parse(JSON.stringify(s3.vfs.root)), cwd: s3.cwd });
eq(RT.runInput(s4, 'cat keep/deep/x.txt', 'en').out, 'hi\n', 'persisted fs');

// ---------- Python interpreter ----------
function runPy(code, interp) { return (interp || new PY.Interpreter()).run(code); }
let pi = new PY.Interpreter();
check(runPy('print("नमस्कार")', pi).out === 'नमस्कार\n', 'py print');
check(runPy('print(2 + 3 * 4)', pi).out === '14\n', 'py arithmetic');
check(runPy('x = 10\ny = 20\nprint(x + y)', pi).out === '30\n', 'py vars');
check(runPy('for i in range(5): print(i)', pi).out === '0\n1\n2\n3\n4\n', 'py inline for');
check(runPy('for i in range(3):\n    print(i * 2)', pi).out === '0\n2\n4\n', 'py block for');
check(runPy('x = 7\nif x > 5:\n    print("मोठा")\nelse:\n    print("लहान")', pi).out === 'मोठा\n', 'py if');
check(runPy('def add(a, b):\n    return a + b\nprint(add(2, 3))', pi).out === '5\n', 'py def');
check(runPy('a = [1, 2, 3]\na.append(4)\nprint(a)\nprint(len(a))', pi).out === '[1, 2, 3, 4]\n4\n', 'py list');
check(runPy('s = "नमस्कार"\nprint(len(s))\nprint(s[0:3])', pi).out === '7\nनमस\n', 'py str');
check(runPy('name = "रोहन"\nprint(f"नमस्कार {name}")', pi).out === 'नमस्कार रोहन\n', 'py fstring');
check(runPy('d = {"a": 1}\nd["b"] = 2\nprint(d["b"])', pi).out === '2\n', 'py dict');
check(runPy('import math\nprint(math.sqrt(16))', pi).out === '4\n', 'py math');
check(runPy('i = 0\nwhile i < 3:\n    print(i)\n    i += 1', pi).out === '0\n1\n2\n', 'py while');
check(runPy('print(sum([1, 2, 3]))', pi).out === '6\n', 'py sum');
check(runPy('print("ab" * 3)', pi).out === 'ababab\n', 'py str mul');
check(runPy('print(10 // 3, 10 % 3)', pi).out === '3 1\n', 'py floordiv');
let pe = runPy('print(zzz)');
check(!pe.ok && pe.err.includes('NameError'), 'py NameError: ' + pe.err);
check(runPy('print(1 / 0)').err.includes('ZeroDivisionError'), 'py div0');
check(runPy('print("नमस्कार")', pi).out === 'नमस्कार\n', 'py reuse interp');

// ---------- natural -> Python ----------
function nat(inp) { const n = PY.natural(inp); check(!!n, 'natural matched: ' + inp); return n; }
let t = nat('नमस्कार छाप');
eq(t.code, 'print("नमस्कार")', 'mr print code');
eq(runPy(t.code, new PY.Interpreter()).out, 'नमस्कार\n', 'mr print runs');
t = nat('1 ते 10 पर्यंत छाप');
check(t.code.indexOf('for i in range(1, 11):') >= 0, 'range print code'); eq(t.key, 'range_print', 'range key');
t = nat('१ ते ५ पर्यंत छाप');
check(t.code.indexOf('range(1, 6)') >= 0, 'devanagari digits range');
t = nat('5 आणि 3 ची बेरीज');
eq(t.key, 'add', 'add key'); check(t.code.indexOf('print(a + b)') >= 0, 'add code');
eq(runPy(t.code, new PY.Interpreter()).out, '8\n', 'add runs');
t = nat('7 चा पाढा'); eq(t.key, 'table', 'table key'); check(runPy(t.code, new PY.Interpreter()).out.includes('7 x 1 = 7'), 'table runs');
t = nat('5 चा फॅक्टोरियल'); eq(runPy(t.code, new PY.Interpreter()).out, '120\n', 'factorial runs');
t = nat('10 सम आहे का'); eq(t.key, 'evenodd', 'evenodd key'); eq(runPy(t.code, new PY.Interpreter()).out, 'सम\n', 'evenodd runs');
t = nat('5 चा वर्ग'); eq(runPy(t.code, new PY.Interpreter()).out, '25\n', 'square runs');
t = nat('3 चा घन'); eq(runPy(t.code, new PY.Interpreter()).out, '27\n', 'cube runs');
t = nat('नमस्कार 3 वेळा छाप'); eq(t.key, 'repeat_print', 'repeat key'); eq(runPy(t.code, new PY.Interpreter()).out, 'नमस्कार\nनमस्कार\nनमस्कार\n', 'repeat runs');
t = nat('नमस्ते छापो'); eq(t.code, 'print("नमस्ते")', 'hi print code');
t = nat('1 से 5 तक छापो'); eq(t.key, 'range_print', 'hi range key'); check(t.code.indexOf('range(1, 6)') >= 0, 'hi range code');
t = nat('5 और 3 को जोड़ो'); eq(t.key, 'add', 'hi add'); eq(runPy(t.code, new PY.Interpreter()).out, '8\n', 'hi add runs');
t = nat('7 का पहाड़ा'); eq(t.key, 'table', 'hi table');
t = nat('4 का वर्ग'); eq(runPy(t.code, new PY.Interpreter()).out, '16\n', 'hi square runs');
t = nat('नमस्कार उलटा छाप'); eq(t.key, 'reverse', 'reverse key'); eq(runPy(t.code, new PY.Interpreter()).out, 'राक्समन\n', 'reverse runs');
['mr', 'hi', 'en'].forEach(lang => {
  const ex = PY.explainNatural('add', [5, 3], lang);
  check(typeof ex === 'string' && ex.length > 3, 'explain ' + lang);
});
check(PY.looksLikePython('print("hi")'), 'looksLikePython call');
check(PY.looksLikePython('x = 5'), 'looksLikePython assign');
check(!PY.looksLikePython('नमस्कार छाप'), 'nl not python');

console.log('ALL TESTS PASSED: ' + passed + ' checks');
