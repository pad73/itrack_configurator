# Deutscher Inhalt der Anleitung. Jede Seite: (Datei, Teil, Titel, html)
IMGL = 'de'
def fig(src, cap, w=None):
    st = f' style="width:min(100%,{w}px)"' if w else ''
    return f'<figure><a href="../img/{IMGL}/{src}" target="_blank"><img src="../img/{IMGL}/{src}" alt="{cap}"{st}></a><figcaption>{cap}</figcaption></figure>'

def figs(*items):
    return '<div class="figrow">' + ''.join(fig(*i) for i in items) + '</div>'

def ic(n):
    return f'<img class="ic" src="../img/{IMGL}/ic/{n}.png" alt="">'

def note(t, kind='tip'):
    return f'<div class="note {kind}">{t}</div>'

L = {}
L['ui'] = dict(title='I-Track Konfigurator – Anleitung', home='Inhalt', prev='Zurück', next='Weiter',
               part=['Teil 1 – Willkommen', 'Teil 2 – Anleitung', 'Teil 3 – Technische Informationen'],
               printall='Ganze Anleitung drucken', menu='Menü', lang='Sprache',
               intro='Diese Anleitung beschreibt die aktuelle Version des I-Track Konfigurators. Sie hat drei Teile: einen kurzen Begrüßungsbrief, die eigentliche Anleitung (ein Thema pro Seite) und technische Informationen mit den Regeln, die das Programm verwendet.',
               demo='Beispielanlage herunterladen (.itrack)')

P = []
# ---------------- Teil 1 ----------------
P.append(('p1-dear-user.html', 0, 'Liebe Benutzerin, lieber Benutzer', '''
<p>Der I-Track Konfigurator hilft Ihnen, die Grundkonstruktion Ihrer Modellbahnanlage und die Hochtrassen darüber zu entwerfen, und liefert Ihnen eine vollständige, geprüfte Stückliste zum Bestellen. Sie müssen kein Ingenieur sein. Sie müssen nur einen Grundgedanken verstehen.</p>
<h2>Der Grundgedanke: Jedes Objekt hat einen Ort und eine Höhe</h2>
<p>Auf dem Bildschirm sehen Sie Ihre Anlage von oben, wie einen Grundriss. Ihre Anlage ist aber dreidimensional: Unterbauten stehen auf dem Boden, Basisplatten liegen auf den Unterbauten, Stützen stehen auf den Basisplatten, und die Trassen verlaufen auf den Stützen – mal steigend, mal fallend, mal übereinander kreuzend.</p>
<p>Deshalb beschreibt das Programm jedes Objekt durch:</p>
<ul><li>seine Lage im Grundriss (wo es von oben gesehen liegt) und</li>
<li>seine Höhe Z – die Höhe seiner Unterseite über dem Boden in Zentimetern.</li></ul>
<p>Die Oberseite eines Objekts ist einfach Z plus seine Dicke. Ein 66 cm hoher Unterbau auf dem Boden hat Z = 0 cm, seine Oberseite liegt bei 66 cm. Eine Basisplatte auf diesem Unterbau hat also Z = 66 cm, und bei 6 cm Dicke liegt ihre Oberseite bei 72 cm.</p>
<p>Es ist wie beim Hausbau: Boden, dann Wände, dann Dach. Bei I-Track heißt das Boden → Unterbauten → Basisplatten → Stützen → Trassen. Jede Schicht sitzt auf der Oberseite der darunterliegenden.</p>
<h2>Wie Ihnen das Programm bei den Höhen hilft</h2>
<p>Höhen müssen Sie selten selbst eingeben:</p>
<ul><li><b>Teile einfügen:</b> Wählen Sie ein Teil im linken Panel, klicken Sie auf „+“ und dann in die Zeichnung. Das Teil wird automatisch auf das höchste Objekt darunter gesetzt. Auf leerem Boden erhält es Z = 0. Die Beschriftung am Cursor zeigt vorher, wo es landet.</li>
<li><b>„Aufsetzen auf…“:</b> Wählen Sie ein Objekt, klicken Sie auf diese Schaltfläche (neben dem Z-Feld) und dann auf das Ziel. Das gewählte Objekt wird nach oben oder unten verschoben, bis es genau auf der Oberseite des Ziels liegt.</li>
<li><b>„Z?“:</b> Klicken Sie auf diese Schaltfläche und dann auf eine beliebige Kante in der Zeichnung. Sie sehen die Höhe der Oberseite aller Objekte an dieser Stelle.</li>
<li>Das <b>Z-Feld</b> in der oberen Leiste zeigt immer die Unterkante des gewählten Objekts. Sie können dort jederzeit selbst einen Wert eingeben. Ihr eingegebener Wert hat immer Vorrang.</li></ul>
<h2>Hochtrassen</h2>
<p>Eine Trasse beginnt an ihrem Fixpunkt, meist einem Auffahrtsegment, das auf einer Basisplatte liegt. Von dort geht sie Teil für Teil weiter. Die Neigung wird in Prozent angegeben und vom Fixpunkt weg gemessen: + heißt Steigung, − Gefälle. Das Programm berechnet die Höhe jedes Teils und die nötigen Stützen darunter – von der Basisplatte bis zur Trasse – automatisch.</p>
<p>Neigungswechsel zwischen zwei Teilen (Knicke) werden geprüft. Im Standardmodus darf ein konvexer Knick (∧) höchstens 1 % und ein konkaver Knick (∨) höchstens 2 % betragen. Im Expertenmodus können erfahrene Benutzer eigene Grenzen setzen und gekürzte Teile verwenden.</p>
<h2>Was man sieht, entscheidet die Höhe</h2>
<p>In der Zeichnung verdeckt ein höheres Objekt immer ein tieferes. Kreuzen sich zwei Trassen, wird die obere oben gezeichnet – genau wie in Wirklichkeit. Die 3D-Ansicht zeigt Ihre Anlage aus jedem Blickwinkel, so können Sie prüfen, dass alles dort sitzt, wo Sie es erwarten.</p>
<h2>Vom Entwurf zur Bestellung</h2>
<p>Während Sie arbeiten, überwacht der Bereich Prüfungen Ihren Entwurf: Kollisionen, fehlende Stützen, Stützen ohne Basisplatte darunter, zu starke Knicke. Wenn Sie fertig sind, öffnen Sie die Stückliste. Sie enthält jedes Teil mit Menge und Preis und markiert jedes Teil mit einem Problem. Drucken Sie sie zusammen mit dem Plan mit Raster (Buchstaben und Zahlen bezeichnen Felder von 10 × 10 cm, A1 ist die linke untere Ecke) und der Seite Projektprüfung. Wer Ihre Bestellung erhält, sieht dann sofort, ob alles stimmt.</p>
<h2>Kurz gesagt</h2>
<p>Von oben schauen, in Höhen denken. Jedes Objekt steht auf etwas: dem Boden, einem Unterbau, einer Basisplatte oder einer Stütze. Das Programm behält diese Höhen für Sie im Blick, prüft, dass alles zusammenpasst, und macht aus Ihrem Entwurf eine zuverlässige Stückliste.</p>
<p><b>Viel Freude beim Bau Ihrer Anlage!</b></p>
'''))

# ---------------- Teil 2 ----------------
P.append(('m01-demo.html', 1, 'Die Beispielanlage', f'''
<p>Alle Bilder dieser Anleitung stammen aus einer Beispielanlage. Sie können sie im Programm öffnen (<b>Laden</b> in der oberen Leiste) und jeden Schritt selbst ausprobieren: <a class="dl" href="../demo/I-Track_demo.itrack" download>I-Track_demo.itrack</a>.</p>
{fig('plan_demo.png','Beispielanlage im Grundriss (H0, sechs Basisplatten 120 × 100 cm, insgesamt 360 × 200 cm)')}
<h2>Was die Beispielanlage enthält</h2>
<table class="t"><tr><th>Baugruppe</th><th>Wo</th><th>Was sie zeigt</th></tr>
<tr><td><b>Hauptstrecke</b></td><td>vordere Reihe der Basisplatten</td><td>Zweigleisiges Oval (Bogensegmente R 358/419,6, Gerade-Segmente) auf Stützen S1; ein Gerade-Segment mit 15°-Weiche (hct9655dy). Mit Gleisbett (dunkel).</td></tr>
<tr><td><b>Rondela</b></td><td>hintere rechte Basisplatte</td><td>Fertige Rondela (Grundkreis 1,5 Umdrehungen + 2 Aufbauringe, R 358): von der Basisplatte bis etwa 42 cm darüber.</td></tr>
<tr><td><b>Obere Strecke</b></td><td>von der Ausfahrt der Rondela nach links</td><td>Steigt mit 2,2 %, biegt mit R 419,6 ab und überquert die Hauptstrecke (Prüfung der Durchfahrtshöhe), endet mit einer Z-Endkappe.</td></tr>
<tr><td><b>Rampe</b></td><td>hinten links</td><td>Auffahrtsegment auf der Basisplatte, Steigung 2,95 %, Ausfahrtsegment zurück in die Ebene.</td></tr></table>
{fig('3d_iso.png','Dieselbe Anlage in der 3D-Ansicht')}
<p>Nur die Hauptstrecke hat Gleisbett, die anderen Baugruppen sind ohne – so sehen Sie beide Varianten. Die Beispielanlage hat keine Fehler. Die Prüfungen zeigen nur erwartete Warnungen: die beiden Kreuzungen (Durchfahrtshöhe prüfen) und die Steigung der Rondela, die durch das Produkt vorgegeben ist.</p>
'''))

P.append(('m02-window.html', 1, 'Das Programmfenster', f'''
{fig('window.png','Programmfenster mit der Beispielanlage')}
<table class="t num"><tr><th>#</th><th>Bereich</th><th>Inhalt</th></tr>
<tr><td>1</td><td>Kopfzeile</td><td><b>Stückliste</b>, <b>Drucken</b>, <b>Anleitung</b>, dunkles / helles Erscheinungsbild, Sprache (CZ, EN, DE, FR). ⏱ Leistung zeigt, wie lange das Zeichnen dauert.</td></tr>
<tr><td>2</td><td>Linkes Panel – Grundkonstruktion</td><td>Ebenen, Basisplatten, Rondela, Unterbauten, Übersicht, Notizen, Prüfungen.</td></tr>
<tr><td>3</td><td>Obere Leiste, Zeile 1</td><td>Projekt und Ansicht: Rückgängig, Projektname, Maßstab, Dateien, Zoom, Messen, 3D.</td></tr>
<tr><td>4</td><td>Obere Leiste, Zeile 2</td><td>Werkzeuge für die Auswahl: Einrasten, Raster, Gruppen, Ebene, Höhe Z, Aufsetzen auf…</td></tr>
<tr><td>5</td><td>Zeichnung (Grundriss)</td><td>Die Anlage von oben. Höhere Objekte verdecken tiefere.</td></tr>
<tr><td>6</td><td>Rechtes Panel – Hochtrassen</td><td>Trassen (Teile hinzufügen), Gleisbett, Ausgewähltes Teil, Expertenmodus.</td></tr>
<tr><td>7</td><td>Prüfungen</td><td>Fehler, Warnungen und Informationen; die Zahl zeigt ihre Anzahl.</td></tr>
<tr><td>8</td><td>Legende</td><td>Farben der Trassenteile in der Zeichnung.</td></tr></table>
<h2>Panels</h2>
<p>Bereiche öffnen und schließen sich per Klick auf ihren Titel. Die Pinnadel hält ein Panel offen; ein nicht angeheftetes Panel versteckt sich am Rand und fährt heraus, wenn die Maus in die Nähe kommt.</p>
<h2>Obere Leiste</h2>
<table class="t icons">
<tr><td>{ic('undo')}{ic('redo')}</td><td>Rückgängig / Wiederholen (Strg+Z / Strg+Y) – für Basisplatten und Trassen gemeinsam.</td></tr>
<tr><td>{ic('new')}</td><td>Neues Projekt. Daneben: Projektname und <b>Maßstab</b> (gemeinsam für Basisplatten und Trassen; Alle = Teile aller Maßstäbe).</td></tr>
<tr><td>{ic('load')}{ic('save')}</td><td>Projekt laden / speichern (Datei .itrack).</td></tr>
<tr><td>{ic('impasm')}{ic('expasm')}</td><td>Baugruppe importieren / exportieren (eine Trassen-Baugruppe als Datei, z. B. für ein anderes Projekt).</td></tr>
<tr><td>{ic('fit')}{ic('area')}</td><td>Gesamte Anlage / Arbeitsfläche – Zoom anpassen.</td></tr>
<tr><td>{ic('mz')}</td><td>Z messen – Oberseiten und Durchfahrtshöhe zwischen zwei Teilen (siehe <a href="m14-3d.html">3D-Ansicht und Messen</a>).</td></tr>
<tr><td>{ic('zq')}</td><td>Z? – Höhe der Oberseite aller Objekte an einem Punkt auf einer Kante.</td></tr>
<tr><td>{ic('mxy')}</td><td>2D-Orientierungsmessung von Abständen im Grundriss.</td></tr>
<tr><td>{ic('selwin')}</td><td>Schwebendes Panel „Ausgewähltes Teil“ – öffnen oder schließen.</td></tr>
<tr><td>{ic('3d')}</td><td>Umschalten zwischen Grundriss (2D) und 3D-Ansicht.</td></tr>
<tr><td>{ic('snap')}{ic('grid')}</td><td>An Ecken und Kanten einrasten; Bewegungsraster verwenden (Schritt in cm daneben).</td></tr>
<tr><td>{ic('group')}{ic('ungroup')}</td><td>Gruppieren / Gruppe auflösen.</td></tr>
<tr><td>{ic('manip')}{ic('selall')}{ic('selnone')}</td><td>Gesamte Auswahl bewegen; Alles auswählen; Auswahl aufheben.</td></tr>
<tr><td>{ic('color')}</td><td>Farbe ausgewählter Teile (nicht für Trassen – sie haben die Farbe ihrer Ebene).</td></tr>
<tr><td>{ic('placeon')}</td><td>Ebene und Höhe Z der Auswahl und <b>Aufsetzen auf…</b> (Alt+Z).</td></tr>
</table>
{note('Bei einem ausgewählten Trassenteil zeigt das Z-Feld die Oberseite der Trasse und ist schreibgeschützt. Trassenhöhen ändern Sie im rechten Panel (Ausgewähltes Teil → Neigung).')}
'''))

P.append(('m03-quick-start.html', 1, 'Schnellstart', f'''
<p>Eine erste kleine Anlage in zehn Schritten. Einzelheiten stehen auf den folgenden Seiten.</p>
<ol class="steps">
<li>Wählen Sie den <b>Maßstab</b> in der oberen Leiste (z. B. H0).</li>
<li>Öffnen Sie im linken Panel <b>Unterbauten</b>, wählen Sie einen Unterbau, klicken Sie auf <b>＋</b> und dann in die Zeichnung.</li>
<li>Öffnen Sie <b>Basisplatten</b>, wählen Sie die passende Basisplatte, klicken Sie auf <b>＋</b> und dann auf den Unterbau. Die Basisplatte setzt sich selbst auf dessen Oberseite (Z = 66 cm).</li>
<li>Wählen Sie im rechten Panel, Bereich <b>Trassen</b>, die Ausführung (eingleisig / zweigleisig), die Teileart und das Teil.</li>
<li>Klicken Sie auf <b>＋</b> und auf die Basisplatte. Das erste Teil ist der <b>Fixpunkt</b> der neuen Baugruppe.</li>
<li>Fügen Sie weitere Teile an: wieder <b>＋</b> und Klick auf ein grünes freies Ende (Enter = das vorgewählte Ende).</li>
<li>Für eine Steigung beginnen Sie mit einem <b>Auffahrtsegment</b>, setzen die Neigung in <b>Ausgewähltes Teil → Neigung</b> und schließen mit einem <b>Ausfahrtsegment</b> ab.</li>
<li>Beobachten Sie, wie unter der Trasse Stützen erscheinen, und den Bereich <b>Prüfungen</b> im linken Panel.</li>
<li>Sehen Sie sich das Ergebnis in <b>3D</b> an.</li>
<li>Öffnen Sie die <b>Stückliste</b>, dann <b>Drucken</b>; speichern Sie das Projekt mit {ic('save')}.</li></ol>
{fig('addmode.png','Nach ＋ werden die freien Enden als grüne Punkte angezeigt; ein Klick auf einen schließt das Teil an')}
'''))

P.append(('m04-baseboards.html', 1, 'Basisplatten und Unterbauten', f'''
{figs(('left_baseboards.png','Bereich Basisplatten',260),('left_frames.png','Bereich Unterbauten',260))}
<h2>Hinzufügen</h2>
<ul><li>Wählen Sie die Basisplatte in der Liste (die Filter <b>Basisplattentyp</b> und <b>Länge</b> kürzen die Liste) und klicken Sie auf <b>＋</b>. Der Umriss folgt dem Cursor; ein Klick setzt ihn auf die Oberseite der höchsten sichtbaren Basisplatte oder des Unterbaus darunter, sonst auf den Boden (Z = 0). Enter setzt ihn wie früher, Esc bricht ab.</li>
<li>Unterbauten und andere Teile fügen Sie genauso im Bereich <b>Unterbauten</b> hinzu.</li>
<li>Bei eingeschaltetem <b>An Ecken und Kanten einrasten</b> rasten Basisplatten an Ecken und Kanten anderer Basisplatten ein.</li></ul>
<h2>Höhe</h2>
<p>Das Z-Feld in der oberen Leiste ist die Höhe der Unterseite. Eine Basisplatte auf einem 66-cm-Unterbau hat Z = 66 cm und ihre Oberseite bei 72 cm (6 cm dick). <b>Aufsetzen auf…</b> setzt die Auswahl auf die Oberseite des Objekts, das Sie danach anklicken.</p>
<h2>Abstützen und Anschließen</h2>
<ul><li><b>Basisplatte abstützen</b> fügt SA-Stützen unter einer Basisplatte ohne Unterbau hinzu.</li>
<li><b>Basisplatte anschließen</b> schraubt eine kleine Basisplatte ohne eigene Stütze an eine benachbarte, gestützte Basisplatte. Die angeschlossene Basisplatte zeigt ein Kettensymbol.</li>
<li>Eine Basisplatte auf dem Boden (Z = 0) gilt als gestützt.</li></ul>
<h2>Basisplatte mit Schattenbahnhof</h2>
<p>Trassen dürfen nicht in einen Schattenbahnhof hineinführen (Kollision); auf seinem inneren Boden dürfen nur Gleisbett-Teile liegen.</p>
<h2>Übersicht und Arbeitsfläche</h2>
<p>Der Bereich <b>Übersicht</b> zeigt Größe, Preis (einschließlich Trassenteilen und Stützen) und Teileanzahl; Sie können ein eigenes Budget eingeben. Das gestrichelte Rechteck ist die <b>Arbeitsfläche</b> (Raum); Teile außerhalb werden in der Projektprüfung gemeldet.</p>
{fig('left_summary.png','Bereich Übersicht',260)}
'''))

P.append(('m05-layers.html', 1, 'Ebenen', f'''
{fig('left_layers.png','Bereich Ebenen',260)}
<p>Jedes Objekt liegt auf einer Ebene. Die Spalten sind: aktive Ebene für neue Objekte, Sichtbarkeit, Sperre, Beschriftungen, Transparenz (0–100 %).</p>
<ul><li>Die Ebenen <b>Trassen</b> und <b>Trassen – Etage 2</b> sind Trassenebenen; eine Etage über einer Baugruppe kommt in Etage 2.</li>
<li><b>+ Ebene hinzufügen</b> fügt eine Ebene hinzu, die Basisplatten, Unterbauten, andere Teile und Trassen enthalten kann.</li>
<li>Doppelklick auf den Namen benennt eine Ebene um; Klick auf das Farbquadrat ändert ihre Farbe. Gerade- und Bogensegmente werden in der Farbe ihrer Ebene gezeichnet.</li>
<li>Auf einer gesperrten Ebene lassen sich Teile weder auswählen noch verschieben; ein Klick wählt die Basisplatte darunter.</li>
<li>Ziehen am Griff ⋮ ändert die Reihenfolge. <b>Gleisplan</b> und <b>Raum</b> bleiben unten und können nicht gelöscht werden.</li>
<li>Die Ebene der Auswahl ändern Sie in der oberen Leiste (Zeile 2).</li></ul>
'''))

P.append(('m06-tracks.html', 1, 'Trassensegmente und Baugruppen', f'''
{fig('right_tracks.png','Bereich Trassen im rechten Panel',260)}
<h2>Ein Teil hinzufügen – erst WAS, dann WO</h2>
<ol><li>Wählen Sie die <b>Ausführung</b> (eingleisig / zweigleisig), die <b>Teileart</b> und das Teil.</li>
<li>Klicken Sie auf <b>＋</b>. Freie Enden werden als grüne Punkte angezeigt.</li>
<li>Ein Klick auf ein grünes Ende schließt das Teil an (Enter = das vorgewählte Ende). Ein Klick in freien Raum setzt das Teil frei, über einer Basisplatte auf deren Oberseite. Esc bricht ab.</li></ol>
<p>Nach dem Einfügen bleibt das Panel bereit, sodass Sie sofort weitere Teile anschließen können.</p>
<h2>Teilearten</h2>
<table class="t"><tr><th>Art</th><th>Verwendung</th></tr>
<tr><td>Gerade-Segment</td><td>Gerade Trasse, Längen 92 / 46 / 23 / 11,5 / 5,75 cm (H0). Einige haben eine Weiche (Bezeichnung „mit Weiche 15°“).</td></tr>
<tr><td>Bogensegment</td><td>Bögen R 358 … 888 mm, 5° … 60°; zweigleisige Bögen tragen beide Radien im Namen.</td></tr>
<tr><td>Auffahrtsegment</td><td>Ein Keil auf der Basisplatte, mit dem eine Steigung beginnt (oder ein Gefälle endet).</td></tr>
<tr><td>Ausfahrtsegment</td><td>Führt eine Steigung zurück in die Ebene; steht auf Ausfahrtstützen.</td></tr>
<tr><td>Verbindungs-/Reduziersegment, Anschlusssegment</td><td>Anschluss einer Trasse an eine Basisplattenkante oder Übergang zwischen ein- und zweigleisig.</td></tr></table>
<p>Die Enden jedes Teils haben einen Typ (U oder A); nur passende Enden lassen sich verbinden. Teile verschiedener Maßstäbe verbinden sich nicht.</p>
<h2>Baugruppe und Fixpunkt</h2>
<p>Verbundene Teile bilden eine <b>Baugruppe</b> mit eigenem Namen (z. B. „Hauptstrecke“). Das erste Teil ist der <b>Fixpunkt</b>: Es behält seine Höhe, und die Neigung wird von ihm weg gemessen. Ziehen an einem beliebigen Teil verschiebt die ganze Baugruppe (Alt = nur die eigene Kette).</p>
{fig('palette.png','Palette des ausgewählten Teils',380)}
<h2>Palette</h2>
<p>Neben einem ausgewählten Teil erscheint eine kleine Palette: gleiches Teil hinzufügen (Strg+D), Baugruppe duplizieren (Strg+Umschalt+D), löschen (Entf), Baugruppe um −15° / +15° drehen (R), genauer Winkel, spiegeln oben ↔ unten oder links ↔ rechts, exakte Werte (verschieben und drehen), Bogen umdrehen (F), Ausrichtung an der Kante des Nachbarteils, <b>Anschließen an…</b>, vom vorherigen Teil trennen, Baugruppe nach diesem Teil teilen, an Basisplatte anschließen.</p>
'''))

P.append(('m07-selected.html', 1, 'Ausgewähltes Teil', f'''
<p>Ein Klick auf ein Trassenteil wählt es aus. Der Bereich <b>Ausgewähltes Teil</b> (rechtes Panel) zeigt seine Daten und alle Werkzeuge für das Teil und seine Baugruppe. Derselbe Inhalt lässt sich als verschiebbares schwebendes Panel öffnen {ic('selwin')}.</p>
{figs(('right_sel_a.png','Ausgewähltes Teil – obere Hälfte',240),('right_sel_b.png','Ausgewähltes Teil – untere Hälfte',240))}
<table class="t"><tr><th>Block</th><th>Inhalt</th></tr>
<tr><td>Kopf</td><td>Teilnummer (#45), Artikelnummer und Name, Name der Baugruppe, Teileanzahl, Fixpunkt, Verbindungsmodus, Oberseite Z, erste Stütze, max. Stützenabstand.</td></tr>
<tr><td>Neigung</td><td>Gilt für, Steigung [%], Setzen, Vom vorherigen übernehmen, Auf Stufe ausrichten, Höhenunterschied der ganzen Steigung, Berechnen – siehe <a href="m09-slopes.html">Steigungen und Rampen</a>.</td></tr>
<tr><td>Stützenabschluss</td><td>Z-Endkappe (2 mm Überstand, ohne Geländer) für die letzte Stütze des Teils.</td></tr>
<tr><td>Enden verbinden</td><td>Endachsen – Baugruppen verbinden; Freie Enden verbinden…; Höhen- und Positionssperre – siehe <a href="m11-connect.html">Trassen verbinden</a>.</td></tr>
<tr><td>Gleisbett</td><td>Gleisbett unter der Baugruppe ein / aus und Reserve für gerades Gleisbett.</td></tr>
<tr><td>Baugruppe</td><td>Verbindungsmodus (Typstütze in der Verbindung oder verklebte Verbindung), Richtung umkehren, Neigung umkehren, An Basisplatten ausrichten, Etage über Baugruppe hinzufügen.</td></tr>
<tr><td>Auffahrtsegment (Fixpunkt)</td><td>Unterseite des Auffahrtsegments Z und Wahl der Basisplatte, auf der es liegt; Baugruppe löschen.</td></tr>
<tr><td>Stützen des Abschnitts</td><td>Liste der Stützen nach Typ; ein Klick hebt sie in der Zeichnung hervor.</td></tr></table>
{fig('selwin.png','Schwebendes Panel „Ausgewähltes Teil“ – es kann neben der Zeichnung offen bleiben',300)}
{note('Umschalt+Klick fügt Teile zur Auswahl hinzu. Bei mehreren gewählten Teilen ändert „Gilt für → ausgewählte Teile“ sie gemeinsam.')}
'''))

P.append(('m08-struts.html', 1, 'Stützen', f'''
<p>Stützen setzt das Programm. Sie stehen nur auf Basisplatten (oder auf dem Boden, wenn die ganze Baugruppe auf dem Boden steht), und jede Stütze ist ein Standardteil aus dem Katalog.</p>
<ul><li><b>Grundstützen S1–S12</b>: für H0 / Märklin 27,2 … 128 mm in Schritten von etwa 9,2 mm.</li>
<li><b>Aufsatz SR</b>: fügt 110 mm hinzu (H0 / Märklin). Die Beschriftung <code>S6+2SR</code> bedeutet S6 mit zwei Aufsätzen; <code>+3</code> am Ende bedeutet drei 1-mm-Unterlagen.</li>
<li><b>Ausfahrtstützen SE360 / SE540</b> stehen unter einem Ausfahrtsegment.</li>
<li><b>Z-Endkappe</b> schließt eine Stütze ohne Geländerüberstand ab.</li></ul>
{fig('zoom_ramp.png','Stützenbeschriftungen unter der Rampe und der Oberen Strecke')}
<h2>Wo Stützen stehen</h2>
<p>An jeder Verbindung der Teile und bei langen Teilen auch in der Mitte, damit der Abstand den max. Stützenabstand nicht überschreitet (H0 [[SP:H0]] cm, TT [[SP:TT]] cm, N [[SP:N]] cm – die Hälfte des längsten Gerade-Segments; im Expertenmodus änderbar). In einer Steigung stehen Stützen dort, wo die Trassenhöhe einer Stützenstufe entspricht. Passt keine Standardstütze, ist die Beschriftung rot und die Prüfungen sagen warum (z. B. „Höhe … passt zu keiner Stütze“, „Steigung auf mindestens … erhöhen“).</p>
<h2>Stützenstufen und Trassenhöhe</h2>
<p>Eine ebene Trasse muss in einer Höhe liegen, die eine Stütze erreicht: Oberseite der Basisplatte + Stütze + 5 mm Segment. In der Beispielanlage liegt die Hauptstrecke bei 72,0 + 2,72 + 0,5 = 75,2 cm (S1). Mit <b>Auf Stufe ausrichten</b> oder den anklickbaren Stufen unter dem Block Neigung landen Sie genau auf einer Stufe.</p>
<p>Eine fertige Rondela hat eigene Stützen; Unterlagen kommen nie darunter.</p>
'''))

P.append(('m09-slopes.html', 1, 'Steigungen, Rampen und Knicke', f'''
<h2>Rampe und Ausfahrt</h2>
<p>Eine Steigung beginnt mit einem <b>Auffahrtsegment</b> auf der Basisplatte. Die Teile danach erhalten eine Neigung. Ein <b>Ausfahrtsegment</b> führt die Steigung zurück in die Ebene. In der Beispielanlage ist die Rampe: Auffahrtsegment → 2,95 % → Ausfahrtsegment.</p>
{fig('zoom_ramp.png','Rampe in der Beispielanlage: Die Zeichnung zeigt die Neigung jedes Teils, Knicke (∧ konvex, ∨ konkav) und den Höhenunterschied der Steigung')}
<h2>Block Neigung (Ausgewähltes Teil)</h2>
<ul><li><b>Steigung [%]</b> von −5 bis +5: + steigt, − fällt. Der Text nennt das Ende („positiv steigt in Richtung #49“); ⇄ kehrt die Richtung um.</li>
<li><b>Gilt für</b>: nur dieses Teil (Standard) · dieses Teil und die folgenden in Richtung eines Endes · ausgewählte Teile · den ganzen Steigungsabschnitt · alle Steigungsabschnitte der Baugruppe. Dann auf <b>Setzen</b> klicken.</li>
<li><b>Vom vorherigen übernehmen</b> kopiert die Neigung des vorherigen Teils.</li>
<li><b>Auf Stufe ausrichten</b> passt die Neigung so an, dass das obere Ende des Steigungsabschnitts genau auf einer Stützenstufe liegt.</li>
<li><b>Höhenunterschied der ganzen Steigung [mm]</b> + <b>Berechnen</b>: Das Programm findet die Neigung für den gewünschten Höhenunterschied. Darunter sehen Sie Höhenunterschiede, die genau auf ganzen Stützenstufen enden – klicken Sie einen an.</li>
<li><b>An Basisplatten ausrichten</b> (Block Baugruppe): Auffahrtsegment auf die untere Basisplatte, Ausfahrtsegment auf die obere; die Neigung wird berechnet.</li>
<li><b>Neigung umkehren</b>: Steigung wird Gefälle; der Fixpunkt bleibt.</li></ul>
<h2>Knicke</h2>
<p>Wo sich die Neigung zwischen zwei Teilen ändert, entsteht ein Knick. Im Standardmodus darf ein konvexer Knick (∧) höchstens 1 % und ein konkaver Knick (∨) höchstens 2 % betragen. Ein konkaver Knick zwischen 1 % und 2 % ist eine Information (NEM 101: Gleis nach Herstellerempfehlung verlegen und die Stoßstelle gut stützen). Größere Knicke sind Fehler. Im Expertenmodus setzen Sie eigene Grenzen.</p>
{fig('kink_plan.png','Beispiel eines Fehlers: Neigung von #45 auf 1,5 % geändert – roter Knick ∧ 2,35 % und rote Stützenbeschriftungen')}
{fig('kink_checks.png','Dieselben Fehler in den Prüfungen',260)}
<p>Beheben lässt sich das mit einer kleineren Neigungsänderung (z. B. mehrere kurze Teile mit Schritten von höchstens 1 %), mit <b>Auf Stufe ausrichten</b> oder mit <b>Freie Enden verbinden…</b>, das den Übergang aus Katalogteilen baut.</p>
<h2>Warnungen zur Steigung</h2>
<p>Eine Steigung über 3 % ist eine Warnung. Gründe und empfohlene Werte finden Sie in Teil 3, <a href="t02-gradients.html">Steigungen</a>.</p>
'''))

P.append(('m10-rondela.html', 1, 'Rondela', f'''
<p>Die Rondela ist eine Wendel, die eine Trasse auf kleiner Fläche auf eine andere Höhe bringt. Die fertige Rondela ist ein kompaktes Produkt (Bausatz): Alle Teile und Stützen sind im Paket, Ringhöhen und Steigung sind vorgegeben. Frei ist nur das Ausfahrtsegment.</p>
{fig('ron_dialog.png','Dialog Rondela einfügen',560)}
<h2>Eine Rondela einfügen</h2>
<ol><li>Linkes Panel → <b>Rondela</b> → <b>◎ Rondela einfügen…</b>.</li>
<li>Wählen Sie Ausführung (eingleisig / zweigleisig), Radius, Grundkreis (1 oder 1,5 Umdrehungen), Anzahl der Aufbauringe (0–15) und die Richtung (im / gegen den Uhrzeigersinn). Grundriss und Höhendiagramm zeigen das Ergebnis; darunter sehen Sie die Gesamtumdrehungen, die Höhe des Ausfahrtbeginns, die Teile, die Produktcodes und den Preis.</li>
<li>Klicken Sie auf <b>In die Szene einfügen</b> und dann auf die Basisplatte, auf der die Rondela stehen soll. Vor dem Klick drehen Sie sie mit R.</li></ol>
{fig('ron_plan.png','Rondela in der Beispielanlage: Auffahrtsegment auf der Basisplatte, Bogensegmente auf Stützen mit SR-Aufsätzen, Ausfahrtsegment oben')}
<h2>Arbeiten mit der Rondela</h2>
<ul><li>Die ganze Rondela wird als eine Baugruppe verschoben und gedreht.</li>
<li>Vom Ausfahrtende geht es weiter wie von jedem freien Ende. In der Beispielanlage beginnt dort die Obere Strecke und steigt mit 2,2 % weiter.</li>
<li>Ein Bogensegment der Rondela lässt sich durch ein Segment mit Weiche ersetzen: Wählen Sie es aus und verwenden Sie <b>Gegen Segment mit Weiche tauschen</b>; <b>Bogensegment zurücksetzen</b> macht es rückgängig.</li>
<li><b>Fertige Rondela importieren</b> und das Programm zur Rondela-Konfiguration sind für Rondelas, die im separaten Rondela-Programm entworfen wurden.</li></ul>
{note('Innerhalb einer Rondela kreuzen sich die Trassen in geringem Abstand (in der Beispielanlage etwa 95 mm). Diese Kreuzungen erscheinen als Warnungen, damit Sie die Durchfahrtshöhe prüfen können; sie sind durch das Produkt vorgegeben.','warn')}
'''))

P.append(('m11-connect.html', 1, 'Trassen verbinden', f'''
<h2>Anschluss an eine Basisplattenkante</h2>
<p>Eine Trasse kann an der Kante einer Basisplatte enden (z. B. an einem Schattenbahnhof). Verwenden Sie ein Anschlusssegment; das Programm kürzt oder schrägt es bei Bedarf ab und bietet Varianten an (direkter Anschluss, Neigung der Ausfahrt, ein anderes Teil, eine Neigungsänderung oder Unterlagen unter SA-Stützen). Passt eine Variante nicht, sehen Sie den Grund.</p>
<h2>Endachsen – Baugruppen verbinden</h2>
<p>Die Schaltfläche <b>Endachsen – Baugruppen verbinden</b> (Ausgewähltes Teil → Enden verbinden) zeigt gestrichelte Achsen aller freien Enden. Klicken Sie auf das Ende der Baugruppe, die Sie verschieben möchten, und dann auf das Zielende: Die Baugruppe dreht sich und rückt auf die Zielachse. Weitere Klicks verschieben sie entlang der Achse. Gesperrte Baugruppen bewegen sich nicht.</p>
<h2>Freie Enden verbinden…</h2>
<p>Wählen Sie die Baugruppen, deren freie Enden verbunden werden sollen (Umschalt+Klick), und klicken Sie auf <b>Freie Enden verbinden…</b>. Das Fenster sucht Katalogteile für die Lücke.</p>
{fig('joinwin.png','Fenster Freie Enden verbinden',370)}
<ul><li>Varianten ohne Schneiden kommen zuerst. Die max. Steigung kommt aus dem Feld, die Knickgrenzen aus den Einstellungen (Experte).</li>
<li>Bestehende Baugruppen behalten ihr Höhenprofil – sie dürfen nur als Ganzes nach oben / unten verschoben und geneigt werden. Neue Teile erhalten eine Neigung innerhalb der Knickgrenzen.</li>
<li><b>Baugruppen im Grundriss verschieben</b> erlaubt, eine gewählte Baugruppe (ohne 📌 Positionssperre) an eine passende Stelle zu verschieben und zu drehen.</li>
<li>Baugruppen mit Weiche oder mit Sperre werden nicht verschoben.</li></ul>
<h2>Sperren</h2>
<p>🔒 <b>Höhe sperren</b> und 📌 <b>Position sperren</b> (für das Teil oder die ganze Baugruppe) schützen fertige Trassen: Jede Änderung, die ein gesperrtes Teil verschieben würde, wird mit einer Meldung zurückgenommen. <b>Baugruppe entsperren</b> hebt beide auf.</p>
<h2>Etage über einer Baugruppe</h2>
<p><b>Etage über Baugruppe hinzufügen</b> (Block Baugruppe) erstellt eine Kopie genau darüber, höher um eine ganze Zahl von SR-Aufsätzen. Die Etage folgt der Baugruppe darunter (Lage, Drehung und Neigung) und steht auf gemeinsamen Stützen. Sie kommt auf die Ebene Trassen – Etage 2.</p>
'''))

P.append(('m12-bed.html', 1, 'Gleisbett', f'''
<p>Das Gleisbett ist die Schaumstoffunterlage unter dem Gleis. Es ist ein Katalogteil wie die Segmente, 1 cm schmaler als das Segment.</p>
{fig('right_bed.png','Bereich Gleisbett',260)}
<h2>Mit und ohne Gleisbett</h2>
<p>Im Grundriss und in 3D werden Segmente mit Gleisbett dunkel gezeichnet (Farbe des Schaumstoffs), Segmente ohne Gleisbett in der Farbe ihrer Ebene.</p>
{figs(('bed_on.png','Hauptstrecke mit Gleisbett',470),('bed_off.png','Dieselbe Stelle ohne Gleisbett',470))}
{figs(('3d_iso.png','3D: Hauptstrecke mit Gleisbett, andere Baugruppen ohne',470),('3d_nobed.png','3D: alle Baugruppen ohne Gleisbett',470))}
<h2>Gleisbett auf Trassen-Baugruppen</h2>
<p>In <b>Ausgewähltes Teil → Gleisbett</b> schaltet das Kontrollkästchen <b>Gleisbett unter Baugruppe …</b> das Gleisbett für die ganze Baugruppe. Das Programm wählt die passenden Gleisbett-Teile (z. B. erhält ein 60°-Bogen zwei 30°-Teile) und fügt sie der Stückliste hinzu. <b>Reserve gerades Gleisbett [%]</b> fügt eine Reserve für gerades Gleisbett hinzu, das auf Länge geschnitten wird.</p>
<h2>Gleisbett auf Basisplatten</h2>
<p>Gleisbett-Teile lassen sich auch direkt auf eine Basisplatte legen (z. B. für Gleise auf der Basisplatte oder in einem Schattenbahnhof): Wählen Sie das <b>Gleisbett-Teil</b> und klicken Sie auf <b>Auf Grundplatte einfügen</b>. Die Teile rasten an den Enden anderer Teile, an freien Enden von Trassen mit Gleisbett und an Ecken und Kanten der Basisplatten ein. Eine Platte 60 × 40 cm kann ganz oder zugeschnitten verwendet werden (½, ⅓ oder eigenes Maß).</p>
<ul><li>Gleisbett-Teile haben eigene Auswahl, Ebene, Höhe und Aufsetzen auf… wie Basisplatten.</li>
<li>Kollisionen von Gleisbett-Teilen sind blaue Warnungen; ein Teil mit <b>Ohne Kollision</b> wird nie gemeldet.</li>
<li>⇋ im Gleisbett-Menü dreht ein Teil um.</li></ul>
'''))

P.append(('m13-moving.html', 1, 'Verschieben, Einrasten und Gruppen', f'''
<h2>Auswählen</h2>
<ul><li>Klick = auswählen; Umschalt+Klick = zur Auswahl hinzufügen; Rechteck in freiem Raum aufziehen = Rahmenauswahl.</li>
<li>Wiederholte Klicks an einer Stelle wählen die übereinanderliegenden Objekte (auch Gleisbett-Teile).</li>
<li>{ic('selnone')} Auswahl aufheben.</li></ul>
<h2>Verschieben und Drehen</h2>
<ul><li>Ziehen verschiebt ein Teil. Eine Trassen-Baugruppe bewegt sich als Ganzes; mit Alt nur ihre eigene Kette.</li>
<li>R / Umschalt+R dreht die Baugruppe um +15° / −15°; <b>Exakte Werte</b> in der Palette setzt eine genaue Position und einen genauen Winkel.</li>
<li>Das Bewegungsraster {ic('grid')} verschiebt in Schritten (cm-Feld daneben).</li></ul>
<h2>Einrasten von Trassen</h2>
<p>Beim Ziehen einer Baugruppe rasten ihre freien Enden in dieser Reihenfolge an Basisplatten ein: Ecke → Ecke, Mitte der Endkante → Ecke oder Kantenmitte der Basisplatte, Endkante → Kante der Basisplatte, zuletzt das Raster. Ein grüner Kreis zeigt den Einrastpunkt. Das Einrasten folgt <b>An Ecken und Kanten einrasten</b> {ic('snap')}.</p>
<p>Lassen Sie ein freies Ende neben dem freien Ende einer anderen Trasse los, verbinden sich die Teile automatisch (wenn Endtypen und Maßstab passen). Ein Ende rastet auch an einem Weichenabzweig ein.</p>
<h2>Gruppen</h2>
<ul><li>Basisplatten auswählen, mit Umschalt+Klick eine Trasse dazu, dann <b>Gruppieren</b>. Eine Trassen-Baugruppe kommt immer als Ganzes in die Gruppe.</li>
<li>Der erste Klick auf ein Gruppenmitglied wählt die ganze Gruppe; ein zweiter Klick auf dasselbe Teil wählt nur dieses Teil.</li>
<li>Verschieben, Drehen oder Höhenändern einer Basisplatte in der Gruppe bewegt auch ihre Trassen.</li>
<li><b>Gruppe auflösen</b> hebt nur die Gruppe auf.</li></ul>
'''))

P.append(('m14-3d.html', 1, '3D-Ansicht und Messen', f'''
{fig('3d_iso.png','3D-Ansicht (Schrägansicht)')}
<h2>3D-Ansicht</h2>
<ul><li>{ic('3d')} schaltet zwischen Grundriss und 3D um. Schaltflächen: Schrägansicht, Von oben, Seite, Alles anzeigen.</li>
<li>Drehen mit der linken Maustaste, verschieben mit der rechten (oder Umschalt + links), zoomen mit dem Mausrad.</li>
<li>Trassen und Basisplatten lassen sich in 3D auswählen; wiederholte Klicks an einer Stelle wählen die hintereinanderliegenden Objekte.</li></ul>
<h2>Z messen</h2>
<p>Schalten Sie {ic('mz')} ein und klicken Sie auf zwei Teile (Basisplatte oder Trasse). Das Programm zeigt ihre Oberseiten und die Durchfahrtshöhe dazwischen. Aufeinanderliegende Teile haben eine Durchfahrtshöhe von 0,0 cm.</p>
{fig('measurez.png','Z messen in der Beispielanlage: Hauptstrecke #1 (Oberseite 75,2 cm) und Obere Strecke #43 (119,0–120,0 cm)')}
<h2>Z? und 2D-Messung</h2>
<ul><li>{ic('zq')} <b>Z?</b>: Klicken Sie auf eine Kante in der Zeichnung – Sie sehen die Oberseitenhöhe aller Objekte an diesem Punkt.</li>
<li>{ic('mxy')} 2D-Orientierungsmessung von Abständen im Grundriss.</li></ul>
'''))

P.append(('m15-checks.html', 1, 'Prüfungen und Expertenmodus', f'''
{fig('left_checks.png','Prüfungen der Beispielanlage (aufgeklappt)',260)}
<h2>Prüfungen</h2>
<p>Der Bereich <b>Prüfungen</b> (linkes Panel, unten) listet:</p>
<ul><li><span class="dot red"></span><b>Fehler</b> (rot) – so lässt sich die Anlage nicht bauen: eine Stütze, die nicht passt, eine Kollision, ein Knick über der Grenze, eine Stütze ohne Basisplatte, …</li>
<li><span class="dot blue"></span><b>Warnungen</b> (blau) – bitte prüfen: eine Kreuzung (Durchfahrtshöhe), eine Steigung über 3 %, ein S-Bogen ohne Gerade, eine Gleisbett-Kollision, …</li>
<li><span class="dot grey"></span><b>Informationen</b> (grau) – z. B. ein konkaver Knick zwischen 1 und 2 %, Hinweise zur fertigen Rondela.</li></ul>
<p>Die Meldungen sind nach Baugruppen gruppiert. Ein Klick auf eine Meldung hebt die Teile in der Zeichnung hervor; die Zahl im Bereichstitel zeigt die Anzahl. <b>Aufklappen</b> zeigt alle Meldungen. Die Regeln hinter jeder Meldung stehen in Teil 3, <a href="t07-checks.html">Regeln im Programm</a>.</p>
<h2>Expertenmodus</h2>
{fig('right_expert.png','Eingeschalteter Expertenmodus',260)}
<ul><li><b>Größter konvexer / konkaver Steigungsknick [%]</b>: eigene Grenzen (konvex 0,5–2 %, konkav 0,5–5 %).</li>
<li><b>I-Track Dämpfungsunterlage</b> und <b>Gleis</b> mit / ohne Bettung mit seiner Höhe über der Unterlage – die Durchfahrtshöhe wird dann genau berechnet.</li>
<li><b>Max. Abstand der Stützen [cm]</b> je Maßstab (Standard = die Hälfte des längsten Gerade-Segments).</li>
<li><b>Oberleitung</b> (Profil NEM 102 HL5) erhöht die nötige Durchfahrtshöhe.</li>
<li>Gekürzte Standardsegmente (✂) und Unterlagen unter Stützen sind erlaubt.</li>
<li><b>Standard wiederherstellen</b>; <b>Als Standard verwenden</b> merkt sich die Einstellungen im Browser für neue Szenen.</li></ul>
'''))

P.append(('m16-bill.html', 1, 'Stückliste, Notizen und Drucken', f'''
{fig('bill.png','Stückliste der Beispielanlage')}
<h2>Stückliste</h2>
<p>Die <b>Stückliste</b> (Kopfzeile) zeigt eine gemeinsame Liste: Basisplatten, Unterbauten und andere Teile, Trassensegmente, Stützen und Stützensets, Z-Endkappen, Gleisbett und fertige Rondelas. Mengen werden auf ganze Packungen aufgerundet; die Spalten zeigen verwendete Stück, Stück je Packung, zu bestellende Packungen, übrige Stück und Preise. Zeilen mit einem Problem zeigen die Fehlernummern (⚠ 1, 2). Die Liste lässt sich als CSV exportieren und drucken; <b>Preisliste laden</b> lädt eigene Preise. Auf Deutsch werden die Preise in € angezeigt (nur die tschechische Sprache zeigt Kč).</p>
<h2>Notizen</h2>
{fig('left_notes.png','Bereich Notizen',260)}
<p><b>💬 Notiz</b>: Klicken Sie auf ein Objekt (Basisplatte, Unterbau, Trassenteil) oder eine freie Stelle und schreiben Sie den Text. Notizen sind gelbe nummerierte Blasen, die sich mit ihrem Objekt bewegen. Sie lassen sich in der Stückliste, in der CSV-Datei und im Druck anzeigen.</p>
<h2>Drucken</h2>
{fig('print.png','Dialog Drucken',450)}
<ul><li><b>Plan mit Raster</b>: Buchstaben und Zahlen bezeichnen Felder von 10 × 10 cm, A1 ist die linke untere Ecke.</li>
<li><b>Ausschnitt (Detail)</b>: Ziehen Sie ein Rechteck auf – es wird in größerem Maßstab mit denselben Rasterbezeichnungen gedruckt.</li>
<li><b>Stückliste</b>, Papier A4 / A3, Raster 10 / 5 / 1 cm, Raum und Plangrundlage, Preise, Notizen.</li>
<li><b>Projektprüfung</b>: eine Seite mit allen Fehlern und Warnungen, nummeriert wie in der Stückliste.</li></ul>
{note('Stellen Sie im Druckdialog des Browsers den Maßstab auf 100 % (nicht „An Seite anpassen“), sonst ist der Maßstab des Plans nicht genau.','warn')}
'''))

P.append(('m17-files.html', 1, 'Projektdateien, Rückgängig und Tastenkürzel', f'''
<h2>Projekt</h2>
<ul><li>{ic('save')} <b>Speichern</b> speichert das ganze Projekt (Basisplatten, Trassen, Ebenen, Gruppen, Notizen, Einstellungen) in einer Datei <code>.itrack</code>; {ic('load')} <b>Laden</b> öffnet sie.</li>
<li>{ic('expasm')} / {ic('impasm')} exportiert / importiert eine einzelne Trassen-Baugruppe.</li>
<li>Das Programm hält die laufende Arbeit im Browser fest und bietet beim nächsten Öffnen an, sie wiederherzustellen.</li>
<li>Ältere Projektdateien lassen sich in der neuen Version öffnen.</li></ul>
<h2>Tastenkürzel</h2>
<table class="t"><tr><th>Tasten</th><th>Aktion</th></tr>
<tr><td>Strg+Z / Strg+Y</td><td>Rückgängig / Wiederholen</td></tr>
<tr><td>Entf</td><td>Auswahl löschen</td></tr>
<tr><td>Strg+D</td><td>Gleiches Trassenteil hinzufügen (wird an das freie Ende angeschlossen)</td></tr>
<tr><td>Strg+Umschalt+D</td><td>Baugruppe duplizieren</td></tr>
<tr><td>R / Umschalt+R</td><td>Baugruppe um +15° / −15° drehen</td></tr>
<tr><td>F</td><td>Bogen umdrehen</td></tr>
<tr><td>Alt+Z</td><td>Aufsetzen auf…</td></tr>
<tr><td>Enter</td><td>An das vorgewählte freie Ende anschließen / Teil einfügen</td></tr>
<tr><td>Esc</td><td>Aktuellen Befehl abbrechen</td></tr>
<tr><td>Umschalt + Klick</td><td>Zur Auswahl hinzufügen</td></tr>
<tr><td>Alt + Ziehen</td><td>Nur die eigene Kette einer Baugruppe verschieben</td></tr></table>
'''))

# ---------------- Teil 3 ----------------
P.append(('t01-scales.html', 2, 'Maßstäbe und Stützensets', '''
<p>I-Track-Teile gibt es für vier Maßstäbe. Der Maßstab wird in der oberen Leiste gewählt; Teile verschiedener Maßstäbe verbinden sich nie.</p>
<table class="t"><tr><th>Maßstab</th><th>Spurweite G</th><th>Grundstützen S1 … S12</th><th>Aufsatz SR</th><th>Ausfahrtstützen</th><th>Max. Stützenabstand</th></tr>
<tr><td>H0, Märklin</td><td>16,5 mm</td><td>27,2 … 128,0 mm (Schritt ≈ 9,2)</td><td>110 mm</td><td>SE360 136,6 / 140, SE540 191,6 / 195 mm</td><td>[[SP:H0]] cm</td></tr>
<tr><td>TT</td><td>12,0 mm</td><td>15,9 … 81,0 mm (Schritt ≈ 5,9)</td><td>71 mm</td><td>SE360 88,5, SE540 124 mm</td><td>[[SP:TT]] cm</td></tr>
<tr><td>N</td><td>9,0 mm</td><td>12,4 … 60,5 mm (Schritt ≈ 4,4)</td><td>52,5 mm</td><td>SE360 65,8, SE540 92 mm</td><td>[[SP:N]] cm</td></tr></table>
<p>Mögliche Stützenhöhen sind also S<sub>n</sub> + k · SR. Eine Stützenhöhe, die mehr als 0,3 mm von einer solchen Stufe abweicht, ist ein Fehler (im Expertenmodus kann sie mit 1-mm-Unterlagen ausgeglichen werden).</p>
<p>Höhe einer Trasse über der Basisplatte: Oberseite der Trasse = Oberseite der Basisplatte + Stütze + Segment (5 mm).</p>
<h2>Gleissysteme</h2>
<p>Die Segmente tragen das Gleis eines Gleissystems desselben Maßstabs, z. B. H0 Roco Line, Märklin C-Gleis, TT Tillig, N Fleischmann. Die Schienenstöße müssen nicht genau auf den Segmentstößen liegen; die Gleislänge soll nur etwa der Segmentlänge entsprechen (1–2 mm spielen keine Rolle).</p>
'''))

P.append(('t02-gradients.html', 2, 'Steigungen', '''
<p>Steigung = Höhenunterschied ÷ waagerechte Länge, angegeben in % (1 % = 10 mm auf 1 m), in ‰ oder als 1 : n. Hauptquelle ist NEM 101 „Neigungen und Neigungswechsel“ (MOROP, 2025).</p>
<h2>Empfohlene Höchststeigungen – NEM 101, Tabelle 1</h2>
<table class="t"><tr><th>Strecke</th><th>Normalspur</th><th>Schmalspur</th></tr>
<tr><td>Nebenbahn</td><td>3,0 % (1 : 33)</td><td>4,0 % (1 : 25)</td></tr>
<tr><td>Hauptbahn</td><td>2,5 % (1 : 40)</td><td>3,3 % (1 : 30)</td></tr>
<tr><td>Bahnhofsgleise</td><td>0,4 % (1 : 250)</td><td>0,5 % (1 : 200)</td></tr></table>
<ul><li>Steigungsgrenzen gibt es, damit die geplanten Züge befördert werden können; die Entgleisungssicherheit ist nicht direkt betroffen. Testen Sie mit Ihren eigenen Fahrzeugen.</li>
<li>Bahnhofsgleise: Abgestellte Fahrzeuge dürfen nicht wegrollen – oder das Gleis sollte waagerecht sein.</li>
<li>Märklin: höchstens 3 % unabhängig vom Maßstab; bis 5 % nur für kurze Nebenbahnzüge mit etwa 3–5 zweiachsigen Wagen (Märklin Technik-Tipp 412).</li></ul>
<h2>Steigung im Bogen</h2>
<p>Ein Bogen in einer Steigung erhöht die Last. NEM 101, Märklin und NMRA RP-10 empfehlen, die Grenzen in engen Bögen nicht auszuschöpfen (ohne Zahlen). Faustregel (Community-Quelle, keine Norm): Zusatzwiderstand in H0 ≈ 32 ÷ R (R in Zoll) als zusätzliche Steigung in %.</p>
<h2>Rampenlänge für eine Höhe</h2>
<p>Länge = Höhe ÷ Steigung. Beispiel Märklin H0: 75 mm bei 3 % brauchen mindestens 2,5 m, mit sanftem Anfang und Ende etwa 2,9 m.</p>
<h2>Im Programm</h2>
<p>Neigungsfeld −5 … +5 %. Eine Steigung über 3 % ist eine blaue Warnung. Eine fertige Rondela hat ihre feste Steigung (z. B. 4,89 % bei R 358).</p>
'''))

P.append(('t03-vertical.html', 2, 'Neigungswechsel und Ausrundungen', '''
<p>Wo zwei Neigungen aufeinandertreffen, ändert sich die Neigung; die Differenz ist der Neigungswechsel Δi. Eine <b>Kuppe (konvex, ∧)</b> biegt sich über einen Buckel (z. B. Steigung → Ebene), eine <b>Wanne (konkav, ∨)</b> in eine Senke (Ebene → Steigung).</p>
<h2>NEM 101</h2>
<p>Ein Wechsel unter 1 % braucht keine Ausrundung. Ab 1 % muss er mit einem Radius von mindestens 300 · G ausgerundet werden (empfohlen 500 · G auf Nebenbahnen, 700 · G auf Hauptbahnen), damit die Räder nicht über ihr gefedertes Spiel hinaus angehoben werden.</p>
<table class="t"><tr><th>Δi</th><th>Minimum (300·G)</th><th>Nebenbahn (500·G)</th><th>Hauptbahn (700·G)</th></tr>
<tr><td>2 %</td><td>6 · G</td><td>10 · G</td><td>14 · G</td></tr>
<tr><td>2,5 %</td><td>7,5 · G</td><td>12,5 · G</td><td>17,5 · G</td></tr>
<tr><td>4 %</td><td>12 · G</td><td>20 · G</td><td>28 · G</td></tr></table>
<p>Δi: Ebene ↔ Steigung = die Steigung selbst; hinauf → hinab am Scheitel = Summe beider; gleiche Richtung = Differenz. Länge der Ausrundung L = r<sub>a</sub> · Δi, Tangente T ≈ L / 2.</p>
<h2>Länge der Ausrundung (mm) – Minimum / Nebenbahn / Hauptbahn</h2>
<table class="t"><tr><th>Δi</th><th>H0 / Märklin</th><th>TT</th><th>N</th></tr>
<tr><td>1 %*</td><td>49,5 / 82,5 / 115,5</td><td>36 / 60 / 84</td><td>27 / 45 / 63</td></tr>
<tr><td>2 %</td><td>99 / 165 / 231</td><td>72 / 120 / 168</td><td>54 / 90 / 126</td></tr>
<tr><td>2,5 %</td><td>123,8 / 206,3 / 288,8</td><td>90 / 150 / 210</td><td>67,5 / 112,5 / 157,5</td></tr>
<tr><td>3 %*</td><td>148,5 / 247,5 / 346,5</td><td>108 / 180 / 252</td><td>81 / 135 / 189</td></tr>
<tr><td>4 %</td><td>198 / 330 / 462</td><td>144 / 240 / 336</td><td>108 / 180 / 252</td></tr>
<tr><td>5 %*</td><td>247,5 / 412,5 / 577,5</td><td>180 / 300 / 420</td><td>135 / 225 / 315</td></tr></table>
<p class="small">* interpoliert oder extrapoliert, was NEM 101 erlaubt. Radius der Ausrundung: H0 4 950 / 8 250 / 11 550 mm, TT 3 600 / 6 000 / 8 400 mm, N 2 700 / 4 500 / 6 300 mm.</p>
<h2>Bau einer Ausrundung</h2>
<ol><li>Am besten: ein biegsames Trassenbrett, das sich in den Bogen legt und über beide Enden hinaus eben weiterläuft.</li>
<li>Bei Gleisstücken: mehrere Knicke, jeder ändert die Neigung um höchstens 1 %, dazwischen Geraden von mindestens 6 · G (besser 10 · G): H0 99 / 165 mm, TT 72 / 120 mm, N 54 / 90 mm.</li>
<li>Beispiel Märklin H0: Stück 1 mit 1 %, Stück 2 mit 2 %, ab Stück 3 mit 3 %.</li></ol>
<p>Weitere Quellen: NMRA RP-10 verlangt lange, sanfte Übergänge (abrupte Wechsel lassen Kupplungen klemmen, Schienenräumer aufsetzen und Räder abheben); Model Railroader: Der Übergang soll mindestens 1½ × das längste Fahrzeug lang sein; Schienen- und Trassenstöße nicht an Neigungswechsel legen.</p>
<h2>Im Programm</h2>
<p>I-Track-Segmente sind starr, ein Neigungswechsel ist daher ein Knick an einer Verbindung. Standard: konvexer Knick ≤ 1 % (Toleranz 1,1 %), konkaver Knick ≤ 2 % (Toleranz 2,1 %), konkav 1–2 % = Information. Experte: konvex 0,5–2 %, konkav 0,5–5 %. Größere Wechsel bauen Sie aus kurzen Teilen mit Schritten ≤ 1 % (wie NEM 101 Punkt 2) – <b>Freie Enden verbinden…</b> macht das automatisch.</p>
'''))

P.append(('t04-clearance.html', 2, 'Durchfahrtshöhe und Höhen', '''
<p>NEM 102 (verbindliche Norm, 2019) legt die lichte Höhe über Schienenoberkante fest:</p>
<table class="t"><tr><th>Maßstab</th><th>Spurweite</th><th>HL4 – ohne Oberleitung</th><th>HL5 – mit Oberleitung</th></tr>
<tr><td>H0 / Märklin</td><td>16,5</td><td>57 mm</td><td>65 mm</td></tr>
<tr><td>TT</td><td>12,0</td><td>41 mm</td><td>48 mm</td></tr>
<tr><td>N</td><td>9,0</td><td>31 mm</td><td>37 mm</td></tr></table>
<p>Eine oben kreuzende Trasse muss diesen Raum freihalten, dazu die Dicke ihrer eigenen Konstruktion. HL5 gilt für eine einfache Oberleitung; Brücken und Tunnel brauchen HL5 plus die Bauhöhe der Oberleitung. NEM 103 erweitert das Profil in Bögen, NEM 105 regelt Tunnelprofile.</p>
<h2>Märklin-H0-Praxis (Technik-Tipp 412)</h2>
<table class="t"><tr><th>Gemessen</th><th>Dampf / Diesel</th><th>Mit Oberleitung</th></tr>
<tr><td>Schienenoberkante → Brückenunterseite</td><td>etwa 60 mm</td><td>etwa 90 mm</td></tr>
<tr><td>Lichte Höhe einschließlich Gleis</td><td>mindestens etwa 75 mm</td><td>mindestens 105 mm</td></tr></table>
<p>Um ein anderes Gleis bei 3 % zu überqueren, brauchen Sie etwa 3–3,5 m Rampe. Kürzer geht es, wenn ein Gleis steigt und das andere fällt.</p>
<h2>Im Programm</h2>
<p>Jede Kreuzung ist eine blaue Warnung mit der berechneten Konstruktionshöhe: Differenz der Oberseiten − Segment (5 mm) − Rippe (10 mm). Der nötige Wert ist das Profil nach NEM 102 + Dämpfungsunterlage + Gleis (ohne / mit Bettung); der Expertenmodus berechnet ihn genau für Ihren Gleistyp und mit Oberleitung. Trassen auf gleicher Höhe, die sich überlappen, sind eine Kollision (Fehler).</p>
'''))

P.append(('t05-geometry.html', 2, 'Gleisgeometrie: S-Bögen, Gleisabstände, Radien', '''
<h2>S-Bogen (Gegenbogen)</h2>
<p>Zwei gegenläufige Bögen direkt hintereinander drücken die Kupplungen zweier Wagen seitlich gegeneinander. NMRA RP-10: Dazwischen eine Gerade mindestens so lang wie der längste Wagen. NEM 111 verlangt Übergangsbögen oder eine Zwischengerade, die länger ist als das längste Fahrzeug.</p>
<p><b>Im Programm</b> (blaue Warnung „S-Bogen“): Die Gerade zwischen zwei gegenläufigen Bögen soll mindestens eine Wagenlänge lang sein – H0 / Märklin 240 mm, TT 175 mm, N 131 mm (240 mm nach Spurweite umgerechnet). Bögen mit einem Radius von 600 mm (H0) oder mehr werden nicht geprüft. Die Prüfung folgt den Gleisen: eine Achse im eingleisigen Segment, zwei Gleise im zweigleisigen Segment. Die Zeichnung zeigt die Beschriftung „S … mm“ (Länge der Geraden).</p>
<h2>Gleisabstand – NEM 112 (2024)</h2>
<p>Gerades Gleis, freie Strecke: N 25, TT 34, H0 46 mm; in Bahnhöfen N 28, TT 38, H0 52 mm. In Bögen wächst der Abstand mit kleinerem Radius und längeren Fahrzeugen (Gruppen A / B / C nach NEM 301), z. B. H0: R 400 → 53 / 59 mm, R 500 → 50 / 55 / 59 mm, R 600 → 48 / 52 / 55 mm, R 800 → 46 / 48 / 50 mm, ab R 1200 46 mm; TT: R 350 → 36 / 40 / 43 mm, R 500 → 34 / 36 / 38 mm.</p>
<p>Zweigleisige I-Track-Segmente haben den Abstand der beiden Gleise eingebaut (H0 R 358 / 419,6 = 61,6 mm), Sie müssen ihn also nicht selbst prüfen.</p>
<h2>Radien der Segmente (H0)</h2>
<p>Bogensegmente R 358, 419,6, 481,2, 542,8, 604,4 mm (30° / 60°), R 826,4 und 888 mm (15°), kleine Korrekturen 5°. Die Schritte von 61,6 mm entsprechen dem zweigleisigen Abstand, so können Bögen verschiedener Radien nebeneinander liegen.</p>
'''))

P.append(('t06-struts.html', 2, 'Stützen, Toleranzen und Verbindungen', '''
<table class="t"><tr><th>Regel</th><th>Wert</th></tr>
<tr><td>Stützenhöhe gegenüber einer Stützenstufe</td><td>Toleranz 0,3 mm; mehr = Fehler (Experte: 1-mm-Unterlagen)</td></tr>
<tr><td>Max. Stützenabstand</td><td>die Hälfte des längsten Gerade-Segments: H0 / Märklin [[SP:H0]] cm, TT [[SP:TT]] cm, N [[SP:N]] cm (Experte: eigener Wert)</td></tr>
<tr><td>Stützen in einer Steigung</td><td>die Stützenstufen müssen näher als der max. Abstand liegen; sonst „Steigung auf mindestens … erhöhen“ (H0: etwa 2 % bei [[SP:H0]] cm)</td></tr>
<tr><td>Stütze auf dem Stoß zweier Basisplatten</td><td>nur gestützt, wenn beide Basisplatten genau dieselbe Oberseitenhöhe haben</td></tr>
<tr><td>Stütze ohne Basisplatte</td><td>Fehler, außer die ganze Baugruppe steht auf dem Boden</td></tr>
<tr><td>Zwei Stützen näher als die Fußgröße</td><td>werden zu einer zusammengelegt</td></tr>
<tr><td>Verbindungsmodus</td><td>Typstütze in der Verbindung (strikt) oder verklebte Verbindung (Stützen auch außerhalb)</td></tr>
<tr><td>Höhen- / Positionssperre</td><td>Änderungen über 0,05 mm werden zurückgenommen</td></tr>
<tr><td>Enden der Teile</td><td>Typ U oder A; nur passende Typen verbinden sich; nur Teile eines Maßstabs</td></tr>
<tr><td>Schienenstöße</td><td>müssen nicht auf Segmentstößen liegen; Gleislänge ≈ Segmentlänge (± 1–2 mm)</td></tr></table>
'''))

P.append(('t07-checks.html', 2, 'Regeln im Programm (Übersicht)', '''
<table class="t"><tr><th>Prüfung</th><th>Stufe</th><th>Regel</th></tr>
<tr><td>Stützenhöhe</td><td class="e">Fehler</td><td>keine Standardstütze (S + SR, ± 0,3 mm)</td></tr>
<tr><td>Stütze ohne Basisplatte</td><td class="e">Fehler</td><td>Fuß nicht auf einer Basisplatte (Boden nur bei Baugruppen auf dem Boden)</td></tr>
<tr><td>Kollision</td><td class="e">Fehler</td><td>Trasse × Trasse auf gleicher Höhe, Trasse oder Stütze × Basisplatte, Basisplatte × Basisplatte</td></tr>
<tr><td>Konvexer Knick</td><td class="e">Fehler</td><td>&gt; 1 % (Toleranz 1,1 %); Experte: eigene Grenze</td></tr>
<tr><td>Konkaver Knick</td><td class="e">Fehler</td><td>&gt; 2 % (Toleranz 2,1 %); Experte: eigene Grenze</td></tr>
<tr><td>Konkaver Knick 1–2 %</td><td class="i">Information</td><td>NEM 101: Gleis nach Herstellerempfehlung verlegen, Stoß stützen</td></tr>
<tr><td>Kreuzung</td><td class="w">Warnung</td><td>Durchfahrtshöhe prüfen (NEM 102 + Unterlage + Gleis)</td></tr>
<tr><td>Steigung</td><td class="w">Warnung</td><td>über 3 %</td></tr>
<tr><td>S-Bogen</td><td class="w">Warnung</td><td>Gerade zwischen gegenläufigen Bögen kürzer als ein Wagen (H0 240 mm)</td></tr>
<tr><td>Gleisbett-Kollision</td><td class="w">Warnung</td><td>Gleisbett-Teil über einem anderen Teil (nicht bei „Ohne Kollision“)</td></tr>
<tr><td>Fertige Rondela</td><td class="i">Information</td><td>Bausatz: Teile, Stützen und Steigung sind vorgegeben</td></tr>
<tr><td>Projektprüfung</td><td>Druckseite</td><td>alle Fehler und Warnungen, Teile außerhalb der Arbeitsfläche, fehlende Preise, nicht gestützte Basisplatten</td></tr></table>
'''))

P.append(('t08-sources.html', 2, 'Quellen', '''
<ul><li>NEM 101 – Neigungen und Neigungswechsel, Ausgabe 2025 (MOROP)</li>
<li>NEM 102 – Umgrenzung des lichten Raumes bei gerader Gleisführung, Ausgabe 2019 (MOROP)</li>
<li>NEM 103, NEM 105 – Profile in Bögen, Tunnelprofile (MOROP)</li>
<li>NEM 111 – Kleinste Bogenradien, Ausgabe 2016 (MOROP)</li>
<li>NEM 112 – Gleisabstände, Ausgabe 2024 (MOROP)</li>
<li>NEM 301 – Fahrzeuggruppen (MOROP)</li>
<li>Märklin Technik-Tipp 412 – Gestaltung von Auffahrten und Brücken</li>
<li>NMRA RP-10 – Trackage General, Juli 2012</li>
<li>Model Railroader – Ask MR: Übergang von einer Steigung in die Ebene</li>
<li>NPTEL – Länge einer Ausrundung</li>
<li>Faustregel Bogenwiderstand 32/R (Community-Quelle, keine Norm)</li></ul>
<p class="small">Als berechnet gekennzeichnete Werte sind einfache Rechnungen nach den genannten Formeln mit der Spurweite des jeweiligen Maßstabs.</p>
'''))
