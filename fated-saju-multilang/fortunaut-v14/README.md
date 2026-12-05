# Fortunaut v14 source

This folder holds the source of the v14 build (published 2026-12-05). It is newer than the older `src/` build at the repository root. Continue work here.

- `fortunaut/`: the app source (`index.html`, 27 language packs in `i18n/`, images)
- `i18n-src/`: translation dictionaries for 11 languages
- `tools/`: bundle, syntax check, translation build and browser tests
- `작업계획.md`, `수정내역.md`, `로그인-설정-안내.md`: work plan, change log and login setup guide

Common commands (run inside this folder; Node.js 22+):

| Task | Command |
|---|---|
| Syntax check | `node tools/syncheck.js fortunaut` |
| Bundle for publishing | `node tools/bundle.js fortunaut ../app` |
| Language pack check | `node tools/pack-parity.js fortunaut <lang>` |

Browser tests (`tools/cdp.js`) run on Playwright's Chromium (`npm i playwright && npx playwright install chromium` on a new machine). Set `CDP_BROWSER=msedge` to use an installed Edge, or `CDP_EXECUTABLE=<path>` for a specific browser. Without Playwright the driver falls back to headless Edge on Windows. Example: `node tools/r7-test.js fortunaut <out> ko 375x812`. Planning and market research documents are kept out of this public repository on purpose.
