/* Nova Hacking — AI मेंदू: कोणतंही वाक्य (मराठी/हिंदी/इंग्रजी) → कमांड/टूल/फीचर.
   AI first (keyless, CORS-open providers), then local rules, then the closest action. Never "didn't understand".
   Runs in the browser (window.NovaBrain) and in Node (module.exports). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NovaBrain = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var PROVIDERS = [
    { id: 'apiaifree', url: 'https://api.apiaifree.com/v1/chat/completions', model: 'free-ai', json: true },
    { id: 'apifreeopenaikey', url: 'https://api.apifreeopenaikey.com/v1/chat/completions', model: 'free-ai', json: true },
    { id: 'pollinations', url: 'https://text.pollinations.ai/openai', model: 'openai-fast', json: false }
  ];

  var SHELL_CMDS = {
    ls: 1, cd: 1, pwd: 1, cat: 1, echo: 1, mkdir: 1, touch: 1, rm: 1, cp: 1, mv: 1,
    clear: 1, date: 1, whoami: 1, help: 1, uname: 1, tree: 1, history: 1, reset: 1, python: 1
  };

  var TOOLS = 'calc sum multiply divide percent square cube sqrt avg max min evenodd prime factorial table unit temp age passgen random coin dice reverse wordcount case sort base64 sha256 unbase64 time day';

  var CACHE_KEY = 'nova_ai_cache_v1';
  var CACHE_TTL = 7 * 24 * 60 * 60 * 1000;

  function L(lang, mr, hi, en) { return lang === 'hi' ? hi : (lang === 'en' ? en : mr); }

  function systemPrompt(lang, opts) {
    opts = opts || {};
    var langName = lang === 'hi' ? 'Hindi (Devanagari)' : (lang === 'en' ? 'English' : 'Marathi (Devanagari)');
    var feats = '';
    if (typeof NovaFeatures !== 'undefined') {
      feats = NovaFeatures.titles(lang).join(', ');
    }
    return [
      'You are Nova Hacking, a Linux terminal inside a phone browser used by Rohan.',
      'The user writes any sentence in Marathi, Hindi or English. Turn it into the right action and reply with JSON only.',
      '',
      'Available shell commands (put them in "cmds", strings, max 3):',
      'ls [path] | cd <dir> | pwd | cat <file> | echo <text> (or echo <text> > <file>) | mkdir -p <dir> | touch <file> | rm [-r] <file> | cp <a> <b> | mv <a> <b> | clear | date | whoami | uname -a | tree | history | help | reset',
      'Files in /home/rohan: welcome.txt, notes/काम.txt, projects/',
      '',
      'Tools (put ONE in "tool", name + arguments): ' + TOOLS,
      '',
      'Features (put the number in "feat"): ' + feats,
      '',
      'Other fields: "mode":"python" switches to Python mode. "python":"<python code>" runs Python. "app":"mic" starts voice input.',
      'Fields: {"cmds":[],"tool":"","feat":0,"python":"","mode":"","say":"","explain":""}',
      'Rules: reply ONLY the JSON object. "say" and "explain" must be in ' + langName + '.',
      'Always pick at least one action; never say you did not understand. For installing Kali Linux or big packages use their feat number (51+). For hacking tool demos use their feat number and keep it learning-only on own system.',
      opts.pro ? 'Be very brief.' : ''
    ].filter(Boolean).join('\n');
  }

  function stripThink(s) {
    s = String(s == null ? '' : s);
    s = s.replace(/[\s\S]*?<\/think>/gi, '');
    return s.trim();
  }

  function parsePlan(content) {
    var s = stripThink(content);
    if (!s) return null;
    s = s.replace(/^```(?:json)?/i, '').replace(/```\s*$/i, '').trim();
    var start = s.indexOf('{'), end = s.lastIndexOf('}');
    if (start < 0 || end <= start) return null;
    var j;
    try { j = JSON.parse(s.slice(start, end + 1)); } catch (e) { return null; }
    if (!j || typeof j !== 'object') return null;
    var p = { source: 'ai' };
    if (Array.isArray(j.cmds)) {
      p.cmds = j.cmds.filter(function (c) { return typeof c === 'string' && c.trim(); }).slice(0, 3);
    }
    if (typeof j.tool === 'string' && j.tool.trim()) p.tool = j.tool.trim();
    if (typeof j.feat === 'number' && j.feat > 0) p.feat = j.feat;
    else if (typeof j.feat === 'string' && /^\d+$/.test(j.feat)) p.feat = parseInt(j.feat, 10);
    if (typeof j.python === 'string' && j.python.trim()) p.python = j.python.trim();
    if (j.mode === 'python') p.mode = 'python';
    if (j.app === 'mic') p.app = 'mic';
    if (typeof j.say === 'string') p.say = j.say.trim();
    if (typeof j.explain === 'string') p.explain = j.explain.trim();
    if (p.feat && typeof NovaFeatures !== 'undefined' && !NovaFeatures.byId(p.feat)) delete p.feat;
    if (p.cmds) {
      p.cmds = p.cmds.filter(function (c) {
        var first = String(c).trim().split(/\s+/)[0];
        return !!SHELL_CMDS[first];
      });
      if (!p.cmds.length) delete p.cmds;
    }
    if (!p.cmds && !p.tool && !p.feat && !p.python && !p.mode && !p.app) return null;
    return p;
  }

  function cacheGet(key) {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
      var e = c[key];
      if (e && (Date.now() - e.t) < CACHE_TTL && e.p) return e.p;
    } catch (e2) {}
    return null;
  }
  function cacheSet(key, plan) {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
      c[key] = { t: Date.now(), p: plan };
      var keys = Object.keys(c);
      if (keys.length > 200) {
        keys.sort(function (a, b) { return c[a].t - c[b].t; });
        for (var i = 0; i < keys.length - 200; i++) delete c[keys[i]];
      }
      localStorage.setItem(CACHE_KEY, JSON.stringify(c));
    } catch (e) {}
  }

  function withTimeout(promise, ms) {
    return new Promise(function (resolve) {
      var done = false;
      var tm = setTimeout(function () { if (!done) { done = true; resolve(null); } }, ms);
      Promise.resolve(promise).then(function (v) {
        if (!done) { done = true; clearTimeout(tm); resolve(v); }
      }).catch(function () {
        if (!done) { done = true; clearTimeout(tm); resolve(null); }
      });
    });
  }

  function callProvider(p, sys, text, opts) {
    var f = opts.fetch;
    if (!f) return Promise.resolve(null);
    var body = {
      model: p.model,
      messages: [{ role: 'system', content: sys }, { role: 'user', content: text }],
      temperature: 0,
      max_tokens: opts.pro ? 240 : 420
    };
    if (p.json && opts.json !== false) body.response_format = { type: 'json_object' };
    var ctl = null;
    try { if (typeof AbortController !== 'undefined') ctl = new AbortController(); } catch (e) {}
    var req = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    };
    if (ctl) req.signal = ctl.signal;
    var ms = opts.timeout || (opts.pro ? 6000 : 9000);
    var pr = Promise.resolve().then(function () { return f(p.url, req); }).then(function (r) {
      if (!r || !r.ok) throw new Error('bad status');
      return r.text();
    }).then(function (t) {
      var j = JSON.parse(t);
      var c = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
      return parsePlan(c);
    }).catch(function () { return null; });
    return withTimeout(pr, ms + 200).then(function (v) {
      if (!v && ctl) { try { ctl.abort(); } catch (e) {} }
      return v;
    });
  }

  function raceFirst(promises) {
    return new Promise(function (resolve) {
      var left = promises.length, settled = false;
      if (!left) return resolve(null);
      promises.forEach(function (p) {
        Promise.resolve(p).then(function (v) {
          if (!settled && v) { settled = true; resolve(v); return; }
          if (--left === 0 && !settled) resolve(null);
        });
      });
    });
  }

  function askAI(text, lang, opts) {
    opts = opts || {};
    if (opts.offline || typeof fetch === 'undefined' && !opts.fetch) return Promise.resolve(null);
    var f = opts.fetch || (typeof fetch === 'function' ? function (u, i) { return fetch(u, i); } : null);
    if (!f) return Promise.resolve(null);
    var key = (lang || 'mr') + '|' + (opts.pro ? 'p' : 'f') + '|' + String(text).toLowerCase().replace(/\s+/g, ' ').trim();
    var hit = cacheGet(key);
    if (hit) return Promise.resolve(hit);
    var sys = systemPrompt(lang, opts);
    var o = { fetch: f, pro: !!opts.pro, timeout: opts.timeout, json: true };
    var chain;
    if (opts.pro) {
      var both = [callProvider(PROVIDERS[0], sys, text, o), callProvider(PROVIDERS[1], sys, text, o)];
      chain = raceFirst(both).then(function (v) {
        if (v) return v;
        return callProvider(PROVIDERS[2], sys, text, { fetch: f, pro: true, timeout: opts.timeout, json: false });
      });
    } else {
      chain = callProvider(PROVIDERS[0], sys, text, o).then(function (v) {
        if (v) return v;
        return callProvider(PROVIDERS[1], sys, text, o);
      }).then(function (v) {
        if (v) return v;
        return callProvider(PROVIDERS[2], sys, text, { fetch: f, pro: false, timeout: opts.timeout, json: false });
      });
    }
    return withTimeout(chain, opts.pro ? 7500 : 13000).then(function (v) {
      if (v) { v.source = 'ai'; cacheSet(key, v); }
      return v;
    });
  }

  // ---------- local (offline) planning ----------
  function featurePlan(f) {
    var act = String(f.action || '');
    var plan = { source: 'local', feat: f.n };
    if (act.indexOf('shell:') === 0) { plan.cmds = [act.slice(6)]; return plan; }
    if (act.indexOf('tool:') === 0) { plan.tool = act.slice(5); return plan; }
    if (act.indexOf('sim:') === 0) { plan.feat = f.n; return plan; }
    if (act.indexOf('python:') === 0) { plan.python = act.slice(7); return plan; }
    if (act === 'app:python') return { source: 'local', mode: 'python', feat: f.n };
    if (act === 'app:mic') return { source: 'local', app: 'mic', feat: f.n };
    if (act === 'app:speed') return { source: 'local', feat: f.n };
    return plan;
  }

  function localPlan(text, lang) {
    var t = String(text == null ? '' : text).trim();
    if (!t) return null;
    if (typeof RT !== 'undefined') {
      var a = RT.analyze(t);
      if (a.type === 'clear') return { source: 'local', cmds: ['clear'] };
      if (a.type === 'reset') return { source: 'local', cmds: ['reset'] };
      if (a.type === 'python') return { source: 'local', mode: 'python' };
      if (a.type === 'shell' || a.type === 'translated') {
        var cmd = a.cmd;
        if (cmd && SHELL_CMDS[String(cmd).split(/\s+/)[0]]) return { source: 'local', cmds: [cmd], localKey: a.key };
      }
    }
    if (typeof NovaFeatures !== 'undefined') {
      var m = NovaFeatures.match(t);
      if (m) {
        var fp = featurePlan(m.feature);
        if (fp.tool) {
          fp.tool = fp.tool + ' ' + t;
          fp.featText = t;
        }
        return fp;
      }
    }
    var tt = (typeof NovaTools !== 'undefined' ? NovaTools.toEnDigits(t) : t).replace(/[×xX]/g, '*').replace(/÷/g, '/');
    if (/\d+(\.\d+)?\s*[-+*/%]\s*\d+/.test(tt)) return { source: 'local', tool: 'calc ' + t };
    if (typeof RTPython !== 'undefined' && RTPython.natural) {
      try {
        var nat = RTPython.natural(t);
        if (nat && nat.code) return { source: 'local', python: nat.code, localKey: nat.key, pyArgs: nat.args };
      } catch (e) {}
    }
    if (typeof NovaTools !== 'undefined' && /[\d०-९]/.test(t) && /(काढ|सम|विषम|बेरीज|जोड|गुणा|भाग|वर्ग|घन|पाढा|टक्के|मूळ|फॅक्टोरियल|सरासरी|मोठ|लहान)/.test(t)) {
      return { source: 'local', tool: 'calc ' + t };
    }
    return null;
  }

  function closestPlan(text, lang) {
    var t = String(text == null ? '' : text).trim();
    var nums = [];
    if (typeof NovaTools !== 'undefined') nums = NovaTools.nums(t);
    if (nums.length >= 2) return { source: 'closest', tool: 'sum ' + t, feat: 22, featText: t };
    if (/[\d०-९]/.test(t) && typeof NovaTools !== 'undefined' && NovaTools.nums(t).length === 1) {
      return { source: 'closest', tool: 'square ' + t, feat: 26, featText: t };
    }
    if (typeof NovaFeatures !== 'undefined') {
      var m = NovaFeatures.match(t);
      if (m) {
        var p = featurePlan(m.feature);
        if (p.tool) p.tool = p.tool + ' ' + t;
        p.featText = t;
        return p;
      }
    }
    return { source: 'closest', cmds: ['help'], feat: 20, say: L(lang,
      'तुझ्यासाठी उपलब्ध कामांची यादी उघडली — कोणतंही नाव/काम लिही, मी करतो.',
      'तुम्हारे लिए उपलब्ध कामों की सूची खोली — कोई भी नाम/काम लिखो, मैं करता हूँ.',
      'Opened the list of things I can do — write any task and I run it.') };
  }

  function pythonSystemPrompt(lang) {
    var langName = lang === 'hi' ? 'Hindi (Devanagari)' : (lang === 'en' ? 'English' : 'Marathi (Devanagari)');
    return [
      'You are Nova Hacking, a phone terminal with a small Python playground.',
      'The user writes a sentence in Marathi, Hindi or English. Write Python 3 code that does exactly what they asked and runs with print() only.',
      'Supported: print, variables, if/elif/else, for, while, def, lists, dicts, strings, f-strings, range, len, sum, min, max, sorted, import math, import random. No input(), no files, no pip, no internet.',
      'Reply ONLY with JSON: {"python":"<code>","explain":"<one short line in ' + langName + '>"}',
      'Never refuse; always give code.'
    ].join('\n');
  }

  function planPython(text, opts) {
    opts = opts || {};
    var lang = opts.lang || 'mr';
    var t = String(text == null ? '' : text).trim();
    if (!t) return Promise.resolve(null);
    if (opts.offline) return Promise.resolve(null);
    var f = opts.fetch || (typeof fetch === 'function' ? function (u, i) { return fetch(u, i); } : null);
    if (!f) return Promise.resolve(null);
    var sys = pythonSystemPrompt(lang);
    var o = { fetch: f, pro: !!opts.pro, timeout: opts.timeout, json: true };
    var chain;
    if (opts.pro) {
      var both = [callProvider(PROVIDERS[0], sys, t, o), callProvider(PROVIDERS[1], sys, t, o)];
      chain = raceFirst(both).then(function (v) {
        if (v) return v;
        return callProvider(PROVIDERS[2], sys, t, { fetch: f, pro: true, timeout: opts.timeout, json: false });
      });
    } else {
      chain = callProvider(PROVIDERS[0], sys, t, o).then(function (v) {
        if (v) return v;
        return callProvider(PROVIDERS[1], sys, t, o);
      }).then(function (v) {
        if (v) return v;
        return callProvider(PROVIDERS[2], sys, t, { fetch: f, pro: false, timeout: opts.timeout, json: false });
      });
    }
    return withTimeout(chain, opts.pro ? 7500 : 13000);
  }

  // Full plan: AI first (unless offline or a plain typed shell command), else local, else closest.
  function plan(text, opts) {
    opts = opts || {};
    var lang = opts.lang || 'mr';
    var t = String(text == null ? '' : text).trim();
    if (!t) return Promise.resolve(null);

    var first = t.split(/\s+/)[0];
    if (/^[a-z0-9_-]+$/i.test(first) && SHELL_CMDS[first.toLowerCase()] && !/[\u0900-\u097F]/.test(t)) {
      return Promise.resolve({ source: 'local', cmds: [t] });
    }

    if (opts.offline) {
      var lp = localPlan(t, lang);
      if (lp) return Promise.resolve(lp);
      return Promise.resolve(closestPlan(t, lang));
    }
    return askAI(t, lang, opts).then(function (ai) {
      if (ai) return ai;
      var l = localPlan(t, lang);
      if (l) { l.source = 'local'; return l; }
      var c = closestPlan(t, lang);
      return c;
    });
  }

  return {
    PROVIDERS: PROVIDERS,
    systemPrompt: systemPrompt,
    parsePlan: parsePlan,
    askAI: askAI,
    localPlan: localPlan,
    featurePlan: featurePlan,
    closestPlan: closestPlan,
    plan: plan,
    planPython: planPython,
    pythonSystemPrompt: pythonSystemPrompt,
    SHELL_CMDS: SHELL_CMDS,
    CACHE_KEY: CACHE_KEY
  };
});
