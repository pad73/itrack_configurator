# I-Track dev kit (for Claude in a new thread)

Not part of the program – do not upload `_dev/` to the web server.

| File | Use |
|---|---|
| `bump.py SRC DST OLD NEW` | copy the app to DST with every version mark changed OLD → NEW (js headers, css build, index.html `?v=`, tab title). `data/` is skipped – link or copy it back. |
| `chk.js APP` | syntax check (inline scripts + all `js/*.js`), exit 1 on error |
| `run_tests.sh APP [names]` | chk + local server (port 8772, env `ITRACK_PORT`) + Playwright tests; prints `FAIL:` count per test |
| `tests/*.js` | regression tests; scenes read from `../scenes/` (env `ITRACK_T` = folder that contains `scenes/`) |
| `scenes/*.itrack` | scene01 = testovaci_scena01, sc02/b/c/d = testovaci_scena02 variants, sc03 = testovaci_scena03 |

Setup in a fresh container: `npm i -g playwright && npx playwright install --with-deps chromium` (skip if already present).
State at step 94: all tests 0 FAIL (t94 = dragging any part moves the whole multi-chain assembly, Alt = own chain only, scene sc03u = user scene 3 chains; t91 = No collision on several beds, marquee + boards, quick clicks, ▶◀ mark, 30 clicks single piece in floating panel; t90 = collisions ignore hidden bed parts; t_lang = no Czech text in EN/DE/FR panels – run every step) (t88 = join button + track bed in Selected part, languages; t89 = track bed clipped at outer board edge, scene sc02v = sc02 with bed layer visible) (t86/t87 only print values: t86 = slope options on sc03 Assembly 1, t87 = one mouse click on Set in the floating panel must change 344).
