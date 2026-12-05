# Brief: full translation of one Fortunaut language

Fortunaut is a single-page web app about traditional Asian fortune-telling (Korean saju, Chinese bazi, Japanese omikuji, Vietnamese tử vi, Burmese mahabote, Thai, Indian, Filipino methods…). Users collect a passport stamp per country. Tone: warm, short, plain, friendly; entertainment and culture, never medical/financial advice. Follow the English meaning closely; do not add or drop facts.

Work dir (all paths below are relative to it): the folder that contains `fortunaut/`, `i18n-src/`, `tools/`.

## You produce two files for language `<L>` (code given in your prompt)

### 1. `fortunaut/i18n/<L>.js` — the full UI pack
- Translate `fortunaut/i18n/en.js` completely. Keep every key, value type, array length, and every function's parameters and logic; translate only the human-readable strings inside.
- Header like `fortunaut/i18n/fr.js` (the finished French pack is your worked example — compare structure line by line): a comment, then `I18N.<L>={ full:true, htmlLang:'<L>', ...`.
- Template literals and functions: keep `${...}` expressions exactly; reorder words around them as the language needs.
- Keep Chinese characters, hanja/kanji, emoji, HTML tags, `\n`, and proper nouns (Fortunaut, Kakao, LINE…). Romanized method names may stay with a short local gloss where en.js has one.
- Check: `node tools/pack-parity.js fortunaut <L>` must report 0 issues.

### 2. `i18n-src/<L>.json` — the sentence dictionary
- A JSON object `{ "<English>": "<translation>", ... }` covering every string in `i18n-src/nm-en.json` (array, ~1,392 strings) and every pattern in `i18n-src/nm-dyn.json` (array, 25 patterns with `{0}`, `{1}`… placeholders). `i18n-src/fr.json` is the worked example.
- Keys must be the English text exactly as in those files (copy them programmatically — write a small node script that reads the arrays and your translations, so no key is mistyped). Keep every `{n}` placeholder and every HTML tag in the translation.
- Placeholder grammar: some placeholders receive words that are themselves translated through this same dictionary. Choose forms that read naturally in the slot:
  - `early {0} to early {1}, by solar terms` receives month names (e.g. "February") — pick the month-name form that fits the pattern (for inflected languages, the case the preposition needs; translate the standalone month-name entries in the case that fits this pattern).
  - `Born in the Zi hour (23:00–01:00), so the lunar date of the {0} day was used…` receives "next" or "previous" — translate those two entries so they read correctly in that slot.
  - Season, direction and element words (spring, east, Wood…) also fill slots; keep them short nouns.
- Check: `node tools/build-xt.js . <L>` must print `missing 0` and `bad placeholders 0`. It writes `fortunaut/i18n/x-<L>.js` (generated, do not hand-edit).

## Rules
- Do NOT edit `fortunaut/index.html`, other languages' files, or anything in `tools/`. The lead wires the script tags afterwards.
- Write big files in several appends rather than one giant write if that is easier; validate JSON with node at the end.
- PowerShell 5.1 is the shell: it drops empty-string arguments and mangles `$` and backticks in inline code — put any script in a .js file and run `node file.js`.
- When done, report in under 120 words: both check outputs (pasted), counts, any strings you were unsure of.
