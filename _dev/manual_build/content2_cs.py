# Návod v2 – čeština. Stránka: (soubor, část, název, html[, skupina])
import content_cs as _v1
IMGL = 'cs'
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

GA, GB, GC, GD, GE = 'A · Základy', 'B · Základní konstrukce', 'C · Dráhy', 'D · Podloží', 'E · Nastavení a dokončení'

L = {}
L['ui'] = dict(title='I-Track Konfigurátor – návod', home='Obsah', prev='Předchozí', next='Další',
               part=['Část 1 – Předmluva', 'Část 2 – Návod', 'Část 3 – Technické informace'],
               printall='Vytisknout celý návod', menu='Nabídka', lang='Jazyk',
               intro='Tento návod popisuje aktuální verzi I-Track Konfigurátoru. Část 1 je krátká předmluva, část 2 vysvětluje program funkci po funkci na malých příkladech, část 3 obsahuje technická pravidla, podle kterých program pracuje.',
               demo='Stáhnout ukázkovou sestavu (.itrack)')

FOREWORD = [p for p in _v1.P if p[0].startswith('p1')][0][3]
EXAMPLE = '../example/I-Track_example_cs.itrack'

P = []
P.append(('p1-foreword.html', 0, 'Předmluva', FOREWORD))

# ---------------- A · Základy ----------------
P.append(('a1-window.html', 1, 'Okno programu', f'''
<p>Okno programu má uprostřed výkres a po stranách dva panely. Výkres ukazuje sestavu shora; levý panel obsahuje základní konstrukci (základní desky, rámy, Rondelu), pravý vyvýšené dráhy.</p>
{fig('window.png','Okno programu s malým příkladem: dvě základní desky na rámech, spodní dráha a horní dráha, která ji kříží')}
<table class="t num"><tr><th>#</th><th>Oblast</th><th>Obsah</th></tr>
<tr><td>1</td><td>Záhlaví</td><td><b>Výkaz dílů</b>, <b>Tisknout</b>, <b>Návod</b>, tmavý / světlý vzhled, jazyk. ⏱ Výkon ukazuje, jak dlouho trvá kreslení.</td></tr>
<tr><td>2</td><td>Levý panel – Základní konstrukce</td><td>Vrstvy, Základní desky, Rondela, Rámy, Souhrn, Poznámky, Kontroly.</td></tr>
<tr><td>3</td><td>Horní lišta, 1. řádek</td><td>Projekt a zobrazení – viz <a href="a3-toolbar1.html">Horní lišta, 1. řádek</a>.</td></tr>
<tr><td>4</td><td>Horní lišta, 2. řádek</td><td>Nástroje pro výběr – viz <a href="a4-toolbar2.html">Horní lišta, 2. řádek</a>.</td></tr>
<tr><td>5</td><td>Výkres (půdorys)</td><td>Sestava při pohledu shora. Vyšší objekty zakrývají nižší. Přerušovaný obdélník je pracovní plocha (vaše místnost).</td></tr>
<tr><td>6</td><td>Pravý panel – Vyvýšené dráhy</td><td>Dráhy, Podloží, Režim Expert.</td></tr>
<tr><td>7</td><td>Kontroly</td><td>Počet chyb (červeně) a varování (modře).</td></tr>
<tr><td>8</td><td>Legenda</td><td>Barvy dílů dráhy ve výkrese.</td></tr></table>
<h2>Co můžete postavit</h2>
<p>Malé příklady v tomto návodu ukazují vždy jednu funkci. Celá sestava může vypadat takto – je popsaná na konci části 2, v kapitole <a href="e6-example.html">Ukázková sestava</a>.</p>
{fig('big_scene.png','Příklad celé sestavy')}
''', GA))

P.append(('a2-panels.html', 1, 'Boční panely', f'''
<p>Boční panely mohou zůstat otevřené, nebo se schovat u okraje okna, aby měl výkres víc místa.</p>
<h2>Sekce</h2>
<p>Každý panel je rozdělený na sekce (Vrstvy, Základní desky, Dráhy, …). Klepnutím na název sekce ji otevřete nebo zavřete. Číslo vedle názvu (např. u Kontrol) ukazuje, kolik hlášení čeká.</p>
<h2>Připnout a uvolnit panel</h2>
{step(1,'pin_left.png','Špendlík vpravo nahoře v levém panelu',f'Špendlík {ic("pin")} nahoře v každém panelu drží panel <b>připnutý</b>. To je běžný stav po prvním spuštění.',260)}
{step(2,'a_unpinned.png','Oba panely uvolněné – výkres využívá celou šířku','Klepnutím na špendlík panel <b>uvolníte</b>. Schová se u okraje okna a výkres se rozšíří.',520)}
{step(3,'a_reveal.png','Myš u levého okraje – levý panel vyjede přes výkres','Najeďte myší úplně k okraji okna: schovaný panel vyjede přes výkres. Když myš panel opustí, zase se schová. Dalším klepnutím na špendlík panel znovu připnete.',520)}
{note('Program si pro každý panel pamatuje, jestli je připnutý.')}
''', GA))

P.append(('a3-toolbar1.html', 1, 'Horní lišta, 1. řádek', f'''
{fig('bar1.png','Horní lišta, 1. řádek')}
<table class="t icons">
<tr><td>{ic('undo')}{ic('redo')}</td><td><b>Zpět / Dopředu</b> (Ctrl+Z / Ctrl+Y) – pro základní desky i dráhy společně.</td></tr>
<tr><td>{ic('new')}</td><td><b>Nový projekt.</b> Vedle: název projektu a <b>Měřítko</b>. Měřítko je společné pro základní desky i dráhy; <i>Vše</i> ukáže díly všech měřítek.</td></tr>
<tr><td>{ic('load')}{ic('save')}</td><td><b>Načíst / Uložit</b> projekt (soubor .itrack) – viz <a href="e5-files.html">Soubory projektu</a>.</td></tr>
<tr><td>{ic('impasm')}{ic('expasm')}</td><td><b>Import / Export sestavy</b> – jedna sestava dráhy jako soubor, např. pro použití v jiném projektu.</td></tr>
<tr><td>{ic('fit')}</td><td><b>Celá sestava</b> – přiblížit tak, aby bylo vidět vše.</td></tr>
<tr><td>{ic('area')}</td><td><b>Pracovní plocha</b> – přiblížit na pracovní plochu (místnost).</td></tr>
<tr><td>{ic('mz')}</td><td><b>Měření Z</b> – horní plochy a světlá výška mezi dvěma díly.</td></tr>
<tr><td>{ic('zq')}</td><td><b>Z?</b> – výšky všech objektů v jednom bodě.</td></tr>
<tr><td>{ic('mxy')}</td><td><b>Měření 2D</b> – přibližná vzdálenost v půdorysu.</td></tr>
<tr><td>{ic('selwin')}</td><td><b>Vybraný díl</b> – otevře nebo zavře plovoucí panel s údaji a nástroji vybraného dílu dráhy.</td></tr>
<tr><td>{ic('3d')}</td><td><b>3D</b> – přepíná mezi půdorysem a 3D pohledem.</td></tr>
</table>
<p>Tři měřicí nástroje a 3D pohled jsou ukázané krok za krokem na stránce <a href="a6-3d.html">3D pohled a měření</a>. Vpravo v řádku vidíte, kolik objektů je vybráno, a aktuální přiblížení.</p>
''', GA))

P.append(('a4-toolbar2.html', 1, 'Horní lišta, 2. řádek', f'''
{fig('bar2.png','Horní lišta, 2. řádek')}
<table class="t icons">
<tr><td>{ic('snap')}</td><td><b>Přichytávat k rohům a hranám</b> – základní desky, rámy a konce drah se při tažení přichytí k sobě.</td></tr>
<tr><td>{ic('grid')}</td><td><b>Krok rastru</b> – objekty se posouvají po krocích; krok v cm je v políčku vedle.</td></tr>
<tr><td>{ic('group')}{ic('ungroup')}</td><td><b>Seskupit / Rozdělit skupinu</b> vybraných objektů – viz <a href="a5-select.html">Výběr a posun</a>.</td></tr>
<tr><td>{ic('manip')}</td><td><b>Manipulovat s celým výběrem</b> – posunout a otočit všechny vybrané objekty společně.</td></tr>
<tr><td>{ic('selall')}{ic('selnone')}</td><td><b>Vybrat vše / Zrušit výběr.</b></td></tr>
<tr><td>{ic('color')}</td><td><b>Barva</b> vybraných základních desek a dílů. Dráhy mají barvu své vrstvy.</td></tr>
<tr><td>{ic('placeon')}</td><td><b>Vrstva</b> a <b>výška Z</b> výběru a <b>Položit na…</b> (Alt+Z).</td></tr>
</table>
<h2>Výška Z</h2>
<p>Každý objekt má výšku Z – výšku své <b>spodní</b> plochy nad podlahou v cm. Horní plocha je Z plus tloušťka. Rám vysoký 66 cm stojí na Z = 0 a jeho horní plocha je ve 66 cm; základní deska na něm má Z = 66 cm a horní plochu ve 72 cm. Hodnotu do políčka Z můžete kdykoli napsat.</p>
{note('U vybraného dílu dráhy ukazuje políčko Z horní plochu dráhy a je jen pro čtení. Výšky drah nastavujete nástroji sklonu – viz <a href="c4-slopes.html">Stoupání</a>.')}
<h2>Položit na…</h2>
<p>Posune vybraný objekt nahoru nebo dolů tak, aby ležel přesně na horní ploše jiného objektu. Příklad: základní deska leží na podlaze (Z = 0) nad rámem.</p>
{step(1,'a_po1.png','Základní deska ležící na podlaze je vybraná (Z = 0 / 6 cm)','Vyberte objekt, který se má posunout – tady základní desku. Její popisek ukazuje <i>Z = 0 / 6 cm</i> (spodní / horní plocha).',460)}
{step(2,'a_po2.png','Po Položit na… ukazuje popisek u kurzoru cíl','Klepněte na <b>Položit na…</b> (nebo stiskněte Alt+Z) a najeďte myší na cíl – rám. Popisek u kurzoru ukazuje, který objekt a jaká výška horní plochy se použije.',460)}
{step(3,'a_po3.png','Základní deska teď leží na rámu (Z = 66 / 72 cm)','Klepněte na cíl. Základní deska se zvedne na horní plochu rámu: <i>Z = 66 / 72 cm</i>. Esc příkaz zruší.',460)}
''', GA))

P.append(('a5-select.html', 1, 'Výběr a posun', f'''
<h2>Výběr</h2>
{step(1,'a_sel1.png','Klepnutí vybere jeden díl spodní dráhy (červeně); nad ním se objeví paleta','<b>Klepnutím</b> objekt vyberete. Vybraný díl dráhy je orámovaný červeně a vedle něj se objeví malá paleta s nástroji (viz <a href="c2-assembly.html">Sestava a paleta</a>).',480)}
{step(2,'a_sel2.png','Shift+klepnutí přidá do výběru horní dráhu','<b>Shift+klepnutí</b> přidá do výběru další objekt (nebo ho z něj odebere).',480)}
{step(3,'a_marq1.png','Tažení obdélníku na volném místě','<b>Výběr obdélníkem:</b> stiskněte tlačítko myši na volném místě a táhněte obdélník.',480)}
{step(4,'a_marq2.png','Vše uvnitř obdélníku je vybráno','Po uvolnění tlačítka jsou vybrané všechny objekty uvnitř obdélníku.',480)}
<h2>Objekty ležící na sobě</h2>
{step(5,'a_cyc1.png','První klepnutí: základní deska','Kde leží objekty na sobě (základní deska na rámu), vybere první klepnutí ten horní …',480)}
{step(6,'a_cyc2.png','Druhé klepnutí na stejné místo: rám pod ní','… a každé další klepnutí na stejné místo vybere další objekt pod ním.',480)}
<h2>Posun a otočení</h2>
{step(7,'a_drag.png','Tažení horní dráhy – obrys ukazuje novou polohu','Vybraný objekt posunete <b>tažením</b>. Sestava dráhy se vždy posouvá celá; s klávesou <b>Alt</b> jen řetězec dílu, který držíte.',480)}
{step(8,'a_rot.png','R otočí vybranou sestavu o 15°','<b>R</b> otočí vybranou sestavu o +15°, <b>Shift+R</b> o −15°. Přesnou polohu a úhel zadáte v paletě (<b>Přesné hodnoty</b>).',480)}
<p>Esc nebo {ic('selnone')} výběr zruší; {ic('selall')} vybere vše.</p>
<h2>Skupiny</h2>
<p>Vyberte několik objektů – např. základní desku a dráhy na ní – a klepněte na {ic('group')} <b>Seskupit</b>. Sestava dráhy se do skupiny přidá vždy celá.</p>
<ul><li>První klepnutí na člena vybere celou skupinu; druhé klepnutí na stejný objekt vybere jen tento objekt.</li>
<li>Posun, otočení nebo změna výšky základní desky ve skupině posune i její dráhy.</li>
<li>{ic('ungroup')} <b>Rozdělit skupinu</b> skupinu zruší; objekty zůstanou, kde jsou.</li></ul>
''', GA))

P.append(('a6-3d.html', 1, '3D pohled a měření', f'''
<h2>3D pohled</h2>
{step(1,'a_3d_iso.png','3D pohled na malý příklad (Šikmý pohled)',f'{ic("3d")} přepne do 3D pohledu. Otáčení levým tlačítkem myši, posun pravým (nebo Shift + levým), přiblížení kolečkem. Dráhy i základní desky lze vybírat i ve 3D.',520)}
{fig('a_3d_bar.png','Tlačítka 3D pohledu: Šikmý pohled, Shora, Z boku, Zobrazit vše',240)}
{figs(('a_3d_top.png','Shora',470),('a_3d_side.png','Z boku – tady vidíte sloupky a horní dráhu nad spodní',470))}
<h2>Měření Z</h2>
{step(1,'a_mz1.png','Měření Z: první díl (#2 spodní dráhy) je označený',f'Zapněte {ic("mz")} <b>Měření Z</b> a klepněte na první díl (dráhu nebo základní desku).',480)}
{step(2,'a_mz2.png','Druhé klepnutí – výsledek: horní plochy 75,2 cm a 97,2 cm, světlá výška 21,5 cm','Klepněte na druhý díl. Okénko vpravo nahoře ukazuje obě horní plochy a světlou výšku mezi nimi. Díly ležící na sobě mají světlou výšku 0,0 cm. Další klepnutí začne nové měření.',480)}
<h2>Z?</h2>
{step(1,'a_zq.png','Z? v křížení: výšky všech objektů v tomto bodě',f'Zapněte {ic("zq")} <b>Z?</b> a klepněte na bod na hraně. Seznam ukáže výšky horních ploch všech objektů v tomto bodě – tady obou drah, základní desky a rámu.',480)}
<h2>Měření 2D</h2>
{step(1,'a_mxy.png','Měření 2D: vzdálenost mezi dvěma body',f'Zapněte {ic("mxy")} a klepněte na dva body. Přibližná vzdálenost v půdorysu se ukáže vpravo dole.',480)}
''', GA))

# ---------------- B · Základní konstrukce ----------------
P.append(('b1-layers.html', 1, 'Vrstvy', f'''
<p>Každý objekt leží v nějaké <b>vrstvě</b>. Vrstvami můžete části sestavy skrýt, zamknout nebo zprůhlednit, např. rámy, když pracujete na drahách.</p>
{step(1,'b_layers.png','Sekce Vrstvy v levém panelu','Sloupce jsou: <b>aktivní vrstva</b> (do ní se pokládají nové objekty), <b>viditelná</b>, <b>zamčená</b>, <b>popisky</b> a <b>průhlednost</b> v % (0 = plná). Barevný čtvereček před názvem je barva vrstvy.',260)}
{step(2,'b_layers_pen.png','Po klepnutí na ✎ jde název upravit','<b>Přejmenování:</b> klepněte na ✎ na konci řádku, napište nový název a stiskněte Enter. Funguje to u všech vrstev, i u <i>plán</i> a <i>místnost</i>.',260)}
{step(3,'b_layers_named.png','Vrstva je přejmenovaná','Nový název se ukáže hned. Klepnutím na barevný čtvereček změníte barvu vrstvy; rovné a obloukové segmenty se kreslí barvou své vrstvy.',260)}
<h2>Průhlednost a viditelnost</h2>
{figs(('b_layers_alpha.png','Vrstva úroveň 1 (základní desky) s průhledností 60 %',470),('b_layers_hide.png','Vrstvy úroveň 1 a rámy skryté – zůstaly jen dráhy a sloupky',470))}
<ul><li><b>Zamčenou</b> vrstvu nejde vybrat ani posunout; klepnutí projde na objekt pod ní.</li>
<li><b>+ Přidat vrstvu</b> přidá vrstvu, která může obsahovat základní desky, rámy, ostatní díly i dráhy.</li>
<li>Úchytem ⋮ změníte pořadí. 🗑 vrstvu smaže; <i>plán</i> a <i>místnost</i> smazat nejde.</li>
<li>Vrstvy <b>dráhy</b> a <b>dráhy – patro 2</b> obsahují sestavy drah (patro 2 používá <i>Přidat patro nad sestavu</i>).</li>
<li>Vrstvu vybraného objektu změníte v horní liště, 2. řádek.</li></ul>
''', GB))

P.append(('b2-frames.html', 1, 'Rámy', f'''
<p>Rámy jsou nohy sestavy. Stojí na podlaze a leží na nich základní desky.</p>
{step(1,'b_frames_sec.png','Sekce Rámy: vyberte rám a klepněte na ＋','Otevřete <b>Rámy</b> v levém panelu, vyberte rám v seznamu (tady hct9851t, 120 × 100 cm, výška 66 cm) a klepněte na <b>＋</b>.',260)}
{step(2,'b_frame1.png','Obrys sleduje kurzor; popisek ukazuje, kde bude stát','Obrys rámu sleduje kurzor. Popisek říká, kam se položí – tady <i>na podlahu, Z 0 cm</i>. Klepnutím ho položíte; Esc zruší.',480)}
{step(3,'b_frame2.png','Druhý rám se přichytí k hraně prvního','Druhý rám přidáte stejně. U jiného rámu se obrys <b>přichytí</b> k jeho rohům a hranám (když je zapnuté <i>Přichytávat k rohům a hranám</i>), takže rámy stojí přesně vedle sebe.',480)}
{step(4,'b_frame3.png','Dva rámy vedle sebe','Oba rámy stojí na podlaze. Položený rám posunete tažením a otočíte tlačítkem ⟳ v jeho paletě.',480)}
''', GB))

P.append(('b3-baseboards.html', 1, 'Základní desky na rámech', f'''
{step(1,'b_boards_sec.png','Sekce Základní desky: seznam s filtry','Otevřete <b>Základní desky</b>. Filtry <b>Typ základní desky</b> a <b>Délka</b> zkrátí seznam. Vyberte základní desku (tady hct9820k, 120 × 100 × 6 cm) a klepněte na <b>＋</b>.',260)}
{step(2,'b_board1.png','Nad rámem popisek ukazuje: na hct9851t, Z 66,0 cm','Najeďte obrysem nad rám. Popisek ukazuje, že základní deska bude ležet <b>na rámu</b> v Z = 66 cm.',480)}
{step(3,'b_surface_frame.png','Dialog Vyberte plochu','Když je pod kurzorem víc ploch, program se zeptá, kterou použít. Vyberte ji a klepněte na <b>Položit</b>.',330)}
{step(4,'b_board2.png','Základní deska leží na rámu: Z = 66 / 72 cm','Základní deska leží na rámu: její popisek ukazuje <i>Z = 66 / 72 cm</i> (spodní / horní plocha, tloušťka 6 cm).',480)}
<h2>Dobré vědět</h2>
<ul><li>Základní desky se přichytávají k rohům a hranám jiných základních desek a rámů.</li>
<li>Výšku lze kdykoli změnit v políčku Z nebo příkazem <b>Položit na…</b> (viz <a href="a4-toolbar2.html">Horní lišta, 2. řádek</a>).</li>
<li>Základní deska ležící na podlaze (Z = 0) se počítá jako podepřená.</li>
<li>Každá základní deska potřebuje podporu: rám, SA sloupky (další stránka), podlahu nebo připojenou sousední desku. Nepodepřená základní deska se hlásí v Kontrolách.</li></ul>
''', GB))

P.append(('b4-sa-struts.html', 1, 'Základní deska na SA sloupcích', f'''
<p>Základní deska může stát i na <b>SA sloupcích</b> (vysokých 8–20 cm), např. jako druhá úroveň nad jinou základní deskou. Příklad: malá základní deska 80 × 60 cm nad základní deskou na rámu.</p>
{step(1,'b_surface.png','Položení malé základní desky: volba plochy','Přidejte malou základní desku jako obvykle (Základní desky → ＋, klepnutí). Nad spodní základní deskou se program zeptá na plochu – vyberte její horní plochu (Z = 72 cm).',330)}
{step(2,'b_sa0.png','Malá základní deska zvednutá na Z = 86 cm','Vyberte malou základní desku a napište její výšku do políčka Z – tady 86 cm. Mezi deskami je teď mezera 14 cm a malá deska zatím nemá podporu.',480)}
<h2>Automatické podepření</h2>
{step(3,'b_sa_dlg.png','Dialog Podepřít základní desku','Klepněte na <b>Podepřít základní desku</b> (levý panel, Základní desky) a potom na malou základní desku. Dialog ukazuje typ sloupku, orientaci, výšku sloupku a světlou mezeru mezi deskami. Červený řádek znamená, že sloupek do mezery nepasuje.',420)}
{step(4,'b_sa_dlg2.png','Po Vybrat podle odstupu základních desek: SA 14 cm, mezera 14 cm, Δ = 0','<b>Vybrat podle odstupu základních desek</b> vybere sloupek, který do mezery pasuje – tady SA 14 cm (Δ = 0 cm).',420)}
{step(5,'b_sa_auto.png','Automaticky: čtyři SA sloupky pod základní deskou','<b>Automaticky</b> rozmístí sloupky za vás (stávající nahradí). Popisek základní desky ukazuje jejich počet: <i>4× SA 14 cm</i>.',480)}
{fig('b_sa_3d.png','3D pohled: malá základní deska na čtyřech SA sloupcích',560)}
<h2>Ruční rozmístění sloupků</h2>
{step(6,'b_sa_man.png','Ručně: spodní strana základní desky s polohami sloupků','V dialogu zvolte <b>Ručně</b> (nebo vyberte základní desku a v její paletě klepněte na ikonu <i>Upravit podpěry</i>). Pohled se přiblíží na desku a ukáže její spodní stranu, takže vidíte, kde je plný materiál.',520)}
{step(7,'b_sa_panel.png','Panel Podpěry základní desky','Panel <b>Podpěry základní desky</b> ukazuje typ sloupku, počet a případné problémy. Sloupek posunete <b>tažením</b> (rastr 1 cm, přichytí se k hranám); <b>klepnutím na volné místo</b> desky přidáte nový; Shift+klepnutí vybere další sloupky; <b>R</b> otočí vybrané sloupky o 90°, <b>Delete</b> je odstraní. <b>Automaticky</b> je rozmístí znovu, <b>Hotovo</b> (Enter) uloží, <b>Zrušit</b> (Esc) změny zahodí.',360)}
{note('Sloupek může stát jen na plném materiálu spodní základní desky a musí na něm stát celý. Sloupky leží ve vrstvě své základní desky.')}
''', GB))

P.append(('b5-join.html', 1, 'Připojení malé základní desky', f'''
<p>Malou základní desku bez vlastní podpory můžete přišroubovat k sousední základní desce, která podepřená je (rámem nebo SA sloupky). Obě musí mít stejnou výšku horní plochy a dotýkat se.</p>
{step(1,'b_join0.png','Malá základní deska 40 × 40 cm vedle základní desky na rámu','Tady leží malá základní deska 40 × 40 cm vedle základní desky na rámu, ve stejné výšce, ale mimo rám – nemá podporu.',460)}
{step(2,'b_join1.png','Připojit základní desku: první klepnutí na malou desku','Klepněte na <b>Připojit základní desku</b> (levý panel, Základní desky) a potom na <b>malou</b> základní desku …',460)}
{step(3,'b_join2.png','Druhé klepnutí na podepřenou sousední desku – malá deska ukazuje symbol řetězu','… a potom na <b>podepřenou sousední desku</b>. Malá deska teď ukazuje symbol řetězu 🔗 s názvem nosné desky. Pohybuje se s ní a počítá se jako podepřená. Dalším klepnutím na tlačítko režim ukončíte.',460)}
''', GB))

P.append(('b6-hidden.html', 1, 'Základní deska se skrytým nádražím', f'''
{figs(('b_hidden.png','Základní deska se skrytým nádražím hct9840n (120 × 60 × 26 cm)',470),('b_hidden_3d.png','Totéž ve 3D',470))}
<p>Základní deska se skrytým nádražím je skříň s vnitřním dnem. Přidává se jako každá jiná základní deska (v seznamu zvolte Typ základní desky <i>Vše</i>).</p>
<ul><li>Segmenty dráhy nesmí zasahovat dovnitř skrytého nádraží – to se hlásí jako kolize.</li>
<li>Na jeho vnitřním dně smí ležet jen kusy <b>podloží</b> (viz <a href="d2-bed-boards.html">Podloží na základních deskách</a>).</li>
<li>Dráha může u jeho hrany končit napojovacím segmentem (viz <a href="c5-edge.html">Napojení na hranu základní desky</a>).</li></ul>
''', GB))

# ---------------- C · Dráhy ----------------
P.append(('c1-placing.html', 1, 'Pokládání dílů dráhy', f'''
<p>Dráhy stavíte ze segmentů I-Track v pravém panelu, sekce <b>Dráhy</b>. Pravidlo je vždy stejné: nejdřív zvolíte <b>co</b>, potom klepnete <b>kam</b>. Příklad používá dvě základní desky na rámech (horní plocha ve 72 cm).</p>
{fig('c_tracks_sec.png','Sekce Dráhy: provedení, druh dílu a díl',300)}
<h2>První díl</h2>
{step(1,'c_add1.png','Dvě základní desky na rámech, zatím nic položeno','Zvolte <b>Provedení</b> (jednokolejné / dvoukolejné), <b>Druh dílu</b> (rovný, oblouk, nájezd, výjezd, napojovací …) a díl, např. <i>hct9657 rovný segment 92 cm</i>. Potom klepněte na <b>＋</b> vedle seznamu dílů.',460)}
{step(2,'c_add_surface.png','Vyberte plochu: pod kurzorem je víc ploch','Klepněte na základní desku, kde má díl ležet. Když je pod kurzorem víc ploch (tady základní deska a rám), program se zeptá, kterou použít – zvolte horní plochu základní desky.',330)}
{step(3,'c_add2.png','První rovný díl – červené popisky sloupků S1 −9,2','Díl dopadne na základní desku, ale dráha na ní nemůže ležet přímo: musí stát na sloupcích. Červené popisky <i>S1 −9,2</i> říkají, že dráha je o 9,2 mm níž, než dovolí nejmenší sloupek S1.',460)}
{step(4,'c_upbtn1.png','Plovoucí panel: Spodní plocha pevného bodu Z s ▼ ▲','Otevřete plovoucí panel '+ic('selwin')+' (viz <a href="c9-selected.html">Plovoucí panel Vybraný díl</a>) a klepněte na <b>▲</b> (O hladinu výš) vedle <i>Spodní plocha pevného bodu Z</i>. Dráha poskočí na další hladinu sloupků.',300)}
{step(5,'c_add2b.png','Dráha na sloupcích S1','Teď dráha stojí na sloupcích S1 – popisky jsou černé. Každé další ▲ přidá jeden nástavec SR (110 mm v H0), ▼ jde o hladinu níž.',460)}
<h2>Připojení dalších dílů – zelené body</h2>
{step(6,'c_add3.png','Volný konec jako zelený bod','Klepněte znovu na <b>＋</b>. Každý volný konec dráhy se teď ukazuje jako <b>zelený bod</b>. Najeďte kurzorem na konec, kam má přijít další díl – bod se zvýrazní.',460)}
{step(7,'c_add4.png','Druhý rovný díl je připojený','Klepněte na zelený bod: nový díl se připojí, převezme směr i výšku a pokračuje ve stejné sestavě. <b>Enter</b> připojí díl na předvolený konec bez klepnutí, <b>Esc</b> zruší.',460)}
{step(8,'c_add5.png','Oblouk připojený Enterem','Změňte díl (tady oblouk hct9672), klepněte na ＋ a stiskněte <b>Enter</b> – oblouk se připojí na konec posledního dílu.',460)}
{step(9,'c_add6.png','Oblouk převrácený paletou (F)','Oblouk zatáčí vždy na jednu stranu. Na druhou stranu ho otočíte tak, že ho vyberete a v jeho paletě klepnete na <b>Převrátit oblouk</b> '+ic('p_flip')+' (klávesa F).',460)}
<h2>Volně položené díly</h2>
{step(10,'c_add8.png','Rovný díl s odbočkou a dvoukolejný rovný díl položené volně','Klepnutí na volné místo základní desky (ne na zelený bod) začne novou sestavu. Tady byl položen rovný díl s odbočkou (Sestava 2) a dvoukolejný rovný díl a oba zvednuty tlačítkem ▲.',460)}
{fig('c_add_3d.png','Výsledek ve 3D',560)}
{note('Díly různých měřítek se nespojí. Měřítko katalogu se volí v horní liště (Měřítko).')}
''', GC))

P.append(('c2-assembly.html', 1, 'Sestava a paleta', f'''
<h2>Sestava a pevný bod</h2>
<p>Díly spojené mezi sebou tvoří <b>sestavu</b>. Má název (např. <i>Sestava 1</i>, přejmenujete ho v plovoucím panelu) a pohybuje se celá: tažení kteréhokoli dílu posune celou sestavu (Alt = jen jeho vlastní řetězec). První díl je <b>pevný bod</b>: drží svou výšku a stoupání se měří od něj.</p>
<h2>Paleta vybraného dílu</h2>
<p>Když vyberete díl dráhy, objeví se vedle něj malá paleta. Která tlačítka ukáže, záleží na dílu (např. Převrátit jen u oblouků, Napojit k základní desce jen u dílu s volným koncem).</p>
{fig('c_palette_bar.png','Paleta vybraného rovného segmentu',420)}
<table class="t"><tr><th></th><th>Tlačítko</th><th>Co dělá</th></tr>
<tr><td>{ic('p_same')}</td><td>Přidat stejný díl</td><td>Připojí stejný díl na zvolený volný konec (Ctrl+D).</td></tr>
<tr><td>{ic('p_dup')}</td><td>Duplikovat sestavu</td><td>Kopie celé sestavy; umístíte ji klepnutím (Ctrl+Shift+D).</td></tr>
<tr><td>{ic('p_delete')}</td><td>Smazat</td><td>Smaže vybraný díl (Delete).</td></tr>
<tr><td>{ic('p_rotl')} {ic('p_rotr')}</td><td>Otočit</td><td>Otočí sestavu o −15° / +15° (R).</td></tr>
<tr><td>{ic('p_mirv')} {ic('p_mirh')}</td><td>Zrcadlit</td><td>Zrcadlí sestavu nahoře ↔ dole nebo vlevo ↔ vpravo.</td></tr>
<tr><td>{ic('p_move')}</td><td>Přesné hodnoty</td><td>Otevře panel pro posun a otočení výběru o přesná čísla.</td></tr>
<tr><td>{ic('p_flip')}</td><td>Převrátit oblouk</td><td>Změní směr zatáčení oblouku (F).</td></tr>
<tr><td>{ic('p_attach')}</td><td>Připojit k…</td><td>Připojí vybraný díl k jinému volnému konci.</td></tr>
<tr><td>{ic('p_detach')}</td><td>Rozpojit</td><td>Rozpojí díl od předchozího dílu.</td></tr>
<tr><td>{ic('p_split')}</td><td>Rozdělit</td><td>Rozdělí sestavu za tímto dílem (u posledního dílu se neukazuje).</td></tr>
<tr><td>{ic('p_board')}</td><td>Napojit k základní desce</td><td>Napojí volný konec na hranu základní desky – viz <a href="c5-edge.html">Napojení na hranu základní desky</a>.</td></tr></table>
<p>Dvoukolejné díly mají navíc <b>Zarovnání na levou / pravou hranu</b> sousedního dílu a přesný úhel sestavy zadáte, když je tlačítko nabídnuto.</p>
<h2>Příklady</h2>
{step(1,'c_pal0.png','Sestava ze dvou rovných dílů a oblouku, prostřední rovný díl vybraný','Vybraný díl je orámovaný červeně, ostatní díly jeho sestavy fialově.',460)}
{step(2,'c_mirror.png','Po zrcadlení nahoře ↔ dole','<b>Zrcadlit</b> převrátí celou sestavu: oblouk teď zatáčí na druhou stranu.',460)}
{step(3,'c_split.png','Po rozdělení','<b>Rozdělit</b> za vybraným dílem: díly zůstanou spojené, ale každá sestava má vlastní sloupky a vlastní pevný bod. Hodí se to např. tehdy, když má jedna část dráhy stoupat a druhá zůstat vodorovná.',460)}
''', GC))

P.append(('c3-struts.html', 1, 'Sloupky', f'''
<p>Sloupky rozmisťuje program – ručně je nikdy nepokládáte. Každý sloupek je standardní katalogový díl a stojí na základní desce (nebo na podlaze, když celá sestava stojí na podlaze). V režimu Expert lze pod sloupky přidat <b>podložky</b> 1 mm, které vyrovnají malé výškové rozdíly (viz <a href="e1-expert.html">Režim Expert</a>).</p>
<h2>Druhy sloupků</h2>
<ul><li><b>Základní sloupky S1–S12</b> – v H0 / Märklin od 27,2 mm do 128 mm.</li>
<li><b>Nástavec SR</b> – přidá 110 mm (H0 / Märklin). Popisek <code>S6+2SR</code> znamená S6 se dvěma nástavci. V režimu Expert znamená <code>+3</code> na konci tři podložky 1 mm.</li>
<li><b>Výjezdové sloupky SE</b> – stojí pod výjezdovým segmentem.</li></ul>
<h2>Horní zakončení sloupku: F nebo Z</h2>
<p><b>Standardní zakončení F</b> přesahuje přes segment a drží zábradlí (svodidlo) podél dráhy. Kde zábradlí nechcete, např. u hrany základní desky nebo vedle nástupiště, použijte <b>koncovku Z</b>: segment drží, ale přesahuje ho jen asi o 2 mm.</p>
{figs(('c_strutF_3d.png','Standardní zakončení F – sloupky přesahují nad dráhu kvůli zábradlí',360),('c_strutZ_3d.png','Koncovka Z – bez přesahu pro zábradlí (zeleně)',360))}
<p>Vyberte jeden nebo několik dílů (Shift+klepnutí) a v bloku <i>Zakončení sloupků</i> plovoucího panelu zaškrtněte <b>Koncovka Z (přesah 2 mm, bez zábradlí)</b>. Sloupky pod vybranými díly dostanou koncovku Z; ve spoji stačí, když ji má jeden z obou dílů. V půdorysu mají sloupky s koncovkou Z vlastní barvu (viz legenda pod výkresem).</p>
<h2>Kde sloupky stojí</h2>
<p>V každém spoji dvou dílů a u dlouhých dílů i mezi nimi, aby vzdálenost nikdy nepřekročila max. vzdálenost sloupků (H0 [[SP:H0]] cm, TT [[SP:TT]] cm, N [[SP:N]] cm). Na sklonu stojí sloupky tam, kde výška dráhy odpovídá hladině sloupků.</p>
<h2>Hladiny sloupků</h2>
<p>Vodorovná dráha musí ležet ve výšce, na kterou sloupek dosáhne: horní plocha základní desky + sloupek + segment. V H0 má segment 5 mm, takže dráha na S1 leží v 72,0 + 2,72 + 0,5 = 75,2 cm. Když žádný sloupek nepasuje, popisek je červený a Kontroly řeknou proč. Tlačítky ▲ / ▼ v plovoucím panelu nebo <b>Dorovnat na hladinu</b> se dostanete přesně na hladinu (viz <a href="c4-slopes.html">Stoupání</a>).</p>
{note('Stavebnice Rondely má vlastní sloupky; podložky se pod ně nikdy nedávají.')}
''', GC))

P.append(('c4-slopes.html', 1, 'Stoupání', f'''
<p>Stoupání začíná <b>nájezdovým segmentem</b>, který leží na základní desce, a končí <b>výjezdovým segmentem</b>, který dráhu vrátí do vodorovné polohy. Díly mezi nimi dostanou sklon. Příklad: nájezdový segment hct9654 → rovný díl → krátký rovný díl.</p>
{step(1,'c_sl0.png','Rampa: nájezdový segment a dva rovné díly, za nájezdem vše vodorovně – červené popisky','Za nájezdovým segmentem (3,85 %) leží rovné díly vodorovně a příliš nízko pro sloupky (červeně <i>S1 −9,2</i>).',520)}
{step(2,'c_sl_panel1.png','Blok Sklon: tento díl a navazující směrem k #3, sklon 3 %','Vyberte rovný díl, otevřete plovoucí panel a v bloku <b>Sklon</b> zvolte <b>Platí pro</b> = <i>tento díl a navazující směrem k #3</i>, napište <b>3</b> do Sklon [%] a klepněte na <b>Nastavit</b>. Text říká, kterým směrem kladný sklon stoupá; ⇄ směr obrátí.',300)}
{step(3,'c_sl1.png','Oba rovné díly stoupají 3 % – sloupky S1, S2, S3','Oba rovné díly teď stoupají 3 %. Půdorys ukazuje sklon každého dílu, zlomy mezi díly (∧ vypouklý, ∨ vydutý) a převýšení stoupání.',520)}
{step(4,'c_sl_panel3.png','Po Dorovnat na hladinu: 3,19 %, s odkazem na sklon a Převýšením celého stoupání','<b>Dorovnat na hladinu</b> doladí sklon tak, aby horní konec ležel přesně na hladině sloupků (tady 3,19 %). Text pod tím nabízí sklon, při kterém sloupky padnou přesně do spojů – klepnutím na odkaz ho nastavíte. <b>Převýšení celého stoupání</b> + <b>Dopočítat</b> najde sklon pro zadané převýšení; <b>Převzít z předchozího</b> zkopíruje sklon předchozího dílu.',300)}
{step(5,'c_sl3.png','Přidaný výjezdový segment – stoupání končí vodorovně','Přidejte <b>výjezdový segment</b> (druh dílu Výjezdový segment, ＋, Enter). Vrátí stoupání do vodorovné polohy a stojí na výjezdovém sloupku SE.',520)}
{fig('c_sl_3d.png','Rampa ve 3D',560)}
<h2>Zlomy</h2>
<p>Kde se mezi dvěma díly mění sklon, vzniká zlom. Ve standardním režimu smí být vypouklý zlom (∧) nejvýš 1 % a vydutý zlom (∨) nejvýš 2 % (vydutý zlom nad 1 % je informace, NEM 101). Větší zlomy jsou chyby. V režimu Expert si nastavíte vlastní meze.</p>
{figs(('c_sl_kink.png','Příklad chyby: krátký rovný díl nastavený na 1 % – příliš velké zlomy a červený sloupek',520),('c_sl_kink_checks.png','Tytéž chyby v Kontrolách',280))}
<p>Opravíte to menšími kroky sklonu, tlačítkem <b>Dorovnat na hladinu</b> nebo nástrojem <b>Spojit volné konce…</b>, který přechod postaví z katalogových dílů (viz <a href="c6-assemblies.html">Spojování sestav</a>). Stoupání nad 3 % se hlásí jako varování – viz část 3, <a href="t02-gradients.html">Stoupání</a>.</p>
''', GC))

P.append(('c5-edge.html', 1, 'Napojení na hranu základní desky', f'''
<p>Dráha může končit na hraně základní desky, např. desky na SA sloupcích nebo skrytého nádraží. Program postaví napojení s <b>napojovacím segmentem</b>, podle potřeby přidá rovné díly a vyřeší výšku. Příklad: rovný díl na sloupcích S1+1SR (horní plocha 86,2 cm) a malá základní deska na SA sloupcích s horní plochou v 86 cm.</p>
{step(1,'c_e0.png','Dráha končí před malou základní deskou na SA sloupcích','Volný konec dráhy míří na levou hranu malé základní desky, 28 cm od ní.',520)}
{step(2,'c_e1.png','Napojit k základní desce: vhodné hrany zvýrazněné zeleně, volný konec označený','Vyberte poslední díl a v jeho paletě klepněte na <b>Napojit k základní desce</b> '+ic('p_board')+' (nebo <i>Volný konec → Napojit k základní desce</i> v plovoucím panelu). Hrany základních desek se zvýrazní; klepněte na hranu, na kterou se má dráha napojit. Esc zruší.',520)}
{step(3,'c_e_dlg.png','Výšky nesedí – automatické varianty','Konec dráhy je 2,2 mm nad horní plochou základní desky (±1 mm se přijme bez úprav), proto program nabídne <b>varianty</b>, každou s jejími zlomy a sklony: sklon napojovacího segmentu, nebo výškový průběh s vloženými díly. Jednu zvolte jejím tlačítkem.',420)}
{step(4,'c_e_report.png','Zpráva: vložené díly, zkrácený napojovací segment, vyrovnaná výška','Po napojení zpráva vypíše vložené díly, jak byl napojovací segment zkrácen a jak se vyrovnal výškový rozdíl.',420)}
{figs(('c_e2_zoom.png','Detail: vložený rovný díl hct9653 a zkrácený napojovací segment',520),('c_e_3d.png','Napojení ve 3D',420))}
<h2>Meze</h2>
<ul><li><b>Úhel</b>: dráha smí na hranu dopadat až pod úhlem 60° od kolmice. V režimu Expert je možné 60–80° se zkráceným a zkoseným rovným dílem; nikdy víc než 80°.</li>
<li>Hrana musí ležet <b>před volným koncem</b> v celé šířce napojovacího segmentu a musí to být <b>první hrana</b> ve směru dráhy (dráha nesmí vést přes základní desku).</li>
<li><b>Vzdálenost</b> se doplní standardními rovnými díly a zkráceným napojovacím segmentem. Když to nejde (příliš blízko nebo nevhodná vzdálenost), použije režim Expert zkrácený rovný díl.</li>
<li><b>Výška</b>: do ±1 mm se dráha napojí přímo. Jinak dostanete varianty: sklon napojovacího segmentu, výjezd na hladině, změnu sklonu šikmého úseku před koncem, napojení bez sklonu nebo podložky pod SA sloupky. U každé varianty je uvedeno, jestli vyhovuje.</li>
<li>Konec <b>patra nad sestavou</b> nemůže měnit sklon – změňte raději výšku základní desky nebo patra.</li></ul>
{figs(('c_e_angle.png','Úhel 65° – přes mez 60°',360),('c_e_close.png','Nevhodná vzdálenost – potřebuje režim Expert',360))}
{fig('c_e_dlg86.png','Základní deska o 6 cm výš: rozdíl 57,8 mm nejde vyrovnat – dialog vysvětlí proč a co změnit',420)}
''', GC))

P.append(('c6-assemblies.html', 1, 'Spojování sestav', f'''
<p>Dvě sestavy můžete spojit dvěma způsoby: vyrovnáním jedné na osu druhé (<b>Osy konců</b>), nebo tak, že spojovací díly najde program (<b>Spojit volné konce…</b>). Obojí je v bloku <i>Spojení konců</i> plovoucího panelu.</p>
{fig('c_j_panel.png','Blok Spojení konců se zámky',300)}
<h2>Osy konců – spojit sestavy</h2>
{step(1,'c_j0.png','Dvě sestavy, druhá mírně pootočená a posunutá','Sestava 2 leží přibližně v prodloužení sestavy 1, ale je pootočená o 8° a posunutá.',480)}
{step(2,'c_j_ax1.png','Osy konců: přerušované osy z každého volného konce','Klepněte na <b>Osy konců – spojit sestavy</b>. Z každého volného konce se ukážou přerušované osy. Klepněte na volný konec sestavy, kterou chcete <b>posunout</b> (tady levý konec sestavy 2) …',480)}
{step(3,'c_j_ax2.png','Sestava 2 natočená na osu sestavy 1, mezera 46 cm','… a potom na konec, ke kterému se má vyrovnat (pravý konec sestavy 1). Sestava 2 se natočí a posune na osu. Druhou dvojicí klepnutí ji posunete po ose k jinému konci. <b>Enter</b> mezeru vyplní.',480)}
{step(4,'c_j_ax3.png','Mezera vyplněná rovným dílem hct9655','Program se zeptá, jestli mezeru vyplnit rovnými segmenty, a vloží je (tady jeden rovný díl 46 cm). Když žádná kombinace standardních rovných dílů nepasuje, použije režim Expert zkrácený rovný díl. Esc režim ukončí.',480)}
<h2>Spojit volné konce…</h2>
{step(5,'c_jf0.png','Dvě sestavy v pravém úhlu','Vyberte obě sestavy (Shift+klepnutí) a klepněte na <b>Spojit volné konce…</b>.',480)}
{step(6,'c_jf_var.png','Okno Spojit volné konce s nalezenými variantami','Nastavte max. stoupání, zvolte, jestli se smí sestavy posouvat v půdorysu, a klepněte na <b>Hledat varianty</b>. Varianty bez zkracování jsou první; každá ukazuje počet dílů, řezů a max. stoupání. Klepnutím na variantu uvidíte její náhled ve výkrese.',300)}
{step(7,'c_jf1.png','Použita varianta 1: oblouk – rovný díl – oblouk','<b>Použít</b> vloží díly. Zpět (Ctrl+Z) je zase odstraní.',480)}
<ul><li>Stávající sestavy si drží svůj průběh sklonu – smí se jen celé zvednout, snížit a naklonit. Nové díly dostanou sklon v mezích zlomů.</li>
<li><b>Posun sestav v půdorysu</b> dovolí vybranou sestavu bez 📌 posunout a natočit na vhodný konec.</li></ul>
<h2>Zámky</h2>
<p>🔒 <b>Zamknout výšku</b> a 📌 <b>Zamknout polohu</b> chrání hotové dráhy, pro jeden díl nebo celou sestavu. Každá změna, která by zamčeným dílem pohnula, se s hlášením vrátí. Částečně zamčená sestava má v zaškrtávacím políčku „–“.</p>
''', GC))

P.append(('c7-floor.html', 1, 'Patro nad sestavou', f'''
<p>Pro souběžné dráhy nad sebou (např. skryté nádraží pod viditelným) nemusíte horní dráhu stavět znovu. <b>▤ Přidat patro nad sestavu</b> (blok <i>Sestava</i> plovoucího panelu) vytvoří kopii přesně nad ní, výš o celý počet nástavců SR.</p>
{step(1,'c_f1.png','Sestava 1 s patrem nad ní','Patro dostane název podle své sestavy (<i>… – patro 2</i>). V půdorysu zakrývá sestavu pod sebou.',480)}
{fig('c_f_side.png','Ve 3D: patro 110 mm nad sestavou, na společných sloupcích',600)}
<ul><li>Patro sleduje sestavu pod sebou – polohu, otočení i sklon – a stojí na společných sloupcích.</li>
<li>Jeho výška se mění jen o celé nástavce SR.</li>
<li>Jeho konec nemůže při napojení na hranu základní desky přizpůsobit sklon.</li></ul>
''', GC))

P.append(('c8-rondela.html', 1, 'Rondela', f'''
<p>Rondela je šroubovice, která dráhu na malé ploše vyveze do jiné úrovně. Hotová Rondela je kompaktní výrobek (stavebnice): všechny díly i sloupky jsou v balení, výšky a stoupání dává výrobek, volný je jen výjezd.</p>
{step(1,'c_r_sec.png','Levý panel, sekce Rondela','V levém panelu otevřete <b>Rondela</b> a klepněte na <b>◎ Vložit Rondelu…</b>.',260)}
{step(2,'c_r_dlg.png','Plovoucí okno Vložit Rondelu','Otevře se okno s nastavením: provedení (jedno- / dvoukolejné), poloměr, základní kruh (1,0 nebo 1,5 otáčky), rozšiřující kruhy (0–15) a směr. Půdorys a výškový diagram ukazují výsledek; pod nimi je celkový počet otáček, výška začátku výjezdu, díly, výrobky a cena. Klepněte na <b>Vložit do scény</b>.',400)}
{step(3,'c_r1.png','Položená Rondela: nájezdový segment na základní desce, dvě otáčky, výjezd nahoře','Klepněte na základní desku, kde má být střed kruhu (R ji před klepnutím otočí). Rondela se vloží jako jedna sestava.',500)}
{step(4,'c_r2.png','K výjezdu připojený rovný díl','Z konce výjezdu pokračujete jako z každého volného konce – tady byl připojen rovný díl.',500)}
{fig('c_r_3d.png','Rondela ve 3D',560)}
<ul><li>Celá Rondela se posouvá a otáčí jako jedna sestava.</li>
<li>Obloukové segmenty Rondely lze vyměnit za segmenty s odbočkou (plovoucí panel), i několik za sebou tlačítkem <b>Další odbočka ▶</b>; každý lze později vrátit.</li></ul>
{note('Uvnitř Rondely se dráhy kříží v malé vzdálenosti (asi 95 mm). Tato křížení se vypisují jako varování, abyste mohli zkontrolovat průjezdnou výšku; jsou daná výrobkem.','warn')}
''', GC))

P.append(('c9-selected.html', 1, 'Plovoucí panel Vybraný díl', f'''
<p>Všechny nástroje pro vybraný díl a jeho sestavu jsou v plovoucím panelu <b>Vybraný díl</b>. Otevřete ho tlačítkem {ic('selwin')} v horní liště; posunete ho za záhlaví, sbalíte tlačítkem ⌃, zavřete ×, a tažením za pravý dolní roh změníte jeho výšku.</p>
{figs(('c_sw1.png','Panel se sbalenými bloky',300),('c_sw0.png','Panel s otevřenými bloky',300))}
<table class="t"><tr><th>Blok</th><th>Obsah</th></tr>
<tr><td>Záhlaví</td><td>Číslo a název dílu, název sestavy (lze změnit), vodorovně / stoupání, počet dílů, pevný bod, horní plocha Z, první sloupek, max. vzdálenost sloupků.</td></tr>
<tr><td>Sklon</td><td>Platí pro, Sklon, Nastavit, Dorovnat na hladinu, Převzít z předchozího, Převýšení celého stoupání – <a href="c4-slopes.html">Stoupání</a>.</td></tr>
<tr><td>Zakončení sloupků</td><td>Koncovka Z – <a href="c3-struts.html">Sloupky</a>.</td></tr>
<tr><td>Spojení konců</td><td>Osy konců, Spojit volné konce…, zámky – <a href="c6-assemblies.html">Spojování sestav</a>.</td></tr>
<tr><td>Podloží</td><td>Podloží pod sestavou a rezerva – <a href="d1-bed.html">Podloží</a>.</td></tr>
<tr><td>Sestava</td><td>Obrátit směr, Obrátit sklon, Zarovnat k základním deskám (nájezd + výjezd), Přidat patro nad sestavu, Spodní plocha pevného bodu Z s ▼ ▲, Smazat sestavu.</td></tr>
<tr><td>Sloupky úseku</td><td>Sloupky úseku podle typu; klepnutí je zvýrazní ve výkrese.</td></tr></table>
{note('Shift+klepnutí přidá díly do výběru. Při více vybraných dílech změní „Platí pro → vybrané díly“ všechny společně.')}
''', GC))

# ---------------- D · Podloží ----------------
P.append(('d1-bed.html', 1, 'Podloží na sestavách', f'''
<p>Podloží je černá tlumicí vrstva o tloušťce 5 mm (H0) pod kolejivem. U sestav se <b>vytváří automaticky</b> – rovné podloží pod rovnými díly, obloukové pod oblouky, zvláštní kusy pod odbočkami. Vy ho jen pro každou sestavu zapnete nebo vypnete.</p>
{figs(('d_t0.png','Sestava s podložím (tmavší díly)',460),('d_t_off.png','Stejná sestava bez podloží',460))}
{step(1,'d_t_sw.png','Plovoucí panel, blok Podloží','Vyberte díl sestavy a v bloku <b>Podloží</b> plovoucího panelu zaškrtněte nebo odškrtněte <b>Podloží pod sestavou</b>. Text ukazuje, jaké podloží dostane vybraný díl a kolik kusů potřebuje celá sestava. Nově připojené díly nastavení převezmou.',360)}
{step(2,'d_sec0.png','Pravý panel, sekce Podloží','Sekce <b>Podloží</b> v pravém panelu ukazuje souhrn (kusy na drahách a na základních deskách) a nástroje pro podloží na základních deskách (další stránka).',300)}
<p><b>Rezerva rovného podloží [%]</b>: rovné podloží se počítá z celkové délky rovných dílů s podložím plus rezerva na chyby při řezání (výchozí 10 %).</p>
{fig('d_t_3d.png','Podloží pod sestavou ve 3D',560)}
''', GD))

P.append(('d2-bed-boards.html', 1, 'Podloží na základních deskách', f'''
<p>Kde leží dráha přímo na základní desce (např. nádraží, skryté nádraží nebo krajina), pokládáte kusy podloží sami – jako díly dráhy – a plochy můžete vyplnit celou deskou nebo její částí. Nástroje jsou v pravém panelu, sekce <b>Podloží</b> → <i>Podloží na základní desky</i>.</p>
<h2>Standardní kusy, pokládané jako dráha</h2>
{step(1,'d_sec1.png','Díl podloží a malé ＋','Zvolte <b>Díl podloží</b> (rovný, obloukový, kusy pro odbočky nebo deska 60 × 40) a klepněte na malé <b>＋</b> vedle něj.',300)}
{step(2,'d_b1.png','První rovný kus a zelené body','Klepněte do základní desky: kus se tam položí. Zelené body označují volné konce podloží stejné šířky.',460)}
{step(3,'d_b3.png','Tři rovné kusy, oblouk a další rovný kus','<b>Enter</b> přidá další kus na konec posledního, klepnutí na zelený bod ho připojí k tomuto konci. Mezi kusy můžete díl měnit (tady oblouk). <b>F</b> otočí další oblouk na druhou stranu. <b>Esc</b> pokládání ukončí.',460)}
<p>Kusy se konci přichytávají k jinému podloží, ke koncům dílů dráhy s podložím a k rohům a hranám základních desek. Vybraný kus posunete, otočíte, zrcadlíte, zduplikujete a smažete jako jiné objekty (paleta, horní lišta, Shift+klepnutí nebo výběr obdélníkem).</p>
<h2>Celá deska nebo její část</h2>
{step(4,'d_sec_sheet.png','Deska 60 × 40 s volbou Část desky','Zvolte desku <i>hct9635 60 × 40</i> a v poli <b>Část desky</b> velikost: celá deska, ½ podélně / příčně, ⅓, ¼, ⅙, pruh nebo vlastní rozměr. Klepněte na ＋ a potom do základní desky. Kus desky se rohem přichytí k jinému kusu podloží.',300)}
{step(5,'d_s1.png','Polovina desky a čtvrtina, která ji překrývá – kolize','Tady je zkombinovaná polovina desky (60 × 20 cm) a čtvrtina (30 × 20 cm). Kde se kusy překrývají, program to hlásí (přerušovaný obrys a řádek v Kontrolách).',460)}
{fig('d_s1_checks.png','Překryv dvou kusů podloží v Kontrolách',300)}
<p>Kusy desek se ve výkazu dílů neuvádějí jednotlivě – program je rozmístí do celých desek 60 × 40 a přidá plán řezání.</p>
<h2>Bez kolize – vlastní tvary</h2>
{step(6,'d_sel1.png','Vybraný kus podloží s volbou Bez kolize','Chcete-li z překrývajících se kusů složit vlastní tvar, vyberte kus a zaškrtněte <b>Bez kolize</b>. Jeho překryv s jiným podložím se už nehlásí – přesah odříznete nožem. V půdorysu je kus označený ▶◀.',300)}
{step(7,'d_s2.png','Čtvrtina s volbou Bez kolize – bez varování','Překryv je teď přijatý.',460)}
{step(8,'d_multi.png','Vybrané dva kusy: jedno políčko pro všechny','Při více vybraných kusech (Shift+klepnutí) ukazuje sekce jedno políčko <b>Bez kolize</b> pro všechny. „–“ znamená, že je nastavené jen u některých; klepnutí ho nastaví u všech, další klepnutí ho u všech zruší.',300)}
<h2>Automatické oříznutí na hraně základní desky</h2>
{step(9,'d_s3.png','Kus přesahující vnější hranu základní desky se automaticky ořízne','Kus, který přesahuje přes <b>vnější hranu</b> základních desek, se podél této hrany automaticky ořízne (v půdorysu i ve 3D). Počítají se jen hrany desky, na které kus leží – deska postavená nad ním neřeže. Mezi dvěma sousedními základními deskami se nic neořezává.',460)}
{fig('d_s_3d.png','Podloží na základních deskách ve 3D',560)}
{note('V základní desce se skrytým nádražím smí na vnitřním dně ležet jen podloží; kus tam drží výšku dna (viz <a href="b6-hidden.html">Základní deska se skrytým nádražím</a>).')}
''', GD))

# ---------------- E · Nastavení a dokončení ----------------
P.append(('e1-expert.html', 1, 'Režim Expert', f'''
<p>Režim Expert (pravý panel, poslední sekce) je pro zkušené stavitele. Dovolí, co standardní režim nedovolí: vlastní meze, podložky 1 mm pod sloupky a zkrácené standardní segmenty.</p>
{figs(('e_x_off.png','Režim Expert vypnutý',300),('e_x_on.png','Režim Expert zapnutý – nastavení',300))}
<ul><li><b>Největší konvexní (vypouklý) / konkávní (vydutý) zlom sklonu [%]</b> – vlastní meze (vypouklý 0,5–2 %, vydutý 0,5–5 %).</li>
<li><b>Kolejivo</b> s podložím / bez podloží a <b>výška kolejiva nad podkladem</b> pro každé měřítko – průjezdná výška se pak počítá přesně.</li>
<li><b>Max. vzdálenost sloupků [cm]</b> pro každé měřítko – nejvýš o 10 cm víc než výchozí (polovina nejdelšího rovného segmentu); <i>Výchozí</i> ji obnoví.</li>
<li><b>Trolejové vedení</b> (profil NEM 102 HL5) zvětší potřebnou průjezdnou výšku.</li>
<li><b>Obnovit výchozí</b>; <b>Použít jako výchozí</b> uloží nastavení v prohlížeči pro nové projekty.</li></ul>
<h2>Podložky pod sloupky</h2>
<p>V režimu Expert smí program dát pod sloupky podložky 1 mm, takže dráha může ležet o několik milimetrů nad hladinou sloupků.</p>
{figs(('e_x0.png','Standardní režim: dráha je 3 mm nad hladinou S1 – červené popisky S1 +3,0',460),('e_x1.png','Režim Expert: sloupky S1+3 (tři podložky 1 mm)',460))}
<h2>Zkrácené segmenty</h2>
<p>Kde nepasuje žádná kombinace standardních dílů (mezera, napojení na hranu základní desky, napojení pod úhlem 60–80°), použije režim Expert standardní segment zkrácený na potřebnou délku nebo zkosený (✂). Zkrácení je uvedeno u dílu.</p>
''', GE))

P.append(('e2-checks.html', 1, 'Kontroly', f'''
<p>Sekce <b>Kontroly</b> (levý panel, poslední) průběžně kontroluje celý projekt. Číslo v názvu ukazuje, kolik je hlášení.</p>
{fig('e_ch.png','Kontroly základní scény: bez chyb, jedno varování (křížení drah)',300)}
<ul><li><span class="dot red"></span><b>Chyby</b> (červeně) – takhle sestavu postavit nejde: sloupek, který nepasuje, kolize, zlom přes mez, sloupek bez základní desky, nepodepřená základní deska …</li>
<li><span class="dot blue"></span><b>Varování</b> (modře) – zkontrolujte: křížení drah (průjezdná výška), stoupání nad 3 %, S-oblouk bez rovného dílu, překrývající se podloží …</li>
<li><span class="dot grey"></span><b>Informace</b> (šedě) – např. vydutý zlom mezi 1 a 2 %, poznámky ke stavebnici Rondely nebo k nastavení režimu Expert.</li></ul>
{step(1,'e_ch_hl.png','Klepnutí na hlášení zvýrazní díly ve výkrese','Hlášení jsou seskupená podle sestav; <i>#číslo</i> je číslo dílu z jeho popisku. Klepnutím na hlášení se díly zvýrazní ve výkrese. <b>Rozbalit / Sbalit</b> ukáže nebo skryje všechna hlášení.',460)}
<p>Příklady chyb a jejich řešení najdete na stránkách <a href="c4-slopes.html">Stoupání</a> (zlomy), <a href="c1-placing.html">Pokládání dílů dráhy</a> (dráha příliš nízko) a <a href="d2-bed-boards.html">Podloží na základních deskách</a> (překryv). Pravidla, podle kterých hlášení vznikají, jsou v části 3, <a href="t07-checks.html">Pravidla v programu</a>.</p>
''', GE))

P.append(('e3-summary.html', 1, 'Souhrn a poznámky', f'''
<h2>Souhrn</h2>
{step(1,'e_sum.png','Sekce Souhrn','Sekce <b>Souhrn</b> (levý panel) ukazuje rozměr sestavy, cenu a počet dílů. Když zadáte <b>Vlastní rozpočet</b>, program s ním cenu sestavy porovná.',300)}
<h2>Poznámky</h2>
{step(2,'e_note_dlg.png','Nová poznámka','V sekci <b>💬 Poznámky</b> klepněte na <b>Přidat poznámku</b> a potom na objekt (základní desku, rám, díl dráhy, kus podloží) nebo na volné místo. Napište text a klepněte na <b>Uložit</b>. <i>Zobrazit ve výkazu dílů</i> přidá poznámku do výkazu a do tisku.',420)}
{step(3,'e_notes1.png','Seznam poznámek','Poznámky jsou ve výkrese očíslované žluté bubliny; pohybují se se svým objektem. Seznam ukazuje všechny poznámky – klepnutím na poznámku se výkres přiblíží na její objekt. <i>zobrazit</i> bubliny skryje nebo ukáže.',300)}
''', GE))

P.append(('e4-bill.html', 1, 'Výkaz dílů a tisk', f'''
<h2>Výkaz dílů</h2>
{fig('e_bill.png','Výkaz dílů základní scény')}
<p><b>Výkaz dílů</b> (vpravo nahoře) ukazuje jeden seznam všeho: základních desek, rámů, segmentů dráhy, sloupků a sad sloupků, koncovek Z, podloží a Rondel. Množství se zaokrouhlují nahoru na celá balení; sloupce ukazují použité kusy, kusy v balení, objednaná balení, zbývající kusy a ceny. Řádky s problémem ukazují číslo hlášení (stejně jako tisková stránka <i>Kontrola projektu</i>).</p>
<ul><li><b>Načíst ceník</b> načte vlastní ceny; <b>Export CSV</b> uloží seznam pro tabulkový procesor; <b>Tisknout</b> ho vytiskne.</li>
<li>Ceny jsou v češtině v Kč, v ostatních jazycích v €.</li>
<li>Varianta RTI (hotově sestavené) uvádí základní desky jako hotově sestavené výrobky.</li></ul>
<h2>Tisk</h2>
{step(1,'e_print.png','Dialog tisku','<b>🖨 Tisknout</b> (vpravo nahoře) otevře dialog tisku.',380)}
<ul><li><b>Plán s rastrem</b> – písmena a čísla označují čtverce (10, 5 nebo 1 cm); A1 je levý dolní roh.</li>
<li><b>Výřez (detail)</b> – natáhněte obdélník; vytiskne se ve větším měřítku se stejnými názvy čtverců.</li>
<li><b>Výkaz dílů</b>, papír A4 / A3, místnost a podklad plánu, ceny, poznámky.</li>
<li><b>Kontrola projektu</b> – stránka se všemi chybami a varováními, očíslovanými jako ve výkazu.</li></ul>
{note('V dialogu tisku prohlížeče nastavte měřítko 100 % (ne „Přizpůsobit stránce“), jinak měřítko plánu nebude přesné.','warn')}
''', GE))

P.append(('e5-files.html', 1, 'Soubory, Zpět a klávesové zkratky', f'''
<h2>Soubory projektu</h2>
<ul><li>{ic('new')} <b>Nový projekt</b> začne prázdný projekt.</li>
<li>{ic('save')} <b>Uložit</b> uloží celý projekt (základní desky, dráhy, podloží, vrstvy, skupiny, poznámky, nastavení) do souboru <code>.itrack</code>; {ic('load')} <b>Načíst</b> ho otevře. Název projektu je název souboru.</li>
<li>{ic('expasm')} / {ic('impasm')} export / import jedné sestavy dráhy, např. pro jiný projekt.</li>
<li>Program si rozpracovanou práci drží v prohlížeči a při dalším otevření nabídne její obnovení. Starší soubory projektu se otevřou i v nové verzi.</li></ul>
<h2>Zpět</h2>
<p>{ic('undo')} <b>Zpět</b> (Ctrl+Z) a {ic('redo')} <b>Dopředu</b> (Ctrl+Y) fungují pro základní desky, dráhy i podloží.</p>
<h2>Klávesové zkratky</h2>
<table class="t"><tr><th>Klávesy</th><th>Akce</th></tr>
<tr><td>Ctrl+Z / Ctrl+Y</td><td>Zpět / Dopředu</td></tr>
<tr><td>Delete</td><td>Smazat výběr</td></tr>
<tr><td>Ctrl+D</td><td>Přidat stejný díl dráhy / duplikovat podloží</td></tr>
<tr><td>Ctrl+Shift+D</td><td>Duplikovat sestavu</td></tr>
<tr><td>R / Shift+R</td><td>Otočit sestavu o +15° / −15°</td></tr>
<tr><td>F</td><td>Převrátit oblouk (i další oblouk podloží při pokládání)</td></tr>
<tr><td>Alt+Z</td><td>Položit na…</td></tr>
<tr><td>Enter</td><td>Připojit na předvolený volný konec / další kus podloží</td></tr>
<tr><td>Esc</td><td>Zrušit aktuální příkaz</td></tr>
<tr><td>Shift + klepnutí</td><td>Přidat do výběru / odebrat z výběru</td></tr>
<tr><td>Alt + tažení</td><td>Posunout jen vlastní řetězec sestavy</td></tr></table>
''', GE))

P.append(('e6-example.html', 1, 'Ukázková sestava', f'''
<p>Celá sestava 6,0 × 2,4 m, která spojuje, co ukazují předchozí stránky: dvě řady základních desek na rámech, dvě Rondely, základní desku se skrytým nádražím na SA sloupcích, základní desky zvednuté na SA sloupcích s podložím, dráhy na sloupcích se stoupáním a zlomy, podloží na základních deskách a vpravo dvoukolejný ovál v měřítku N.</p>
<p>Půdorys ukazuje popisky sloupků, stoupání a zlomů tak, jak je program kreslí; výšky uvidíte ve 3D pohledu.</p>
<p><a class="dl" href="{EXAMPLE}" download>⬇ Stáhnout ukázkovou sestavu (.itrack)</a> – otevřete ji v programu tlačítkem <b>Načíst</b> a vyzkoušejte si každý krok sami.</p>
{fig('big_scene.png','Ukázková sestava – půdorys')}
{fig('big_scene_3d.png','Ukázková sestava – 3D')}
''', GE))

# ---------------- Část 3 · z v1, opravená ----------------
_T = [p for p in _v1.P if p[0].startswith('t0')]
_FIX = [
 (' Výška sloupku, která se od takové hladiny liší o více než 0,3 mm, je chyba (v režimu Expert ji lze vyrovnat podložkami 1 mm).',
  ' Výška sloupku, která se od takové hladiny liší o více než 0,3 mm, je chyba. Jen v režimu Expert ji lze vyrovnat podložkami 1 mm.'),
 ('<p>Výška dráhy nad základní deskou: horní plocha dráhy = horní plocha základní desky + sloupek + segment (5 mm).</p>',
  '<h2>Segment a žebro</h2><table class="t"><tr><th>Měřítko</th><th>Segment</th><th>Žebro pod segmentem</th></tr><tr><td>H0, Märklin, TT</td><td>5 mm</td><td>10 mm</td></tr><tr><td>N</td><td>3 mm</td><td>8 mm</td></tr></table>\n<p>Výška dráhy nad základní deskou: horní plocha dráhy = horní plocha základní desky + sloupek + segment (5 mm; N 3 mm).</p>'),
 (' Spoje kolejnic nemusí ležet přesně na spojích segmentů; délka kolejiva má být jen přibližně stejná jako délka segmentů (na 1–2 mm nezáleží).', ''),
 ('rozdíl horních ploch − segment (5 mm) − žebro (10 mm).', 'rozdíl horních ploch − segment − žebro (H0 / Märklin / TT 5 + 10 mm, N 3 + 8 mm).'),
 ('tolerance 0,3 mm; víc = chyba (Expert: podložky 1 mm)', 'tolerance 0,3 mm; víc = chyba (jen Expert: podložky 1 mm)'),
 ('<tr><td>Spoje kolejnic</td><td>nemusí ležet na spojích segmentů; délka kolejiva ≈ délka segmentu (± 1–2 mm)</td></tr>',
  '<tr><td>Segment / žebro</td><td>H0, Märklin, TT 5 / 10 mm; N 3 / 8 mm</td></tr><tr><td>Podložky pod sloupky</td><td>1 mm, jen v režimu Expert</td></tr>'),
]
def _fix(h):
    for a, b in _FIX:
        h = h.replace(a, b)
    return h
for f, part, t, h in _T:
    P.append((f, part, t, _fix(h)))
for _p in P:
    assert '1–2 mm' not in _p[3] and 'Spoje kolejnic' not in _p[3], 'v1 rail-joint text left'
