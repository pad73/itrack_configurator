# Manual v2 – English. Page: (file, part, title, html[, group])
IMGL = 'en'
def fig(src, cap, w=None):
    st = f' style="width:min(100%,{w}px)"' if w else ''
    return f'<figure><a href="../img/{IMGL}/{src}" target="_blank"><img src="../img/{IMGL}/{src}" alt="{cap}"{st}></a><figcaption>{cap}</figcaption></figure>'

def figs(*items):
    return '<div class="figrow">' + ''.join(fig(*i) for i in items) + '</div>'

def step(n, src, cap, text, w=None):
    """numbered step: picture on the left, text on the right (never over the picture)"""
    return f'<div class="stp">{fig(src, cap, w)}<div class="tx"><p><span class="n">{n}</span>{text}</p></div></div>'

def ic(n):
    return f'<img class="ic" src="../img/{IMGL}/ic/{n}.png" alt="">'

def note(t, kind='tip'):
    return f'<div class="note {kind}">{t}</div>'

GA, GB, GC, GD, GE = 'A · Basics', 'B · Base construction', 'C · Tracks', 'D · Track bed', 'E · Settings and finishing'

L = {}
L['ui'] = dict(title='I-Track Configurator – Manual', home='Contents', prev='Previous', next='Next',
               part=['Part 1 – Foreword', 'Part 2 – Manual', 'Part 3 – Technical information'],
               printall='Print the whole manual', menu='Menu', lang='Language',
               intro='This manual describes the current version of the I-Track Configurator. Part 1 is a short foreword, Part 2 explains the program function by function on small examples, Part 3 contains the technical rules the program uses.',
               demo='Download the example layout (.itrack)')

FOREWORD = '''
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
'''

P = []
P.append(('p1-foreword.html', 0, 'Foreword', FOREWORD))

# ---------------- A · Basics ----------------
P.append(('a1-window.html', 1, 'Program window', f'''
<p>The program window has a drawing in the middle and two side panels. The drawing shows your layout from above; the left panel holds the base construction (Baseboards, frames, Rondela), the right panel the elevated tracks.</p>
{fig('window.png','Program window with a small example: two Baseboards on frames, a lower track and an upper track crossing above it')}
<table class="t num"><tr><th>#</th><th>Area</th><th>Content</th></tr>
<tr><td>1</td><td>Header</td><td><b>Parts bill</b>, <b>Print</b>, <b>Manual</b>, dark / light appearance, language. ⏱ Performance shows how long the drawing takes.</td></tr>
<tr><td>2</td><td>Left panel – Base structure</td><td>Layers, Baseboards, Rondela, Base frames, Summary, Notes, Checks.</td></tr>
<tr><td>3</td><td>Top bar, row 1</td><td>Project and view – see <a href="a3-toolbar1.html">Top bar, row 1</a>.</td></tr>
<tr><td>4</td><td>Top bar, row 2</td><td>Tools for the selection – see <a href="a4-toolbar2.html">Top bar, row 2</a>.</td></tr>
<tr><td>5</td><td>Drawing (plan)</td><td>The layout seen from above. Higher objects cover lower ones. The dashed rectangle is the work area (your room).</td></tr>
<tr><td>6</td><td>Right panel – Elevated tracks</td><td>Tracks, Track bed, Expert mode.</td></tr>
<tr><td>7</td><td>Checks</td><td>The number of errors (red) and warnings (blue).</td></tr>
<tr><td>8</td><td>Legend</td><td>Colours of the track parts in the drawing.</td></tr></table>
<h2>What you can build</h2>
<p>The small examples in this manual each show one function. A complete layout can look like this – it is described at the end of Part 2, in <a href="e6-example.html">Example layout</a>.</p>
{fig('big_scene.png','Example of a complete layout')}
'''), )
P[-1] = P[-1] + (GA,)

P.append(('a2-panels.html', 1, 'Side panels', f'''
<p>The side panels can stay open, or hide at the edge of the window to give the drawing more room.</p>
<h2>Sections</h2>
<p>Every panel is divided into sections (Layers, Baseboards, Tracks, …). Click the title of a section to open or close it. A number next to the title (e.g. at Checks) shows how many messages are waiting.</p>
<h2>Pin and unpin a panel</h2>
{step(1,'pin_left.png','The pin at the top right of the left panel',f'The pin {ic("pin")} at the top of each panel keeps the panel <b>fixed</b> (pinned). This is the normal state after the first start.',260)}
{step(2,'a_unpinned.png','Both panels unpinned – the drawing uses the whole width','Click the pin to <b>unpin</b> the panel. It hides at the edge of the window and the drawing becomes wider.',520)}
{step(3,'a_reveal.png','Mouse at the left edge – the left panel slides out over the drawing','Move the mouse to the very edge of the window: the hidden panel slides out over the drawing. When the mouse leaves the panel, it hides again. Click the pin once more to fix the panel again.',520)}
{note('The program remembers for each panel whether it is pinned.')}
'''), )
P[-1] = P[-1] + (GA,)

P.append(('a3-toolbar1.html', 1, 'Top bar, row 1', f'''
{fig('bar1.png','Top bar, row 1')}
<table class="t icons">
<tr><td>{ic('undo')}{ic('redo')}</td><td><b>Undo / Redo</b> (Ctrl+Z / Ctrl+Y) – for Baseboards and tracks together.</td></tr>
<tr><td>{ic('new')}</td><td><b>New project.</b> Next to it: the project name and <b>Scale</b>. The scale is shared by Baseboards and tracks; <i>All</i> shows parts of all scales.</td></tr>
<tr><td>{ic('load')}{ic('save')}</td><td><b>Load / Save</b> the project (.itrack file) – see <a href="e5-files.html">Project files</a>.</td></tr>
<tr><td>{ic('impasm')}{ic('expasm')}</td><td><b>Import / Export an assembly</b> – one track assembly as a file, e.g. to reuse it in another project.</td></tr>
<tr><td>{ic('fit')}</td><td><b>Whole layout</b> – zoom so that everything is visible.</td></tr>
<tr><td>{ic('area')}</td><td><b>Work area</b> – zoom to the work area (room).</td></tr>
<tr><td>{ic('mz')}</td><td><b>Measure Z</b> – top surfaces and the clearance between two parts.</td></tr>
<tr><td>{ic('zq')}</td><td><b>Z?</b> – heights of all objects at one point.</td></tr>
<tr><td>{ic('mxy')}</td><td><b>2D measurement</b> – approximate distance in the plan.</td></tr>
<tr><td>{ic('selwin')}</td><td><b>Selected part</b> – opens or closes the floating panel with the data and tools of the selected track part.</td></tr>
<tr><td>{ic('3d')}</td><td><b>3D</b> – switches between the plan and the 3D view.</td></tr>
</table>
<p>The three measuring tools and the 3D view are shown step by step on the page <a href="a6-3d.html">3D view and measuring</a>. On the right of the row you see how many objects are selected and the current zoom.</p>
'''), )
P[-1] = P[-1] + (GA,)

P.append(('a4-toolbar2.html', 1, 'Top bar, row 2', f'''
{fig('bar2.png','Top bar, row 2')}
<table class="t icons">
<tr><td>{ic('snap')}</td><td><b>Snap to corners and edges</b> – Baseboards, frames and track ends snap to each other while you drag them.</td></tr>
<tr><td>{ic('grid')}</td><td><b>Movement grid</b> – objects move in steps; the step in cm is in the field next to it.</td></tr>
<tr><td>{ic('group')}{ic('ungroup')}</td><td><b>Group / Ungroup</b> the selected objects – see <a href="a5-select.html">Selecting and moving</a>.</td></tr>
<tr><td>{ic('manip')}</td><td><b>Manipulate the entire selection</b> – move and rotate all selected objects together.</td></tr>
<tr><td>{ic('selall')}{ic('selnone')}</td><td><b>Select all / Clear selection.</b></td></tr>
<tr><td>{ic('color')}</td><td><b>Colour</b> of the selected Baseboards and parts. Tracks use the colour of their layer.</td></tr>
<tr><td>{ic('placeon')}</td><td><b>Layer</b> and <b>height Z</b> of the selection, and <b>Place on top of…</b> (Alt+Z).</td></tr>
</table>
<h2>Height Z</h2>
<p>Every object has a height Z – the height of its <b>bottom</b> surface above the floor in cm. The top surface is Z plus the thickness. A base frame 66 cm high stands at Z = 0 and its top is at 66 cm; a Baseboard on it has Z = 66 cm and its top at 72 cm. You can type a value into the Z field at any time.</p>
{note('For a selected track part the Z field shows the top surface of the track and is read only. Track heights are set with the slope tools – see <a href="c4-slopes.html">Gradients</a>.')}
<h2>Place on top of…</h2>
<p>Moves the selected object up or down so that it lies exactly on the top of another object. Example: a Baseboard lies on the floor (Z = 0) over a base frame.</p>
{step(1,'a_po1.png','The Baseboard lying on the floor is selected (Z = 0 / 6 cm)','Select the object that should move – here the Baseboard. Its label shows <i>Z = 0 / 6 cm</i> (bottom / top).',460)}
{step(2,'a_po2.png','After Place on top of… the label under the cursor shows the target','Click <b>Place on top of…</b> (or press Alt+Z) and move the mouse over the target – the base frame. The label at the cursor shows which object and which top height will be used.',460)}
{step(3,'a_po3.png','The Baseboard now lies on the frame (Z = 66 / 72 cm)','Click the target. The Baseboard moves up onto the top of the frame: <i>Z = 66 / 72 cm</i>. Esc cancels the command.',460)}
'''), )
P[-1] = P[-1] + (GA,)

P.append(('a5-select.html', 1, 'Selecting and moving', f'''
<h2>Selecting</h2>
{step(1,'a_sel1.png','One click selects one track part of the Lower track (red); the palette appears above it','<b>Click</b> an object to select it. A selected track part is outlined red and a small palette with tools appears next to it (see <a href="c2-assembly.html">Assembly and palette</a>).',480)}
{step(2,'a_sel2.png','Shift+click adds the Upper track to the selection','<b>Shift+click</b> adds another object to the selection (or removes it again).',480)}
{step(3,'a_marq1.png','Dragging a rectangle in empty space','<b>Marquee:</b> press the mouse button in an empty place and drag a rectangle.',480)}
{step(4,'a_marq2.png','Everything inside the rectangle is selected','When you release the button, all objects inside the rectangle are selected.',480)}
<h2>Objects lying on top of each other</h2>
{step(5,'a_cyc1.png','First click: the Baseboard','Where objects lie on top of each other (a Baseboard on a base frame), the first click selects the upper one …',480)}
{step(6,'a_cyc2.png','Second click at the same place: the base frame under it','… and every further click at the same place selects the next object below it.',480)}
<h2>Moving and rotating</h2>
{step(7,'a_drag.png','Dragging the Upper track – the outline shows the new position','<b>Drag</b> a selected object to move it. A track assembly always moves as a whole; with <b>Alt</b> only the chain of the part you hold.',480)}
{step(8,'a_rot.png','R rotates the selected assembly by 15°','<b>R</b> rotates the selected assembly by +15°, <b>Shift+R</b> by −15°. An exact position and angle can be typed in the palette (<b>Exact values</b>).',480)}
<p>Esc or {ic('selnone')} clears the selection; {ic('selall')} selects everything.</p>
<h2>Groups</h2>
<p>Select several objects – e.g. a Baseboard and the tracks on it – and click {ic('group')} <b>Group</b>. A track assembly always joins a group as a whole.</p>
<ul><li>The first click on a member selects the whole group; a second click on the same object selects only this object.</li>
<li>Moving, rotating or changing the height of a Baseboard in a group moves its tracks with it.</li>
<li>{ic('ungroup')} <b>Ungroup</b> cancels the group; the objects stay where they are.</li></ul>
'''), )
P[-1] = P[-1] + (GA,)

P.append(('a6-3d.html', 1, '3D view and measuring', f'''
<h2>3D view</h2>
{step(1,'a_3d_iso.png','3D view of the small example (Isometric)',f'{ic("3d")} switches to the 3D view. Rotate with the left mouse button, pan with the right button (or Shift + left), zoom with the wheel. Tracks and Baseboards can be selected in 3D too.',520)}
{fig('a_3d_bar.png','Buttons of the 3D view: Isometric, Top, Side, Fit all',240)}
{figs(('a_3d_top.png','Top',470),('a_3d_side.png','Side – here you see the struts and the upper track above the lower one',470))}
<h2>Measure Z</h2>
{step(1,'a_mz1.png','Measure Z: the first part (#2 of the Lower track) is marked',f'Switch on {ic("mz")} <b>Measure Z</b> and click the first part (a track or a Baseboard).',480)}
{step(2,'a_mz2.png','Second click – the result: top surfaces 75.2 cm and 97.2 cm, clearance 21.5 cm','Click the second part. The window at the top right shows both top surfaces and the clearance between them. Parts lying on each other have a clearance of 0.0 cm. The next click starts a new measurement.',480)}
<h2>Z?</h2>
{step(1,'a_zq.png','Z? at the crossing: the heights of all objects at this point',f'Switch on {ic("zq")} <b>Z?</b> and click a point on an edge. A list shows the top heights of all objects at this point – here both tracks, the Baseboard and the frame.',480)}
<h2>2D measurement</h2>
{step(1,'a_mxy.png','2D measurement: the distance between two clicked points',f'Switch on {ic("mxy")} and click two points. The approximate distance in the plan is shown at the bottom right.',480)}
'''), )
P[-1] = P[-1] + (GA,)

# ---------------- B · Base construction ----------------
P.append(('b1-layers.html', 1, 'Layers', f'''
<p>Every object lies on a <b>layer</b>. Layers let you hide, lock or fade parts of the layout, e.g. the frames while you work on the tracks.</p>
{step(1,'b_layers.png','Section Layers in the left panel','The columns are: <b>active layer</b> (new objects are placed on it), <b>visible</b>, <b>locked</b>, <b>labels</b> and <b>transparency</b> in % (0 = solid). The coloured square in front of the name is the layer colour.',260)}
{step(2,'b_layers_pen.png','After a click on ✎ the name can be edited','<b>Rename:</b> click ✎ at the end of the row, type the new name and press Enter. This works for every layer, including <i>plan</i> and <i>room</i>.',260)}
{step(3,'b_layers_named.png','The layer is renamed','The new name is shown immediately. A click on the coloured square changes the colour of the layer; straight and curved track segments are drawn in the colour of their layer.',260)}
<h2>Transparency and visibility</h2>
{figs(('b_layers_alpha.png','Layer level 1 (Baseboards) at 60 % transparency',470),('b_layers_hide.png','Layers level 1 and base frames hidden – only the tracks and struts remain',470))}
<ul><li>A <b>locked</b> layer cannot be selected or moved; a click goes to the object underneath.</li>
<li><b>+ Add layer</b> adds a layer that can hold Baseboards, base frames, other parts and tracks.</li>
<li>Drag the handle ⋮ to change the order. 🗑 deletes a layer; <i>plan</i> and <i>room</i> cannot be deleted.</li>
<li>The layers <b>tracks</b> and <b>tracks – floor 2</b> hold track assemblies (floor 2 is used by <i>Add floor above assembly</i>).</li>
<li>The layer of a selected object is changed in the top bar, row 2.</li></ul>
''', GB))

P.append(('b2-frames.html', 1, 'Base frames', f'''
<p>Base frames are the legs of the layout. They stand on the floor; the Baseboards lie on them.</p>
{step(1,'b_frames_sec.png','Section Base frames: choose a frame and click ＋','Open <b>Base frames</b> in the left panel, choose the frame in the list (here hct9851t, 120 × 100 cm, height 66 cm) and click <b>＋</b>.',260)}
{step(2,'b_frame1.png','The outline follows the cursor; the label shows where it will stand','The outline of the frame follows the cursor. The label tells you where it will be placed – here <i>on the floor, Z 0 cm</i>. Click to place it; Esc cancels.',480)}
{step(3,'b_frame2.png','The second frame snaps to the edge of the first one','Add a second frame the same way. Near another frame the outline <b>snaps</b> to its corners and edges (when <i>Snap to corners and edges</i> is on), so the frames stand exactly side by side.',480)}
{step(4,'b_frame3.png','Two frames side by side','Both frames stand on the floor. A placed frame is moved by dragging and rotated with ⟳ in its palette.',480)}
''', GB))

P.append(('b3-baseboards.html', 1, 'Baseboards on frames', f'''
{step(1,'b_boards_sec.png','Section Baseboards: list with filters','Open <b>Baseboards</b>. The filters <b>Baseboard type</b> and <b>Length</b> shorten the list. Choose the Baseboard (here hct9820k, 120 × 100 × 6 cm) and click <b>＋</b>.',260)}
{step(2,'b_board1.png','Over the frame the label shows: on hct9851t, Z 66.0 cm','Move the outline over the frame. The label shows that the Baseboard will lie <b>on the frame</b> at Z = 66 cm.',480)}
{step(3,'b_surface_frame.png','Dialog Choose a surface','If several surfaces lie under the cursor, the program asks which one to use. Choose it and click <b>Place</b>.',330)}
{step(4,'b_board2.png','The Baseboard lies on the frame: Z = 66 / 72 cm','The Baseboard lies on the frame: its label shows <i>Z = 66 / 72 cm</i> (bottom / top, 6 cm thick).',480)}
<h2>Good to know</h2>
<ul><li>Baseboards snap to corners and edges of other Baseboards and frames.</li>
<li>The height can always be changed in the Z field or with <b>Place on top of…</b> (see <a href="a4-toolbar2.html">Top bar, row 2</a>).</li>
<li>A Baseboard lying on the floor (Z = 0) counts as supported.</li>
<li>Every Baseboard needs support: a frame, SA struts (next page), the floor, or a joined neighbour. An unsupported Baseboard is reported in the Checks.</li></ul>
''', GB))

P.append(('b4-sa-struts.html', 1, 'Baseboard on SA struts', f'''
<p>A Baseboard can also stand on <b>SA struts</b> (8–20 cm high), e.g. a second level above another Baseboard. The example: a small Baseboard 80 × 60 cm above a Baseboard on a frame.</p>
{step(1,'b_surface.png','Placing the small Baseboard: choose the surface','Add the small Baseboard as usual (Baseboards → ＋, click). Above the lower Baseboard the program asks for the surface – choose its top (Z = 72 cm).',330)}
{step(2,'b_sa0.png','The small Baseboard raised to Z = 86 cm','Select the small Baseboard and type its height into the Z field – here 86 cm. There is now a gap of 14 cm between the two Baseboards and the small one has no support yet.',480)}
<h2>Automatic support</h2>
{step(3,'b_sa_dlg.png','Dialog Support baseboard','Click <b>Support baseboard</b> (left panel, Baseboards) and then the small Baseboard. The dialog shows the strut type, the orientation, the strut height and the clear gap between the Baseboards. A red line means the strut does not fit the gap.',420)}
{step(4,'b_sa_dlg2.png','After Choose by baseboard clearance: SA 14 cm, gap 14 cm, Δ = 0','<b>Choose by baseboard clearance</b> selects the strut that fits the gap – here SA 14 cm (Δ = 0 cm).',420)}
{step(5,'b_sa_auto.png','Automatic: four SA struts under the Baseboard','<b>Automatic</b> places the struts for you (existing ones are replaced). The Baseboard label shows their number: <i>4× SA 14 cm</i>.',480)}
{fig('b_sa_3d.png','3D view: the small Baseboard on four SA struts',560)}
<h2>Placing struts by hand</h2>
{step(6,'b_sa_man.png','Manual: the underside of the Baseboard with the strut positions','In the dialog choose <b>Manual</b> (or select the Baseboard and click the <i>edit supports</i> icon in its palette). The view zooms to the Baseboard and shows its underside, so you can see where there is solid material.',520)}
{step(7,'b_sa_panel.png','Panel Supports of baseboard','The panel <b>Supports of baseboard</b> shows the strut type, the number and any problems. <b>Drag</b> a strut to move it (1 cm grid, it snaps to edges); <b>click an empty spot</b> of the Baseboard to add one; Shift+click selects more struts; <b>R</b> rotates the selected struts by 90°, <b>Delete</b> removes them. <b>Automatic</b> places them again, <b>Done</b> (Enter) saves, <b>Cancel</b> (Esc) discards.',360)}
{note('A strut can only stand on solid material of the Baseboard below and must stand completely on it. The struts are placed on the layer of their Baseboard.')}
''', GB))

P.append(('b5-join.html', 1, 'Joining a small Baseboard', f'''
<p>A small Baseboard without its own support can be screwed to a neighbouring Baseboard that is supported (by a frame or SA struts). Both must have the same top height and touch each other.</p>
{step(1,'b_join0.png','A small Baseboard 40 × 40 cm next to a Baseboard on a frame','Here a small Baseboard 40 × 40 cm lies next to a Baseboard on a frame, at the same height, but outside the frame – it has no support.',460)}
{step(2,'b_join1.png','Join baseboard: first click on the small Baseboard','Click <b>Join baseboard</b> (left panel, Baseboards) and then the <b>small</b> Baseboard …',460)}
{step(3,'b_join2.png','Second click on the supported neighbour – the small Baseboard shows the chain symbol','… then the <b>supported neighbour</b>. The small Baseboard now shows the chain symbol 🔗 with the name of its parent. It moves with it and counts as supported. Click the button again to end the mode.',460)}
''', GB))

P.append(('b6-hidden.html', 1, 'Baseboard with hidden station', f'''
{figs(('b_hidden.png','Baseboard with hidden station hct9840n (120 × 60 × 26 cm)',470),('b_hidden_3d.png','The same in 3D',470))}
<p>The Baseboard with hidden station is a box with an inner floor. It is added like any other Baseboard (in the list choose Baseboard type <i>All</i>).</p>
<ul><li>Track segments must not go inside the hidden station – that is reported as a collision.</li>
<li>Only <b>track bed</b> pieces may lie on its inner floor (see <a href="d2-bed-boards.html">Track bed on Baseboards</a>).</li>
<li>A track can end at its edge with a connecting segment (see <a href="c5-edge.html">Connecting to a Baseboard edge</a>).</li></ul>
''', GB))

# ---------------- C · Tracks ----------------
P.append(('c1-placing.html', 1, 'Placing track parts', f'''
<p>Tracks are built from I-Track segments in the right panel, section <b>Tracks</b>. The rule is always the same: first choose <b>what</b>, then click <b>where</b>. The example uses two Baseboards on frames (top at 72 cm).</p>
{fig('c_tracks_sec.png','Section Tracks: version, part type and part',300)}
<h2>The first part</h2>
{step(1,'c_add1.png','Two Baseboards on frames, nothing placed yet','Choose the <b>Version</b> (single-track / double-track), the <b>Part type</b> (straight, curve, entry, exit, connecting …) and the part, e.g. <i>hct9657 straight segment 92 cm</i>. Then click <b>＋</b> next to the part list.',460)}
{step(2,'c_add_surface.png','Choose a surface: several surfaces lie under the cursor','Click on the Baseboard where the part should lie. If several surfaces lie under the cursor (here the Baseboard and the frame), the program asks which one to use – choose the top of the Baseboard.',330)}
{step(3,'c_add2.png','The first straight – red strut labels S1 −9.2','The part lands on the Baseboard, but a track cannot lie directly on it: it must stand on struts. The red labels <i>S1 −9.2</i> say that the track is 9.2 mm lower than the smallest strut S1 allows.',460)}
{step(4,'c_upbtn1.png','Floating panel: Fixed point bottom surface Z with ▼ ▲','Open the floating panel '+ic('selwin')+' (see <a href="c9-selected.html">Floating panel Selected part</a>) and click <b>▲</b> (One level up) next to <i>Fixed point bottom surface Z</i>. The track jumps to the next strut level.',300)}
{step(5,'c_add2b.png','The track on struts S1','Now the track stands on struts S1 – the labels are black. Each further ▲ adds one SR extension (110 mm in H0), ▼ goes one level down.',460)}
<h2>Attaching more parts – green points</h2>
{step(6,'c_add3.png','Free end shown as a green point','Click <b>＋</b> again. Every free end of a track is now shown as a <b>green point</b>. Move the cursor to the end where the next part should go – the point is highlighted.',460)}
{step(7,'c_add4.png','The second straight attached','Click the green point: the new part is attached, takes over the direction and height and continues the same assembly. <b>Enter</b> attaches the part to the preselected end without clicking, <b>Esc</b> cancels.',460)}
{step(8,'c_add5.png','A curve attached with Enter','Change the part (here a curve hct9672), click ＋ and press <b>Enter</b> – the curve is attached to the end of the last part.',460)}
{step(9,'c_add6.png','The curve flipped with the palette (F)','A curve always turns one way. To turn the other way, select it and click <b>Flip curve</b> '+ic('p_flip')+' in its palette (key F).',460)}
<h2>Parts placed freely</h2>
{step(10,'c_add8.png','A straight with a turnout and a double-track straight placed freely','A click into empty space of a Baseboard (not on a green point) starts a new assembly. Here a straight with a turnout (Assembly 2) and a double-track straight were placed and raised with ▲.',460)}
{fig('c_add_3d.png','The result in 3D',560)}
{note('Parts of different scales do not join. The scale of the catalogue is chosen in the top bar (Scale).')}
''', GC))

P.append(('c2-assembly.html', 1, 'Assembly and palette', f'''
<h2>Assembly and fixed point</h2>
<p>Parts joined to each other form an <b>assembly</b>. It has a name (e.g. <i>Assembly 1</i>, it can be renamed in the floating panel) and it moves as a whole: dragging any part moves the whole assembly (Alt = only its own chain). The first part is the <b>fixed point</b>: it keeps its height and the gradient is measured away from it.</p>
<h2>Palette of the selected part</h2>
<p>When you select a track part, a small palette appears next to it. Which buttons are shown depends on the part (e.g. Flip only for curves, Connect to baseboard only for a part with a free end).</p>
{fig('c_palette_bar.png','Palette of a selected straight segment',420)}
<table class="t"><tr><th></th><th>Button</th><th>What it does</th></tr>
<tr><td>{ic('p_same')}</td><td>Add the same part</td><td>Attaches the same part to the chosen free end (Ctrl+D).</td></tr>
<tr><td>{ic('p_dup')}</td><td>Duplicate the assembly</td><td>A copy of the whole assembly; place it with a click (Ctrl+Shift+D).</td></tr>
<tr><td>{ic('p_delete')}</td><td>Delete</td><td>Deletes the selected part (Delete).</td></tr>
<tr><td>{ic('p_rotl')} {ic('p_rotr')}</td><td>Rotate</td><td>Rotates the assembly by −15° / +15° (R).</td></tr>
<tr><td>{ic('p_mirv')} {ic('p_mirh')}</td><td>Mirror</td><td>Mirrors the assembly top ↔ bottom or left ↔ right.</td></tr>
<tr><td>{ic('p_move')}</td><td>Exact values</td><td>Opens the panel for moving and rotating the selection by exact numbers.</td></tr>
<tr><td>{ic('p_flip')}</td><td>Flip curve</td><td>Changes the turning direction of a curve (F).</td></tr>
<tr><td>{ic('p_attach')}</td><td>Attach to…</td><td>Attaches the selected part to another free end.</td></tr>
<tr><td>{ic('p_detach')}</td><td>Detach</td><td>Detaches the part from the previous part.</td></tr>
<tr><td>{ic('p_split')}</td><td>Split</td><td>Splits the assembly after this part (not shown on the last part).</td></tr>
<tr><td>{ic('p_board')}</td><td>Connect to baseboard</td><td>Connects the free end to a Baseboard edge – see <a href="c5-edge.html">Connecting to a Baseboard edge</a>.</td></tr></table>
<p>Double-track parts also have <b>Align to the left / right edge</b> of the adjacent part, and the exact angle of the assembly can be entered when the button is offered.</p>
<h2>Examples</h2>
{step(1,'c_pal0.png','Assembly of two straights and a curve, the middle straight selected','The selected part is outlined red, the other parts of its assembly violet.',460)}
{step(2,'c_mirror.png','After Mirror top ↔ bottom','<b>Mirror</b> turns the whole assembly over: the curve now turns the other way.',460)}
{step(3,'c_split.png','After Split','<b>Split</b> after the selected part: the parts stay joined, but each assembly gets its own struts and its own fixed point. Use it e.g. when one part of a track should climb and the other stay level.',460)}
''', GC))

P.append(('c3-struts.html', 1, 'Struts', f'''
<p>Struts are placed by the program – you never place them by hand. Every strut is a standard catalogue part and stands on a Baseboard (or on the floor if the whole assembly stands on the floor). In Expert mode 1 mm <b>spacers</b> can be added under struts to even out small height differences (see <a href="e1-expert.html">Expert mode</a>).</p>
<h2>Strut types</h2>
<ul><li><b>Basic struts S1–S12</b> – in H0 / Märklin from 27.2 mm up to 128 mm.</li>
<li><b>SR extension</b> – adds 110 mm (H0 / Märklin). The label <code>S6+2SR</code> means S6 with two extensions. In Expert mode a <code>+3</code> at the end means three 1 mm spacers.</li>
<li><b>Exit struts SE</b> – stand under an exit segment.</li></ul>
<h2>Top end of the strut: F or Z</h2>
<p>The <b>standard top end F</b> overlaps the segment and holds a railing (barrier) along the track. Where you don’t want a railing, e.g. on a Baseboard edge or next to a platform, use the <b>Z end cap</b>: it holds the segment, but overlaps it only by about 2 mm.</p>
{figs(('c_strutF_3d.png','Standard end F – the struts stand above the track for a railing',360),('c_strutZ_3d.png','Z end cap – no railing overhang (shown green)',360))}
<p>Select one or several parts (Shift+click) and tick <b>Z end cap (2 mm overhang, no railing)</b> in the block <i>Strut ends</i> of the floating panel. The struts carrying the selected parts get the Z cap; at a joint it is enough if one of the two parts has it. In the plan, struts with a Z cap have their own colour (see the legend under the drawing).</p>
<h2>Where struts stand</h2>
<p>At every joint of two parts, and on long parts also in between, so that the distance never exceeds the max. strut spacing (H0 [[SP:H0]] cm, TT [[SP:TT]] cm, N [[SP:N]] cm). On a slope struts stand where the track height matches a strut level.</p>
<h2>Strut levels</h2>
<p>A level track must lie at a height a strut can reach: top of the Baseboard + strut + segment. In H0 the segment is 5 mm, so a track on S1 lies at 72.0 + 2.72 + 0.5 = 75.2 cm. If no strut fits, the label is red and the Checks list says why. Use ▲ / ▼ in the floating panel or <b>Align to level</b> to land exactly on a level (see <a href="c4-slopes.html">Gradients</a>).</p>
{note('A Rondela kit has its own struts; spacers are never put under them.')}
''', GC))

P.append(('c4-slopes.html', 1, 'Gradients', f'''
<p>A climb starts with an <b>entry segment</b> lying on the Baseboard and ends with an <b>exit segment</b> that brings the track back to level. The parts between them get a gradient. The example: entry segment hct9654 → straight → short straight.</p>
{step(1,'c_sl0.png','Ramp: entry segment and two straights, all level after the entry – red labels','After the entry segment (3.85 %) the straights are level and too low for struts (red <i>S1 −9.2</i>).',520)}
{step(2,'c_sl_panel1.png','Slope block: this part and the following towards #3, gradient 3 %','Select the straight, open the floating panel and in the block <b>Slope</b> choose <b>Applies to</b> = <i>this part and the following towards #3</i>, type <b>3</b> into Gradient [%] and click <b>Set</b>. The text says which way a positive gradient climbs; ⇄ swaps the direction.',300)}
{step(3,'c_sl1.png','Both straights climb at 3 % – struts S1, S2, S3','Both straights now climb at 3 %. The plan shows the gradient of every part, the kinks between parts (∧ convex, ∨ concave) and the rise of the climb.',520)}
{step(4,'c_sl_panel3.png','After Align to level: 3.19 %, with the gradient link and Rise of the whole climb','<b>Align to level</b> fine-tunes the gradient so that the upper end lies exactly on a strut level (here 3.19 %). The text below offers the gradient at which the struts fall exactly on the joints – click the link to set it. <b>Rise of the whole climb</b> + <b>Calculate</b> finds the gradient for a given rise; <b>Take from previous</b> copies the gradient of the previous part.',300)}
{step(5,'c_sl3.png','Exit segment added – the climb ends level','Add an <b>exit segment</b> (part type Exit segment, ＋, Enter). It brings the climb back to level and stands on an exit strut SE.',520)}
{fig('c_sl_3d.png','The ramp in 3D',560)}
<h2>Kinks</h2>
<p>Where the gradient changes between two parts there is a kink. In standard mode a convex kink (∧) may be at most 1 % and a concave kink (∨) at most 2 % (a concave kink over 1 % is an information, NEM 101). Bigger kinks are errors. In Expert mode you set your own limits.</p>
{figs(('c_sl_kink.png','Example of an error: the short straight set to 1 % – kinks too big and a red strut',520),('c_sl_kink_checks.png','The same errors in the Checks list',280))}
<p>Fix it with smaller gradient steps, with <b>Align to level</b>, or with <b>Connect free ends…</b>, which builds the transition from catalogue parts (see <a href="c6-assemblies.html">Connecting assemblies</a>). Gradients over 3 % are reported as a warning – see Part 3, <a href="t02-gradients.html">Gradients</a>.</p>
''', GC))

P.append(('c5-edge.html', 1, 'Connecting to a Baseboard edge', f'''
<p>A track can end on the edge of a Baseboard, e.g. a Baseboard on SA struts or a hidden station. The program builds the connection with a <b>connecting segment</b>, adds straights if needed and solves the height. The example: a straight on struts S1+1SR (top 86.2 cm) and a small Baseboard on SA struts with its top at 86 cm.</p>
{step(1,'c_e0.png','A track ending in front of a small Baseboard on SA struts','The free end of the track points at the left edge of the small Baseboard, 28 cm away.',520)}
{step(2,'c_e1.png','Connect to baseboard: suitable edges highlighted green, the free end marked','Select the last part and click <b>Connect to baseboard</b> '+ic('p_board')+' in its palette (or <i>Free end → Connect to baseboard</i> in the floating panel). The Baseboard edges are highlighted; click the edge the track should connect to. Esc cancels.',520)}
{step(3,'c_e_dlg.png','Heights do not match – automatic variants','The track end is 2.2 mm above the Baseboard top (±1 mm is accepted without changes), so the program offers <b>variants</b>, each with its kinks and gradients: a slope of the connecting segment, or a height profile with inserted parts. Choose one with its button.',420)}
{step(4,'c_e_report.png','Report: inserted parts, shortened connecting segment, height compensated','After connecting, a report lists the inserted parts, how the connecting segment was shortened and how the height difference was compensated.',420)}
{figs(('c_e2_zoom.png','Detail: inserted straight hct9653 and the shortened connecting segment',520),('c_e_3d.png','The connection in 3D',420))}
<h2>Limits</h2>
<ul><li><b>Angle</b>: the track may meet the edge at up to 60° from the perpendicular. In Expert mode 60–80° is possible with a cut and bevelled straight; never more than 80°.</li>
<li>The edge must lie <b>in front of the free end</b> across the full width of the connecting segment, and it must be the <b>first edge</b> in the direction of the track (the track must not run over the Baseboard).</li>
<li><b>Distance</b> is made up with standard straights and a shortened connecting segment. If that is not possible (too close or an unsuitable distance), Expert mode uses a cut straight.</li>
<li><b>Height</b>: up to ±1 mm the track connects directly. Otherwise you get variants: slope of the connecting segment, exit on a level, change of gradient of the sloped section before the end, connection without slope, or shims under SA struts. Each variant states whether it fits.</li>
<li>The end of a <b>floor above an assembly</b> cannot change its slope – change the Baseboard height or the floor height instead.</li></ul>
{figs(('c_e_angle.png','Angle 65° – over the limit of 60°',360),('c_e_close.png','Unsuitable distance – needs Expert mode',360))}
{fig('c_e_dlg86.png','Baseboard 6 cm higher: the difference of 57.8 mm cannot be compensated – the dialog explains why and what to change',420)}
''', GC))

P.append(('c6-assemblies.html', 1, 'Connecting assemblies', f'''
<p>Two assemblies can be joined in two ways: by aligning one to the axis of the other (<b>End axes</b>), or by letting the program find connecting parts (<b>Connect free ends…</b>). Both are in the block <i>Connect ends</i> of the floating panel.</p>
{fig('c_j_panel.png','Block Connect ends with the locks',300)}
<h2>End axes – connect assemblies</h2>
{step(1,'c_j0.png','Two assemblies, the second one slightly turned and shifted','Assembly 2 lies roughly in line with Assembly 1, but it is turned by 8° and shifted.',480)}
{step(2,'c_j_ax1.png','End axes: dashed axes from every free end','Click <b>End axes – connect assemblies</b>. Dashed axes are shown from every free end. Click a free end of the assembly you want to <b>move</b> (here the left end of Assembly 2) …',480)}
{step(3,'c_j_ax2.png','Assembly 2 turned onto the axis of Assembly 1, gap 46 cm','… then the end it should align to (the right end of Assembly 1). Assembly 2 turns and moves onto the axis. A second pair of clicks slides it along the axis to another end. Press <b>Enter</b> to fill the gap.',480)}
{step(4,'c_j_ax3.png','Gap filled with a straight hct9655','The program asks whether to fill the gap with straight segments and inserts them (here one 46 cm straight). If no combination of standard straights fits, Expert mode uses a cut straight. Esc ends the mode.',480)}
<h2>Connect free ends…</h2>
{step(5,'c_jf0.png','Two assemblies at right angles','Select both assemblies (Shift+click) and click <b>Connect free ends…</b>.',480)}
{step(6,'c_jf_var.png','Window Connect free ends with the found variants','Set the max. gradient, choose whether assemblies may be moved in the plan, and click <b>Find variants</b>. Variants without cutting come first; each shows the number of parts, cuts and the max. gradient. A click on a variant shows its preview in the drawing.',300)}
{step(7,'c_jf1.png','Variant 1 applied: curve – straight – curve','<b>Apply</b> inserts the parts. Undo (Ctrl+Z) removes them again.',480)}
<ul><li>Existing assemblies keep their gradient profile – they may only move up or down and tilt as a whole. New parts get a gradient within the kink limits.</li>
<li><b>Move assemblies in plan</b> allows a selected assembly without 📌 to be moved and turned onto a suitable end.</li></ul>
<h2>Locks</h2>
<p>🔒 <b>Lock height</b> and 📌 <b>Lock position</b> protect finished tracks, for one part or for the whole assembly. Any change that would move a locked part is undone with a message. A partly locked assembly shows “–” in its checkbox.</p>
''', GC))

P.append(('c7-floor.html', 1, 'Floor above an assembly', f'''
<p>For parallel tracks above each other (e.g. a hidden station under a visible one) you don’t need to build the upper track again. <b>▤ Add floor above assembly</b> (block <i>Assembly</i> of the floating panel) creates a copy exactly above it, higher by a whole number of SR extensions.</p>
{step(1,'c_f1.png','Assembly 1 with its floor (Assembly 1 – floor 2) above it','The floor is named after its assembly (<i>Assembly 1 – floor 2</i>). In the plan it covers the assembly below.',480)}
{fig('c_f_side.png','In 3D: the floor 110 mm above the assembly, on shared struts',600)}
<ul><li>The floor follows the assembly below – its position, rotation and slope – and stands on shared struts.</li>
<li>Its height changes only by whole SR extensions.</li>
<li>Its end cannot adapt the slope when connecting to a Baseboard edge.</li></ul>
''', GC))

P.append(('c8-rondela.html', 1, 'Rondela', f'''
<p>The Rondela is a helix that brings a track up to another level in a small area. The ready-made Rondela is a compact product (kit): all parts and struts are in the package, the heights and the gradient are given by the product, only the exit is free.</p>
{step(1,'c_r_sec.png','Left panel, section Rondela','In the left panel open <b>Rondela</b> and click <b>◎ Insert Rondela…</b>.',260)}
{step(2,'c_r_dlg.png','Floating window Insert Rondela','A window with the settings opens: version (single / double-track), radius, base circle (1.0 or 1.5 turns), extension rings (0–15) and direction. The plan view and the height diagram show the result; below are the total turns, the height of the exit start, the parts, the products and the price. Click <b>Insert into scene</b>.',400)}
{step(3,'c_r1.png','Rondela placed: entry segment on the Baseboard, two turns, exit at the top','Click on the Baseboard where the centre of the circle should be (R rotates it before the click). The Rondela is inserted as one assembly.',500)}
{step(4,'c_r2.png','A straight attached to the exit','Continue from the exit end like from any free end – here a straight was attached.',500)}
{fig('c_r_3d.png','The Rondela in 3D',560)}
<ul><li>The whole Rondela moves and rotates as one assembly.</li>
<li>Curved segments of the Rondela can be swapped for segments with a turnout (floating panel), also several one after another with <b>Next turnout ▶</b>; each can be restored later.</li></ul>
{note('Inside a Rondela the tracks cross at a small distance (about 95 mm). These crossings are listed as warnings so that you can check the clearance; they are given by the product.','warn')}
''', GC))

P.append(('c9-selected.html', 1, 'Floating panel Selected part', f'''
<p>All tools for the selected part and its assembly are in the floating panel <b>Selected part</b>. Open it with {ic('selwin')} in the top bar; it can be moved by its header, collapsed with ⌃, closed with × and made taller or shorter by dragging its bottom-right corner.</p>
{figs(('c_sw1.png','The panel with collapsed blocks',300),('c_sw0.png','The panel with open blocks',300))}
<table class="t"><tr><th>Block</th><th>Content</th></tr>
<tr><td>Header</td><td>Part number and name, assembly name (editable), level / climb, number of parts, fixed point, top surface Z, first strut, max. strut spacing.</td></tr>
<tr><td>Slope</td><td>Applies to, Gradient, Set, Align to level, Take from previous, Rise of the whole climb – <a href="c4-slopes.html">Gradients</a>.</td></tr>
<tr><td>Strut ends</td><td>Z end cap – <a href="c3-struts.html">Struts</a>.</td></tr>
<tr><td>Connect ends</td><td>End axes, Connect free ends…, locks – <a href="c6-assemblies.html">Connecting assemblies</a>.</td></tr>
<tr><td>Track bed</td><td>Track bed under the assembly and the reserve – <a href="d1-bed.html">Track bed</a>.</td></tr>
<tr><td>Assembly</td><td>Reverse direction, reverse slope, Align to baseboards (entry + exit), Add floor above assembly, Fixed point bottom surface Z with ▼ ▲, Delete assembly.</td></tr>
<tr><td>Section struts</td><td>Struts of the section by type; a click highlights them in the drawing.</td></tr></table>
{note('Shift+click adds parts to the selection. With several parts selected, “Applies to → selected parts” changes them together.')}
''', GC))

# ---------------- D · Track bed ----------------
P.append(('d1-bed.html', 1, 'Track bed on assemblies', f'''
<p>Track bed is a black damping layer 5 mm thick (H0) under the track. On assemblies it is <b>generated automatically</b> – straight bed under straight parts, curved bed under curves, special pieces under turnouts. You only switch it on or off for each assembly.</p>
{figs(('d_t0.png','Assembly with track bed (darker parts)',460),('d_t_off.png','The same assembly without track bed',460))}
{step(1,'d_t_sw.png','Floating panel, block Track bed','Select a part of the assembly and in the block <b>Track bed</b> of the floating panel tick or untick <b>Track bed under assembly</b>. The text shows which bed the selected part gets and how many pieces the whole assembly needs. New parts attached to the assembly take the setting over.',360)}
{step(2,'d_sec0.png','Right panel, section Track bed','The section <b>Track bed</b> in the right panel shows the summary (pieces on tracks and on Baseboards) and the tools for track bed on Baseboards (next page).',300)}
<p><b>Straight track bed reserve [%]</b>: straight bed is counted from the total length of straight parts with bed, plus a reserve for cutting mistakes (10 % by default).</p>
{fig('d_t_3d.png','Track bed under the assembly in 3D',560)}
''', GD))

P.append(('d2-bed-boards.html', 1, 'Track bed on Baseboards', f'''
<p>Where a track lies directly on a Baseboard (e.g. a station, a hidden station or a scenic area), you lay the track bed pieces yourself – like track parts – and you can fill areas with a whole sheet or part of a sheet. The tools are in the right panel, section <b>Track bed</b> → <i>Track bed on baseboards</i>.</p>
<h2>Standard pieces, laid like a track</h2>
{step(1,'d_sec1.png','Track bed part and the small ＋','Choose the <b>Track bed part</b> (straight, curved, turnout pieces, or the sheet 60 × 40) and click the small <b>＋</b> next to it.',300)}
{step(2,'d_b1.png','The first straight piece and the green points','Click into the Baseboard: the piece is laid there. Green points mark the free ends of track bed with the same width.',460)}
{step(3,'d_b3.png','Three straights, a curve and another straight','<b>Enter</b> adds the next piece to the end of the last one, a click on a green point attaches it to that end. You can change the part between pieces (here a curve). <b>F</b> turns the next curve the other way. <b>Esc</b> ends laying.',460)}
<p>Pieces snap by their ends to other track bed, to ends of track parts with bed, and to corners and edges of Baseboards. A selected piece can be moved, rotated, mirrored, duplicated and deleted like other objects (palette, top bar, Shift+click or window selection).</p>
<h2>Whole sheet or part of a sheet</h2>
{step(4,'d_sec_sheet.png','Sheet 60 × 40 with Part of sheet','Choose the sheet <i>hct9635 60 × 40</i> and in <b>Part of sheet</b> the size: whole sheet, ½ lengthwise / crosswise, ⅓, ¼, ⅙, a strip or your own size. Click ＋ and then the Baseboard. A sheet piece snaps by its corner to another piece of track bed.',300)}
{step(5,'d_s1.png','A half sheet and a quarter overlapping it – collision','Here a half sheet (60 × 20 cm) and a quarter (30 × 20 cm) are combined. Where pieces overlap, the program reports it (dashed outline and a line in the Checks).',460)}
{fig('d_s1_checks.png','Overlap of two track bed pieces in the Checks',300)}
<p>Sheet pieces are not listed one by one in the parts bill – the program fits them into whole 60 × 40 sheets and adds a cutting plan.</p>
<h2>No collision – your own shapes</h2>
{step(6,'d_sel1.png','Selected track bed piece with No collision','To build your own shape from overlapping pieces, select the piece and tick <b>No collision</b>. Its overlap with other track bed is no longer reported – you cut the excess off with a knife. In the plan the piece is marked with ▶◀.',300)}
{step(7,'d_s2.png','The quarter with No collision – no warning','The overlap is now accepted.',460)}
{step(8,'d_multi.png','Two pieces selected: one checkbox for all','With several pieces selected (Shift+click) the section shows one <b>No collision</b> checkbox for all of them. A “–” means it is set only for some; a click sets it for all, the next click removes it from all.',300)}
<h2>Automatic cut at the Baseboard edge</h2>
{step(9,'d_s3.png','A piece over the outer edge of the Baseboard is cut off automatically','A piece that reaches over the <b>outer edge</b> of the Baseboards is cut automatically along that edge (in the plan and in 3D). Only the edges of the Baseboard the piece lies on count – a Baseboard built above it does not cut. Between two neighbouring Baseboards nothing is cut.',460)}
{fig('d_s_3d.png','Track bed on the Baseboards in 3D',560)}
{note('In a Baseboard with hidden station only track bed may lie on the inner floor; a piece there keeps the height of the floor (see <a href="b6-hidden.html">Baseboard with hidden station</a>).')}
''', GD))

# ---------------- E · Settings and finishing ----------------
P.append(('e1-expert.html', 1, 'Expert mode', f'''
<p>Expert mode (right panel, last section) is for experienced builders. It allows things the standard mode does not: own limits, 1 mm spacers under struts and cut standard segments.</p>
{figs(('e_x_off.png','Expert mode off',300),('e_x_on.png','Expert mode on – the settings',300))}
<ul><li><b>Largest convex / concave slope kink [%]</b> – your own limits (convex 0.5–2 %, concave 0.5–5 %).</li>
<li><b>Track</b> with bed / without bed and the <b>track height above the base</b> per scale – the clearance is then calculated exactly.</li>
<li><b>Max. strut distance [cm]</b> per scale – at most 10 cm over the default (half of the longest straight segment); <i>Default</i> restores it.</li>
<li><b>Catenary</b> (profile NEM 102 HL5) raises the required clearance.</li>
<li><b>Restore defaults</b>; <b>Use as default</b> keeps the settings in the browser for new projects.</li></ul>
<h2>Spacers under struts</h2>
<p>In Expert mode the program may put 1 mm spacers under struts, so a track can lie a few millimetres above a strut level.</p>
{figs(('e_x0.png','Standard mode: the track is 3 mm above level S1 – red labels S1 +3.0',460),('e_x1.png','Expert mode: struts S1+3 (three 1 mm spacers)',460))}
<h2>Cut segments</h2>
<p>Where no combination of standard parts fits (a gap, a connection to a Baseboard edge, a connection at 60–80°), Expert mode uses a standard segment cut to the needed length or bevelled (✂). The cut is listed with the part.</p>
''', GE))

P.append(('e2-checks.html', 1, 'Checks', f'''
<p>The section <b>Checks</b> (left panel, last) checks the whole project all the time. The number in its title shows how many messages there are.</p>
{fig('e_ch.png','Checks of the basic scene: no errors, one warning (tracks crossing)',300)}
<ul><li><span class="dot red"></span><b>Errors</b> (red) – the layout cannot be built like this: a strut that does not fit, a collision, a kink over the limit, a strut without a Baseboard, an unsupported Baseboard …</li>
<li><span class="dot blue"></span><b>Warnings</b> (blue) – check it: tracks crossing (clearance), a gradient over 3 %, an S-curve without a straight, overlapping track bed …</li>
<li><span class="dot grey"></span><b>Information</b> (grey) – e.g. a concave kink between 1 and 2 %, notes about a Rondela kit or the Expert settings.</li></ul>
{step(1,'e_ch_hl.png','A click on a message highlights the parts in the drawing','Messages are grouped by assembly; <i>#number</i> is the part number shown in the part label. Click a message to highlight the parts in the drawing. <b>Expand / Collapse</b> shows or hides all messages.',460)}
<p>Examples of errors and their solutions are on the pages <a href="c4-slopes.html">Gradients</a> (kinks), <a href="c1-placing.html">Placing track parts</a> (track too low) and <a href="d2-bed-boards.html">Track bed on Baseboards</a> (overlap). The rules behind the messages are in Part 3, <a href="t07-checks.html">Rules in the program</a>.</p>
''', GE))

P.append(('e3-summary.html', 1, 'Summary and notes', f'''
<h2>Summary</h2>
{step(1,'e_sum.png','Section Summary','The section <b>Summary</b> (left panel) shows the size of the layout, the price and the number of parts. Type <b>Your budget</b> and the program compares the price of the layout with it.',300)}
<h2>Notes</h2>
{step(2,'e_note_dlg.png','New note','In the section <b>💬 Notes</b> click <b>Add note</b> and then an object (Baseboard, frame, track part, track bed piece) or an empty place. Write the text and click <b>Save</b>. <i>Show in the parts bill</i> adds the note to the bill and the print.',420)}
{step(3,'e_notes1.png','The list of notes','Notes are numbered yellow bubbles in the drawing; they move with their object. The list shows all notes – click one to zoom to its object. <i>show</i> hides or shows the bubbles.',300)}
''', GE))

P.append(('e4-bill.html', 1, 'Parts bill and printing', f'''
<h2>Parts bill</h2>
{fig('e_bill.png','Parts bill of the basic scene')}
<p><b>Parts bill</b> (top right) shows one list of everything: Baseboards, frames, track segments, struts and strut sets, Z end caps, track bed and Rondelas. Quantities are rounded up to whole packs; the columns show used units, units per pack, order packs, spare units and prices. Rows with a problem show the number of the message (as on the <i>Project check</i> print page).</p>
<ul><li><b>Load price list</b> loads your own prices; <b>Export CSV</b> saves the list for a spreadsheet; <b>Print</b> prints it.</li>
<li>Prices are in € in all languages except Czech (Kč).</li>
<li><i>Show baseboards in the RTI variant</i> lists the ready-assembled Baseboards.</li></ul>
<h2>Printing</h2>
{step(1,'e_print.png','Print dialog','<b>🖨 Print</b> (top right) opens the print dialog.',380)}
<ul><li><b>Plan with grid</b> – letters and numbers mark the squares (10, 5 or 1 cm); A1 is the bottom-left corner.</li>
<li><b>Detail (selected area)</b> – drag a rectangle; it is printed in a larger scale with the same grid names.</li>
<li><b>Parts bill</b>, paper A4 / A3, room and plan picture, prices, notes.</li>
<li><b>Project check</b> – a page with all errors and warnings, numbered as in the bill.</li></ul>
{note('Set the scale to 100 % in the print dialog of the browser (not “Fit to page”), otherwise the scale of the plan is not exact.','warn')}
''', GE))

P.append(('e5-files.html', 1, 'Files, undo and shortcuts', f'''
<h2>Project files</h2>
<ul><li>{ic('new')} <b>New project</b> starts an empty project.</li>
<li>{ic('save')} <b>Save</b> stores the whole project (Baseboards, tracks, track bed, layers, groups, notes, settings) in an <code>.itrack</code> file; {ic('load')} <b>Load</b> opens it. The project name is the file name.</li>
<li>{ic('expasm')} / {ic('impasm')} export / import one track assembly, e.g. to use it in another project.</li>
<li>The program keeps the work in progress in the browser and offers to restore it when you open it again. Older project files open in the new version.</li></ul>
<h2>Undo</h2>
<p>{ic('undo')} <b>Undo</b> (Ctrl+Z) and {ic('redo')} <b>Redo</b> (Ctrl+Y) work for Baseboards, tracks and track bed.</p>
<h2>Keyboard shortcuts</h2>
<table class="t"><tr><th>Keys</th><th>Action</th></tr>
<tr><td>Ctrl+Z / Ctrl+Y</td><td>Undo / Redo</td></tr>
<tr><td>Delete</td><td>Delete the selection</td></tr>
<tr><td>Ctrl+D</td><td>Add the same track part / duplicate track bed</td></tr>
<tr><td>Ctrl+Shift+D</td><td>Duplicate the assembly</td></tr>
<tr><td>R / Shift+R</td><td>Rotate the assembly by +15° / −15°</td></tr>
<tr><td>F</td><td>Flip curve (also the next track bed curve while laying)</td></tr>
<tr><td>Alt+Z</td><td>Place on top of…</td></tr>
<tr><td>Enter</td><td>Attach to the preselected free end / next track bed piece</td></tr>
<tr><td>Esc</td><td>Cancel the current command</td></tr>
<tr><td>Shift + click</td><td>Add to / remove from the selection</td></tr>
<tr><td>Alt + drag</td><td>Move only the own chain of an assembly</td></tr></table>
''', GE))

P.append(('e6-example.html', 1, 'Example layout', f'''
<p>A complete layout of 6.0 × 2.4 m that combines what the previous pages show: two rows of Baseboards on base frames, two Rondelas, a Baseboard with hidden station on SA struts, Baseboards raised on SA struts with track bed, tracks on struts with gradients and kinks, track bed on Baseboards and, on the right, a double-track oval in scale N.</p>
<p>The plan shows the labels of struts, gradients and kinks as the program draws them; open the 3D view to see the heights.</p>
<p><a class="dl" href="../example/I-Track_example_en.itrack" download>⬇ Download the example layout (.itrack)</a> – open it in the program with <b>Load</b> and try every step yourself.</p>
{fig('big_scene.png','Example layout – plan')}
{fig('big_scene_3d.png','Example layout – 3D')}
''', GE))

# ---------------- Part 3 · Technical information ----------------
P.append(('t01-scales.html', 2, 'Scales and strut sets', '''
<p>I-Track parts exist for four scales. The scale is chosen in the top bar; parts of different scales never join.</p>
<table class="t"><tr><th>Scale</th><th>Gauge G</th><th>Basic struts S1 … S12</th><th>SR extension</th><th>Exit struts</th><th>Max. strut spacing</th></tr>
<tr><td>H0, Märklin</td><td>16.5 mm</td><td>27.2 … 128.0 mm (step ≈ 9.2)</td><td>110 mm</td><td>SE360 136.6 / 140, SE540 191.6 / 195 mm</td><td>[[SP:H0]] cm</td></tr>
<tr><td>TT</td><td>12.0 mm</td><td>15.9 … 81.0 mm (step ≈ 5.9)</td><td>71 mm</td><td>SE360 88.5, SE540 124 mm</td><td>[[SP:TT]] cm</td></tr>
<tr><td>N</td><td>9.0 mm</td><td>12.4 … 60.5 mm (step ≈ 4.4)</td><td>52.5 mm</td><td>SE360 65.8, SE540 92 mm</td><td>[[SP:N]] cm</td></tr></table>
<p>Possible strut heights are therefore S<sub>n</sub> + k · SR. A strut height that differs by more than 0.3 mm from such a level is an error. Only in Expert mode can it be evened out with 1 mm spacers.</p>
<h2>Segment and rib</h2><table class="t"><tr><th>Scale</th><th>Segment</th><th>Rib under the segment</th></tr><tr><td>H0, Märklin, TT</td><td>5 mm</td><td>10 mm</td></tr><tr><td>N</td><td>3 mm</td><td>8 mm</td></tr></table>
<p>Height of a track above the Baseboard: top surface of the track = top of the Baseboard + strut + segment (5 mm; N 3 mm).</p>
<h2>Rail systems</h2>
<p>The segments carry the track of a rail system of the same scale, e.g. H0 Roco Line, Märklin C track, TT Tillig, N Fleischmann.</p>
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
<p>Every crossing is a blue warning with the calculated structure height: difference of top surfaces − segment − rib (H0 / Märklin / TT 5 + 10 mm, N 3 + 8 mm). The needed value is the NEM 102 profile + damping pad + track (without / with bed); Expert mode calculates it exactly for your track type and with catenary. Tracks at the same level that overlap are a collision (error).</p>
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
<tr><td>Segment / rib</td><td>H0, Märklin, TT 5 / 10 mm; N 3 / 8 mm</td></tr><tr><td>Spacers under struts</td><td>1 mm, only in Expert mode</td></tr></table>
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
