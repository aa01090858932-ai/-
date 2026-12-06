# Burmese review list (machine translation, 2026-12-06)

The file to review is `i18n-src/my.json`: {English: Burmese}, 1,108 entries (1,083 sentences + 25 patterns with {0}/{1} slots).
The other Burmese text in the app (menus, buttons, zodiac, elements) is in `fortunaut/i18n/my.js` and in `index.html` and was written earlier.

Please check first (the translators were unsure of these):

| Area | What to check | Example |
|---|---|---|
| Numbers | The new sentences use 0–9; my.js uses ၀–၉ in prose. Pick one. | `4 လ 16 ရက်` |
| Tarot | 22 card names are new Burmese renderings | The Fool → အရူး, The Emperor → ဧကရာဇ် |
| Chinese terms | Transliterations of stems, Zi Wei stars, scholars; zhi/chong/xing/hai/po | Zi Wei palaces use နန်း (Life Palace → ဘဝနန်း) |
| Coined words | hexagram, yellow/black-path day, kongwang, solar terms, taels | မျဉ်းခြောက်ပုံ, ဟင်းလင်း |
| Japanese names | Rokuyo days, Nine Star names, sukuyo mansions, temple names | Taian, Butsumetsu, Tenchūsatsu → တန်ချူးဆဆု |
| Korean terms | pudu, ohaengjeom, wonjin, samjae years (hangul kept + Burmese reading) | 누울삼재 (နေဆမ်ဂျယ်) |
| Western zodiac | Traditional Burmese sign names (မိဿ … မိန်) | ♉ Taurus |
| Loose words | "brewing", "apps" (rendered as ဖုန်း) | |

Tone rules: everyday polite Burmese with ပါ, no slang, no Latin-script loanwords except brand names.
To apply fixes: edit `i18n-src/my.json`, then `node tools/build-xt.js . my --partial`.

Machine checks (2026-12-06): {0}/{1} slots all match the English, HTML tags all match, no empty entries, digits are 0–9 everywhere (no ၀–၉ mixed in).
36 sentences keep Latin-script words (mostly Vietnamese names such as Tử vi, Tết, Xăm Quan Âm, and Sanskrit terms such as Shukla paksha): see `latin-words.md` for the list of 48 words.
