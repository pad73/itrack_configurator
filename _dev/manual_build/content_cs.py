# Český obsah návodu. Každá stránka: (soubor, část, titulek, html)
IMGL = 'cs'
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
L['ui'] = dict(title='I-Track Konfigurátor – návod', home='Obsah', prev='Předchozí', next='Další',
               part=['Část 1 – Úvod', 'Část 2 – Návod', 'Část 3 – Technické informace'],
               printall='Vytisknout celý návod', menu='Menu', lang='Jazyk',
               intro='Návod popisuje aktuální verzi programu I-Track Konfigurátor. Má tři části: krátký úvodní dopis, vlastní návod (jedno téma na stránku) a technické informace s pravidly, která program používá.',
               demo='Stáhnout ukázkové kolejiště (.itrack)')

P = []
# ---------------- Část 1 ----------------
P.append(('p1-dear-user.html', 0, 'Milý uživateli', '''
<p>I-Track Konfigurátor vám pomůže navrhnout základní konstrukci modelového kolejiště a vyvýšené dráhy nad ní a připraví úplný, zkontrolovaný výkaz dílů k objednání. Nemusíte být inženýr. Stačí pochopit jednu hlavní myšlenku.</p>
<h2>Hlavní myšlenka: každý objekt má svou polohu a výšku</h2>
<p>Na obrazovce vidíte kolejiště shora, jako půdorys. Kolejiště je ale trojrozměrné: rámy stojí na podlaze, základní desky leží na rámech, sloupky stojí na základních deskách a dráhy vedou po sloupcích – někdy stoupají, někdy klesají, někdy se kříží nad sebou.</p>
<p>Proto program popisuje každý objekt:</p>
<ul><li>jeho polohou v půdorysu (kde je při pohledu shora) a</li>
<li>jeho výškou Z – výškou spodní plochy nad podlahou v centimetrech.</li></ul>
<p>Horní plocha objektu je jednoduše Z plus jeho tloušťka. Rám vysoký 66 cm stojící na podlaze má Z = 0 cm a jeho horní plocha je v 66 cm. Základní deska ležící na tomto rámu má tedy Z = 66 cm a při tloušťce 6 cm je její horní plocha v 72 cm.</p>
<p>Je to jako stavba domu: podlaha, pak zdi, pak střecha. V I-Track je to podlaha → rámy → základní desky → sloupky → dráhy. Každá vrstva sedí na horní ploše té pod ní.</p>
<h2>Jak vám program pomáhá s výškami</h2>
<p>Výšky zadáváte jen zřídka:</p>
<ul><li><b>Vkládání dílů:</b> vyberte díl v levém panelu, klikněte na „+“ a pak do výkresu. Díl se automaticky položí na nejvyšší objekt pod ním. Na prázdné podlaze dostane Z = 0. Popisek u kurzoru dopředu ukazuje, kam dosedne.</li>
<li><b>„Položit na…“:</b> vyberte objekt, klikněte na toto tlačítko (vedle pole Z) a pak na cílový objekt. Vybraný objekt se posune nahoru nebo dolů tak, aby ležel přesně na horní ploše cíle.</li>
<li><b>„Z?“:</b> klikněte na toto tlačítko a pak na libovolnou hranu ve výkresu. Uvidíte výšku horní plochy všech objektů v tomto místě.</li>
<li><b>Pole Z</b> v horní liště vždy ukazuje výšku spodní plochy vybraného objektu. Hodnotu můžete kdykoli zapsat sami. Zapsaná hodnota má vždy přednost.</li></ul>
<h2>Vyvýšené dráhy</h2>
<p>Dráha začíná v pevném bodě, obvykle nájezdovým segmentem ležícím na základní desce. Odtud pokračuje díl po dílu. Sklon se zadává v procentech a měří se směrem od pevného bodu: + znamená stoupání, − klesání. Program spočítá výšku každého dílu i sloupky potřebné pod ním – od základní desky až k dráze – automaticky.</p>
<p>Změny sklonu mezi dvěma díly (zlomy) se kontrolují. Ve standardním režimu smí být konvexní (vypouklý) zlom ∧ nejvýše 1 % a konkávní (vydutý) zlom ∨ nejvýše 2 %. Režim Expert umožňuje zkušeným uživatelům nastavit vlastní limity a používat zkrácené díly.</p>
<h2>Co je vidět, rozhoduje výška</h2>
<p>Ve výkresu vyšší objekt vždy zakrývá nižší. Když se dvě dráhy kříží, horní se kreslí navrchu – přesně jako ve skutečnosti. 3D pohled ukáže kolejiště z libovolného úhlu, takže snadno ověříte, že vše sedí tam, kde čekáte.</p>
<h2>Od návrhu k objednávce</h2>
<p>Při práci hlídá váš návrh sekce Kontroly: kolize, chybějící podpěry, sloupky bez základní desky pod sebou, příliš velké zlomy. Po dokončení otevřete výkaz dílů. Obsahuje všechny díly s množstvím a cenami a označí každý díl, u kterého je problém. Vytiskněte ho spolu s plánem s rastrem (písmena a čísla označují čtverce 10 × 10 cm, A1 je levý dolní roh) a stránkou Kontrola projektu. Kdo vaši objednávku dostane, hned uvidí, zda je vše v pořádku.</p>
<h2>Stručně</h2>
<p>Dívejte se shora, myslete ve výškách. Každý objekt na něčem stojí: na podlaze, rámu, základní desce nebo sloupku. Program za vás hlídá výšky, kontroluje, že vše do sebe zapadá, a z návrhu vytvoří spolehlivý výkaz dílů.</p>
<p><b>Přejeme hodně radosti se stavbou kolejiště!</b></p>
'''))

# ---------------- Část 2 ----------------
P.append(('m01-demo.html', 1, 'Ukázkové kolejiště', f'''
<p>Všechny obrázky v návodu pocházejí z jednoho ukázkového kolejiště. Můžete ho otevřít v programu (<b>Načíst</b> v horní liště) a každý krok si vyzkoušet: <a class="dl" href="../demo/I-Track_demo.itrack" download>I-Track_demo.itrack</a>.</p>
{fig('plan_demo.png','Ukázkové kolejiště v půdorysu (H0, šest základních desek 120 × 100 cm, celkem 360 × 200 cm)')}
<h2>Co ukázka obsahuje</h2>
<table class="t"><tr><th>Sestava</th><th>Kde</th><th>Co ukazuje</th></tr>
<tr><td><b>Hlavní trať</b></td><td>přední řada základních desek</td><td>Dvoukolejný ovál (obloukové segmenty R 358/419,6, rovné segmenty) na sloupcích S1; jeden rovný segment s odbočkou 15° (hct9655dy). S podložím (tmavé).</td></tr>
<tr><td><b>Rondela</b></td><td>zadní pravá základní deska</td><td>Hotová Rondela (základní kruh 1,5 otáčky + 2 nástavbové kruhy, R 358): ze základní desky asi 42 cm nad ni.</td></tr>
<tr><td><b>Horní trať</b></td><td>z výjezdu Rondely doleva</td><td>Stoupá 2,2 %, zatáčí s R 419,6 a kříží Hlavní trať (kontrola průjezdné výšky), končí koncovkou Z.</td></tr>
<tr><td><b>Rampa</b></td><td>vzadu vlevo</td><td>Nájezdový segment ležící na základní desce, sklon 2,95 %, výjezdový segment zpět do roviny.</td></tr></table>
{fig('3d_iso.png','Totéž kolejiště ve 3D pohledu')}
<p>Podloží má jen Hlavní trať, ostatní sestavy jsou bez něj – vidíte tak obě varianty. Ukázka nemá žádné chyby. Seznam Kontroly ukazuje jen očekávaná upozornění: dvě křížení (zkontrolujte průjezdnou výšku) a sklon Rondely, který je daný výrobkem.</p>
'''))

P.append(('m02-window.html', 1, 'Okno programu', f'''
{fig('window.png','Okno programu s ukázkovým kolejištěm')}
<table class="t num"><tr><th>#</th><th>Oblast</th><th>Obsah</th></tr>
<tr><td>1</td><td>Záhlaví</td><td><b>Výkaz dílů</b>, <b>Tisk</b>, <b>Návod</b>, tmavý / světlý vzhled, jazyk (CZ, EN, DE, FR). ⏱ Výkon ukazuje, jak dlouho trvá kreslení.</td></tr>
<tr><td>2</td><td>Levý panel – Základní konstrukce</td><td>Vrstvy, Základní desky, Rondela, Rámy, Souhrn, Poznámky, Kontroly.</td></tr>
<tr><td>3</td><td>Horní lišta, řádek 1</td><td>Projekt a zobrazení: zpět, název projektu, měřítko, soubory, zvětšení, měření, 3D.</td></tr>
<tr><td>4</td><td>Horní lišta, řádek 2</td><td>Nástroje pro výběr: přichytávání, rastr, skupiny, vrstva, výška Z, Položit na…</td></tr>
<tr><td>5</td><td>Výkres (půdorys)</td><td>Kolejiště při pohledu shora. Vyšší objekty zakrývají nižší.</td></tr>
<tr><td>6</td><td>Pravý panel – Vyvýšené dráhy</td><td>Dráhy (přidávání dílů), Podloží, Vybraný díl, Režim Expert.</td></tr>
<tr><td>7</td><td>Kontroly</td><td>Chyby, upozornění a informace; číslo ukazuje jejich počet.</td></tr>
<tr><td>8</td><td>Legenda</td><td>Barvy dílů drah ve výkresu.</td></tr></table>
<h2>Panely</h2>
<p>Sekce se otevírají a zavírají kliknutím na nadpis. Tlačítko špendlíku drží panel otevřený; nepřipnutý panel se schová k okraji a vysune se, když k němu přijede myš.</p>
<h2>Horní lišta</h2>
<table class="t icons">
<tr><td>{ic('undo')}{ic('redo')}</td><td>Zpět / Dopředu (Ctrl+Z / Ctrl+Y) – pro základní desky i dráhy společně.</td></tr>
<tr><td>{ic('new')}</td><td>Nový projekt. Vedle něj: název projektu a <b>Měřítko</b> (společné pro základní desky i dráhy; Vše = díly všech měřítek).</td></tr>
<tr><td>{ic('load')}{ic('save')}</td><td>Načíst / Uložit projekt (soubor .itrack).</td></tr>
<tr><td>{ic('impasm')}{ic('expasm')}</td><td>Import / Export sestavy (jedna sestava dráhy jako soubor, např. pro použití v jiném projektu).</td></tr>
<tr><td>{ic('fit')}{ic('area')}</td><td>Celá sestava / Pracovní plocha – přizpůsobit zvětšení.</td></tr>
<tr><td>{ic('mz')}</td><td>Měření Z – horní plochy a průjezdná výška mezi dvěma díly (viz <a href="m14-3d.html">3D pohled a měření</a>).</td></tr>
<tr><td>{ic('zq')}</td><td>Z? – výška horní plochy všech objektů v bodě na hraně.</td></tr>
<tr><td>{ic('mxy')}</td><td>2D orientační měření vzdáleností v půdorysu.</td></tr>
<tr><td>{ic('selwin')}</td><td>Plovoucí panel „Vybraný díl“ – otevřít nebo zavřít.</td></tr>
<tr><td>{ic('3d')}</td><td>Přepnutí mezi půdorysem (2D) a 3D pohledem.</td></tr>
<tr><td>{ic('snap')}{ic('grid')}</td><td>Přichytávat k rohům a hranám; použít krok rastru (krok v cm vedle).</td></tr>
<tr><td>{ic('group')}{ic('ungroup')}</td><td>Seskupit / Rozdělit skupinu vybraných objektů.</td></tr>
<tr><td>{ic('manip')}{ic('selall')}{ic('selnone')}</td><td>Manipulovat s celým výběrem; Vybrat vše; Zrušit výběr.</td></tr>
<tr><td>{ic('color')}</td><td>Barva vybraných dílů (ne pro dráhy – ty mají barvu své vrstvy).</td></tr>
<tr><td>{ic('placeon')}</td><td>Vrstva a výška Z výběru a <b>Položit na…</b> (Alt+Z).</td></tr>
</table>
{note('U vybraného dílu dráhy ukazuje pole Z horní plochu dráhy a je jen pro čtení. Výšky drah měňte v pravém panelu (Vybraný díl → Sklon).')}
'''))

P.append(('m03-quick-start.html', 1, 'Rychlý start', f'''
<p>První malé kolejiště v deseti krocích. Podrobnosti najdete na dalších stránkách.</p>
<ol class="steps">
<li>Zvolte <b>Měřítko</b> v horní liště (např. H0).</li>
<li>V levém panelu otevřete <b>Rámy</b>, vyberte rám, klikněte na <b>＋</b> a pak do výkresu.</li>
<li>Otevřete <b>Základní desky</b>, vyberte odpovídající základní desku, klikněte na <b>＋</b> a pak na rám. Základní deska sama dosedne na horní plochu rámu (Z = 66 cm).</li>
<li>V pravém panelu, sekce <b>Dráhy</b>, zvolte provedení (1kolejné / 2kolejné), druh dílu a díl.</li>
<li>Klikněte na <b>＋</b> a na základní desku. První díl je <b>pevný bod</b> nové sestavy.</li>
<li>Přidávejte další díly: znovu <b>＋</b> a klik na zelený volný konec (Enter = předvolený konec).</li>
<li>Pro stoupání začněte <b>nájezdovým segmentem</b>, sklon nastavte v <b>Vybraný díl → Sklon</b> a zakončete <b>výjezdovým segmentem</b>.</li>
<li>Sledujte, jak se pod dráhou objevují sloupky, a sekci <b>Kontroly</b> v levém panelu.</li>
<li>Prohlédněte si výsledek ve <b>3D</b>.</li>
<li>Otevřete <b>Výkaz dílů</b>, pak <b>Tisk</b>; projekt uložte tlačítkem {ic('save')}.</li></ol>
{fig('addmode.png','Po ＋ se volné konce zobrazí jako zelené body; klikněte na jeden a díl se připojí')}
'''))

P.append(('m04-baseboards.html', 1, 'Základní desky a rámy', f'''
{figs(('left_baseboards.png','Sekce Základní desky',260),('left_frames.png','Sekce Rámy',260))}
<h2>Přidání</h2>
<ul><li>Vyberte základní desku v seznamu (filtry <b>Typ základní desky</b> a <b>Délka</b> seznam zkrátí) a klikněte na <b>＋</b>. Obrys sleduje kurzor; kliknutí ho položí na horní plochu nejvyšší viditelné základní desky nebo rámu pod ním, jinak na podlahu (Z = 0). Enter vloží postaru, Esc zruší.</li>
<li>Rámy a ostatní díly se přidávají stejně v sekci <b>Rámy</b>.</li>
<li>Při zapnutém <b>Přichytávat k rohům a hranám</b> se základní desky přichytí k rohům a hranám ostatních základních desek.</li></ul>
<h2>Výška</h2>
<p>Pole Z v horní liště je výška spodní plochy. Základní deska na rámu 66 cm má Z = 66 cm a horní plochu v 72 cm (tloušťka 6 cm). <b>Položit na…</b> posune výběr na horní plochu objektu, na který potom kliknete.</p>
<h2>Podepření a připojení</h2>
<ul><li><b>Podepřít základní desku</b> přidá sloupky SA pod základní desku bez rámu.</li>
<li><b>Připojit základní desku</b> přišroubuje malou základní desku bez vlastní podpory k sousední podepřené základní desce. Připojená základní deska má symbol řetězu.</li>
<li>Základní deska na podlaze (Z = 0) se počítá jako podepřená.</li></ul>
<h2>Základní deska se skrytým nádražím</h2>
<p>Dráhy nesmí vést dovnitř skrytého nádraží (kolize); na jeho vnitřní podlaze smí ležet jen díly podloží.</p>
<h2>Souhrn a pracovní plocha</h2>
<p>Sekce <b>Souhrn</b> ukazuje rozměry, cenu (včetně dílů drah a sloupků) a počet dílů; můžete zadat vlastní rozpočet. Čárkovaný obdélník je <b>pracovní plocha</b> (místnost); díly mimo ni se hlásí v kontrole projektu.</p>
{fig('left_summary.png','Sekce Souhrn',260)}
'''))

P.append(('m05-layers.html', 1, 'Vrstvy', f'''
{fig('left_layers.png','Sekce Vrstvy',260)}
<p>Každý objekt leží v některé vrstvě. Sloupce jsou: aktivní vrstva pro nové objekty, viditelnost, zámek, popisky, průhlednost (0–100 %).</p>
<ul><li>Vrstvy <b>dráhy</b> a <b>dráhy – patro 2</b> jsou vrstvy drah; patro nad sestavou se vkládá do patra 2.</li>
<li><b>+ Přidat vrstvu</b> přidá vrstvu, která může obsahovat základní desky, rámy, ostatní díly i dráhy.</li>
<li>Dvojklik na název vrstvu přejmenuje; klik na barevný čtvereček změní její barvu. Rovné a obloukové segmenty se kreslí barvou své vrstvy.</li>
<li>V zamčené vrstvě nelze díly vybrat ani posunout; kliknutí vybere základní desku pod nimi.</li>
<li>Tažením za úchyt ⋮ se mění pořadí. <b>plán</b> a <b>místnost</b> zůstávají dole a nelze je smazat.</li>
<li>Vrstvu výběru změníte v horní liště (řádek 2).</li></ul>
'''))

P.append(('m06-tracks.html', 1, 'Segmenty drah a sestavy', f'''
{fig('right_tracks.png','Sekce Dráhy v pravém panelu',260)}
<h2>Přidání dílu – nejdřív CO, potom KAM</h2>
<ol><li>Zvolte <b>Provedení</b> (1kolejné / 2kolejné), <b>Druh dílu</b> a díl.</li>
<li>Klikněte na <b>＋</b>. Volné konce se zobrazí jako zelené body.</li>
<li>Kliknutím na zelený konec díl připojíte (Enter = předvolený konec). Kliknutí do volného místa díl vloží samostatně, nad základní deskou na její horní plochu. Esc zruší.</li></ol>
<p>Po vložení zůstane panel připravený, takže můžete hned připojovat další díly.</p>
<h2>Druhy dílů</h2>
<table class="t"><tr><th>Druh</th><th>Použití</th></tr>
<tr><td>Rovný segment</td><td>Rovná dráha, délky 92 / 46 / 23 / 11,5 / 5,75 cm (H0). Některé mají odbočku (označené „s odbočkou 15°“).</td></tr>
<tr><td>Obloukový segment</td><td>Oblouky R 358 … 888 mm, 5° … 60°; dvoukolejné oblouky mají v názvu oba poloměry.</td></tr>
<tr><td>Nájezdový segment</td><td>Klín ležící na základní desce, kterým začíná stoupání (nebo končí klesání).</td></tr>
<tr><td>Výjezdový segment</td><td>Vrací stoupání do roviny; stojí na výjezdových sloupcích.</td></tr>
<tr><td>Spojovací / redukční segment, Napojovací segment</td><td>Napojení dráhy na hranu základní desky nebo přechod mezi jednou a dvěma kolejemi.</td></tr></table>
<p>Konce každého dílu mají typ (U nebo A); spojit lze jen odpovídající konce. Díly různých měřítek se nespojí.</p>
<h2>Sestava a pevný bod</h2>
<p>Spojené díly tvoří <b>sestavu</b> s vlastním názvem (např. „Hlavní trať“). První díl je <b>pevný bod</b>: drží svou výšku a sklon se měří směrem od něj. Tažením kteréhokoli dílu se posune celá sestava (Alt = jen jeho vlastní řetěz).</p>
{fig('palette.png','Paleta vybraného dílu',380)}
<h2>Paleta</h2>
<p>U vybraného dílu se objeví malá paleta: přidat stejný díl (Ctrl+D), duplikovat sestavu (Ctrl+Shift+D), smazat (Delete), otočit sestavu o −15° / +15° (R), přesný úhel, zrcadlit nahoře ↔ dole nebo vlevo ↔ vpravo, přesné hodnoty (posun a otočení), převrátit oblouk (F), zarovnání k hraně sousedního dílu, <b>Připojit k…</b>, rozpojit od předchozího dílu, rozdělit sestavu za tímto dílem, napojit k základní desce.</p>
'''))

P.append(('m07-selected.html', 1, 'Vybraný díl', f'''
<p>Kliknutím na díl dráhy ho vyberete. Sekce <b>Vybraný díl</b> (pravý panel) ukazuje jeho údaje a všechny nástroje pro díl a jeho sestavu. Stejný obsah lze otevřít jako posuvný plovoucí panel {ic('selwin')}.</p>
{figs(('right_sel_a.png','Vybraný díl – horní polovina',240),('right_sel_b.png','Vybraný díl – dolní polovina',240))}
<table class="t"><tr><th>Blok</th><th>Obsah</th></tr>
<tr><td>Záhlaví</td><td>Číslo dílu (#45), katalogové číslo a název, název sestavy, počet dílů, pevný bod, režim spojů, horní plocha Z, první sloupek, max. vzdálenost sloupků.</td></tr>
<tr><td>Sklon</td><td>Platí pro, Sklon [%], Nastavit, Převzít z předchozího, Dorovnat na hladinu, Převýšení celého stoupání, Dopočítat – viz <a href="m09-slopes.html">Stoupání a rampy</a>.</td></tr>
<tr><td>Zakončení sloupků</td><td>Koncovka Z (přesah 2 mm, bez zábradlí) pro poslední sloupek dílu.</td></tr>
<tr><td>Spojení konců</td><td>Osy konců – spojit sestavy; Spojit volné konce…; zámky výšky a polohy – viz <a href="m11-connect.html">Spojování drah</a>.</td></tr>
<tr><td>Podloží</td><td>Podloží pod sestavou zapnout / vypnout a rezerva rovného podloží.</td></tr>
<tr><td>Sestava</td><td>Režim spojů (typový sloupek ve spoji, nebo slepený spoj), Obrátit směr, Obrátit sklon, Zarovnat k základním deskám, Přidat patro nad sestavu.</td></tr>
<tr><td>Nájezdový segment (pevný bod)</td><td>Spodní plocha nájezdového segmentu Z a volba základní desky, na které leží; Smazat sestavu.</td></tr>
<tr><td>Sloupky úseku</td><td>Seznam sloupků podle typu; kliknutí je zvýrazní ve výkresu.</td></tr></table>
{fig('selwin.png','Plovoucí panel „Vybraný díl“ – může zůstat otevřený vedle výkresu',300)}
{note('Shift+klik přidá díly do výběru. Při více vybraných dílech změní „Platí pro → vybrané díly“ všechny najednou.')}
'''))

P.append(('m08-struts.html', 1, 'Sloupky', f'''
<p>Sloupky umísťuje program. Stojí jen na základních deskách (nebo na podlaze, pokud celá sestava stojí na podlaze) a každý sloupek je typový díl z katalogu.</p>
<ul><li><b>Základní sloupky S1–S12</b>: pro H0 / Märklin 27,2 … 128 mm po krocích asi 9,2 mm.</li>
<li><b>Nástavec SR</b>: přidá 110 mm (H0 / Märklin). Popisek <code>S6+2SR</code> znamená S6 se dvěma nástavci; <code>+3</code> na konci znamená tři podložky 1 mm.</li>
<li><b>Výjezdové sloupky SE360 / SE540</b> stojí pod výjezdovým segmentem.</li>
<li><b>Koncovka Z</b> zakončí sloupek bez přesahu zábradlí.</li></ul>
{fig('zoom_ramp.png','Popisky sloupků pod Rampou a Horní tratí')}
<h2>Kde sloupky stojí</h2>
<p>V každém spoji dílů a na dlouhých dílech i uprostřed, aby vzdálenost nepřekročila max. vzdálenost sloupků (H0 [[SP:H0]] cm, TT [[SP:TT]] cm, N [[SP:N]] cm – polovina nejdelšího rovného segmentu; v režimu Expert lze změnit). Ve stoupání stojí sloupky tam, kde výška dráhy odpovídá hladině sloupku. Když žádný typový sloupek nesedí, popisek je červený a seznam Kontroly řekne proč (např. „Výška … neodpovídá žádnému sloupku“, „zvyšte stoupání aspoň na …“).</p>
<h2>Hladiny sloupků a výška dráhy</h2>
<p>Rovná dráha musí ležet ve výšce, kterou sloupek dosáhne: horní plocha základní desky + sloupek + 5 mm segment. V ukázce leží Hlavní trať v 72,0 + 2,72 + 0,5 = 75,2 cm (S1). Pro přesné dosednutí na hladinu použijte <b>Dorovnat na hladinu</b> nebo klikací hladiny pod blokem Sklon.</p>
<p>Hotová Rondela má vlastní sloupky; podložky se pod ně nikdy nedávají.</p>
'''))

P.append(('m09-slopes.html', 1, 'Stoupání, rampy a zlomy', f'''
<h2>Rampa a výjezd</h2>
<p>Stoupání začíná <b>nájezdovým segmentem</b> ležícím na základní desce. Díly za ním dostanou sklon. <b>Výjezdový segment</b> vrátí stoupání do roviny. V ukázce je Rampa: nájezdový segment → 2,95 % → výjezdový segment.</p>
{fig('zoom_ramp.png','Rampa v ukázce: výkres ukazuje sklon každého dílu, zlomy (∧ konvexní, ∨ konkávní) a převýšení stoupání')}
<h2>Blok Sklon (Vybraný díl)</h2>
<ul><li><b>Sklon [%]</b> od −5 do +5: + stoupá, − klesá. Text říká, ke kterému konci („kladný stoupá směrem k #49“); ⇄ směr obrátí.</li>
<li><b>Platí pro</b>: jen tento díl (výchozí) · tento díl a navazující směrem k jednomu konci · vybrané díly · celou šikmou část · všechny šikmé části sestavy. Pak klikněte na <b>Nastavit</b>.</li>
<li><b>Převzít z předchozího</b> zkopíruje sklon předchozího dílu.</li>
<li><b>Dorovnat na hladinu</b> doladí sklon tak, aby horní konec šikmé části ležel přesně na hladině sloupku.</li>
<li><b>Převýšení celého stoupání [mm]</b> + <b>Dopočítat</b>: program najde sklon pro zadané převýšení. Pod tím vidíte převýšení, která končí přesně na celých hladinách sloupků – klikněte na jedno.</li>
<li><b>Zarovnat k základním deskám</b> (blok Sestava): nájezdový segment na spodní základní desku, výjezdový segment na horní; sklon se dopočítá.</li>
<li><b>Obrátit sklon</b>: stoupání se změní na klesání; pevný bod zůstává.</li></ul>
<h2>Zlomy</h2>
<p>Kde se mezi dvěma díly mění sklon, je zlom. Ve standardním režimu smí být konvexní zlom (∧) nejvýše 1 % a konkávní zlom (∨) nejvýše 2 %. Konkávní zlom mezi 1 % a 2 % je informace (NEM 101: kolejivo položte podle doporučení výrobce a spoj dobře podepřete). Větší zlomy jsou chyby. V režimu Expert nastavíte vlastní limity.</p>
{fig('kink_plan.png','Příklad chyby: sklon #45 změněný na 1,5 % – červený zlom ∧ 2,35 % a červené popisky sloupků')}
{fig('kink_checks.png','Tytéž chyby v seznamu Kontroly',260)}
<p>Opravíte je menší změnou sklonu (např. několik krátkých dílů s kroky nejvýše 1 %), tlačítkem <b>Dorovnat na hladinu</b> nebo nástrojem <b>Spojit volné konce…</b>, který přechod sestaví z katalogových dílů.</p>
<h2>Upozornění na sklon</h2>
<p>Sklon nad 3 % je upozornění. Důvody a doporučené hodnoty najdete v části 3, <a href="t02-gradients.html">Stoupání</a>.</p>
'''))

P.append(('m10-rondela.html', 1, 'Rondela', f'''
<p>Rondela je šroubovice, která v malém prostoru převede dráhu do jiné výšky. Hotová Rondela je kompaktní výrobek (stavebnice): všechny díly i sloupky jsou v balení, výšky kruhů a sklon jsou dané. Volný je jen výjezdový segment.</p>
{fig('ron_dialog.png','Dialog Vložit Rondelu',560)}
<h2>Vložení Rondely</h2>
<ol><li>Levý panel → <b>Rondela</b> → <b>◎ Vložit Rondelu…</b>.</li>
<li>Zvolte provedení (1kolejná / 2kolejná), poloměr, základní kruh (1 nebo 1,5 otáčky), počet nástavbových kruhů (0–15) a směr (po / proti směru hodinových ručiček). Půdorys a výškový diagram ukazují výsledek; pod nimi vidíte celkový počet otáček, výšku začátku výjezdu, díly, kódy výrobků a cenu.</li>
<li>Klikněte na <b>Vložit do scény</b> a pak na základní desku, kde má Rondela stát. Před kliknutím ji otočíte klávesou R.</li></ol>
{fig('ron_plan.png','Rondela v ukázce: nájezdový segment ležící na základní desce, obloukové segmenty na sloupcích s nástavci SR, výjezdový segment nahoře')}
<h2>Práce s Rondelou</h2>
<ul><li>Celá Rondela se posouvá a otáčí jako jedna sestava.</li>
<li>Z výjezdového konce pokračujete jako z kteréhokoli volného konce. V ukázce začíná u výjezdu Horní trať a stoupá dál 2,2 %.</li>
<li>Obloukový segment Rondely lze nahradit segmentem s odbočkou: vyberte ho a použijte <b>Vyměnit za segment s odbočkou</b>; <b>Vrátit obloukový segment</b> to vrátí.</li>
<li><b>Import hotové Rondely</b> a otevření programu pro návrh Rondely slouží pro Rondely navržené v samostatném programu Rondela.</li></ul>
{note('Uvnitř Rondely se dráhy kříží v malé vzdálenosti (v ukázce asi 95 mm). Tato křížení se zobrazují jako upozornění, abyste mohli zkontrolovat průjezdnou výšku; jsou daná výrobkem.','warn')}
'''))

P.append(('m11-connect.html', 1, 'Spojování drah', f'''
<h2>Napojení na hranu základní desky</h2>
<p>Dráha může končit na hraně základní desky (např. u skrytého nádraží). Použijte napojovací segment; program ho podle potřeby zkrátí nebo zkosí a nabídne varianty (přímé napojení, náklon výjezdu, jiný díl, změna sklonu nebo podložky pod sloupky SA). Když varianta nesedí, uvidíte důvod.</p>
<h2>Osy konců – spojit sestavy</h2>
<p>Tlačítko <b>Osy konců – spojit sestavy</b> (Vybraný díl → Spojení konců) zobrazí čárkované osy ze všech volných konců. Klikněte na konec sestavy, kterou chcete posunout, a pak na cílový konec: sestava se natočí a posune na cílovou osu. Další kliknutí ji posouvají po ose. Zamčené sestavy se nepohnou.</p>
<h2>Spojit volné konce…</h2>
<p>Vyberte sestavy, jejichž volné konce chcete spojit (Shift+klik), a klikněte na <b>Spojit volné konce…</b>. Okno hledá do mezery katalogové díly.</p>
{fig('joinwin.png','Okno Spojit volné konce',370)}
<ul><li>Varianty bez řezání jsou první. Max. stoupání je z pole, limity zlomů z nastavení (Expert).</li>
<li>Stávající sestavy si zachovají svůj výškový profil – smí se jen celé posunout nahoru / dolů a naklonit. Nové díly dostanou sklon v mezích zlomů.</li>
<li><b>Posun sestav v půdorysu</b> dovolí posunout a natočit vybranou sestavu (bez 📌 zámku polohy) na vhodné místo.</li>
<li>Sestavy s odbočkou nebo se zámkem se neposouvají.</li></ul>
<h2>Zámky</h2>
<p>🔒 <b>Zamknout výšku</b> a 📌 <b>Zamknout polohu</b> (pro díl nebo celou sestavu) chrání hotové dráhy: každá změna, která by zamčený díl posunula, se vrátí s hlášením. <b>Odemknout sestavu</b> zruší oba zámky.</p>
<h2>Patro nad sestavou</h2>
<p><b>Přidat patro nad sestavu</b> (blok Sestava) vytvoří kopii přesně nad ní, výš o celý počet nástavců SR. Patro sleduje sestavu pod sebou (poloha, otočení i sklon) a stojí na společných sloupcích. Vkládá se do vrstvy dráhy – patro 2.</p>
'''))

P.append(('m12-bed.html', 1, 'Podloží', f'''
<p>Podloží je pěnová podložka pod kolejivo. Je to katalogový díl jako segmenty, o 1 cm užší než segment.</p>
{fig('right_bed.png','Sekce Podloží',260)}
<h2>S podložím a bez podloží</h2>
<p>V půdorysu i ve 3D se segmenty s podložím kreslí tmavě (barva pěny), segmenty bez podloží barvou své vrstvy.</p>
{figs(('bed_on.png','Hlavní trať s podložím',470),('bed_off.png','Totéž místo bez podloží',470))}
{figs(('3d_iso.png','3D: Hlavní trať s podložím, ostatní sestavy bez',470),('3d_nobed.png','3D: všechny sestavy bez podloží',470))}
<h2>Podloží na sestavách drah</h2>
<p>V <b>Vybraný díl → Podloží</b> zaškrtávátko <b>Podloží pod sestavou …</b> zapíná podloží pro celou sestavu. Program vybere odpovídající díly podloží (např. oblouk 60° dostane dva díly podloží 30°) a přidá je do výkazu. <b>Rezerva rovného podloží [%]</b> přidá rezervu pro rovné podloží, které se řeže na délku.</p>
<h2>Podloží na základních deskách</h2>
<p>Díly podloží lze položit i přímo na základní desku (např. pro dráhy ležící na základní desce nebo uvnitř skrytého nádraží): vyberte <b>Díl podloží</b> a klikněte na <b>Vložit na základní desku</b>. Díly se přichytí ke koncům jiných dílů, k volným koncům drah s podložím a k rohům a hranám základních desek. Desku 60 × 40 cm lze použít celou nebo nařezanou (½, ⅓ nebo vlastní rozměr).</p>
<ul><li>Díly podloží mají vlastní výběr, vrstvu, výšku a Položit na… jako základní desky.</li>
<li>Kolize dílů podloží jsou modrá upozornění; díl označený <b>Bez kolize</b> se nikdy nehlásí.</li>
<li>⇋ v nabídce podloží díl převrátí.</li></ul>
'''))

P.append(('m13-moving.html', 1, 'Posun, přichytávání a skupiny', f'''
<h2>Výběr</h2>
<ul><li>Klik = výběr; Shift+klik = přidat do výběru; tažení obdélníku ve volném místě = výběr oblastí.</li>
<li>Opakované kliky na jedno místo vybírají objekty ležící pod sebou (i díly podloží).</li>
<li>{ic('selnone')} Zrušit výběr.</li></ul>
<h2>Posun a otáčení</h2>
<ul><li>Díl posunete tažením. Sestava dráhy se posouvá celá; s Alt jen její vlastní řetěz.</li>
<li>R / Shift+R otočí sestavu o +15° / −15°; <b>Přesné hodnoty</b> v paletě nastaví přesnou polohu a úhel.</li>
<li>Krok rastru {ic('grid')} posouvá po krocích (pole cm vedle).</li></ul>
<h2>Přichytávání drah</h2>
<p>Při tažení sestavy se její volné konce přichytávají k základním deskám v tomto pořadí: roh → roh, střed koncové hrany → roh nebo střed hrany základní desky, koncová hrana → hrana základní desky, nakonec rastr. Zelený kroužek ukazuje bod přichycení. Přichytávání se řídí volbou <b>Přichytávat k rohům a hranám</b> {ic('snap')}.</p>
<p>Když pustíte volný konec vedle volného konce jiné dráhy, díly se automaticky spojí (pokud sedí typy konců a měřítko). Konec se přichytí i k odbočce.</p>
<h2>Skupiny</h2>
<ul><li>Vyberte základní desky, Shift+klikem dráhu a klikněte na <b>Seskupit</b>. Sestava dráhy se do skupiny přidá vždy celá.</li>
<li>První klik na člena skupiny vybere celou skupinu; druhý klik na stejný díl vybere jen tento díl.</li>
<li>Posun, otočení nebo změna výšky základní desky ve skupině posune i její dráhy.</li>
<li><b>Rozdělit skupinu</b> zruší jen skupinu.</li></ul>
'''))

P.append(('m14-3d.html', 1, '3D pohled a měření', f'''
{fig('3d_iso.png','3D pohled (Šikmý pohled)')}
<h2>3D pohled</h2>
<ul><li>{ic('3d')} přepíná mezi půdorysem a 3D. Tlačítka: Šikmý pohled, Shora, Z boku, Zobrazit vše.</li>
<li>Otáčení levým tlačítkem myši, posun pravým (nebo Shift + levým), zvětšení kolečkem.</li>
<li>Dráhy i základní desky lze ve 3D vybírat; opakované kliky na jedno místo vybírají objekty za sebou.</li></ul>
<h2>Měření Z</h2>
<p>Zapněte {ic('mz')} a klikněte na dva díly (základní desku nebo dráhu). Program ukáže jejich horní plochy a průjezdnou výšku mezi nimi. Díly ležící na sobě mají průjezdnou výšku 0,0 cm.</p>
{fig('measurez.png','Měření Z v ukázce: Hlavní trať #1 (horní plocha 75,2 cm) a Horní trať #43 (119,0–120,0 cm)')}
<h2>Z? a 2D měření</h2>
<ul><li>{ic('zq')} <b>Z?</b>: klikněte na hranu ve výkresu – uvidíte výšku horní plochy všech objektů v tomto bodě.</li>
<li>{ic('mxy')} 2D orientační měření vzdáleností v půdorysu.</li></ul>
'''))

P.append(('m15-checks.html', 1, 'Kontroly a režim Expert', f'''
{fig('left_checks.png','Kontroly ukázkového kolejiště (rozbalené)',260)}
<h2>Kontroly</h2>
<p>Sekce <b>Kontroly</b> (levý panel, poslední) obsahuje:</p>
<ul><li><span class="dot red"></span><b>Chyby</b> (červeně) – takto kolejiště postavit nelze: sloupek, který nesedí, kolize, zlom nad limit, sloupek bez základní desky, …</li>
<li><span class="dot blue"></span><b>Upozornění</b> (modře) – zkontrolujte: křížení (průjezdná výška), sklon nad 3 %, S-oblouk bez rovného úseku, kolize podloží, …</li>
<li><span class="dot grey"></span><b>Informace</b> (šedě) – např. konkávní zlom mezi 1 a 2 %, poznámky k hotové Rondele.</li></ul>
<p>Hlášení jsou seskupená podle sestav. Kliknutí na hlášení zvýrazní díly ve výkresu; číslo v nadpisu sekce ukazuje počet. <b>Rozbalit</b> ukáže všechna hlášení. Pravidla ke každému hlášení najdete v části 3, <a href="t07-checks.html">Pravidla v programu</a>.</p>
<h2>Režim Expert</h2>
{fig('right_expert.png','Zapnutý režim Expert',260)}
<ul><li><b>Největší konvexní / konkávní zlom sklonu [%]</b>: vlastní limity (konvexní 0,5–2 %, konkávní 0,5–5 %).</li>
<li><b>Tlumicí podložka I-Track</b> a <b>Kolejivo</b> s podložím / bez podloží s jeho výškou nad podkladem – průjezdná výška se pak počítá přesně.</li>
<li><b>Max. vzdálenost sloupků [cm]</b> pro každé měřítko (výchozí = polovina nejdelšího rovného segmentu).</li>
<li><b>Trolejové vedení</b> (profil NEM 102 HL5) zvýší potřebnou průjezdnou výšku.</li>
<li>Povolené jsou zkrácené typové segmenty (✂) a podložky pod sloupky.</li>
<li><b>Obnovit výchozí</b>; <b>Použít jako výchozí</b> si nastavení zapamatuje v prohlížeči pro nové scény.</li></ul>
'''))

P.append(('m16-bill.html', 1, 'Výkaz dílů, poznámky a tisk', f'''
{fig('bill.png','Výkaz dílů ukázkového kolejiště')}
<h2>Výkaz dílů</h2>
<p><b>Výkaz dílů</b> (záhlaví) ukazuje jeden společný seznam: základní desky, rámy a ostatní díly, segmenty drah, sloupky a sady sloupků, koncovky Z, podloží a hotové Rondely. Množství se zaokrouhluje na celá balení; sloupce ukazují použité kusy, kusy v balení, balení k objednání, zbývající kusy a ceny. Řádky s problémem ukazují čísla chyb (⚠ 1, 2). Seznam lze exportovat do CSV a vytisknout; <b>Načíst ceník</b> načte vlastní ceny. V češtině jsou ceny v Kč, v ostatních jazycích v €.</p>
<h2>Poznámky</h2>
{fig('left_notes.png','Sekce Poznámky',260)}
<p><b>💬 Poznámka</b>: klikněte na objekt (základní deska, rám, díl dráhy) nebo na volné místo a napište text. Poznámky jsou žluté číslované bubliny, které se posouvají se svým objektem. Lze je zobrazit ve výkazu, v CSV i v tisku.</p>
<h2>Tisk</h2>
{fig('print.png','Dialog Tisk',450)}
<ul><li><b>Plán s rastrem</b>: písmena a čísla označují čtverce 10 × 10 cm, A1 je levý dolní roh.</li>
<li><b>Výřez (detail)</b>: natáhněte obdélník – vytiskne se ve větším měřítku se stejnými názvy rastru.</li>
<li><b>Výkaz dílů</b>, papír A4 / A3, rastr 10 / 5 / 1 cm, místnost a podklad plánu, ceny, poznámky.</li>
<li><b>Kontrola projektu</b>: stránka se všemi chybami a upozorněními, očíslovanými stejně jako ve výkazu.</li></ul>
{note('V tiskovém dialogu prohlížeče nastavte měřítko 100 % (ne „Přizpůsobit stránce“), jinak měřítko plánu nebude přesné.','warn')}
'''))

P.append(('m17-files.html', 1, 'Soubory projektu, zpět a zkratky', f'''
<h2>Projekt</h2>
<ul><li>{ic('save')} <b>Uložit</b> uloží celý projekt (základní desky, dráhy, vrstvy, skupiny, poznámky, nastavení) do souboru <code>.itrack</code>; {ic('load')} <b>Načíst</b> ho otevře.</li>
<li>{ic('expasm')} / {ic('impasm')} export / import jedné sestavy dráhy.</li>
<li>Program průběžně ukládá rozpracovanou práci v prohlížeči a při dalším otevření nabídne její obnovení.</li>
<li>Starší soubory projektů se v nové verzi otevřou.</li></ul>
<h2>Klávesové zkratky</h2>
<table class="t"><tr><th>Klávesy</th><th>Akce</th></tr>
<tr><td>Ctrl+Z / Ctrl+Y</td><td>Zpět / Dopředu</td></tr>
<tr><td>Delete</td><td>Smazat výběr</td></tr>
<tr><td>Ctrl+D</td><td>Přidat stejný díl dráhy (připojí se na volný konec)</td></tr>
<tr><td>Ctrl+Shift+D</td><td>Duplikovat sestavu</td></tr>
<tr><td>R / Shift+R</td><td>Otočit sestavu o +15° / −15°</td></tr>
<tr><td>F</td><td>Převrátit oblouk</td></tr>
<tr><td>Alt+Z</td><td>Položit na…</td></tr>
<tr><td>Enter</td><td>Připojit na předvolený volný konec / vložit díl</td></tr>
<tr><td>Esc</td><td>Zrušit aktuální příkaz</td></tr>
<tr><td>Shift + klik</td><td>Přidat do výběru</td></tr>
<tr><td>Alt + tažení</td><td>Posunout jen vlastní řetěz sestavy</td></tr></table>
'''))

# ---------------- Část 3 ----------------
P.append(('t01-scales.html', 2, 'Měřítka a sady sloupků', '''
<p>Díly I-Track existují pro čtyři měřítka. Měřítko se volí v horní liště; díly různých měřítek se nikdy nespojí.</p>
<table class="t"><tr><th>Měřítko</th><th>Rozchod G</th><th>Základní sloupky S1 … S12</th><th>Nástavec SR</th><th>Výjezdové sloupky</th><th>Max. vzdálenost sloupků</th></tr>
<tr><td>H0, Märklin</td><td>16,5 mm</td><td>27,2 … 128,0 mm (krok ≈ 9,2)</td><td>110 mm</td><td>SE360 136,6 / 140, SE540 191,6 / 195 mm</td><td>[[SP:H0]] cm</td></tr>
<tr><td>TT</td><td>12,0 mm</td><td>15,9 … 81,0 mm (krok ≈ 5,9)</td><td>71 mm</td><td>SE360 88,5, SE540 124 mm</td><td>[[SP:TT]] cm</td></tr>
<tr><td>N</td><td>9,0 mm</td><td>12,4 … 60,5 mm (krok ≈ 4,4)</td><td>52,5 mm</td><td>SE360 65,8, SE540 92 mm</td><td>[[SP:N]] cm</td></tr></table>
<p>Možné výšky sloupků jsou tedy S<sub>n</sub> + k · SR. Výška sloupku, která se od takové hladiny liší o více než 0,3 mm, je chyba (v režimu Expert ji lze vyrovnat podložkami 1 mm).</p>
<p>Výška dráhy nad základní deskou: horní plocha dráhy = horní plocha základní desky + sloupek + segment (5 mm).</p>
<h2>Kolejiva</h2>
<p>Segmenty nesou kolejivo stejného měřítka, např. H0 Roco Line, Märklin C, TT Tillig, N Fleischmann. Spoje kolejnic nemusí ležet přesně na spojích segmentů; délka kolejiva má být jen přibližně stejná jako délka segmentů (na 1–2 mm nezáleží).</p>
'''))

P.append(('t02-gradients.html', 2, 'Stoupání', '''
<p>Stoupání = převýšení ÷ vodorovná délka, zapisuje se v % (1 % = 10 mm na 1 m), v ‰ nebo jako 1 : n. Hlavním zdrojem je NEM 101 „Neigungen und Neigungswechsel“ (MOROP, 2025).</p>
<h2>Doporučená největší stoupání – NEM 101, tabulka 1</h2>
<table class="t"><tr><th>Trať</th><th>Normální rozchod</th><th>Úzký rozchod</th></tr>
<tr><td>Vedlejší trať</td><td>3,0 % (1 : 33)</td><td>4,0 % (1 : 25)</td></tr>
<tr><td>Hlavní trať</td><td>2,5 % (1 : 40)</td><td>3,3 % (1 : 30)</td></tr>
<tr><td>Staniční koleje</td><td>0,4 % (1 : 250)</td><td>0,5 % (1 : 200)</td></tr></table>
<ul><li>Limity stoupání existují proto, aby plánované vlaky vyjely; bezpečnost proti vykolejení přímo neovlivňují. Vyzkoušejte s vlastními vozidly.</li>
<li>Staniční koleje: stojící vozidla se nesmí rozjet – nebo má být kolej vodorovná.</li>
<li>Märklin: největší stoupání 3 % bez ohledu na měřítko; do 5 % jen pro krátké vlaky vedlejších tratí s asi 3–5 dvounápravovými vozy (Märklin Technik-Tipp 412).</li></ul>
<h2>Stoupání v oblouku</h2>
<p>Oblouk ve stoupání přidává zátěž. NEM 101, Märklin i NMRA RP-10 doporučují v těsných obloucích limity nevyčerpat (bez čísel). Orientační pravidlo (komunitní zdroj, ne norma): přídavný odpor v H0 ≈ 32 ÷ R (R v palcích) jako přidané stoupání v %.</p>
<h2>Délka rampy pro danou výšku</h2>
<p>Délka = výška ÷ stoupání. Příklad Märklin H0: 75 mm při 3 % potřebuje nejméně 2,5 m, s plynulým začátkem a koncem asi 2,9 m.</p>
<h2>V programu</h2>
<p>Pole sklonu −5 … +5 %. Sklon nad 3 % je modré upozornění. Hotová Rondela má svůj pevný sklon (např. 4,89 % pro R 358).</p>
'''))

P.append(('t03-vertical.html', 2, 'Změny sklonu a zakružovací oblouky', '''
<p>Kde se setkají dva sklony, mění se sklon; rozdíl je lom sklonu Δi. <b>Vrchol (konvexní, ∧)</b> se ohýbá přes hřbet (např. stoupání → rovina), <b>údolí (konkávní, ∨)</b> do prohlubně (rovina → stoupání).</p>
<h2>NEM 101</h2>
<p>Lom pod 1 % zakružovací oblouk nepotřebuje. Od 1 % se musí zaoblit poloměrem nejméně 300 · G (doporučeno 500 · G na vedlejších tratích, 700 · G na hlavních tratích), aby se kola nezvedla nad svou odpruženou vůli.</p>
<table class="t"><tr><th>Δi</th><th>Minimum (300·G)</th><th>Vedlejší trať (500·G)</th><th>Hlavní trať (700·G)</th></tr>
<tr><td>2 %</td><td>6 · G</td><td>10 · G</td><td>14 · G</td></tr>
<tr><td>2,5 %</td><td>7,5 · G</td><td>12,5 · G</td><td>17,5 · G</td></tr>
<tr><td>4 %</td><td>12 · G</td><td>20 · G</td><td>28 · G</td></tr></table>
<p>Δi: rovina ↔ stoupání = samotné stoupání; nahoru → dolů na vrcholu = součet obou; stejný směr = rozdíl. Délka zakružovacího oblouku L = r<sub>a</sub> · Δi, tečna T ≈ L / 2.</p>
<h2>Délka zakružovacího oblouku (mm) – minimum / vedlejší / hlavní trať</h2>
<table class="t"><tr><th>Δi</th><th>H0 / Märklin</th><th>TT</th><th>N</th></tr>
<tr><td>1 %*</td><td>49,5 / 82,5 / 115,5</td><td>36 / 60 / 84</td><td>27 / 45 / 63</td></tr>
<tr><td>2 %</td><td>99 / 165 / 231</td><td>72 / 120 / 168</td><td>54 / 90 / 126</td></tr>
<tr><td>2,5 %</td><td>123,8 / 206,3 / 288,8</td><td>90 / 150 / 210</td><td>67,5 / 112,5 / 157,5</td></tr>
<tr><td>3 %*</td><td>148,5 / 247,5 / 346,5</td><td>108 / 180 / 252</td><td>81 / 135 / 189</td></tr>
<tr><td>4 %</td><td>198 / 330 / 462</td><td>144 / 240 / 336</td><td>108 / 180 / 252</td></tr>
<tr><td>5 %*</td><td>247,5 / 412,5 / 577,5</td><td>180 / 300 / 420</td><td>135 / 225 / 315</td></tr></table>
<p class="small">* interpolováno nebo extrapolováno, což NEM 101 dovoluje. Poloměr zakružovacího oblouku: H0 4 950 / 8 250 / 11 550 mm, TT 3 600 / 6 000 / 8 400 mm, N 2 700 / 4 500 / 6 300 mm.</p>
<h2>Stavba zakružovacího oblouku</h2>
<ol><li>Nejlépe: jedna ohebná deska podloží, která se prohne do oblouku a za oběma konci pokračuje rovně.</li>
<li>U dílového kolejiva: několik zlomů, každý mění sklon nejvýše o 1 %, mezi nimi rovné úseky nejméně 6 · G (lépe 10 · G): H0 99 / 165 mm, TT 72 / 120 mm, N 54 / 90 mm.</li>
<li>Příklad Märklin H0: díl 1 s 1 %, díl 2 s 2 %, od dílu 3 dál 3 %.</li></ol>
<p>Další zdroje: NMRA RP-10 žádá dlouhé plynulé přechody (prudké změny vedou k zadírání spřáhel, dosednutí pluhů a zvedání kol); Model Railroader: přechod má být aspoň 1½ × nejdelší vozidlo; spoje kolejnic ani podloží nedávejte do míst změny sklonu.</p>
<h2>V programu</h2>
<p>Segmenty I-Track jsou tuhé, změna sklonu je tedy zlom ve spoji. Standard: konvexní zlom ≤ 1 % (tolerance 1,1 %), konkávní zlom ≤ 2 % (tolerance 2,1 %), konkávní 1–2 % = informace. Expert: konvexní 0,5–2 %, konkávní 0,5–5 %. Větší změny sestavte z krátkých dílů s kroky ≤ 1 % (jako NEM 101 bod 2) – <b>Spojit volné konce…</b> to udělá automaticky.</p>
'''))

P.append(('t04-clearance.html', 2, 'Průjezdná výška a výšky', '''
<p>NEM 102 (závazná norma, 2019) určuje volnou výšku nad temenem kolejnice:</p>
<table class="t"><tr><th>Měřítko</th><th>Rozchod</th><th>HL4 – bez trolejového vedení</th><th>HL5 – s trolejovým vedením</th></tr>
<tr><td>H0 / Märklin</td><td>16,5</td><td>57 mm</td><td>65 mm</td></tr>
<tr><td>TT</td><td>12,0</td><td>41 mm</td><td>48 mm</td></tr>
<tr><td>N</td><td>9,0</td><td>31 mm</td><td>37 mm</td></tr></table>
<p>Dráha křížící nahoře musí tento prostor nechat volný a k tomu tloušťku vlastní konstrukce. HL5 platí pro jednoduché trolejové vedení; mosty a tunely potřebují HL5 plus konstrukční výšku trolejového vedení. NEM 103 rozšiřuje profil v obloucích, NEM 105 určuje profily tunelů.</p>
<h2>Praxe Märklin H0 (Technik-Tipp 412)</h2>
<table class="t"><tr><th>Měřeno</th><th>Pára / diesel</th><th>S trolejovým vedením</th></tr>
<tr><td>Temeno kolejnice → spodek mostu</td><td>asi 60 mm</td><td>asi 90 mm</td></tr>
<tr><td>Volná výška včetně kolejiva</td><td>nejméně asi 75 mm</td><td>nejméně 105 mm</td></tr></table>
<p>Pro křížení jiné dráhy při 3 % potřebujete asi 3–3,5 m rampy. Zkrátit ji lze tak, že jedna dráha stoupá a druhá klesá.</p>
<h2>V programu</h2>
<p>Každé křížení je modré upozornění s vypočtenou výškou konstrukce: rozdíl horních ploch − segment (5 mm) − žebro (10 mm). Potřebná hodnota je profil NEM 102 + tlumicí podložka + kolejivo (bez / s podložím); režim Expert ji spočítá přesně pro váš typ kolejiva a s trolejovým vedením. Dráhy ve stejné výšce, které se překrývají, jsou kolize (chyba).</p>
'''))

P.append(('t05-geometry.html', 2, 'Geometrie trati: S-oblouky, osové vzdálenosti, poloměry', '''
<h2>S-oblouk (protisměrné oblouky)</h2>
<p>Dva oblouky zatáčející opačně hned za sebou tlačí spřáhla dvou vozů do stran proti sobě. NMRA RP-10: vložte mezi ně rovný úsek aspoň tak dlouhý jako nejdelší vůz. NEM 111 žádá přechodnice nebo mezipřímou delší než nejdelší vozidlo.</p>
<p><b>V programu</b> (modré upozornění „S-oblouk“): rovný úsek mezi dvěma opačnými oblouky má být aspoň jedna délka vozu – H0 / Märklin 240 mm, TT 175 mm, N 131 mm (240 mm přepočteno rozchodem). Oblouky s poloměrem 600 mm (H0) a větším se nekontrolují. Kontrola sleduje koleje: jednu osu u jednokolejného segmentu, dvě koleje u dvoukolejného. Výkres ukazuje popisek „S … mm“ (délka rovného úseku).</p>
<h2>Osová vzdálenost kolejí – NEM 112 (2024)</h2>
<p>Rovná kolej, širá trať: N 25, TT 34, H0 46 mm; ve stanicích N 28, TT 38, H0 52 mm. V obloucích roste vzdálenost s menším poloměrem a delšími vozidly (skupiny A / B / C podle NEM 301), např. H0: R 400 → 53 / 59 mm, R 500 → 50 / 55 / 59 mm, R 600 → 48 / 52 / 55 mm, R 800 → 46 / 48 / 50 mm, od R 1200 46 mm; TT: R 350 → 36 / 40 / 43 mm, R 500 → 34 / 36 / 38 mm.</p>
<p>Dvoukolejné segmenty I-Track mají osovou vzdálenost obou kolejí zabudovanou (H0 R 358 / 419,6 = 61,6 mm), takže ji nemusíte kontrolovat sami.</p>
<h2>Poloměry segmentů (H0)</h2>
<p>Obloukové segmenty R 358, 419,6, 481,2, 542,8, 604,4 mm (30° / 60°), R 826,4 a 888 mm (15°), malé korekce 5°. Kroky po 61,6 mm odpovídají osové vzdálenosti dvoukolejných dílů, takže oblouky různých poloměrů mohou ležet vedle sebe.</p>
'''))

P.append(('t06-struts.html', 2, 'Sloupky, tolerance a spoje', '''
<table class="t"><tr><th>Pravidlo</th><th>Hodnota</th></tr>
<tr><td>Výška sloupku vůči hladině sloupků</td><td>tolerance 0,3 mm; víc = chyba (Expert: podložky 1 mm)</td></tr>
<tr><td>Max. vzdálenost sloupků</td><td>polovina nejdelšího rovného segmentu: H0 / Märklin [[SP:H0]] cm, TT [[SP:TT]] cm, N [[SP:N]] cm (Expert: vlastní hodnota)</td></tr>
<tr><td>Sloupky ve stoupání</td><td>hladiny sloupků musí ležet blíž než max. vzdálenost; jinak „zvyšte stoupání aspoň na …“ (H0: asi 2 % při [[SP:H0]] cm)</td></tr>
<tr><td>Sloupek na spoji dvou základních desek</td><td>podepřený jen tehdy, mají-li obě základní desky přesně stejnou výšku horní plochy</td></tr>
<tr><td>Sloupek bez základní desky</td><td>chyba, pokud celá sestava nestojí na podlaze</td></tr>
<tr><td>Dva sloupky blíž než velikost patky</td><td>sloučí se do jednoho</td></tr>
<tr><td>Režim spojů</td><td>typový sloupek ve spoji (důsledně) nebo slepený spoj (sloupky i mimo spoje)</td></tr>
<tr><td>Zámek výšky / polohy</td><td>změny nad 0,05 mm se vrátí</td></tr>
<tr><td>Konce dílů</td><td>typ U nebo A; spojí se jen odpovídající typy; jen díly stejného měřítka</td></tr>
<tr><td>Spoje kolejnic</td><td>nemusí ležet na spojích segmentů; délka kolejiva ≈ délka segmentu (± 1–2 mm)</td></tr></table>
'''))

P.append(('t07-checks.html', 2, 'Pravidla v programu (přehled)', '''
<table class="t"><tr><th>Kontrola</th><th>Úroveň</th><th>Pravidlo</th></tr>
<tr><td>Výška sloupku</td><td class="e">chyba</td><td>žádný typový sloupek (S + SR, ± 0,3 mm)</td></tr>
<tr><td>Sloupek bez základní desky</td><td class="e">chyba</td><td>patka není na základní desce (podlaha jen u sestav na podlaze)</td></tr>
<tr><td>Kolize</td><td class="e">chyba</td><td>dráha × dráha ve stejné výšce, dráha nebo sloupek × základní deska, základní deska × základní deska</td></tr>
<tr><td>Konvexní zlom</td><td class="e">chyba</td><td>&gt; 1 % (tolerance 1,1 %); Expert: vlastní limit</td></tr>
<tr><td>Konkávní zlom</td><td class="e">chyba</td><td>&gt; 2 % (tolerance 2,1 %); Expert: vlastní limit</td></tr>
<tr><td>Konkávní zlom 1–2 %</td><td class="i">informace</td><td>NEM 101: kolejivo položte podle doporučení výrobce, spoj podepřete</td></tr>
<tr><td>Křížení</td><td class="w">upozornění</td><td>zkontrolujte průjezdnou výšku (NEM 102 + podložka + kolejivo)</td></tr>
<tr><td>Sklon</td><td class="w">upozornění</td><td>nad 3 %</td></tr>
<tr><td>S-oblouk</td><td class="w">upozornění</td><td>rovný úsek mezi opačnými oblouky kratší než jeden vůz (H0 240 mm)</td></tr>
<tr><td>Kolize podloží</td><td class="w">upozornění</td><td>díl podloží přes jiný díl (ne při „Bez kolize“)</td></tr>
<tr><td>Hotová Rondela</td><td class="i">informace</td><td>stavebnice: díly, sloupky i sklon jsou dané</td></tr>
<tr><td>Kontrola projektu</td><td>tisková stránka</td><td>všechny chyby a upozornění, díly mimo pracovní plochu, chybějící ceny, nepodepřené základní desky</td></tr></table>
'''))

P.append(('t08-sources.html', 2, 'Zdroje', '''
<ul><li>NEM 101 – Neigungen und Neigungswechsel, vydání 2025 (MOROP)</li>
<li>NEM 102 – Umgrenzung des lichten Raumes bei gerader Gleisführung, vydání 2019 (MOROP)</li>
<li>NEM 103, NEM 105 – profily v obloucích, profily tunelů (MOROP)</li>
<li>NEM 111 – Kleinste Bogenradien, vydání 2016 (MOROP)</li>
<li>NEM 112 – Gleisabstände, vydání 2024 (MOROP)</li>
<li>NEM 301 – skupiny vozidel (MOROP)</li>
<li>Märklin Technik-Tipp 412 – Gestaltung von Auffahrten und Brücken</li>
<li>NMRA RP-10 – Trackage General, červenec 2012</li>
<li>Model Railroader – Ask MR: přechod ze stoupání do roviny</li>
<li>NPTEL – délka zakružovacího oblouku</li>
<li>Orientační pravidlo odporu v oblouku 32/R (komunitní zdroj, ne norma)</li></ul>
<p class="small">Hodnoty označené jako vypočtené jsou prostý výpočet podle uvedených vzorců s rozchodem daného měřítka.</p>
'''))
