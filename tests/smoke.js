var fs = require('fs');
var path = require('path');
var root = path.join(__dirname, '..');
['index.html','app.js','engine.js','python.js','features.js','tools.js','tier.js','brain.js','nova1.txt','nova8.txt'].forEach(function (f) {
  if (!fs.existsSync(path.join(root, f))) { console.error('missing ' + f); process.exit(1); }
});
var RT = require('../engine.js');
if (!RT || typeof RT !== 'object') { console.error('engine did not load'); process.exit(1); }
for (var i = 1; i <= 8; i++) {
  var t = fs.readFileSync(path.join(root, 'nova' + i + '.txt'), 'utf8');
  if (t.indexOf('/*p' + i + '*/') !== 0) { console.error('bad header nova' + i); process.exit(1); }
}
console.log('SMOKE PASSED');
