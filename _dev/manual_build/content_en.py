# English manual content. Each page: (file, part, title, html)
def fig(src, cap, w=None):
    st = f' style="width:min(100%,{w}px)"' if w else ''
    return f'<figure><a href="../img/en/{src}" target="_blank"><img src="../img/en/{src}" alt="{cap}"{st}></a><figcaption>{cap}</figcaption></figure>'

def figs(*items):
    return '<div class="figrow">' + ''.join(fig(*i) for i in items) + '</div>'

def ic(n):
    return f'<img class="ic" src="../img/en/ic/{n}.png" alt="">'

def note(t, kind='tip'):
    return f'<div class="note {kind}">{t}</div>'

L = {}
L['ui'] = dict(title='I-Track Configurator – Manual', home='Contents', prev='Previous', next='Next',
               part=['Part 1 – Welcome', 'Part 2 – Manual', 'Part 3 – Technical information'],
               printall='Print the whole manual', menu='Menu', lang='Language',
               intro='This manual describes the current version of the I-Track Configurator. It has three parts: a short welcome letter, the manual itself (one topic per page) and technical information with the rules the program uses.',
               demo='Download the demo layout (.itrack)')

P = []
# ---------------- Part 1 ----------------
P.append(('p1-dear-user.html', 0, 'Dear user', '''
<p>I-Track Configurator helps you design the base construction of your model railway and the raised tracks above it, and gives you a complete, checked parts list ready to order. You don’t need to be an engineer to use it. You only need to understand one main idea.</p>
<h2>The main idea: every object has a place and a height</h2>
<p>On the screen you see your layout from above, like a floor plan. But your layout is three-dimensional: base frames stand on the floor, Baseboards lie on the frames, struts stand on the Baseboards, and the tracks run on the struts, sometimes rising, sometimes descending, sometimes crossing above one another.</p>
<p>That’s why the program describes every object by:</p>
<ul><li>its position in the plan (where it is when you look from above), and</li>
<li>its height Z, the height of its bottom surface above the floor, in centimetres.</li></ul>
<p>The top surface of an object is simply its Z plus its thickness. A base frame 66 cm high standing on the floor has Z = 0 cm and its top is at 66 cm. A Baseboard lying on that frame therefore has Z = 66 cm, and with a thickness of 6 cm its top is at 72 cm.</p>
<p>Think of it like building a house: floor, then walls, then the roof. In I-Track it’s floor → base frames → Baseboards → struts → tracks. Each layer sits on the top surface of the one below it.</p>
<h2>How the program helps you with heights</h2>
<p>You rarely need to type heights yourself:</p>
<ul><li><b>Placing parts:</b> choose a part in the left panel, click “+”, then click in the drawing. The part is automatically placed on top of the highest object under it. On empty floor it gets Z = 0. The label at the cursor tells you in advance where it will land.</li>
<li><b>“Place on top of…”:</b> select an object, click this button (next to the Z field), then click the target. The selected object moves up or down so that it sits exactly on the target’s top surface.</li>
<li><b>“Z?”:</b> click this button and then any edge in the drawing. You’ll see the top surface height of every object at that point.</li>
<li>The <b>Z field</b> in the toolbar always shows the bottom height of the selected object. You can type a value there whenever you want full control. Your typed value always wins.</li></ul>
<h2>Raised tracks</h2>
<p>A track starts at its fixed point, usually an Entry segment lying on a Baseboard. From there, the track continues part by part. The slope is given in percent, measured away from the fixed point: + means climbing, − means descending. The program calculates the height of every part and the struts needed under it, from the Baseboard below up to the track, automatically.</p>
<p>Changes of slope between two parts (kinks) are checked. In Standard mode a convex kink (∧) may be at most 1 % and a concave kink (∨) at most 2 %. Expert mode allows experienced users to set their own limits and use cut parts.</p>
<h2>What you see is decided by height</h2>
<p>In the drawing, a higher object always covers a lower one. If two tracks cross, the upper one is drawn on top, exactly as in reality. The 3D view shows your layout from any angle, so you can check that everything sits where you expect.</p>
<h2>From design to order</h2>
<p>While you work, the Checks panel watches your design: collisions, missing supports, struts without a Baseboard beneath them, kinks that are too steep. When you’re finished, open the parts bill. It lists every part with quantities and prices, and marks any part that has a problem. Print it together with the plan with grid (letters and numbers mark 10 × 10 cm squares, A1 is the bottom-left corner) and the Project check page. Whoever receives your order can then see at once whether everything is correct.</p>
<h2>In short</h2>
<p>Look from above, think in heights. Every object stands on something: the floor, a frame, a Baseboard or a strut. The program keeps track of these heights for you, checks that everything fits together, and turns your design into a reliable list of parts.</p>
<p><b>Enjoy building your layout!</b></p>
'''))

# ---------------- Part 2 ----------------
P.append(('m01-demo.html', 1, 'The demo layout', f'''
<p>All pictures in this manual come from one demo layout. You can open it in the program (<b>Load</b> in the top bar) and try every step yourself: <a class="dl" href="../demo/I-Track_demo.itrack" download>I-Track_demo.itrack</a>.</p>
{fig('plan_demo.png','Demo layout in the plan view (H0, six Baseboards 120 × 100 cm, total 360 × 200 cm)')}
<h2>What the demo contains</h2>
<table class="t"><tr><th>Assembly</th><th>Where</th><th>What it shows</th></tr>
<tr><td><b>Main line</b></td><td>front row of Baseboards</td><td>Double-track oval (curved segments R 358/419.6, straight segments) on S1 struts; one straight segment with a 15° turnout (hct9655dy). With track bed (dark).</td></tr>
<tr><td><b>Rondela</b></td><td>back right Baseboard</td><td>Ready-made Rondela kit (base circle 1.5 turns + 2 extension rings, R 358): from the Baseboard up to about 42 cm above it.</td></tr>
<tr><td><b>Upper line</b></td><td>from the Rondela exit to the left</td><td>Climbs at 2.2 %, turns with R 419.6 and crosses over the Main line (clearance check), ends with a Z end cap.</td></tr>
<tr><td><b>Ramp</b></td><td>back left</td><td>Entry segment lying on the Baseboard, gradient 2.95 %, Exit segment back to level.</td></tr></table>
{fig('3d_iso.png','The same layout in the 3D view')}
<p>Only the Main line has track bed, the other assemblies are without it, so you can see both variants. The demo has no errors. The Checks list only shows warnings that are expected: the two crossings (check the clearance) and the gradient of the Rondela, which is fixed by the product.</p>
'''))

P.append(('m02-window.html', 1, 'Program window', f'''
{fig('window.png','Program window with the demo layout')}
<table class="t num"><tr><th>#</th><th>Area</th><th>Content</th></tr>
<tr><td>1</td><td>Header</td><td><b>Parts bill</b>, <b>Print</b>, <b>Manual</b>, dark / light appearance, language (CZ, EN, DE, FR). ⏱ Performance shows how long the drawing takes.</td></tr>
<tr><td>2</td><td>Left panel – Base structure</td><td>Layers, Baseboards, Rondela, Base frames, Summary, Notes, Checks.</td></tr>
<tr><td>3</td><td>Top bar, row 1</td><td>Project and view: undo, project name, scale, files, zoom, measuring, 3D.</td></tr>
<tr><td>4</td><td>Top bar, row 2</td><td>Tools for the selection: snapping, grid, groups, layer, height Z, Place on top of…</td></tr>
<tr><td>5</td><td>Drawing (plan)</td><td>The layout seen from above. Higher objects cover lower ones.</td></tr>
<tr><td>6</td><td>Right panel – Elevated tracks</td><td>Tracks (adding parts), Track bed, Selected part, Expert mode.</td></tr>
<tr><td>7</td><td>Checks</td><td>Errors, warnings and information; the number shows how many.</td></tr>
<tr><td>8</td><td>Legend</td><td>Colours of the track parts in the drawing.</td></tr></table>
<h2>Panels</h2>
<p>Sections open and close by clicking their title. The pin button keeps a panel open; an unpinned panel hides at the edge and slides out when the mouse comes near.</p>
<h2>Top bar</h2>
<table class="t icons">
<tr><td>{ic('undo')}{ic('redo')}</td><td>Undo / Redo (Ctrl+Z / Ctrl+Y) – for Baseboards and tracks together.</td></tr>
<tr><td>{ic('new')}</td><td>New project. Next to it: project name and <b>Scale</b> (shared by Baseboards and tracks; All = parts of all scales).</td></tr>
<tr><td>{ic('load')}{ic('save')}</td><td>Load / Save the project (.itrack file).</td></tr>
<tr><td>{ic('impasm')}{ic('expasm')}</td><td>Import / Export an assembly (one track assembly as a file, e.g. to reuse it in another project).</td></tr>
<tr><td>{ic('fit')}{ic('area')}</td><td>Whole layout / Work area – zoom to fit.</td></tr>
<tr><td>{ic('mz')}</td><td>Measure Z – top surfaces and clearance between two parts (see <a href="m14-3d.html">3D view and measuring</a>).</td></tr>
<tr><td>{ic('zq')}</td><td>Z? – top surface heights of all objects at a point on an edge.</td></tr>
<tr><td>{ic('mxy')}</td><td>2D approximate measurement of distances in the plan.</td></tr>
<tr><td>{ic('selwin')}</td><td>Floating panel “Selected part” – open or close.</td></tr>
<tr><td>{ic('3d')}</td><td>Switch between the plan (2D) and the 3D view.</td></tr>
<tr><td>{ic('snap')}{ic('grid')}</td><td>Snap to corners and edges; use the movement grid (step in cm next to it).</td></tr>
<tr><td>{ic('group')}{ic('ungroup')}</td><td>Group / Ungroup the selected objects.</td></tr>
<tr><td>{ic('manip')}{ic('selall')}{ic('selnone')}</td><td>Manipulate the entire selection; Select all; Clear selection.</td></tr>
<tr><td>{ic('color')}</td><td>Colour of the selected parts (not for tracks – they use the colour of their layer).</td></tr>
<tr><td>{ic('placeon')}</td><td>Layer and height Z of the selection, and <b>Place on top of…</b> (Alt+Z).</td></tr>
</table>
{note('For a selected track part the Z field shows the top surface of the track and is read only. Change track heights in the right panel (Selected part → Slope).')}
'''))

P.append(('m03-quick-start.html', 1, 'Quick start', f'''
<p>A first small layout in ten steps. Details are on the following pages.</p>
<ol class="steps">
<li>Choose the <b>Scale</b> in the top bar (e.g. H0).</li>
<li>In the left panel open <b>Base frames</b>, choose a frame and click <b>＋</b>, then click into the drawing.</li>
<li>Open <b>Baseboards</b>, choose the matching Baseboard, click <b>＋</b> and click onto the frame. The Baseboard lands on the top of the frame by itself (Z = 66 cm).</li>
<li>In the right panel, section <b>Tracks</b>, choose the version (single-track / double-track), the part type and the part.</li>
<li>Click <b>＋</b> and click on the Baseboard. The first part is the <b>fixed point</b> of the new assembly.</li>
<li>Add further parts: click <b>＋</b> again and click a green free end (Enter = the preselected end).</li>
<li>For a climb start with an <b>Entry segment</b>, set the gradient in <b>Selected part → Slope</b> and finish with an <b>Exit segment</b>.</li>
<li>Watch the struts appear under the track and the <b>Checks</b> section in the left panel.</li>
<li>Look at the result in <b>3D</b>.</li>
<li>Open <b>Parts bill</b>, then <b>Print</b>; save the project with {ic('save')}.</li></ol>
{fig('addmode.png','After ＋ the free ends are shown as green points; click one to attach the part')}
'''))

P.append(('m04-baseboards.html', 1, 'Baseboards and base frames', f'''
{figs(('left_baseboards.png','Section Baseboards',260),('left_frames.png','Section Base frames',260))}
<h2>Adding</h2>
<ul><li>Choose the Baseboard in the list (filters <b>Baseboard type</b> and <b>Length</b> make the list shorter) and click <b>＋</b>. The outline follows the cursor; a click places it on the top of the highest visible Baseboard or frame under it, otherwise on the floor (Z = 0). Enter places it the old way, Esc cancels.</li>
<li>Base frames and other parts are added the same way in <b>Base frames</b>.</li>
<li>Baseboards snap to corners and edges of other Baseboards when <b>Snap to corners and edges</b> is on.</li></ul>
<h2>Height</h2>
<p>The Z field in the top bar is the height of the bottom surface. A Baseboard on a 66 cm frame has Z = 66 cm and its top at 72 cm (6 cm thick). <b>Place on top of…</b> moves the selection onto the top of the object you click next.</p>
<h2>Support and joining</h2>
<ul><li><b>Support baseboard</b> adds SA struts under a Baseboard that has no frame.</li>
<li><b>Join baseboard</b> screws a small Baseboard without its own support to a neighbouring supported Baseboard. The joined Baseboard shows a chain symbol.</li>
<li>A Baseboard on the floor (Z = 0) counts as supported.</li></ul>
<h2>Baseboard with hidden station</h2>
<p>Tracks may not go inside a hidden station (collision); only track bed pieces may lie on its inner floor.</p>
<h2>Summary and work area</h2>
<p>The <b>Summary</b> section shows the size, the price (including track parts and struts) and the number of parts; you can enter your budget. The dashed rectangle is the <b>work area</b> (room); parts outside it are reported in the project check.</p>
{fig('left_summary.png','Section Summary',260)}
'''))

P.append(('m05-layers.html', 1, 'Layers', f'''
{fig('left_layers.png','Section Layers',260)}
<p>Every object lies on a layer. The columns are: active layer for new objects, visibility, lock, labels, transparency (0–100 %).</p>
<ul><li>The layers <b>tracks</b> and <b>tracks – floor 2</b> are track layers; a floor above an assembly goes to floor 2.</li>
<li><b>+ Add layer</b> adds a layer that can hold Baseboards, base frames, other parts and tracks.</li>
<li>Double-click a name to rename a layer; click the colour square to change its colour. Straight and curved track segments are drawn in the colour of their layer.</li>
<li>On a locked layer parts cannot be selected or moved; a click selects the Baseboard underneath.</li>
<li>Drag the handle ⋮ to change the order. <b>plan</b> and <b>room</b> stay at the bottom and cannot be deleted.</li>
<li>The layer of the selection is changed in the top bar (row 2).</li></ul>
'''))

P.append(('m06-tracks.html', 1, 'Track segments and assemblies', f'''
{fig('right_tracks.png','Section Tracks in the right panel',260)}
<h2>Adding a part – first WHAT, then WHERE</h2>
<ol><li>Choose the <b>Version</b> (single-track / double-track), the <b>Part type</b> and the part.</li>
<li>Click <b>＋</b>. Free ends are shown as green points.</li>
<li>Click a green end to attach the part (Enter = the preselected end). A click into empty space places the part freely, above a Baseboard on its top surface. Esc cancels.</li></ol>
<p>After inserting, the panel stays ready so you can attach further parts straight away.</p>
<h2>Part types</h2>
<table class="t"><tr><th>Type</th><th>Use</th></tr>
<tr><td>Straight segment</td><td>Straight track, lengths 92 / 46 / 23 / 11.5 / 5.75 cm (H0). Some have a turnout (marked “with turnout 15°”).</td></tr>
<tr><td>Curved segment</td><td>Curves R 358 … 888 mm, 5° … 60°; double-track curves have both radii in the name.</td></tr>
<tr><td>Entry segment</td><td>A wedge lying on the Baseboard that starts a climb (or the end of a descent).</td></tr>
<tr><td>Exit segment</td><td>Brings a climb back to level; stands on exit struts.</td></tr>
<tr><td>Connecting / reducing segment, Connecting segment</td><td>Connect a track to a Baseboard edge or change between single and double track.</td></tr></table>
<p>The ends of every part have a type (U or A); only matching ends join. Parts of different scales do not join.</p>
<h2>Assembly and fixed point</h2>
<p>Joined parts form an <b>assembly</b> with its own name (e.g. “Main line”). The first part is the <b>fixed point</b>: it keeps its height, and the gradient is measured away from it. Dragging any part moves the whole assembly (Alt = only its own chain).</p>
{fig('palette.png','Palette of the selected part',380)}
<h2>Palette</h2>
<p>A small palette appears next to a selected part: add the same part (Ctrl+D), duplicate the assembly (Ctrl+Shift+D), delete (Delete), rotate the assembly −15° / +15° (R), exact angle, mirror top ↔ bottom or left ↔ right, exact values (move and rotate), flip curve (F), align to the edge of the neighbouring part, <b>Attach to…</b>, detach from the previous part, split the assembly after this part, connect to a baseboard.</p>
'''))

P.append(('m07-selected.html', 1, 'Selected part', f'''
<p>Click a track part to select it. The section <b>Selected part</b> (right panel) shows its data and all tools for the part and its assembly. The same content can be opened as a movable floating panel {ic('selwin')}.</p>
{figs(('right_sel_a.png','Selected part – upper half',240),('right_sel_b.png','Selected part – lower half',240))}
<table class="t"><tr><th>Block</th><th>Content</th></tr>
<tr><td>Header</td><td>Part number (#45), catalogue number and name, assembly name, number of parts, fixed point, joint mode, top surface Z, first strut, max. strut spacing.</td></tr>
<tr><td>Slope</td><td>Applies to, Gradient [%], Set, Take from previous, Align to level, Rise of the whole climb, Calculate – see <a href="m09-slopes.html">Gradients and ramps</a>.</td></tr>
<tr><td>Strut ends</td><td>Z end cap (2 mm overhang, no railing) for the last strut of the part.</td></tr>
<tr><td>Connect ends</td><td>End axes – connect assemblies; Connect free ends…; height and position locks – see <a href="m11-connect.html">Connecting</a>.</td></tr>
<tr><td>Track bed</td><td>Track bed under the assembly on / off and the reserve for straight bed.</td></tr>
<tr><td>Assembly</td><td>Joint mode (standard strut at joint, or glued joint), reverse direction, reverse slope, Align to baseboards, Add floor above assembly.</td></tr>
<tr><td>Entry segment (fixed point)</td><td>Bottom surface Z of the entry segment and the choice of the Baseboard it sits on; Delete assembly.</td></tr>
<tr><td>Section struts</td><td>List of struts by type; a click highlights them in the drawing.</td></tr></table>
{fig('selwin.png','Floating panel “Selected part” – it can stay open next to the drawing',300)}
{note('Shift+click adds parts to the selection. With several parts selected, “Applies to → selected parts” changes them together.')}
'''))

P.append(('m08-struts.html', 1, 'Struts', f'''
<p>Struts are placed by the program. They stand only on Baseboards (or on the floor, if the whole assembly stands on the floor) and every strut is a standard part from the catalogue.</p>
<ul><li><b>Basic struts S1–S12</b>: for H0 / Märklin 27.2 … 128 mm in steps of about 9.2 mm.</li>
<li><b>SR extension</b>: adds 110 mm (H0 / Märklin). The label <code>S6+2SR</code> means S6 with two extensions; <code>+3</code> at the end means three 1 mm spacers.</li>
<li><b>Exit struts SE360 / SE540</b> stand under an exit segment.</li>
<li><b>Z end cap</b> finishes a strut without railing overhang.</li></ul>
{fig('zoom_ramp.png','Strut labels under the Ramp and the Upper line')}
<h2>Where struts stand</h2>
<p>At every joint of the parts and, on long parts, in the middle so that the distance does not exceed the max. strut spacing (H0 [[SP:H0]] cm, TT [[SP:TT]] cm, N [[SP:N]] cm – half of the longest straight segment; changeable in Expert mode). On a slope struts stand where the track height matches a strut level. If no standard strut fits, the label is red and the Checks list says why (e.g. “Height … matches no strut”, “increase the gradient to at least …”).</p>
<h2>Strut levels and the track height</h2>
<p>A flat track must lie at a height that a strut can reach: top surface of the Baseboard + strut + 5 mm segment. In the demo the Main line lies at 72.0 + 2.72 + 0.5 = 75.2 cm (S1). Use <b>Align to level</b> or the clickable levels under the Slope block to land exactly on a level.</p>
<p>A Rondela kit has its own struts; spacers are never put under them.</p>
'''))

P.append(('m09-slopes.html', 1, 'Gradients, ramps and kinks', f'''
<h2>Ramp and exit</h2>
<p>A climb starts with an <b>Entry segment</b> lying on the Baseboard. The parts after it get a gradient. An <b>Exit segment</b> brings the climb back to level. In the demo the Ramp is: Entry segment → 2.95 % → Exit segment.</p>
{fig('zoom_ramp.png','Ramp in the demo: the plan shows the gradient of every part, kinks (∧ convex, ∨ concave) and the rise of the climb')}
<h2>Slope block (Selected part)</h2>
<ul><li><b>Gradient [%]</b> from −5 to +5: + climbs, − descends. The text says towards which end (“positive climbs towards #49”); ⇄ swaps the direction.</li>
<li><b>Applies to</b>: only this part (default) · this part and the following towards one end · selected parts · the whole sloped section · all sloped sections. Then click <b>Set</b>.</li>
<li><b>Take from previous</b> copies the gradient of the previous part.</li>
<li><b>Align to level</b> fine-tunes the gradient so that the upper end of the sloped section lies exactly on a strut level.</li>
<li><b>Rise of the whole climb [mm]</b> + <b>Calculate</b>: the program finds the gradient for the given rise. Below it you see the rises that end exactly on whole strut levels – click one.</li>
<li><b>Align to baseboards</b> (block Assembly): entry segment on the lower Baseboard, exit segment on the upper one; the gradient is calculated.</li>
<li><b>Reverse slope</b>: climb becomes descent; the fixed point stays.</li></ul>
<h2>Kinks</h2>
<p>Where the gradient changes between two parts there is a kink. In Standard mode a convex kink (∧) may be at most 1 % and a concave kink (∨) at most 2 %. A concave kink between 1 % and 2 % is an information (NEM 101: lay the track as its manufacturer recommends and support the joint well). Bigger kinks are errors. In Expert mode you set your own limits.</p>
{fig('kink_plan.png','Example of an error: the gradient of #45 changed to 1.5 % – red kink ∧ 2.35 % and red strut labels')}
{fig('kink_checks.png','The same errors in the Checks list',260)}
<p>Fix it with a smaller change of gradient (e.g. several short parts with steps of max. 1 %), with <b>Align to level</b>, or with <b>Connect free ends…</b>, which builds the transition from catalogue parts.</p>
<h2>Gradient warnings</h2>
<p>A gradient over 3 % is a warning. For the reasons and recommended values see Part 3, <a href="t02-gradients.html">Gradients</a>.</p>
'''))

P.append(('m10-rondela.html', 1, 'Rondela', f'''
<p>The Rondela is a helix that brings a track up to another level in a small area. The ready-made Rondela is a compact product (kit): all parts and struts are in the package, the circle heights and the gradient are fixed. Only the exit segment is free.</p>
{fig('ron_dialog.png','Insert Rondela dialog',560)}
<h2>Inserting a Rondela</h2>
<ol><li>Left panel → <b>Rondela</b> → <b>◎ Insert Rondela…</b>.</li>
<li>Choose the version (single / double-track), radius, base circle (1.0 or 1.5 turns), number of extension rings (0–15) and the direction (clockwise / counter-clockwise). The plan view and the height diagram show the result; below you see the total turns, the height of the exit start, the parts, the product codes and the price.</li>
<li>Click <b>Insert into scene</b> and click on the Baseboard where the Rondela should stand. Rotate with R before clicking.</li></ol>
{fig('ron_plan.png','Rondela in the demo: entry segment lying on the Baseboard, curved segments on struts with SR extensions, exit segment at the top')}
<h2>Working with a Rondela</h2>
<ul><li>The whole Rondela moves and rotates as one assembly.</li>
<li>Continue from the exit end like from any free end. In the demo the Upper line starts at the exit and climbs on at 2.2 %.</li>
<li>A curved segment of the Rondela can be replaced by a segment with a turnout: select it and use <b>Swap for segment with turnout</b>; <b>Restore curved segment</b> takes it back.</li>
<li><b>Import a completed Rondela</b> / <b>Open the Rondela design configurator</b> are for Rondelas designed in the separate Rondela program.</li></ul>
{note('Inside a Rondela the tracks cross at a small distance (in the demo about 95 mm). These crossings are shown as warnings so that you can check the clearance; they are given by the product.','warn')}
'''))

P.append(('m11-connect.html', 1, 'Connecting tracks', f'''
<h2>Connect to a Baseboard edge</h2>
<p>A track can end on the edge of a Baseboard (e.g. at a hidden station). Use a connecting segment; the program shortens or bevels it if needed and offers variants (direct connection, exit tilt, another part, a gradient change or shims under SA struts). If a variant does not fit, you see the reason.</p>
<h2>End axes – connect assemblies</h2>
<p>The button <b>End axes</b> (Selected part → Connect ends) shows dashed axes from every free end. Click the end of the assembly you want to move, then the target end: the assembly turns and moves onto the target axis. Further clicks slide it along the axis. Locked assemblies do not move.</p>
<h2>Connect free ends…</h2>
<p>Select the assemblies whose free ends should be joined (Shift+click), then click <b>Connect free ends…</b>. The window searches catalogue parts for the gap.</p>
{fig('joinwin.png','Window Connect free ends',370)}
<ul><li>Variants without cutting come first. The max. gradient comes from the field; the kink limits come from the settings (Expert).</li>
<li>Existing assemblies keep their gradient profile – they may only move up / down and tilt as a whole. New parts get a gradient within the kink limits.</li>
<li><b>Move assemblies in plan</b> allows a selected assembly (without 📌 position lock) to be moved and turned onto a suitable place.</li>
<li>Assemblies with a turnout or with a lock are not moved.</li></ul>
<h2>Locks</h2>
<p>🔒 <b>Height lock</b> and 📌 <b>position lock</b> (for the part or the whole assembly) protect finished tracks: any change that would move a locked part is undone with a message. <b>Unlock assembly</b> removes both.</p>
<h2>Floor above an assembly</h2>
<p><b>Add floor above assembly</b> (block Assembly) creates a copy exactly above it, higher by a whole number of SR extensions. The floor follows the assembly below (position, rotation and slope) and stands on shared struts. It is placed on the layer tracks – floor 2.</p>
'''))

P.append(('m12-bed.html', 1, 'Track bed', f'''
<p>Track bed is the foam underlay under the track. It is a catalogue part like the segments, 1 cm narrower than the segment.</p>
{fig('right_bed.png','Section Track bed',260)}
<h2>With and without track bed</h2>
<p>In the plan and in 3D, segments with track bed are drawn dark (the colour of the foam), segments without bed in the colour of their layer.</p>
{figs(('bed_on.png','Main line with track bed',470),('bed_off.png','The same place without track bed',470))}
{figs(('3d_iso.png','3D: Main line with track bed, other assemblies without',470),('3d_nobed.png','3D: all assemblies without track bed',470))}
<h2>Track bed on track assemblies</h2>
<p>In <b>Selected part → Track bed</b> the checkbox <b>Track bed under assembly …</b> switches the bed for the whole assembly. The program chooses the matching bed parts (e.g. a 60° curve gets two 30° bed parts) and adds them to the parts bill. <b>Straight track bed reserve [%]</b> adds a reserve for straight bed that is cut to length.</p>
<h2>Track bed on Baseboards</h2>
<p>Bed pieces can also be laid directly on a Baseboard (e.g. for tracks lying on the Baseboard or inside a hidden station): choose the <b>Track bed part</b> and click <b>Place on baseboard</b>. Pieces snap to the ends of other pieces, to free ends of tracks with bed, and to corners and edges of Baseboards. A sheet 60 × 40 cm can be used whole or cut (½, ⅓ or your own size).</p>
<ul><li>Bed pieces have their own selection, layer, height and Place on top of… like Baseboards.</li>
<li>Collisions of bed pieces are blue warnings; a piece marked <b>No collision</b> is never reported.</li>
<li>⇋ in the bed menu flips a piece.</li></ul>
'''))

P.append(('m13-moving.html', 1, 'Moving, snapping and groups', f'''
<h2>Selecting</h2>
<ul><li>Click = select; Shift+click = add to the selection; drag a rectangle in empty space = marquee selection.</li>
<li>Repeated clicks at one place select the objects lying under each other (also track bed pieces).</li>
<li>{ic('selnone')} Clear selection.</li></ul>
<h2>Moving and rotating</h2>
<ul><li>Drag a part to move it. A track assembly moves as a whole; with Alt only its own chain.</li>
<li>R / Shift+R rotates the assembly by +15° / −15°; <b>Exact values</b> in the palette sets an exact position and angle.</li>
<li>The movement grid {ic('grid')} moves in steps (cm field next to it).</li></ul>
<h2>Snapping of tracks</h2>
<p>While dragging an assembly its free ends snap to Baseboards in this order: corner → corner, end-edge midpoint → Baseboard corner or edge midpoint, end edge → Baseboard edge, finally the grid. A green circle shows the snap point. Snapping follows <b>Snap to corners and edges</b> {ic('snap')}.</p>
<p>If you drop a free end next to a free end of another track, the parts join automatically (when the end types and the scale fit). An end also snaps to a turnout branch.</p>
<h2>Groups</h2>
<ul><li>Select Baseboards, Shift+click a track and click <b>Group</b>. A track assembly always joins a group as a whole.</li>
<li>The first click on a group member selects the whole group; a second click on the same part selects only that part.</li>
<li>Moving, rotating or changing the height of a Baseboard in the group moves its tracks too.</li>
<li><b>Ungroup</b> only cancels the group.</li></ul>
'''))

P.append(('m14-3d.html', 1, '3D view and measuring', f'''
{fig('3d_iso.png','3D view (Isometric)')}
<h2>3D view</h2>
<ul><li>{ic('3d')} switches between plan and 3D. Buttons: Isometric, Top, Side, Fit all.</li>
<li>Rotate with the left mouse button, pan with the right button (or Shift + left), zoom with the wheel.</li>
<li>Tracks and Baseboards can be selected in 3D; repeated clicks at one place select the objects behind each other.</li></ul>
<h2>Measure Z</h2>
<p>Switch on {ic('mz')} and click two parts (Baseboard or track). The program shows their top surfaces and the clearance between them. Parts resting on each other have a clearance of 0.0 cm.</p>
{fig('measurez.png','Measure Z in the demo: Main line #1 (top 75.2 cm) and Upper line #43 (119.0–120.0 cm)')}
<h2>Z? and 2D measurement</h2>
<ul><li>{ic('zq')} <b>Z?</b>: click an edge in the drawing – you see the top surface height of every object at that point.</li>
<li>{ic('mxy')} 2D approximate measurement of distances in the plan.</li></ul>
'''))

P.append(('m15-checks.html', 1, 'Checks and Expert mode', f'''
{fig('left_checks.png','Checks of the demo layout (expanded)',260)}
<h2>Checks</h2>
<p>The <b>Checks</b> section (left panel, last) lists:</p>
<ul><li><span class="dot red"></span><b>Errors</b> (red) – the layout cannot be built like this: a strut that does not fit, a collision, a kink over the limit, a strut without a Baseboard, …</li>
<li><span class="dot blue"></span><b>Warnings</b> (blue) – check it: a crossing (clearance), a gradient over 3 %, an S-curve without a straight, a bed collision, …</li>
<li><span class="dot grey"></span><b>Information</b> (grey) – e.g. a concave kink between 1 and 2 %, notes about a Rondela kit.</li></ul>
<p>Messages are grouped by assembly. Click a message to highlight the parts in the drawing; the number in the section title shows the count. <b>Expand</b> shows all messages. The rules behind every message are in Part 3, <a href="t07-checks.html">Rules in the program</a>.</p>
<h2>Expert mode</h2>
{fig('right_expert.png','Expert mode switched on',260)}
<ul><li><b>Largest convex / concave slope kink [%]</b>: your own limits (convex 0.5–2 %, concave 0.5–5 %).</li>
<li><b>I-Track damping pad</b> and <b>Track</b> with bed / without bed with its height above the base – the clearance is then calculated exactly.</li>
<li><b>Max. strut distance [cm]</b> per scale (default = half of the longest straight segment).</li>
<li><b>Catenary</b> (profile NEM 102 HL5) raises the required clearance.</li>
<li>Cut standard segments (✂) and spacers under struts are allowed.</li>
<li><b>Restore defaults</b>; <b>Use as default</b> keeps the settings in the browser for new scenes.</li></ul>
'''))

P.append(('m16-bill.html', 1, 'Parts bill, notes and printing', f'''
{fig('bill.png','Parts bill of the demo layout')}
<h2>Parts bill</h2>
<p><b>Parts bill</b> (header) shows one common list: Baseboards, frames and other parts, track segments, struts and strut sets, Z end caps, track bed and ready-made Rondelas. Quantities are rounded up to whole packs; the columns show used units, units per pack, order packs, spare units and prices. Rows with a problem show the numbers of the errors (⚠ 1, 2). The list can be exported to CSV and printed; <b>Load price list</b> loads your own prices. Prices are shown in € in all languages except Czech, which shows Kč.</p>
<h2>Notes</h2>
{fig('left_notes.png','Section Notes',260)}
<p><b>💬 Note</b>: click an object (Baseboard, frame, track part) or an empty place and write the text. Notes are yellow numbered bubbles that move with their object. They can be shown in the parts bill, the CSV and the print.</p>
<h2>Printing</h2>
{fig('print.png','Print dialog',450)}
<ul><li><b>Plan with grid</b>: letters and numbers mark 10 × 10 cm squares, A1 is the bottom-left corner.</li>
<li><b>Detail (selected area)</b>: drag a rectangle – it is printed in a larger scale with the same grid names.</li>
<li><b>Parts bill</b>, paper A4 / A3, grid 10 / 5 / 1 cm, room and plan picture, prices, notes.</li>
<li><b>Project check</b>: a page with all errors and warnings, numbered as in the bill.</li></ul>
{note('Set the scale to 100 % in the print dialog of the browser (not “Fit to page”), otherwise the scale of the plan is not exact.','warn')}
'''))

P.append(('m17-files.html', 1, 'Project files, undo and shortcuts', f'''
<h2>Project</h2>
<ul><li>{ic('save')} <b>Save</b> stores the whole project (Baseboards, tracks, layers, groups, notes, settings) in an <code>.itrack</code> file; {ic('load')} <b>Load</b> opens it.</li>
<li>{ic('expasm')} / {ic('impasm')} export / import one track assembly.</li>
<li>The program keeps the work in progress in the browser and offers to restore it when you open it again.</li>
<li>Older project files open in the new version.</li></ul>
<h2>Keyboard shortcuts</h2>
<table class="t"><tr><th>Keys</th><th>Action</th></tr>
<tr><td>Ctrl+Z / Ctrl+Y</td><td>Undo / Redo</td></tr>
<tr><td>Delete</td><td>Delete the selection</td></tr>
<tr><td>Ctrl+D</td><td>Add the same track part (attaches to the free end)</td></tr>
<tr><td>Ctrl+Shift+D</td><td>Duplicate the assembly</td></tr>
<tr><td>R / Shift+R</td><td>Rotate the assembly by +15° / −15°</td></tr>
<tr><td>F</td><td>Flip curve</td></tr>
<tr><td>Alt+Z</td><td>Place on top of…</td></tr>
<tr><td>Enter</td><td>Attach to the preselected free end / place the part</td></tr>
<tr><td>Esc</td><td>Cancel the current command</td></tr>
<tr><td>Shift + click</td><td>Add to the selection</td></tr>
<tr><td>Alt + drag</td><td>Move only the own chain of an assembly</td></tr></table>
'''))

# ---------------- Part 3 ----------------
P.append(('t01-scales.html', 2, 'Scales and strut sets', '''
<p>I-Track parts exist for four scales. The scale is chosen in the top bar; parts of different scales never join.</p>
<table class="t"><tr><th>Scale</th><th>Gauge G</th><th>Basic struts S1 … S12</th><th>SR extension</th><th>Exit struts</th><th>Max. strut spacing</th></tr>
<tr><td>H0, Märklin</td><td>16.5 mm</td><td>27.2 … 128.0 mm (step ≈ 9.2)</td><td>110 mm</td><td>SE360 136.6 / 140, SE540 191.6 / 195 mm</td><td>[[SP:H0]] cm</td></tr>
<tr><td>TT</td><td>12.0 mm</td><td>15.9 … 81.0 mm (step ≈ 5.9)</td><td>71 mm</td><td>SE360 88.5, SE540 124 mm</td><td>[[SP:TT]] cm</td></tr>
<tr><td>N</td><td>9.0 mm</td><td>12.4 … 60.5 mm (step ≈ 4.4)</td><td>52.5 mm</td><td>SE360 65.8, SE540 92 mm</td><td>[[SP:N]] cm</td></tr></table>
<p>Possible strut heights are therefore S<sub>n</sub> + k · SR. A strut height that differs by more than 0.3 mm from such a level is an error (in Expert mode it can be evened out with 1 mm spacers).</p>
<p>Height of a track above the Baseboard: top surface of the track = top of the Baseboard + strut + segment (5 mm).</p>
<h2>Rail systems</h2>
<p>The segments carry the track of a rail system of the same scale, e.g. H0 Roco Line, Märklin C track, TT Tillig, N Fleischmann. The rail joints need not lie exactly on the segment joints; the rail length should only be about the same as the segment length (1–2 mm do not matter).</p>
'''))

P.append(('t02-gradients.html', 2, 'Gradients', '''
<p>Gradient = rise ÷ horizontal run, written in % (1 % = 10 mm per 1 m), in ‰ or as 1 : n. The main source is NEM 101 “Neigungen und Neigungswechsel” (MOROP, 2025).</p>
<h2>Recommended maximum gradients – NEM 101, Table 1</h2>
<table class="t"><tr><th>Track</th><th>Standard gauge</th><th>Narrow gauge</th></tr>
<tr><td>Branch line</td><td>3.0 % (1 : 33)</td><td>4.0 % (1 : 25)</td></tr>
<tr><td>Main line</td><td>2.5 % (1 : 40)</td><td>3.3 % (1 : 30)</td></tr>
<tr><td>Station tracks</td><td>0.4 % (1 : 250)</td><td>0.5 % (1 : 200)</td></tr></table>
<ul><li>Gradient limits exist so that the planned trains can be hauled; derailment safety is not directly affected. Test with your own vehicles.</li>
<li>Station tracks: standing vehicles must not roll away – or the track should be level.</li>
<li>Märklin: 3 % maximum regardless of scale; up to 5 % only for short branch-line trains of about 3–5 two-axle cars (Märklin Technik-Tipp 412).</li></ul>
<h2>Gradient in a curve</h2>
<p>A curve on a gradient adds load. NEM 101, Märklin and NMRA RP-10 recommend not to reach the limits in tight curves (no numbers given). Rule of thumb (community source, not a standard): extra resistance in H0 ≈ 32 ÷ R (R in inches) as an added gradient in %.</p>
<h2>Ramp length for a height</h2>
<p>Length = height ÷ gradient. Märklin H0 example: 75 mm at 3 % needs at least 2.5 m, with eased start and end about 2.9 m.</p>
<h2>In the program</h2>
<p>Gradient field −5 … +5 %. A gradient over 3 % is a blue warning. A ready-made Rondela has its fixed gradient (e.g. 4.89 % for R 358).</p>
'''))

P.append(('t03-vertical.html', 2, 'Gradient changes and vertical curves', '''
<p>Where two gradients meet there is a change of gradient; the difference is the gradient break Δi. A <b>crest (convex, ∧)</b> bends over a hump (e.g. climbing → level), a <b>sag (concave, ∨)</b> into a hollow (level → climbing).</p>
<h2>NEM 101</h2>
<p>A break below 1 % needs no vertical curve. From 1 % up it must be rounded with a radius of at least 300 · G (recommended 500 · G on branch lines, 700 · G on main lines), so that wheels do not lift beyond their sprung play.</p>
<table class="t"><tr><th>Δi</th><th>Minimum (300·G)</th><th>Branch line (500·G)</th><th>Main line (700·G)</th></tr>
<tr><td>2 %</td><td>6 · G</td><td>10 · G</td><td>14 · G</td></tr>
<tr><td>2.5 %</td><td>7.5 · G</td><td>12.5 · G</td><td>17.5 · G</td></tr>
<tr><td>4 %</td><td>12 · G</td><td>20 · G</td><td>28 · G</td></tr></table>
<p>Δi: level ↔ gradient = the gradient itself; up → down at a summit = the sum of both; same direction = the difference. Length of the vertical curve L = r<sub>a</sub> · Δi, tangent T ≈ L / 2.</p>
<h2>Length of the vertical curve (mm) – minimum / branch / main line</h2>
<table class="t"><tr><th>Δi</th><th>H0 / Märklin</th><th>TT</th><th>N</th></tr>
<tr><td>1 %*</td><td>49.5 / 82.5 / 115.5</td><td>36 / 60 / 84</td><td>27 / 45 / 63</td></tr>
<tr><td>2 %</td><td>99 / 165 / 231</td><td>72 / 120 / 168</td><td>54 / 90 / 126</td></tr>
<tr><td>2.5 %</td><td>123.8 / 206.3 / 288.8</td><td>90 / 150 / 210</td><td>67.5 / 112.5 / 157.5</td></tr>
<tr><td>3 %*</td><td>148.5 / 247.5 / 346.5</td><td>108 / 180 / 252</td><td>81 / 135 / 189</td></tr>
<tr><td>4 %</td><td>198 / 330 / 462</td><td>144 / 240 / 336</td><td>108 / 180 / 252</td></tr>
<tr><td>5 %*</td><td>247.5 / 412.5 / 577.5</td><td>180 / 300 / 420</td><td>135 / 225 / 315</td></tr></table>
<p class="small">* interpolated or extrapolated, which NEM 101 permits. Radius of the vertical curve: H0 4 950 / 8 250 / 11 550 mm, TT 3 600 / 6 000 / 8 400 mm, N 2 700 / 4 500 / 6 300 mm.</p>
<h2>Building a vertical curve</h2>
<ol><li>Preferred: one flexible roadbed board that bends into the curve and continues level beyond both ends.</li>
<li>For sectional track: several kinks, each changing the gradient by at most 1 %, with straights between them of at least 6 · G (better 10 · G): H0 99 / 165 mm, TT 72 / 120 mm, N 54 / 90 mm.</li>
<li>Märklin H0 example: piece 1 at 1 %, piece 2 at 2 %, from piece 3 on 3 %.</li></ol>
<p>Other sources: NMRA RP-10 asks for long eased transitions (abrupt changes make couplers bind, pilots short, wheels lift); Model Railroader: the transition should be at least 1½ × the longest vehicle; do not place rail or subroadbed joints at grade transitions.</p>
<h2>In the program</h2>
<p>I-Track segments are rigid, so a change of gradient is a kink at a joint. Standard: convex kink ≤ 1 % (tolerance 1.1 %), concave kink ≤ 2 % (tolerance 2.1 %), concave 1–2 % = information. Expert: convex 0.5–2 %, concave 0.5–5 %. Build bigger changes from short parts with steps ≤ 1 % (as NEM 101 point 2) – <b>Connect free ends…</b> does this automatically.</p>
'''))

P.append(('t04-clearance.html', 2, 'Clearance and heights', '''
<p>NEM 102 (binding standard, 2019) sets the clear height above the rail top:</p>
<table class="t"><tr><th>Scale</th><th>Gauge</th><th>HL4 – without catenary</th><th>HL5 – with catenary</th></tr>
<tr><td>H0 / Märklin</td><td>16.5</td><td>57 mm</td><td>65 mm</td></tr>
<tr><td>TT</td><td>12.0</td><td>41 mm</td><td>48 mm</td></tr>
<tr><td>N</td><td>9.0</td><td>31 mm</td><td>37 mm</td></tr></table>
<p>A track crossing above must keep this space free plus the thickness of its own structure. HL5 applies to a simple catenary; bridges and tunnels need HL5 plus the construction height of the catenary. NEM 103 widens the profile in curves, NEM 105 gives tunnel profiles.</p>
<h2>Märklin H0 practice (Technik-Tipp 412)</h2>
<table class="t"><tr><th>Measured</th><th>Steam / diesel</th><th>With catenary</th></tr>
<tr><td>Rail top → bridge underside</td><td>about 60 mm</td><td>about 90 mm</td></tr>
<tr><td>Free height incl. the track</td><td>at least about 75 mm</td><td>at least 105 mm</td></tr></table>
<p>To cross another track at 3 % you need about 3–3.5 m of ramp. To shorten it, one track can rise while the other falls.</p>
<h2>In the program</h2>
<p>Every crossing is a blue warning with the calculated structure height: difference of top surfaces − segment (5 mm) − rib (10 mm). The needed value is the NEM 102 profile + damping pad + track (without / with bed); Expert mode calculates it exactly for your track type and with catenary. Tracks at the same level that overlap are a collision (error).</p>
'''))

P.append(('t05-geometry.html', 2, 'Track geometry: S-curves, spacing, radii', '''
<h2>S-curve (reverse curve)</h2>
<p>Two curves turning in opposite directions directly after each other throw the couplers of two cars sideways against each other. NMRA RP-10: put a straight at least as long as the longest car between them. NEM 111 asks for transition curves or an intermediate straight longer than the longest vehicle.</p>
<p><b>In the program</b> (blue warning “S-curve”): the straight between two opposite curves should be at least one car length – H0 / Märklin 240 mm, TT 175 mm, N 131 mm (240 mm scaled by the gauge). Curves with a radius of 600 mm (H0) or more are not checked. The check follows the rail lines: one axis in a single-track segment, two rail lines in a double-track segment. The plan shows the label “S … mm” (length of the straight).</p>
<h2>Track spacing – NEM 112 (2024)</h2>
<p>Straight track, open line: N 25, TT 34, H0 46 mm; in stations N 28, TT 38, H0 52 mm. In curves the spacing grows with smaller radius and longer vehicles (groups A / B / C by NEM 301), e.g. H0: R 400 → 53 / 59 mm, R 500 → 50 / 55 / 59 mm, R 600 → 48 / 52 / 55 mm, R 800 → 46 / 48 / 50 mm, from R 1200 46 mm; TT: R 350 → 36 / 40 / 43 mm, R 500 → 34 / 36 / 38 mm.</p>
<p>I-Track double-track segments have the spacing of the two tracks built in (H0 R 358 / 419.6 = 61.6 mm), so you need not check it yourself.</p>
<h2>Radii of the segments (H0)</h2>
<p>Curved segments R 358, 419.6, 481.2, 542.8, 604.4 mm (30° / 60°), R 826.4 and 888 mm (15°), small corrections 5°. The steps of 61.6 mm match the double-track spacing, so curves of different radii can lie side by side.</p>
'''))

P.append(('t06-struts.html', 2, 'Struts, tolerances and joints', '''
<table class="t"><tr><th>Rule</th><th>Value</th></tr>
<tr><td>Height of a strut vs. a strut level</td><td>tolerance 0.3 mm; more = error (Expert: 1 mm spacers)</td></tr>
<tr><td>Max. strut spacing</td><td>half the longest straight segment: H0 / Märklin [[SP:H0]] cm, TT [[SP:TT]] cm, N [[SP:N]] cm (Expert: own value)</td></tr>
<tr><td>Struts on a slope</td><td>strut levels must lie closer than the max. spacing; otherwise “increase the gradient to at least …” (H0: about 2 % with [[SP:H0]] cm)</td></tr>
<tr><td>Strut on a joint of two Baseboards</td><td>supported only if both Baseboards have exactly the same top height</td></tr>
<tr><td>Strut without a Baseboard</td><td>error, unless the whole assembly stands on the floor</td></tr>
<tr><td>Two struts closer than the foot size</td><td>merged into one</td></tr>
<tr><td>Joint mode</td><td>standard strut at joint (strict) or glued joint (struts also outside the joint)</td></tr>
<tr><td>Height / position lock</td><td>changes over 0.05 mm are undone</td></tr>
<tr><td>Ends of parts</td><td>type U or A; only matching types join; parts of one scale only</td></tr>
<tr><td>Rail joints</td><td>need not lie on segment joints; rail length ≈ segment length (± 1–2 mm)</td></tr></table>
'''))

P.append(('t07-checks.html', 2, 'Rules in the program (summary)', '''
<table class="t"><tr><th>Check</th><th>Level</th><th>Rule</th></tr>
<tr><td>Strut height</td><td class="e">error</td><td>no standard strut (S + SR, ± 0.3 mm)</td></tr>
<tr><td>Strut without Baseboard</td><td class="e">error</td><td>foot not on a Baseboard (floor only for floor assemblies)</td></tr>
<tr><td>Collision</td><td class="e">error</td><td>track × track at the same level, track or strut × Baseboard, Baseboard × Baseboard</td></tr>
<tr><td>Convex kink</td><td class="e">error</td><td>&gt; 1 % (tolerance 1.1 %); Expert: own limit</td></tr>
<tr><td>Concave kink</td><td class="e">error</td><td>&gt; 2 % (tolerance 2.1 %); Expert: own limit</td></tr>
<tr><td>Concave kink 1–2 %</td><td class="i">info</td><td>NEM 101: lay the track as the manufacturer recommends, support the joint</td></tr>
<tr><td>Crossing</td><td class="w">warning</td><td>check the clearance (NEM 102 + pad + track)</td></tr>
<tr><td>Gradient</td><td class="w">warning</td><td>over 3 %</td></tr>
<tr><td>S-curve</td><td class="w">warning</td><td>straight between opposite curves shorter than one car (H0 240 mm)</td></tr>
<tr><td>Track bed collision</td><td class="w">warning</td><td>bed piece over another part (not with “No collision”)</td></tr>
<tr><td>Ready-made Rondela</td><td class="i">info</td><td>kit: parts, struts and gradient are fixed</td></tr>
<tr><td>Project check</td><td>print page</td><td>all errors and warnings, outside the work area, missing prices, unsupported Baseboards</td></tr></table>
'''))

P.append(('t08-sources.html', 2, 'Sources', '''
<ul><li>NEM 101 – Neigungen und Neigungswechsel, edition 2025 (MOROP)</li>
<li>NEM 102 – Umgrenzung des lichten Raumes bei gerader Gleisführung, edition 2019 (MOROP)</li>
<li>NEM 103, NEM 105 – profiles in curves, tunnel profiles (MOROP)</li>
<li>NEM 111 – Kleinste Bogenradien, edition 2016 (MOROP)</li>
<li>NEM 112 – Gleisabstände, edition 2024 (MOROP)</li>
<li>NEM 301 – vehicle groups (MOROP)</li>
<li>Märklin Technik-Tipp 412 – Gestaltung von Auffahrten und Brücken</li>
<li>NMRA RP-10 – Trackage General, July 2012</li>
<li>Model Railroader – Ask MR: transition from a grade back to level</li>
<li>NPTEL – Length of a vertical curve</li>
<li>Curve resistance rule of thumb 32/R (community source, not a standard)</li></ul>
<p class="small">Values marked as calculated are plain arithmetic on the sourced formulas with the gauge of each scale.</p>
'''))
