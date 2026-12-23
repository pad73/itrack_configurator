# I-Track – phone version (plan, 16 Nov 2026)

Status: **idea + approved mockup, nothing built yet.** Current program step: 94 (web/HTML version).

## Decision
- **Phone = viewer** (look, check, show, share). Designing a whole layout on a phone is too cramped (user agrees).
- **Tablet = possible full version later** (same screen principles, enough room to build).
- **PC = main design tool** (as today).
- Full editing on phone only if the user later decides it is really needed after trying the viewer.

## Principles
1. **The plan always fills the whole screen.** Everything else floats over it.
2. **All floating menus and sheets are see-through** (about 40–60 % opacity) so the working area stays visible.
   - They turn **solid only while touched** (finger on the sheet) or when the ☰ menu is open; fade back right after.
   - Same idea could later be used on PC for the floating „Selected part“ panel (offered, not decided).
3. **Only one panel open at a time.**
4. **Held sideways:** bars shrink into corners, almost the whole screen is plan.

## Viewer screens (approved mockup)
1. **Open a scene** – thin see-through top bar: ☰ · scene name · 3D · ≡ (bill) · ⤴ (share). One-line see-through sheet at the bottom: „16 parts · 1 assembly · Bill ▸“.
2. **Tap a part** – part highlighted, sheet shows what it is (code, type, radius/angle, Z, gradient). No buttons in the way.
3. **Swipe the sheet up** – parts bill with quantities and total price (real price from pricelist.csv). Solid while touched.
4. **3D view** – same bars; one finger rotate, two fingers zoom/move; „2D“ goes back.
5. **Landscape** – bars in corners.
6. **☰ menu** (solid, closes after a choice): Open scene · Share/send · Print/PDF · Layers on/off · Labels on/off · Language · note „Editing: on PC or tablet“.

## Touch gestures (viewer)
- Two fingers: zoom / move view. Tap: part info. Double tap: zoom to part.
- 3D: one finger rotate, two fingers zoom/move.

## Ideas kept for a possible full (tablet) version – from the first mockup
- **Auto-hiding top bar:** thin strip or pull tab; swipe down from top = full toolbar (undo, redo, save, open, grid, snap, layers, Z, 3D, print, bill, labels on/off); hides again after use.
- **Bottom sheet with 3 heights** (small one line / half / full); sections as tabs (Slope, Ends, Track bed, Assembly…); tapping the plan shrinks it.
- **Floating menu next to the selected part** (rotate, mirror, link, delete, more) with big finger-size buttons – see-through.
- **„+“ button** opens the part picker (side sheet when held sideways); tap a green free end to attach – building by tapping ends suits fingers.
- **Multi-select without Shift:** long press, or a „Select more“ toggle (☑) in the floating menu; Group from the sheet.
- Dragging a part moves the whole assembly (as on PC since step 94); Alt has no phone equivalent – a menu item would replace Alt+drag.
- **Labels** (S5+2SR+7, zlom %) shown only when zoomed in enough, or switched off with one button.
- Big windows (Connect free ends, Rondela, print) become full-screen pages.

## Limits / risks
- Phone upright: very little room – viewing fine, building tiring.
- Fingers less precise than a mouse (snapping helps).
- Cheaper phones are slower, mainly in 3D (see also: notebook speed depends on charger, GPU, screen resolution/scaling, refresh rate).

## Next steps (when the user says go)
1. Build the **viewer** into the program as a new step (detect phone/narrow screen, see-through bar + sheet, tap info, bill sheet, 3D toggle, ☰ menu, touch gestures). PC must be on with the Claude desktop app (files in the project folder).
2. Tests: viewer layout at phone size (e.g. 390×844 and 844×390), touch zoom/pan, tap selects and shows info, bill matches PC bill, overlays see-through / solid while touched, t_lang for new texts (CZ/EN/DE/FR).
3. User tries it on his phone; then decide about tablet/full editing.
