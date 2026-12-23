# RT Terminal

Rohan Thakare यांचं स्वतःचं टर्मिनल — मराठी, हिंदी आणि इंग्रजीत कमांड + Python मोड. फोनच्या ब्राउझरमध्ये चालतं.

Live: https://usagaminghubcom-oss.github.io/rt-termux/

## काय चालतं

- **टर्मिनल मोड**: मराठी/हिंदी/इंग्रजी वाक्य किंवा थेट कमांड टाइप करा → खरं shell कमांड तयार होऊन चालतं → आउटपुट + त्या भाषेतली एक ओळीत समजावणी.
  - उदा. `फाइल्स दाखव` → `ls`, `फोल्डर बनव नाव test` → `mkdir -p test`, `फाइल दाखव welcome.txt` → `cat welcome.txt`, `हटव a.txt` → `rm a.txt`, `आजची तारीख` → `date`.
  - कमांड: ls, cd, pwd, cat, echo, mkdir, touch, rm, cp, mv, clear, date, whoami, help, uname, tree, history, reset — सगळ्या मराठी/हिंदी/इंग्रजी आलियासह.
  - `|`, `>`, `>>`, `;`, `&&` चालतात. फाइल्स फोनच्या ब्राउझरमध्ये (localStorage) साठवल्या जातात.
- **Python मोड**: थेट Python कोड (print, variables, if/elif/else, for, while, def, list, dict, string, f-string, range, len, sum, min, max, sorted, math/random) किंवा मराठी/हिंदी वाक्य (`नमस्कार छाप`, `1 ते 10 पर्यंत छाप`, `5 आणि 3 ची बेरीज`, `7 चा पाढा`, `5 चा फॅक्टोरियल`, `10 सम आहे का`, `5 चा वर्ग`, `नमस्कार 3 वेळा छाप`, `नमस्कार उलटा छाप`) → तयार झालेला Python कोड दिसतो → चालतो → निकाल + समजावणी.

## खरी मर्यादा (खोटं नाही)

- हे **खरं Linux kernel नाही** — shell आणि फाइल्स हे JavaScript मध्ये चालणारं टर्मिनल इंजिन आहे (आपलं स्वतःचं virtual filesystem). ब्राउझरमध्ये चालतं, इंटरनेट/सर्वर लागत नाही.
- Python हा **built-in Python चा मुख्य भाग** आहे (CPython नाही): classes, files, `input()`, `pip`, इंटरनेट नाहीत.
- भाषांतर हे शब्द/नमुना-आधारित आहे (AI नाही): ओळखीची वाक्यं चालतात; नवीन वाक्य रचना आली तर ते सांगतं "हे मला समजलं नाही".

## फाइल्स

- `index.html`, `app.js` — UI (टर्मिनल + Python मोड, भाषा switch, पहिल्या उघडणीचा इशारा)
- `engine.js` — virtual filesystem + shell + मराठी/हिंदी/इंग्रजी → shell कमांड भाषांतर
- `python.js` — Python interpreter (subset) + मराठी/हिंदी → Python कोड
- `tests/test.js` — `node tests/test.js`; `tests/smoke.js` — UI smoke test

Made by Rohan Thakare.
