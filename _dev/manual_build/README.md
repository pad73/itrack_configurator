# Manual build (not part of the program)
- `gen.js`, `gen2.js`, `build.js` (+ `tc.js`): generate the demo layout `demo.itrack` (needs `_dev/scenes/scene01.itrack` as template for boards / Rondela).
- `shots.js LANG [names]`: screenshots from the running app (http://localhost:8772) into `raw/LANG/`.
- `post.py LANG`: crops, badges, icons → `manual/img/LANG/`.
- `content_LANG.py` + `build_manual.py LANG`: writes `manual/LANG/*.html`, `manual.css`, `manual.js`, `manual/demo/`.
- `chkman.js LANG`: checks broken images, dead links, text over images, horizontal scroll (widths 1400 / 700 / 390).
New language: copy `content_en.py` → `content_de.py`, translate, add the language to `LANGS` in `build_manual.py`, run shots/post/build/check with `de`.

## After a new CSV export (e.g. changed segment lengths)
- Strut spacing in the text (H0 / TT / N = half of the longest straight segment) is read from `data/itrack_data.csv` at build time (`[[SP:TT]]` placeholders) – just run `python3 build_manual.py en` (and other languages).
- Pictures that show spacing values: `right_expert` (Expert mode, all scales) and `right_sel` (H0 part) – retake with `node shots.js en right` + `python3 post.py en`.
