/* Nova Hacking web loader: fetches the compressed bundle parts nova1..nova8.txt and runs them */
(function () {
  var parts = [];
  function next(i) {
    if (i > 8) return finish();
    fetch('nova' + i + '.txt?v=' + Date.now())
      .then(function (r) { if (!r.ok) throw new Error('part ' + i + ' ' + r.status); return r.text(); })
      .then(function (t) { parts.push(t.substring(t.indexOf('\n') + 1).replace(/\s+/g, '')); next(i + 1); })
      .catch(function (e) { document.title = 'Nova load error: ' + e.message; });
  }
  function finish() {
    try {
      var bin = atob(parts.join(''));
      var bytes = new Uint8Array(bin.length);
      for (var k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
      var ds = new DecompressionStream('gzip');
      var stream = new Blob([bytes]).stream().pipeThrough(ds);
      new Response(stream).arrayBuffer().then(function (buf) {
        (0, eval)(new TextDecoder().decode(buf));
      }).catch(function (e) { document.title = 'Nova unpack error: ' + e.message; });
    } catch (err) { document.title = 'Nova error: ' + err.message; }
  }
  next(1);
})();
