/* Nova Hacking — टियर सिस्टम: कोडशिवाय फ्री 50 फीचर, कोड 779806 नंतर Pro 100 + स्पीड मोड.
   कोड इतर फोनवर 3 दिवस चालतो; स्वतःच्या फोनवर कायम अनलॉक.
   Runs in the browser (window.NovaTier) and in Node (module.exports). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NovaTier = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var CODE = '779806';
  var KEY = 'nova_tier_v1';
  var TRIAL_MS = 3 * 24 * 60 * 60 * 1000;

  function now() { return Date.now(); }
  function store() {
    try {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) return globalThis.localStorage;
    } catch (e) {}
    try {
      if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
    } catch (e2) {}
    return null;
  }
  function load() {
    try {
      var ls = store();
      var r = JSON.parse((ls ? ls.getItem(KEY) : null) || 'null');
      if (r && typeof r === 'object') return r;
    } catch (e) {}
    return { owner: false, trialUsed: false, proExp: 0, devId: String(Math.random()).slice(2) + String(now()) };
  }
  function save(r) {
    try { var ls = store(); if (ls) ls.setItem(KEY, JSON.stringify(r)); } catch (e) {}
  }

  function status() {
    var r = load();
    var t = now();
    var pro = !!r.owner || (r.proExp > t);
    var left = r.owner ? -1 : Math.max(0, (r.proExp || 0) - t);
    return {
      pro: pro,
      permanent: !!r.owner,
      leftMs: left,
      trialUsed: !!r.trialUsed,
      trialOver: !!(r.trialUsed && !r.owner && r.proExp <= t)
    };
  }

  // returns {ok:true, askOwn:true} first time on this device (non-owner),
  // {ok:true, active:true} if already pro, {ok:false, reason:'wrong'|'trial_over'}
  function tryCode(code) {
    var c = String(code == null ? '' : code).replace(/\s+/g, '');
    if (c !== CODE) return { ok: false, reason: 'wrong' };
    var r = load();
    var t = now();
    if (r.owner) return { ok: true, active: true, permanent: true };
    if (r.proExp > t) return { ok: true, active: true };
    if (r.trialUsed) return { ok: false, reason: 'trial_over' };
    return { ok: true, askOwn: true };
  }

  // device acts as the owner's own phone: forever
  function chooseOwn(isOwn) {
    var r = load();
    if (isOwn) {
      r.owner = true;
      r.proExp = 0;
      save(r);
      return status();
    }
    r.trialUsed = true;
    r.proExp = now() + TRIAL_MS;
    save(r);
    return status();
  }

  function reset() {
    try { var ls = store(); if (ls) ls.removeItem(KEY); } catch (e) {}
  }

  function label(lang) {
    var s = status();
    if (!s.pro) return lang === 'en' ? 'FREE 50/100' : 'फ्री 50/100';
    if (s.permanent) return (lang === 'en' ? 'PRO 100/100 ⚡ · forever' : (lang === 'hi' ? 'प्रो 100/100 ⚡ · हमेशा' : 'प्रो 100/100 ⚡ · कायम'));
    var d = Math.floor(s.leftMs / 86400000);
    var h = Math.floor((s.leftMs % 86400000) / 3600000);
    var m = Math.floor((s.leftMs % 3600000) / 60000);
    var left = d > 0 ? (d + (lang === 'en' ? 'd ' : 'दि ') + h + (lang === 'en' ? 'h' : 'ता'))
      : (h > 0 ? (h + (lang === 'en' ? 'h ' : 'ता ') + m + (lang === 'en' ? 'm' : 'मि'))
        : (m + (lang === 'en' ? 'm' : 'मि')));
    return (lang === 'en' ? 'PRO 100/100 ⚡ · ' + left + ' left' : 'प्रो 100/100 ⚡ · ' + left + ' बाकी');
  }

  return {
    CODE: CODE,
    TRIAL_MS: TRIAL_MS,
    status: status,
    tryCode: tryCode,
    chooseOwn: chooseOwn,
    reset: reset,
    label: label
  };
});
