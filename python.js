/* RT Terminal — built-in Python (subset) interpreter + Marathi/Hindi/English -> Python code layer.
   Runs in the browser (window.RTPython) and in Node (module.exports). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RTPython = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function PyError(type, msg) { this.pyType = type; this.message = msg; }
  PyError.prototype.toString = function () { return this.pyType + ': ' + this.message; };
  function ReturnSignal(value) { this.value = value; }
  function BreakSignal() {}
  function ContinueSignal() {}

  // ---------------- tokenizer ----------------
  function tokenize(line) {
    var toks = [];
    var i = 0;
    while (i < line.length) {
      var ch = line.charAt(i);
      if (ch === ' ' || ch === '\t') { i++; continue; }
      if (ch === '#') break;
      if (ch === '"' || ch === "'" ||
          ((ch === 'f' || ch === 'F') && (line.charAt(i + 1) === '"' || line.charAt(i + 1) === "'"))) {
        var isF = false;
        if (ch === 'f' || ch === 'F') { isF = true; i++; }
        var q = line.charAt(i);
        i++;
        var buf = '', closed = false;
        while (i < line.length) {
          var c = line.charAt(i);
          if (c === '\\' && i + 1 < line.length) {
            var n = line.charAt(i + 1);
            if (n === 'n') buf += '\n';
            else if (n === 't') buf += '\t';
            else if (n === 'r') buf += '\r';
            else if (n === '\\') buf += '\\';
            else if (n === q) buf += q;
            else if (n === '"' || n === "'") buf += n;
            else buf += '\\' + n;
            i += 2;
            continue;
          }
          if (c === q) { i++; closed = true; break; }
          buf += c;
          i++;
        }
        if (!closed) throw new PyError('SyntaxError', 'unterminated string');
        toks.push({ t: isF ? 'fstr' : 'str', v: buf });
        continue;
      }
      if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(line.charAt(i + 1)))) {
        var j = i;
        while (j < line.length && /[0-9]/.test(line.charAt(j))) j++;
        if (line.charAt(j) === '.') {
          j++;
          while (j < line.length && /[0-9]/.test(line.charAt(j))) j++;
        }
        if (line.charAt(j) === 'e' || line.charAt(j) === 'E') {
          var k = j + 1;
          if (line.charAt(k) === '+' || line.charAt(k) === '-') k++;
          if (/[0-9]/.test(line.charAt(k))) {
            j = k;
            while (j < line.length && /[0-9]/.test(line.charAt(j))) j++;
          }
        }
        var txt = line.slice(i, j);
        toks.push({ t: 'num', v: (txt.indexOf('.') >= 0 || /e/i.test(txt)) ? parseFloat(txt) : parseInt(txt, 10) });
        i = j;
        continue;
      }
      if (/[A-Za-z_\u0900-\u097F]/.test(ch)) {
        var m = i;
        while (m < line.length && /[A-Za-z0-9_\u0900-\u097F]/.test(line.charAt(m))) m++;
        toks.push({ t: 'name', v: line.slice(i, m) });
        i = m;
        continue;
      }
      var three = line.slice(i, i + 3);
      if (three === '//=' || three === '**=') { toks.push({ t: 'op', v: three }); i += 3; continue; }
      var two = line.slice(i, i + 2);
      if (['**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%='].indexOf(two) >= 0) {
        toks.push({ t: 'op', v: two }); i += 2; continue;
      }
      if ('+-*/%<>=()[]{}:,.'.indexOf(ch) >= 0) { toks.push({ t: 'op', v: ch }); i++; continue; }
      throw new PyError('SyntaxError', 'unexpected character: ' + ch);
    }
    return toks;
  }

  // ---------------- expression parser ----------------
  function ExprParser(toks) { this.toks = toks; this.i = 0; }
  ExprParser.prototype.peek = function () { return this.toks[this.i]; };
  ExprParser.prototype.next = function () { return this.toks[this.i++]; };
  ExprParser.prototype.matchOp = function (v) {
    var t = this.peek();
    if (t && t.t === 'op' && t.v === v) { this.i++; return true; }
    return false;
  };
  ExprParser.prototype.matchName = function (v) {
    var t = this.peek();
    if (t && t.t === 'name' && t.v === v) { this.i++; return true; }
    return false;
  };
  ExprParser.prototype.parseExpr = function () {
    var first = this.parseOr();
    var p = this.peek();
    if (p && p.t === 'op' && p.v === ',') {
      var items = [first];
      while (this.matchOp(',')) {
        if (!this.peek()) break;
        items.push(this.parseOr());
      }
      return { k: 'tuple', items: items };
    }
    return first;
  };
  ExprParser.prototype.parseOr = function () {
    var left = this.parseAnd();
    while (this.matchName('or')) left = { k: 'bin', op: 'or', l: left, r: this.parseAnd() };
    return left;
  };
  ExprParser.prototype.parseAnd = function () {
    var left = this.parseNot();
    while (this.matchName('and')) left = { k: 'bin', op: 'and', l: left, r: this.parseNot() };
    return left;
  };
  ExprParser.prototype.parseNot = function () {
    if (this.matchName('not')) return { k: 'un', op: 'not', e: this.parseNot() };
    return this.parseCmp();
  };
  ExprParser.prototype.parseCmp = function () {
    var left = this.parseArith();
    while (true) {
      var t = this.peek();
      if (!t) break;
      var op = null;
      if (t.t === 'op' && ['==', '!=', '<', '>', '<=', '>='].indexOf(t.v) >= 0) { op = t.v; this.i++; }
      else if (t.t === 'name' && t.v === 'in') { op = 'in'; this.i++; }
      else if (t.t === 'name' && t.v === 'not' && this.toks[this.i + 1] && this.toks[this.i + 1].t === 'name' && this.toks[this.i + 1].v === 'in') { op = 'not in'; this.i += 2; }
      else if (t.t === 'name' && t.v === 'is') { this.i++; op = this.matchName('not') ? 'is not' : 'is'; }
      else break;
      left = { k: 'bin', op: op, l: left, r: this.parseArith() };
    }
    return left;
  };
  ExprParser.prototype.parseArith = function () {
    var left = this.parseTerm();
    while (true) {
      if (this.matchOp('+')) left = { k: 'bin', op: '+', l: left, r: this.parseTerm() };
      else if (this.matchOp('-')) left = { k: 'bin', op: '-', l: left, r: this.parseTerm() };
      else break;
    }
    return left;
  };
  ExprParser.prototype.parseTerm = function () {
    var left = this.parseFactor();
    while (true) {
      if (this.matchOp('*')) left = { k: 'bin', op: '*', l: left, r: this.parseFactor() };
      else if (this.matchOp('/')) left = { k: 'bin', op: '/', l: left, r: this.parseFactor() };
      else if (this.matchOp('//')) left = { k: 'bin', op: '//', l: left, r: this.parseFactor() };
      else if (this.matchOp('%')) left = { k: 'bin', op: '%', l: left, r: this.parseFactor() };
      else break;
    }
    return left;
  };
  ExprParser.prototype.parseFactor = function () {
    if (this.matchOp('-')) return { k: 'un', op: '-', e: this.parseFactor() };
    if (this.matchOp('+')) return { k: 'un', op: '+', e: this.parseFactor() };
    return this.parsePower();
  };
  ExprParser.prototype.parsePower = function () {
    var base = this.parsePostfix();
    if (this.matchOp('**')) return { k: 'bin', op: '**', l: base, r: this.parseFactor() };
    return base;
  };
  ExprParser.prototype.parsePostfix = function () {
    var e = this.parsePrimary();
    while (true) {
      if (this.matchOp('(')) {
        var args = [], kwargs = [];
        if (!this.matchOp(')')) {
          while (true) {
            var t0 = this.peek();
            var t1 = this.toks[this.i + 1];
            if (t0 && t0.t === 'name' && t1 && t1.t === 'op' && t1.v === '=') {
              this.i += 2;
              kwargs.push({ name: t0.v, e: this.parseOr() });
            } else {
              args.push(this.parseOr());
            }
            if (!this.matchOp(',')) break;
            var pk = this.peek();
            if (pk && pk.t === 'op' && pk.v === ')') break;
          }
          if (!this.matchOp(')')) throw new PyError('SyntaxError', 'expected )');
        }
        e = { k: 'call', f: e, args: args, kwargs: kwargs };
      } else if (this.matchOp('[')) {
        var start = null, end = null, step = null, isSlice = false;
        var p0 = this.peek();
        if (p0 && p0.t === 'op' && p0.v === ':') isSlice = true;
        if (!isSlice) start = this.parseOr();
        if (this.matchOp(':')) {
          isSlice = true;
          var pe = this.peek();
          if (pe && !(pe.t === 'op' && (pe.v === ']' || pe.v === ':'))) end = this.parseOr();
          if (this.matchOp(':')) {
            var ps = this.peek();
            if (ps && !(ps.t === 'op' && ps.v === ']')) step = this.parseOr();
          }
        }
        if (!this.matchOp(']')) throw new PyError('SyntaxError', 'expected ]');
        e = isSlice ? { k: 'slice', e: e, start: start, end: end, step: step } : { k: 'idx', e: e, i: start };
      } else if (this.matchOp('.')) {
        var nm = this.next();
        if (!nm || nm.t !== 'name') throw new PyError('SyntaxError', 'expected name after .');
        e = { k: 'attr', e: e, name: nm.v };
      } else break;
    }
    return e;
  };
  ExprParser.prototype.parsePrimary = function () {
    var t = this.next();
    if (!t) throw new PyError('SyntaxError', 'unexpected end of line');
    if (t.t === 'num') return { k: 'num', v: t.v };
    if (t.t === 'str') return { k: 'str', v: t.v };
    if (t.t === 'fstr') return { k: 'fstr', v: t.v };
    if (t.t === 'name') {
      if (t.v === 'True') return { k: 'const', v: true };
      if (t.v === 'False') return { k: 'const', v: false };
      if (t.v === 'None') return { k: 'const', v: null };
      return { k: 'name', v: t.v };
    }
    if (t.t === 'op' && t.v === '(') {
      if (this.matchOp(')')) return { k: 'tuple', items: [] };
      var e = this.parseExpr();
      if (!this.matchOp(')')) throw new PyError('SyntaxError', 'expected )');
      return e;
    }
    if (t.t === 'op' && t.v === '[') {
      var items = [];
      if (!this.matchOp(']')) {
        items.push(this.parseOr());
        while (this.matchOp(',')) {
          var pj = this.peek();
          if (pj && pj.t === 'op' && pj.v === ']') break;
          items.push(this.parseOr());
        }
        if (!this.matchOp(']')) throw new PyError('SyntaxError', 'expected ]');
      }
      return { k: 'list', items: items };
    }
    if (t.t === 'op' && t.v === '{') {
      var pairs = [];
      if (!this.matchOp('}')) {
        while (true) {
          var key = this.parseOr();
          if (!this.matchOp(':')) throw new PyError('SyntaxError', 'expected : in dict');
          var val = this.parseOr();
          pairs.push([key, val]);
          if (!this.matchOp(',')) break;
          var pd = this.peek();
          if (pd && pd.t === 'op' && pd.v === '}') break;
        }
        if (!this.matchOp('}')) throw new PyError('SyntaxError', 'expected }');
      }
      return { k: 'dict', items: pairs };
    }
    throw new PyError('SyntaxError', 'unexpected token: ' + t.v);
  };

  function parseExprTokens(toks) {
    if (!toks || !toks.length) throw new PyError('SyntaxError', 'empty expression');
    var p = new ExprParser(toks);
    var e = p.parseExpr();
    if (p.i < toks.length) throw new PyError('SyntaxError', 'unexpected token: ' + toks[p.i].v);
    return e;
  }

  // ---------------- statements (line + indentation) ----------------
  function splitTop(toks, sep) {
    var parts = [[]], depth = 0;
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (t.t === 'op' && (t.v === '(' || t.v === '[' || t.v === '{')) depth++;
      else if (t.t === 'op' && (t.v === ')' || t.v === ']' || t.v === '}')) depth--;
      if (depth === 0 && t.t === 'op' && t.v === sep) { parts.push([]); continue; }
      parts[parts.length - 1].push(t);
    }
    return parts;
  }
  function splitColon(toks) {
    var depth = 0;
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (t.t === 'op' && (t.v === '(' || t.v === '[' || t.v === '{')) depth++;
      else if (t.t === 'op' && (t.v === ')' || t.v === ']' || t.v === '}')) depth--;
      else if (depth === 0 && t.t === 'op' && t.v === ':') return { head: toks.slice(0, i), inline: toks.slice(i + 1) };
    }
    throw new PyError('SyntaxError', "expected ':'");
  }
  function findTopLevelAssign(toks) {
    var depth = 0;
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (t.t === 'op' && (t.v === '(' || t.v === '[' || t.v === '{')) depth++;
      else if (t.t === 'op' && (t.v === ')' || t.v === ']' || t.v === '}')) depth--;
      else if (depth === 0 && t.t === 'op' && ['=', '+=', '-=', '*=', '/=', '//=', '%=', '**='].indexOf(t.v) >= 0) return i;
    }
    return -1;
  }
  function parseTarget(toks) {
    var e = parseExprTokens(toks);
    if (e.k === 'name' || e.k === 'idx' || e.k === 'tuple') return e;
    throw new PyError('SyntaxError', 'bad assignment target');
  }
  function parseSimpleStmt(toks) {
    if (!toks.length) return { type: 'pass' };
    var w = toks[0];
    if (w.t === 'name') {
      if (w.v === 'pass') return { type: 'pass' };
      if (w.v === 'break') return { type: 'break' };
      if (w.v === 'continue') return { type: 'continue' };
      if (w.v === 'return') return { type: 'return', e: toks.length > 1 ? parseExprTokens(toks.slice(1)) : null };
      if (w.v === 'import') {
        var names = [], cur = [];
        for (var i = 1; i < toks.length; i++) {
          if (toks[i].t === 'op' && toks[i].v === ',') { if (cur.length) names.push(cur[0].v); cur = []; }
          else cur.push(toks[i]);
        }
        if (cur.length) names.push(cur[0].v);
        return { type: 'import', names: names };
      }
      if (w.v === 'from') {
        if (toks[1] && toks[1].t === 'name' && toks[2] && toks[2].v === 'import') {
          var fnames = [];
          for (var j = 3; j < toks.length; j++) if (toks[j].t === 'name') fnames.push(toks[j].v);
          return { type: 'from', module: toks[1].v, names: fnames };
        }
        throw new PyError('SyntaxError', 'bad import');
      }
    }
    var ai = findTopLevelAssign(toks);
    if (ai >= 0) {
      var op = toks[ai].v;
      var lhs = toks.slice(0, ai), rhs = toks.slice(ai + 1);
      if (!lhs.length || !rhs.length) throw new PyError('SyntaxError', 'bad assignment');
      return { type: 'assign', target: parseTarget(lhs), op: op === '=' ? null : op.slice(0, -1), e: parseExprTokens(rhs) };
    }
    return { type: 'expr', e: parseExprTokens(toks) };
  }
  function parseSimpleStmts(toks) {
    var parts = splitTop(toks, ';'), out = [];
    for (var i = 0; i < parts.length; i++) if (parts[i].length) out.push(parseSimpleStmt(parts[i]));
    return out;
  }

  function parseProgram(src) {
    var rawLines = String(src).replace(/\r/g, '').split('\n');
    var lines = [];
    for (var i = 0; i < rawLines.length; i++) {
      var line = rawLines[i];
      if (!line.trim()) continue;
      if (/^\s*#/.test(line)) continue;
      var indent = 0;
      for (var ci = 0; ci < line.length; ci++) {
        if (line.charAt(ci) === ' ') indent++;
        else if (line.charAt(ci) === '\t') indent += 4;
        else break;
      }
      var toks;
      try { toks = tokenize(line.trim()); }
      catch (e) {
        if (e instanceof PyError) throw new PyError(e.pyType, e.message + ' (line ' + (i + 1) + ')');
        throw e;
      }
      if (!toks.length) continue;
      lines.push({ indent: indent, toks: toks, lineNo: i + 1 });
    }
    if (!lines.length) return [];
    var p = { lines: lines, pos: 0 };
    var body = parseBlock(p, lines[0].indent);
    if (p.pos < lines.length) throw new PyError('IndentationError', 'unexpected indent');
    return body;
  }
  function parseBlock(p, indent) {
    var stmts = [];
    while (p.pos < p.lines.length) {
      var ln = p.lines[p.pos];
      if (ln.indent < indent) break;
      if (ln.indent > indent) throw new PyError('IndentationError', 'unexpected indent');
      var st;
      try { st = parseStatement(p); }
      catch (e) {
        if (e instanceof PyError && !/\(line \d+\)$/.test(e.message)) {
          throw new PyError(e.pyType, e.message + ' (line ' + ln.lineNo + ')');
        }
        throw e;
      }
      if (st && st.length) stmts = stmts.concat(st);
    }
    return stmts;
  }
  function parseBlockForSuite(p, indent, inline) {
    if (inline && inline.length) { p.pos++; return parseSimpleStmts(inline); }
    p.pos++;
    if (p.pos >= p.lines.length || p.lines[p.pos].indent <= indent) {
      throw new PyError('IndentationError', 'expected an indented block');
    }
    return parseBlock(p, p.lines[p.pos].indent);
  }
  function parseStatement(p) {
    var ln = p.lines[p.pos];
    var indent = ln.indent, toks = ln.toks, w0 = toks[0];
    if (w0.t === 'name' && w0.v === 'if') return [parseIf(p, indent)];
    if (w0.t === 'name' && w0.v === 'for') {
      var fc = splitColon(toks), inIdx = -1;
      for (var i = 1; i < fc.head.length; i++) {
        if (fc.head[i].t === 'name' && fc.head[i].v === 'in') { inIdx = i; break; }
      }
      if (inIdx < 1) throw new PyError('SyntaxError', 'bad for loop');
      var tgtToks = fc.head.slice(1, inIdx), target;
      if (tgtToks.length === 1 && tgtToks[0].t === 'name') target = { k: 'name', v: tgtToks[0].v };
      else if (tgtToks.length === 3 && tgtToks[1].t === 'op' && tgtToks[1].v === ',') {
        target = { k: 'tuple', items: [{ k: 'name', v: tgtToks[0].v }, { k: 'name', v: tgtToks[2].v }] };
      } else throw new PyError('SyntaxError', 'bad for target');
      var iterExpr = parseExprTokens(fc.head.slice(inIdx + 1));
      var fbody = parseBlockForSuite(p, indent, fc.inline);
      return [{ type: 'for', target: target, iter: iterExpr, body: fbody }];
    }
    if (w0.t === 'name' && w0.v === 'while') {
      var wc = splitColon(toks);
      var cond = parseExprTokens(wc.head.slice(1));
      var wbody = parseBlockForSuite(p, indent, wc.inline);
      return [{ type: 'while', cond: cond, body: wbody }];
    }
    if (w0.t === 'name' && w0.v === 'def') {
      var dc = splitColon(toks), h = dc.head;
      if (!h[1] || h[1].t !== 'name') throw new PyError('SyntaxError', 'bad function name');
      var fname = h[1].v, params = [], open = -1;
      for (var k = 2; k < h.length; k++) {
        if (h[k].t === 'op' && h[k].v === '(') { open = k; break; }
      }
      if (open >= 0) {
        for (var k2 = open + 1; k2 < h.length; k2++) {
          if (h[k2].t === 'op' && h[k2].v === ')') break;
          if (h[k2].t === 'name') params.push(h[k2].v);
        }
      }
      var dbody = parseBlockForSuite(p, indent, dc.inline);
      return [{ type: 'def', name: fname, params: params, body: dbody }];
    }
    if (w0.t === 'name' && (w0.v === 'elif' || w0.v === 'else')) {
      throw new PyError('SyntaxError', "unexpected '" + w0.v + "'");
    }
    p.pos++;
    return parseSimpleStmts(toks);
  }
  function parseIf(p, indent) {
    var clauses = [], elseBody = null;
    var ln = p.lines[p.pos];
    var c0 = splitColon(ln.toks);
    clauses.push({ cond: parseExprTokens(c0.head.slice(1)), body: parseBlockForSuite(p, indent, c0.inline) });
    while (p.pos < p.lines.length) {
      var nx = p.lines[p.pos];
      if (nx.indent !== indent) break;
      var w0 = nx.toks[0];
      if (w0 && w0.t === 'name' && w0.v === 'elif') {
        var c1 = splitColon(nx.toks);
        clauses.push({ cond: parseExprTokens(c1.head.slice(1)), body: parseBlockForSuite(p, indent, c1.inline) });
      } else if (w0 && w0.t === 'name' && w0.v === 'else') {
        var c2 = splitColon(nx.toks);
        elseBody = parseBlockForSuite(p, indent, c2.inline);
        break;
      } else break;
    }
    return { type: 'if', clauses: clauses, elseBody: elseBody };
  }

  // ---------------- runtime values ----------------
  function PyTuple(items) { this.items = items; }
  function PyRange(start, stop, step) {
    if (stop === undefined) { stop = start; start = 0; }
    if (step === undefined || step === 0) step = 1;
    this.start = start; this.stop = stop; this.step = step;
  }
  PyRange.prototype.len = function () {
    if (this.step > 0) return this.start >= this.stop ? 0 : Math.ceil((this.stop - this.start) / this.step);
    return this.start <= this.stop ? 0 : Math.ceil((this.start - this.stop) / (-this.step));
  };
  PyRange.prototype.get = function (i) { return this.start + i * this.step; };

  function truthy(v) {
    if (v === null || v === undefined) return false;
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
    if (typeof v === 'string') return v.length > 0;
    if (Array.isArray(v)) return v.length > 0;
    if (v instanceof Map) return v.size > 0;
    if (v instanceof PyTuple) return v.items.length > 0;
    if (v instanceof PyRange) return v.len() > 0;
    return true;
  }
  function repr(v) {
    if (v === null || v === undefined) return 'None';
    if (v === true) return 'True';
    if (v === false) return 'False';
    if (typeof v === 'number') return String(v);
    if (typeof v === 'string') return "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'";
    if (Array.isArray(v)) return '[' + v.map(repr).join(', ') + ']';
    if (v instanceof PyTuple) return '(' + v.items.map(repr).join(', ') + (v.items.length === 1 ? ',' : '') + ')';
    if (v instanceof Map) {
      var parts = [];
      v.forEach(function (val, key) { parts.push(repr(key) + ': ' + repr(val)); });
      return '{' + parts.join(', ') + '}';
    }
    if (v instanceof PyRange) return 'range(' + v.start + ', ' + v.stop + (v.step !== 1 ? ', ' + v.step : '') + ')';
    if (v && v.__fn) return '<function ' + v.name + '>';
    if (v && v.__builtin) return '<built-in ' + (v.name || 'function') + '>';
    if (v && v.__module) return '<module ' + v.name + '>';
    return String(v);
  }
  function str(v) { return typeof v === 'string' ? v : repr(v); }
  function needNum(v) {
    if (typeof v !== 'number') throw new PyError('TypeError', 'expected a number, got ' + repr(v));
    return v;
  }
  function needInt(v) {
    if (typeof v !== 'number' || !isFinite(v)) throw new PyError('TypeError', 'expected a number, got ' + repr(v));
    return Math.trunc(v);
  }
  function iterArray(v) {
    if (typeof v === 'string') return v.split('');
    if (Array.isArray(v)) return v.slice();
    if (v instanceof PyTuple) return v.items.slice();
    if (v instanceof PyRange) {
      var a = [], n = v.len();
      for (var i = 0; i < n; i++) a.push(v.get(i));
      return a;
    }
    if (v instanceof Map) return Array.from(v.keys());
    throw new PyError('TypeError', repr(v) + ' is not iterable');
  }
  function lenOf(v) {
    if (typeof v === 'string') return v.length;
    if (Array.isArray(v)) return v.length;
    if (v instanceof PyTuple) return v.items.length;
    if (v instanceof Map) return v.size;
    if (v instanceof PyRange) return v.len();
    throw new PyError('TypeError', 'object of this kind has no length');
  }
  function eq(a, b) {
    if (a === b) return true;
    if (a instanceof PyTuple && b instanceof PyTuple) {
      if (a.items.length !== b.items.length) return false;
      for (var i = 0; i < a.items.length; i++) if (!eq(a.items[i], b.items[i])) return false;
      return true;
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      for (var j = 0; j < a.length; j++) if (!eq(a[j], b[j])) return false;
      return true;
    }
    if (a instanceof Map && b instanceof Map) {
      if (a.size !== b.size) return false;
      var same = true;
      a.forEach(function (v, k) { if (!b.has(k) || !eq(v, b.get(k))) same = false; });
      return same;
    }
    return false;
  }
  function contains(container, item) {
    if (typeof container === 'string') return container.indexOf(str(item)) >= 0;
    if (Array.isArray(container)) return container.some(function (x) { return eq(x, item); });
    if (container instanceof PyTuple) return container.items.some(function (x) { return eq(x, item); });
    if (container instanceof Map) return container.has(item);
    if (container instanceof PyRange) {
      if (typeof item !== 'number') return false;
      var n = container.len();
      for (var i = 0; i < n; i++) if (container.get(i) === item) return true;
      return false;
    }
    throw new PyError('TypeError', 'argument is not iterable');
  }
  function normalizeIndex(i, len) {
    i = needInt(i);
    if (i < 0) i += len;
    if (i < 0 || i >= len) throw new PyError('IndexError', 'index out of range');
    return i;
  }
  function getItem(container, idx) {
    if (typeof container === 'string') return container.charAt(normalizeIndex(idx, container.length));
    if (Array.isArray(container)) return container[normalizeIndex(idx, container.length)];
    if (container instanceof PyTuple) return container.items[normalizeIndex(idx, container.items.length)];
    if (container instanceof PyRange) return container.get(normalizeIndex(idx, container.len()));
    if (container instanceof Map) {
      if (!container.has(idx)) throw new PyError('KeyError', repr(idx));
      return container.get(idx);
    }
    throw new PyError('TypeError', repr(container) + ' is not indexable');
  }
  function setItem(container, idx, val) {
    if (Array.isArray(container)) { container[normalizeIndex(idx, container.length)] = val; return; }
    if (container instanceof Map) { container.set(idx, val); return; }
    throw new PyError('TypeError', 'this object does not allow item assignment');
  }
  function getSlice(container, start, end, step) {
    var seq;
    if (typeof container === 'string') seq = container.split('');
    else if (Array.isArray(container)) seq = container.slice();
    else if (container instanceof PyTuple) seq = container.items.slice();
    else throw new PyError('TypeError', 'this object cannot be sliced');
    var len = seq.length;
    var st = (step === null || step === undefined) ? 1 : needInt(step);
    if (st === 0) throw new PyError('ValueError', 'slice step cannot be zero');
    var s, e;
    if (st > 0) {
      s = (start === null || start === undefined) ? 0 : needInt(start);
      e = (end === null || end === undefined) ? len : needInt(end);
      if (s < 0) s += len;
      if (e < 0) e += len;
      if (s < 0) s = 0;
      if (e > len) e = len;
    } else {
      s = (start === null || start === undefined) ? len - 1 : needInt(start);
      e = (end === null || end === undefined) ? -1 : needInt(end);
      if (s < 0) s += len;
      if (e < 0 && end !== null && end !== undefined) e += len;
    }
    var out = [];
    if (st > 0) for (var i = s; i < e; i += st) out.push(seq[i]);
    else for (var j = s; j > e; j += st) out.push(seq[j]);
    if (typeof container === 'string') return out.join('');
    if (container instanceof PyTuple) return new PyTuple(out);
    return out;
  }

  // ---------------- environment ----------------
  function Environment(parent) { this.vars = Object.create(null); this.parent = parent || null; }
  Environment.prototype.get = function (name) {
    var e = this;
    while (e) {
      if (name in e.vars) return e.vars[name];
      e = e.parent;
    }
    throw new PyError('NameError', "name '" + name + "' is not defined");
  };
  Environment.prototype.set = function (name, v) {
    if (name in this.vars) { this.vars[name] = v; return; }
    var e = this.parent;
    while (e) {
      if (name in e.vars) { e.vars[name] = v; return; }
      e = e.parent;
    }
    this.vars[name] = v;
  };

  // ---------------- interpreter ----------------
  function Interpreter() {
    this.globalEnv = new Environment(null);
    this.loopLimit = 200000;
    this._modules = {};
    this.installBuiltins();
  }
  Interpreter.prototype.installBuiltins = function () {
    var g = this.globalEnv.vars;
    var B = function (name, fn) { return { __builtin: true, name: name, fn: fn }; };
    g['print'] = B('print', function (args, kwargs, ctx) {
      var sep = kwargs.sep !== undefined ? str(kwargs.sep) : ' ';
      var end = kwargs.end !== undefined ? str(kwargs.end) : '\n';
      ctx.stdout.push(args.map(str).join(sep) + end);
      return null;
    });
    g['len'] = B('len', function (args) { return lenOf(args[0]); });
    g['range'] = B('range', function (args) {
      if (args.length === 1) return new PyRange(0, needInt(args[0]), 1);
      if (args.length === 2) return new PyRange(needInt(args[0]), needInt(args[1]), 1);
      if (args.length === 3) return new PyRange(needInt(args[0]), needInt(args[1]), needInt(args[2]));
      throw new PyError('TypeError', 'range() takes 1 to 3 arguments');
    });
    g['int'] = B('int', function (args) {
      if (!args.length) return 0;
      var v = args[0];
      if (typeof v === 'number') return Math.trunc(v);
      if (typeof v === 'string') {
        var n = parseInt(v.trim(), 10);
        if (isNaN(n)) throw new PyError('ValueError', "invalid literal for int(): '" + v + "'");
        return n;
      }
      if (typeof v === 'boolean') return v ? 1 : 0;
      throw new PyError('TypeError', 'int() cannot convert this');
    });
    g['float'] = B('float', function (args) {
      if (!args.length) return 0;
      var v = args[0];
      if (typeof v === 'number') return v;
      if (typeof v === 'string') {
        var n = parseFloat(v.trim());
        if (isNaN(n)) throw new PyError('ValueError', "invalid literal for float(): '" + v + "'");
        return n;
      }
      if (typeof v === 'boolean') return v ? 1 : 0;
      throw new PyError('TypeError', 'float() cannot convert this');
    });
    g['str'] = B('str', function (args) { return args.length ? str(args[0]) : ''; });
    g['repr'] = B('repr', function (args) { return args.length ? repr(args[0]) : ''; });
    g['bool'] = B('bool', function (args) { return args.length ? truthy(args[0]) : false; });
    g['abs'] = B('abs', function (args) { return Math.abs(needNum(args[0])); });
    g['round'] = B('round', function (args) {
      var n = needNum(args[0]);
      var d = args.length > 1 ? needInt(args[1]) : 0;
      var f = Math.pow(10, d);
      return Math.round(n * f) / f;
    });
    g['min'] = B('min', function (args) {
      var arr = args.length === 1 ? iterArray(args[0]) : args;
      if (!arr.length) throw new PyError('ValueError', 'min() arg is an empty sequence');
      var m = arr[0];
      for (var i = 1; i < arr.length; i++) if (arr[i] < m) m = arr[i];
      return m;
    });
    g['max'] = B('max', function (args) {
      var arr = args.length === 1 ? iterArray(args[0]) : args;
      if (!arr.length) throw new PyError('ValueError', 'max() arg is an empty sequence');
      var m = arr[0];
      for (var i = 1; i < arr.length; i++) if (arr[i] > m) m = arr[i];
      return m;
    });
    g['sum'] = B('sum', function (args) {
      var arr = iterArray(args[0]);
      var total = args.length > 1 ? needNum(args[1]) : 0;
      for (var i = 0; i < arr.length; i++) total += needNum(arr[i]);
      return total;
    });
    g['sorted'] = B('sorted', function (args, kwargs) {
      var arr = iterArray(args[0]);
      arr.sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
      if (kwargs.reverse && truthy(kwargs.reverse)) arr.reverse();
      return arr;
    });
    g['reversed'] = B('reversed', function (args) { var arr = iterArray(args[0]); arr.reverse(); return arr; });
    g['list'] = B('list', function (args) { return args.length ? iterArray(args[0]) : []; });
    g['tuple'] = B('tuple', function (args) { return new PyTuple(args.length ? iterArray(args[0]) : []); });
    g['dict'] = B('dict', function (args) {
      var m = new Map();
      if (args.length && args[0] instanceof Map) args[0].forEach(function (v, k) { m.set(k, v); });
      return m;
    });
    g['enumerate'] = B('enumerate', function (args) {
      var arr = iterArray(args[0]);
      var start = args.length > 1 ? needInt(args[1]) : 0;
      return arr.map(function (v, i) { return new PyTuple([start + i, v]); });
    });
    g['zip'] = B('zip', function (args) {
      var lists = args.map(iterArray);
      var n = lists.length ? Math.min.apply(null, lists.map(function (l) { return l.length; })) : 0;
      var out = [];
      for (var i = 0; i < n; i++) out.push(new PyTuple(lists.map(function (l) { return l[i]; })));
      return out;
    });
    g['type'] = B('type', function (args) {
      var v = args[0];
      if (v === null) return "<class 'NoneType'>";
      if (typeof v === 'boolean') return "<class 'bool'>";
      if (typeof v === 'number') return Number.isInteger(v) ? "<class 'int'>" : "<class 'float'>";
      if (typeof v === 'string') return "<class 'str'>";
      if (Array.isArray(v)) return "<class 'list'>";
      if (v instanceof PyTuple) return "<class 'tuple'>";
      if (v instanceof Map) return "<class 'dict'>";
      if (v instanceof PyRange) return "<class 'range'>";
      if (v && v.__fn) return "<class 'function'>";
      return "<class 'object'>";
    });
    g['chr'] = B('chr', function (args) { return String.fromCodePoint(needInt(args[0])); });
    g['ord'] = B('ord', function (args) {
      var s = str(args[0]);
      if (!s.length) throw new PyError('TypeError', 'ord() expected a character');
      return s.codePointAt(0);
    });
    g['pow'] = B('pow', function (args) { return Math.pow(needNum(args[0]), needNum(args[1])); });
    g['divmod'] = B('divmod', function (args) {
      var a = needNum(args[0]), b = needNum(args[1]);
      if (b === 0) throw new PyError('ZeroDivisionError', 'division by zero');
      var q = Math.floor(a / b);
      return new PyTuple([q, a - q * b]);
    });
    g['input'] = B('input', function () {
      throw new PyError('EOFError', 'input() is not available here — put the value in the code');
    });
  };

  function moduleObj(name, attrs) { return { __module: true, name: name, attrs: attrs }; }
  function bfn(fn, name) { return { __builtin: true, name: name || 'fn', fn: fn }; }

  Interpreter.prototype.getModule = function (name) {
    if (this._modules[name]) return this._modules[name];
    if (name === 'math') {
      this._modules.math = moduleObj('math', {
        pi: Math.PI, e: Math.E,
        sqrt: bfn(function (a) { return Math.sqrt(needNum(a[0])); }, 'sqrt'),
        floor: bfn(function (a) { return Math.floor(needNum(a[0])); }, 'floor'),
        ceil: bfn(function (a) { return Math.ceil(needNum(a[0])); }, 'ceil'),
        fabs: bfn(function (a) { return Math.abs(needNum(a[0])); }, 'fabs'),
        sin: bfn(function (a) { return Math.sin(needNum(a[0])); }, 'sin'),
        cos: bfn(function (a) { return Math.cos(needNum(a[0])); }, 'cos'),
        tan: bfn(function (a) { return Math.tan(needNum(a[0])); }, 'tan'),
        log: bfn(function (a) { return Math.log(needNum(a[0])); }, 'log'),
        log10: bfn(function (a) { return Math.log10(needNum(a[0])); }, 'log10'),
        pow: bfn(function (a) { return Math.pow(needNum(a[0]), needNum(a[1])); }, 'pow'),
        factorial: bfn(function (a) {
          var n = needInt(a[0]), r = 1;
          for (var i = 2; i <= n; i++) r *= i;
          return r;
        }, 'factorial')
      });
      return this._modules.math;
    }
    if (name === 'random') {
      this._modules.random = moduleObj('random', {
        random: bfn(function () { return Math.random(); }, 'random'),
        randint: bfn(function (a) {
          var lo = needInt(a[0]), hi = needInt(a[1]);
          return lo + Math.floor(Math.random() * (hi - lo + 1));
        }, 'randint'),
        randrange: bfn(function (a) {
          if (a.length === 1) return Math.floor(Math.random() * needInt(a[0]));
          if (a.length === 2) {
            var lo = needInt(a[0]), hi = needInt(a[1]);
            return lo + Math.floor(Math.random() * (hi - lo));
          }
          throw new PyError('TypeError', 'randrange() takes 1 or 2 arguments');
        }, 'randrange'),
        choice: bfn(function (a) {
          var arr = iterArray(a[0]);
          if (!arr.length) throw new PyError('IndexError', 'list is empty');
          return arr[Math.floor(Math.random() * arr.length)];
        }, 'choice'),
        shuffle: bfn(function (a) {
          var arr = a[0];
          if (!Array.isArray(arr)) throw new PyError('TypeError', 'shuffle needs a list');
          for (var i = arr.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
          }
          return null;
        }, 'shuffle')
      });
      return this._modules.random;
    }
    if (name === 'time') {
      this._modules.time = moduleObj('time', { time: bfn(function () { return Date.now() / 1000; }, 'time') });
      return this._modules.time;
    }
    throw new PyError('ModuleNotFoundError', "No module named '" + name + "'");
  };

  function bound(fn) { return { __builtin: true, name: 'method', fn: fn }; }
  function trimChars(s, chars, left, right) {
    var set = str(chars), a = 0, b = s.length;
    if (left) while (a < b && set.indexOf(s.charAt(a)) >= 0) a++;
    if (right) while (b > a && set.indexOf(s.charAt(b - 1)) >= 0) b--;
    return s.slice(a, b);
  }

  Interpreter.prototype.getAttr = function (obj, name) {
    if (obj && obj.__module) {
      if (name in obj.attrs) return obj.attrs[name];
      throw new PyError('AttributeError', "module has no attribute '" + name + "'");
    }
    if (typeof obj === 'string') {
      var s = obj;
      var strMethods = {
        upper: function () { return s.toUpperCase(); },
        lower: function () { return s.toLowerCase(); },
        capitalize: function () { return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); },
        title: function () { return s.replace(/\w\S*/g, function (t) { return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase(); }); },
        strip: function (a) { return a.length ? trimChars(s, a[0], true, true) : s.trim(); },
        lstrip: function (a) { return a.length ? trimChars(s, a[0], true, false) : s.replace(/^\s+/, ''); },
        rstrip: function (a) { return a.length ? trimChars(s, a[0], false, true) : s.replace(/\s+$/, ''); },
        split: function (a) {
          if (!a.length) return s.split(/\s+/).filter(function (x) { return x.length; });
          return s.split(str(a[0]));
        },
        join: function (a) { return iterArray(a[0]).map(str).join(s); },
        replace: function (a) { return s.split(str(a[0])).join(str(a[1])); },
        startswith: function (a) { return s.indexOf(str(a[0])) === 0; },
        endswith: function (a) {
          var t = str(a[0]);
          return s.length >= t.length && s.slice(s.length - t.length) === t;
        },
        find: function (a) { return s.indexOf(str(a[0])); },
        count: function (a) {
          var t = str(a[0]);
          if (!t.length) return s.length + 1;
          return s.split(t).length - 1;
        },
        isdigit: function () { return /^[0-9]+$/.test(s); },
        format: function (a) {
          var k = 0;
          return s.replace(/\{\}/g, function () { return k < a.length ? str(a[k++]) : '{}'; });
        }
      };
      if (strMethods[name]) return bound(strMethods[name]);
    }
    if (Array.isArray(obj)) {
      var arr = obj;
      var listMethods = {
        append: function (a) { arr.push(a[0]); return null; },
        extend: function (a) { iterArray(a[0]).forEach(function (x) { arr.push(x); }); return null; },
        insert: function (a) { arr.splice(needInt(a[0]), 0, a[1]); return null; },
        pop: function (a) {
          if (!arr.length) throw new PyError('IndexError', 'pop from empty list');
          if (!a.length) return arr.pop();
          var idx = needInt(a[0]);
          if (idx < 0) idx += arr.length;
          if (idx < 0 || idx >= arr.length) throw new PyError('IndexError', 'pop index out of range');
          return arr.splice(idx, 1)[0];
        },
        remove: function (a) {
          for (var i = 0; i < arr.length; i++) if (eq(arr[i], a[0])) { arr.splice(i, 1); return null; }
          throw new PyError('ValueError', 'item not in list');
        },
        sort: function (a, kw) {
          arr.sort(function (x, y) { return x < y ? -1 : x > y ? 1 : 0; });
          if (kw && kw.reverse && truthy(kw.reverse)) arr.reverse();
          return null;
        },
        reverse: function () { arr.reverse(); return null; },
        clear: function () { arr.length = 0; return null; },
        index: function (a) {
          for (var i = 0; i < arr.length; i++) if (eq(arr[i], a[0])) return i;
          throw new PyError('ValueError', 'item not in list');
        },
        count: function (a) {
          var c = 0;
          for (var i = 0; i < arr.length; i++) if (eq(arr[i], a[0])) c++;
          return c;
        }
      };
      if (listMethods[name]) return bound(listMethods[name]);
    }
    if (obj instanceof Map) {
      var mp = obj;
      var dictMethods = {
        get: function (a) { return mp.has(a[0]) ? mp.get(a[0]) : (a.length > 1 ? a[1] : null); },
        keys: function () { return Array.from(mp.keys()); },
        values: function () { return Array.from(mp.values()); },
        items: function () {
          var out = [];
          mp.forEach(function (v, k) { out.push(new PyTuple([k, v])); });
          return out;
        },
        pop: function (a) {
          if (!mp.has(a[0])) {
            if (a.length > 1) return a[1];
            throw new PyError('KeyError', repr(a[0]));
          }
          var v = mp.get(a[0]);
          mp.delete(a[0]);
          return v;
        },
        update: function (a) {
          if (a[0] instanceof Map) a[0].forEach(function (v, k) { mp.set(k, v); });
          return null;
        },
        clear: function () { mp.clear(); return null; }
      };
      if (dictMethods[name]) return bound(dictMethods[name]);
    }
    if (obj instanceof PyRange) {
      if (name === 'start') return obj.start;
      if (name === 'stop') return obj.stop;
      if (name === 'step') return obj.step;
    }
    throw new PyError('AttributeError', repr(obj) + " has no attribute '" + name + "'");
  };

  Interpreter.prototype.applyBin = function (op, l, r) {
    switch (op) {
      case '+':
        if (typeof l === 'number' && typeof r === 'number') return l + r;
        if (typeof l === 'string' && typeof r === 'string') return l + r;
        if (Array.isArray(l) && Array.isArray(r)) return l.concat(r);
        if (l instanceof PyTuple && r instanceof PyTuple) return new PyTuple(l.items.concat(r.items));
        throw new PyError('TypeError', 'cannot add ' + repr(l) + ' and ' + repr(r));
      case '-': return needNum(l) - needNum(r);
      case '*':
        if (typeof l === 'string' && typeof r === 'number') return l.repeat(Math.max(0, Math.trunc(r)));
        if (typeof r === 'string' && typeof l === 'number') return r.repeat(Math.max(0, Math.trunc(l)));
        if (Array.isArray(l) && typeof r === 'number') {
          var out = [];
          for (var i = 0; i < Math.trunc(r); i++) out = out.concat(l);
          return out;
        }
        return needNum(l) * needNum(r);
      case '/':
        if (needNum(r) === 0) throw new PyError('ZeroDivisionError', 'division by zero');
        return needNum(l) / needNum(r);
      case '//':
        if (needNum(r) === 0) throw new PyError('ZeroDivisionError', 'division by zero');
        return Math.floor(needNum(l) / needNum(r));
      case '%':
        if (needNum(r) === 0) throw new PyError('ZeroDivisionError', 'modulo by zero');
        return ((needNum(l) % needNum(r)) + needNum(r)) % needNum(r);
      case '**': return Math.pow(needNum(l), needNum(r));
      case '==': return eq(l, r);
      case '!=': return !eq(l, r);
      case '<': return l < r;
      case '>': return l > r;
      case '<=': return l <= r;
      case '>=': return l >= r;
      case 'in': return contains(r, l);
      case 'not in': return !contains(r, l);
      case 'is': return l === r || (l === null && r === null);
      case 'is not': return !(l === r || (l === null && r === null));
    }
    throw new PyError('SyntaxError', 'unknown operator ' + op);
  };

  Interpreter.prototype.evalFString = function (raw, env, ctx) {
    var out = '', i = 0;
    while (i < raw.length) {
      var ch = raw.charAt(i);
      if (ch === '{') {
        if (raw.charAt(i + 1) === '{') { out += '{'; i += 2; continue; }
        var depth = 0, j = i + 1, inq = null;
        for (; j < raw.length; j++) {
          var c = raw.charAt(j);
          if (inq) { if (c === inq) inq = null; continue; }
          if (c === '"' || c === "'") { inq = c; continue; }
          if (c === '{') depth++;
          else if (c === '}') { if (depth === 0) break; depth--; }
        }
        var inner = raw.slice(i + 1, j);
        var exprPart = inner, spec = null, dep = 0, inq2 = null;
        for (var k = 0; k < inner.length; k++) {
          var cc = inner.charAt(k);
          if (inq2) { if (cc === inq2) inq2 = null; continue; }
          if (cc === '"' || cc === "'") { inq2 = cc; continue; }
          if (cc === '(' || cc === '[' || cc === '{') dep++;
          else if (cc === ')' || cc === ']' || cc === '}') dep--;
          else if (dep === 0 && cc === ':') { exprPart = inner.slice(0, k); spec = inner.slice(k + 1); break; }
        }
        var val = this.eval(parseExprTokens(tokenize(exprPart)), env, ctx);
        if (spec) {
          var m = /^\.(\d+)f$/.exec(spec);
          if (m && typeof val === 'number') out += val.toFixed(parseInt(m[1], 10));
          else if (/^d$/.test(spec) && typeof val === 'number') out += Math.trunc(val);
          else out += str(val);
        } else out += str(val);
        i = j + 1;
      } else if (ch === '}' && raw.charAt(i + 1) === '}') { out += '}'; i += 2; }
      else { out += ch; i++; }
    }
    return out;
  };

  Interpreter.prototype.eval = function (n, env, ctx) {
    var self = this;
    switch (n.k) {
      case 'num': return n.v;
      case 'str': return n.v;
      case 'const': return n.v;
      case 'name': return env.get(n.v);
      case 'fstr': return this.evalFString(n.v, env, ctx);
      case 'list': return n.items.map(function (it) { return self.eval(it, env, ctx); });
      case 'tuple': return new PyTuple(n.items.map(function (it) { return self.eval(it, env, ctx); }));
      case 'dict': {
        var mp = new Map();
        for (var i = 0; i < n.items.length; i++) {
          mp.set(this.eval(n.items[i][0], env, ctx), this.eval(n.items[i][1], env, ctx));
        }
        return mp;
      }
      case 'un': {
        var v = this.eval(n.e, env, ctx);
        if (n.op === '-') return -needNum(v);
        if (n.op === '+') return needNum(v);
        if (n.op === 'not') return !truthy(v);
        throw new PyError('SyntaxError', 'unknown unary operator');
      }
      case 'bin': {
        if (n.op === 'and') {
          var l1 = this.eval(n.l, env, ctx);
          return truthy(l1) ? this.eval(n.r, env, ctx) : l1;
        }
        if (n.op === 'or') {
          var l2 = this.eval(n.l, env, ctx);
          return truthy(l2) ? l2 : this.eval(n.r, env, ctx);
        }
        return this.applyBin(n.op, this.eval(n.l, env, ctx), this.eval(n.r, env, ctx));
      }
      case 'call': {
        var fnVal = this.eval(n.f, env, ctx);
        var args = n.args.map(function (a) { return self.eval(a, env, ctx); });
        var kwargs = {};
        for (var kw = 0; kw < n.kwargs.length; kw++) kwargs[n.kwargs[kw].name] = this.eval(n.kwargs[kw].e, env, ctx);
        if (!fnVal || !(fnVal.__builtin || fnVal.__fn)) throw new PyError('TypeError', repr(fnVal) + ' is not callable');
        return this.callValue(fnVal, args, kwargs, ctx);
      }
      case 'idx': return getItem(this.eval(n.e, env, ctx), this.eval(n.i, env, ctx));
      case 'slice': {
        var cont = this.eval(n.e, env, ctx);
        var st = n.start ? this.eval(n.start, env, ctx) : null;
        var en = n.end ? this.eval(n.end, env, ctx) : null;
        var sp = n.step ? this.eval(n.step, env, ctx) : null;
        return getSlice(cont, st, en, sp);
      }
      case 'attr': return this.getAttr(this.eval(n.e, env, ctx), n.name);
    }
    throw new PyError('SyntaxError', 'cannot evaluate expression');
  };

  Interpreter.prototype.callValue = function (fnVal, args, kwargs, ctx) {
    if (fnVal.__builtin) return fnVal.fn(args, kwargs || {}, ctx);
    if (fnVal.__fn) {
      var local = new Environment(fnVal.env);
      for (var i = 0; i < fnVal.params.length; i++) {
        var pname = fnVal.params[i];
        if (i < args.length) local.vars[pname] = args[i];
        else if (kwargs && pname in kwargs) local.vars[pname] = kwargs[pname];
        else local.vars[pname] = null;
      }
      try { this.execBlock(fnVal.body, local, ctx, false); }
      catch (e) { if (e instanceof ReturnSignal) return e.value; throw e; }
      return null;
    }
    throw new PyError('TypeError', repr(fnVal) + ' is not callable');
  };

  Interpreter.prototype.getTarget = function (t, env, ctx) {
    if (t.k === 'name') return env.get(t.v);
    if (t.k === 'idx') return getItem(this.eval(t.e, env, ctx), this.eval(t.i, env, ctx));
    throw new PyError('SyntaxError', 'bad assignment target');
  };
  Interpreter.prototype.setTarget = function (t, val, env, ctx) {
    if (t.k === 'name') { env.set(t.v, val); return; }
    if (t.k === 'idx') { setItem(this.eval(t.e, env, ctx), this.eval(t.i, env, ctx), val); return; }
    if (t.k === 'tuple') {
      var arr = iterArray(val);
      if (t.items.length !== arr.length) throw new PyError('ValueError', 'not enough values to unpack');
      for (var i = 0; i < t.items.length; i++) this.setTarget(t.items[i], arr[i], env, ctx);
      return;
    }
    throw new PyError('SyntaxError', 'bad assignment target');
  };
  Interpreter.prototype.execBlock = function (stmts, env, ctx, echoExpr) {
    for (var i = 0; i < stmts.length; i++) this.execStmt(stmts[i], env, ctx, echoExpr);
  };
  Interpreter.prototype.execStmt = function (st, env, ctx, echoExpr) {
    switch (st.type) {
      case 'expr': {
        var v = this.eval(st.e, env, ctx);
        if (echoExpr && v !== null && v !== undefined) ctx.stdout.push(repr(v) + '\n');
        return;
      }
      case 'assign': {
        var val = this.eval(st.e, env, ctx);
        if (st.op) val = this.applyBin(st.op, this.getTarget(st.target, env, ctx), val);
        this.setTarget(st.target, val, env, ctx);
        return;
      }
      case 'pass': return;
      case 'break': throw new BreakSignal();
      case 'continue': throw new ContinueSignal();
      case 'return': throw new ReturnSignal(st.e === null ? null : this.eval(st.e, env, ctx));
      case 'def':
        env.set(st.name, { __fn: true, name: st.name, params: st.params, body: st.body, env: env });
        return;
      case 'import':
        for (var i = 0; i < st.names.length; i++) env.set(st.names[i], this.getModule(st.names[i]));
        return;
      case 'from': {
        var mod = this.getModule(st.module);
        for (var j = 0; j < st.names.length; j++) {
          if (!(st.names[j] in mod.attrs)) throw new PyError('ImportError', "cannot import name '" + st.names[j] + "'");
          env.set(st.names[j], mod.attrs[st.names[j]]);
        }
        return;
      }
      case 'if': {
        for (var c = 0; c < st.clauses.length; c++) {
          if (truthy(this.eval(st.clauses[c].cond, env, ctx))) {
            this.execBlock(st.clauses[c].body, env, ctx, false);
            return;
          }
        }
        if (st.elseBody) this.execBlock(st.elseBody, env, ctx, false);
        return;
      }
      case 'while': {
        var count = 0;
        while (truthy(this.eval(st.cond, env, ctx))) {
          if (++count > this.loopLimit) throw new PyError('RuntimeError', 'loop ran too many times (is it endless?)');
          try { this.execBlock(st.body, env, ctx, false); }
          catch (e) {
            if (e instanceof BreakSignal) break;
            if (e instanceof ContinueSignal) continue;
            throw e;
          }
        }
        return;
      }
      case 'for': {
        var items = iterArray(this.eval(st.iter, env, ctx));
        for (var k = 0; k < items.length; k++) {
          if (k > this.loopLimit) throw new PyError('RuntimeError', 'loop ran too many times');
          this.setTarget(st.target, items[k], env, ctx);
          try { this.execBlock(st.body, env, ctx, false); }
          catch (e2) {
            if (e2 instanceof BreakSignal) break;
            if (e2 instanceof ContinueSignal) continue;
            throw e2;
          }
        }
        return;
      }
    }
    throw new PyError('SyntaxError', 'unknown statement');
  };
  Interpreter.prototype.run = function (code) {
    var out = [];
    var ctx = { stdout: out, interp: this };
    try {
      var prog = parseProgram(code);
      this.execBlock(prog, this.globalEnv, ctx, true);
      return { ok: true, out: out.join(''), err: '' };
    } catch (e) {
      if (e instanceof ReturnSignal) return { ok: false, out: out.join(''), err: "SyntaxError: 'return' outside function" };
      if (e instanceof BreakSignal) return { ok: false, out: out.join(''), err: "SyntaxError: 'break' outside loop" };
      if (e instanceof ContinueSignal) return { ok: false, out: out.join(''), err: "SyntaxError: 'continue' outside loop" };
      if (e instanceof PyError) return { ok: false, out: out.join(''), err: e.pyType + ': ' + e.message };
      return { ok: false, out: out.join(''), err: 'Error: ' + (e && e.message ? e.message : String(e)) };
    }
  };

  // ---------------- Marathi / Hindi / English -> Python code ----------------
  var DIGITS = { '०': '0', '१': '1', '२': '2', '३': '3', '४': '4', '५': '5', '६': '6', '७': '7', '८': '8', '९': '9' };

  function nth(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) out += DIGITS[s.charAt(i)] || s.charAt(i);
    return out;
  }

  function pyStr(s) {
    return '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
  }

  function nlNorm(input) {
    var s = nth(String(input || '')).toLowerCase();
    s = s.replace(/\u093C/g, '').replace(/[।?!,;:"']/g, ' ');
    var map = {
      'दिखाओ': 'छाप', 'दिखा': 'छाप', 'छापो': 'छाप', 'छापा': 'छाप', 'प्रिंट': 'छाप', 'print': 'छाप',
      'करो': 'कर', 'करा': 'कर', 'करना': 'कर',
      'जोडो': 'जोड', 'जोड': 'जोड', 'जोडा': 'जोड', 'बेरीज': 'जोड', 'योग': 'जोड', 'add': 'जोड', 'sum': 'जोड',
      'घटाओ': 'वजा', 'घटा': 'वजा', 'subtract': 'वजा',
      'गुणाकार': 'गुणा', 'multiply': 'गुणा',
      'भागाकार': 'भाग', 'divide': 'भाग',
      'पहाडा': 'पाढा', 'पाढा': 'पाढा', 'table': 'पाढा',
      'फैक्टोरियल': 'फॅक्टोरियल', 'factorial': 'फॅक्टोरियल',
      'even': 'सम', 'odd': 'विषम', 'उलटा': 'उलट', 'reverse': 'उलट',
      'टाइम्स': 'वेळा', 'times': 'वेळा', 'बार': 'वेळा',
      'तक': 'पर्यंत', 'से': 'ते', 'में': 'मध्ये', 'to': 'ते',
      'और': 'आणि', 'and': 'आणि',
      'स्क्वेअर': 'वर्ग', 'square': 'वर्ग', 'क्यूब': 'घन', 'cube': 'घन',
      'है': 'आहे', 'क्या': '', 'का': '', 'की': '', 'को': '', 'चा': '', 'ची': '', 'चे': '', 'ला': ''
    };
    var toks = s.split(/\s+/).filter(Boolean), out = [];
    for (var i = 0; i < toks.length; i++) {
      var w = toks[i];
      if (w in map) w = map[w];
      if (w) out.push(w);
    }
    return out.join(' ').trim();
  }

  /* Returns { code, key, args } or null. */
  function natural(input) {
    var raw = String(input || '').trim();
    if (!raw) return null;
    var s = nlNorm(raw);
    var nums = [];
    var re = /-?\d+/g, m;
    while ((m = re.exec(s))) nums.push(parseInt(m[0], 10));

    function wordsWithout(removeWords, removeNums) {
      var ws = s.split(' ').filter(function (w) {
        if (!w) return false;
        if (removeNums && /^-?\d+$/.test(w)) return false;
        return removeWords.indexOf(w) < 0;
      });
      return ws.join(' ').trim();
    }

    var has = function (w) { return (' ' + s + ' ').indexOf(' ' + w + ' ') >= 0; };
    var hasAny = function (arr) { for (var i = 0; i < arr.length; i++) if (has(arr[i])) return true; return false; };

    // 1) print something N times
    if (has('वेळा') && nums.length >= 1) {
      var text = wordsWithout(['छाप', 'वेळा'], true);
      if (text) {
        var n = nums[0];
        return {
          code: 'for i in range(' + n + '):\n    print(' + pyStr(text) + ')',
          key: 'repeat_print', args: [text, n]
        };
      }
    }
    // 2) sum from a to b
    if ((has('ते') || has('पर्यंत')) && nums.length >= 2 && has('जोड')) {
      var sa = nums[0], sb = nums[1];
      return {
        code: 'total = 0\nfor i in range(' + sa + ', ' + (sb + 1) + '):\n    total = total + i\nprint(total)',
        key: 'range_sum', args: [sa, sb]
      };
    }
    // 3) print a range a to b
    if ((has('ते') || has('पर्यंत')) && nums.length >= 2 && hasAny(['छाप', 'दाखव'])) {
      var a = nums[0], b = nums[1];
      var rangeCode = a <= b ? 'range(' + a + ', ' + (b + 1) + ')' : 'range(' + a + ', ' + (b - 1) + ', -1)';
      return { code: 'for i in ' + rangeCode + ':\n    print(i)', key: 'range_print', args: [a, b] };
    }
    // 4) table / पाढा
    if (has('पाढा') && nums.length >= 1) {
      var tn = nums[0];
      return {
        code: 'n = ' + tn + '\nfor i in range(1, 11):\n    print(n, "x", i, "=", n * i)',
        key: 'table', args: [tn]
      };
    }
    // 5) factorial
    if (has('फॅक्टोरियल') && nums.length >= 1) {
      var fn = nums[0];
      return {
        code: 'n = ' + fn + '\nfac = 1\nfor i in range(1, n + 1):\n    fac = fac * i\nprint(fac)',
        key: 'factorial', args: [fn]
      };
    }
    // 6) even / odd
    if ((has('सम') || has('विषम')) && nums.length >= 1) {
      var en = nums[0];
      var isMrOrHi = /[\u0900-\u097F]/.test(raw);
      return {
        code: 'n = ' + en + '\nif n % 2 == 0:\n    print("सम")\nelse:\n    print("विषम")',
        key: 'evenodd', args: [en, isMrOrHi ? 1 : 0]
      };
    }
    // 7) square / cube
    if (has('वर्ग') && nums.length >= 1) {
      return { code: 'print(' + nums[0] + ' ** 2)', key: 'square', args: [nums[0]] };
    }
    if (has('घन') && nums.length >= 1) {
      return { code: 'print(' + nums[0] + ' ** 3)', key: 'cube', args: [nums[0]] };
    }
    // 8) two-number maths
    if (nums.length >= 2) {
      var x = nums[0], y = nums[1];
      var ops = [
        ['जोड', '+', 'add'],
        ['वजा', '-', 'sub'],
        ['गुणा', '*', 'mul'],
        ['भाग', '/', 'div']
      ];
      for (var oi = 0; oi < ops.length; oi++) {
        if (has(ops[oi][0])) {
          return {
            code: 'a = ' + x + '\nb = ' + y + '\nprint(a ' + ops[oi][1] + ' b)',
            key: ops[oi][2], args: [x, y]
          };
        }
      }
    }
    // 9) reverse text
    if (has('उलट') && hasAny(['छाप', 'कर'])) {
      var rtext = wordsWithout(['छाप', 'उलट', 'कर'], false);
      if (rtext) return { code: 'print(' + pyStr(rtext) + '[::-1])', key: 'reverse', args: [rtext] };
    }
    // 10) length of text
    if (has('लांबी')) {
      var ltext = wordsWithout(['लांबी', 'छाप', 'किती'], false);
      if (ltext) return { code: 'print(len(' + pyStr(ltext) + '))', key: 'length', args: [ltext] };
    }
    // 11) plain print
    if (has('छाप')) {
      var ptext = wordsWithout(['छाप', 'कर'], false);
      if (ptext) return { code: 'print(' + pyStr(ptext) + ')', key: 'print', args: [ptext] };
    }
    // 12) hello world
    if (s === 'नमस्कार' || s === 'hello' || s === 'हेलो' || s === 'हॅलो') {
      return { code: 'print(' + pyStr(raw.trim()) + ')', key: 'print', args: [raw.trim()] };
    }
    return null;
  }

  function explainNatural(key, args, lang) {
    args = args || [];
    function L(mr, hi, en) { return lang === 'hi' ? hi : (lang === 'en' ? en : mr); }
    switch (key) {
      case 'print': return L('मजकूर छापला', 'टेक्स्ट छापा', 'Printed the text');
      case 'repeat_print': return L("'" + args[0] + "' " + args[1] + ' वेळा छापलं', "'" + args[0] + "' " + args[1] + ' बार छापा', "Printed '" + args[0] + "' " + args[1] + ' times');
      case 'range_print': return L(args[0] + ' ते ' + args[1] + ' पर्यंतचे आकडे छापले', args[0] + ' से ' + args[1] + ' तक के अंक छापे', 'Printed the numbers from ' + args[0] + ' to ' + args[1]);
      case 'range_sum': return L(args[0] + ' ते ' + args[1] + ' ची बेरीज काढली', args[0] + ' से ' + args[1] + ' तक का जोड़ निकाला', 'Added the numbers from ' + args[0] + ' to ' + args[1]);
      case 'table': return L(args[0] + ' चा पाढा छापला', args[0] + ' का पहाड़ा छापा', 'Printed the table of ' + args[0]);
      case 'factorial': return L(args[0] + ' चा फॅक्टोरियल काढला', args[0] + ' का फैक्टोरियल निकाला', 'Calculated the factorial of ' + args[0]);
      case 'evenodd': return L(args[0] + ' सम की विषम हे तपासलं', args[0] + ' सम है या विषम, यह देखा', 'Checked whether ' + args[0] + ' is even or odd');
      case 'square': return L(args[0] + ' चा वर्ग काढला', args[0] + ' का वर्ग निकाला', 'Calculated the square of ' + args[0]);
      case 'cube': return L(args[0] + ' चा घन काढला', args[0] + ' का घन निकाला', 'Calculated the cube of ' + args[0]);
      case 'add': return L(args[0] + ' आणि ' + args[1] + ' ची बेरीज केली', args[0] + ' और ' + args[1] + ' को जोड़ा', 'Added ' + args[0] + ' and ' + args[1]);
      case 'sub': return L(args[0] + ' मधून ' + args[1] + ' वजा केलं', args[0] + ' में से ' + args[1] + ' घटाया', 'Subtracted ' + args[1] + ' from ' + args[0]);
      case 'mul': return L(args[0] + ' आणि ' + args[1] + ' चा गुणाकार केला', args[0] + ' और ' + args[1] + ' का गुणा किया', 'Multiplied ' + args[0] + ' and ' + args[1]);
      case 'div': return L(args[0] + ' ला ' + args[1] + ' ने भाग दिला', args[0] + ' को ' + args[1] + ' से भाग दिया', 'Divided ' + args[0] + ' by ' + args[1]);
      case 'reverse': return L("'" + args[0] + "' उलटं छापलं", "'" + args[0] + "' उल्टा छापा", "Printed '" + args[0] + "' backwards");
      case 'length': return L("'" + args[0] + "' ची लांबी काढली", "'" + args[0] + "' की लंबाई निकाली", "Found the length of '" + args[0] + "'");
      default: return L('कोड तयार करून चालवला', 'कोड बनाकर चलाया', 'Built the code and ran it');
    }
  }

  function looksLikePython(line) {
    return /[=():\[\]{}]/.test(line) || /^\s*(for|if|while|def|import|from|return|pass|break|continue)\b/.test(line);
  }

  return {
    Interpreter: Interpreter, tokenize: tokenize, PyError: PyError,
    natural: natural, explainNatural: explainNatural, looksLikePython: looksLikePython
  };
});
