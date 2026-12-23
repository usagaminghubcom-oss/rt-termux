# Nova Hacking — Android APK योजना (खरं Termux)

वेब आवृत्ती (https://usagaminghubcom-oss.github.io/rt-termux/) ब्राउझरमधली डेमो आहे. खरं ॲप = Termux च्या open-source app वर आधारित Android APK, नाव **Nova Hacking**, Rohan यांचा लोगो, आणि वर Kali Linux (root नको).

## काय सुरू केलं (23-12-2026)

- GitHub वर fork तयार: **usagaminghubcom-oss/rt-terminal-android** (termux/termux-app वरून).
- बदल: ॲपचं नाव (app label) **Nova Hacking** (strings.xml + build.gradle), लोगो (adaptive icon + legacy mipmaps), APK फाइलचं नाव `nova-hacking_...apk`, workflow मध्ये manual trigger.
- बिल्ड workflow: `.github/workflows/debug_build.yml` — variants `apt-android-7` (Android 7+) आणि `apt-android-5` (Android 5/6); प्रत्येकात universal + arm64-v8a + armeabi-v7a + x86_64 + x86 APK. Termux चा अधिकृत bootstrap zip ग्रॅडल आपोआप डाउनलोड करतो.
- Actions: https://github.com/usagaminghubcom-oss/rt-terminal-android/actions

## APK मिळाल्यावर

1. Actions → Build run → Artifacts मधून `nova-hacking_..._arm64-v8a.apk` (किंवा universal) डाउनलोड कर.
2. "Install unknown apps" चालू करून APK इन्स्टॉल कर.
3. पहिल्यांदा उघडल्यावर bootstrap इन्स्टॉल होतो (~1-2 मिनिटं), मग नेहमीचं Termux: bash, pkg/apt, python, node, git, nano/vim, ssh, curl, ffmpeg — सगळं Termux सारखंच.

टीप: हा GitHub debug build आहे (Termux च्या public test key ने signed). पुढे स्वतःची release key बनवून release APK काढू.

## Kali Linux वर (root नको)

```
pkg update && pkg upgrade -y
pkg install proot-distro -y
proot-distro install kalilinux/kali-rolling --name kali
proot-distro login kali
```

Kali च्या आत: `apt update && apt install -y nmap` (किंवा हवे ते tools).

- arm64 फोनवर Kali arm64 चालतं; 32-bit फोनवर Termux चालतं पण Kali साठी 64-bit हवा.
- **खरी मर्यादा**: Kali NetHunter (kernel/ROM, root, Wi-Fi monitor mode) सगळ्या फोनवर येत नाही — त्याला root आणि supported device लागतो. proot Kali मात्र root शिवाय बहुतेक फोनवर चालतं आणि nmap/sqlmap/metasploit सारखे tools चालतात.
- Android 12+ वर लांब प्रोसेस मारू शकतो — battery optimization बंद ठेवायची.

## अजून बाकी

- बिल्ड पूर्ण झाल्यावर APK फोनवर टेस्ट (bootstrap, pkg update, Kali install).
- स्वतःची release signing key + release workflow.
- स्वतःचं package id (com.novahacking) हवं असेल तर bootstrap zip पुन्हा बिल्ड करावं लागतं (termux-packages) — मोठं काम; सध्या com.termux वर चालतं.
- पहिल्या उघडणीचा इशारा / Kali setup स्क्रिप्ट ॲपमध्ये जोडणं.
- GPLv3: Termux चा source वापरला आहे — source public ठेवणं व license नोटिस ठेवणं बंधनकारक.

Made by Rohan Thakare.
