/* Nova Hacking — फीचर कॅटलॉग (100).
   Free = 1..50 (सगळ्यांसाठी), Pro = 51..100 (कोड 779806 नंतर + स्पीड मोड).
   Runs in the browser (window.NovaFeatures) and in Node (module.exports). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NovaFeatures = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // [n, tier, mr, hi, en, keywords(space separated), action]
  // action: shell:<cmd> | tool:<name> | sim:<name> | python:<code> | app:<mic|speed|mode>
  var RAW = [
    // ---------------- FREE 1..50 ----------------
    [1, 'free', 'फाइल्स दाखव', 'फाइलें दिखाओ', 'Show files', 'फाइल फाइल्स files list ls यादी directory फोल्डरमधल्या', 'shell:ls'],
    [2, 'free', 'फोल्डर बनव', 'फ़ोल्डर बनाओ', 'Make folder', 'फोल्डर folder mkdir बनव बनाओ', 'shell:mkdir -p test'],
    [3, 'free', 'फाइल बनव', 'फ़ाइल बनाओ', 'Make file', 'फाइल file touch बनव बनाओ', 'shell:touch note.txt'],
    [4, 'free', 'फाइल दाखव / वाच', 'फ़ाइल दिखाओ / पढ़ो', 'Show / read a file', 'दाखव दिखाओ वाच पढ read cat', 'shell:cat welcome.txt'],
    [5, 'free', 'फाइलमध्ये लिही', 'फ़ाइल में लिखो', 'Write into a file', 'लिही लिख write', 'shell:echo hello > note.txt'],
    [6, 'free', 'फाइल हटव', 'फ़ाइल हटाओ', 'Delete a file', 'हटव हटाओ delete remove rm', 'shell:rm note.txt'],
    [7, 'free', 'फाइल कॉपी', 'फ़ाइल कॉपी करो', 'Copy a file', 'कॉपी copy cp', 'shell:cp note.txt note2.txt'],
    [8, 'free', 'फाइल हलव', 'फ़ाइल मूव करो', 'Move a file', 'हलव मूव move mv', 'shell:mv note2.txt note3.txt'],
    [9, 'free', 'फोल्डरमध्ये जा', 'फ़ोल्डर में जाओ', 'Go into a folder', 'फोल्डरमध्ये folder जा जाओ cd enter', 'shell:cd notes'],
    [10, 'free', 'कुठे आहे', 'कहाँ हूँ', 'Where am I', 'कुठे कहाँ कहां pwd where', 'shell:pwd'],
    [11, 'free', 'फोल्डरचं झाड', 'फ़ोल्डर का पेड़', 'Folder tree', 'झाड tree पेड़', 'shell:tree'],
    [12, 'free', 'आजची तारीख', 'आज की तारीख', 'Today\'s date', 'तारीख दिनांक date today आज', 'shell:date'],
    [13, 'free', 'आत्ता किती वाजले', 'अभी कितने बजे', 'Current time', 'वेळ समय time घड्याळ बजे', 'tool:time'],
    [14, 'free', 'आज कोणता वार', 'आज कौन सा वार', 'Day of week', 'वार weekday day कोणता', 'tool:day'],
    [15, 'free', 'मी कोण', 'कौन हूँ', 'Who am I', 'कोण whoami कौन', 'shell:whoami'],
    [16, 'free', 'सिस्टम माहिती', 'सिस्टम की जानकारी', 'System info', 'सिस्टम system माहिती जानकारी uname', 'shell:uname -a'],
    [17, 'free', 'कमांड इतिहास', 'कमांड इतिहास', 'Command history', 'इतिहास history', 'shell:history'],
    [18, 'free', 'स्क्रीन साफ कर', 'स्क्रीन साफ करो', 'Clear screen', 'साफ clear स्क्रीन', 'shell:clear'],
    [19, 'free', 'रीसेट', 'रीसेट', 'Reset', 'रीसेट reset', 'shell:reset'],
    [20, 'free', 'मदत / उपलब्ध कामं', 'मदद / उपलब्ध कामें', 'Help / what works', 'मदत मदद help सहाय्य सूची', 'shell:help'],
    [21, 'free', 'कॅल्क्युलेटर', 'कैलकुलेटर', 'Calculator', 'कॅल्क्युलेटर कैलकुलेटर calculate हिशोब गणित calc', 'tool:calc'],
    [22, 'free', 'बेरीज', 'जोड़', 'Add numbers', 'बेरीज जोड़ जोड sum add', 'tool:sum'],
    [23, 'free', 'गुणाकार', 'गुणा', 'Multiply', 'गुणाकार गुणा multiply', 'tool:multiply'],
    [24, 'free', 'भागाकार', 'भाग', 'Divide', 'भागाकार भाग divide', 'tool:divide'],
    [25, 'free', 'टक्के काढ', 'प्रतिशत निकालो', 'Percentage', 'टक्के प्रतिशत percent %', 'tool:percent'],
    [26, 'free', 'वर्ग काढ', 'वर्ग निकालो', 'Square', 'वर्ग square', 'tool:square'],
    [27, 'free', 'घन काढ', 'घन निकालो', 'Cube', 'घन cube', 'tool:cube'],
    [28, 'free', 'वर्गमूळ', 'वर्गमूल', 'Square root', 'वर्गमूळ वर्गमूल sqrt root', 'tool:sqrt'],
    [29, 'free', 'सरासरी', 'औसत', 'Average', 'सरासरी औसत average mean', 'tool:avg'],
    [30, 'free', 'मोठी संख्या', 'बड़ी संख्या', 'Largest number', 'मोठी मोठा बड़ी largest max', 'tool:max'],
    [31, 'free', 'लहान संख्या', 'छोटी संख्या', 'Smallest number', 'लहान छोटी smallest min', 'tool:min'],
    [32, 'free', 'सम / विषम तपास', 'सम / विषम जाँचो', 'Even / odd', 'सम विषम even odd', 'tool:evenodd'],
    [33, 'free', 'मूळ संख्या तपास', 'प्राइम जाँचो', 'Prime check', 'मूळ prime अविभाज्य', 'tool:prime'],
    [34, 'free', 'फॅक्टोरियल', 'फैक्टोरियल', 'Factorial', 'फॅक्टोरियल फैक्टोरियल factorial', 'tool:factorial'],
    [35, 'free', 'पाढा', 'पहाड़ा', 'Multiplication table', 'पाढा पहाड़ा table', 'tool:table'],
    [36, 'free', 'युनिट रूपांतर', 'यूनिट बदलो', 'Unit convert', 'रूपांतर convert युनिट unit किमी मैल kg pound', 'tool:unit'],
    [37, 'free', 'तापमान बदल', 'तापमान बदलो', 'Temperature convert', 'तापमान temperature सेल्सिअस फॅरनहाइट celsius', 'tool:temp'],
    [38, 'free', 'वय काढ', 'उम्र निकालो', 'Age from year', 'वय उम्र age जन्म', 'tool:age'],
    [39, 'free', 'पासवर्ड तयार कर', 'पासवर्ड बनाओ', 'Generate password', 'पासवर्ड password passgen', 'tool:passgen'],
    [40, 'free', 'रँडम नंबर', 'रैंडम नंबर', 'Random number', 'रँडम रैंडम random number', 'tool:random'],
    [41, 'free', 'नाणे फेक', 'सिक्का उछालो', 'Coin toss', 'नाणे सिक्का coin toss heads', 'tool:coin'],
    [42, 'free', 'फासा टाक', 'पासा फेंको', 'Roll a dice', 'फासा पासा dice roll', 'tool:dice'],
    [43, 'free', 'मजकूर उलटा', 'टेक्स्ट उलटा', 'Reverse text', 'उलटा उल्टा reverse उल्टं', 'tool:reverse'],
    [44, 'free', 'शब्द / अक्षर संख्या', 'शब्द / अक्षर गिनो', 'Word / letter count', 'शब्द अक्षर words count गिनो', 'tool:wordcount'],
    [45, 'free', 'CAPS / lowercase', 'CAPS / lowercase', 'Upper / lower case', 'कॅपिटल caps uppercase lowercase case', 'tool:case'],
    [46, 'free', 'क्रमाने लाव', 'क्रम में लगाओ', 'Sort numbers', 'क्रम sort sort कर क्रमाने', 'tool:sort'],
    [47, 'free', 'Python मोड', 'Python मोड', 'Python mode', 'python पायथन paythan', 'app:python'],
    [48, 'free', 'Python कोड (मराठीतून)', 'Python कोड (हिंदी से)', 'Python code from a sentence', 'python कोड code छाप print', 'python:for i in range(1, 11): print(i)'],
    [49, 'free', 'Base64 एन्कोड', 'Base64 एन्कोड', 'Base64 encode', 'base64 एन्कोड encode', 'tool:base64'],
    [50, 'free', 'बोलून कमांड', 'बोलकर कमांड', 'Voice command', 'बोलून बोलकर voice mic माइक माइक्रोफोन', 'app:mic'],

    // ---------------- PRO 51..100 ----------------
    [51, 'pro', 'Kali Linux इन्स्टॉल कर', 'Kali Linux इंस्टॉल करो', 'Install Kali Linux', 'kali kalilinux proot-distro इन्स्टॉल install काळी', 'sim:kali_install'],
    [52, 'pro', 'Kali Linux सुरू कर', 'Kali Linux चालू करो', 'Start Kali Linux', 'kali login सुरू चालू प्रवेश', 'sim:kali_login'],
    [53, 'pro', 'pkg पॅकेज इन्स्टॉल', 'pkg पैकेज इंस्टॉल', 'pkg install package', 'pkg पॅकेज package इन्स्टॉल install', 'sim:pkg_install'],
    [54, 'pro', 'इन्स्टॉल केलेली पॅकेज', 'इंस्टॉल पैकेज', 'Installed packages', 'installed पॅकेज यादी pkg list', 'sim:pkg_list'],
    [55, 'pro', 'pkg शोध', 'pkg खोजो', 'pkg search', 'pkg शोध खोज search', 'sim:pkg_search'],
    [56, 'pro', 'apt update', 'apt update', 'apt update', 'apt update अपडेट', 'sim:apt_update'],
    [57, 'pro', 'apt upgrade', 'apt upgrade', 'apt upgrade', 'apt upgrade अपग्रेड', 'sim:apt_upgrade'],
    [58, 'pro', 'Python इन्स्टॉल', 'Python इंस्टॉल', 'Install Python', 'python इन्स्टॉल install', 'sim:install_python'],
    [59, 'pro', 'Node.js इन्स्टॉल', 'Node.js इंस्टॉल', 'Install Node.js', 'node nodejs node.js इन्स्टॉल', 'sim:install_node'],
    [60, 'pro', 'Git इन्स्टॉल', 'Git इंस्टॉल', 'Install Git', 'git इन्स्टॉल install', 'sim:install_git'],
    [61, 'pro', 'git clone', 'git clone', 'git clone', 'clone git', 'sim:git_clone'],
    [62, 'pro', 'git status', 'git status', 'git status', 'status git', 'sim:git_status'],
    [63, 'pro', 'नॅनो एडिटर', 'नैनो एडिटर', 'Nano editor', 'nano नॅनो नैनो एडिटर', 'sim:nano'],
    [64, 'pro', 'विम एडिटर', 'विम एडिटर', 'Vim editor', 'vim विम', 'sim:vim'],
    [65, 'pro', 'ssh कनेक्ट', 'ssh कनेक्ट', 'ssh connect', 'ssh कनेक्ट', 'sim:ssh'],
    [66, 'pro', 'curl', 'curl', 'curl', 'curl', 'sim:curl'],
    [67, 'pro', 'wget', 'wget', 'wget', 'wget', 'sim:wget'],
    [68, 'pro', 'ping', 'ping', 'ping', 'ping', 'sim:ping'],
    [69, 'pro', 'ifconfig / ip', 'ifconfig / ip', 'ifconfig / ip', 'ifconfig ip नेटवर्क network', 'sim:ifconfig'],
    [70, 'pro', 'nmap स्कॅन', 'nmap स्कैन', 'nmap scan', 'nmap स्कॅन स्कैन scan पोर्ट port', 'sim:nmap'],
    [71, 'pro', 'whois', 'whois', 'whois', 'whois', 'sim:whois'],
    [72, 'pro', 'dig / nslookup', 'dig / nslookup', 'dig / nslookup', 'dig nslookup dns', 'sim:dig'],
    [73, 'pro', 'openssl', 'openssl', 'openssl', 'openssl sertificate cert', 'sim:openssl'],
    [74, 'pro', 'SHA-256 हॅश', 'SHA-256 हैश', 'SHA-256 hash', 'sha256 sha हॅश hash', 'tool:sha256'],
    [75, 'pro', 'Base64 डिकोड', 'Base64 डिकोड', 'Base64 decode', 'base64 डिकोड decode', 'tool:unbase64'],
    [76, 'pro', 'zip', 'zip', 'zip', 'zip झिप', 'sim:zip'],
    [77, 'pro', 'unzip', 'unzip', 'unzip', 'unzip अनझिप', 'sim:unzip'],
    [78, 'pro', 'tar', 'tar', 'tar', 'tar टार', 'sim:tar'],
    [79, 'pro', 'ffmpeg (व्हिडिओ)', 'ffmpeg (वीडियो)', 'ffmpeg (video)', 'ffmpeg व्हिडिओ वीडियो video', 'sim:ffmpeg'],
    [80, 'pro', 'ImageMagick फोटो', 'ImageMagick फोटो', 'ImageMagick photo', 'imagemagick convert फोटो photo', 'sim:imagemagick'],
    [81, 'pro', 'sqlite डेटाबेस', 'sqlite डेटाबेस', 'sqlite database', 'sqlite डेटाबेस database', 'sim:sqlite'],
    [82, 'pro', 'nginx सर्व्हर', 'nginx सर्वर', 'nginx server', 'nginx सर्व्हर server', 'sim:nginx'],
    [83, 'pro', 'crontab (शेड्यूल)', 'crontab (शेड्यूल)', 'crontab (schedule)', 'crontab cron शेड्यूल', 'sim:crontab'],
    [84, 'pro', 'tmux', 'tmux', 'tmux', 'tmux', 'sim:tmux'],
    [85, 'pro', 'प्रोसेस पहा (ps)', 'प्रोसेस देखो (ps)', 'Process list (ps)', 'ps प्रोसेस process top', 'sim:ps'],
    [86, 'pro', 'डिस्क जागा (df)', 'डिस्क जहग (df)', 'Disk space (df)', 'df डिस्क disk जागा', 'sim:df'],
    [87, 'pro', 'मेमरी (free)', 'मेमरी (free)', 'Memory (free)', 'free मेमरी memory ram', 'sim:free'],
    [88, 'pro', 'स्पीड टेस्ट', 'स्पीड टेस्ट', 'Speed test', 'स्पीड speed test टेस्ट', 'sim:speedtest'],
    [89, 'pro', 'WiFi स्कॅन', 'WiFi स्कैन', 'WiFi scan', 'wifi वाईफाई wi-fi scan स्कॅन', 'sim:wifi'],
    [90, 'pro', 'VPN ऑन', 'VPN ऑन', 'VPN on', 'vpn', 'sim:vpn'],
    [91, 'pro', 'CapCut डाउनलोड', 'CapCut डाउनलोड', 'Download CapCut', 'capcut कॅपकट डाउनलोड download', 'sim:capcut'],
    [92, 'pro', 'APK बिल्ड', 'APK बिल्ड', 'APK build', 'apk build बिल्ड बनव', 'sim:apk'],
    [93, 'pro', 'Metasploit (शिक्षण)', 'Metasploit (सीखने के लिए)', 'Metasploit (learning)', 'metasploit msfconsole', 'sim:metasploit'],
    [94, 'pro', 'sqlmap (शिक्षण)', 'sqlmap (सीखने के लिए)', 'sqlmap (learning)', 'sqlmap', 'sim:sqlmap'],
    [95, 'pro', 'hydra (शिक्षण)', 'hydra (सीखने के लिए)', 'hydra (learning)', 'hydra', 'sim:hydra'],
    [96, 'pro', 'aircrack (शिक्षण)', 'aircrack (सीखने के लिए)', 'aircrack (learning)', 'aircrack aircrack-ng', 'sim:aircrack'],
    [97, 'pro', 'Tor', 'Tor', 'Tor', 'tor टोर', 'sim:tor'],
    [98, 'pro', 'ufw फायरवॉल', 'ufw फ़ायरवॉल', 'ufw firewall', 'ufw firewall फायरवॉल', 'sim:ufw'],
    [99, 'pro', 'शेल स्क्रिप्ट', 'शेल स्क्रिप्ट', 'Shell script', 'शेल shell script स्क्रिप्ट श', 'sim:script'],
    [100, 'pro', 'स्पीड मोड ⚡', 'स्पीड मोड ⚡', 'Speed mode ⚡', 'स्पीड speed mode मोड fast', 'app:speed']
  ];

  var LIST = RAW.map(function (r) {
    return {
      n: r[0], tier: r[1],
      name: { mr: r[2], hi: r[3], en: r[4] },
      keys: String(r[5]).split(/\s+/).filter(Boolean),
      action: r[6]
    };
  });

  function byId(n) {
    n = parseInt(n, 10);
    if (!n || n < 1 || n > LIST.length) return null;
    return LIST[n - 1];
  }

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/\u093C/g, '')
      .replace(/[।?!,;:"'()]/g, ' ');
  }

  // best keyword match for a sentence; returns {feature, score} or null
  function match(text) {
    var t = norm(text);
    if (!t.trim()) return null;
    var toks = t.split(/\s+/);
    var best = null, bestScore = 0;
    for (var i = 0; i < LIST.length; i++) {
      var f = LIST[i], score = 0;
      for (var k = 0; k < f.keys.length; k++) {
        var key = f.keys[k];
        if (key === 'ls' || key === 'rm' || key === 'cp' || key === 'mv' || key === 'cd' ||
            key === 'ps' || key === 'df' || key === '%.') {
          var re = new RegExp('(^|[^a-z0-9_-])' + key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9_-]|$)');
          if (re.test(t)) score += 2;
        } else if (key.length <= 3) {
          if (toks.indexOf(key) >= 0) score += 2;
        } else if (_hasKey(t, key)) {
          score += 2;
        }
      }
      if (score > bestScore) { bestScore = score; best = f; }
    }
    return best ? { feature: best, score: bestScore } : null;
  }

  function _hasKey(t, key) {
    if (t.indexOf(key) >= 0) return true;
    if (key.length >= 3 && /[\u0900-\u097F]/.test(key)) {
      var stem = key.replace(/[ाीुूेैोौं़]$/, '');
      if (stem.length >= 3 && t.indexOf(stem) >= 0) return true;
    }
    return false;
  }

  function titles(lang, opts) {
    opts = opts || {};
    var out = [];
    for (var i = 0; i < LIST.length; i++) {
      var f = LIST[i];
      if (opts.proOnly && f.tier !== 'pro') continue;
      if (opts.freeOnly && f.tier !== 'free') continue;
      out.push(f.n + ':' + f.name[lang || 'mr']);
    }
    return out;
  }

  return {
    LIST: LIST,
    FREE_COUNT: 50,
    PRO_COUNT: 50,
    QUICK: [1, 12, 21, 47, 51, 20],
    byId: byId,
    match: match,
    norm: norm,
    titles: titles
  };
});
