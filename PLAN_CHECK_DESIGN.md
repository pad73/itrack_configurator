# Plan check and Join ends – design (17 Nov 2026)

Status: built as a standalone program `databaze_kolejivo\rail_planner\` (catalogue track systems).
Not yet in the I-Track configurator. The logic modules are made to be moved there without change.

## Goal
Check a track plan against known model-railway rules and help join free ends with catalogue parts.
Rules and their limits follow public practice (NEM 102, NMRA, J. Armstrong, J. Allen) as summarised in
Trackplanner's public knowledge base (trackplanner.io/cs/knowledge/rules). Values are for H0 and scaled
by gauge (TT ×12/16.5 ≈ 0.73, N ×9/16.5, Z ×6.5/16.5).

## Modules (no UI inside – reusable in I-Track)
| File | Job |
|---|---|
| `js/core.js` | catalogue (axis CSV), parts, joints, heights, gradients, loop closing with joint play |
| `js/rules.js` | `checkPlan()` → list of findings `{key, rule, sev, ids, at, text}`; no drawing |
| `js/joinends.js` | `findFills(endA, endB)` → candidate chains of catalogue parts (1–3 parts) |
| `js/xtc.js` | XTrackCAD layout import |
| `js/ui.js`, `js/lang.js`, `css/rails.css` | the program's own look (I-Track style), Czech / English |

## UI (I-Track look: Arial 12 px, 28 px controls, accordion panels, floating panel)
- Toolbar: New, Open, Save, Undo, Redo, Fit | **Spojit konce** | **Kontrola (n)** | **Profil** | language.
- Left panel: catalogue (system select, filter All / Straight / Curve / Turnout, search), attach-by-end buttons.
- Plan: numbered dots at problems, problem parts tinted red / orange, free ends green, target ringed.
- Floating panel at the selected part: name + its warnings.
- Height profile strip (toggle): the selected run, gradients, problem spots marked.
- Right panel accordions: **Kontrola kolejiště** (list: Ukázat / Ignorovat / Proč?), Vybraný díl, Smyčky, Kusovník.
- Rules dialog (gear): joint play, max gradient, car length, turnout max slope, vehicle height, overhead wire, bed thickness, reset.
- Ignored warnings are saved in the plan file.
- No automatic rebuilding; only Join ends inserts parts (preview first, Next / Apply / Cancel).

## Rules (sev: E = error, W = warning, I = info)
| # | Rule | Limit (H0 → scaled) | Sev |
|---|---|---|---|
| 1 | Loop does not close with joint play | needs > joint play (default 0.5°) | E |
| 1b | Loop closed by joint play | ≤ joint play | I |
| 2 | Height step in a loop joint | > 1 mm | E |
| 3 | Ends lying on each other, not joined | ≤ 1 mm, opposite ±3° | W |
| 4 | Part placed twice | same part, same position ±0.5 mm / 0.5°, same height | E |
| 5 | S-curve without straight | straight < 1 car (240 mm) – W; < ½ car and radius < 600 mm – E; at turnouts max W; radius ≥ 600 mm at turnouts ignored | W/E |
| 6 | Turnout inside a ramp | ramp continues on ≥ 2 sides of the turnout (> 0.5 %) | W |
| 7 | Curvature jump on a slope | joint in a ramp ≥ 1 %, curvature jump ≥ 1.5·10⁻³ 1/cm (H0) or opposite curves | W |
| 8 | Gradient too steep | effective gradient = gradient + 32 / radius[inch] (H0) > max (2.5 %) – W; ≥ 4 % – E | W/E |
| 9 | Up → down without level piece | level < 2 cars (480 mm) – W; direct change – E | W/E |
| 10 | Too low clearance / collision | crossing tracks: height difference < vehicle height (NEM 102 H0 59 mm, 65 with wire) + bed 10 mm – E; same level – E (collision) | E |

Own simplifications (documented, can be tuned later):
- S-curve severity uses straight length and radius, not the coupler offset formula.
- Straight length is summed only through plain straight parts; a turnout ends the walk.
- Turnouts are always level in this model, so rule 6 checks the ramp around the turnout.

## Join ends
1. Click Spojit konce, then end A, then end B.
2. Search: chains of 1–3 two-end catalogue parts from the systems of the neighbouring parts, both orientations.
3. Same assembly: the chain must close with joint play (solver). Height difference → equal gradient on the chain.
4. Different assemblies: the chain starts at A, the assembly of B is moved onto the chain's end (precise joint).
5. Candidates sorted by fewest parts, then smallest bending; preview dashed; Next / Apply / Cancel.

## Moving into I-Track later
- Copy `rules.js` and `joinends.js`; write a thin adapter from I-Track's segments to `{parts, ends, z, curvature}`.
- Add the toolbar buttons and the right-panel section using I-Track's existing CSS classes.

## Added 17 Nov 2026 (ideas from AnyRail 7 docs)
| Tool | How it works |
|---|---|
| Flex track | Catalogue button "Flexi kolej"; shape in Selected part: straight (length), curve (radius, angle, side), easement (clothoid to radius R over angle). Each flex part has its own definition (saved in the plan). Can take a gradient (rail length kept, plan shortened). |
| Flex in Join ends | Last option in the list: a smooth curve (biarc – two arcs with a common tangent, split chosen for the largest smallest radius) fitting both ends exactly; height difference → equal gradient. |
| Smooth slope A→B | Selected part A, enter the height at the far end of B, click B. Even gradient over all plain parts on the route (also through turnouts, which stay level); A keeps its height. |
| Mirror assembly | Left ↔ right: turnouts swap to their mirror part in the catalogue, curves are turned round, flex shapes mirrored. Refused if a part has no mirror counterpart. |
| Track type | standard / hidden (dashed, tunnel) / bridge (clearance uses bridge construction height, default 5 mm, instead of track bed) / embankment. |
| Insulated joints | "Izolovat konce" toggles insulation at the selected part's joints (red bars in the plan); counted in the parts list (2 joiners per joint). |

New rules:
| # | Rule | Limit | Sev |
|---|---|---|---|
| 11 | Flex bent too tight | radius < minimum (H0 360 mm, scaled; editable) | E |
| 11b | Flex longer than one piece | > piece length (default 900 mm, editable) | W |
| 12 | Reverse loop (2-rail) | rail polarity graph has an odd cycle (route inside a part and joint both swap sides) | W |
| 12b | Reverse loop insulated at one joint only | 1 insulated joint | W |
| 12c | Reverse loop insulated | ≥ 2 insulated joints – needs auto-reverser, section longer than the train | I |
Märklin plans (3-rail AC, more than half of the catalogue parts) skip rule 12.

Parts list: flex shown as total length and number of stock pieces; insulated rail joiners counted.
Not done (possible later): dragging flex control points with the mouse, glue/lock, highlight same parts.

## Added 17 Nov 2026 evening (AnyRail manual: working with track, connections, endpoints, settings)
| Tool | How it works |
|---|---|
| Selection | Ctrl+click add/remove, Shift+drag on empty space = box, double-click = run between turnouts, triple-click = whole assembly, Ctrl+A = all. Drag moves all touched assemblies. |
| Copy / paste | Ctrl+C / Ctrl+V (also buttons): parts, inner joints, loop closures, gradients, track types, flex shapes; pasted 60 mm aside, again and again. |
| Several parts | Delete, rotate ±15° around the common centre, mirror each assembly. |
| Joint (click on it) | Disconnect (stays open – automatic joining ignores it until you join it again by Shift+click or drag), insulate, lock height; shows x, y, direction, height. |
| Free end (click on it) | Type exact x, y, direction → the whole assembly moves there; lock height. |
| Locked height | Gradient, height and smooth-slope changes that would move a locked point are undone with a message. |
| M key | The part just added moves to the next free end of the part it hangs on (e.g. turnout straight ↔ diverging). |
| Parts list | Length per part type, total length in metres, export to CSV (semicolon, UTF-8 BOM for Excel). |

New rules:
| # | Rule | Limit | Sev |
|---|---|---|---|
| 13 | Curve radius tiers (catalogue parts) | red / orange / yellow limits, all off by default (catalogue curves suit the maker's vehicles) | E / W / I |
| 14 | Track system change without transition | parts of different libraries, same gauge, joined | W |
| 15 | Parallel tracks too close | NEM 112 open line: Z 19, N 25, TT 34, H0 46, S 63, 0 89, I 125 mm; parallel within 2°, over ≥ 40 mm; parts next to each other or sharing a neighbour are skipped | W |

## Added 17 Nov 2026 late (continuation)
| Tool | How it works |
|---|---|
| Flex: drag the end | Drag the free end of a flex part with the mouse: circular arc tangent at the fixed end through the mouse point; Shift = straight along the fixed end. Drop near another free end (green ring) → exact biarc and joined (loop closure or one assembly). Works for both ends; the fixed end never moves. |
| Parallel track | Selected run of 2-end parts (one part or a selection): flex track at a given spacing (default NEM 112), left or right of the run's direction, heights copied, pieces joined to each other. |
| Glue | Locks position of a part's assembly: no dragging, rotating, placing; delete and editing still allowed. Grey dot in the plan. |
| Same parts | Selects all parts of the same catalogue number (all flex pieces for flex). |
| Slope from a point | Free end or joint: gradient % climbing away from that point over the run up to the next turnout; the point keeps its height; locked heights respected. |

## Track spacing by radius (NEM 112, edition 2024)
- Straight: open line Z 19 / N 25 / TT 34 / H0 46 / S 63 / 0 89 mm; stations Z 21 / N 28 / TT 38 / H0 52 / S 71 / 0 103 mm (setting "Station spacing").
- Curves: table by radius of the inner track and vehicle group A / B / C (NEM 301), linear interpolation between rows; below the smallest listed radius the first value is used; never less than the straight value.
  TT example (A/B/C): R350 36/40/43, R400 35/38/41, R500 34/36/38, R600 34/34/36, R800+ 34.
  H0 example: R400 53/59/–, R500 50/55/59, R600 48/52/55, R800 46/48/50, R1200+ 46.
- The check uses the smaller radius of the two neighbouring tracks; the Parallel track tool proposes the value for the smallest radius of the selected run.
- Setting "Spacing on straight" (optional) shifts all values by the same amount.

## Rails on I-Track segments (prototype, 17 Nov 2026)
Decisions: segments are the master; rails are laid into them automatically; corridor tolerance from widths (needed only for other brands / flex); turnout segments left out for now.
Finding: I-Track segments are built on one rail system per scale – TT Tillig (R 267/310/353/396, G1–G4), H0 Roco Line code 83 (R2–R6, R10, R20; 230/115/57.5/119/920), Märklin C-track (all radii and straights), N: I-Track radii 194.6 / 228.2 / 261.8 / 295.4 (2-track pairs 194.6/228.2, 261.8/295.4) = Fleischmann N (XTrackCAD N-fl, 22221–22224, all 30°) → default for N; N straights 220/440/880 match no library (combinations).
- `js/railseg.js` part 1 (pure, for I-Track): `RailSeg.lanes(pose, parts)` from `TrackCore.layout` (one lane per track; 2-track curves from the radii in the name, 2-track straights from the scale's lane spacing), `chains()` (lanes joined end to end within 0.6 mm), `lay()` (runs of equal geometry; straights: fewest catalogue pieces over the whole run across segment joints, else one cut piece; curves: same radius ±0.6 mm, angles summed exactly, else flex; leftover ≤ 1 mm = joint play), `chainAt()`.
- Part 2 (this program): `railsFromItrack(scene, lib)` places the pieces as joined rail parts (each rail starts where the previous one really ends), heights from the segments, then all rail rules run. Cut piece = counted as one whole catalogue rail with a note "cut n×".
- UI: toolbar "I-Track scéna" (opens .itrack), panel "Koleje na segmentech I-Track": track system (default by scale), "Položit znovu", stats (rails, cut, flex, rail joints within 5 mm of a segment joint, skipped turnout segments, largest deviation from the axis). Segments drawn as grey outlines under the rails (turnout plates orange).
- Needs `../../1_itrack_full_split/js/trackcore.js` (read directly from the I-Track folder) and `data/itrack_segments.js` (copy of the segment rows of itrack_data.csv).
Results: TT oval (1- and 2-track) closes exactly, no findings, deviation ≤ 0.01 mm; H0 test scenes deviation ≤ 0.5 mm; the rail check found real design issues (S-curve without straight, grade changes) in the test scenes.
Open: turnout segments (which rail turnouts fit the plates), preference "exact with many short pieces" vs "fewer pieces + one cut", rails into I-Track itself (layer + bill).

### Update 18 Nov 2026
- Rail joints do not need to meet segment joints. Straight runs (across segment joints) are filled with whole catalogue rails whose total is within ±2 mm of the run; fewest pieces; among those the one keeping the running difference of the track closest to zero. A cut piece only when no combination fits within ±2 mm.
  Examples: TT 444 = 166+166+57+57 (446), 888 = 5×166+57 (887); H0 460 = 2×230; N 220 = 104.2+50+33.6+33.6.
- N default system: Fleischmann N (all four I-Track N radii at 30°).
- Results: TT oval 24 rails (was 32), closes, deviation ≤ 1 mm; H0 scene ≤ 1.9 mm.

- Turnout segments (only in H0): rails over them are rare; postponed by decision of 18 Nov 2026. They stay without rails and are listed in the panel.
