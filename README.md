# RT Terminal

रोहन ठाकरे यांचं स्वतःचं टर्मिनल — मराठी, हिंदी आणि इंग्रजीत कमांड + Python मोड. फोनच्या ब्राउझरमध्ये चालतं.

Live: https://usagaminghubcom-oss.github.io/rt-termux/

## दिसणं (Termux-style)

- काळी स्क्रीन, हिरवा मजकूर, वरचा बार (menu, logo, RT Terminal, search, 3-dot).
- स्वागत ओळी: `Welcome to RT Terminal` / `Type 'help' for help.`
- मोठ्या हिरव्या ओळी: मराठी चालेल / हिंदी चलेगी / English will work.
- `rohan@rt-terminal:~$` सारखा prompt + हिरवा block cursor.
- खाली extra keys: esc, | / ~, -, Home, ↑, End, PgUp / ctrl, alt, \, /, ←, ↓, →, PgDn (सगळ्या काम करतात).
- भाषा switch (मराठी / हिंदी / English), Python मोड tab, शोध (search), menu.
- लोगो: वरच्या बारमध्ये पांढरा logo, favicon + app icon.
- पहिल्या उघडणीचा इशारा (मराठी/हिंदी/इंग्रजी) आणि footer: Made by Rohan Thakare.

## काय चालतं

- **टर्मिनल मोड**: मराठी/हिंदी/इंग्रजी वाक्य किंवा थेट कमांड टाइप करा → shell कमांड तयार होऊन चालतं → आउटपुट + त्या भाषेतली एक ओळीत समजावणी.
  - उदा. `फाइल्स दाखव` → `ls`, `फोल्डर बनव नाव test` → `mkdir -p test`, `फाइल दाखव welcome.txt` → `cat welcome.txt`, `हटव a.txt` → `rm a.txt`, `आजची तारीख` → `date`.
  - कमांड: ls, cd, pwd, cat, echo, mkdir, touch, rm, cp, mv, clear, date, whoami, help, uname, tree, history, reset.
  - `|`, `>`, `>>`, `;`, `&&` चालतात. फाइल्स फोनच्या ब्राउझरमध्ये (localStorage) साठवल्या जातात.
- **Python मोड**: थेट Python कोड (print, variables, if/elif/else, for, while, def, list, dict, string, f-string, range, len, sum, min, max, sorted, math/random) किंवा मराठी/हिंदी वाक्य → तयार झालेला कोड दिसतो → चालतो → निकाल + समजावणी.

## खरी मर्यादा (खोटं नाही)

- हे **खरं Linux kernel नाही** — shell आणि फाइल्स JavaScript मध्ये चालणारं टर्मिनल इंजिन आहे. ब्राउझरमध्ये चालतं, इंटरनेट/सर्वर लागत नाही.
- Python हा built-in Python चा मुख्य भाग आहे (CPython नाही): classes, files, `input()`, `pip`, इंटरनेट नाहीत.
- भाषांतर शब्द-नमुना आधारित आहे (AI नाही).

## पुढचा टप्पा — खरं Android APK

Termux-style खरं Linux ॲप: Termux चा open-source app + bootstrap वर आधारित, RT Terminal नावाने, GitHub Actions वरून APK बिल्ड. योजना `APK-PLAN.md` मध्ये.

## फाइल्स

- `index.html`, `app.js` — UI (Termux-style टर्मिनल + Python मोड, भाषा switch, extra keys, शोध, इशारा)
- `engine.js` — virtual filesystem + shell + मराठी/हिंदी/इंग्रजी → shell कमांड भाषांतर
- `python.js` — Python interpreter (subset) + मराठी/हिंदी → Python कोड
- `assets/logo.png`, `assets/logo-white.png`, `favicon.png`, `apple-touch-icon.png` — लोगो
- `tests/test.js` — `node tests/test.js` (179 checks)
- `tests/smoke.js` — `node tests/smoke.js` (UI smoke)

Made by Rohan Thakare.
