# Anleitung v2 – Deutsch. Seite: (Datei, Teil, Titel, html[, Gruppe])
import content_de as _v1
IMGL = 'de'
def fig(src, cap, w=None):
    st = f' style="width:min(100%,{w}px)"' if w else ''
    return f'<figure><a href="../img/{IMGL}/{src}" target="_blank"><img src="../img/{IMGL}/{src}" alt="{cap}"{st}></a><figcaption>{cap}</figcaption></figure>'

def figs(*items):
    return '<div class="figrow">' + ''.join(fig(*i) for i in items) + '</div>'

def step(n, src, cap, text, w=None):
    return f'<div class="stp">{fig(src, cap, w)}<div class="tx"><p><span class="n">{n}</span>{text}</p></div></div>'

def ic(n):
    return f'<img class="ic" src="../img/{IMGL}/ic/{n}.png" alt="">'

def note(t, kind='tip'):
    return f'<div class="note {kind}">{t}</div>'

GA, GB, GC, GD, GE = 'A · Grundlagen', 'B · Grundkonstruktion', 'C · Trassen', 'D · Gleisbett', 'E · Einstellungen und Abschluss'

L = {}
L['ui'] = dict(title='I-Track Konfigurator – Anleitung', home='Inhalt', prev='Zurück', next='Weiter',
               part=['Teil 1 – Vorwort', 'Teil 2 – Anleitung', 'Teil 3 – Technische Informationen'],
               printall='Ganze Anleitung drucken', menu='Menü', lang='Sprache',
               intro='Diese Anleitung beschreibt die aktuelle Version des I-Track Konfigurators. Teil 1 ist ein kurzes Vorwort, Teil 2 erklärt das Programm Funktion für Funktion an kleinen Beispielen, Teil 3 enthält die technischen Regeln, die das Programm verwendet.',
               demo='Beispielanlage herunterladen (.itrack)')

FOREWORD = [p for p in _v1.P if p[0].startswith('p1')][0][3]
EXAMPLE = '../example/I-Track_example_de.itrack'

P = []
P.append(('p1-foreword.html', 0, 'Vorwort', FOREWORD))

# ---------------- A · Grundlagen ----------------
P.append(('a1-window.html', 1, 'Programmfenster', f'''
<p>Das Programmfenster hat in der Mitte eine Zeichnung und links und rechts je ein Seitenpanel. Die Zeichnung zeigt Ihre Anlage von oben; das linke Panel enthält die Grundkonstruktion (Basisplatten, Unterbauten, Rondela), das rechte die Hochtrassen.</p>
{fig('window.png','Programmfenster mit einem kleinen Beispiel: zwei Basisplatten auf Unterbauten, eine untere Trasse und eine obere Trasse, die darüber kreuzt')}
<table class="t num"><tr><th>#</th><th>Bereich</th><th>Inhalt</th></tr>
<tr><td>1</td><td>Kopfzeile</td><td><b>Stückliste</b>, <b>Drucken</b>, <b>Anleitung</b>, dunkles / helles Erscheinungsbild, Sprache. ⏱ Leistung zeigt, wie lange das Zeichnen dauert.</td></tr>
<tr><td>2</td><td>Linkes Panel – Grundkonstruktion</td><td>Ebenen, Basisplatten, Rondela, Unterbauten, Übersicht, Notizen, Prüfungen.</td></tr>
<tr><td>3</td><td>Obere Leiste, Zeile 1</td><td>Projekt und Ansicht – siehe <a href="a3-toolbar1.html">Obere Leiste, Zeile 1</a>.</td></tr>
<tr><td>4</td><td>Obere Leiste, Zeile 2</td><td>Werkzeuge für die Auswahl – siehe <a href="a4-toolbar2.html">Obere Leiste, Zeile 2</a>.</td></tr>
<tr><td>5</td><td>Zeichnung (Grundriss)</td><td>Die Anlage von oben gesehen. Höhere Objekte verdecken tiefere. Das gestrichelte Rechteck ist die Arbeitsfläche (Ihr Raum).</td></tr>
<tr><td>6</td><td>Rechtes Panel – Hochtrassen</td><td>Trassen, Gleisbett, Expertenmodus.</td></tr>
<tr><td>7</td><td>Prüfungen</td><td>Die Zahl der Fehler (rot) und Warnungen (blau).</td></tr>
<tr><td>8</td><td>Legende</td><td>Farben der Trassenteile in der Zeichnung.</td></tr></table>
<h2>Was Sie bauen können</h2>
<p>Die kleinen Beispiele dieser Anleitung zeigen jeweils eine Funktion. Eine vollständige Anlage kann so aussehen – sie ist am Ende von Teil 2 beschrieben, unter <a href="e6-example.html">Beispielanlage</a>.</p>
{fig('big_scene.png','Beispiel einer vollständigen Anlage')}
''', GA))

P.append(('a2-panels.html', 1, 'Seitenpanels', f'''
<p>Die Seitenpanels können offen bleiben oder sich am Fensterrand verstecken, damit die Zeichnung mehr Platz hat.</p>
<h2>Abschnitte</h2>
<p>Jedes Panel ist in Abschnitte gegliedert (Ebenen, Basisplatten, Trassen, …). Ein Klick auf den Titel eines Abschnitts öffnet oder schließt ihn. Eine Zahl neben dem Titel (z. B. bei Prüfungen) zeigt, wie viele Meldungen warten.</p>
<h2>Panel fixieren und lösen</h2>
{step(1,'pin_left.png','Die Nadel oben rechts im linken Panel',f'Die Nadel {ic("pin")} oben in jedem Panel hält das Panel <b>fest</b> (fixiert). Das ist der normale Zustand nach dem ersten Start.',260)}
{step(2,'a_unpinned.png','Beide Panels gelöst – die Zeichnung nutzt die ganze Breite','Ein Klick auf die Nadel <b>löst</b> das Panel. Es versteckt sich am Fensterrand und die Zeichnung wird breiter.',520)}
{step(3,'a_reveal.png','Maus am linken Rand – das linke Panel gleitet über die Zeichnung','Fahren Sie mit der Maus ganz an den Fensterrand: Das versteckte Panel gleitet über die Zeichnung. Verlässt die Maus das Panel, versteckt es sich wieder. Ein weiterer Klick auf die Nadel fixiert das Panel wieder.',520)}
{note('Das Programm merkt sich für jedes Panel, ob es fixiert ist.')}
''', GA))

P.append(('a3-toolbar1.html', 1, 'Obere Leiste, Zeile 1', f'''
{fig('bar1.png','Obere Leiste, Zeile 1')}
<table class="t icons">
<tr><td>{ic('undo')}{ic('redo')}</td><td><b>Rückgängig / Wiederholen</b> (Strg+Z / Strg+Y) – für Basisplatten und Trassen gemeinsam.</td></tr>
<tr><td>{ic('new')}</td><td><b>Neues Projekt.</b> Daneben: der Projektname und der <b>Maßstab</b>. Der Maßstab gilt für Basisplatten und Trassen; <i>Alle</i> zeigt Teile aller Maßstäbe.</td></tr>
<tr><td>{ic('load')}{ic('save')}</td><td><b>Laden / Speichern</b> des Projekts (.itrack-Datei) – siehe <a href="e5-files.html">Projektdateien</a>.</td></tr>
<tr><td>{ic('impasm')}{ic('expasm')}</td><td><b>Baugruppe importieren / exportieren</b> – eine Trassen-Baugruppe als Datei, z. B. um sie in einem anderen Projekt zu verwenden.</td></tr>
<tr><td>{ic('fit')}</td><td><b>Gesamte Anlage</b> – so zoomen, dass alles sichtbar ist.</td></tr>
<tr><td>{ic('area')}</td><td><b>Arbeitsfläche</b> – auf die Arbeitsfläche (den Raum) zoomen.</td></tr>
<tr><td>{ic('mz')}</td><td><b>Z messen</b> – Oberseiten und lichter Abstand zwischen zwei Teilen.</td></tr>
<tr><td>{ic('zq')}</td><td><b>Z?</b> – Höhen aller Objekte an einem Punkt.</td></tr>
<tr><td>{ic('mxy')}</td><td><b>2D-Messung</b> – ungefährer Abstand im Grundriss.</td></tr>
<tr><td>{ic('selwin')}</td><td><b>Ausgewähltes Teil</b> – öffnet oder schließt das schwebende Panel mit den Daten und Werkzeugen des ausgewählten Trassenteils.</td></tr>
<tr><td>{ic('3d')}</td><td><b>3D</b> – wechselt zwischen Grundriss und 3D-Ansicht.</td></tr>
</table>
<p>Die drei Messwerkzeuge und die 3D-Ansicht werden Schritt für Schritt auf der Seite <a href="a6-3d.html">3D-Ansicht und Messen</a> gezeigt. Rechts in der Zeile sehen Sie, wie viele Objekte ausgewählt sind, und den aktuellen Zoom.</p>
''', GA))

P.append(('a4-toolbar2.html', 1, 'Obere Leiste, Zeile 2', f'''
{fig('bar2.png','Obere Leiste, Zeile 2')}
<table class="t icons">
<tr><td>{ic('snap')}</td><td><b>An Ecken und Kanten einrasten</b> – Basisplatten, Unterbauten und Trassenenden rasten beim Ziehen aneinander ein.</td></tr>
<tr><td>{ic('grid')}</td><td><b>Bewegungsraster</b> – Objekte bewegen sich in Schritten; der Schritt in cm steht im Feld daneben.</td></tr>
<tr><td>{ic('group')}{ic('ungroup')}</td><td><b>Gruppieren / Gruppe auflösen</b> der ausgewählten Objekte – siehe <a href="a5-select.html">Auswählen und Verschieben</a>.</td></tr>
<tr><td>{ic('manip')}</td><td><b>Gesamte Auswahl bewegen</b> – alle ausgewählten Objekte gemeinsam verschieben und drehen.</td></tr>
<tr><td>{ic('selall')}{ic('selnone')}</td><td><b>Alles auswählen / Auswahl aufheben.</b></td></tr>
<tr><td>{ic('color')}</td><td><b>Farbe</b> der ausgewählten Basisplatten und Teile. Trassen verwenden die Farbe ihrer Ebene.</td></tr>
<tr><td>{ic('placeon')}</td><td><b>Ebene</b> und <b>Höhe Z</b> der Auswahl sowie <b>Aufsetzen auf…</b> (Alt+Z).</td></tr>
</table>
<h2>Höhe Z</h2>
<p>Jedes Objekt hat eine Höhe Z – die Höhe seiner <b>Unterseite</b> über dem Boden in cm. Die Oberseite ist Z plus die Dicke. Ein 66 cm hoher Unterbau steht bei Z = 0 und seine Oberseite liegt bei 66 cm; eine Basisplatte darauf hat Z = 66 cm und ihre Oberseite bei 72 cm. Sie können jederzeit einen Wert in das Feld Z eingeben.</p>
{note('Bei einem ausgewählten Trassenteil zeigt das Feld Z die Oberseite der Trasse und ist nur zur Anzeige. Trassenhöhen stellen Sie mit den Neigungswerkzeugen ein – siehe <a href="c4-slopes.html">Steigungen</a>.')}
<h2>Aufsetzen auf…</h2>
<p>Verschiebt das ausgewählte Objekt nach oben oder unten, sodass es genau auf der Oberseite eines anderen Objekts liegt. Beispiel: Eine Basisplatte liegt auf dem Boden (Z = 0) über einem Unterbau.</p>
{step(1,'a_po1.png','Die auf dem Boden liegende Basisplatte ist ausgewählt (Z = 0 / 6 cm)','Wählen Sie das Objekt, das sich bewegen soll – hier die Basisplatte. Ihre Beschriftung zeigt <i>Z = 0 / 6 cm</i> (unten / oben).',460)}
{step(2,'a_po2.png','Nach Aufsetzen auf… zeigt die Beschriftung am Cursor das Ziel','Klicken Sie auf <b>Aufsetzen auf…</b> (oder Alt+Z) und fahren Sie mit der Maus über das Ziel – den Unterbau. Die Beschriftung am Cursor zeigt, welches Objekt und welche Oberseitenhöhe verwendet wird.',460)}
{step(3,'a_po3.png','Die Basisplatte liegt jetzt auf dem Unterbau (Z = 66 / 72 cm)','Klicken Sie auf das Ziel. Die Basisplatte wird auf die Oberseite des Unterbaus gehoben: <i>Z = 66 / 72 cm</i>. Esc bricht den Befehl ab.',460)}
''', GA))

P.append(('a5-select.html', 1, 'Auswählen und Verschieben', f'''
<h2>Auswählen</h2>
{step(1,'a_sel1.png','Ein Klick wählt ein Trassenteil der unteren Trasse (rot); darüber erscheint die Palette','<b>Klicken</b> Sie auf ein Objekt, um es auszuwählen. Ein ausgewähltes Trassenteil ist rot umrandet und neben ihm erscheint eine kleine Palette mit Werkzeugen (siehe <a href="c2-assembly.html">Baugruppe und Palette</a>).',480)}
{step(2,'a_sel2.png','Umschalt+Klick fügt die obere Trasse zur Auswahl hinzu','<b>Umschalt+Klick</b> fügt ein weiteres Objekt zur Auswahl hinzu (oder entfernt es wieder).',480)}
{step(3,'a_marq1.png','Ein Rechteck auf freier Fläche aufziehen','<b>Auswahlrechteck:</b> Drücken Sie die Maustaste an einer freien Stelle und ziehen Sie ein Rechteck auf.',480)}
{step(4,'a_marq2.png','Alles innerhalb des Rechtecks ist ausgewählt','Beim Loslassen werden alle Objekte innerhalb des Rechtecks ausgewählt.',480)}
<h2>Übereinander liegende Objekte</h2>
{step(5,'a_cyc1.png','Erster Klick: die Basisplatte','Wo Objekte übereinander liegen (eine Basisplatte auf einem Unterbau), wählt der erste Klick das obere …',480)}
{step(6,'a_cyc2.png','Zweiter Klick an derselben Stelle: der Unterbau darunter','… und jeder weitere Klick an derselben Stelle das nächste Objekt darunter.',480)}
<h2>Verschieben und Drehen</h2>
{step(7,'a_drag.png','Ziehen der oberen Trasse – der Umriss zeigt die neue Lage','<b>Ziehen</b> Sie ein ausgewähltes Objekt, um es zu verschieben. Eine Trassen-Baugruppe bewegt sich immer als Ganzes; mit <b>Alt</b> nur die Kette des gehaltenen Teils.',480)}
{step(8,'a_rot.png','R dreht die ausgewählte Baugruppe um 15°','<b>R</b> dreht die ausgewählte Baugruppe um +15°, <b>Umschalt+R</b> um −15°. Eine genaue Lage und einen genauen Winkel geben Sie in der Palette ein (<b>Exakte Werte</b>).',480)}
<p>Esc oder {ic('selnone')} hebt die Auswahl auf; {ic('selall')} wählt alles aus.</p>
<h2>Gruppen</h2>
<p>Wählen Sie mehrere Objekte aus – z. B. eine Basisplatte und die Trassen darauf – und klicken Sie auf {ic('group')} <b>Gruppieren</b>. Eine Trassen-Baugruppe tritt einer Gruppe immer als Ganzes bei.</p>
<ul><li>Der erste Klick auf ein Mitglied wählt die ganze Gruppe; ein zweiter Klick auf dasselbe Objekt wählt nur dieses Objekt.</li>
<li>Verschieben, Drehen oder Ändern der Höhe einer Basisplatte in einer Gruppe nimmt ihre Trassen mit.</li>
<li>{ic('ungroup')} <b>Gruppe auflösen</b> hebt die Gruppe auf; die Objekte bleiben, wo sie sind.</li></ul>
''', GA))

P.append(('a6-3d.html', 1, '3D-Ansicht und Messen', f'''
<h2>3D-Ansicht</h2>
{step(1,'a_3d_iso.png','3D-Ansicht des kleinen Beispiels (Schrägansicht)',f'{ic("3d")} schaltet in die 3D-Ansicht. Drehen mit der linken Maustaste, verschieben mit der rechten (oder Umschalt + links), zoomen mit dem Mausrad. Trassen und Basisplatten lassen sich auch in 3D auswählen.',520)}
{fig('a_3d_bar.png','Schaltflächen der 3D-Ansicht: Schrägansicht, Von oben, Seite, Alles anzeigen',240)}
{figs(('a_3d_top.png','Von oben',470),('a_3d_side.png','Seite – hier sehen Sie die Stützen und die obere Trasse über der unteren',470))}
<h2>Z messen</h2>
{step(1,'a_mz1.png','Z messen: Das erste Teil (#2 der unteren Trasse) ist markiert',f'Schalten Sie {ic("mz")} <b>Z messen</b> ein und klicken Sie auf das erste Teil (eine Trasse oder eine Basisplatte).',480)}
{step(2,'a_mz2.png','Zweiter Klick – das Ergebnis: Oberseiten 75,2 cm und 97,2 cm, lichter Abstand 21,5 cm','Klicken Sie auf das zweite Teil. Das Fenster oben rechts zeigt beide Oberseiten und den lichten Abstand zwischen ihnen. Aufeinander liegende Teile haben einen Abstand von 0,0 cm. Der nächste Klick beginnt eine neue Messung.',480)}
<h2>Z?</h2>
{step(1,'a_zq.png','Z? an der Kreuzung: die Höhen aller Objekte an diesem Punkt',f'Schalten Sie {ic("zq")} <b>Z?</b> ein und klicken Sie auf einen Punkt auf einer Kante. Eine Liste zeigt die Oberseitenhöhen aller Objekte an diesem Punkt – hier beide Trassen, die Basisplatte und den Unterbau.',480)}
<h2>2D-Messung</h2>
{step(1,'a_mxy.png','2D-Messung: der Abstand zwischen zwei angeklickten Punkten',f'Schalten Sie {ic("mxy")} ein und klicken Sie auf zwei Punkte. Der ungefähre Abstand im Grundriss erscheint unten rechts.',480)}
''', GA))

# ---------------- B · Grundkonstruktion ----------------
P.append(('b1-layers.html', 1, 'Ebenen', f'''
<p>Jedes Objekt liegt auf einer <b>Ebene</b>. Mit Ebenen können Sie Teile der Anlage ausblenden, sperren oder durchscheinend machen, z. B. die Unterbauten, während Sie an den Trassen arbeiten.</p>
{step(1,'b_layers.png','Abschnitt Ebenen im linken Panel','Die Spalten sind: <b>aktive Ebene</b> (neue Objekte werden auf ihr abgelegt), <b>sichtbar</b>, <b>gesperrt</b>, <b>Beschriftungen</b> und <b>Transparenz</b> in % (0 = deckend). Das farbige Quadrat vor dem Namen ist die Ebenenfarbe.',260)}
{step(2,'b_layers_pen.png','Nach einem Klick auf ✎ lässt sich der Name bearbeiten','<b>Umbenennen:</b> Klicken Sie auf ✎ am Ende der Zeile, geben Sie den neuen Namen ein und drücken Sie Enter. Das geht bei jeder Ebene, auch bei <i>Gleisplan</i> und <i>Raum</i>.',260)}
{step(3,'b_layers_named.png','Die Ebene ist umbenannt','Der neue Name erscheint sofort. Ein Klick auf das farbige Quadrat ändert die Farbe der Ebene; gerade und gebogene Trassensegmente werden in der Farbe ihrer Ebene gezeichnet.',260)}
<h2>Transparenz und Sichtbarkeit</h2>
{figs(('b_layers_alpha.png','Ebene 1 (Basisplatten) mit 60 % Transparenz',470),('b_layers_hide.png','Ebene 1 und Unterbauten ausgeblendet – nur Trassen und Stützen bleiben',470))}
<ul><li>Eine <b>gesperrte</b> Ebene lässt sich weder auswählen noch verschieben; ein Klick geht an das Objekt darunter.</li>
<li><b>+ Ebene hinzufügen</b> fügt eine Ebene hinzu, die Basisplatten, Unterbauten, sonstige Teile und Trassen enthalten kann.</li>
<li>Mit dem Griff ⋮ ändern Sie die Reihenfolge. 🗑 löscht eine Ebene; <i>Gleisplan</i> und <i>Raum</i> lassen sich nicht löschen.</li>
<li>Die Ebenen <b>Trassen</b> und <b>Trassen – Etage 2</b> enthalten Trassen-Baugruppen (Etage 2 nutzt <i>Etage über Baugruppe hinzufügen</i>).</li>
<li>Die Ebene eines ausgewählten Objekts ändern Sie in der oberen Leiste, Zeile 2.</li></ul>
''', GB))

P.append(('b2-frames.html', 1, 'Unterbauten', f'''
<p>Unterbauten sind die Beine der Anlage. Sie stehen auf dem Boden; die Basisplatten liegen auf ihnen.</p>
{step(1,'b_frames_sec.png','Abschnitt Unterbauten: Unterbau wählen und ＋ klicken','Öffnen Sie <b>Unterbauten</b> im linken Panel, wählen Sie den Unterbau in der Liste (hier hct9851t, 120 × 100 cm, Höhe 66 cm) und klicken Sie auf <b>＋</b>.',260)}
{step(2,'b_frame1.png','Der Umriss folgt dem Cursor; die Beschriftung zeigt, wo er stehen wird','Der Umriss des Unterbaus folgt dem Cursor. Die Beschriftung sagt, wo er abgelegt wird – hier <i>auf dem Boden, Z 0 cm</i>. Klicken zum Ablegen; Esc bricht ab.',480)}
{step(3,'b_frame2.png','Der zweite Unterbau rastet an der Kante des ersten ein','Fügen Sie einen zweiten Unterbau auf dieselbe Weise hinzu. In der Nähe eines anderen Unterbaus <b>rastet</b> der Umriss an dessen Ecken und Kanten ein (wenn <i>An Ecken und Kanten einrasten</i> eingeschaltet ist), sodass die Unterbauten genau nebeneinander stehen.',480)}
{step(4,'b_frame3.png','Zwei Unterbauten nebeneinander','Beide Unterbauten stehen auf dem Boden. Ein abgelegter Unterbau wird durch Ziehen verschoben und mit ⟳ in seiner Palette gedreht.',480)}
''', GB))

P.append(('b3-baseboards.html', 1, 'Basisplatten auf Unterbauten', f'''
{step(1,'b_boards_sec.png','Abschnitt Basisplatten: Liste mit Filtern','Öffnen Sie <b>Basisplatten</b>. Die Filter <b>Basisplattentyp</b> und <b>Länge</b> verkürzen die Liste. Wählen Sie die Basisplatte (hier hct9820k, 120 × 100 × 6 cm) und klicken Sie auf <b>＋</b>.',260)}
{step(2,'b_board1.png','Über dem Unterbau zeigt die Beschriftung: auf hct9851t, Z 66,0 cm','Bewegen Sie den Umriss über den Unterbau. Die Beschriftung zeigt, dass die Basisplatte <b>auf dem Unterbau</b> bei Z = 66 cm liegen wird.',480)}
{step(3,'b_surface_frame.png','Dialog Fläche wählen','Liegen mehrere Flächen unter dem Cursor, fragt das Programm, welche verwendet werden soll. Wählen Sie sie und klicken Sie auf <b>Ablegen</b>.',330)}
{step(4,'b_board2.png','Die Basisplatte liegt auf dem Unterbau: Z = 66 / 72 cm','Die Basisplatte liegt auf dem Unterbau: Ihre Beschriftung zeigt <i>Z = 66 / 72 cm</i> (unten / oben, 6 cm dick).',480)}
<h2>Gut zu wissen</h2>
<ul><li>Basisplatten rasten an Ecken und Kanten anderer Basisplatten und Unterbauten ein.</li>
<li>Die Höhe lässt sich jederzeit im Feld Z oder mit <b>Aufsetzen auf…</b> ändern (siehe <a href="a4-toolbar2.html">Obere Leiste, Zeile 2</a>).</li>
<li>Eine auf dem Boden liegende Basisplatte (Z = 0) gilt als abgestützt.</li>
<li>Jede Basisplatte braucht eine Stütze: einen Unterbau, SA-Stützen (nächste Seite), den Boden oder eine angeschlossene Nachbarplatte. Eine nicht abgestützte Basisplatte wird in den Prüfungen gemeldet.</li></ul>
''', GB))

P.append(('b4-sa-struts.html', 1, 'Basisplatte auf SA-Stützen', f'''
<p>Eine Basisplatte kann auch auf <b>SA-Stützen</b> (8–20 cm hoch) stehen, z. B. als zweite Ebene über einer anderen Basisplatte. Das Beispiel: eine kleine Basisplatte 80 × 60 cm über einer Basisplatte auf einem Unterbau.</p>
{step(1,'b_surface.png','Die kleine Basisplatte ablegen: Fläche wählen','Fügen Sie die kleine Basisplatte wie gewohnt hinzu (Basisplatten → ＋, Klick). Über der unteren Basisplatte fragt das Programm nach der Fläche – wählen Sie deren Oberseite (Z = 72 cm).',330)}
{step(2,'b_sa0.png','Die kleine Basisplatte auf Z = 86 cm angehoben','Wählen Sie die kleine Basisplatte aus und geben Sie ihre Höhe in das Feld Z ein – hier 86 cm. Zwischen den beiden Basisplatten ist jetzt eine Lücke von 14 cm, und die kleine hat noch keine Stütze.',480)}
<h2>Automatische Abstützung</h2>
{step(3,'b_sa_dlg.png','Dialog Basisplatte abstützen','Klicken Sie auf <b>Basisplatte abstützen</b> (linkes Panel, Basisplatten) und dann auf die kleine Basisplatte. Der Dialog zeigt den Stützentyp, die Ausrichtung, die Stützenhöhe und den lichten Abstand zwischen den Basisplatten. Eine rote Zeile bedeutet, dass die Stütze nicht in die Lücke passt.',420)}
{step(4,'b_sa_dlg2.png','Nach Basisplattenabstand gewählt: SA 14 cm, Lücke 14 cm, Δ = 0','<b>Nach Basisplattenabstand wählen</b> wählt die Stütze, die in die Lücke passt – hier SA 14 cm (Δ = 0 cm).',420)}
{step(5,'b_sa_auto.png','Automatisch: vier SA-Stützen unter der Basisplatte','<b>Automatisch</b> setzt die Stützen für Sie (vorhandene werden ersetzt). Die Beschriftung der Basisplatte zeigt ihre Zahl: <i>4× SA 14 cm</i>.',480)}
{fig('b_sa_3d.png','3D-Ansicht: die kleine Basisplatte auf vier SA-Stützen',560)}
<h2>Stützen von Hand setzen</h2>
{step(6,'b_sa_man.png','Manuell: die Unterseite der Basisplatte mit den Stützenpositionen','Wählen Sie im Dialog <b>Manuell</b> (oder wählen Sie die Basisplatte aus und klicken Sie in ihrer Palette auf das Symbol <i>Stützen bearbeiten</i>). Die Ansicht zoomt auf die Basisplatte und zeigt ihre Unterseite, damit Sie sehen, wo festes Material ist.',520)}
{step(7,'b_sa_panel.png','Panel Stützen der Basisplatte','Das Panel <b>Stützen der Basisplatte</b> zeigt den Stützentyp, die Anzahl und eventuelle Probleme. <b>Ziehen</b> Sie eine Stütze, um sie zu verschieben (1-cm-Raster, sie rastet an Kanten ein); <b>klicken Sie auf eine freie Stelle</b> der Basisplatte, um eine hinzuzufügen; Umschalt+Klick wählt weitere Stützen; <b>R</b> dreht die ausgewählten Stützen um 90°, <b>Entf</b> entfernt sie. <b>Automatisch</b> setzt sie neu, <b>Fertig</b> (Enter) speichert, <b>Abbrechen</b> (Esc) verwirft.',360)}
{note('Eine Stütze kann nur auf festem Material der unteren Basisplatte stehen und muss ganz darauf stehen. Die Stützen liegen auf der Ebene ihrer Basisplatte.')}
''', GB))

P.append(('b5-join.html', 1, 'Kleine Basisplatte anschließen', f'''
<p>Eine kleine Basisplatte ohne eigene Stütze lässt sich an eine benachbarte, abgestützte Basisplatte (Unterbau oder SA-Stützen) anschrauben. Beide müssen dieselbe Oberseitenhöhe haben und sich berühren.</p>
{step(1,'b_join0.png','Eine kleine Basisplatte 40 × 40 cm neben einer Basisplatte auf einem Unterbau','Hier liegt eine kleine Basisplatte 40 × 40 cm neben einer Basisplatte auf einem Unterbau, in derselben Höhe, aber außerhalb des Unterbaus – sie hat keine Stütze.',460)}
{step(2,'b_join1.png','Basisplatte anschließen: erster Klick auf die kleine Basisplatte','Klicken Sie auf <b>Basisplatte anschließen</b> (linkes Panel, Basisplatten) und dann auf die <b>kleine</b> Basisplatte …',460)}
{step(3,'b_join2.png','Zweiter Klick auf die abgestützte Nachbarplatte – die kleine Basisplatte zeigt das Kettensymbol','… dann auf die <b>abgestützte Nachbarplatte</b>. Die kleine Basisplatte zeigt jetzt das Kettensymbol 🔗 mit dem Namen ihrer Trägerplatte. Sie bewegt sich mit ihr und gilt als abgestützt. Ein erneuter Klick auf die Schaltfläche beendet den Modus.',460)}
''', GB))

P.append(('b6-hidden.html', 1, 'Basisplatte mit Schattenbahnhof', f'''
{figs(('b_hidden.png','Basisplatte mit Schattenbahnhof hct9840n (120 × 60 × 26 cm)',470),('b_hidden_3d.png','Dasselbe in 3D',470))}
<p>Die Basisplatte mit Schattenbahnhof ist ein Kasten mit einem inneren Boden. Sie wird wie jede andere Basisplatte hinzugefügt (in der Liste Basisplattentyp <i>Alle</i> wählen).</p>
<ul><li>Trassensegmente dürfen nicht in den Schattenbahnhof hineinragen – das wird als Kollision gemeldet.</li>
<li>Auf seinem inneren Boden dürfen nur <b>Gleisbett</b>-Stücke liegen (siehe <a href="d2-bed-boards.html">Gleisbett auf Basisplatten</a>).</li>
<li>Eine Trasse kann an seiner Kante mit einem Anschlusssegment enden (siehe <a href="c5-edge.html">Anschluss an eine Basisplattenkante</a>).</li></ul>
''', GB))

# ---------------- C · Trassen ----------------
P.append(('c1-placing.html', 1, 'Trassenteile ablegen', f'''
<p>Trassen bauen Sie aus I-Track-Segmenten im rechten Panel, Abschnitt <b>Trassen</b>. Die Regel ist immer dieselbe: zuerst wählen Sie <b>was</b>, dann klicken Sie <b>wohin</b>. Das Beispiel verwendet zwei Basisplatten auf Unterbauten (Oberseite bei 72 cm).</p>
{fig('c_tracks_sec.png','Abschnitt Trassen: Ausführung, Teileart und Teil',300)}
<h2>Das erste Teil</h2>
{step(1,'c_add1.png','Zwei Basisplatten auf Unterbauten, noch nichts abgelegt','Wählen Sie die <b>Ausführung</b> (eingleisig / zweigleisig), die <b>Teileart</b> (gerade, Bogen, Auffahrt, Ausfahrt, Anschluss …) und das Teil, z. B. <i>hct9657 Gerade-Segment 92 cm</i>. Klicken Sie dann auf <b>＋</b> neben der Teileliste.',460)}
{step(2,'c_add_surface.png','Fläche wählen: Unter dem Cursor liegen mehrere Flächen','Klicken Sie auf die Basisplatte, auf der das Teil liegen soll. Liegen mehrere Flächen unter dem Cursor (hier Basisplatte und Unterbau), fragt das Programm, welche verwendet werden soll – wählen Sie die Oberseite der Basisplatte.',330)}
{step(3,'c_add2.png','Die erste Gerade – rote Stützenbeschriftung S1 −9,2','Das Teil landet auf der Basisplatte, aber eine Trasse kann nicht direkt auf ihr liegen: Sie muss auf Stützen stehen. Die roten Beschriftungen <i>S1 −9,2</i> sagen, dass die Trasse 9,2 mm tiefer liegt, als die kleinste Stütze S1 erlaubt.',460)}
{step(4,'c_upbtn1.png','Schwebendes Panel: Unterseite des Fixpunkts Z mit ▼ ▲','Öffnen Sie das schwebende Panel '+ic('selwin')+' (siehe <a href="c9-selected.html">Schwebendes Panel Ausgewähltes Teil</a>) und klicken Sie auf <b>▲</b> (Eine Stufe höher) neben <i>Unterseite des Fixpunkts Z</i>. Die Trasse springt auf die nächste Stützenstufe.',300)}
{step(5,'c_add2b.png','Die Trasse auf Stützen S1','Jetzt steht die Trasse auf Stützen S1 – die Beschriftungen sind schwarz. Jedes weitere ▲ fügt eine SR-Verlängerung hinzu (110 mm in H0), ▼ geht eine Stufe tiefer.',460)}
<h2>Weitere Teile anschließen – grüne Punkte</h2>
{step(6,'c_add3.png','Freies Ende als grüner Punkt','Klicken Sie erneut auf <b>＋</b>. Jedes freie Trassenende wird jetzt als <b>grüner Punkt</b> angezeigt. Fahren Sie mit dem Cursor an das Ende, an das das nächste Teil soll – der Punkt wird hervorgehoben.',460)}
{step(7,'c_add4.png','Die zweite Gerade ist angeschlossen','Klicken Sie auf den grünen Punkt: Das neue Teil wird angeschlossen, übernimmt Richtung und Höhe und setzt dieselbe Baugruppe fort. <b>Enter</b> schließt das Teil ohne Klick an das vorgewählte Ende an, <b>Esc</b> bricht ab.',460)}
{step(8,'c_add5.png','Ein Bogen mit Enter angeschlossen','Wechseln Sie das Teil (hier ein Bogen hct9672), klicken Sie auf ＋ und drücken Sie <b>Enter</b> – der Bogen wird an das Ende des letzten Teils angeschlossen.',460)}
{step(9,'c_add6.png','Der Bogen mit der Palette umgedreht (F)','Ein Bogen biegt immer in eine Richtung ab. Für die andere Richtung wählen Sie ihn aus und klicken in seiner Palette auf <b>Bogen umdrehen</b> '+ic('p_flip')+' (Taste F).',460)}
<h2>Frei abgelegte Teile</h2>
{step(10,'c_add8.png','Eine Gerade mit Weiche und eine zweigleisige Gerade frei abgelegt','Ein Klick auf eine freie Stelle einer Basisplatte (nicht auf einen grünen Punkt) beginnt eine neue Baugruppe. Hier wurden eine Gerade mit Weiche (Baugruppe 2) und eine zweigleisige Gerade abgelegt und mit ▲ angehoben.',460)}
{fig('c_add_3d.png','Das Ergebnis in 3D',560)}
{note('Teile verschiedener Maßstäbe lassen sich nicht verbinden. Den Maßstab des Katalogs wählen Sie in der oberen Leiste (Maßstab).')}
''', GC))

P.append(('c2-assembly.html', 1, 'Baugruppe und Palette', f'''
<h2>Baugruppe und Fixpunkt</h2>
<p>Miteinander verbundene Teile bilden eine <b>Baugruppe</b>. Sie hat einen Namen (z. B. <i>Baugruppe 1</i>, umbenennbar im schwebenden Panel) und bewegt sich als Ganzes: Das Ziehen eines beliebigen Teils verschiebt die ganze Baugruppe (Alt = nur seine eigene Kette). Das erste Teil ist der <b>Fixpunkt</b>: Es behält seine Höhe, und die Steigung wird von ihm aus gemessen.</p>
<h2>Palette des ausgewählten Teils</h2>
<p>Wenn Sie ein Trassenteil auswählen, erscheint daneben eine kleine Palette. Welche Schaltflächen sie zeigt, hängt vom Teil ab (z. B. Umdrehen nur bei Bögen, An Basisplatte anschließen nur bei einem Teil mit freiem Ende).</p>
{fig('c_palette_bar.png','Palette eines ausgewählten Gerade-Segments',420)}
<table class="t"><tr><th></th><th>Schaltfläche</th><th>Funktion</th></tr>
<tr><td>{ic('p_same')}</td><td>Gleiches Teil hinzufügen</td><td>Hängt dasselbe Teil an das gewählte freie Ende an (Strg+D).</td></tr>
<tr><td>{ic('p_dup')}</td><td>Baugruppe duplizieren</td><td>Eine Kopie der ganzen Baugruppe; per Klick platzieren (Strg+Umschalt+D).</td></tr>
<tr><td>{ic('p_delete')}</td><td>Löschen</td><td>Löscht das ausgewählte Teil (Entf).</td></tr>
<tr><td>{ic('p_rotl')} {ic('p_rotr')}</td><td>Drehen</td><td>Dreht die Baugruppe um −15° / +15° (R).</td></tr>
<tr><td>{ic('p_mirv')} {ic('p_mirh')}</td><td>Spiegeln</td><td>Spiegelt die Baugruppe oben ↔ unten oder links ↔ rechts.</td></tr>
<tr><td>{ic('p_move')}</td><td>Exakte Werte</td><td>Öffnet das Panel zum Verschieben und Drehen der Auswahl nach Zahlen.</td></tr>
<tr><td>{ic('p_flip')}</td><td>Bogen umdrehen</td><td>Ändert die Kurvenrichtung eines Bogens (F).</td></tr>
<tr><td>{ic('p_attach')}</td><td>Anschließen an…</td><td>Schließt das ausgewählte Teil an ein anderes freies Ende an.</td></tr>
<tr><td>{ic('p_detach')}</td><td>Trennen</td><td>Trennt das Teil vom vorherigen Teil.</td></tr>
<tr><td>{ic('p_split')}</td><td>Teilen</td><td>Teilt die Baugruppe hinter diesem Teil (nicht beim letzten Teil angezeigt).</td></tr>
<tr><td>{ic('p_board')}</td><td>An Basisplatte anschließen</td><td>Schließt das freie Ende an eine Basisplattenkante an – siehe <a href="c5-edge.html">Anschluss an eine Basisplattenkante</a>.</td></tr></table>
<p>Zweigleisige Teile haben zusätzlich die <b>Ausrichtung an linker / rechter Kante</b> des Nachbarteils, und der genaue Winkel der Baugruppe lässt sich eingeben, wenn die Schaltfläche angeboten wird.</p>
<h2>Beispiele</h2>
{step(1,'c_pal0.png','Baugruppe aus zwei Geraden und einem Bogen, die mittlere Gerade ausgewählt','Das ausgewählte Teil ist rot umrandet, die anderen Teile seiner Baugruppe violett.',460)}
{step(2,'c_mirror.png','Nach Spiegeln oben ↔ unten','<b>Spiegeln</b> dreht die ganze Baugruppe um: Der Bogen biegt jetzt in die andere Richtung.',460)}
{step(3,'c_split.png','Nach Teilen','<b>Teilen</b> hinter dem ausgewählten Teil: Die Teile bleiben verbunden, aber jede Baugruppe bekommt eigene Stützen und einen eigenen Fixpunkt. Das brauchen Sie z. B., wenn ein Teil einer Trasse steigen und der andere waagerecht bleiben soll.',460)}
''', GC))

P.append(('c3-struts.html', 1, 'Stützen', f'''
<p>Stützen setzt das Programm – Sie setzen sie nie von Hand. Jede Stütze ist ein Standard-Katalogteil und steht auf einer Basisplatte (oder auf dem Boden, wenn die ganze Baugruppe auf dem Boden steht). Im Expertenmodus können unter die Stützen 1-mm-<b>Unterlegscheiben</b> kommen, um kleine Höhenunterschiede auszugleichen (siehe <a href="e1-expert.html">Expertenmodus</a>).</p>
<h2>Stützentypen</h2>
<ul><li><b>Grundstützen S1–S12</b> – in H0 / Märklin von 27,2 mm bis 128 mm.</li>
<li><b>SR-Verlängerung</b> – fügt 110 mm hinzu (H0 / Märklin). Die Beschriftung <code>S6+2SR</code> bedeutet S6 mit zwei Verlängerungen. Im Expertenmodus bedeutet ein <code>+3</code> am Ende drei 1-mm-Unterlegscheiben.</li>
<li><b>Ausfahrtstützen SE</b> – stehen unter einem Ausfahrtsegment.</li></ul>
<h2>Oberes Ende der Stütze: F oder Z</h2>
<p>Das <b>Standardende F</b> übergreift das Segment und hält ein Geländer (eine Absturzsicherung) entlang der Trasse. Wo Sie kein Geländer wollen, z. B. an einer Basisplattenkante oder neben einem Bahnsteig, verwenden Sie die <b>Z-Endkappe</b>: Sie hält das Segment, übergreift es aber nur um etwa 2 mm.</p>
{figs(('c_strutF_3d.png','Standardende F – die Stützen ragen für ein Geländer über die Trasse',360),('c_strutZ_3d.png','Z-Endkappe – ohne Geländerüberstand (grün dargestellt)',360))}
<p>Wählen Sie ein oder mehrere Teile aus (Umschalt+Klick) und kreuzen Sie im Block <i>Stützenabschluss</i> des schwebenden Panels <b>Z-Endkappe (2 mm Überstand, ohne Geländer)</b> an. Die Stützen unter den ausgewählten Teilen bekommen die Z-Kappe; an einer Verbindung genügt es, wenn eines der beiden Teile sie hat. Im Grundriss haben Stützen mit Z-Kappe eine eigene Farbe (siehe Legende unter der Zeichnung).</p>
<h2>Wo Stützen stehen</h2>
<p>An jeder Verbindung zweier Teile und bei langen Teilen auch dazwischen, sodass der Abstand nie den max. Stützenabstand überschreitet (H0 [[SP:H0]] cm, TT [[SP:TT]] cm, N [[SP:N]] cm). Auf einer Steigung stehen Stützen dort, wo die Trassenhöhe einer Stützenstufe entspricht.</p>
<h2>Stützenstufen</h2>
<p>Eine waagerechte Trasse muss in einer Höhe liegen, die eine Stütze erreicht: Oberseite der Basisplatte + Stütze + Segment. In H0 ist das Segment 5 mm dick, eine Trasse auf S1 liegt also bei 72,0 + 2,72 + 0,5 = 75,2 cm. Passt keine Stütze, ist die Beschriftung rot und die Prüfungen sagen warum. Mit ▲ / ▼ im schwebenden Panel oder <b>Auf Stufe ausrichten</b> landen Sie genau auf einer Stufe (siehe <a href="c4-slopes.html">Steigungen</a>).</p>
{note('Ein Rondela-Bausatz hat eigene Stützen; unter sie kommen nie Unterlegscheiben.')}
''', GC))

P.append(('c4-slopes.html', 1, 'Steigungen', f'''
<p>Eine Steigung beginnt mit einem <b>Auffahrtsegment</b>, das auf der Basisplatte liegt, und endet mit einem <b>Ausfahrtsegment</b>, das die Trasse wieder waagerecht führt. Die Teile dazwischen bekommen eine Neigung. Das Beispiel: Auffahrtsegment hct9654 → Gerade → kurze Gerade.</p>
{step(1,'c_sl0.png','Rampe: Auffahrtsegment und zwei Geraden, nach der Auffahrt alles waagerecht – rote Beschriftungen','Nach dem Auffahrtsegment (3,85 %) liegen die Geraden waagerecht und zu tief für Stützen (rot <i>S1 −9,2</i>).',520)}
{step(2,'c_sl_panel1.png','Block Neigung: dieses Teil und die folgenden in Richtung #3, Neigung 3 %','Wählen Sie die Gerade, öffnen Sie das schwebende Panel und wählen Sie im Block <b>Neigung</b> bei <b>Gilt für</b> = <i>dieses Teil und die folgenden in Richtung #3</i>, geben Sie <b>3</b> in Steigung [%] ein und klicken Sie auf <b>Setzen</b>. Der Text sagt, in welche Richtung eine positive Neigung steigt; ⇄ kehrt die Richtung um.',300)}
{step(3,'c_sl1.png','Beide Geraden steigen mit 3 % – Stützen S1, S2, S3','Beide Geraden steigen jetzt mit 3 %. Der Grundriss zeigt die Neigung jedes Teils, die Knicke zwischen den Teilen (∧ konvex, ∨ konkav) und den Höhenunterschied der Steigung.',520)}
{step(4,'c_sl_panel3.png','Nach Auf Stufe ausrichten: 3,19 %, mit dem Steigungslink und Höhenunterschied der ganzen Steigung','<b>Auf Stufe ausrichten</b> passt die Neigung so an, dass das obere Ende genau auf einer Stützenstufe liegt (hier 3,19 %). Der Text darunter bietet die Neigung an, bei der die Stützen genau auf die Verbindungen fallen – ein Klick auf den Link setzt sie. <b>Höhenunterschied der ganzen Steigung</b> + <b>Berechnen</b> ermittelt die Neigung für einen gewünschten Höhenunterschied; <b>Vom vorherigen übernehmen</b> kopiert die Neigung des vorherigen Teils.',300)}
{step(5,'c_sl3.png','Ausfahrtsegment hinzugefügt – die Steigung endet waagerecht','Fügen Sie ein <b>Ausfahrtsegment</b> hinzu (Teileart Ausfahrtsegment, ＋, Enter). Es führt die Steigung wieder in die Waagerechte und steht auf einer Ausfahrtstütze SE.',520)}
{fig('c_sl_3d.png','Die Rampe in 3D',560)}
<h2>Knicke</h2>
<p>Wo sich die Neigung zwischen zwei Teilen ändert, entsteht ein Knick. Im Standardmodus darf ein konvexer Knick (∧) höchstens 1 % und ein konkaver Knick (∨) höchstens 2 % betragen (ein konkaver Knick über 1 % ist eine Information, NEM 101). Größere Knicke sind Fehler. Im Expertenmodus stellen Sie eigene Grenzen ein.</p>
{figs(('c_sl_kink.png','Beispiel eines Fehlers: die kurze Gerade auf 1 % gesetzt – zu große Knicke und eine rote Stütze',520),('c_sl_kink_checks.png','Dieselben Fehler in den Prüfungen',280))}
<p>Beheben Sie es mit kleineren Neigungsschritten, mit <b>Auf Stufe ausrichten</b> oder mit <b>Freie Enden verbinden…</b>, das den Übergang aus Katalogteilen baut (siehe <a href="c6-assemblies.html">Baugruppen verbinden</a>). Steigungen über 3 % werden als Warnung gemeldet – siehe Teil 3, <a href="t02-gradients.html">Steigungen</a>.</p>
''', GC))

P.append(('c5-edge.html', 1, 'Anschluss an eine Basisplattenkante', f'''
<p>Eine Trasse kann an der Kante einer Basisplatte enden, z. B. einer Basisplatte auf SA-Stützen oder eines Schattenbahnhofs. Das Programm baut den Anschluss mit einem <b>Anschlusssegment</b>, fügt bei Bedarf Geraden ein und löst die Höhe. Das Beispiel: eine Gerade auf Stützen S1+1SR (Oberseite 86,2 cm) und eine kleine Basisplatte auf SA-Stützen mit Oberseite bei 86 cm.</p>
{step(1,'c_e0.png','Eine Trasse endet vor einer kleinen Basisplatte auf SA-Stützen','Das freie Ende der Trasse zeigt auf die linke Kante der kleinen Basisplatte, 28 cm entfernt.',520)}
{step(2,'c_e1.png','An Basisplatte anschließen: passende Kanten grün hervorgehoben, das freie Ende markiert','Wählen Sie das letzte Teil und klicken Sie in seiner Palette auf <b>An Basisplatte anschließen</b> '+ic('p_board')+' (oder <i>Freies Ende → An Basisplatte anschließen</i> im schwebenden Panel). Die Basisplattenkanten werden hervorgehoben; klicken Sie auf die Kante, an die die Trasse angeschlossen werden soll. Esc bricht ab.',520)}
{step(3,'c_e_dlg.png','Die Höhen passen nicht – automatische Varianten','Das Trassenende liegt 2,2 mm über der Oberseite der Basisplatte (±1 mm wird ohne Änderung akzeptiert), deshalb bietet das Programm <b>Varianten</b> an, jede mit ihren Knicken und Neigungen: eine Neigung des Anschlusssegments oder ein Höhenprofil mit eingefügten Teilen. Wählen Sie eine mit ihrer Schaltfläche.',420)}
{step(4,'c_e_report.png','Bericht: eingefügte Teile, gekürztes Anschlusssegment, ausgeglichene Höhe','Nach dem Anschließen listet ein Bericht die eingefügten Teile auf, wie das Anschlusssegment gekürzt wurde und wie der Höhenunterschied ausgeglichen wurde.',420)}
{figs(('c_e2_zoom.png','Detail: eingefügte Gerade hct9653 und das gekürzte Anschlusssegment',520),('c_e_3d.png','Der Anschluss in 3D',420))}
<h2>Grenzen</h2>
<ul><li><b>Winkel</b>: Die Trasse darf bis zu 60° von der Senkrechten auf die Kante treffen. Im Expertenmodus sind 60–80° mit einer gekürzten und abgeschrägten Geraden möglich; nie mehr als 80°.</li>
<li>Die Kante muss über die volle Breite des Anschlusssegments <b>vor dem freien Ende</b> liegen und die <b>erste Kante</b> in Richtung der Trasse sein (die Trasse darf nicht über die Basisplatte laufen).</li>
<li>Der <b>Abstand</b> wird mit Standard-Geraden und einem gekürzten Anschlusssegment überbrückt. Geht das nicht (zu nah oder ungünstiger Abstand), verwendet der Expertenmodus eine gekürzte Gerade.</li>
<li><b>Höhe</b>: Bis ±1 mm wird die Trasse direkt angeschlossen. Sonst bekommen Sie Varianten: Neigung des Anschlusssegments, Ausfahrt auf einer Stufe, Änderung der Neigung des geneigten Abschnitts vor dem Ende, Anschluss ohne Neigung oder Unterlagen unter den SA-Stützen. Jede Variante sagt, ob sie passt.</li>
<li>Das Ende einer <b>Etage über einer Baugruppe</b> kann seine Neigung nicht ändern – ändern Sie stattdessen die Höhe der Basisplatte oder der Etage.</li></ul>
{figs(('c_e_angle.png','Winkel 65° – über der Grenze von 60°',360),('c_e_close.png','Ungünstiger Abstand – braucht den Expertenmodus',360))}
{fig('c_e_dlg86.png','Basisplatte 6 cm höher: Der Unterschied von 57,8 mm lässt sich nicht ausgleichen – der Dialog erklärt warum und was zu ändern ist',420)}
''', GC))

P.append(('c6-assemblies.html', 1, 'Baugruppen verbinden', f'''
<p>Zwei Baugruppen lassen sich auf zwei Arten verbinden: indem Sie eine an der Achse der anderen ausrichten (<b>Endachsen</b>) oder indem das Programm Verbindungsteile sucht (<b>Freie Enden verbinden…</b>). Beides finden Sie im Block <i>Enden verbinden</i> des schwebenden Panels.</p>
{fig('c_j_panel.png','Block Enden verbinden mit den Sperren',300)}
<h2>Endachsen – Baugruppen verbinden</h2>
{step(1,'c_j0.png','Zwei Baugruppen, die zweite leicht gedreht und verschoben','Baugruppe 2 liegt ungefähr in Verlängerung von Baugruppe 1, ist aber um 8° gedreht und verschoben.',480)}
{step(2,'c_j_ax1.png','Endachsen: gestrichelte Achsen an jedem freien Ende','Klicken Sie auf <b>Endachsen – Baugruppen verbinden</b>. An jedem freien Ende erscheinen gestrichelte Achsen. Klicken Sie auf ein freies Ende der Baugruppe, die Sie <b>verschieben</b> wollen (hier das linke Ende von Baugruppe 2) …',480)}
{step(3,'c_j_ax2.png','Baugruppe 2 auf die Achse von Baugruppe 1 gedreht, Lücke 46 cm','… dann auf das Ende, an dem sie ausgerichtet werden soll (das rechte Ende von Baugruppe 1). Baugruppe 2 dreht sich und rückt auf die Achse. Ein zweites Klickpaar schiebt sie entlang der Achse an ein anderes Ende. <b>Enter</b> füllt die Lücke.',480)}
{step(4,'c_j_ax3.png','Lücke mit einer Geraden hct9655 gefüllt','Das Programm fragt, ob die Lücke mit Gerade-Segmenten gefüllt werden soll, und fügt sie ein (hier eine 46-cm-Gerade). Passt keine Kombination aus Standard-Geraden, verwendet der Expertenmodus eine gekürzte Gerade. Esc beendet den Modus.',480)}
<h2>Freie Enden verbinden…</h2>
{step(5,'c_jf0.png','Zwei Baugruppen im rechten Winkel','Wählen Sie beide Baugruppen aus (Umschalt+Klick) und klicken Sie auf <b>Freie Enden verbinden…</b>.',480)}
{step(6,'c_jf_var.png','Fenster Freie Enden verbinden mit den gefundenen Varianten','Stellen Sie die max. Steigung ein, wählen Sie, ob Baugruppen im Grundriss verschoben werden dürfen, und klicken Sie auf <b>Varianten suchen</b>. Varianten ohne Kürzung stehen vorn; jede zeigt die Zahl der Teile, Kürzungen und die max. Steigung. Ein Klick auf eine Variante zeigt ihre Vorschau in der Zeichnung.',300)}
{step(7,'c_jf1.png','Variante 1 übernommen: Bogen – Gerade – Bogen','<b>Übernehmen</b> fügt die Teile ein. Rückgängig (Strg+Z) entfernt sie wieder.',480)}
<ul><li>Bestehende Baugruppen behalten ihr Steigungsprofil – sie dürfen sich nur als Ganzes heben, senken und neigen. Neue Teile bekommen eine Neigung innerhalb der Knickgrenzen.</li>
<li><b>Baugruppen im Grundriss verschieben</b> erlaubt, eine ausgewählte Baugruppe ohne 📌 auf ein passendes Ende zu verschieben und zu drehen.</li></ul>
<h2>Sperren</h2>
<p>🔒 <b>Höhe sperren</b> und 📌 <b>Position sperren</b> schützen fertige Trassen, für ein Teil oder die ganze Baugruppe. Jede Änderung, die ein gesperrtes Teil bewegen würde, wird mit einer Meldung rückgängig gemacht. Eine teilweise gesperrte Baugruppe zeigt „–“ in ihrem Kästchen.</p>
''', GC))

P.append(('c7-floor.html', 1, 'Etage über einer Baugruppe', f'''
<p>Für parallele Trassen übereinander (z. B. ein Schattenbahnhof unter einem sichtbaren) müssen Sie die obere Trasse nicht neu bauen. <b>▤ Etage über Baugruppe hinzufügen</b> (Block <i>Baugruppe</i> des schwebenden Panels) erzeugt eine Kopie genau darüber, um eine ganze Zahl von SR-Verlängerungen höher.</p>
{step(1,'c_f1.png','Baugruppe 1 mit ihrer Etage darüber','Die Etage ist nach ihrer Baugruppe benannt (<i>… – Etage 2</i>). Im Grundriss verdeckt sie die Baugruppe darunter.',480)}
{fig('c_f_side.png','In 3D: die Etage 110 mm über der Baugruppe, auf gemeinsamen Stützen',600)}
<ul><li>Die Etage folgt der Baugruppe darunter – Lage, Drehung und Neigung – und steht auf gemeinsamen Stützen.</li>
<li>Ihre Höhe ändert sich nur um ganze SR-Verlängerungen.</li>
<li>Ihr Ende kann beim Anschluss an eine Basisplattenkante die Neigung nicht anpassen.</li></ul>
''', GC))

P.append(('c8-rondela.html', 1, 'Rondela', f'''
<p>Die Rondela ist eine Wendel, die eine Trasse auf kleiner Fläche in eine andere Höhe bringt. Die fertige Rondela ist ein kompaktes Produkt (Bausatz): Alle Teile und Stützen sind im Paket, Höhen und Steigung gibt das Produkt vor, frei ist nur die Ausfahrt.</p>
{step(1,'c_r_sec.png','Linkes Panel, Abschnitt Rondela','Öffnen Sie im linken Panel <b>Rondela</b> und klicken Sie auf <b>◎ Rondela einfügen…</b>.',260)}
{step(2,'c_r_dlg.png','Schwebendes Fenster Rondela einfügen','Ein Fenster mit den Einstellungen öffnet sich: Ausführung (ein- / zweigleisig), Radius, Grundkreis (1,0 oder 1,5 Windungen), Erweiterungsringe (0–15) und Richtung. Grundriss und Höhendiagramm zeigen das Ergebnis; darunter stehen die Gesamtwindungen, die Höhe des Ausfahrtbeginns, die Teile, die Produkte und der Preis. Klicken Sie auf <b>In die Szene einfügen</b>.',400)}
{step(3,'c_r1.png','Rondela abgelegt: Auffahrtsegment auf der Basisplatte, zwei Windungen, Ausfahrt oben','Klicken Sie auf die Basisplatte, wo der Kreismittelpunkt liegen soll (R dreht sie vor dem Klick). Die Rondela wird als eine Baugruppe eingefügt.',500)}
{step(4,'c_r2.png','Eine Gerade an der Ausfahrt angeschlossen','Vom Ausfahrtende geht es weiter wie von jedem freien Ende – hier wurde eine Gerade angeschlossen.',500)}
{fig('c_r_3d.png','Die Rondela in 3D',560)}
<ul><li>Die ganze Rondela bewegt und dreht sich als eine Baugruppe.</li>
<li>Bogensegmente der Rondela lassen sich gegen Segmente mit Weiche tauschen (schwebendes Panel), auch mehrere nacheinander mit <b>Nächste Weiche ▶</b>; jedes lässt sich später zurücktauschen.</li></ul>
{note('Innerhalb einer Rondela kreuzen sich die Trassen in geringem Abstand (etwa 95 mm). Diese Kreuzungen werden als Warnungen aufgeführt, damit Sie die Durchfahrtshöhe prüfen können; sie sind durch das Produkt gegeben.','warn')}
''', GC))

P.append(('c9-selected.html', 1, 'Schwebendes Panel Ausgewähltes Teil', f'''
<p>Alle Werkzeuge für das ausgewählte Teil und seine Baugruppe finden Sie im schwebenden Panel <b>Ausgewähltes Teil</b>. Sie öffnen es mit {ic('selwin')} in der oberen Leiste; es lässt sich an der Kopfzeile verschieben, mit ⌃ zuklappen, mit × schließen und an der rechten unteren Ecke in der Höhe ändern.</p>
{figs(('c_sw1.png','Das Panel mit zugeklappten Blöcken',300),('c_sw0.png','Das Panel mit offenen Blöcken',300))}
<table class="t"><tr><th>Block</th><th>Inhalt</th></tr>
<tr><td>Kopf</td><td>Teilenummer und Name, Name der Baugruppe (änderbar), waagerecht / Steigung, Zahl der Teile, Fixpunkt, Oberseite Z, erste Stütze, max. Stützenabstand.</td></tr>
<tr><td>Neigung</td><td>Gilt für, Neigung, Setzen, Auf Stufe ausrichten, Vom vorherigen übernehmen, Höhenunterschied der ganzen Steigung – <a href="c4-slopes.html">Steigungen</a>.</td></tr>
<tr><td>Stützenabschluss</td><td>Z-Endkappe – <a href="c3-struts.html">Stützen</a>.</td></tr>
<tr><td>Enden verbinden</td><td>Endachsen, Freie Enden verbinden…, Sperren – <a href="c6-assemblies.html">Baugruppen verbinden</a>.</td></tr>
<tr><td>Gleisbett</td><td>Gleisbett unter der Baugruppe und die Reserve – <a href="d1-bed.html">Gleisbett</a>.</td></tr>
<tr><td>Baugruppe</td><td>Richtung umkehren, Neigung umkehren, An Basisplatten ausrichten (Auffahrt + Ausfahrt), Etage über Baugruppe hinzufügen, Unterseite des Fixpunkts Z mit ▼ ▲, Baugruppe löschen.</td></tr>
<tr><td>Stützen des Abschnitts</td><td>Stützen des Abschnitts nach Typ; ein Klick hebt sie in der Zeichnung hervor.</td></tr></table>
{note('Umschalt+Klick fügt Teile zur Auswahl hinzu. Bei mehreren ausgewählten Teilen ändert „Gilt für → ausgewählte Teile“ sie gemeinsam.')}
''', GC))

# ---------------- D · Gleisbett ----------------
P.append(('d1-bed.html', 1, 'Gleisbett auf Baugruppen', f'''
<p>Das Gleisbett ist eine schwarze, dämpfende Schicht von 5 mm (H0) unter dem Gleis. Bei Baugruppen wird es <b>automatisch erzeugt</b> – gerades Gleisbett unter geraden Teilen, gebogenes unter Bögen, Sonderstücke unter Weichen. Sie schalten es nur für jede Baugruppe ein oder aus.</p>
{figs(('d_t0.png','Baugruppe mit Gleisbett (dunklere Teile)',460),('d_t_off.png','Dieselbe Baugruppe ohne Gleisbett',460))}
{step(1,'d_t_sw.png','Schwebendes Panel, Block Gleisbett','Wählen Sie ein Teil der Baugruppe und kreuzen Sie im Block <b>Gleisbett</b> des schwebenden Panels <b>Gleisbett unter Baugruppe</b> an oder ab. Der Text zeigt, welches Gleisbett das ausgewählte Teil bekommt und wie viele Stücke die ganze Baugruppe braucht. Neu angeschlossene Teile übernehmen die Einstellung.',360)}
{step(2,'d_sec0.png','Rechtes Panel, Abschnitt Gleisbett','Der Abschnitt <b>Gleisbett</b> im rechten Panel zeigt die Übersicht (Stücke auf Trassen und auf Basisplatten) und die Werkzeuge für Gleisbett auf Basisplatten (nächste Seite).',300)}
<p><b>Reserve gerades Gleisbett [%]</b>: Gerades Gleisbett wird aus der Gesamtlänge der geraden Teile mit Gleisbett berechnet, plus einer Reserve für Schnittfehler (Standard 10 %).</p>
{fig('d_t_3d.png','Gleisbett unter der Baugruppe in 3D',560)}
''', GD))

P.append(('d2-bed-boards.html', 1, 'Gleisbett auf Basisplatten', f'''
<p>Wo eine Trasse direkt auf einer Basisplatte liegt (z. B. ein Bahnhof, ein Schattenbahnhof oder eine Landschaftsfläche), legen Sie die Gleisbettstücke selbst – wie Trassenteile – und können Flächen mit einer ganzen Platte oder einem Teil einer Platte füllen. Die Werkzeuge finden Sie im rechten Panel, Abschnitt <b>Gleisbett</b> → <i>Gleisbett auf Basisplatten</i>.</p>
<h2>Standardstücke, gelegt wie eine Trasse</h2>
{step(1,'d_sec1.png','Gleisbett-Teil und das kleine ＋','Wählen Sie das <b>Gleisbett-Teil</b> (gerade, gebogen, Weichenstücke oder die Platte 60 × 40) und klicken Sie auf das kleine <b>＋</b> daneben.',300)}
{step(2,'d_b1.png','Das erste gerade Stück und die grünen Punkte','Klicken Sie in die Basisplatte: Das Stück wird dort gelegt. Grüne Punkte markieren die freien Enden von Gleisbett gleicher Breite.',460)}
{step(3,'d_b3.png','Drei Geraden, ein Bogen und noch eine Gerade','<b>Enter</b> legt das nächste Stück an das Ende des letzten, ein Klick auf einen grünen Punkt an dieses Ende. Zwischen den Stücken können Sie das Teil wechseln (hier ein Bogen). <b>F</b> dreht den nächsten Bogen in die andere Richtung. <b>Esc</b> beendet das Legen.',460)}
<p>Stücke rasten mit ihren Enden an anderem Gleisbett, an Enden von Trassenteilen mit Gleisbett und an Ecken und Kanten von Basisplatten ein. Ein ausgewähltes Stück lässt sich wie andere Objekte verschieben, drehen, spiegeln, duplizieren und löschen (Palette, obere Leiste, Umschalt+Klick oder Auswahlrechteck).</p>
<h2>Ganze Platte oder Teil einer Platte</h2>
{step(4,'d_sec_sheet.png','Platte 60 × 40 mit Teil der Platte','Wählen Sie die Platte <i>hct9635 60 × 40</i> und unter <b>Teil der Platte</b> die Größe: ganze Platte, ½ längs / quer, ⅓, ¼, ⅙, ein Streifen oder eine eigene Größe. Klicken Sie auf ＋ und dann auf die Basisplatte. Ein Plattenstück rastet mit seiner Ecke an einem anderen Gleisbettstück ein.',300)}
{step(5,'d_s1.png','Eine halbe Platte und ein Viertel, das sie überlappt – Kollision','Hier sind eine halbe Platte (60 × 20 cm) und ein Viertel (30 × 20 cm) kombiniert. Wo sich Stücke überlappen, meldet es das Programm (gestrichelter Umriss und eine Zeile in den Prüfungen).',460)}
{fig('d_s1_checks.png','Überlappung zweier Gleisbettstücke in den Prüfungen',300)}
<p>Plattenstücke stehen nicht einzeln in der Stückliste – das Programm verteilt sie auf ganze 60 × 40-Platten und fügt einen Schnittplan hinzu.</p>
<h2>Ohne Kollision – eigene Formen</h2>
{step(6,'d_sel1.png','Ausgewähltes Gleisbettstück mit Ohne Kollision','Um eine eigene Form aus überlappenden Stücken zu bauen, wählen Sie das Stück aus und kreuzen Sie <b>Ohne Kollision</b> an. Seine Überlappung mit anderem Gleisbett wird nicht mehr gemeldet – den Überstand schneiden Sie mit dem Messer ab. Im Grundriss ist das Stück mit ▶◀ markiert.',300)}
{step(7,'d_s2.png','Das Viertel mit Ohne Kollision – keine Warnung','Die Überlappung wird jetzt akzeptiert.',460)}
{step(8,'d_multi.png','Zwei Stücke ausgewählt: ein Kästchen für alle','Bei mehreren ausgewählten Stücken (Umschalt+Klick) zeigt der Abschnitt ein Kästchen <b>Ohne Kollision</b> für alle. Ein „–“ bedeutet, dass es nur bei einigen gesetzt ist; ein Klick setzt es bei allen, der nächste entfernt es bei allen.',300)}
<h2>Automatischer Schnitt an der Basisplattenkante</h2>
{step(9,'d_s3.png','Ein Stück über der Außenkante der Basisplatte wird automatisch abgeschnitten','Ein Stück, das über die <b>Außenkante</b> der Basisplatten ragt, wird entlang dieser Kante automatisch abgeschnitten (im Grundriss und in 3D). Es zählen nur die Kanten der Basisplatte, auf der das Stück liegt – eine darüber gebaute Basisplatte schneidet nicht. Zwischen zwei benachbarten Basisplatten wird nichts geschnitten.',460)}
{fig('d_s_3d.png','Gleisbett auf den Basisplatten in 3D',560)}
{note('In einer Basisplatte mit Schattenbahnhof darf auf dem inneren Boden nur Gleisbett liegen; ein Stück dort behält die Höhe des Bodens (siehe <a href="b6-hidden.html">Basisplatte mit Schattenbahnhof</a>).')}
''', GD))

# ---------------- E · Einstellungen und Abschluss ----------------
P.append(('e1-expert.html', 1, 'Expertenmodus', f'''
<p>Der Expertenmodus (rechtes Panel, letzter Abschnitt) ist für erfahrene Bauer. Er erlaubt, was der Standardmodus nicht erlaubt: eigene Grenzen, 1-mm-Unterlegscheiben unter Stützen und gekürzte Standardsegmente.</p>
{figs(('e_x_off.png','Expertenmodus aus',300),('e_x_on.png','Expertenmodus ein – die Einstellungen',300))}
<ul><li><b>Größter konvexer / konkaver Steigungsknick [%]</b> – eigene Grenzen (konvex 0,5–2 %, konkav 0,5–5 %).</li>
<li><b>Gleis</b> mit Bettung / ohne Bettung und die <b>Gleishöhe über Unterlage</b> je Maßstab – die Durchfahrtshöhe wird dann genau berechnet.</li>
<li><b>Max. Abstand der Stützen [cm]</b> je Maßstab – höchstens 10 cm über dem Standard (die Hälfte des längsten Gerade-Segments); <i>Standard</i> stellt ihn wieder her.</li>
<li><b>Oberleitung</b> (Profil NEM 102 HL5) erhöht die nötige Durchfahrtshöhe.</li>
<li><b>Standard wiederherstellen</b>; <b>Als Standard verwenden</b> speichert die Einstellungen im Browser für neue Projekte.</li></ul>
<h2>Unterlegscheiben unter Stützen</h2>
<p>Im Expertenmodus darf das Programm 1-mm-Unterlegscheiben unter Stützen setzen, sodass eine Trasse einige Millimeter über einer Stützenstufe liegen kann.</p>
{figs(('e_x0.png','Standardmodus: Die Trasse liegt 3 mm über Stufe S1 – rote Beschriftungen S1 +3,0',460),('e_x1.png','Expertenmodus: Stützen S1+3 (drei 1-mm-Unterlegscheiben)',460))}
<h2>Gekürzte Segmente</h2>
<p>Wo keine Kombination aus Standardteilen passt (eine Lücke, ein Anschluss an eine Basisplattenkante, ein Anschluss unter 60–80°), verwendet der Expertenmodus ein auf die nötige Länge gekürztes oder abgeschrägtes Standardsegment (✂). Die Kürzung steht beim Teil.</p>
''', GE))

P.append(('e2-checks.html', 1, 'Prüfungen', f'''
<p>Der Abschnitt <b>Prüfungen</b> (linkes Panel, ganz unten) prüft das ganze Projekt laufend. Die Zahl im Titel zeigt, wie viele Meldungen es gibt.</p>
{fig('e_ch.png','Prüfungen der Grundszene: keine Fehler, eine Warnung (Trassen kreuzen sich)',300)}
<ul><li><span class="dot red"></span><b>Fehler</b> (rot) – so lässt sich die Anlage nicht bauen: eine Stütze, die nicht passt, eine Kollision, ein Knick über der Grenze, eine Stütze ohne Basisplatte, eine nicht abgestützte Basisplatte …</li>
<li><span class="dot blue"></span><b>Warnungen</b> (blau) – bitte prüfen: kreuzende Trassen (Durchfahrtshöhe), eine Steigung über 3 %, ein S-Bogen ohne Gerade, überlappendes Gleisbett …</li>
<li><span class="dot grey"></span><b>Informationen</b> (grau) – z. B. ein konkaver Knick zwischen 1 und 2 %, Hinweise zum Rondela-Bausatz oder zu den Experteneinstellungen.</li></ul>
{step(1,'e_ch_hl.png','Ein Klick auf eine Meldung hebt die Teile in der Zeichnung hervor','Die Meldungen sind nach Baugruppen gruppiert; <i>#Nummer</i> ist die Teilenummer aus der Teilebeschriftung. Ein Klick auf eine Meldung hebt die Teile in der Zeichnung hervor. <b>Aufklappen / Zuklappen</b> zeigt oder verbirgt alle Meldungen.',460)}
<p>Beispiele für Fehler und ihre Lösung finden Sie auf den Seiten <a href="c4-slopes.html">Steigungen</a> (Knicke), <a href="c1-placing.html">Trassenteile ablegen</a> (Trasse zu tief) und <a href="d2-bed-boards.html">Gleisbett auf Basisplatten</a> (Überlappung). Die Regeln hinter den Meldungen stehen in Teil 3, <a href="t07-checks.html">Regeln im Programm</a>.</p>
''', GE))

P.append(('e3-summary.html', 1, 'Übersicht und Notizen', f'''
<h2>Übersicht</h2>
{step(1,'e_sum.png','Abschnitt Übersicht','Der Abschnitt <b>Übersicht</b> (linkes Panel) zeigt die Größe der Anlage, den Preis und die Zahl der Teile. Geben Sie ein <b>Eigenes Budget</b> ein, vergleicht das Programm den Preis der Anlage damit.',300)}
<h2>Notizen</h2>
{step(2,'e_note_dlg.png','Neue Notiz','Klicken Sie im Abschnitt <b>💬 Notizen</b> auf <b>Notiz hinzufügen</b> und dann auf ein Objekt (Basisplatte, Unterbau, Trassenteil, Gleisbettstück) oder eine freie Stelle. Schreiben Sie den Text und klicken Sie auf <b>Speichern</b>. <i>In der Stückliste anzeigen</i> übernimmt die Notiz in die Stückliste und den Druck.',420)}
{step(3,'e_notes1.png','Die Liste der Notizen','Notizen sind nummerierte gelbe Blasen in der Zeichnung; sie bewegen sich mit ihrem Objekt. Die Liste zeigt alle Notizen – ein Klick zoomt auf das Objekt. <i>anzeigen</i> blendet die Blasen aus oder ein.',300)}
''', GE))

P.append(('e4-bill.html', 1, 'Stückliste und Drucken', f'''
<h2>Stückliste</h2>
{fig('e_bill.png','Stückliste der Grundszene')}
<p>Die <b>Stückliste</b> (oben rechts) zeigt eine Liste von allem: Basisplatten, Unterbauten, Trassensegmente, Stützen und Stützensets, Z-Endkappen, Gleisbett und Rondelas. Mengen werden auf ganze Packungen aufgerundet; die Spalten zeigen verwendete Stück, Stück je Packung, bestellte Packungen, übrige Stück und Preise. Zeilen mit einem Problem zeigen die Nummer der Meldung (wie auf der Druckseite <i>Projektprüfung</i>).</p>
<ul><li><b>Preisliste laden</b> lädt eigene Preise; <b>CSV exportieren</b> speichert die Liste für eine Tabellenkalkulation; <b>Drucken</b> druckt sie.</li>
<li>Die Preise sind in allen Sprachen außer Tschechisch (Kč) in €.</li>
<li>Die RTI-Variante (fertig montiert) listet die Basisplatten als fertig montierte Produkte.</li></ul>
<h2>Drucken</h2>
{step(1,'e_print.png','Druckdialog','<b>🖨 Drucken</b> (oben rechts) öffnet den Druckdialog.',380)}
<ul><li><b>Plan mit Raster</b> – Buchstaben und Zahlen bezeichnen die Felder (10, 5 oder 1 cm); A1 ist die linke untere Ecke.</li>
<li><b>Ausschnitt (Detail)</b> – ziehen Sie ein Rechteck auf; es wird in größerem Maßstab mit denselben Feldnamen gedruckt.</li>
<li><b>Stückliste</b>, Papier A4 / A3, Raum und Plangrundlage, Preise, Notizen.</li>
<li><b>Projektprüfung</b> – eine Seite mit allen Fehlern und Warnungen, nummeriert wie in der Stückliste.</li></ul>
{note('Stellen Sie im Druckdialog des Browsers den Maßstab auf 100 % (nicht „An Seite anpassen“), sonst ist der Maßstab des Plans nicht genau.','warn')}
''', GE))

P.append(('e5-files.html', 1, 'Dateien, Rückgängig und Tastenkürzel', f'''
<h2>Projektdateien</h2>
<ul><li>{ic('new')} <b>Neues Projekt</b> beginnt ein leeres Projekt.</li>
<li>{ic('save')} <b>Speichern</b> legt das ganze Projekt (Basisplatten, Trassen, Gleisbett, Ebenen, Gruppen, Notizen, Einstellungen) in einer <code>.itrack</code>-Datei ab; {ic('load')} <b>Laden</b> öffnet sie. Der Projektname ist der Dateiname.</li>
<li>{ic('expasm')} / {ic('impasm')} exportieren / importieren eine Trassen-Baugruppe, z. B. für ein anderes Projekt.</li>
<li>Das Programm hält die laufende Arbeit im Browser und bietet beim nächsten Öffnen an, sie wiederherzustellen. Ältere Projektdateien öffnen sich in der neuen Version.</li></ul>
<h2>Rückgängig</h2>
<p>{ic('undo')} <b>Rückgängig</b> (Strg+Z) und {ic('redo')} <b>Wiederholen</b> (Strg+Y) gelten für Basisplatten, Trassen und Gleisbett.</p>
<h2>Tastenkürzel</h2>
<table class="t"><tr><th>Tasten</th><th>Aktion</th></tr>
<tr><td>Strg+Z / Strg+Y</td><td>Rückgängig / Wiederholen</td></tr>
<tr><td>Entf</td><td>Auswahl löschen</td></tr>
<tr><td>Strg+D</td><td>Gleiches Trassenteil hinzufügen / Gleisbett duplizieren</td></tr>
<tr><td>Strg+Umschalt+D</td><td>Baugruppe duplizieren</td></tr>
<tr><td>R / Umschalt+R</td><td>Baugruppe um +15° / −15° drehen</td></tr>
<tr><td>F</td><td>Bogen umdrehen (auch den nächsten Gleisbettbogen beim Legen)</td></tr>
<tr><td>Alt+Z</td><td>Aufsetzen auf…</td></tr>
<tr><td>Enter</td><td>An das vorgewählte freie Ende anschließen / nächstes Gleisbettstück</td></tr>
<tr><td>Esc</td><td>Aktuellen Befehl abbrechen</td></tr>
<tr><td>Umschalt + Klick</td><td>Zur Auswahl hinzufügen / aus ihr entfernen</td></tr>
<tr><td>Alt + Ziehen</td><td>Nur die eigene Kette einer Baugruppe verschieben</td></tr></table>
''', GE))

P.append(('e6-example.html', 1, 'Beispielanlage', f'''
<p>Eine vollständige Anlage von 6,0 × 2,4 m, die zeigt, was die vorherigen Seiten erklären: zwei Reihen Basisplatten auf Unterbauten, zwei Rondelas, eine Basisplatte mit Schattenbahnhof auf SA-Stützen, auf SA-Stützen angehobene Basisplatten mit Gleisbett, Trassen auf Stützen mit Steigungen und Knicken, Gleisbett auf Basisplatten und rechts ein zweigleisiges Oval im Maßstab N.</p>
<p>Der Grundriss zeigt die Beschriftungen der Stützen, Steigungen und Knicke so, wie das Programm sie zeichnet; die Höhen sehen Sie in der 3D-Ansicht.</p>
<p><a class="dl" href="{EXAMPLE}" download>⬇ Beispielanlage herunterladen (.itrack)</a> – öffnen Sie sie im Programm mit <b>Laden</b> und probieren Sie jeden Schritt selbst aus.</p>
{fig('big_scene.png','Beispielanlage – Grundriss')}
{fig('big_scene_3d.png','Beispielanlage – 3D')}
''', GE))

# ---------------- Teil 3 · aus v1, korrigiert ----------------
_T = [p for p in _v1.P if p[0].startswith('t0')]
_FIX = {}
_FIX = [
 (' Eine Stützenhöhe, die mehr als 0,3 mm von einer solchen Stufe abweicht, ist ein Fehler (im Expertenmodus kann sie mit 1-mm-Unterlagen ausgeglichen werden).',
  ' Eine Stützenhöhe, die mehr als 0,3 mm von einer solchen Stufe abweicht, ist ein Fehler. Nur im Expertenmodus kann sie mit 1-mm-Unterlegscheiben ausgeglichen werden.'),
 ('<p>Höhe einer Trasse über der Basisplatte: Oberseite der Trasse = Oberseite der Basisplatte + Stütze + Segment (5 mm).</p>',
  '<h2>Segment und Rippe</h2><table class="t"><tr><th>Maßstab</th><th>Segment</th><th>Rippe unter dem Segment</th></tr><tr><td>H0, Märklin, TT</td><td>5 mm</td><td>10 mm</td></tr><tr><td>N</td><td>3 mm</td><td>8 mm</td></tr></table>\n<p>Höhe einer Trasse über der Basisplatte: Oberseite der Trasse = Oberseite der Basisplatte + Stütze + Segment (5 mm; N 3 mm).</p>'),
 (' Die Schienenstöße müssen nicht genau auf den Segmentstößen liegen; die Gleislänge soll nur etwa der Segmentlänge entsprechen (1–2 mm spielen keine Rolle).', ''),
 ('Differenz der Oberseiten − Segment (5 mm) − Rippe (10 mm).', 'Differenz der Oberseiten − Segment − Rippe (H0 / Märklin / TT 5 + 10 mm, N 3 + 8 mm).'),
 ('Toleranz 0,3 mm; mehr = Fehler (Experte: 1-mm-Unterlagen)', 'Toleranz 0,3 mm; mehr = Fehler (nur Experte: 1-mm-Unterlegscheiben)'),
 ('<tr><td>Schienenstöße</td><td>müssen nicht auf Segmentstößen liegen; Gleislänge ≈ Segmentlänge (± 1–2 mm)</td></tr>',
  '<tr><td>Segment / Rippe</td><td>H0, Märklin, TT 5 / 10 mm; N 3 / 8 mm</td></tr><tr><td>Unterlegscheiben unter Stützen</td><td>1 mm, nur im Expertenmodus</td></tr>'),
]
def _fix(h):
    for a, b in _FIX:
        h = h.replace(a, b)
    return h
for f, part, t, h in _T:
    P.append((f, part, t, _fix(h)))
for _p in P:
    h = _p[3]
    assert '1–2 mm' not in h and 'Schienenstöße' not in h, 'v1 rail-joint text left'
