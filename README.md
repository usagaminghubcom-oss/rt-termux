# Nova Hacking — वेब आवृत्ती (RT Terminal)

रोहन ठाकरे यांचं स्वतःचं टर्मिनल — मराठी, हिंदी आणि इंग्रजीत कमांड + Python मोड. फोनच्या ब्राउझरमध्ये चालतं.

Live: https://usagaminghubcom-oss.github.io/rt-termux/

Design: काळी स्क्रीन, हिरवा मजकूर, वरचा बार (terminal icon + Nova Hacking wordmark + search, 3-dot, plus), स्वागत ओळी Welcome to Nova Hacking / Termux Environment v0.118.0 / Type 'help' for available commands + dashed line, `nova@linux:~$` prompt + block cursor, खाली एकच extra-key रांग: CTRL, ←, ↓, →, ~, |, ^, 🗑. लोगो favicon + app icon मध्ये. Footer: Made by Rohan Thakare.

## काय चालतं

- **टर्मिनल मोड**: मराठी/हिंदी/इंग्रजी वाक्य किंवा थेट कमांड टाइप करा → shell कमांड तयार होऊन चालतं → आउटपुट + त्या भाषेतली एक ओळीत समजावणी. (ls, cd, pwd, cat, echo, mkdir, touch, rm, cp, mv, clear, date, whoami, help, uname, tree, history, reset; | > >> ; && चालतात.)
- **Python मोड**: थेट Python कोड किंवा मराठी/हिंदी वाक्य → कोड दिसतो → चालतो → निकाल + समजावणी.
- भाषा switch (मराठी / हिंदी / English), मोड tab, शोध (search), menu, पहिल्या उघडणीचा इशारा.

## खरी मर्यादा (खोटं नाही)

- हे **खरं Linux kernel नाही** — shell आणि फाइल्स JavaScript मध्ये चालणारं टर्मिनल इंजिन आहे.
- Python हा built-in Python चा मुख्य भाग आहे (CPython नाही).

## खरं Android ॲप (Nova Hacking)

Termux-style खरं Linux ॲप — Termux च्या open-source app + bootstrap वर आधारित, Nova Hacking नावाने व लोगोने, GitHub Actions वरून APK बिल्ड, वर Kali Linux (rootless proot). योजना: `APK-PLAN.md`. Fork: https://github.com/usagaminghubcom-oss/rt-terminal-android

## फाइल्स

- `index.html`, `app.js` — UI (Termux-style टर्मिनल + Python मोड)
- `engine.js` — virtual filesystem + shell + मराठी/हिंदी/इंग्रजी भाषांतर
- `python.js` — Python subset + मराठी/हिंदी → Python कोड
- `assets/logo.png`, `assets/logo-white.png`, `favicon.png`, `apple-touch-icon.png` — लोगो
- `tests/test.js`, `tests/smoke.js` — टेस्ट

Made by Rohan Thakare.
