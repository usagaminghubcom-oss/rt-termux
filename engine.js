/* RT Terminal engine: virtual filesystem + shell + Marathi/Hindi/English command translator.
   Runs in the browser (window.RT) and in Node (module.exports). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RT = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var HOME = '/home/rohan';
  var USER = 'rohan';
  var HOST = 'rt-terminal';

  // ---------------- virtual filesystem ----------------
  function mkdirNode() { return { type: 'dir', children: {} }; }
  function fileNode(c) { return { type: 'file', content: c == null ? '' : String(c) }; }

  function VFS(tree) {
    this.root = (tree && tree.type === 'dir' && tree.children) ? tree : mkdirNode();
  }

  VFS.seed = function () {
    var v = new VFS();
    v.mkdirp(HOME + '/notes');
    v.mkdirp(HOME + '/projects');
    v.writeFile(HOME + '/welcome.txt',
      'नमस्कार रोहन!\nहे तुझं स्वतःचं टर्मिनल आहे.\nफाइल्स दाखव, फोल्डर बनव test, आजची तारीख असं लिहून पहा.\n');
    v.writeFile(HOME + '/notes/काम.txt',
      'आजची कामं:\n1. टर्मिनल तपास\n2. फोल्डर test बनव\n');
    return v;
  };

  VFS.norm = function (cwd, p) {
    var path = (p === undefined || p === null || p === '') ? cwd : String(p);
    if (path === '~') path = HOME;
    else if (path.indexOf('~/') === 0) path = HOME + '/' + path.slice(2);
    if (path.charAt(0) !== '/') path = String(cwd).replace(/\/+$/, '') + '/' + path;
    var parts = path.split('/');
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var s = parts[i];
      if (!s || s === '.') continue;
      if (s === '..') { out.pop(); continue; }
      out.push(s);
    }
    return '/' + out.join('/');
  };

  VFS.prototype.node = function (abs) {
    var segs = String(abs).split('/').filter(Boolean);
    var cur = this.root;
    for (var i = 0; i < segs.length; i++) {
      if (!cur || cur.type !== 'dir') return null;
      cur = cur.children[segs[i]];
      if (!cur) return null;
    }
    return cur;
  };

  VFS.prototype.parent = function (abs) {
    if (abs === '/') return null;
    var idx = abs.lastIndexOf('/');
    var p = idx <= 0 ? '/' : abs.slice(0, idx);
    return { path: p, node: this.node(p) };
  };

  VFS.prototype.base = function (abs) {
    return abs === '/' ? '/' : abs.slice(abs.lastIndexOf('/') + 1);
  };

  VFS.prototype.mkdirp = function (abs) {
    var segs = String(abs).split('/').filter(Boolean);
    var cur = this.root;
    for (var i = 0; i < segs.length; i++) {
      if (!cur.children[segs[i]]) cur.children[segs[i]] = mkdirNode();
      cur = cur.children[segs[i]];
      if (cur.type !== 'dir') throw new Error(abs + ': not a folder');
    }
  };

  VFS.prototype.mkdir = function (abs) {
    var par = this.parent(abs);
    if (!par || par.node.type !== 'dir') throw new Error(abs + ': no such folder');
    var name = this.base(abs);
    if (par.node.children[name]) throw new Error(abs + ': already exists');
    par.node.children[name] = mkdirNode();
  };

  VFS.prototype.writeFile = function (abs, content, append) {
    var par = this.parent(abs);
    if (!par || par.node.type !== 'dir') throw new Error(abs + ': no such folder');
    var name = this.base(abs);
    var existing = par.node.children[name];
    if (existing && existing.type === 'dir') throw new Error(abs + ': is a folder');
    if (append && existing) existing.content += content;
    else par.node.children[name] = fileNode(content);
  };

  VFS.prototype.readFile = function (abs) {
    var n = this.node(abs);
    if (!n) throw new Error(abs + ': no such file');
    if (n.type === 'dir') throw new Error(abs + ': is a folder');
    return n.content;
  };

  VFS.prototype.remove = function (abs, recursive, force) {
    if (abs === '/') throw new Error("rm: can't remove '/'");
    var par = this.parent(abs);
    if (!par || par.node.type !== 'dir') throw new Error(abs + ': no such file or folder');
    var name = this.base(abs);
    var node = par.node.children[name];
    if (!node) {
      if (force) return;
      throw new Error(abs + ': no such file or folder');
    }
    if (node.type === 'dir' && !recursive) throw new Error(abs + ': is a folder (use -r)');
    delete par.node.children[name];
  };

  VFS.prototype.clone = function (node) { return JSON.parse(JSON.stringify(node)); };

  VFS.prototype.copy = function (srcAbs, dstAbs, recursive) {
    var src = this.node(srcAbs);
    if (!src) throw new Error(srcAbs + ': no such file or folder');
    if (src.type === 'dir' && !recursive) throw new Error(srcAbs + ': is a folder (use -r)');
    var target = dstAbs;
    var dstNode = this.node(dstAbs);
    if (dstNode && dstNode.type === 'dir') target = (dstAbs === '/' ? '' : dstAbs) + '/' + this.base(srcAbs);
    if (src.type === 'dir' && (target === srcAbs || target.indexOf(srcAbs + '/') === 0)) {
      throw new Error('cp: cannot copy a folder into itself');
    }
    var par = this.parent(target);
    if (!par || par.node.type !== 'dir') throw new Error(target + ': no such folder');
    par.node.children[this.base(target)] = this.clone(src);
  };

  VFS.prototype.move = function (srcAbs, dstAbs) {
    if (srcAbs === dstAbs) return;
    var src = this.node(srcAbs);
    if (!src) throw new Error(srcAbs + ': no such file or folder');
    if (src.type === 'dir' && dstAbs.indexOf(srcAbs + '/') === 0) throw new Error('mv: cannot move a folder into itself');
    var target = dstAbs;
    var dstNode = this.node(dstAbs);
    if (dstNode && dstNode.type === 'dir') target = (dstAbs === '/' ? '' : dstAbs) + '/' + this.base(srcAbs);
    var par = this.parent(target);
    if (!par || par.node.type !== 'dir') throw new Error(target + ': no such folder');
    var srcPar = this.parent(srcAbs);
    par.node.children[this.base(target)] = src;
    delete srcPar.node.children[this.base(srcAbs)];
  };

  // ---------------- lexer / parser ----------------
  function lex(line) {
    var toks = [];
    var cur = '', inS = false, inD = false, has = false;
    var s = String(line);
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (inS) { if (ch === "'") inS = false; else cur += ch; continue; }
      if (inD) {
        if (ch === '"') inD = false;
        else if (ch === '\\' && i + 1 < s.length) { cur += s.charAt(++i); }
        else cur += ch;
        continue;
      }
      if (ch === "'") { inS = true; has = true; continue; }
      if (ch === '"') { inD = true; has = true; continue; }
      if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
        if (cur || has) { toks.push({ t: 'w', v: cur }); cur = ''; has = false; }
        continue;
      }
      if (ch === '|' || ch === ';' || ch === '>' || ch === '<' || ch === '&') {
        if (cur || has) { toks.push({ t: 'w', v: cur }); cur = ''; has = false; }
        var two = s.slice(i, i + 2);
        if (two === '&&' || two === '||' || two === '>>') { toks.push({ t: 'op', v: two }); i++; }
        else if (ch === '&') toks.push({ t: 'op', v: ';' });
        else toks.push({ t: 'op', v: ch });
        continue;
      }
      cur += ch;
    }
    if (cur || has) toks.push({ t: 'w', v: cur });
    return toks;
  }

  // ---------------- help / messages ----------------
  var HELP = {
    mr: [
      'RT Terminal — उपलब्ध कमांड',
      '',
      'फाइल्स दाखव  /  ls               सध्याच्या फोल्डरमधील फाइल्स',
      'फोल्डर बनव test  /  mkdir test     नवीन फोल्डर',
      'फाइल बनव a.txt  /  touch a.txt    नवीन रिकामी फाइल',
      'फाइल दाखव a.txt  /  cat a.txt     फाइलमधला मजकूर',
      'छाप नमस्कार  /  echo नमस्कार        मजकूर छापायचा',
      'फोल्डरमध्ये जा notes  /  cd notes   फोल्डरमध्ये जायचं',
      'कुठे आहे  /  pwd                  सध्याचा फोल्डर',
      'आजची तारीख  /  date               तारीख व वेळ',
      'मी कोण  /  whoami                 युजरचं नाव',
      'हटव a.txt  /  rm a.txt            फाइल हटवायची',
      'कॉपी a.txt b.txt  /  cp a.txt b.txt   कॉपी करायची',
      'हलव a.txt b.txt  /  mv a.txt b.txt    हलवायची',
      'साफ कर  /  clear                   स्क्रीन साफ',
      'मदत  /  help                     ही यादी',
      'tree                             फोल्डरचं झाड',
      'uname -a                         सिस्टमची माहिती',
      'history                          आधीच्या कमांड',
      'reset                            सगळं सुरुवातीच्या अवस्थेत',
      'python  /  पायथन               Python मोड (मराठी/हिंदी वाक्य किंवा Python कोड)',
      '',
      'इंग्रजी कमांडही चालतात: ls, cd, pwd, cat, echo, mkdir, touch, rm, cp, mv'
    ].join('\n') + '\n',
    hi: [
      'RT Terminal — उपलब्ध कमांड',
      '',
      'फाइलें दिखाओ  /  ls               मौजूदा फ़ोल्डर की फ़ाइलें',
      'फ़ोल्डर बनाओ test  /  mkdir test    नया फ़ोल्डर',
      'फ़ाइल बनाओ a.txt  /  touch a.txt   नई खाली फ़ाइल',
      'फ़ाइल दिखाओ a.txt  /  cat a.txt    फ़ाइल का मज़मून',
      'छापो नमस्कार  /  echo नमस्कार        टेक्स्ट छापो',
      'फ़ोल्डर में जाओ notes  /  cd notes  फ़ोल्डर में जाना',
      'कहाँ हूँ  /  pwd                   मौजूदा फ़ोल्डर',
      'तारीख  /  date                    आज की तारीख और समय',
      'कौन हूँ  /  whoami                यूज़र का नाम',
      'हटाओ a.txt  /  rm a.txt           फ़ाइल हटाना',
      'कॉपी करो a.txt b.txt  /  cp a.txt b.txt   कॉपी',
      'मूव करो a.txt b.txt  /  mv a.txt b.txt    मूव',
      'साफ करो  /  clear                 स्क्रीन साफ',
      'मदद  /  help                     यह सूची',
      'tree                            फ़ोल्डर का पेड़',
      'uname -a                        सिस्टम की जानकारी',
      'history                         पहले के कमांड',
      'reset                           सब शुरू की हालत में',
      'python  /  पायथन               Python मोड (हिंदी वाक्य या Python कोड)',
      '',
      'इंग्लिश कमांड भी चलते हैं: ls, cd, pwd, cat, echo, mkdir, touch, rm, cp, mv'
    ].join('\n') + '\n',
    en: [
      'RT Terminal — available commands',
      '',
      'ls                        list files in the current folder',
      'mkdir test                make a new folder',
      'touch a.txt               make a new empty file',
      'cat a.txt                 show the contents of a file',
      'echo hello                print text',
      'cd notes                  go into a folder',
      'pwd                       show the current folder',
      'date                      today\'s date and time',
      'whoami                    show the user name',
      'rm a.txt                  delete a file',
      'cp a.txt b.txt            copy a file',
      'mv a.txt b.txt            move a file',
      'clear                     clear the screen',
      'help                      this list',
      'tree                      show the folder tree',
      'uname -a                  system information',
      'history                   your previous commands',
      'reset                     put everything back to the start',
      'python                    Python mode (type Python code, or Marathi/Hindi sentences)',
      '',
      'Marathi and Hindi also work, e.g. फाइल्स दाखव, फाइलें दिखाओ, फोल्डर बनव test'
    ].join('\n') + '\n'
  };

  var MSG = {
    mr: {
      unknown: "हे मला समजलं नाही. 'मदत' टाइप कर आणि सगळ्या कमांड पहा.",
      failed: 'हे जमलं नाही. वरचा मेसेज पहा.'
    },
    hi: {
      unknown: "यह मैं समझा नहीं. 'मदद' टाइप करो और सारे कमांड देखो.",
      failed: 'यह नहीं हो पाया. ऊपर का मैसेज देखो.'
    },
    en: {
      unknown: "I didn't understand that. Type 'help' to see all commands.",
      failed: "That didn't work. See the message above."
    }
  };

  // ---------------- date ----------------
  function dateString() {
    var d = new Date();
    var days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var mons = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    var tz = '';
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(d);
      for (var i = 0; i < parts.length; i++) if (parts[i].type === 'timeZoneName') tz = parts[i].value;
    } catch (e) {}
    return days[d.getDay()] + ' ' + mons[d.getMonth()] + ' ' + pad(d.getDate()) + ' ' +
      pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) +
      (tz ? ' ' + tz : '') + ' ' + d.getFullYear();
  }

  // ---------------- shell ----------------
  function Shell(opts) {
    opts = opts || {};
    this.vfs = (opts.vfs instanceof VFS) ? opts.vfs : (opts.vfs ? new VFS(opts.vfs) : VFS.seed());
    this.cwd = opts.cwd || HOME;
    this.history = Array.isArray(opts.history) ? opts.history.slice() : [];
    this.lang = opts.lang || 'mr';
  }

  Shell.prototype.prompt = function () {
    var p = this.cwd;
    if (p === HOME) p = '~';
    else if (p.indexOf(HOME + '/') === 0) p = '~' + p.slice(HOME.length);
    return USER + '@' + HOST + ':' + p + '$';
  };

  Shell.prototype.reset = function () {
    this.vfs = VFS.seed();
    this.cwd = HOME;
    this.history = [];
  };

  Shell.prototype.exec = function (line, lang) {
    lang = lang || this.lang || 'mr';
    var toks = lex(line);
    var result = { out: '', err: '', code: 0, clear: false, reset: false, meta: null };
    if (!toks.length) return result;
    this.history.push(String(line));

    var groups = [];
    var cur = { op: null, toks: [] };
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (t.t === 'op' && (t.v === ';' || t.v === '&&' || t.v === '||')) {
        groups.push(cur);
        cur = { op: t.v, toks: [] };
      } else {
        cur.toks.push(t);
      }
    }
    groups.push(cur);

    var lastCode = 0;
    for (var g = 0; g < groups.length; g++) {
      var grp = groups[g];
      if (grp.op === '&&' && lastCode !== 0) continue;
      if (grp.op === '||' && lastCode === 0) continue;
      if (!grp.toks.length) continue;
      var r = this.runPipelineGroup(grp.toks, lang);
      result.out += r.out;
      result.err += r.err;
      result.code = r.code;
      lastCode = r.code;
      if (r.meta) result.meta = r.meta;
      if (r.clear) { result.clear = true; return result; }
      if (r.reset) {
        this.reset();
        result.reset = true;
        return result;
      }
    }
    return result;
  };

  Shell.prototype.runPipelineGroup = function (toks, lang) {
    var cmds = [[]];
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (t.t === 'op' && t.v === '|') cmds.push([]);
      else cmds[cmds.length - 1].push(t);
    }
    var stdin = '', out = '', err = '', code = 0, clear = false, reset = false, meta = null;
    for (var c = 0; c < cmds.length; c++) {
      var ctoks = cmds[c];
      if (!ctoks.length) continue;
      var argv = [], redirOut = null, redirIn = null, bad = false;
      for (var j = 0; j < ctoks.length; j++) {
        var tk = ctoks[j];
        if (tk.t === 'op' && (tk.v === '>' || tk.v === '>>')) {
          var f = ctoks[++j];
          if (!f || f.t !== 'w') { err += 'syntax error near redirect\n'; code = 2; bad = true; break; }
          redirOut = { path: f.v, append: tk.v === '>>' };
        } else if (tk.t === 'op' && tk.v === '<') {
          var fin = ctoks[++j];
          redirIn = (fin && fin.t === 'w') ? fin.v : null;
        } else if (tk.t === 'w') {
          argv.push(tk.v);
        }
      }
      if (bad) break;
      if (!argv.length) continue;
      if (redirIn) {
        try { stdin = this.vfs.readFile(VFS.norm(this.cwd, redirIn)); }
        catch (e) { err += e.message + '\n'; code = 1; break; }
      }
      var r = this.runCommand(argv, stdin, lang);
      if (r.meta) meta = r.meta;
      if (r.clear) { clear = true; break; }
      if (r.reset) { reset = true; break; }
      if (r.err) { err += r.err; code = r.code || 1; break; }
      out = r.out;
      code = r.code || 0;
      stdin = out;
      if (redirOut) {
        try {
          var abs = VFS.norm(this.cwd, redirOut.path);
          this.vfs.writeFile(abs, out, redirOut.append);
          out = '';
          meta = { cmd: 'redirect', path: redirOut.path, args: [redirOut.path] };
        } catch (e2) {
          err += e2.message + '\n';
          code = 1;
          break;
        }
      }
      if (code !== 0) break;
    }
    return { out: out, err: err, code: code, clear: clear, reset: reset, meta: meta };
  };

  Shell.prototype.runCommand = function (argv, stdin, lang) {
    var name = argv[0];
    var args = argv.slice(1);
    try {
      switch (name) {
        case 'ls': return this.cmdLs(args);
        case 'cd': return this.cmdCd(args);
        case 'pwd': return { out: this.cwd + '\n', err: '', code: 0, meta: { cmd: 'pwd', args: args } };
        case 'cat': return this.cmdCat(args, stdin);
        case 'echo': return this.cmdEcho(args);
        case 'mkdir': return this.cmdMkdir(args);
        case 'touch': return this.cmdTouch(args);
        case 'rm': return this.cmdRm(args);
        case 'cp': return this.cmdCp(args);
        case 'mv': return this.cmdMv(args);
        case 'clear': return { out: '', err: '', code: 0, clear: true, meta: { cmd: 'clear', args: args } };
        case 'date': return { out: dateString() + '\n', err: '', code: 0, meta: { cmd: 'date', args: args } };
        case 'whoami': return { out: USER + '\n', err: '', code: 0, meta: { cmd: 'whoami', user: USER, args: args } };
        case 'help': return { out: HELP[lang] || HELP.en, err: '', code: 0, meta: { cmd: 'help', args: args } };
        case 'uname':
          return {
            out: (args.indexOf('-a') >= 0 ? 'RT-Terminal 1.0 rt-shell (JavaScript, browser) ' + HOST : 'RT-Terminal') + '\n',
            err: '', code: 0, meta: { cmd: 'uname', args: args }
          };
        case 'tree': return this.cmdTree(args);
        case 'history':
          return {
            out: this.history.map(function (h, i) { return (i + 1) + '  ' + h; }).join('\n') + '\n',
            err: '', code: 0, meta: { cmd: 'history', args: args }
          };
        case 'reset': return { out: '', err: '', code: 0, reset: true, meta: { cmd: 'reset', args: args } };
        default:
          return { out: '', err: name + ': command not found\n', code: 127, meta: { cmd: name, args: args } };
      }
    } catch (e) {
      return {
        out: '', err: ((e && e.message) ? e.message : String(e)) + '\n', code: 1,
        meta: { cmd: name, args: args }
      };
    }
  };

  Shell.prototype.cmdLs = function (args) {
    var long = false, all = false, paths = [];
    for (var i = 0; i < args.length; i++) {
      var a = args[i];
      if (a === '-l' || a === '-la' || a === '-al') {
        long = true;
        if (a.indexOf('a') >= 0) all = true;
      } else if (a === '-a') all = true;
      else if (a.charAt(0) !== '-') paths.push(a);
    }
    if (!paths.length) paths.push('.');
    var out = '', count = 0;
    for (var p = 0; p < paths.length; p++) {
      var abs = VFS.norm(this.cwd, paths[p]);
      var node = this.vfs.node(abs);
      if (!node) throw new Error('ls: ' + paths[p] + ': no such file or folder');
      if (node.type === 'file') { out += paths[p] + '\n'; count++; continue; }
      var names = Object.keys(node.children).sort();
      if (!all) names = names.filter(function (n) { return n.charAt(0) !== '.'; });
      if (paths.length > 1) out += abs + ':\n';
      for (var k = 0; k < names.length; k++) {
        var n = names[k];
        var c = node.children[n];
        if (long) {
          out += (c.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--') + '  ' +
            (c.type === 'dir' ? '<DIR>' : ('     ' + c.content.length).slice(-5)) + '  ' +
            n + (c.type === 'dir' ? '/' : '') + '\n';
        } else {
          out += n + (c.type === 'dir' ? '/' : '') + '\n';
        }
        count++;
      }
    }
    var firstPath = null;
    for (var q = 0; q < args.length; q++) if (args[q].charAt(0) !== '-') { firstPath = args[q]; break; }
    return { out: out, err: '', code: 0, meta: { cmd: 'ls', args: args, path: firstPath, count: count } };
  };

  Shell.prototype.cmdCd = function (args) {
    var p = args[0] || '~';
    var abs = VFS.norm(this.cwd, p);
    var node = this.vfs.node(abs);
    if (!node) throw new Error('cd: ' + p + ': no such folder');
    if (node.type !== 'dir') throw new Error('cd: ' + p + ': not a folder');
    this.cwd = abs;
    return { out: '', err: '', code: 0, meta: { cmd: 'cd', args: args, cwd: abs } };
  };

  Shell.prototype.cmdCat = function (args, stdin) {
    if (!args.length) return { out: stdin || '', err: '', code: 0, meta: { cmd: 'cat', args: args, files: [] } };
    var out = '';
    for (var i = 0; i < args.length; i++) {
      var abs = VFS.norm(this.cwd, args[i]);
      var node = this.vfs.node(abs);
      if (!node) throw new Error('cat: ' + args[i] + ': no such file');
      if (node.type === 'dir') throw new Error('cat: ' + args[i] + ': is a folder');
      out += node.content;
      if (out && out.charAt(out.length - 1) !== '\n') out += '\n';
    }
    return { out: out, err: '', code: 0, meta: { cmd: 'cat', args: args, files: args.slice() } };
  };

  Shell.prototype.cmdEcho = function (args) {
    var noNewline = false;
    if (args[0] === '-n') { noNewline = true; args = args.slice(1); }
    return { out: args.join(' ') + (noNewline ? '' : '\n'), err: '', code: 0, meta: { cmd: 'echo', args: args } };
  };

  Shell.prototype.cmdMkdir = function (args) {
    var parents = false, paths = [];
    for (var i = 0; i < args.length; i++) {
      if (args[i] === '-p') parents = true;
      else if (args[i].charAt(0) !== '-') paths.push(args[i]);
    }
    if (!paths.length) throw new Error('mkdir: missing folder name');
    for (var p = 0; p < paths.length; p++) {
      var abs = VFS.norm(this.cwd, paths[p]);
      if (parents) this.vfs.mkdirp(abs);
      else this.vfs.mkdir(abs);
    }
    return { out: '', err: '', code: 0, meta: { cmd: 'mkdir', args: args, path: paths.join(', ') } };
  };

  Shell.prototype.cmdTouch = function (args) {
    if (!args.length) throw new Error('touch: missing file name');
    for (var i = 0; i < args.length; i++) {
      var abs = VFS.norm(this.cwd, args[i]);
      var n = this.vfs.node(abs);
      if (n) {
        if (n.type === 'dir') throw new Error('touch: ' + args[i] + ': is a folder');
        continue;
      }
      var par = this.vfs.parent(abs);
      if (!par || par.node.type !== 'dir') throw new Error('touch: ' + args[i] + ': no such folder');
      this.vfs.writeFile(abs, '');
    }
    return { out: '', err: '', code: 0, meta: { cmd: 'touch', args: args, path: args.join(', ') } };
  };

  Shell.prototype.cmdRm = function (args) {
    var rec = false, force = false, paths = [];
    for (var i = 0; i < args.length; i++) {
      var a = args[i];
      if (a.charAt(0) === '-' && a.length > 1) {
        if (a.indexOf('r') >= 0) rec = true;
        if (a.indexOf('f') >= 0) force = true;
      } else paths.push(a);
    }
    if (!paths.length) throw new Error('rm: missing file name');
    for (var p = 0; p < paths.length; p++) this.vfs.remove(VFS.norm(this.cwd, paths[p]), rec, force);
    return { out: '', err: '', code: 0, meta: { cmd: 'rm', args: args, paths: paths.slice(), path: paths.join(', ') } };
  };

  Shell.prototype.cmdCp = function (args) {
    var rec = false, rest = [];
    for (var i = 0; i < args.length; i++) {
      if (args[i] === '-r' || args[i] === '-R') rec = true;
      else rest.push(args[i]);
    }
    if (rest.length < 2) throw new Error('cp: give a source and a destination');
    this.vfs.copy(VFS.norm(this.cwd, rest[0]), VFS.norm(this.cwd, rest[1]), rec);
    return { out: '', err: '', code: 0, meta: { cmd: 'cp', args: args, from: rest[0], to: rest[1] } };
  };

  Shell.prototype.cmdMv = function (args) {
    if (args.length < 2) throw new Error('mv: give a source and a destination');
    this.vfs.move(VFS.norm(this.cwd, args[0]), VFS.norm(this.cwd, args[1]));
    return { out: '', err: '', code: 0, meta: { cmd: 'mv', args: args, from: args[0], to: args[1] } };
  };

  Shell.prototype.cmdTree = function (args) {
    var startArg = args[0] || '.';
    var startAbs = VFS.norm(this.cwd, startArg);
    var rootNode = this.vfs.node(startAbs);
    if (!rootNode) throw new Error('tree: ' + startArg + ': no such folder');
    var out = startArg + '\n';
    function walk(node, prefix) {
      var names = Object.keys(node.children).sort();
      for (var i = 0; i < names.length; i++) {
        var n = names[i];
        var last = i === names.length - 1;
        var c = node.children[n];
        out += prefix + (last ? '└── ' : '├── ') + n + (c.type === 'dir' ? '/' : '') + '\n';
        if (c.type === 'dir') walk(c, prefix + (last ? '    ' : '│   '));
      }
    }
    if (rootNode.type === 'dir') walk(rootNode, '');
    return { out: out, err: '', code: 0, meta: { cmd: 'tree', args: args } };
  };

  // ---------------- translator ----------------
  var SHELL_CMD_SET = {
    ls: 1, cd: 1, pwd: 1, cat: 1, echo: 1, mkdir: 1, touch: 1, rm: 1, cp: 1, mv: 1,
    clear: 1, date: 1, whoami: 1, help: 1, uname: 1, tree: 1, history: 1, reset: 1
  };

  var STOP = {};
  [
    'फाइल', 'फाइल्स', 'फोल्डर', 'फोल्डरमध्ये', 'फाइलमध्ये', 'डिरेक्टरी', 'डायरेक्टरी',
    'folder', 'folders', 'directory', 'dir', 'file', 'files',
    'दाखव', 'show', 'display', 'बनव', 'तयार', 'कर', 'create', 'make', 'new', 'नवीन',
    'हटव', 'काढ', 'delete', 'remove', 'del', 'rm',
    'वाच', 'पढ', 'read', 'cat',
    'छाप', 'echo', 'print', 'say', 'बोल',
    'जा', 'cd', 'go', 'enter', 'to', 'into', 'open',
    'तारीख', 'दिनांक', 'date', 'today', 'आज', 'आजची',
    'मदत', 'help', 'सहाय्य',
    'कोण', 'whoami', 'मी',
    'कुठे', 'pwd', 'ठिकाण',
    'साफ', 'clear', 'cls', 'क्लिअर', 'क्लियर', 'स्क्रीन',
    'कॉपी', 'copy', 'cp', 'ची', 'चा', 'चे', 'ला', 'मध्ये', 'से', 'को', 'का', 'की',
    'हलव', 'move', 'mv', 'शिफ्ट',
    'यादी', 'list', 'ls',
    'इतिहास', 'history', 'uname', 'सिस्टम', 'सिस्टीम', 'माहिती', 'tree', 'झाड', 'reset',
    'नाव', 'लिही', 'write', 'मागे', 'बाहेर', 'back', 'पीछे',
    'आहे', 'आहेस', 'आहेत', 'हो', 'हूं', 'हूँ', 'am', 'i', 'what', 'is', 'the',
    'of', 'my', 'me', 'called', 'a', 'an', 'please',
    'फाइलो', 'फाइलें'
  ].forEach(function (w) { STOP[w] = 1; });

  function normWord(w) {
    var s = String(w).toLowerCase();
    s = s.replace(/\u093C/g, '').replace(/[।?!,;:"'()]/g, '');
    var map = {
      'फाईल': 'फाइल', 'फाइलें': 'फाइल', 'फाइलो': 'फाइल',
      'दिखा': 'दाखव', 'दिखाओ': 'दाखव', 'दिखाए': 'दाखव', 'दिखाइए': 'दाखव', 'दाखवा': 'दाखव', 'दिखाना': 'दाखव',
      'बनाओ': 'बनव', 'बनवा': 'बनव', 'बना': 'बनव', 'बनाना': 'बनव',
      'करा': 'कर', 'करो': 'कर', 'करना': 'कर',
      'हटाओ': 'हटव', 'हटवा': 'हटव', 'हटा': 'हटव', 'हटाना': 'हटव',
      'काढा': 'काढ', 'काढून': 'काढ',
      'वाचा': 'वाच', 'पढ़': 'पढ', 'पढ़ो': 'पढ', 'पढो': 'पढ', 'पढना': 'पढ',
      'छापा': 'छाप', 'छापो': 'छाप',
      'जाओ': 'जा', 'जाना': 'जा',
      'मधे': 'मध्ये', 'में': 'मध्ये', 'मे': 'मध्ये',
      'कहाँ': 'कुठे', 'कहां': 'कुठे', 'कहा': 'कुठे',
      'कौन': 'कोण',
      'दिनांक': 'तारीख',
      'मदद': 'मदत',
      'हलवा': 'हलव', 'मूव्ह': 'हलव', 'मूव': 'हलव', 'हिलाओ': 'हलव', 'हिलाना': 'हलव',
      'कॉपि': 'कॉपी', 'कापी': 'कॉपी', 'नकल': 'कॉपी', 'नक्कल': 'कॉपी',
      'डिलीट': 'हटव', 'डिलिट': 'हटव',
      'नाम': 'नाव',
      'लिख': 'लिही', 'लिखो': 'लिही', 'लिहा': 'लिही', 'लिखना': 'लिही',
      'नया': 'नवीन', 'नई': 'नवीन', 'न्यू': 'नवीन',
      'जानकारी': 'माहिती',
      'रीसेट': 'reset',
      'इतिहास': 'history',
      'फोल्डरमधे': 'फोल्डरमध्ये', 'फोल्डरमें': 'फोल्डरमध्ये', 'फोल्डरमे': 'फोल्डरमध्ये', 'फोल्डरमें': 'फोल्डरमध्ये',
      'फाइलमधे': 'फाइलमध्ये', 'फाइलमें': 'फाइलमध्ये', 'फाइलमे': 'फाइलमध्ये',
      'folders': 'folder', 'directories': 'directory'
    };
    if (map[s]) return map[s];
    s = s.replace(/^फाईल/, 'फाइल');
    s = s.replace(/^फाइल(्स|ें|ो|ं)?$/, 'फाइल');
    s = s.replace(/^फोल्डर(्स|ें|ो|ं)?$/, 'फोल्डर');
    s = s.replace(/^फाइल(मध्ये|मधे|त|में)$/, 'फाइलमध्ये');
    s = s.replace(/^फोल्डर(मध्ये|मधे|त|में)$/, 'फोल्डरमध्ये');
    return s;
  }

  function tokenize(raw) {
    var out = [];
    var parts = String(raw).split(/\s+/);
    for (var i = 0; i < parts.length; i++) {
      var w = parts[i];
      if (!w) continue;
      var clean = w.replace(/^["\'()]+/, '').replace(/[।?!,;:"\'()]+$/g, '');
      if (!clean) continue;
      out.push({ raw: clean, norm: normWord(clean) });
    }
    return out;
  }

  function quoteArg(s) {
    s = String(s);
    if (s === '') return "''";
    if (/^[^\s'"\\|&;<>()$`]+$/.test(s)) return s;
    return "'" + s.replace(/'/g, "'\\''") + "'";
  }

  function extract(toks, skip) {
    var out = [];
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (skip[t.norm] || t.norm === '') continue;
      out.push(t.raw);
    }
    return out;
  }

  function analyze(input) {
    var raw0 = String(input == null ? '' : input).trim().replace(/^[$>#]\s*/, '');
    if (!raw0) return { type: 'empty' };
    var raw = raw0;
    var lower = raw.toLowerCase();
    var dev = /[\u0900-\u097F]/.test(raw);
    var rawNorm = raw.replace(/\u093C/g, '').toLowerCase();
    var toks = tokenize(raw);
    var norms = toks.map(function (t) { return t.norm; });
    var set = {};
    for (var ni = 0; ni < norms.length; ni++) set[norms[ni]] = 1;
    function has(w) { return !!set[w]; }
    function hasAny(arr) {
      for (var i = 0; i < arr.length; i++) if (set[arr[i]]) return true;
      return false;
    }
    function result(type, cmd, key, args) {
      return { type: type, cmd: cmd, key: key, args: args || [] };
    }
    function shellPass(cmd, key, args) {
      return { type: 'shell', cmd: cmd, key: key, args: args || [] };
    }

    // 1) a plain shell command (ASCII) runs as typed
    var firstWord = (lower.split(/\s+/)[0] || '').replace(/["\'()]/g, '');
    if (!dev && SHELL_CMD_SET[firstWord]) {
      var simple = !/[|;&<>]/.test(raw);
      return shellPass(raw, simple ? firstWord : 'shell', simple ? raw.split(/\s+/).slice(1) : []);
    }

    // 2) fixed English phrases
    var flat = lower.replace(/\s+/g, ' ').replace(/[?!.]+$/g, '').trim();
    if (flat === 'who am i') return shellPass('whoami', 'whoami', []);
    if (flat === 'where am i') return shellPass('pwd', 'pwd', []);
    if (flat === 'what is the date' || flat === 'whats the date' || flat === "what's the date") return shellPass('date', 'date', []);
    if (flat === 'system info') return shellPass('uname -a', 'uname', ['-a']);
    if (flat === 'python' || flat === 'py' || has('पायथन') || has('पायथॉन') || flat === 'पायथन मोड') {
      return { type: 'python', cmd: 'python', key: 'python', args: [] };
    }

    // 3) clear
    if (hasAny(['clear', 'cls', 'क्लिअर', 'क्लियर']) ||
        (has('साफ') && (has('कर') || toks.length <= 2)) ||
        (has('स्क्रीन') && has('साफ'))) {
      return { type: 'clear', cmd: 'clear', key: 'clear', args: [] };
    }
    // 4) help
    if (hasAny(['मदत', 'help', 'सहाय्य']) || raw === '?') return shellPass('help', 'help', []);
    // 5) reset
    if (has('reset')) return shellPass('reset', 'reset', []);
    // 6) history
    if (has('history')) return shellPass('history', 'history', []);
    // 7) tree
    if (has('tree') || (has('झाड') && has('दाखव'))) return shellPass('tree', 'tree', []);
    // 8) date
    if (hasAny(['तारीख', 'date', 'आज', 'आजची', 'today'])) return shellPass('date', 'date', []);
    // 9) whoami
    if (has('कोण')) return shellPass('whoami', 'whoami', []);
    // 10) pwd
    if (hasAny(['pwd', 'कुठे', 'ठिकाण'])) return shellPass('pwd', 'pwd', []);
    // 11) uname
    if (has('uname') || ((has('सिस्टम') || has('सिस्टीम')) && has('माहिती'))) return shellPass('uname -a', 'uname', ['-a']);

    var pluralFiles = /(फाइल्स|फाइलें|फाईल्स|फाइलो|files)/.test(rawNorm);

    // 12) ls keywords
    if (has('ls') || has('यादी') || (has('list') && !has('file'))) {
      var lsArgs = extract(toks, STOP);
      return result('translated', lsArgs.length ? 'ls ' + lsArgs.map(quoteArg).join(' ') : 'ls', 'ls', lsArgs);
    }

    // 13) show / दाखव
    if (has('दाखव') || has('show') || has('display')) {
      var showArgs = extract(toks, STOP);
      if (pluralFiles || showArgs.length === 0 || (has('फोल्डर') && showArgs.length === 0)) {
        return result('translated', showArgs.length ? 'ls ' + showArgs.map(quoteArg).join(' ') : 'ls', 'ls', showArgs);
      }
      if (has('फोल्डर')) {
        return result('translated', 'ls ' + showArgs.map(quoteArg).join(' '), 'ls', showArgs);
      }
      return result('translated', 'cat ' + showArgs.map(quoteArg).join(' '), 'cat', showArgs);
    }

    // 14) cd
    if (has('cd') || has('जा') || has('enter') || has('फोल्डरमध्ये') ||
        ((has('go') || has('open')) && has('folder')) || (has('go') && has('to'))) {
      if (has('बाहेर') || has('मागे') || has('back') || has('पीछे')) {
        return result('translated', 'cd ..', 'cd', ['..']);
      }
      var cdArgs = extract(toks, STOP);
      var target = cdArgs.length ? cdArgs[0] : '~';
      return result('translated', 'cd ' + quoteArg(target), 'cd', [target]);
    }

    // 15) write into a file
    if (has('लिही') || has('write')) {
      var wArgs = extract(toks, STOP);
      if (wArgs.length >= 2) {
        var wf = wArgs[0];
        var wc = wArgs.slice(1).join(' ');
        return result('translated', 'echo ' + quoteArg(wc) + ' > ' + quoteArg(wf), 'write', [wf, wc]);
      }
      if (wArgs.length === 1) {
        return result('translated', 'touch ' + quoteArg(wArgs[0]), 'touch', wArgs);
      }
    }

    // 16) mkdir / touch / create
    if (has('mkdir')) {
      var mkArgs = extract(toks, STOP);
      if (!mkArgs.length) return { type: 'unknown' };
      return result('translated', 'mkdir -p ' + mkArgs.map(quoteArg).join(' '), 'mkdir', mkArgs);
    }
    if (has('बनव') || has('create') || has('make') || has('new') || has('नवीन') || has('तयार')) {
      var crArgs = extract(toks, STOP);
      var isFolder = has('फोल्डर') || has('डिरेक्टरी') || has('डायरेक्टरी') || has('folder') || has('directory') || has('dir');
      var isFile = has('फाइल') || has('file');
      if (!crArgs.length) return { type: 'unknown' };
      if (isFile && !isFolder) {
        return result('translated', 'touch ' + crArgs.map(quoteArg).join(' '), 'touch', crArgs);
      }
      return result('translated', 'mkdir -p ' + crArgs.map(quoteArg).join(' '), 'mkdir', crArgs);
    }

    // 17) cat / read
    if (has('cat') || has('वाच') || has('पढ') || has('read')) {
      var catArgs = extract(toks, STOP);
      if (!catArgs.length) return { type: 'unknown' };
      return result('translated', 'cat ' + catArgs.map(quoteArg).join(' '), 'cat', catArgs);
    }

    // 18) echo / print
    if (has('echo') || has('छाप') || has('print') || has('say') || has('बोल')) {
      var kw = { echo: 1, 'छाप': 1, print: 1, say: 1, 'बोल': 1 };
      var parts = [];
      for (var pi = 0; pi < toks.length; pi++) {
        if (!kw[toks[pi].norm]) parts.push(toks[pi].raw);
      }
      var text = parts.join(' ');
      return result('translated', 'echo ' + quoteArg(text), 'echo', [text]);
    }

    // 19) rm
    if (has('rm') || has('हटव') || has('काढ') || has('delete') || has('remove') || has('del')) {
      var rmArgs = extract(toks, STOP);
      if (!rmArgs.length) return { type: 'unknown' };
      var flags = [], targets = [];
      for (var ri = 0; ri < rmArgs.length; ri++) {
        if (rmArgs[ri].charAt(0) === '-') flags.push(rmArgs[ri]);
        else targets.push(rmArgs[ri]);
      }
      if (!targets.length) return { type: 'unknown' };
      var isFolderTarget = has('फोल्डर') || has('folder') || has('डिरेक्टरी');
      var hasRec = false;
      for (var fi = 0; fi < flags.length; fi++) if (flags[fi].indexOf('r') >= 0) hasRec = true;
      var rmCmd = 'rm ';
      if (isFolderTarget && !hasRec) rmCmd += '-r ';
      rmCmd += flags.concat(targets).map(quoteArg).join(' ');
      return result('translated', rmCmd, 'rm', targets);
    }

    // 20) cp
    if (has('cp') || has('कॉपी') || has('copy')) {
      var cpArgs = extract(toks, STOP);
      if (cpArgs.length < 2) return { type: 'unknown' };
      return result('translated', 'cp ' + quoteArg(cpArgs[0]) + ' ' + quoteArg(cpArgs[1]), 'cp', [cpArgs[0], cpArgs[1]]);
    }

    // 21) mv
    if (has('mv') || has('हलव') || has('move') || has('शिफ्ट')) {
      var mvArgs = extract(toks, STOP);
      if (mvArgs.length < 2) return { type: 'unknown' };
      return result('translated', 'mv ' + quoteArg(mvArgs[0]) + ' ' + quoteArg(mvArgs[1]), 'mv', [mvArgs[0], mvArgs[1]]);
    }

    // 22) anything else in ASCII goes straight to the shell (so real errors show)
    if (!dev) return shellPass(raw, 'shell', []);
    return { type: 'unknown' };
  }

  function explainFor(key, res, lang, a) {
    var m = res.meta || {};
    var args = (a && a.args) || m.args || [];
    var first = m.path || args[0] || '';
    function L(mr, hi, en) { return lang === 'hi' ? hi : (lang === 'en' ? en : mr); }
    switch (key) {
      case 'ls': {
        var c = (typeof m.count === 'number') ? m.count : 0;
        if (lang === 'en') return 'Listed ' + c + ' item' + (c === 1 ? '' : 's') + (m.path ? " in '" + m.path + "'" : '');
        if (lang === 'hi') return (m.path ? "'" + m.path + "' में " : '') + c + ' आइटम दिखाए';
        return (m.path ? "'" + m.path + "' मध्ये " : '') + c + ' आयटम दाखवले';
      }
      case 'mkdir': return L("फोल्डर '" + first + "' तयार केला", "फ़ोल्डर '" + first + "' बनाया", "Created folder '" + first + "'");
      case 'touch': return L("फाइल '" + first + "' तयार केली", "फ़ाइल '" + first + "' बनाई", "Created file '" + first + "'");
      case 'cat': {
        var f = (m.files && m.files.length) ? m.files.join(', ') : first;
        return L('फाइल ' + f + ' मधला मजकूर दाखवला', 'फ़ाइल ' + f + ' का मज़मून दिखाया', 'Showed the contents of ' + f);
      }
      case 'write': {
        var wf = args[0] || m.path || '';
        return L("फाइल '" + wf + "' मध्ये लिहिलं", "फ़ाइल '" + wf + "' में लिखा", "Wrote to '" + wf + "'");
      }
      case 'echo': return L('मजकूर छापला', 'टेक्स्ट छापा', 'Printed the text');
      case 'cd': {
        var cwd = m.cwd || '';
        return L("आता तू '" + cwd + "' मध्ये आहेस", "अब तुम '" + cwd + "' में हो", "Now in '" + cwd + "'");
      }
      case 'pwd': return L('हा तुझा सध्याचा फोल्डर आहे', 'यह तुम्हारा मौजूदा फ़ोल्डर है', 'That is your current folder');
      case 'rm': return L("'" + first + "' हटवलं", "'" + first + "' हटा दिया", "Deleted '" + first + "'");
      case 'cp': return L("'" + m.from + "' ची कॉपी '" + m.to + "' मध्ये केली", "'" + m.from + "' की कॉपी '" + m.to + "' में बनाई", "Copied '" + m.from + "' to '" + m.to + "'");
      case 'mv': return L("'" + m.from + "' हलवून '" + m.to + "' केलं", "'" + m.from + "' को '" + m.to + "' पर ले गए", "Moved '" + m.from + "' to '" + m.to + "'");
      case 'date': return L('हे आजची तारीख व वेळ आहे', 'यह आज की तारीख और समय है', "That's today's date and time");
      case 'whoami': return L("तू '" + (m.user || USER) + "' या नावाने लॉगिन आहेस", "तुम '" + (m.user || USER) + "' नाम से लॉगिन हो", "You are logged in as '" + (m.user || USER) + "'");
      case 'uname': return L('सिस्टमची माहिती', 'सिस्टम की जानकारी', 'System information');
      case 'tree': return L('फोल्डरचं झाड दाखवलं', 'फ़ोल्डर का पेड़ दिखाया', 'Showed the folder tree');
      case 'history': return L('आधी चालवलेल्या कमांड', 'पहले चलाए गए कमांड', 'Your previous commands');
      case 'reset': return L('सगळं सुरुवातीच्या अवस्थेत आणलं', 'सब कुछ शुरू की हालत में लाया', 'Reset everything to start');
      case 'help': return null;
      default: return L('कमांड चालवली', 'कमांड चलाया', 'Command ran');
    }
  }

  function runInput(shell, rawInput, lang) {
    lang = lang || 'mr';
    var input = String(rawInput == null ? '' : rawInput).trim();
    var a = analyze(input);
    if (a.type === 'empty') return { kind: 'empty' };
    if (a.type === 'unknown') return { kind: 'unknown', typed: input, explain: MSG[lang].unknown };
    if (a.type === 'python') return { kind: 'python', typed: input };
    if (a.type === 'clear') {
      shell.exec('clear', lang);
      return { kind: 'clear', typed: input, cmd: 'clear', translated: false, explain: null };
    }
    var res = shell.exec(a.cmd, lang);
    if (res.clear) return { kind: 'clear', typed: input, cmd: a.cmd, translated: (a.cmd !== input), explain: null };
    if (res.reset) {
      shell.reset();
      return {
        kind: 'ok', typed: input, cmd: a.cmd, translated: (a.cmd !== input),
        out: '', err: '', reset: true, explain: explainFor('reset', res, lang, a)
      };
    }
    var ok = res.code === 0 && !res.err;
    return {
      kind: ok ? 'ok' : 'error',
      typed: input,
      cmd: a.cmd,
      translated: String(a.cmd).replace(/\s+/g, ' ').trim() !== input.replace(/\s+/g, ' ').trim(),
      out: res.out || '',
      err: res.err || '',
      explain: ok ? explainFor(a.key, res, lang, a) : MSG[lang].failed
    };
  }

  return {
    HOME: HOME, USER: USER, HOST: HOST,
    VFS: VFS, Shell: Shell,
    analyze: analyze, runInput: runInput, explainFor: explainFor,
    HELP: HELP, MSG: MSG,
    lex: lex, quoteArg: quoteArg, normWord: normWord
  };
});
