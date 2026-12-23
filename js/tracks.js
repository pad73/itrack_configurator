/* I-Track Configurator – js/tracks.js (krok 105). Soubor patří k index.html stejné verze. */
(window.ITRACK_PARTS=window.ITRACK_PARTS||{})["js/tracks.js"]=105;
(()=>{
'use strict';
const T=TrackCore,$=id=>document.getElementById({plan2d:'workspace',stage:'dr-stage',toggle3D:'toggle3D'}[id]||('dr-'+id)),SVGNS='http://www.w3.org/2000/svg';
const data={parts:[],byCode:new Map(),params:{},prices:new Map(),warnings:[]};
let scene=T.createScene();
let sel=null;let kbSegHi=-1;/* KROK 75 */const KB_SW_KEY='itrack.selwin.v1';let kbSW=null,kbSWTimer=null,kbSWQueued=false;/* KROK 73 */let bedMode=null,kbBedGhostEl=null;/* KROK 69 */let bedSel=new Set(),kbLastClickBed=null,tbBed=null,tbBeds=[];/* KROK 62: výběr kusů podloží */            // {kind:'seg'|'box', id}
/* KROK 86 */let kbGradeRef=new Map(),kbGradeScope=null;let multi=new Set();     // další vybrané segmenty (Shift + klik)
let mode=null;           // {kind:'place', code} | {kind:'attach', segId}
let prefPort=null;       // předvybraný volný konec {seg,port}
let result=null,colls=[];
let view={x:-500,y:-800,w:3000,h:1800};
let undoStack=[];
const COLOR_CUT='#f4a99a';   // standardní díl zkrácený na míru (režim Expert)
const COLORS={segment_rov:'#e7c985',segment_obl:'#e7c985',segment_naj:'#b9d7e8',segment_vyj:'#c7ddb0',segment_spoj:'#d7b4dd',segment_napoj:'#aac4db'};
// KROK 50: rovné a obloukové segmenty mají barvu své vrstvy drah; nájezd, výjezd, spojovací, napojovací a zkrácené díly si nechávají signální barvu
const segColor=gm=>gm.s.cut?.piece?COLOR_CUT:(gm.part.typ==='segment_rov'||gm.part.typ==='segment_obl')?(/^#[0-9a-f]{6}$/i.test(segLayer(gm.s)?.color||'')?segLayer(gm.s).color:COLORS[gm.part.typ]):(COLORS[gm.part.typ]||'#dddddd');
const FMT_NF=new Map(); // KROK 43: Intl.NumberFormat se vytvoří jednou pro jazyk a počet desetin (stejný výstup jako toLocaleString)
const fmt=(n,d=1)=>{if(n==null||!Number.isFinite(n))return '–';const loc=__kbLocale(),k=loc+'|'+d;let f=FMT_NF.get(k);if(!f){f=new Intl.NumberFormat(loc,{minimumFractionDigits:d,maximumFractionDigits:d});FMT_NF.set(k,f);}return f.format(n);};
const cm=mm=>fmt(mm/10,1);

/* ---------- zprávy ---------- */
let toastTimer;
function toast(text,err=false,ms=3500){const t=$('toast');t.textContent=text;t.classList.toggle('err',err);t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),ms);}
function banner(text){const b=$('banner');b.hidden=!text;b.textContent=text||'';}

/* ---------- data ---------- */
function kbExcelErrors(text){/* KROK 70: chybové hodnoty Excelu v CSV (např. „-U“ uložené jako vzorec → #NÁZEV?) */const out=[];String(text).replace(/^\ufeff/,'').split(/\r?\n/).forEach((l,i)=>{if(!i)return;const f=l.split(';');if(f.some(v=>/^#(NÁZEV|NAME|ODKAZ|REF|HODNOTA|VALUE|N\/A|NENÍ_K_DISPOZICI|DĚLENÍ_NULOU|DIV\/0)[?!]?/i.test(v.trim())))out.push(f[4]||('řádek '+(i+1)));});return out;}
function installParts(text,name){{const bad=kbExcelErrors(text);if(bad.length)setTimeout(()=>toast(__kbLT("Databáze dílů je poškozená Excelem – chybové hodnoty (#NÁZEV? apod.) u {0} dílů: {1}. Hodnoty začínající znaménkem minus (např. -U, -A) musí být v Excelu uložené jako text (apostrof na začátku).",[bad.length,bad.slice(0,12).join(', ')+(bad.length>12?'…':'')]),true,15000),300);}const r=T.readParts(text);data.parts=r.parts;data.byCode=new Map(r.parts.map(p=>[p.code,p]));data.partsWarnings=r.warnings;kbStat('stParts',"Databáze dílů: {0} položek ({1})",[r.parts.length,name]);fillScales();fillParts();refresh();kbLoadShapes();}
// KROK 31: tvary dílů z DXF (data/shapes/<katalogové číslo>.dxf) – načtou se po databázi dílů; do načtení se díl kreslí podle katalogu
async function kbLoadShapes(){const list=data.parts.filter(p=>p.shape==='dxf'&&!p.dxf);if(!list.length)return;
  const widths=(sc,bed)=>data.parts.filter(q=>(bed?['bed_rov','bed_obl']:['segment_rov','segment_obl']).includes(q.typ)&&q.scale===sc&&q.shape!=='dxf'&&q.width>0).map(q=>Math.round(q.width*100)/100);/* KROK 56: podloží odbočky má užší konce */const bad=[];
  const one=async p=>{try{let r=null;for(const u of ['data/shapes/','shapes/'])for(const ext of ['.dxf','.dxf.txt']){if(r&&r.ok)break;try{r=await fetch(u+encodeURIComponent(p.code)+ext,{cache:'no-store'});}catch(e){r=null;}} // KROK 32: server nemusí .dxf vydávat – i .dxf.txt jako u desek
      if(!r||!r.ok)throw Error(__kbL("soubor DXF nenalezen"));const isBed=/^bed_/.test(p.typ),ref=isBed?data.parts.find(q=>q.scale===p.scale&&q.shape==='dxf'&&!/^bed_/.test(q.typ)&&q.dxf&&String(q.code).replace(/y$/i,m=>'b'+m).toLowerCase()===String(p.code).toLowerCase()):null;const res=T.attachDxf(p,T.dxfShape(await r.text()),widths(p.scale,isBed),ref);if(res.error)throw Error(res.error);
      if(res.err>1)bad.push(__kbLT("{0}: tvar DXF se od katalogu liší o {1} mm",[p.code,fmt(res.err,1)]));}
    catch(e){bad.push(p.code+': '+e.message);}};
  /* KROK 56: nejdřív segmenty, potom podloží odboček (natočí se podle svého segmentu) */await Promise.all(list.filter(p=>!/^bed_/.test(p.typ)).map(one));await Promise.all(list.filter(p=>/^bed_/.test(p.typ)).map(one));
  if(bad.length){data.partsWarnings=[...(data.partsWarnings||[]),...bad];toast(__kbL("Tvary DXF: ")+bad.join(' · '),true,8000);}refresh();}
function installRondela(text,name){const r=T.readScaleParams(text);data.params=r.params;data.paramWarnings=r.warnings;data.rondelas=r.catalog;$('stRondela').textContent=__kbLT("Parametry Rondel: {0} ({1})",[Object.keys(r.params).join(', '),name]);refresh();}
function kbStat(id,k,a){const e=$(id);if(!e)return;e.dataset.kbK=k;e.dataset.kbA=JSON.stringify(a);e.textContent=__kbLT(k,a);}/* KROK 88: stavové texty se přeloží i po přepnutí jazyka */
function installPrices(text,name,merge){const m=T.readPrices(text);if(!merge)data.prices=new Map();for(const [k,v] of m)data.prices.set(k,v);kbStat('stPrice',"Ceník: {0} položek ({1})",[data.prices.size,name]);}
async function loadHosted(){
  if(location.protocol==='file:'){toast(__kbL("Spuštěno ze souboru: data načtěte kliknutím na stavové řádky vpravo nahoře."),false,7000);return;}
  // Data hledáme vedle stránky, případně ve složce data/ (stejně jako ostatní moduly).
  const get=async name=>{for(const u of ['data/'+name,name]){try{const r=await fetch(u,{cache:'no-store'});if(r.ok)return {text:await r.text(),url:u};}catch(e){}}throw Error(name);};
  try{const f=await get('itrack_data.csv');installParts(f.text,f.url);}catch(e){kbStat('stParts',"Databáze dílů: itrack_data.csv nenalezena – klikněte pro ruční načtení",[]);}
  try{const f=await get('itrack_rondela_data.csv');installRondela(f.text,f.url);}catch(e){$('stRondela').textContent=__kbL("Parametry Rondel: itrack_rondela_data.csv nenalezena – klikněte");}
  try{const f=await get('pricelist.csv');installPrices(f.text,f.url,false);}catch(e){kbStat('stPrice',"Ceník: pricelist.csv nenalezen – klikněte",[]);}
  refresh();
}
['stParts','stRondela','stPrice'].forEach(id=>{$(id).onclick=()=>$('dataFiles').click();$(id).onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('dataFiles').click();}};});
$('dataFiles').onchange=async e=>{let merged=false;for(const f of e.target.files){const text=await f.text();const head=text.replace(/^﻿/,'').split(/\r?\n/,1)[0];
  try{if(head.includes('cena_CZK')){installPrices(text,f.name,merged);merged=true;try{window.ITrackMain?.importPriceText?.(text);}catch(e2){}}else if(head.includes('h1')&&head.includes('Rin'))installRondela(text,f.name);else if(head.includes('katalogove_cislo')){installParts(text,f.name);try{window.ITrackMain?.importCatalogText?.(text);}catch(e2){}}else toast(__kbL("Neznámý soubor: ")+f.name,true);}
  catch(err){toast(f.name+': '+err.message,true,6000);}}e.target.value='';refresh();};

function fillScales(){const sc=[...new Set(data.parts.filter(p=>p.typ.startsWith('segment_')&&p.scale).map(p=>p.scale))];const s=$('scale');s.replaceChildren(...sc.map(v=>new Option(v,v)));if(sc.includes(scene.scale))s.value=scene.scale;else{scene.scale=sc[0]||'H0';s.value=scene.scale;}}
function fillParts(){
  const tracks=+$('segTracks').value,kind=$('segKind').value,s=$('segPart'),old=s.value;
  const list=data.parts.filter(p=>p.typ===kind&&p.scale===scene.scale&&T.trackCount(p)===tracks);
  s.replaceChildren(...list.map(p=>{const extra=p.typ==='segment_obl'?` · R ${p.tracks.map(r=>fmt(r/10,1)).join('/')} cm · ${p.angle}°`:` · ${cm(p.length)} cm`;return new Option(`${p.code} · ${p.names.loc.replace(/^TEST /,'')}${extra}`,p.code);}));
  if([...s.options].some(o=>o.value===old))s.value=old;
  $('segAdd').disabled=!list.length;
}
$('scale').onchange=()=>{scene.scale=$('scale').value;fillParts();refresh();};  // měřítko pro přidávání dílů; scéna smí obsahovat díly více měřítek (dráhy různých měřítek se nespojují)
$('segTracks').onchange=fillParts;$('segKind').onchange=fillParts;
/* ---------- levý panel: přepínače, seznam desek, souhrn dat ---------- */
const KIND_LABELS={segment_rov:__kbLZ("Rovné"),segment_obl:__kbLZ("Oblouky"),segment_naj:__kbLZ("Nájezd"),segment_vyj:__kbLZ("Výjezd"),segment_spoj:__kbLZ("Spojky"),segment_napoj:__kbLZ("Napojovací")};
function segButtons(host,select,labelOf,cls){
  const opts=[...select.options];host.replaceChildren(...opts.map(o=>{const b=document.createElement('button');b.type='button';b.textContent=labelOf?labelOf(o):o.textContent;
    if(cls)b.className=cls;const on=o.value===select.value;b.classList.toggle(cls?'on':'active',on);b.setAttribute('aria-pressed',on&&!cls?'true':'false');
    b.onclick=()=>{if(select.value===o.value)return;select.value=o.value;select.onchange&&select.onchange();syncPanel();};return b;}));}
function syncPanel(){
  segButtons($('scaleSeg'),$('scale'));
  segButtons($('tracksSeg'),$('segTracks'),o=>o.textContent);
  segButtons($('kindChips'),$('segKind'),o=>KIND_LABELS[o.value]||o.textContent,'lp-chip');
  // desky
  $('boxCount').textContent=scene.boxes.length;
  {const b=$('boxLock');if(b){const on=!!scene.boxLock;b.setAttribute('aria-pressed',String(on));b.classList.toggle('on',on);b.title=on?__kbL("Základní desky jsou zamčené – ve výkresu je nelze vybrat ani posunout (výběr jen ze seznamu). Klepnutím odemknete."):__kbL("Zamknout základní desky – ve výkresu je nepůjde vybrat ani posunout, klepnutí vybere jen díly dráhy");}}
  $('boxList').replaceChildren(...scene.boxes.map(b=>{const r=document.createElement('button');r.type='button';r.className='lp-row'+(sel?.kind==='box'&&sel.id===b.id?' on':'');
    r.innerHTML=`<span><b>${b.name}</b> · ${cm(b.w)} × ${cm(b.d)} cm</span><span class="lp-count">Z ${cm(b.top)}${b.shim?__kbLT(" · podl. {0} mm",[b.shim.t]):''}</span>`;
    r.onclick=()=>{sel={kind:'box',id:b.id};multi.clear();$('boxW').value=b.w/10;$('boxD').value=b.d/10;$('boxTop').value=b.top/10;refresh();};return r;}));
  // data
  const st=['stParts','stRondela','stPrice'].map(id=>$(id).textContent),bad=st.filter(t=>/nenačt|nenalez|chyb/i.test(t));
  $('dataSum').innerHTML=bad.length?`<i class="lp-dot err"></i>${__kbL("Chybí:")} ${bad.map(t=>t.split(':')[0]).join(', ')}`:`<i class="lp-dot ok"></i>${__kbL("Data načtena (díly, Rondely, ceník)")}`;
}
$('dataChange').onclick=()=>$('dataFiles').click();
/* ---------- režim Expert: limit zlomu, kolejivo, podložka, trolej ---------- */
const EXPERT_DEF={on:false,kink:1,underlay:true,type:'bed',nobed:{H0:5,'Märklin':5,TT:4,N:3.5},bed:{H0:10,'Märklin':10,TT:7,N:6},catenary:false,span:{}};
const EX_KEY='itrack_drahy_expert_default';
function storedExpert(){try{const v=JSON.parse(localStorage.getItem(EX_KEY)||'null');return v&&typeof v==='object'?v:null;}catch{return null;}}
function getEx(){const src=scene.expert||storedExpert()||{};return {...EXPERT_DEF,...src,nobed:{...EXPERT_DEF.nobed,...(src.nobed||{})},bed:{...EXPERT_DEF.bed,...(src.bed||{})},span:{...(src.span||{})}};}
function applyExpert(){const ex=getEx(),S=T.SETTINGS;S.expert=!!ex.on;S.kinkLimit=ex.on?Math.max(0.5,Math.min(2,+ex.kink||1)):1;S.kinkLimitConcave=ex.on?Math.max(0.5,Math.min(5,+(ex.kinkCc??ex.kink)||1)):2;S.kinkTol=ex.on?0:0.1;/* KROK 21: základní režim – konvexní 1 % (tolerance do 1,1 %), konkávní 2 % (tolerance do 2,1 %) */S.catenary=!!(ex.on&&ex.catenary);
  S.track.underlay=true;/* KROK 56: podloží se volí u sestavy (Vybraný díl → Podloží) */S.track.type=ex.type==='nobed'?'nobed':'bed';Object.assign(S.track.nobed,ex.nobed);Object.assign(S.track.bed,ex.bed);S.spanUser=ex.on?{...(ex.span||{})}:{};/* KROK 29 */renderExpertPanel(ex);}
let expertFold=(()=>{try{return localStorage.getItem('itrack_drahy_expert_fold')==='1';}catch{return false;}})();
function renderExpertPanel(ex){if(!$('expertOn'))return;$('expertOn').checked=!!ex.on;$('expertBody').hidden=!ex.on||expertFold;
  $('expertFold').hidden=!ex.on;$('expertFold').textContent=expertFold?'▸':'▾';$('expertFold').setAttribute('aria-expanded',String(!expertFold));
  $('expertSum').hidden=!(ex.on&&expertFold);if(ex.on&&expertFold){const sc=scene.scale,H=(ex.type==='nobed'?ex.nobed:ex.bed)[sc];$('expertSum').textContent=__kbLT("Kolejivo {0} {1} mm, {2}{3}, limit zlomu {4} %",[ex.type==='nobed'?__kbL("bez podloží"):__kbL("s podložím"),fmt(H,1),ex.underlay?__kbL("s podložkou"):__kbL("bez podložky"),ex.catenary?__kbL(", trolej"):'',fmt(+ex.kink,1)]);}
  if(document.activeElement!==$('exKink'))$('exKink').value=ex.kink;if(document.activeElement!==$('exKinkCc'))$('exKinkCc').value=ex.kinkCc??ex.kink;$('exUnderlay').checked=!!ex.underlay;$('catenary').checked=!!ex.catenary;
  document.querySelectorAll('#dr-exTrackSeg button').forEach(b=>b.classList.toggle('on',b.dataset.v===ex.type));
  const H=ex.type==='nobed'?ex.nobed:ex.bed,host=$('exTrackH');if(!host.contains(document.activeElement))host.innerHTML=['H0','Märklin','TT','N'].map(k=>`<label>${k}<input type="number" step="0.1" min="0" data-sc="${k}" value="${H[k]}"></label>`).join('');
  const sp=$('exSpan');if(sp&&!sp.contains(document.activeElement))sp.innerHTML=['H0','Märklin','TT','N'].map(k=>{const d=T.maxSpacingDefault(data.parts,k)/10,v=+(ex.span||{})[k]>0?Math.min(d,Math.max(10,ex.span[k]/10)):d;return `<label>${k}<input type="number" step="0.1" min="10" max="${d}" data-sc="${k}" value="${+v.toFixed(2)}"${v<d-1e-9?' class="kb-changed"':''}></label>`;}).join('');}
function setEx(fn){pushUndo();const ex=getEx();fn(ex);scene.expert=ex;refresh();}

/* ---------- KROK 5: vypnutí režimu Expert – varování ---------- */
function kbExpertOffInfo(){const items=[],ex=getEx();
  const cut=scene.segs.filter(x=>x.cut?.piece).length;if(cut)items.push(__kbLT("{0} zkrácených dílů (✂) – v základním režimu je nelze upravovat ani znovu vytvořit",[cut]));
  const rp=new Set(scene.segs.filter(x=>x.ronPat).map(x=>sectionOf(x.id)?.root)).size;if(rp)items.push(__kbLT("{0} Rondel rozložených na díly – rozmístění sloupků po úhlu Rondely už nepůjde přepínat",[rp]));
  {const n=(result?.columns||[]).filter(c=>c.spacer&&!c.error).length;if(n)items.push(__kbLT("{0} sloupků s podložkami – bez podložek nebudou výšky dráhy sedět na sloupky",[n]));}
  if(Object.values(ex.span||{}).some(v=>+v>0))items.push(__kbL("vlastní max. vzdálenost sloupků se vrátí na výchozí hodnoty – sloupky se přepočítají")); // KROK 29
  if(Math.abs((+ex.kink||1)-1)>1e-9)items.push(__kbLT("vlastní limit zlomu {0} % se vrátí na 1 % – sloupky a stoupání se přepočítají",[fmt(+ex.kink,1)]));
  items.push(__kbL("přesný výpočet průjezdné výšky podle kolejiva a troleje přestane platit"));
  return items;}
function kbExpertOffAsk(onYes,onNo){const d=document.createElement('dialog');d.className='modal kb-exoff';
  d.innerHTML=`<h3>${__kbL("Vypnout režim Expert?")}</h3><p>${__kbL("Pravidla platná jen v režimu Expert přestanou platit a geometrie sloupků se může změnit:")}</p><ul>${kbExpertOffInfo().map(t=>`<li>${t}</li>`).join('')}</ul>
    <p class="kb-exoff-save">${__kbL("Doporučujeme nejprve uložit projekt – změnu pak můžete kdykoli vrátit načtením souboru (nebo tlačítkem Zpět).")}</p>
    <div class="modal-actions"><button type="button" data-a="save">${__kbL("Uložit projekt")}</button><button type="button" data-a="no">${__kbL("Zrušit")}</button><button type="button" data-a="yes" class="it-primary">${__kbL("Vypnout režim Expert")}</button></div>`;
  document.body.append(d);let done=false;const fin=ok=>{if(done)return;done=true;d.close();d.remove();ok?onYes():onNo();};
  d.addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.a;if(a==='save')document.getElementById('saveProjectBtn')?.click();else if(a==='yes')fin(true);else if(a==='no')fin(false);});
  d.addEventListener('cancel',e=>{e.preventDefault();fin(false);});d.showModal();}
$('expertOn').onchange=e=>{if(e.target.checked){expertFold=false;setEx(ex=>ex.on=true);return;}
  e.target.checked=true;kbExpertOffAsk(()=>{$('expertOn').checked=false;setEx(ex=>ex.on=false);},()=>{$('expertOn').checked=true;});};
$('expertFold').onclick=()=>{expertFold=!expertFold;try{localStorage.setItem('itrack_drahy_expert_fold',expertFold?'1':'0');}catch{}renderExpertPanel(getEx());};
$('exKinkCc').onchange=e=>{const v=Number(String(e.target.value).replace(',','.'));if(!(v>=0.5&&v<=5)){toast(__kbL("Limit konkávního zlomu zadejte v rozsahu 0,5–5 %."),true);e.target.value=getEx().kinkCc??getEx().kink;return;}setEx(ex=>ex.kinkCc=v);};
$('exKink').onchange=e=>{const v=Number(String(e.target.value).replace(',','.'));if(!(v>=0.5&&v<=2)){toast(__kbL("Limit zlomu zadejte v rozsahu 0,5–2 %."),true);e.target.value=getEx().kink;return;}setEx(ex=>ex.kink=v);};
$('exUnderlay').onchange=e=>setEx(ex=>ex.underlay=e.target.checked);
$('catenary').onchange=e=>setEx(ex=>ex.catenary=e.target.checked);
document.querySelectorAll('#dr-exTrackSeg button').forEach(b=>b.onclick=()=>setEx(ex=>ex.type=b.dataset.v));
$('exTrackH').addEventListener('change',e=>{const i=e.target.closest('input');if(!i)return;const v=Number(String(i.value).replace(',','.'));if(!(v>=0&&v<40)){toast(__kbL("Zadejte výšku kolejiva v mm."),true);return;}setEx(ex=>{(ex.type==='nobed'?ex.nobed:ex.bed)[i.dataset.sc]=v;});});
// KROK 29: max. vzdálenost sloupků [cm] podle měřítka (10 cm … výchozí hodnota)
$('exSpan').addEventListener('change',e=>{const i=e.target.closest('input');if(!i)return;const k=i.dataset.sc,d=T.maxSpacingDefault(data.parts,k)/10,v=Number(String(i.value).replace(',','.'));
  if(!(v>=10&&v<=d+1e-9)){toast(__kbLT("Max. vzdálenost sloupků zadejte v rozsahu 10–{0} cm.",[fmt(d,1)]),true);renderExpertPanel(getEx());i.value=+((+(getEx().span||{})[k]>0?getEx().span[k]/10:d).toFixed(2));return;}
  setEx(ex=>{ex.span={...(ex.span||{})};if(v>=d-1e-9)delete ex.span[k];else ex.span[k]=Math.round(v*100)/10;});});
$('exSpanReset').onclick=()=>setEx(ex=>{ex.span={};});
$('exReset').onclick=()=>setEx(ex=>{const on=ex.on;Object.assign(ex,JSON.parse(JSON.stringify(EXPERT_DEF)),{on});});
$('exSaveDef').onclick=()=>{try{localStorage.setItem(EX_KEY,JSON.stringify({...getEx(),on:getEx().on}));toast(__kbL("Nastavení uloženo jako výchozí pro nové scény (v tomto prohlížeči)."));}catch{toast(__kbL("Prohlížeč nedovolil uložit nastavení."),true);}};
document.addEventListener('click',e=>{const a=e.target.closest?.('summary .kb-sum-btn');if(!a)return;e.preventDefault();if(a.tagName==='A')window.open(a.href,'_blank','noopener');},true);
document.querySelectorAll('.lp [data-hints]').forEach(b=>b.onclick=()=>{const sec=$(b.dataset.hints);const on=sec.classList.toggle('show-hints');b.setAttribute('aria-pressed',on?'true':'false');});
$('selClear').onclick=()=>{sel=null;multi.clear();colHl=null;refresh();};
let checksOpen=false,hl=null;
// klik na hlášení v Kontrolách: zvýrazní díly (#čísla v textu) a sloupky, kterých se týká, a posune na ně pohled
function pickCheck(li){if(!li)return;
  if(li.dataset?.sacol){document.querySelectorAll('#dr-checks li.hl-on,#dr-checksSum p.hl-on').forEach(x=>x.classList.remove('hl-on'));li.classList.add?.('hl-on');hl=null;MAIN()?.saShow?.(+li.dataset.sacol);return;}const segs=new Set((li.dataset.segs?li.dataset.segs.split(',').map(Number):[...li.textContent.matchAll(/#(\d+)/g)].map(m=>+m[1])).filter(id=>scene.segs.some(x=>x.id===id)));
  const pts=(li.dataset.pts||'').split(';').filter(Boolean).map(t=>t.split(',').map(Number));
  if(!segs.size&&!pts.length){toast(__kbL("Toto hlášení se netýká konkrétního dílu."));return;}
  hl={segs,pts};document.querySelectorAll('#dr-checks li.hl-on,#dr-checksSum p.hl-on').forEach(x=>x.classList.remove('hl-on'));li.classList.add('hl-on');
  const xy=[...pts];for(const id of segs){const gm=result?.pose.get(id);if(gm)xy.push(...T.outline(gm).poly);}
  if(xy.length){const xs=xy.map(p=>p[0]),ys=xy.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
    if(cx<view.x||cx>view.x+view.w||cy<view.y||cy>view.y+view.h){view.x=cx-view.w/2;view.y=cy-view.h/2;}}
  draw2D();if($('stage').classList.contains('is-3d'))draw3D();}
$('checks').addEventListener('click',e=>{const h=e.target.closest('[data-hlsec]');if(h){const sec=result?.secs.find(x=>String(x.root)===h.dataset.hlsec);if(sec){const li={textContent:sec.ids.map(i=>'#'+i).join(' '),dataset:{},classList:{add(){}}};pickCheck(li);document.querySelectorAll('.chk-head.hl-on').forEach(x=>x.classList.remove('hl-on'));h.classList.add('hl-on');}return;}pickCheck(e.target.closest('li'));});
$('checksSum').addEventListener('click',e=>{const p=e.target.closest('p');if(!p)return;const li=[...document.querySelectorAll('#dr-checks li')].find(x=>x.textContent===p.textContent);if(li?.dataset.sacol){MAIN()?.saShow?.(+li.dataset.sacol);return;}pickCheck(li||p);});
$('checksToggle').onclick=()=>{checksOpen=!checksOpen;$('checks').hidden=!checksOpen;$('checksToggle').textContent=checksOpen?__kbL("Sbalit"):__kbL("Rozbalit");$('checksToggle').setAttribute('aria-expanded',String(checksOpen));renderChecks();};


/* ---------- historie ---------- */
// KROK 36: ZÁMEK VÝŠKY – díl se zLock=[zs,ze] (horní plocha na začátku a konci) se nesmí posunout ve výšce. Každá změna scény, po které
// by se výška zamčeného dílu lišila o víc než 0,05 mm, se vrátí na poslední platný stav (bez ohledu na nástroj, který ji způsobil).
let kbZGood=null;
function kbZGuard(){if(!result)return false;const L=scene.segs.filter(x=>x.zLock||x.pLock);if(!L.length){kbZGood=null;return false;}
  const dev=x=>{const g=result.pose.get(x.id);return g&&x.zLock?Math.max(Math.abs(g.zs-x.zLock[0]),Math.abs(g.ze-x.zLock[1])):0;};
  // KROK 37: zámek polohy pLock=[x,y,h] – půdorysná poloha a natočení dílu
  const devP=x=>{const g=result.pose.get(x.id);return g&&x.pLock?Math.max(Math.hypot(g.x-x.pLock[0],g.y-x.pLock[1]),Math.abs(T.norm(g.h-x.pLock[2]))*10):0;};
  const bad=L.filter(x=>dev(x)>0.05),badP=L.filter(x=>devP(x)>0.05);if((!bad.length&&!badP.length)||!kbZGood){kbZGood=JSON.stringify(scene);return false;}
  if(undoStack.length&&undoStack[undoStack.length-1]===kbZGood)undoStack.pop();
  scene=JSON.parse(kbZGood);multi.clear();if(sel?.kind==='seg'&&!scene.segs.some(x=>x.id===sel.id))sel=null;
  const msg=bad.length?__kbLT("Změna vrácena: díl #{0} má zamčenou výšku (posun o {1} mm). Odemkněte ho v panelu Vybraný díl.",[bad[0].id,fmt(Math.max(...bad.map(dev)),1)]):__kbLT("Změna vrácena: díl #{0} má zamčenou polohu. Odemkněte ho v panelu Vybraný díl.",[badP[0].id]);
  setTimeout(()=>toast(msg,true,8000),0);return true;}
function kbPLockSet(ids,on){pushUndo();for(const id of ids){const x=scene.segs.find(q=>q.id===id),g=result?.pose.get(id);if(!x)continue;
  if(on&&g)x.pLock=[Math.round(g.x*1000)/1000,Math.round(g.y*1000)/1000,Math.round(g.h*1e4)/1e4];else delete x.pLock;}kbZGood=null;refresh();}
function kbUnlockAll(ids){pushUndo();for(const id of ids){const x=scene.segs.find(q=>q.id===id);if(x){delete x.zLock;delete x.pLock;}}kbZGood=null;refresh();}
function kbZLockSet(ids,on){pushUndo();for(const id of ids){const x=scene.segs.find(q=>q.id===id),g=result?.pose.get(id);if(!x)continue;
  if(on&&g)x.zLock=[Math.round(g.zs*100)/100,Math.round(g.ze*100)/100];else delete x.zLock;}kbZGood=null;refresh();}
var lastPick=null;  // postupný výběr (opakované klepnutí na stejné místo)
function pushUndo(){lastPick=null;undoStack.push(JSON.stringify(scene));if(undoStack.length>60)undoStack.shift();}
function undo(){if(!undoStack.length)return;scene=JSON.parse(undoStack.pop());sel=null;mode=null;banner('');fillScales();fillParts();refresh();}

/* ---------- výpočet a překreslení ---------- */
const STORE_KEY='itrack_drahy_test_scene';let saveTimer;
function autosave(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>{try{localStorage.setItem(STORE_KEY,JSON.stringify({format:'itrack-drahy-test',version:1,saved:new Date().toISOString(),scene}));}catch(e){}},300);}
// PEVNÝ BOD = NÁJEZD: úsek s nájezdem se vždy počítá od nájezdu (i když byl připojen až nakonec).
// Strom připojení se přeorientuje od nájezdu; půdorys i výšky zůstanou, stoupání se přepočte na směr od nájezdu.
function rerootAtNaj(){
  if(!result)return false;let changed=false;const DG=T.SETTINGS.defaultGrade;
  for(const sec of result.secs){
    // cílový pevný bod: nájezd (nejníže položený), jinak dosavadní kořen; přestavba i tehdy, když je v úseku víc
    // volně položených dílů (bez připojení) – jinak by se stoupání nepřenášelo
    const najs=sec.ids.map(id=>result.pose.get(id)).filter(g=>g&&g.part.typ==='segment_naj');
    /* KROK 76: díl se zamčenou polohou (📌), který je pevným bodem (nepřipojený), zůstává pevným bodem i po spojení sestav (uzavření smyčky) */
    const pin=sec.ids.map(id=>scene.segs.find(x=>x.id===id)).find(x=>x&&x.pLock&&!x.att&&!x.link);
    const nj=pin?result.pose.get(pin.id):najs.length?najs.sort((a,b)=>Math.min(a.zs,a.ze)-Math.min(b.zs,b.ze))[0]:result.pose.get(sec.root);if(!nj)continue;
    if(sec.ids.some(id=>scene.segs.find(x=>x.id===id)?.link))continue;   // patro: poloha z dílů pod ním
    /* KROK 79: pevné body, které zůstávají pevnými body i ve spojené sestavě (📌 nebo keepRoot – sestavy spojené nástrojem „Spojit volné konce“) */
    const fixedR=sec.ids.map(id=>scene.segs.find(x=>x.id===id)).filter(x=>x&&!x.att&&!x.link&&(x.pLock||x.keepRoot)&&x.id!==nj.s.id).map(x=>x.id);
    const nRoots=sec.ids.filter(id=>!scene.segs.find(x=>x.id===id)?.att).length-fixedR.length;
    if(sec.root===nj.s.id&&nRoots<=1)continue;
    const ids=new Set(sec.ids),byId=new Map(scene.segs.map(x=>[x.id,x])),old=new Map(sec.ids.map(id=>[id,byId.get(id).att?{...byId.get(id).att}:null]));
    const adj=new Map(sec.ids.map(id=>[id,[]]));for(const [ka,kb] of result.conn.used){const [a,pa]=ka.split(':'),[b,pb]=kb.split(':');if(ids.has(+a)&&ids.has(+b))adj.get(+a).push({id:+b,my:pa,other:pb});}
    // nový strom (BFS od nájezdu)
    const att=new Map([[nj.s.id,null],...fixedR.map(id=>[id,null])]),order=[nj.s.id,...fixedR],fixS=new Set(fixedR);
    for(let i=0;i<order.length;i++){const cur=order[i];for(const n of adj.get(cur)){if(att.has(n.id))continue;
      const o=old.get(n.id),oc=old.get(cur);let side=0;if(o&&o.to===cur)side=o.side||0;else if(oc&&oc.to===n.id)side=-(oc.side||0);
      att.set(n.id,{to:cur,toPort:n.my,my:n.other,side});order.push(n.id);}}
    if(order.length!==sec.ids.length)continue;   // nesouvislé – neměnit
    const G=new Map(sec.ids.map(id=>[id,result.pose.get(id).G]));
    const r=byId.get(nj.s.id),isN=nj.part.typ==='segment_naj';r.att=null;r.x=nj.x;r.y=nj.y;r.h=nj.h;
    if(isN){r.z=Math.min(nj.zs,nj.ze)-nj.part.height;delete r.grade;}else{r.z=nj.zs;if(nj.part.typ!=='segment_vyj'&&Math.abs(nj.G)>1e-6)r.grade=Math.round(nj.G*10000)/10000;else delete r.grade;}
    // stoupání ve směru od nájezdu: explicitně jen tam, kde se liší od převzatého
    const Tn=new Map([[nj.s.id,isN?0:(r.grade??0)]]),fw=new Map([[nj.s.id,true]]),typ=id=>result.pose.get(id).part.typ;
    for(const id of order.slice(1)){if(fixS.has(id)){const x=byId.get(id);Tn.set(id,x.grade??0);fw.set(id,true);continue;}const x=byId.get(id),a=att.get(id);x.att=a;const f=a.my==='s';fw.set(id,f);
      const pt=typ(a.to),pf=fw.get(a.to),xp=pf?'e':'s',tp=Tn.get(a.to);
      const inh=pt==='segment_naj'?0:pt==='segment_vyj'?(a.toPort===xp&&pf?0:-DG):(a.toPort===xp?tp:-tp);
      if(['segment_naj','segment_vyj'].includes(typ(id))){delete x.grade;Tn.set(id,inh);continue;}
      const need=f?G.get(id):-G.get(id);if(Math.abs(need-inh)>1e-4)x.grade=Math.round(need*10000)/10000;else delete x.grade;Tn.set(id,x.grade??inh);}
    changed=true;
  }
  return changed;
}
// každá sestava (úsek) má jméno uložené na svých dílech (sname); nové dostanou „Sestava N“
function ensureSectionNames(){if(!result)return;const used=new Set(),byId=new Map(scene.segs.map(x=>[x.id,x]));
  const secs=[...result.secs].sort((a,b)=>Math.min(...a.ids)-Math.min(...b.ids));
  for(const sec of secs){const root=byId.get(sec.root);let nm=root?.sname;if(!nm||used.has(nm)){const cnt=new Map();for(const id of sec.ids){const n=byId.get(id)?.sname;if(n&&!used.has(n))cnt.set(n,(cnt.get(n)||0)+1);}nm=[...cnt].sort((a,b)=>b[1]-a[1])[0]?.[0];}
    if(!nm){let k=1;const all=new Set(scene.segs.map(x=>x.sname).filter(Boolean));while(used.has(__kbL("Sestava ")+k)||all.has(__kbL("Sestava ")+k))k++;nm=__kbL("Sestava ")+k;}
    used.add(nm);sec.name=nm;for(const id of sec.ids){const x=byId.get(id);if(x)x.sname=nm;}
    sec.sloped=sec.ids.some(id=>{const g=result.pose.get(id);return g&&(['segment_naj','segment_vyj'].includes(g.part.typ)||Math.abs(g.G)>0.005);});}}
const secLabel=sec=>`${sec.name} (${sec.sloped?__kbL("stoupání"):__kbL("vodorovná")}, ${sec.ids.length} ${sec.ids.length===1?__kbL("díl"):sec.ids.length<5?__kbL("díly"):__kbL("dílů")})`;
// port dílu a, kterým je spojen s dílem b (místo rozdělení sestavy)
function splitPort(a,b){if(!result)return null;for(const [ka,kb] of result.conn.used){if(+ka.split(':')[0]===a&&+kb.split(':')[0]===b){const g=result.pose.get(a);return g&&(ka.endsWith(':s')?g.ps:g.pe);}}return null;}
// navazující díl za vybraným dílem (ve směru od kořene sestavy)
function splitTarget(s){const sec=s&&sectionOf(s.id);if(!sec)return null;const i=sec.chain.findIndex(c=>c.id===s.id);return i>=0&&i<sec.chain.length-1?sec.chain[i+1].id:null;}
// doporučení hotové Rondely (nezobrazí se, pokud uživatel zvolil vlastní tvorbu – příznak na nájezdu)
function rondelaHint(sec){if(!sec||!result)return null;const r=T.rondelaMatch(sec,result.pose,data.rondelas);if(!r)return null;
  if(sec.ids.some(id=>scene.segs.find(x=>x.id===id)?.ownRondela)||ronOfSec(sec))return null;
  const ot=fmt(r.turns,1).replace(/,0$/,'')+' '+(r.turns<=1?__kbL("otáčka"):r.turns<5?__kbL("otáčky"):__kbL("otáček"));
  r.code=T.rondelaCode(r.base.code,r.nExt,r.hand);r.url=`${RONDELA_URL}#ron=${r.code}`;
  r.ot=ot;r.product=`${r.base.code}${r.nExt?__kbLT(" + {0}× nástavbový kruh {1}",[r.nExt,r.ext.code]):''}`;
  r.desc=__kbLT("{0}, {1}kolejná, R {2} mm, {3}",[ot,r.tracks,r.radii.map(x=>fmt(x,1).replace(/,0$/,'')).join(' / '),r.scale]);
  r.text=__kbLT("{0} je Rondela ({1}). Odpovídá hotové Rondele {2} – kompletní balení pod jedním katalogovým číslem, zpravidla levnější než jednotlivé díly. Nahradíte ji tlačítkem „Nahradit hotovou Rondelou“ v panelu sestavy.",[sec.name,r.desc,r.product]);
  r.splitAdvice=r.next!=null&&r.nextTyp!=='segment_vyj'&&sec.jointPosts&&!breaksOf(r.lastArc).some(([a,b])=>(a===r.lastArc&&b===r.next)||(b===r.lastArc&&a===r.next));return r;}
function copyText(t){const done=()=>toast(__kbLT("Kód {0} zkopírován – v konfigurátoru Rondel ho vložte do pole „Kód z Vyvýšených drah“.",[t]),false,5000);
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t).then(done,()=>fallback());else fallback();
  function fallback(){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();try{document.execCommand('copy');done();}catch{toast(__kbL("Kód se nepodařilo zkopírovat – označte ho a zkopírujte ručně."),true);}a.remove();}}
// odkaz na konfigurátor Rondel (stejná složka jako hlavní konfigurátor)
const RONDELA_URL='itrack_rondela_configurator.html';
// výrazné okno ve výkresu, když sestava odpovídá hotové Rondele (× skryje do změny počtu otáček)
const rondHidden=new Set();
function renderRondCard(){const card=$('rondCard');if(!card)return;
  const hit=result?result.secs.map(sec=>({sec,h:rondelaHint(sec)})).find(x=>x.h&&!rondHidden.has(x.sec.root+':'+x.h.turns)):null;
  if(!hit||mode){card.hidden=true;return;}const {sec,h}=hit;card.hidden=false;
  card.innerHTML=`<button type="button" class="rc-x" id="dr-rcClose" title="${__kbL("Skrýt (informace zůstane v Kontrolách)")}" aria-label="${__kbL("Skrýt")}">×</button>
    <div class="rc-title">${__kbL("Toto je Rondela")}</div>
    <p><b>${sec.name}</b>: ${h.desc}.</p>
    <p>${__kbL("Odpovídá hotové Rondele")} <b>${h.product}</b>${__kbL(". Hotová Rondela je kompletní balení (segmenty, nájezd, výjezd i sloupky) pod jedním katalogovým číslem a zpravidla vychází levněji než jednotlivé díly.")}</p>
    ${h.splitAdvice?`<p class="rc-warn">${__kbL("Za kruhem dráha pokračuje bez výjezdového segmentu. „Sloupky do spojů“ by měnily i stoupání navazující dráhy – doporučujeme sestavu za kruhem rozdělit.")}</p>`:''}
    <div class="rc-btns"><button type="button" class="it-primary" id="dr-rcReplace" title="${__kbL("Kruh se nahradí hotovou Rondelou na stejném místě (díly za výjezdem zůstanou připojené)")}">${__kbL("Nahradit hotovou Rondelou")}</button>
    ${h.splitAdvice?__kbL("<button type=\"button\" id=\"dr-rcSplit\">Rozdělit za kruhem</button>"):''}
    <button type="button" id="dr-rcOwn">${__kbL("Pokračovat vlastní tvorbou")}</button></div>`;
  $('rcClose').onclick=()=>{rondHidden.add(sec.root+':'+h.turns);renderRondCard();};
  $('rcReplace').onclick=()=>ronReplace(sec,h);
  $('rcOwn').onclick=()=>{const nj=sec.ids.map(id=>result.pose.get(id)).find(g=>g?.part.typ==='segment_naj');const x=nj&&scene.segs.find(q=>q.id===nj.s.id);if(!x)return;pushUndo();x.ownRondela=true;refresh();toast(__kbL("Doporučení hotové Rondely skryto – pokračujete vlastní tvorbou."));};
  if($('rcSplit'))$('rcSplit').onclick=()=>{pushUndo();(scene.breaks=scene.breaks||[]).push([h.lastArc,h.next]);refresh();
    const sec2=sectionOf(h.next);if(sec2){for(const id of sec2.ids){const x=scene.segs.find(q=>q.id===id);if(!x)continue;delete x.jointPosts;if(x.jpGrade){delete x.grade;delete x.jpGrade;}}refresh();}
    toast(__kbLT("Sestava rozdělena za kruhem: navazující dráha je teď {0} se sloupky podle běžných pravidel.",[sectionOf(h.next)?.name||__kbL("nová sestava")]),false,6000);};}
// zvýraznění sloupků vybraných v panelu
let colHl=null;
const colKey=c=>c.error?'err':c.base+(c.sr?'+'+c.sr+'SR':'')+(c.spacer?'+'+c.spacer.n+'mm':'')+(c.zEnd?'+Z':'');
const colPk=c=>Math.round(c.pos[0])+','+Math.round(c.pos[1])+','+c.side;
function showColHl(list){
  if(colHl&&list.length){const xs=list.map(c=>c.pos[0]),ys=list.map(c=>c.pos[1]),inView=list.some(c=>c.pos[0]>=view.x&&c.pos[0]<=view.x+view.w&&c.pos[1]>=view.y&&c.pos[1]<=view.y+view.h);
    if(!inView){view.x=(Math.min(...xs)+Math.max(...xs))/2-view.w/2;view.y=(Math.min(...ys)+Math.max(...ys))/2-view.h/2;}}
  draw2D();if($('stage').classList.contains('is-3d'))draw3D();renderInfo();}
const breaksOf=id=>(scene.breaks||[]).filter(([a,b])=>a===id||b===id);
function refresh(){
  autosave();for(const id of [...multi])if(!scene.segs.some(x=>x.id===id)||sel?.kind!=='seg')multi.delete(id);
  applyExpert();
  kbNewSegBed();/* KROK 75 */
  if(data.parts.length&&Object.keys(data.params).length){syncFloors();result=T.supports(scene,data.parts,data.byCode,data.params);if(rerootAtNaj())result=T.supports(scene,data.parts,data.byCode,data.params);if(scene.breaks?.length){const ok=scene.breaks.filter(([a,b])=>splitPort(a,b));if(ok.length!==scene.breaks.length){scene.breaks=ok;result=T.supports(scene,data.parts,data.byCode,data.params);}}if(kbZGuard())result=T.supports(scene,data.parts,data.byCode,data.params);ensureSectionNames();if(kbLight()&&colls)kbLightDirty=true;else{colls=T.collisions(scene,result,data.parts,data.params);kbLightDirty=false;}}
  else{result=null;colls=[];}
  draw2D();if($('stage').classList.contains('is-3d'))draw3D();
  renderInfo();renderChecks();
  const s=selSeg();['tbDelete'].forEach(id=>$(id).disabled=!sel);
  ['tbFlip','tbAttach','tbBoard'].forEach(id=>$(id).disabled=!s);$('tbDetach').disabled=!(s&&s.att);lock3D();
  const part=s&&data.byCode.get(s.code),tgt=s?.att&&scene.segs.find(x=>x.id===s.att.to),tpart=tgt&&data.byCode.get(tgt.code);
  $('tbSide').disabled=!(part&&tpart&&Math.abs(part.width-tpart.width)>0.5);
  ['tbRotL','tbRotR','tbAngle'].forEach(id=>$(id).disabled=!s);
  $('boxApply').disabled=!(sel&&sel.kind==='box');
  $('boxEdit').hidden=!(sel&&sel.kind==='box');$('selClear').disabled=!sel;
  syncPanel();renderPalette();renderRondCard();
}
const gm0scale=s=>data.byCode.get(s.code)?.scale||scene.scale;
const pc=(v,d=2)=>fmt(Math.abs(v),d);  // procenta sklonu se nikdy nezobrazují záporně
const spc=(v,d=2)=>(v>0.005?'+':v<-0.005?'−':'')+fmt(Math.abs(v),d);  // KROK 22: sklony u zlomu se znaménkem (+ stoupá, − klesá)
const vtTxt=v=>Math.abs(v)<0.005?__kbL("bez náklonu"):`${v>0?__kbL("zvednut"):__kbL("sklopen")} o ${pc(v)} %`;
const scOfSeg=id=>data.byCode.get(scene.segs.find(x=>x.id===id)?.code)?.scale||scene.scale;
const selSeg=()=>sel&&sel.kind==='seg'?scene.segs.find(s=>s.id===sel.id):null;
const sectionOf=id=>result?.secs.find(s=>s.ids.includes(id));
const rootOf=id=>{let s=scene.segs.find(x=>x.id===id);const seen=new Set();while(s&&s.att&&!seen.has(s.id)){seen.add(s.id);const p=scene.segs.find(x=>x.id===s.att.to);if(!p)break;s=p;}return s;};
// KROK 9: kořen sestavy úplně dole – díl patra (i vlastní díl připojený k patru) vede přes propojení na sestavu pod ním
const baseRootOf=id=>{let r=rootOf(id);const seen=new Set();while(r&&r.link&&!seen.has(r.id)){seen.add(r.id);const n=rootOf(r.link.src);if(!n)break;r=n;}return r;};
const inFloor=id=>{const r=rootOf(id);return !!(r&&(r.link||scene.segs.find(x=>x.id===id)?.link));};
// díly sestavy včetně všech pater nad ní (přesouvají se spolu)
function stackIds(baseId){const own=new Set(sectionOf(baseId)?.ids||[baseId]);let grow=true;
  while(grow){grow=false;for(const x of scene.segs){if(own.has(x.id))continue;if(x.link&&own.has(x.link.src)||x.att&&own.has(x.att.to)&&inFloor(x.id)){(sectionOf(x.id)?.ids||[x.id]).forEach(i=>own.add(i));own.add(x.id);grow=true;}}}
  return own;}
function descendants(id){const out=new Set([id]);let grew=true;while(grew){grew=false;for(const s of scene.segs)if(s.att&&out.has(s.att.to)&&!out.has(s.id)){out.add(s.id);grew=true;}}return out;}

function singleWidth(sc){const p=data.parts.find(q=>q.typ==='segment_rov'&&q.scale===(sc||scene.scale)&&T.trackCount(q)===1&&q.shape!=='dxf');return p?.width;}
function el(tag,attrs,parent){const e=document.createElementNS(SVGNS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);parent&&parent.append(e);return e;}
// text označení sloupku: typ (S0–S12, SE…), KROK 30: + počet nástavců SR (S5+3SR+2); mimo hladinu nejbližší typ a odchylka dráhy
function postLabel(c){const p=c.items[0];
  if(!c.error)return {t:c.base+(c.sr?'+'+c.sr+'SR':'')/* KROK 30 */+(c.spacer?'+'+c.spacer.n:'')+(c.zEnd?' Z':''),bad:false,tip:`${c.base}${c.sr?` + ${c.sr}× SR`:''}${c.spacer?__kbLT(" + podložky {0} ({1} mm)",[T.spacerText(c.spacer),c.spacer.n]):''}${c.zEnd?__kbL(" + koncovka Z"):''}${p.H!=null?__kbLT(" · nosná výška {0} mm",[fmt(p.H)]):''}`};
  const nr=p.strut&&!p.strut.ok?p.strut.near:null;if(!nr)return {t:'?',bad:true,tip:c.error};
  const nm=nr.name,d=nr.dev;
  return {t:`${nm} ${d>0?'+':'−'}${fmt(Math.abs(d),1)}`,bad:true,tip:__kbLT("Dráha je {0} mm {1} hladinou sloupku {2} (povoleno ±{3} mm). Změňte stoupání nebo výšku dráhy tak, aby rozdíl zmizel.",[fmt(Math.abs(d),1),d>0?__kbL("nad"):__kbL("pod"),nm,fmt(T.SETTINGS.heightTolerance,1)])+(p.strut?.spacerHint?' '+__kbL("V režimu Expert lze výšku vyrovnat podložkami pod sloupek."):'')};}
/* KROK 96: text doporučení S-oblouku */
function kbSCurveText(sc){return __kbLT("Doporučení – S-oblouk mezi #{0} a #{1}: rovná kolej {2} mm, doporučeno aspoň {3} mm (délka vozu).",[sc.a,sc.b,sc.len,sc.need])+' '+
  __kbL("Protisměrné oblouky mají mít mezi sebou rovnou kolej aspoň na délku jednoho vozu. Jinak se spřáhla dvou vozů vychýlí do opačných stran a vozy mohou vykolejit, hlavně při sunutí.")+(sc.lanes>1?' '+__kbL("Platí pro obě koleje dvoukolejného segmentu."):'');}
function placeRiseLabels(){const kScr=view.w/Math.max(1,$('plan2d').clientWidth),k=2.2,fs=16*k,lh=fs*1.3;
  {const pf=14*k,show=kScr<=7;for(const e of document.querySelectorAll('#dr-layer text.lbl-post')){e.style.display=show?'':'none';if(!show)continue;const d=e.dataset,ux=+d.ux,uy=+d.uy,hw=0.3*pf*(+d.n);
    const off=24+5*k+Math.abs(ux)*hw+Math.abs(uy)*pf*0.6;e.setAttribute('x',+d.cx+ux*off);e.setAttribute('y',+d.cy+uy*off);e.style.fontSize=pf+'px';e.style.strokeWidth=(3*k)+'px';}}
  for(const e of document.querySelectorAll('#dr-layer text.lbl-cross')){e.style.fontSize=(15*k)+'px';e.style.strokeWidth=(3*k)+'px';}
  const boxes=[];   // obsazená místa popisků (odhad rozměru textu) – popisky zlomů se neprekrývají s převýšením ani mezi sebou
  for(const e of document.querySelectorAll('#dr-layer text.lbl-rise')){const d=e.dataset,nx=+d.nx,ny=+d.ny,halfW=0.56*fs*(+d.n)/2,off=+d.hw+8*k+Math.abs(nx)*halfW+Math.abs(ny)*lh;
    const cx=+d.tx+nx*off-(+d.ux)*halfW*0.3,cy=+d.ty+ny*off-(+d.uy)*halfW*0.3,y=cy+(d.row==='1'?lh/2:-lh/2);e.setAttribute('x',cx);e.setAttribute('y',y);
    e.style.fontSize=(d.row==='1'?fs*0.88:fs)+'px';e.style.strokeWidth=(3*k)+'px';boxes.push({x0:cx-halfW,x1:cx+halfW,y0:y-lh/2,y1:y+lh/2});}
  const hit=b=>boxes.some(q=>b.x0<q.x1&&b.x1>q.x0&&b.y0<q.y1&&b.y1>q.y0);
  for(const e of document.querySelectorAll('#dr-layer text.lbl-kink')){const d=e.dataset,nx=+d.nx,ny=+d.ny,hw=0.56*fs*(+d.n)/2;let off=+d.hw+8*k+Math.abs(nx)*hw+Math.abs(ny)*fs*0.6,b;
    for(let i=0;i<8;i++){const x=+d.tx+nx*off,y=+d.ty+ny*off;b={x0:x-hw,x1:x+hw,y0:y-lh/2,y1:y+lh/2,x,y};if(!hit(b))break;off+=Math.abs(nx)*2*hw+Math.abs(ny)*lh;}
    boxes.push(b);e.setAttribute('x',b.x);e.setAttribute('y',b.y);e.style.fontSize=fs+'px';e.style.strokeWidth=(3*k)+'px';}}
/* ---------- plovoucí paletka vybraného objektu (jako v hlavním konfigurátoru) ---------- */
let palManual=null,palKey=null,palDrag=null,palAuto=null;/* KROK 73: palAuto = poloha zvolená při výběru, dál se nemění */
function renderPalette(){const pal=$('palette'),s=selSeg(),box=sel?.kind==='box'?scene.boxes.find(b=>b.id===sel.id):null;
  const show=!!(s||box)&&!mode;pal.hidden=!show;if(!show){palKey=null;return;}
  const key=(sel.kind)+':'+sel.id;if(key!==palKey){palKey=key;palManual=null;palAuto=null;}
  const part=s&&data.byCode.get(s.code),typ=part?.typ,gm=s&&result?.pose.get(s.id);
  const freeEnd=!!(s&&result?.conn.free.some(q=>q.seg===s.id));
  const vis={palSame:!!s,palDup:true,tbDelete:true,tbRotL:!!s,tbRotR:!!s,tbAngle:false,tbMirV:!!s&&!s.link,tbMirH:!!s&&!s.link,tbFlip:typ==='segment_obl',tbSide:!!s&&!$('tbSide').disabled,tbAttach:!!s,tbDetach:!!(s&&s.att),tbBoard:!!s&&(freeEnd||typ==='segment_napoj'),tbSplit:!!s&&(breaksOf(s.id).length>0||splitTarget(s)!=null)};
  if(s){const j=breaksOf(s.id).length>0;$('tbSplit').classList.toggle('on',j);$('tbSplit').title=j?__kbL("Spojit sestavy – zrušit rozdělení u tohoto dílu"):__kbL("Rozdělit sestavu za tímto dílem – díly zůstanou spojené, sloupky se počítají pro každou část zvlášť");$('tbSplit').setAttribute('aria-label',j?__kbL("Spojit sestavy"):__kbL("Rozdělit sestavu"));}
  for(const [id,v] of Object.entries(vis))$(id).hidden=!v;
  $('palDup').title=box?__kbL("Duplikovat základní desku (Ctrl+D)"):multi.size?__kbL("Duplikovat vybrané díly – kopii umístíte klepnutím (Ctrl+Shift+D)"):__kbL("Duplikovat sestavu – kopii umístíte klepnutím (Ctrl+Shift+D)");
  $('palDup').setAttribute('aria-label',box?__kbL("Duplikovat"):__kbL("Duplikovat sestavu"));
  positionPalette();}
function positionPalette(){const pal=$('palette');if(!pal||pal.hidden)return;const stage=$('stage').getBoundingClientRect(),r=pal.getBoundingClientRect(),W=r.width,H=r.height;
  const clamp=(x,y)=>[Math.max(6,Math.min(x,stage.width-W-6)),Math.max(6,Math.min(y,stage.height-H-6))];
  if(palManual){const [x,y]=clamp(palManual.x,palManual.y);pal.style.left=x+'px';pal.style.top=y+'px';return;}
  if($('stage').classList.contains('is-3d')){pal.style.left=(stage.width-W-12)+'px';pal.style.top=(stage.height-H-12)+'px';return;}
  const s=selSeg(),box=sel?.kind==='box'?scene.boxes.find(b=>b.id===sel.id):null;let pts=[];
  if(s&&result?.pose.get(s.id))pts=T.outline(result.pose.get(s.id)).poly;else if(box)pts=[[box.x,box.y],[box.x+box.w,box.y+box.d]];if(!pts.length)return;
  const m=$('plan2d').getScreenCTM();if(!m)return;const sp=pts.map(([x,y])=>{const p=$('plan2d').createSVGPoint();p.x=x;p.y=y;const q=p.matrixTransform(m);return [q.x-stage.left,q.y-stage.top];});
  const xs=sp.map(p=>p[0]),ys=sp.map(p=>p[1]),x1=Math.max(...xs),x0=Math.min(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  /* KROK 73: paletka nad dílem (není-li místo, pod ním) – nezakrývá sousední díly; poloha se pak nemění (otáčení, posun…) až do výběru jiného dílu */
  if(!palAuto){const top=y0-H-14;palAuto={x:(x0+x1)/2-W/2,y:top>=6?top:y1+14};}
  const [x,y]=clamp(palAuto.x,palAuto.y);pal.style.left=x+'px';pal.style.top=y+'px';}
$('palGrip').addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();const st=$('stage').getBoundingClientRect(),r=$('palette').getBoundingClientRect();
  palDrag={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:r.left-st.left,y:r.top-st.top};$('palGrip').setPointerCapture(e.pointerId);});
$('palGrip').addEventListener('pointermove',e=>{if(!palDrag||palDrag.id!==e.pointerId)return;e.preventDefault();palManual={x:palDrag.x+e.clientX-palDrag.sx,y:palDrag.y+e.clientY-palDrag.sy};positionPalette();});
const palEnd=e=>{if(palDrag&&palDrag.id===e.pointerId){palDrag=null;try{$('palGrip').releasePointerCapture(e.pointerId);}catch{}}};
$('palGrip').addEventListener('pointerup',palEnd);$('palGrip').addEventListener('pointercancel',palEnd);
['pointerdown','click','dblclick','wheel'].forEach(ev=>$('palette').addEventListener(ev,e=>e.stopPropagation()));
// DUPLIKOVAT: díl se připojí na volný konec vybraného dílu (preferovaný konec, jinak konec „e“), nový díl se vybere
// – opakovaným stiskem se skládá řada stejných dílů; bez volného konce se kopie položí vedle. Deska: kopie vedle.
function duplicateSel(){
  if(sel?.kind==='box'){const b=scene.boxes.find(x=>x.id===sel.id);if(!b)return;pushUndo();let n=scene.boxes.length+1;while(scene.boxes.some(x=>x.name==='K'+n))n++;
    const c={...b,id:scene.nextId++,name:'K'+n,x:b.x+b.w+100};delete c.shim;scene.boxes.push(c);sel={kind:'box',id:c.id};refresh();toast(__kbLT("Základní deska {0} zduplikována jako {1}.",[b.name,c.name]));return;}
  const s=selSeg();if(!s||!result)return;const part=data.byCode.get(s.code);if(!part)return;
  const fr=result.conn.free.filter(q=>q.seg===s.id),pref=fr.find(q=>prefPort&&q.seg===prefPort.seg&&q.port===prefPort.port)||fr.find(q=>q.port==='e')||fr[0];
  pushUndo();
  const att=pref&&attachInfo(part,pref);
  if(att){const n={id:scene.nextId++,code:part.code,flipped:s.flipped,att};if(s.posts)n.posts=true;if(s.glued)n.glued=true;if(s.noBed)n.noBed=true;/* KROK 56 */if(s.jointPosts)n.jointPosts=true;if(s.sname)n.sname=s.sname;scene.segs.push(n);sel={kind:'seg',id:n.id};multi.clear();
    refresh();const np=result.conn.free.find(q=>q.seg===n.id&&q.port===(att.my==='s'?'e':'s'));prefPort=np?{seg:n.id,port:np.port}:null;refresh();return;}
  const gm=result.pose.get(s.id),[nx,ny]=T.leftNormal(gm.h),off=part.width+60;
  const n={id:scene.nextId++,code:part.code,flipped:s.flipped,att:null,x:gm.x+nx*off,y:gm.y+ny*off,h:gm.h,z:part.typ==='segment_naj'?Math.min(gm.zs,gm.ze)-part.height:gm.zs};if(s.posts)n.posts=true;if(s.jointPosts)n.jointPosts=true;if(s.glued)n.glued=true;
  scene.segs.push(n);sel={kind:'seg',id:n.id};multi.clear();refresh();toast(fr.length?__kbL("Na volný konec nejde připojit stejný díl (zámky) – kopie položena vedle."):__kbL("Díl nemá volný konec – kopie položena vedle."),false,5000);}

/* ---------- KROK 5: duplikování – kopie sestavy (nebo vybraných dílů) „visí“ na myši ---------- */
function kbDupStart(){const s=selSeg();if(!s||!result)return;
  if(!kbDupStart.bound){kbDupStart.bound=1;svg.addEventListener('pointermove',e=>{if(mode?.kind==='dup')kbGhost(svgPoint(e));});}
  const src=multi.size?[s.id,...multi]:(sectionOf(s.id)?.ids||[s.id]);const set=new Set(src);
  let nid=scene.nextId;const map=new Map(),ronMap=new Map();for(const id of src)map.set(id,nid++);
  const clones=[];for(const id of src){const x=scene.segs.find(q=>q.id===id);if(!x)continue;const c=JSON.parse(JSON.stringify(x));c.id=map.get(id);
    delete c.link;delete c.groupId;delete c.sname;delete c.kbCopyOf;
    if(c.ron){if(!ronMap.has(c.ron.id))ronMap.set(c.ron.id,'r'+(nid++)+'-'+Date.now());c.ron={...c.ron,id:ronMap.get(c.ron.id)};}
    if(c.att&&map.has(c.att.to))c.att={...c.att,to:map.get(c.att.to)};
    else{const gm=result.pose.get(id);c.att=null;if(gm){c.x=gm.x;c.y=gm.y;c.h=gm.h;c.z=gm.part.typ==='segment_naj'?Math.min(gm.zs,gm.ze)-gm.part.height:gm.zs;}}
    clones.push(c);}
  if(!clones.length)return;
  const pts=[];for(const id of src){const gm=result.pose.get(id);if(gm)pts.push(...T.outline(gm).poly);}
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),anchor=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2];
  // konec originálu pro Enter: volný konec mimo začátek kopie (nejdál od pevného bodu)
  const root=clones.find(c=>!c.att),rootSrc=[...map].find(([o,n])=>n===root.id)[0],rg=result.pose.get(rootSrc);
  const ends=result.conn.free.filter(q=>set.has(q.seg)).sort((a,b)=>Math.hypot(b.x-rg.ps.x,b.y-rg.ps.y)-Math.hypot(a.x-rg.ps.x,a.y-rg.ps.y));
  prefPort=ends[0]?{seg:ends[0].seg,port:ends[0].port}:null;
  mode={kind:'dup',clones,src,anchor,next:nid,root:root.id};
  banner(__kbL("KOPIE: klikněte na zelený volný konec, nebo do prázdna pro volné položení. Enter = připojit za originál. Esc zruší."));refresh();}
function kbDupCommit(){const m=mode;scene.nextId=Math.max(scene.nextId,m.next);for(const c of m.clones)scene.segs.push(c);
  sel={kind:'seg',id:m.root};multi.clear();for(const c of m.clones)if(c.id!==m.root)multi.add(c.id);endMode();kbGhost(null);refresh();
  toast(m.clones.length>1?__kbLT("Zkopírováno {0} dílů.",[m.clones.length]):__kbL("Díl zkopírován."),false,2500);}
function kbDupPort(p){const m=mode,root=m.clones.find(c=>c.id===m.root),part=data.byCode.get(root.code);
  const used=new Set(m.clones.filter(c=>c.att&&c.att.to===root.id).map(c=>c.att.toPort)),lk=T.locks(part);
  const mys=['s','e'].filter(k=>!used.has(k)&&T.compatible(lk[k],p.lock));const base=attachInfo(part,p);
  if(!mys.length||!base){toast(__kbL("Kopii sem nelze připojit (zámky nebo měřítko). Klepněte na jiný konec, nebo do prázdna."),true,5000);return;}
  pushUndo();root.att={...base,my:mys[0]};kbDupCommit();}
function kbDupFree(pt){const m=mode,dx=pt.x-m.anchor[0],dy=pt.y-m.anchor[1];pushUndo();for(const c of m.clones)if(!c.att){c.x+=dx;c.y+=dy;}kbDupCommit();}
let kbGhostG=null;
function kbGhost(pt){if(!kbGhostG){kbGhostG=el('g',{id:'kb-ghost','pointer-events':'none'});svg.append(kbGhostG);}kbGhostG.replaceChildren();if(!pt||mode?.kind!=='dup')return;
  const dx=pt.x-mode.anchor[0],dy=pt.y-mode.anchor[1];
  for(const id of mode.src){const gm=result?.pose.get(id);if(!gm)continue;el('polygon',{points:T.outline(gm).poly.map(p=>(p[0]+dx)+','+(p[1]+dy)).join(' '),class:'kb-ghost-seg'},kbGhostG);}}
/* zrcadlení sestavy z paletky (↕ podle vodorovné osy, ↔ podle svislé osy) */
function kbMirror(axis){if(kbMselActive()||kbSelRoots().length>1){kbOpMirror(axis);return;}const s=selSeg();if(!s)return;const fl=inFloor(s.id),r=fl?baseRootOf(s.id):rootOf(s.id),sec=r&&sectionOf(fl?r.id:s.id);if(!sec||r.link)return;
  const [cx,cy]=sectionCentroid(sec);pushUndo();
  for(const id of descendants(r.id)){const x=scene.segs.find(q=>q.id===id);const p=data.byCode.get(x.code);if(p?.typ==='segment_obl')x.flipped=!x.flipped;if(x.ron)x.ron.hand=-x.ron.hand;if(x.att&&x.att.side)x.att.side=-x.att.side;if(x.cut)x.cut={l:x.cut.r,r:x.cut.l};}
  if(axis==='v'){r.y=2*cy-r.y;r.h=-(r.h||0);}else{r.x=2*cx-r.x;r.h=180-(r.h||0);}
  refresh();}
$('palDup').onclick=()=>{if(sel?.kind==='seg')kbDupStart();else duplicateSel();};
// KROK 7: „Přidat stejný díl“ (Ctrl+D) – jedna kopie na zvolený volný konec, nový díl se vybere
$('palSame').onclick=()=>{if(sel?.kind==='seg')duplicateSel();};
$('tbMirV').onclick=()=>kbMirror('v');$('tbMirH').onclick=()=>kbMirror('h');$('tbMove').onclick=()=>MAIN()?.openMovePanel();
function applyView(){const svg=$('plan2d'),r=svg.getBoundingClientRect();view.h=view.w*r.height/Math.max(1,r.width);svg.setAttribute('viewBox',`${view.x} ${view.y} ${view.w} ${view.h}`);const z=$('zoomPct');if(z)z.textContent=Math.round(($('stage').classList.contains('is-3d')?cam.zoom:3000/view.w)*100)+' %';placeRiseLabels();positionPalette();}
function draw2D(){
  applyView();const g=$('layer');g.replaceChildren();kbTrkReset();
  const s=selSeg(),secSel=s&&sectionOf(s.id);const collIds=new Set(colls.filter(c=>!c.level).flatMap(c=>c.ids||[]));
  if(false)for(const b of scene.boxes){
    const r=el('rect',{x:b.x,y:b.y,width:b.w,height:b.d,class:'box'+(sel?.kind==='box'&&sel.id===b.id?' sel':'')+(scene.boxLock?' locked':'')},g);if(!scene.boxLock)r.dataset.box=b.id;
    el('text',{x:b.x+12,y:b.y+26,class:'lbl-box'},g).textContent=`${b.name} · ${cm(b.w)} × ${cm(b.d)} cm · Z ${cm(b.top)} cm`;
  }
  try{kbDrawBeds(g);kbDrawBedPorts(g);}catch(e){console.error(e);}/* KROK 59, 69 */
  if(result){
    // sloupky pod segmenty
    {const clash=new Set();for(const q of colls)if(q.clash){clash.add(q.column);clash.add(q.column2);}
     for(const c of kbCols()){el('polygon',{points:c.foot.map(p=>p.join(',')).join(' '),class:'foot'+(clash.has(c)?' clash':'')},kbColG(c,g));}}
    const gTop=g;for(const gm of result.pose.values()){
      const g=kbSegG(gm.s,gTop);if(!g)continue;
      const o=T.outline(gm);const cls=['seg'];if(secSel&&secSel.ids.includes(gm.s.id))cls.push('sel-sec');if(s&&s.id===gm.s.id)cls.push('sel');if(multi.has(gm.s.id))cls.push('multi');if(collIds.has(gm.s.id))cls.push('coll');
      const poly=el('polygon',{points:o.poly.map(p=>p.join(',')).join(' '),fill:segColor(gm),class:cls.join(' ')},g);poly.dataset.seg=gm.s.id;
      if(!gm.s.noBed&&kbBedOn()){const bp=kbBedPoly(gm,o);if(bp)el('polygon',{points:bp.map(p=>p.join(',')).join(' '),class:'seg-bed'},g);}/* KROK 56: podloží – 5 mm od bočních hran, na spojích souvislé */
      // klínky zámků v osách kolejí: 1kolejný díl uprostřed, 2kolejný v ose každé koleje
      // (oblouk: skutečné poloměry kolejí; rovný díl: polovina šířky 1kolejného dílu od kraje)
      const W=gm.part.width,W1=singleWidth(gm.part.scale)||W/2,size=Math.min(W1*0.28,24);
      const offs=gm.part.typ==='segment_obl'&&gm.part.tracks?.length>1?T.trackGrades(gm,'s').map(t=>t.off):T.trackCount(gm.part)===2?[W/2-W1/2,-(W/2-W1/2)]:[0];
      for(const [port,sAt] of [['s',0],['e',gm.g.L]]){const lock=port==='s'?gm.ps.lock:gm.pe.lock;if(lock==='-')continue;
        const lp=gm.g.at(sAt),h=gm.h+lp.h,[nx,ny]=T.leftNormal(h),tx=Math.cos(h*Math.PI/180),ty=Math.sin(h*Math.PI/180);
        for(const off of offs){const base=gm.toW(lp.x,lp.y),cx=base[0]+nx*off,cy=base[1]+ny*off;
          // Klínek leží celý uvnitř segmentu kousek od hrany konce. A = výstupek: hrot ven; U = otvor: hrot dovnitř.
          const inward=port==='e'?-1:1,m=size*0.3,len=size*0.7;
          const near=[cx+tx*inward*m,cy+ty*inward*m],far=[cx+tx*inward*(m+len),cy+ty*inward*(m+len)];
          const [tip,baseP]=lock==='A'?[near,far]:[far,near];
          const b1=[baseP[0]-nx*size*0.35,baseP[1]-ny*size*0.35],b2=[baseP[0]+nx*size*0.35,baseP[1]+ny*size*0.35];
          el('polygon',{points:[tip,b1,b2].map(p=>p.join(',')).join(' '),class:'wedge'},g);}}
      if(gm.pf){const f=gm.pf,tx=Math.cos(f.out*Math.PI/180),ty=Math.sin(f.out*Math.PI/180),[nx,ny]=T.leftNormal(f.out),m=size*0.3,len=size*0.7; // KROK 31/32: odbočka (výstupky A / otvory U)
        let tip=[f.x-tx*m,f.y-ty*m],bp=[f.x-tx*(m+len),f.y-ty*(m+len)];if(f.lock==='U')[tip,bp]=[bp,tip];el('polygon',{points:[tip,[bp[0]-nx*size*0.35,bp[1]-ny*size*0.35],[bp[0]+nx*size*0.35,bp[1]+ny*size*0.35]].map(q=>q.join(',')).join(' '),class:'wedge'},g);}
      const mid=gm.g.at(gm.g.L/2),mp=gm.toW(mid.x,mid.y);
      if(gm.s.cut?.piece){const t=el('text',{x:mp[0],y:mp[1],class:'lbl-seg cut',transform:`rotate(${gm.h+mid.h} ${mp[0]} ${mp[1]})`},g);if(gm.s.cut.edge){t.textContent='✂ '+fmt(gm.s.cut.l,0)+' / '+fmt(gm.s.cut.r,0)+' mm';el('title',{},t).textContent=__kbLT("#{0} {1} – zkrátit a zkosit podle hrany základní desky: hrany {2} / {3} mm, úhel {4}° (režim Expert)",[gm.s.id,gm.part.code,fmt(gm.s.cut.l,1),fmt(gm.s.cut.r,1),fmt(gm.s.cut.ang,1)]);}
        else{t.textContent='✂';el('title',{},t).textContent=__kbLT("#{0} {1} – zkrátit na {2} mm",[gm.s.id,gm.part.code,fmt(gm.s.cut.l,1)]);}}
      else el('text',{x:mp[0],y:mp[1],class:'lbl-seg',transform:`rotate(${gm.h+mid.h} ${mp[0]} ${mp[1]})`},g).textContent='#'+gm.s.id+' '+gm.part.code.replace(/^TEST-/,'')+(gm.part.typ==='segment_vyj'?` · ${pc(gm.gS)}→${pc(gm.gE)} %${gm.gE<-0.005?' ↘':''}`:gm.part.typ==='segment_naj'?` · ${fmt(gm.gS,2)} %`:Math.abs(gm.G)>0.005?` · ${fmt(Math.abs(gm.G),2)} %`:'')+(gm.s.zEnd?' · Z':'')+(gm.s.zLock?' 🔒':'')+(gm.s.pLock?' 📌':''); // KROK 36/37
    }
    for(const c of kbCols()){const on=colHl?.keys.has(colPk(c));el('polygon',{points:c.post.map(p=>p.join(',')).join(' '),class:'post'+(c.error?' err':c.zEnd?' zend':'')+(c.manual?' man':'')+(on?' hlc':'')},kbColG(c,g));
      if(on)el('circle',{cx:c.pos[0],cy:c.pos[1],r:42,class:'hl-col'},g);}
    // označení sloupků (typ bez počtu SR); u sloupku mimo hladinu odchylka dráhy od nejbližší hladiny
    {const lab=kbCols().map(c=>({c,...postLabel(c)}));
      for(const L of lab){const c=L.c,p=c.items[0];if(c.side>0){const mate=lab.find(o=>o.c.side<0&&o.c.items[0].section===p.section&&Math.abs(o.c.items[0].d-p.d)<1);if(mate&&mate.t===L.t)continue;}
        const cx=c.post.reduce((a,q)=>a+q[0],0)/c.post.length,cy=c.post.reduce((a,q)=>a+q[1],0)/c.post.length,[nx,ny]=T.leftNormal(c.dirH);
        const t=el('text',{class:'lbl-post'+(L.bad?' bad':L.c?.zEnd?' z':'')},g);t.dataset.kbs=String(p.seg??p.section);t.textContent=L.t;if(L.tip)el('title',{},t).textContent=L.tip;
        Object.assign(t.dataset,{cx,cy,ux:nx*c.side,uy:ny*c.side,n:L.t.length});}}
    // návrh sloupků vybraného neosazeného úseku (jen náhled)
    if(secSel&&!secSel.placed)for(const p of result.posts.filter(p=>p.section===secSel.root)){const on=colHl?.keys.has(colPk(p));el('polygon',{points:p.post.map(q=>q.join(',')).join(' '),class:'post-preview'+(p.error?' err':'')+(on?' hlc':'')},g);if(on)el('circle',{cx:p.pos[0],cy:p.pos[1],r:42,class:'hl-col'},g);}
    // režim „Napojit k desce“: hrany desek k výběru
    if(mode&&mode.kind==='board'){for(const b of scene.boxes){const c=[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.d],[b.x,b.y+b.d]];
      c.forEach((p,i)=>{const q=c[(i+1)%4];const l=el('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],class:'edge-pick'},g);l.dataset.edge=b.id+':'+i;el('title',{},l).textContent=__kbLT("Hrana základní desky {0}",[b.name]);});}
      const p=mode.port;el('circle',{cx:p.x,cy:p.y,r:20,class:'port ok pref'},g);}
    // jméno sestavy u začátku (pevného bodu)
    for(const sec of result.secs){const g0=result.pose.get(sec.root);if(!g0||!sec.name||hiddenSecRoots().has(sec.root))continue;const [nx,ny]=T.leftNormal(g0.h),off=g0.part.width/2+40;
      const ts=el('text',{x:g0.ps.x+nx*off,y:g0.ps.y+ny*off,class:'lbl-sec'},g);ts.textContent=sec.name;ts.dataset.kbs=String(sec.root);}
    // u nejvyššího konce každého stoupání: převýšení celého stoupání a výška horní plochy
    for(const sec of result.secs){const ch=sec.chain.map(c=>({...c,gm:result.pose.get(c.id)}));const isC=c=>c.gm&&(['segment_naj','segment_vyj'].includes(c.gm.part.typ)||Math.abs(c.gm.G)>0.005);
      for(let i=0;i<ch.length;i++){if(!isC(ch[i]))continue;let j=i;while(j+1<ch.length&&isC(ch[j+1]))j++;
        const a=ch[i],b=ch[j],zA=a.entry==='s'?a.gm.zs:a.gm.ze,zB=b.entry==='s'?b.gm.ze:b.gm.zs,pA=a.entry==='s'?a.gm.ps:a.gm.pe,pB=b.entry==='s'?b.gm.pe:b.gm.ps;
        const rise=Math.abs(zB-zA);if(rise>=5){const top=zB>zA?pB:pA,gm=zB>zA?b.gm:a.gm,[nx,ny]=T.leftNormal(top.out),u=[Math.cos(top.out*Math.PI/180),Math.sin(top.out*Math.PI/180)];
          // dva řádky vždy pod sebou; velikost písma stálá na obrazovce (přepočet při zoomu v placeRiseLabels)
          const t=el('text',{class:'lbl-rise'},g);t.textContent=__kbLT("▲ převýšení {0} mm",[fmt(rise,1)]);
          const t2=el('text',{class:'lbl-rise sub'},g);t2.textContent=__kbLT("horní plocha Z {0} cm",[cm(Math.max(zA,zB))]);
          for(const e of [t,t2])Object.assign(e.dataset,{kbs:String(gm.s.id),tx:top.x,ty:top.y,nx,ny,ux:u[0],uy:u[1],hw:gm.part.width/2,n:Math.max(t.textContent.length,t2.textContent.length)});t.dataset.row='0';t2.dataset.row='1';}
        i=j;}}
    // u křížení drah: světlá výška (konstrukce, v režimu Expert nad kolejnicí)
    for(const c of colls){if(!c.cross||!c.pos)continue;const bad=!c.level;const t=el('text',{class:'lbl-cross'+(bad?' bad':c.level==='warn'?' warn':''),x:c.pos[0],y:c.pos[1]},g);
      t.dataset.kbs=String((c.ids||[])[0]??'');t.dataset.kbs2=String((c.ids||[])[1]??'');t.textContent=T.SETTINGS.expert&&c.clear!=null?__kbLT("↕ {0} mm nad kolejnicí",[fmt(c.clear,1)]):__kbLT("↕ podjezd {0} mm",[fmt(c.structural,1)]);}
    // zlomy stoupání ve spojích dílů: barva jako v Kontrolách (modrá = varování nad limitem, zelená = v limitu)
    {const limV=T.SETTINGS.kinkLimit,limC=T.SETTINGS.kinkLimitConcave??limV;for(const k of T.kinks(result)){const v=Math.max(k.hrb,k.udoli);if(!(v>0.05))continue;const cv=k.hrb>=k.udoli,lim=(cv?limV:limC)+(T.SETTINGS.kinkTol||0),over=v>lim+0.005,kcls=over?'err':(!cv&&v>1.005?'warn':'ok');
      const t=el('text',{class:'lbl-kink '+kcls},g);t.textContent=(over?'⚠ ':'')+__kbLT("{0} zlom {1} %",[cv?'∧':'∨',fmt(v,2)]);
      el('title',{},t).textContent=__kbLT("{0} zlom {1} % mezi #{2} a #{3} ({4} → {5} %), limit {6} %{7}.",[cv?__kbL("Konvexní (vypouklý)"):__kbL("Konkávní (vydutý)"),fmt(v,2),k.a,k.b,spc(cv?k.ga:k.ua),spc(cv?k.gb:k.ub),fmt(lim,1),over?__kbL(" – překročen"):'']);
      const [nx,ny]=T.leftNormal(k.dir);Object.assign(t.dataset,{kbs:String(k.a),kbs2:String(k.b),tx:k.pos[0],ty:k.pos[1],nx,ny,hw:k.width/2,n:t.firstChild.textContent.length});}}
    // KROK 96: S-oblouk – doporučení (protisměrné oblouky bez rovné koleje na délku vozu), po kolejích
    for(const sc of T.sCurves(result)){const t=el('text',{class:'lbl-kink warn scurve'},g);t.textContent=__kbLT("S {0} mm",[sc.len]);
      el('title',{},t).textContent=kbSCurveText(sc);const [nx,ny]=T.leftNormal(sc.dir);
      Object.assign(t.dataset,{kbs:String(sc.a),kbs2:String(sc.b),tx:sc.pos[0],ty:sc.pos[1],nx,ny,hw:sc.width/2,n:t.firstChild.textContent.length});}
    // místa rozdělení sestav
    for(const [a,b] of scene.breaks||[]){const q=splitPort(a,b);if(!q)continue;const [nx,ny]=T.leftNormal(q.dir),w=q.width/2+18;
      const ln=el('line',{class:'split-mark',x1:q.x-nx*w,y1:q.y-ny*w,x2:q.x+nx*w,y2:q.y+ny*w},g);el('title',{},ln).textContent=__kbL("Rozdělení sestavy");}
    placeRiseLabels();
    // zvýraznění dílů a sloupků z Kontrol
    if(hl){for(const id of hl.segs){const gm=result.pose.get(id);if(!gm)continue;el('polygon',{points:T.outline(gm).poly.map(p=>p.join(',')).join(' '),class:'hl-seg'},g);}
      for(const [x,y] of hl.pts)el('circle',{cx:x,cy:y,r:45,class:'hl-post'},g);}
    // KROK 102: režim Upravit sloupky – úchyty sloupků vybrané sestavy
    if(mode&&mode.kind==='postEdit'){const L=peList();mode.list=L;const r=Math.max(peSingle?7:12,view.w/(peSingle?220:140));
      for(let i=0;i<L.length;i++){const q=L[i];const c=el('circle',{cx:q.pos[0],cy:q.pos[1],r,class:'kb-pe'+(q.fixed?' fix':q.manual?' man':'')+(q.error?' bad':'')+(mode.selD!=null&&Math.abs(mode.selD-q.d)<0.5&&(!peSingle||q.side===mode.selSide)?' on':'')},g);c.dataset.pe=i;
        const tt=document.createElementNS('http://www.w3.org/2000/svg','title');tt.textContent=q.fixed?__kbL("Tento sloupek nelze posunout ani odebrat (konec, spoj, výjezd, Rondela nebo patro).")+' '+q.name:(q.name+(q.error?' – '+q.error:''));c.appendChild(tt);}
      const gh=el('circle',{cx:0,cy:0,r,class:'kb-pe ghost',id:'kb-peGhost'},g);gh.style.display='none';}
    // režim výběru desky (umístit na základnu / zarovnat k deskám)
    if(mode&&mode.kind==='pickBox'){for(const b of scene.boxes){const r=el('rect',{x:b.x,y:b.y,width:b.w,height:b.d,class:'box-pick'+(mode.picked?.includes(b.id)?' on':'')},g);r.dataset.pickbox=b.id;el('title',{},r).textContent=__kbLT("Základní deska {0}, Z {1} cm",[b.name,cm(b.top)]);}}
    // volné konce v režimu „KAM“
    if(mode&&(mode.kind==='place'||mode.kind==='attach'||mode.kind==='dup')){
      const moving=mode.kind==='attach'?descendants(mode.segId):new Set();
      const part=data.byCode.get(mode.kind==='attach'?scene.segs.find(x=>x.id===mode.segId)?.code:mode.kind==='dup'?mode.clones.find(c=>c.id===mode.root)?.code:mode.code);
      for(const p of result.conn.free){if(moving.has(p.seg))continue;const lk=part&&T.locks(part);const ok=lk&&(T.compatible(lk.s,p.lock)||T.compatible(lk.e,p.lock));
        const pref=prefPort&&prefPort.seg===p.seg&&prefPort.port===p.port;
        const c=el('circle',{cx:p.x,cy:p.y,r:pref?22:16,class:'port '+(ok?'ok':'bad')+(pref?' pref':'')},g);c.dataset.port=p.seg+':'+p.port;
        const t=el('title',{},c);t.textContent=ok?__kbL("Připojit sem"):__kbL("Nekompatibilní zámky – klikněte pro vložení XA/XU");}
      // KROK 31: odbočka dílu z DXF – nový díl se položí na její konec (bez trvalého spojení)
      if(mode.kind==='place')for(const p of result.conn.freeF||[]){const lk=part&&T.locks(part);const ok=lk&&p.scale===part.scale&&(T.compatible(lk.s,p.lock)||T.compatible(lk.e,p.lock));
        const c=el('circle',{cx:p.x,cy:p.y,r:16,class:'port '+(ok?'ok':'bad')},g);c.dataset.port=p.seg+':f';el('title',{},c).textContent=__kbL("Odbočka – položit sem nový díl (nová sestava, bez trvalého spojení)");}
      /* KROK 76: Připojit k… – i na volný konec odbočky (celá sestava se na něj přesune) */
      if(mode.kind==='attach'){const own=stackIds(rootOf(mode.segId)?.id??mode.segId);for(const p of result.conn.freeF||[]){if(own.has(p.seg))continue;
        const ok=result.conn.free.some(q=>own.has(q.seg)&&q.scale===p.scale&&T.compatible(q.lock,p.lock));
        const c=el('circle',{cx:p.x,cy:p.y,r:16,class:'port '+(ok?'ok':'bad')},g);c.dataset.port=p.seg+':f';el('title',{},c).textContent=__kbL("Odbočka – napojit sem celou sestavu (bez trvalého spojení, jen kontrola)");}}
    }
  }
}

/* ---------- panel vybraného úseku ---------- */
// KROK 49: informace o vybraných dílech hlavního programu (základní desky, rámy…) v panelu Vybraný díl
function kbBoardInfo(bs,M){const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const name=b=>esc(M.boardName?M.boardName(b):(b.catalogCode||b.type||''))+' #'+b.id,code=b=>esc(M.boardLabel?M.boardLabel(b):(b.catalogCode||''))+' #'+b.id;
  const cat=b=>b.category==='ram'?__kbL("Rám"):b.category==='deska'?__kbL("Základní deska"):__kbL("Díl");
  if(bs.length>1){const shown=bs.slice(0,15).map(b=>`<li>${cat(b)} ${code(b)} · Z ${cm(b.z||0)} / ${cm((b.z||0)+(b.t||0))} cm</li>`).join('');
    return `<div class="lp-title">${__kbLT("Vybráno dílů: {0}",[bs.length])}</div><ul class="kb-binfo">${shown}${bs.length>15?'<li>…</li>':''}</ul>`;}
  const b=bs[0],all=M.boards,lay=M.layers?.[b.layer??1],uns=new Set(M.unsupportedIds?.()||[]),rows=[];
  rows.push([__kbL("Rozměry"),`${cm(b.w)} × ${cm(b.h)} × ${cm(b.t||0)} cm`]);
  rows.push([__kbL("Výška Z"),`${__kbL("spodní")} ${cm(b.z||0)} cm · ${__kbL("horní")} ${cm((b.z||0)+(b.t||0))} cm`]);
  if(lay)rows.push([__kbL("Vrstva"),esc(M.layerName?M.layerName(lay):'')]);
  if(b.category==='deska'){const sa=all.filter(q=>q.supportParentId===b.id),byT=new Map();sa.forEach(q=>byT.set(q.t,(byT.get(q.t)||0)+1));
    const jp=b.joinParentId!=null?all.find(q=>q.id===b.joinParentId):null,kids=all.filter(q=>q.joinParentId===b.id);
    const sup=sa.length?[...byT].map(([t,n])=>`${n}× SA ${cm(t)} cm`).join(', '):jp?`${__kbL("připojena k")} ${code(jp)}`:(b.z||0)<=1?__kbL("stojí na podlaze"):uns.has(b.id)?`<span class="err">${__kbL("bez podpory")}</span>`:__kbL("rám nebo díl pod deskou");
    rows.push([__kbL("Podpora"),sup]);if(kids.length)rows.push([__kbL("Připojené desky"),kids.map(code).join(', ')]);}
  return `<div class="lp-title">${cat(b)} ${name(b)}</div><table class="kb-binfo">${rows.map(([k,v])=>`<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table><p class="hint">${__kbL("Polohu změníte tažením ve výkresu, další úpravy jsou v paletce u výběru a v panelu vlevo.")}</p>`;}
function renderInfo(){
  const box=$('secInfo'),s=selSeg();
  if(sel?.kind==='box'){const b=scene.boxes.find(x=>x.id===sel.id);box.innerHTML=`<div class="lp-title">${__kbL("Základní deska")} ${b.name}</div><div class="lp-subt">${cm(b.w)} × ${cm(b.d)} ${__kbL("cm, horní plocha Z")} ${cm(b.top)} cm${b.shim?__kbLT(", podložky {0} mm pod SA sloupky",[b.shim.t]):''}</div><p class="hint">${__kbL("Rozměry upravíte v polích výše a tlačítkem „Použít rozměry“. Základní desku posunete tažením ve výkresu, smažete klávesou Delete.")}</p>`;return;}
  if(!s||!result){const M=MAIN(),bs0=(M?.selectedBoards||[]).filter(b=>b.supportParentId==null),bs=bs0.filter(b=>!(b.joinParentId!=null&&bs0.some(q=>q.id===b.joinParentId)));if(bs.length){box.innerHTML=kbBoardInfo(bs,M);return;} // KROK 49: vybrané díly hlavního programu
    box.innerHTML=__kbL("<p class=\"lp-empty\">Nic. Klikněte na díl nebo základní desku ve výkresu.</p>");return;}
  const sec=sectionOf(s.id),root=rootOf(s.id),rp=data.byCode.get(root.code),P=data.params[gm0scale(s)];
  const gm=result.pose.get(s.id);const posts=result.posts.filter(p=>p.section===sec?.root);
  const cols=sec?.placed?result.columns.filter(c=>c.items.some(p=>p.section===sec.root)):posts.map(p=>({pos:p.pos,side:p.side,post:p.post,items:[p],error:p.error,base:p.strut?.ok?p.strut.name:null,sr:p.strut?.ok?p.strut.sr:0}))
  const isNaj=rp?.typ==='segment_naj';
  // oddělená část sestavy navazuje výškou na sousední sestavu (pevný bod je tam)
  const linked=sec&&!sec.ids.includes(root.id)?sectionOf(root.id):null;
  const level=[...posts].sort((a,b)=>a.d-b.d).find(p=>p.strut);
  const hasVyj=sec&&sec.ids.some(id=>result.pose.get(id)?.part.typ==='segment_vyj');
  const free=result.conn.free.some(q=>q.seg===s.id&&q.lock!=='-');
  // souhrn sloupků podle typu
  // sloupky v pořadí podél dráhy od pevného bodu (levý před pravým); souhrn typů v pořadí prvního výskytu
  const dOf=c=>(c.items.find(p=>p.section===sec?.root)||c.items[0]).d;cols.sort((a,b)=>dOf(a)-dOf(b)||a.side-b.side);
  const byType=new Map();for(const c of cols){const k=colKey(c);byType.set(k,(byType.get(k)||0)+1);}
  const chips=[...byType].map(([k,n])=>`<button type="button" class="${k==='err'?'err':''}${colHl?.key===k&&colHl.sec===sec?.root?' on':''}" data-colkey="${k}${__kbL("\" title=\"Zvýraznit sloupky")} ${k==='err'?__kbL("s chybou"):k} ${__kbL("ve výkresu\">")}${k==='err'?__kbL("chyba"):k}<br>${n}</button>`).join('')+`<span class="sum">∑<br>${cols.length}</span>`;
  let nm=gm.part.names?.loc?.replace(/^TEST /,'')||'';
  if(gm.part.typ==='segment_rov'&&!/\d\s*cm\b/.test(nm)){const Lc=gm.g.L/10;nm+=' '+Lc.toLocaleString(__kbLocale(),{maximumFractionDigits:2})+' cm';} // KROK 30: délka rovného segmentu (u zkráceného skutečná)
  // patro nad sestavou: místo sklonu a úprav sestavy ovládání patra
  const ron=ronOfSec(sec),ronFixed=!!(s.ron&&gm.part.typ!=='segment_vyj');
  const ronBlock=ron?(()=>{const segs=ronSegs(ron.id),vy=segs.map(x=>result.pose.get(x.id)).find(g=>g?.part.typ==='segment_vyj'),nj=segs.map(x=>result.pose.get(x.id)).find(g=>g?.part.typ==='segment_naj');
    const tot=ron.turns+ron.n,std=vy&&vy.rondela&&!vy.rondela.bad,base=nj?Math.min(nj.zs,nj.ze)-nj.part.height:0,bx=nj&&scene.boxes.find(q=>najOnBoxXY(nj,q)&&Math.abs(q.top-base)<=T.SETTINGS.heightTolerance);
    return `<h4>${__kbL("Hotová Rondela")}</h4><p class="hint keep"><b>${ron.base}${ron.n?` + ${ron.n}× ${ron.ext}`:''}</b> – ${fmt(tot,1).replace(/,0$/,'')} ${tot<5&&tot>1?__kbL("otáčky"):tot===1?__kbL("otáčka"):__kbL("otáček")}, ${ron.tracks}${__kbL("kolejná,")} ${ron.hand>0?'↻':'↺'}, ${ron.scale}${__kbL(". Kompletní balení: všechny díly i sloupky.")}</p>
    <dl class="lp-kv"><dt>${__kbL("Začátek výjezdu nad základní deskou")}</dt><dd>${vy?cm(Math.min(vy.zs,vy.ze)-base):'–'} cm</dd><dt>${__kbL("Výjezd")}</dt><dd>${std?__kbL("výjezdové sloupky"):vy&&Math.abs(vy.vt)>1e-6?__kbLT("naklopen o {0} %",[pc(vy.vt)]):__kbL("navazuje dál")}</dd></dl>
    <div class="lp-g2"><button id="dr-ronEdit" type="button" class="it-primary">${__kbL("Upravit Rondelu…")}</button>${T.SETTINGS.expert?`<button id="dr-ronExplode" type="button" title="${__kbL("Rondela se změní na jednotlivé díly (ve výkazu segmenty a sloupky zvlášť)")}">${__kbL("Rozložit na díly")}</button>`:''}</div>${T.SETTINGS.expert?'':`<p class="hint keep">${__kbL("Rozložit Rondelu na jednotlivé díly lze v režimu Expert.")}</p>`}${(()=>{ // KROK 33
      if(!s.ron||gm.part.typ!=='segment_obl')return '';if(s.ronSw){const nx=ronNextArc(s.id);/* KROK 100: i u vyměněného segmentu jde přidat další odbočku */return `<div class="lp-g2"><button id="dr-ronSwBack" type="button">${__kbL("Vrátit obloukový segment")}</button><button id="dr-ronSwNext" type="button" ${nx?'':'disabled'} title="${__kbL("Další obloukový segment Rondely (ve směru jízdy) se vymění za stejný segment s odbočkou.")}">${__kbL("Další odbočka ▶")}</button></div><p class="hint keep">${__kbLT("Odboček v Rondele: {0}. Další odbočku přidáte tlačítkem Další odbočka nebo výběrem jiného obloukového segmentu.",[ronSegs(s.ron.id).filter(x=>x.ronSw).length])}</p>`;}
      const tl=ronTurnouts(gm.part);if(!tl.length)return '';
      return `<div class="lp-g2">${tl.map(p=>`<button type="button" class="dr-ronSw" data-code="${p.code}" title="${p.names?.loc||p.code}">${__kbL("Vyměnit za segment s odbočkou")}${tl.length>1?' '+p.code:''}</button>`).join('')}</div><p class="hint keep">${__kbL("Obloukový segment Rondely lze vyměnit za segment s odbočkou se stejným poloměrem a úhlem. Odbočka vede vždy ven z kruhu. Rondela zůstává kompletní, segment s odbočkou je ve výkazu dílů navíc.")}</p>`;})()}
    <div class="lp-fld"><label for="dr-najZ">${__kbL("Spodní plocha nájezdu Z [cm]")}</label><input id="dr-najZ" type="number" step="0.1" value="${(base/10).toFixed(2)}"><button id="dr-najPick" type="button" title="${__kbL("Vybrat základní desku, na jejíž horní plochu nájezd dosedne")}">${__kbL("Na základní desku…")}</button></div>
    <p class="hint keep ${bx?'':'err'}">${bx?__kbLT("Nájezd leží na základní desce {0}.",[bx.name]):__kbL("Nájezd neleží na žádné základní desce – zadejte výšku základní desky nebo ji vyberte.")}</p>
    <p class="hint">${__kbL("Díly a sloupky kruhu jsou dané výrobkem. Volný je jen výjezd: při napojení na základní desku nebo další dráhu se může naklonit (zlom do")} ${fmt(T.SETTINGS.kinkLimit,1)} ${__kbL("%). Výjezdové sloupky z balení se použijí, když výjezd zůstane na svém místě.")}</p>`;})():'';
  const fsegs=floorSegsOf(sec),isFloor=fsegs.length>0,fN=fsegs[0]?.link.n||1,below=isFloor?sectionOf(fsegs[0].link.src):null,srh=srHOf(sec?.scale||gm0scale(s));
  const floorBlock=isFloor?`<h4>${__kbL("Patro")}</h4><p class="hint keep">${__kbL("Patro")} ${floorInfo(sec).level} ${__kbL("nad sestavou")} ${below?.name||'–'}${__kbL(". Sleduje její polohu, otočení i sklon; sloupky patra stojí na společných sloupcích se sestavou pod ním (+")} ${fN}× SR).</p>
    <div class="lp-fld3"><label for="dr-floorN">${__kbL("Výš o nástavbové sloupky SR")}</label><input id="dr-floorN" type="number" min="1" step="1" value="${fN}"><button id="dr-floorDn" type="button" title="${__kbL("O jeden SR níž")}" aria-label="${__kbL("O jeden SR níž")}">▼</button><button id="dr-floorUp" type="button" title="${__kbL("O jeden SR výš")}" aria-label="${__kbL("O jeden SR výš")}">▲</button></div>
    <p class="hint">1× SR = ${fmt(srh/10,2)} cm; patro je ${fmt(fN*srh/10,2)} ${__kbL("cm nad sestavou pod ním.")}</p>
    <div class="lp-g2"><button id="dr-floorBase" type="button" title="${__kbL("Vybrat sestavu, nad kterou patro leží")}">${__kbL("Vybrat sestavu pod ním")}</button><button id="dr-floorUnlink" type="button" title="${__kbL("Patro zůstane na místě jako samostatná sestava a přestane sledovat sestavu pod sebou")}">${__kbL("Zrušit propojení")}</button></div>
    <button id="dr-addFloor" type="button" class="lp-full" style="margin-top:6px" title="${__kbL("Přidat další patro nad toto patro")}">${__kbL("▤ Přidat další patro")}</button>
    <p class="hint">${__kbL("Díly patra můžete mazat a k volným koncům připojovat vlastní díly.")}</p>`:'';
  box.innerHTML=`<div class="lp-title">#${s.id} ${gm.part.code}</div>
    <div class="lp-subt">${nm}${multi.size?__kbLT(" · vybráno {0} dílů",[multi.size+1]):''}</div>
    <div class="lp-stack" style="margin-top:6px"><label for="dr-secName">${__kbL("Název sestavy")}</label><input id="dr-secName" type="text" value="${(sec?.name||'').replace(/"/g,'&quot;')}"></div>
    <div class="lp-subt">${sec?.sloped?__kbL("Stoupání"):__kbL("Vodorovná")} · ${sec?.ids.length||1} ${(sec?.ids.length||1)===1?__kbL("díl"):(sec?.ids.length||1)<5?__kbL("díly"):__kbL("dílů")}${sec?.loop?__kbL(" (okruh)"):''} · ${isFloor?__kbLT("patro nad {0}",[below?.name||'–']):linked?__kbLT("navazuje na {0}",[linked.name]):__kbLT("pevný bod #{0}",[root.id])}${hasVyj?` · ${secGlued(sec)?__kbL("slepený spoj"):__kbL("typový sloupek ve spoji")}`:''}</div>
    <dl class="lp-kv">
      <dt>${__kbL("Horní plocha Z (začátek)")}</dt><dd>${cm(gm.zs)} cm</dd>
      <dt>${__kbL("První sloupek")}</dt><dd>${level&&!level.error&&level.strut?.ok?level.strut.name+(level.strut.sr?' + '+level.strut.sr+'× SR':''):'–'}</dd>
      <dt>${__kbL("Max. vzdálenost sloupků")}</dt><dd>${cm(result.max)} cm</dd></dl>
    ${s.link||ronFixed?'':`<h4>${__kbL("Sklon")}</h4>
    ${gradeBlock(s,gm,sec,P)}
    ${riseBlock(s,sec,P)}`}
    <h4>${__kbL("Spojení konců")}</h4>
    <button type="button" id="kbAxBtn" class="kb-full kb-axbtn" aria-pressed="${window.__kbAxOn?'true':'false'}" title="${(()=>{try{return kbAxW().tip.replace(/"/g,'&quot;');}catch(e){return '';}})()}">${KB_IC_AX} ${__kbL("Osy konců – spojit sestavy")}</button>
    <button type="button" id="dr-joinAll" class="kb-full" style="margin-top:6px" title="${__kbL("Najde spojení volných konců dráhy z katalogových dílů – varianty s náhledem")}">${KB_IC_JOIN} ${__kbL("Spojit volné konce…")}</button><p class="hint">${__kbL("Spojit volné konce: pracuje se sestavou vybraného dílu, nebo se všemi vybranými sestavami.")}</p>
    ${(()=>{const ids=sec?sec.ids:[s.id],segs=ids.map(id=>scene.segs.find(q=>q.id===id)).filter(Boolean),n=segs.length,zA=segs.filter(x=>x.zLock).length,pA=segs.filter(x=>x.pLock).length,ck=(a)=>a===n&&n?' checked':'',ind=a=>a>0&&a<n?'1':'0';
      return `<div class="kb-lockgrid"><span></span><span class="kb-lg-h">${multi.size?__kbLT("Díly ({0})",[multi.size+1]):__kbL("Díl")}</span><span class="kb-lg-h">${__kbL("Sestava")}</span>
      <span>🔒 ${__kbL("Zamknout výšku")}</span><label><input id="dr-segZLock" type="checkbox"${s.zLock?' checked':''}></label><label><input id="dr-secZLockC" type="checkbox"${ck(zA)} data-ind="${ind(zA)}"></label>
      <span>📌 ${__kbL("Zamknout polohu")}</span><label><input id="dr-segPLock" type="checkbox"${s.pLock?' checked':''}></label><label><input id="dr-secPLockC" type="checkbox"${ck(pA)} data-ind="${ind(pA)}"></label></div>`;})()}
    <p class="hint">${__kbL("Částečně zamčená sestava ukazuje „–“. Kliknutím se zamkne celá sestava, dalším kliknutím se celá odemkne.")} ${__kbL("Díl se zamčenou výškou se nedá posunout ve výšce. Změny, které by jeho výšku změnily (Z, Položit na…, sklon, posun, výplň mezery), se vrátí.")} ${__kbL("Díl se zamčenou polohou se nedá posunout ani otočit v půdorysu; nástroj Osy konců posune vždy sestavu bez zámku.")}</p>
    ${kbBedOn()?(()=>{const ids=sec?sec.ids:[s.id],segs=ids.map(id=>scene.segs.find(q=>q.id===id)).filter(Boolean),on=segs.filter(x=>!x.noBed).length,pcs=T.bedBill({...scene,segs},data.parts,data.byCode).rows.reduce((a,r)=>a+r.used,0);/* KROK 88: podloží na dráze ve Vybraném dílu */
      return `<h4>${__kbL("Podloží")}</h4><label class="lp-chk"><input id="dr-asmBed" type="checkbox"${on===segs.length&&segs.length?' checked':''} data-ind="${on>0&&on<segs.length?1:0}"> <span>${__kbL("Podloží pod sestavou")} <b>${String(sec?.name||'').replace(/</g,'&lt;')}</b></span></label>
      <p class="hint keep">${__kbL("Díl")} #${s.id}: ${kbBedDesc(s.code)}${sec?' · '+__kbLT("sestava celkem {0} ks podloží",[pcs]):''}</p>
      <div class="lp-stack" style="margin-top:8px"><label for="dr-bedRes">${__kbL("Rezerva rovného podloží [%]")}</label><input id="dr-bedRes" type="number" min="0" max="100" step="1" value="${scene.bedRes??10}"></div>
      <p class="hint keep">${__kbL("Rovné podloží se počítá podle celkové délky rovných dílů s podložím + rezerva na chyby při řezání.")}</p>`;})():''}
    ${isFloor?floorBlock:ron?ronBlock:`<h4>${__kbL("Sestava")}</h4>
    ${hasVyj?`<div class="lp-stack"><label for="dr-exitMode">${__kbL("Režim spojů")}</label><select id="dr-exitMode"><option value="strict"${secGlued(sec)?'':' selected'}${__kbL(">typový sloupek ve spoji (důsledně)")}</option><option value="glued"${secGlued(sec)?' selected':''}${__kbL(">slepený spoj, sloupky i mimo spoje")}</option></select></div>
    <p class="hint">${secGlued(sec)?__kbL("Spoje se nemusí podpírat – po sestavení je nutné celou dráhu důkladně slepit."):__kbL("Výšky se přizpůsobí hladinám sloupků; napojení na základní desku pak nemusí výškově vyjít.")}</p>`:''}
    ${(()=>{const rp=sec&&sec.ids.some(id=>scene.segs.find(q=>q.id===id)?.ronPat);if(!rp)return '';const on=sec.ids.some(id=>scene.segs.find(q=>q.id===id)?.ronPat?.on),st=fmt(P?.sl_krok_deg||30,0);return T.SETTINGS.expert?`<label class="lp-chk"><input id="dr-ronPat" type="checkbox"${on?' checked':''}> ${__kbLT("Sloupky po {0}° (jako Rondela)",[st])}</label><p class="hint">${__kbL("Vypnuto: sloupky podle běžného pravidla největší vzdálenosti.")}</p>`:`<p class="hint keep">${on?__kbLT("Sloupky po {0}° jako u Rondely (změna v režimu Expert).",[st]):__kbL("Sloupky podle běžného pravidla (změna v režimu Expert).")}</p>`;})()}
    <div class="lp-g2"><button id="dr-asmDir" type="button" class="lp-ico" title="${__kbL("Obrátit směr dráhy: každý díl se otočí konci naopak (zámky a šipky se obrátí), půdorys i výšky zůstanou")}"><b>⇄</b>${__kbL("Obrátit směr")}</button><button id="dr-asmReverse" type="button" class="lp-ico" title="${__kbL("Obrátit sklon: stoupání na klesání a naopak (pevný bod zůstává)")}"><b>⇅</b>${__kbL("Obrátit sklon")}</button></div>
    <button id="dr-asmBoards" type="button" class="lp-full" style="margin-top:6px" title="${__kbL("Nájezd na spodní základní desku a výjezd na horní základní desku – dopočítá stoupání")}">${__kbL("⇕ Zarovnat k základním deskám (nájezd + výjezd)")}</button>
    <button id="dr-addFloor" type="button" class="lp-full" style="margin-top:6px" title="${__kbL("Kopie celé sestavy přesně nad ní o celý počet nástavbových sloupků SR; patro sleduje sestavu pod sebou a stojí na společných sloupcích")}">${__kbL("▤ Přidat patro nad sestavu")}</button>
    ${linked?`<p class="hint">${__kbL("Sestava je oddělená v místě rozdělení: výška i stoupání navazují na")} ${linked.name} ${__kbL("(pevný bod #")}${root.id}${__kbL("). Výšku změníte tam.")}</p>`:isNaj?(()=>{const ng=result.pose.get(root.id),base=Math.min(ng.zs,ng.ze)-ng.part.height,bx=scene.boxes.find(q=>najOnBoxXY(ng,q)&&Math.abs(q.top-base)<=T.SETTINGS.heightTolerance);
      return `<h4>${__kbL("Nájezd (pevný bod)")}</h4><div class="lp-fld"><label for="dr-najZ">${__kbL("Spodní plocha nájezdu Z [cm]")}</label><input id="dr-najZ" type="number" step="0.1" value="${(base/10).toFixed(2)}"><button id="dr-najPick" type="button" title="${__kbL("Vybrat základní desku, na jejíž horní plochu nájezd dosedne")}">${__kbL("Na základní desku…")}</button></div>
      <p class="hint keep ${bx?'':'err'}">${bx?__kbLT("Nájezd leží na základní desce {0}.",[bx.name]):__kbL("Nájezd neleží na žádné základní desce – zadejte výšku jeho základní desky nebo ji vyberte.")}</p>`;})():`<div class="lp-fld3"><label for="dr-secZ">${__kbL("Spodní plocha pevného bodu Z [cm]")}</label><input id="dr-secZ" type="number" step="0.1" value="${(kbBottom(result.pose.get(root.id))/10).toFixed(2)}"><button id="dr-lvDown" type="button" title="${__kbL("O hladinu níž")}" aria-label="${__kbL("O hladinu níž")}">▼</button><button id="dr-lvUp" type="button" title="${__kbL("O hladinu výš")}" aria-label="${__kbL("O hladinu výš")}">▲</button></div><p class="hint">${__kbL("Krok hladiny")} ${fmt(P?.step,3)} ${__kbL("mm. Šipky posunou dráhu na nejbližší realizovatelnou hladinu.")}</p>`}
    ${(()=>{const h=rondelaHint(sec);return h?`<h4>${__kbL("Hotová Rondela")}</h4><p class="hint keep">${h.text}</p><button id="dr-ronReplaceBtn" type="button" class="it-primary lp-full">${__kbL("Nahradit hotovou Rondelou")}</button><button id="dr-ownRondela" type="button" class="lp-full" style="margin-top:6px">${__kbL("Pokračovat vlastní tvorbou")}</button>`:'';})()}`}
    ${sec?`<button id="dr-asmDelete" type="button" class="lp-full kb-danger" style="margin-top:8px" title="${__kbL("Smaže všechny díly této sestavy včetně jejích sloupků (Ctrl+Z vrátí). Patro nad sestavou zůstane na místě.")}">🗑 ${__kbLT("Smazat sestavu ({0})",[kbParts(sec.ids.length)])}</button>`:''}
    <h4>${__kbL("Sloupky")}</h4>
    <div class="lp-pt">${chips}</div>
    ${ron?'':isFloor?__kbL("<p class=\"hint\">Rozmístění sloupků i režim „Sloupky do spojů“ přebírá patro ze sestavy pod sebou.</p>"):`<button id="dr-postsJoint" type="button" class="lp-full" style="margin-top:6px" title="${__kbL("Sloupky stojí v každém spoji dílů; stoupání se upraví tak, aby spoje ležely na hladinách sloupků a patra nad sebou (např. spirála) stála na společných sloupcích")}">${sec?.jointPosts?__kbL("✓ Sloupky do spojů – vypnout"):__kbL("Sloupky do spojů (přizpůsobit stoupání)")}</button>`}
    ${s.ron||s.link||isFloor||!sec?'':`<div class="lp-seg lp-seg2 kb-seg" id="dr-peWhat" role="group" style="margin-top:6px" title="${__kbL("Upravovat jeden sloupek, nebo pár sloupků po obou stranách dráhy")}"><button type="button" data-pe1="0" class="${peSingle?'':'active'}" aria-pressed="${!peSingle}">${__kbL("Pár sloupků")}</button><button type="button" data-pe1="1" class="${peSingle?'active':''}" aria-pressed="${peSingle}">${__kbL("Jeden sloupek")}</button></div><div class="lp-g2" style="margin-top:6px"><button id="dr-postEdit" type="button" title="${__kbL("Posunout, odebrat nebo přidat jednotlivé sloupky této sestavy (ostatní sloupky zůstanou na místě)")}">${mode?.kind==='postEdit'&&mode.root===sec.root?__kbL("✔ Hotovo"):__kbL("✥ Upravit sloupky")}</button><button id="dr-postReset" type="button" ${sec.postEdit?'':'disabled'} title="${__kbL("Zruší ruční úpravy – sloupky sestavy se znovu rozmístí automaticky")}">${__kbL("Automatické rozmístění")}</button></div>`}
    <p class="hint">${__kbL("Sloupky se rozmísťují automaticky a přepočítávají při každé změně dráhy. Klepnutím na typ nebo řádek seznamu je zvýrazníte ve výkresu.")}</p>
    <details><summary>${__kbL("Seznam sloupků (")}${cols.length})</summary><table class="posts-table"><thead><tr><th>${__kbL("Sloupek")}</th><th>${__kbL("Označení")}</th><th>${__kbL("Poloha")}</th></tr></thead><tbody>${cols.map((c,i)=>{const p=c.items[0];return `<tr data-colrow="${i}" class="${colHl?.row===colPk(c)?'on':''}" title="${p.H!=null?__kbLT("nosná výška {0} mm · ",[fmt(p.H)]):''}${__kbL("klepnutím zvýrazníte ve výkresu\">")}<td>${i+1}${p.side<0?' L':' P'}</td><td class="${c.error?'err':''}">${c.error?c.error:(c.base+(c.sr?' + '+c.sr+'× SR':'')+(c.spacer?__kbLT(' + podložky {0}',[T.spacerText(c.spacer)]):'')+(c.zEnd?' + Z':''))}</td><td>${cm(dOf(c))} cm</td></tr>`;}).join('')||__kbL("<tr><td colspan=\"3\">bez sloupků</td></tr>")}</tbody></table></details>
    <div class="kb-subh">${__kbL("Zakončení sloupků")}</div>${(()=>{const z=zEndInfo(s.id);if(!z.all)return '';
      return s.zEnd?(z.top?`<p class="hint keep ok">${__kbL("Koncovka Z:")} ${z.top} ${z.top===1?__kbL("sloupek"):z.top<5?__kbL("sloupky"):__kbL("sloupků")} ${__kbL("tohoto dílu")}${z.top<z.all?__kbLT(" (dalších {0} pokračuje k vyšší dráze – tam rozhoduje díl nahoře)",[z.all-z.top]):''}.</p>`:`<p class="hint keep err">${__kbL("Koncovka Z se tu neuplatní: všechny sloupky tohoto dílu pokračují k vyšší dráze (koncovka je jen na vrcholu sloupku). Nastavte ji na dílu nahoře.")}</p>`)
        :(z.top<z.all?`<p class="hint">${__kbL("Sloupky tohoto dílu:")} ${z.top} ${__kbL("končí u něj,")} ${z.all-z.top} ${__kbL("pokračuje k vyšší dráze.")}</p>`:'');})()}
    <label class="lp-chk"><input id="dr-segZEnd" type="checkbox"${s.zEnd?' checked':''}${__kbL("> Koncovka Z (přesah 2 mm, bez zábradlí)")}${multi.size?__kbLT(" – {0} vybrané díly",[multi.size+1]):''}</label>
    <p class="hint">${__kbL("Sloupky, které nesou")} ${multi.size?__kbL("vybrané díly"):__kbL("tento díl")}${__kbL(", dostanou koncovku Z (ve spoji stačí, má-li ji jeden z dílů). U sloupku pater rozhoduje nejvyšší dráha. Bez koncovky přesahují sloupky nad dráhu pro zábradlí.")}</p>
    ${free?__kbL("<h4>Volný konec</h4><button id=\"dr-selBoard\" type=\"button\" class=\"it-primary lp-full\">Napojit k základní desce</button>"):''}`;
  if($('selBoard'))$('selBoard').onclick=()=>$('tbBoard').click();lock3D();
  // výběr sloupků z panelu: typ (souhrn) nebo jednotlivý sloupek (seznam) → zvýraznění ve výkresu
  box.querySelectorAll('[data-colkey]').forEach(b=>b.onclick=()=>{const k=b.dataset.colkey;
    colHl=colHl?.key===k&&colHl.sec===sec.root?null:{sec:sec.root,key:k,keys:new Set(cols.filter(c=>colKey(c)===k).map(colPk))};showColHl(cols.filter(c=>colKey(c)===k));});
  box.querySelectorAll('[data-colrow]').forEach(r=>r.onclick=()=>{const c=cols[+r.dataset.colrow];if(!c)return;const pk=colPk(c);
    colHl=colHl?.row===pk?null:{sec:sec.root,row:pk,keys:new Set([pk])};showColHl([c]);});
  if($('ronReplaceBtn'))$('ronReplaceBtn').onclick=()=>{const h=rondelaHint(sec);if(h)ronReplace(sec,h);};
  if($('ownRondela'))$('ownRondela').onclick=()=>{const x=sec&&scene.segs.find(q=>q.id===sec.ids.map(id=>result.pose.get(id)).find(g=>g?.part.typ==='segment_naj')?.s.id);if(!x)return;pushUndo();x.ownRondela=true;refresh();toast(__kbL("Doporučení hotové Rondely skryto – pokračujete vlastní tvorbou."));};
  if($('postEdit'))$('postEdit').onclick=()=>{if(mode?.kind==='postEdit'){endMode();refresh();}else peStart(sec.root);};if($('postReset'))$('postReset').onclick=()=>peReset(sec);/* KROK 102 */document.querySelectorAll('#dr-peWhat [data-pe1]').forEach(b=>b.onclick=()=>{peSingle=b.dataset.pe1==='1';if(mode?.kind==='postEdit')mode.selD=null;refresh();});
  if($('postsJoint'))$('postsJoint').onclick=()=>{if(!sec)return;if(sec.jointPosts){pushUndo();for(const id of sec.ids){const x=scene.segs.find(q=>q.id===id);if(x)delete x.jointPosts;}refresh();toast(__kbL("Sloupky se opět rozmísťují podle vzdálenosti."));return;}busy(__kbL("Upravuji stoupání pro sloupky ve spojích…"),()=>fitGradesToJoints(sec));};
  if($('secName'))$('secName').onchange=e=>{const v=e.target.value.trim();if(!v||!sec)return;if(result.secs.some(x=>x!==sec&&x.name===v)){toast(__kbLT("Název „{0}“ už má jiná sestava.",[v]),true);e.target.value=sec.name;return;}pushUndo();for(const id of sec.ids){const x=scene.segs.find(q=>q.id===id);if(x)x.sname=v;}refresh();};
  if(!s.link&&!ronFixed){bindGrade(s,gm,sec,P);bindRise(s,sec,P);}bindAssembly(s,sec);
  if($('ronEdit'))$('ronEdit').onclick=()=>ronOpen(ron.id);
  document.querySelectorAll('.dr-ronSw').forEach(b=>b.onclick=()=>ronSwap(s.id,b.dataset.code));if($('ronSwBack'))$('ronSwBack').onclick=()=>ronSwap(s.id,null);if($('ronSwNext'))$('ronSwNext').onclick=()=>ronSwapNext(s.id); // KROK 33if($('ronExplode'))$('ronExplode').onclick=()=>{if(confirm(__kbL("Rozložit Rondelu na jednotlivé díly? Ve výkazu pak budou segmenty a sloupky zvlášť místo hotového výrobku.")))ronExplode(ron.id);};
  if($('addFloor'))$('addFloor').onclick=()=>addFloor(sec);
  if($('segZLock'))$('segZLock').onchange=e=>kbZLockSet([s.id,...multi],e.target.checked); // KROK 36
  {const ab=document.getElementById('kbAxBtn');if(ab&&ab.closest('#dr-secInfo'))ab.onclick=()=>kbAxStart();}/* KROK 54 */if($('secZLock'))$('secZLock').onclick=()=>kbZLockSet(sec?sec.ids:[s.id],true);if($('secZUnlock'))$('secZUnlock').onclick=()=>kbUnlockAll(sec?sec.ids:[s.id]);
  if($('segPLock'))$('segPLock').onchange=e=>kbPLockSet([s.id,...multi],e.target.checked);/* KROK 55: zámky sestavy jako zaškrtávátka (– = částečně) */{const c=$('asmBed');if(c){c.indeterminate=c.dataset.ind==='1';c.onchange=e=>{pushUndo();for(const id of (sec?sec.ids:[s.id])){const x=scene.segs.find(q=>q.id===id);if(!x)continue;if(e.target.checked)delete x.noBed;else x.noBed=true;}refresh();};}}/* KROK 56: podloží sestavy */if($('bedRes'))$('bedRes').onchange=e=>{const v=Math.max(0,Math.min(100,Math.round(+e.target.value||0)));pushUndo();scene.bedRes=v;refresh();};if($('joinAll'))$('joinAll').onclick=()=>kbjOpen();/* KROK 88 */for(const [id,fn] of [['secZLockC',kbZLockSet],['secPLockC',kbPLockSet]]){const c=$(id);if(!c)continue;c.indeterminate=c.dataset.ind==='1';c.onchange=e=>fn(sec?sec.ids:[s.id],e.target.checked);}if($('secPLock'))$('secPLock').onclick=()=>kbPLockSet(sec?sec.ids:[s.id],true); // KROK 37
  if($('segZEnd'))$('segZEnd').onchange=e=>{const on=e.target.checked;pushUndo();for(const id of [s.id,...multi]){const x=scene.segs.find(q=>q.id===id);if(!x)continue;if(on)x.zEnd=true;else delete x.zEnd;}refresh();};
  if($('floorN')){$('floorN').onchange=e=>{const v=Math.round(Number(e.target.value));if(v>=1)setFloorN(sec,v);else e.target.value=fN;};
    $('floorDn').onclick=()=>{if(fN>1)setFloorN(sec,fN-1);};$('floorUp').onclick=()=>setFloorN(sec,fN+1);
    $('floorBase').onclick=()=>{if(below){sel={kind:'seg',id:below.root};multi.clear();refresh();}};
    $('floorUnlink').onclick=()=>unlinkFloor(sec);}
  if($('exitMode'))$('exitMode').onchange=e=>{pushUndo();const g=e.target.value==='glued';for(const id of sec.ids){const x=scene.segs.find(q=>q.id===id);if(g)x.glued=true;else delete x.glued;}refresh();};
  if($('secZ')){
    $('secZ').onchange=e=>{const v=Number(String(e.target.value).replace(',','.'));if(!Number.isFinite(v))return;pushUndo();root.z=(root.z||0)+(v*10-kbBottom(result.pose.get(root.id)));refresh();};
    const step=dir=>{if(!P)return;pushUndo();const ref=posts.find(p=>p.box);if(ref){const m=(ref.H-(P.h1-P.Ts))/P.step;const target=dir>0?Math.floor(m+1e-6)+1:Math.ceil(m-1e-6)-1;root.z+=(Math.max(0,target)-m)*P.step;}else root.z+=dir*P.step;refresh();};
    $('lvDown').onclick=()=>step(-1);$('lvUp').onclick=()=>step(1);
  }
}
let lastBroken=new Set(),lastBrokenInit=false;
/* KROK 56: obrys podloží – boční hrany o 5 mm dovnitř, konce beze změny (podloží navazuje souvisle); odbočka: vlastní tvar DXF podloží */
function kbBedPoly(gm,o){const m=5;
  if(gm.part.shape==='dxf'){const b=T.bedFor(gm.part,data.parts),bp=b&&b.items[0].part;if(!bp||!bp.dxf)return null;const fl=gm.s.flipped?-1:1;return bp.dxf.poly.map(([px,py])=>gm.toW(px,fl*py));}
  const L=o.left,R=o.right;if(!L||!R||L.length!==R.length||L.length<2)return null;
  const li=[],ri=[];for(let i=0;i<L.length;i++){const dx=R[i][0]-L[i][0],dy=R[i][1]-L[i][1],d=Math.hypot(dx,dy);if(d<=2*m)return null;const ux=dx/d*m,uy=dy/d*m;li.push([L[i][0]+ux,L[i][1]+uy]);ri.push([R[i][0]-ux,R[i][1]-uy]);}
  return [...li,...ri.reverse()];}
function kbBedOn(){return data.parts.some(p=>p.typ==='bed_rov'||p.typ==='bed_obl');}
function renderChecks(){
  const out=[];
  if(kbBeds().length){const bl=[];for(const c of kbBedColls())bl.push(`<li class="warn">${c.col?__kbLT(c.foot?"Patka sloupku u dílu #{0} zasahuje do podloží P{1}.":"Sloupek u dílu #{0} zasahuje do podloží P{1}.",[c.seg??'?',c.ids[0]]):c.post!=null?__kbLT("Podloží P{0} zasahuje do sloupku skrytého nádraží ({1}).",[c.ids[0],c.post]):c.seg!=null?__kbLT("Podloží P{0} zasahuje do dílu dráhy #{1} ve stejné výšce.",[c.ids[0],c.seg]):c.board?__kbLT("Podloží P{0} neleží na žádné základní desce (ve své výšce Z).",[c.ids[0]]):__kbLT("Podloží P{0} se překrývá s podložím P{1} (pro vlastní tvar zaškrtněte Bez kolize).",c.ids)}</li>`);for(const x of new Set(bl))out.push(x);}/* KROK 59 */
  if(result&&kbBedOn()){const nb=T.bedBill(scene,data.parts,data.byCode).noBed;if(nb.length)out.push(`<li class="info">${__kbLT("Bez katalogového podloží – vyřízne se z desky podloží 40×60 (je ve výkazu): {0}",[nb.map(id=>'#'+id).join(', ')])}</li>`);}/* KROK 56 */
  if(!data.parts.length)out.push(__kbL("<li class=\"err\">Chybí databáze dílů.</li>"));
  if(T.SETTINGS.expert){const X=T.SETTINGS.track,sc=scene.scale;out.push(`<li class="info">${__kbL("Režim Expert: kolejivo")} ${X.type==='bed'?__kbL("s podložím"):__kbL("bez podloží")} ${fmt((X.type==='bed'?X.bed:X.nobed)[sc],1)} mm${X.underlay?__kbLT(" + podložka {0} mm",[fmt(X.underlayH[sc],1)]):__kbL(", bez podložky")}${T.SETTINGS.catenary?__kbL(", s trolejí (NEM 102 HL5)"):''} (${sc})${__kbLT("; limit zlomu {0} %.",[fmt(T.SETTINGS.kinkLimit,1)])}</li>`);}
  const scUsed=new Map();for(const x of scene.segs){const sc=data.byCode.get(x.code)?.scale;if(sc)scUsed.set(sc,(scUsed.get(sc)||0)+1);}
  for(const sc of new Set([...scUsed.keys(),scene.scale]))if(!data.params[sc])out.push(`<li class="err">${__kbL("Chybí parametry Rondel pro měřítko")} ${sc}.</li>`);
  if(result){const pr=result.conn.ports;for(let i=0;i<pr.length;i++)for(let j=i+1;j<pr.length;j++){const a=pr[i],b=pr[j];if(a.seg===b.seg||a.scale===b.scale)continue;
    if(Math.hypot(a.x-b.x,a.y-b.y)<=Math.max(a.width,b.width)/2&&Math.abs(T.norm(a.out-b.out-180))<10)out.push(`<li class="err">${__kbL("Díl #")}${a.seg} (${a.scale}${__kbL(") a díl #")}${b.seg} (${b.scale}${__kbL(") jsou přiloženy k sobě – dráhy různých měřítek nelze spojit.")}</li>`);}}
  // napojovací segmenty: konec u desky musí ležet na hraně desky a horní plocha desky ve výšce konce (±1 mm)
  if(result){const broken=new Set();
    for(const gm of result.pose.values()){const isCut=!!(gm.s.cut&&gm.s.cut.edge);/* KROK 20: i zkrácený rovný segment (Expert) */if(gm.part.typ!=='segment_napoj'&&!isCut)continue;const bp=[gm.ps,gm.pe].find(q=>q.lock==='-');if(!bp)continue;
      const o=T.outline(gm),pts=bp===gm.ps?[o.left[0],o.right[0]]:[o.left.at(-1),o.right.at(-1)],u=[Math.cos(bp.out*Math.PI/180),Math.sin(bp.out*Math.PI/180)];
      const fits=b=>{const inB=(x,y,m)=>x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=b.y+b.d+m;
        const onEdge=([x,y])=>inB(x,y,1.5)&&Math.min(Math.abs(x-b.x),Math.abs(x-b.x-b.w),Math.abs(y-b.y),Math.abs(y-b.y-b.d))<=1.5;
        return pts.every(onEdge)&&inB(bp.x+u[0]*3,bp.y+u[1]*3,0);};
      const geo=scene.boxes.filter(fits),ok=geo.some(b=>Math.abs(b.top-bp.z)<=1||(b.lower!=null&&Math.abs(b.lower-bp.z)<=1));if(ok)continue;broken.add(gm.s.id);
      const lk=gm.s.board,orig=lk&&scene.boxes.find(b=>b.id===lk.box);let why;
      if(geo.length){const b=geo[0],d=b.top-bp.z;why=__kbLT(isCut?"horní plocha základní desky {0} je {1} mm {2} koncem zkráceného rovného segmentu (povoleno ±1 mm)":"horní plocha základní desky {0} je {1} mm {2} koncem napojovacího segmentu (povoleno ±1 mm)",[b.name,fmt(Math.abs(d),1),d>0?__kbL("nad"):__kbL("pod")]);}
      else if(lk&&!orig)why=__kbLT("základní deska {0}, ke které byl napojen, byla odstraněna",[lk.name]);
      else if(orig)why=__kbLT("základní deska {0} byla posunuta nebo změněna – konec segmentu už neleží na její hraně",[orig.name]);
      else why=__kbL("konec segmentu neleží na hraně žádné základní desky");
      out.push(`<li class="warn">${isCut?__kbL("Rovný segment #"):__kbL("Napojovací segment #")}${gm.s.id}${isCut?__kbL(" (zkrácený, režim Expert)"):""}: ${why}${__kbL(". Napojení obnovíte základní deskou s horní plochou ve výšce")} ${fmt(bp.z/10,2)} ${__kbL("cm, jehož hrana leží na konci segmentu.")}</li>`);}
    // KROK 20: hlášky jmenují oba druhy dílů (napojovací segment / zkrácený rovný segment)
    const cutId=id=>{const x=scene.segs.find(q=>q.id===id);return !!(x&&x.cut&&x.cut.edge);};
    const segList=ids=>{const a=ids.filter(i=>!cutId(i)),c=ids.filter(cutId),j=l=>l.map(i=>'#'+i).join(', ');return [a.length?__kbL("napojovací segment")+' '+j(a):'',c.length?__kbL("rovný segment")+' '+j(c):''].filter(Boolean).join('; ');};
    const fixed=[...lastBroken].filter(id=>!broken.has(id)&&result.pose.has(id));if(!inTrial&&fixed.length&&lastBrokenInit)toast(__kbLT("Napojení k základní desce obnoveno ({0}).",[segList(fixed)]),false,5000);
    const nb=[...broken].filter(id=>!lastBroken.has(id));if(!inTrial&&nb.length&&lastBrokenInit)toast(__kbLT("Pozor: napojení k základní desce přerušeno ({0}). Podrobnosti v Kontrolách.",[segList(nb)]),true,7000);
    if(!inTrial){lastBroken=broken;lastBrokenInit=true;}}
  if(scUsed.size>1)out.push(`<li class="warn">${__kbL("Scéna obsahuje díly více měřítek:")} ${[...scUsed].map(([k,n])=>`${k} (${n} ${n===1?__kbL("díl"):n<5?__kbL("díly"):__kbL("dílů")})`).join(', ')}${__kbL(". Dráhy různých měřítek se nespojují.")}</li>`);
  (data.partsWarnings||[]).slice(0,8).forEach(w=>out.push(`<li class="warn">${w}</li>`));
  (data.paramWarnings||[]).forEach(w=>out.push(`<li class="warn">${w}</li>`));
  if(result){
    const errs=result.columns.filter(c=>c.error);{const grp=new Map();for(const c of errs){const k=c.items[0].section+'|'+c.error;grp.set(k,(grp.get(k)||0)+1);}[...grp].slice(0,20).forEach(([key,n])=>{const [sr,...rest]=key.split('|'),t=rest.join('|');const grpCols=errs.filter(c=>c.error===t&&String(c.items[0].section)===sr),carry=[...new Set(grpCols.flatMap(c=>c.items.map(p=>p.seg).filter(v=>v!=null)))]; /* KROK 26: díly drah nesené chybnými sloupky */
        out.push(`<li class="err" data-sec="${sr}" data-carry="${carry.join(',')}" data-pts="${grpCols.map(c=>c.pos.map(v=>Math.round(v)).join(',')).join(';')}">${n>1?n+'× ':''}${__kbL("Sloupek:")} ${t}</li>`);});}
    colls.slice(0,30).forEach(c=>out.push(`<li class="${c.level||'err'}"${c.column?` data-pts="${[c.column,c.column2].filter(Boolean).map(q=>q.pos.map(v=>Math.round(v)).join(',')).join(';')}"`:''}>${c.text}</li>`));
    // uzavření okruhu: blízké volné konce stejného úseku
    const fr=result.conn.free;for(let i=0;i<fr.length;i++)for(let j=i+1;j<fr.length;j++){const a=fr[i],b=fr[j];const d=Math.hypot(a.x-b.x,a.y-b.y);if(d<150&&d>T.SETTINGS.closureTolerance&&T.compatible(a.lock,b.lock)){const ang=Math.abs(T.norm(a.out-b.out-180));out.push(`<li class="warn">${__kbL("Okruh se neuzavírá: odchylka")} ${fmt(d)} ${__kbL("mm, úhel")} ${fmt(ang,2)}°.</li>`);}}
    const lim=T.SETTINGS.kinkLimit;
    for(const k of T.kinks(result)){
      if(k.hrb>lim+(T.SETTINGS.kinkTol||0)+0.005)out.push(`<li class="err">⚠ ${__kbL("Konvexní (vypouklý) zlom")} ${fmt(k.hrb,2)} ${__kbL("% mezi #")}${k.a}–#${k.b} (${spc(k.ga)} → ${spc(k.gb)} ${__kbL("%, limit")} ${fmt(lim,1)} %).</li>`);
      // konkávní (vydutý) zlom – za zlomem stoupá více – má být také do 1 % (výjezd se proto sám naklání)
      if(k.udoli>(T.SETTINGS.kinkLimitConcave??lim)+(T.SETTINGS.kinkTol||0)+0.005)out.push(`<li class="err">⚠ ${__kbL("Konkávní (vydutý) zlom")} ${fmt(k.udoli,2)} ${__kbL("% mezi #")}${k.a}–#${k.b} (${spc(k.ua)} → ${spc(k.ub)} ${__kbL("%, limit")} ${fmt(T.SETTINGS.kinkLimitConcave??lim,1)} ${__kbL("%). Kolejivo v tomto přechodu upevněte v plynulém prohnutí (svislém oblouku), ne do ostrého lomu – nejmenší poloměr přechodu určuje výrobce vozidel (u dlouhých vozů a spřáhel bývá rozhodující).")}</li>`);
      // KROK 21: konkávní zlom nad 1 % (NEM 101), ale v limitu – výrazné upozornění na upevnění a podepření kolejiva
      else if(k.udoli>1.005)out.push(`<li class="info"><strong>${__kbL("Konkávní (vydutý) zlom")} ${fmt(k.udoli,2)} ${__kbL("% mezi #")}${k.a}–#${k.b} – ${__kbL("více než 1 % (NEM 101).")}</strong> ${__kbL("Kolejivo pokládejte podle doporučení výrobce. Ve spojích s velkou změnou sklonu kolejivo v místě spoje podložte, aby si zachovalo plynulý tvar.")}</li>`);
    }
    for(const sc of T.sCurves(result))out.push(`<li class="warn">${kbSCurveText(sc)}</li>`);   // KROK 97: modré varování (dříve info)
    for(const gm of result.pose.values()){if(gm.part.typ!=='segment_naj')continue;const st=najSeat(gm);
      if(!st.box)out.push(`<li class="err">${__kbL("Nájezd #")}${gm.s.id}${__kbL(": pod nižším koncem není základní deska.")}</li>`);
      else if(!st.ok)out.push(`<li class="err">${__kbL("Nájezd #")}${gm.s.id} ${__kbL("neleží na základní desce: nižší konec je")} ${fmt(st.dev)} mm ${st.dev>0?__kbL("nad"):__kbL("pod")} ${__kbL("horní plochou. Upravte stoupání (Dorovnat na hladinu) nebo výšku úseku.")}</li>`);}
    for(const q of result.exitJointIssues||[]){const gl=secGlued(secByRoot(q.section));
      if(q.start&&!gl)out.push(`<li class="err">${__kbL("Začátek výjezdu (spoj #")}${q.a}–#${q.b}${__kbL("): typový sloupek nelze umístit, výška spoje neleží na hladině sloupků. Použijte Dorovnat na hladinu, nebo v panelu sestavy zvolte „slepený spoj“.")}</li>`);
      else if(q.start)out.push(`<li class="info">${__kbL("Začátek výjezdu (spoj #")}${q.a}–#${q.b}${__kbL(") není podepřen sloupkem – sestava se po sestavení celá důkladně slepí, sloupky stojí i mimo spoje.")}</li>`);
      else out.push(gl?`<li class="info">${__kbL("Konec výjezdu (spoj #")}${q.a}–#${q.b}${__kbL(") není podepřen sloupkem – spoj se slepí, dráhu nesou sloupky v jeho okolí.")}</li>`:`<li class="warn">${__kbL("Konec výjezdu (spoj #")}${q.a}–#${q.b}${__kbL("): sloupek nelze umístit, výška není na hladině.")}</li>`);}
    for(const sec of result.secs){const R=sec.rondela;if(!R)continue;const ot=fmt(R.turns,1).replace(/,0$/,'')+' '+(R.turns<=1?__kbL("otáčka"):R.turns<5?__kbL("otáčky"):__kbL("otáček"));
      if(R.bad)out.push(`<li class="info" data-sec="${sec.root}${__kbL("\">Kruhová dráha")} ${ot} ${__kbL("končí výjezdem #")}${R.exit}${__kbL(", výjezdové sloupky ale nelze použít:")} ${R.bad}${__kbL(". Výjezd se posuzuje jako běžný díl. Výšky rondely nastaví tlačítko „Sloupky do spojů“ v panelu sestavy.")}</li>`);
      else{const c=result.columns.find(c=>c.exitPost&&c.items[0].section===sec.root);const om=(result.exitOmitted||[]).filter(q=>q.section===sec.root);
        out.push(`<li class="info" data-sec="${sec.root}${__kbL("\">Rondela (")}${ot}${__kbL(") s výjezdem #")}${R.exit}${__kbL(": výjezd nesou výjezdové sloupky")} ${c&&c.base?c.base+(c.sr?` + ${c.sr}× SR`:''):'–'}${__kbL(". Napojíte-li za výjezd další díl, posuzuje se dráha běžným způsobem.")}</li>`);
        const ws=[...new Set(om.map(q=>q.which))];if(ws.length)out.push(`<li class="info" data-sec="${sec.root}${__kbL("\">Výjezdový sloupek")} ${ws.join(' a ')} ${__kbL("u výjezdu #")}${R.exit} ${__kbL("vynechán – stál by na nižším patře (#")}${[...new Set(om.map(q=>q.lower))].join(', #')}).</li>`);}}
    for(const q of result.spacingIssues||[])out.push(`<li class="err" data-sec="${q.section}"${q.pos?` data-pts="${q.pos.map(v=>Math.round(v)).join(',')}"`:''}>${__kbLT("Upravené sloupky: mezera mezi sloupky {0} cm je větší než max. vzdálenost sloupků {1} cm. Přidejte nebo posuňte sloupek do mezery (Upravit sloupky).",[fmt(q.gap/10,1),fmt(q.max/10,1)])}</li>`); // KROK 102
    for(const w of result.turnoutWarn||[])out.push(`<li class="warn" data-sec="${w.section}" data-segs="${w.seg}">#${w.seg}: ${__kbL("Konec segmentu s odbočkou nelze podepřít sloupkem – připojte další navazující segment.")}</li>`); // KROK 32
    // KROK 31: díl položený na odbočku už na ni nenavazuje (spojení se neudržuje – jen upozornění)
    for(const gm of result.pose.values()){const f=gm.pf;if(!f||f.joined)continue;
      for(const x of scene.segs.filter(q=>q.fromF?.seg===gm.s.id)){const g2=result.pose.get(x.id);if(!g2)continue;const near=[g2.ps,g2.pe].reduce((a,b)=>Math.hypot(b.x-f.x,b.y-f.y)<Math.hypot(a.x-f.x,a.y-f.y)?b:a);
        const dd=Math.hypot(near.x-f.x,near.y-f.y),da=Math.abs(T.norm(f.out-near.out-180)),dz=Math.abs(near.z-f.z);
        out.push(`<li class="warn" data-segs="${gm.s.id},${x.id}">${__kbLT("Díl #{0} už nenavazuje na odbočku dílu #{1} (odstup {2} mm, úhel {3}°, výška {4} mm). Spojení na odbočce se neudržuje – díl posuňte zpět, nebo ho položte na odbočku znovu.",[x.id,gm.s.id,fmt(dd,1),fmt(da,1),fmt(dz,1)])}</li>`);}}
    for(const q of result.floorEnds||[])out.push(`<li class="warn" data-sec="${q.section}" data-segs="${q.seg}${__kbL("\">Konec patra u dílu #")}${q.seg} ${__kbL("není podepřen – sloupek tam postavit nelze (")}${q.error.replace(/\.$/,'')}${__kbL("). Dole v tomto místě sloupek také není (dráhu nese nájezd nebo napojovací díl). Připojte k patru další díl, nebo konec patra odeberte.")}</li>`);
    {const lost=scene.segs.filter(x=>x.zEnd&&(()=>{const z=zEndInfo(x.id);return z.all>0&&z.top===0;})());
      if(lost.length)out.push(`<li class="warn" data-segs="${lost.map(x=>x.id).join(',')}${__kbL("\">Koncovka Z na")} ${lost.length===1?__kbL("dílu"):__kbL("dílech")} ${lost.map(x=>'#'+x.id).join(', ')} ${__kbL("se neuplatní –")} ${lost.length===1?__kbL("jeho"):__kbL("jejich")} ${__kbL("sloupky pokračují k vyšší dráze (koncovka je jen na vrcholu sloupku). Nastavte ji na dílu nahoře.")}</li>`);}
    for(const sec of result.secs){const r=ronOfSec(sec);if(r)out.push(`<li class="info" data-sec="${sec.root}${__kbL("\">Hotová Rondela")} ${r.base}${r.n?` + ${r.n}× ${r.ext}`:''} ${__kbL("je kompaktní výrobek (kit): kompletní balení všech dílů i sloupků, výšky a stoupání kruhu jsou dané. Volný je jen výjezd – napojení řešte výškou základní desky nebo polohou Rondely.")}</li>`);}
    for(const sec of result.secs){const h=rondelaHint(sec);if(h)out.push(`<li class="info" data-sec="${sec.root}">${h.text}</li>`);}
    // rondela, která pokračuje bez výjezdového dílu a má „sloupky do spojů“: doporučit rozdělení sestavy
    for(const sec of result.secs){if(!sec.jointPosts||sec.loop)continue;let sum=0,last=null;
      for(let i=0;i<sec.chain.length;i++){const c=sec.chain[i],g=result.pose.get(c.id);
        if(g?.part.typ==='segment_obl'){const t=T.norm(g.g.end.h)*(c.entry==='s'?1:-1);if(sum&&Math.sign(t)!==Math.sign(sum))sum=0;sum+=t;last=c.id;continue;}
        if(Math.abs(sum)>=359&&last!=null&&g&&g.part.typ!=='segment_vyj'){out.push(`<li class="warn" data-sec="${sec.root}" data-segs="${last},${c.id}${__kbL("\">Kruhová dráha (")}${fmt(Math.abs(sum)/360,1)} ${__kbL("otáčky) pokračuje za kruhem dalšími díly bez výjezdového segmentu. „Sloupky do spojů“ by měnily i stoupání navazující dráhy – doporučujeme sestavu za kruhem rozdělit: klepněte sem (zvýrazní se poslední oblouk kruhu a první díl za ním), vyberte poslední oblouk a v paletce zvolte Rozdělit sestavu.")}</li>`);break;}
        sum=0;last=null;}}
    const over=[];for(const gm of result.pose.values()){const g=T.maxTrackGrade(gm);if(g>T.SETTINGS.maxGrade+0.005)over.push([gm.s.id,g]);}
    if(over.length)out.push(`<li class="err">${__kbL("Stoupání")} ${fmt(Math.max(...over.map(o=>o[1])),2)} ${__kbL("% překračuje limit")} ${T.SETTINGS.maxGrade} ${__kbL("% (díly")} ${over.map(o=>'#'+o[0]).join(', ')}).</li>`);
    {const per=new Map();for(const gm of result.pose.values()){const g=T.maxTrackGrade(gm);if(g<=T.SETTINGS.maxGrade+0.005&&g>T.SETTINGS.defaultGrade+0.005&&!['segment_naj','segment_vyj'].includes(gm.part.typ)){const r=sectionOf(gm.s.id)?.root;if(r!=null)per.set(r,(per.get(r)||0)+1);}}
      for(const [r,n] of per)out.push(`<li class="warn" data-sec="${r}${__kbL("\">Stoupání nad")} ${T.SETTINGS.defaultGrade} % ${__kbL("na")} ${n} ${n===1?__kbL("dílu"):__kbL("dílech")} ${__kbL("(doporučeno do")} ${T.SETTINGS.defaultGrade} %).</li>`);}
  }
  // KROK 7: sloupky SA pod základními deskami (hlášení hlavního programu)
  {const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    for(const it of (MAIN()?.saChecks?.()||[]))out.push(`<li class="${it.level}" data-sacol="${it.col}" title="${esc(__kbL("Ukázat sloupek ve výkresu"))}">${esc(it.text)}</li>`);}
  if(result&&scene.segs.length&&!out.some(x=>x.includes('class="err"')&&!x.includes('Chybí')))out.unshift(__kbL("<li class=\"ok\">Bez chyb: sloupky jsou realizovatelné, bez kolizí a překročení stoupání.</li>"));
  // rozdělení podle sestav: data-sec, jinak první #číslo dílu v textu
  const secOfItem=x=>{const m=/data-sec="(\d+)"/.exec(x);if(m)return +m[1];const id=/#(\d+)/.exec(x.replace(/<[^>]+>/g,''));if(id&&result){const sc=sectionOf(+id[1]);return sc?sc.root:null;}return null;};
  const groups=new Map(),gen=[];for(const x of out){const r=secOfItem(x);if(r==null)gen.push(x);else{if(!groups.has(r))groups.set(r,[]);groups.get(r).push(x);}}
  const pl=(n,a,b,c)=>n===1?a:n>=2&&n<=4?b:c;
  const rank=x=>['err','warn','info','ok'].indexOf((x.match(/class="(\w+)"/)||[])[1]);
  const cntIn=(arr,k)=>arr.filter(x=>x.includes(`class="${k}"`)).length;
  const secs=result?[...result.secs].sort((a,b)=>(a.name||'').localeCompare(b.name||'','cs',{numeric:true})):[];
  $('checks').innerHTML=`<p class="chk-legend"><span title="${__kbL("Nutno opravit")}"><i class="lp-dot err"></i>${__kbL("chyba")}</span><span title="${__kbL("Doporučeno zkontrolovat")}"><i class="lp-dot warn"></i>${__kbL("varování")}</span><span title="${__kbL("Jen pro informaci")}"><i class="lp-dot"></i>${__kbL("informace")}</span><span class="chk-tip">${__kbL("#číslo = číslo dílu (je v popisku dílu ve výkresu); klepnutím na hlášení se díly zvýrazní")}</span></p>`+(gen.length?`<ul class="checks">${gen.slice().sort((a,b)=>rank(a)-rank(b)).join('')}</ul>`:'')+secs.map(sec=>{const it=(groups.get(sec.root)||[]).slice().sort((a,b)=>rank(a)-rank(b)),e=cntIn(it,'err'),w=cntIn(it,'warn'),i=cntIn(it,'info');
    return `<div class="chk-grp"><button type="button" class="chk-head" data-hlsec="${sec.root}${__kbL("\" title=\"Zvýraznit celou sestavu ve výkresu\">")}<span><b>${sec.name}</b> · ${sec.sloped?__kbL("stoupání"):__kbL("vodorovná")} · ${sec.ids.length} ${sec.ids.length===1?__kbL("díl"):sec.ids.length<5?__kbL("díly"):__kbL("dílů")}</span><span class="chk-n">${e?`<span class="chk-c"><i class="lp-dot err"></i>${e} ${pl(e,__kbL("chyba"),__kbL("chyby"),__kbL("chyb"))}</span>`:''}${w?`<span class="chk-c"><i class="lp-dot warn"></i>${w} ${pl(w,__kbL("varování"),__kbL("varování"),__kbL("varování"))}</span>`:''}${i?`<span class="chk-c"><i class="lp-dot"></i>${i} info</span>`:''}${!e&&!w&&!i?__kbL("<span class=\"chk-c\"><i class=\"lp-dot ok\"></i>v pořádku</span>"):''}</span></button>${it.length?`<ul class="checks">${it.join('')}</ul>`:''}</div>`;}).join('');
  const cnt=k=>out.filter(x=>x.includes(`class="${k}"`)).length,ne=cnt('err'),nw=cnt('warn'),ni=cnt('info'),first=out.find(x=>x.includes('class="err"'))||out.find(x=>x.includes('class="warn"'))||out.find(x=>x.includes('class="ok"'));
  $('checksSum').innerHTML=`<span class="lp-badge"><i class="lp-dot err"></i>${ne} ${pl(ne,__kbL("chyba"),__kbL("chyby"),__kbL("chyb"))}</span><span class="lp-badge"><i class="lp-dot warn"></i>${nw} ${pl(nw,__kbL("varování"),__kbL("varování"),__kbL("varování"))}</span><span class="lp-badge"><i class="lp-dot"></i>${ni} info</span>${first&&!checksOpen?`<p class="${(first.match(/class="(\w+)"/)||[])[1]}${__kbL("\" title=\"Klikněte pro zvýraznění ve výkresu\">")}${first.replace(/<\/?li[^>]*>/g,'')}</p>`:''}`;
}

/* ---------- stoupání (etapa 3) ---------- */
function tracksText(gm,port){const t=T.trackGrades(gm,port);return t.length>1&&gm.part.typ==='segment_obl'?__kbL(" (koleje ")+t.map(x=>fmt(Math.abs(x.g),2)).join(' / ')+' %)':'';}
// STOUPÁNÍ SE SLOUPKY VE SPOJÍCH: společné stoupání šikmé části, při kterém všechny její spoje (i konec) leží
// na hladinách typových sloupků. Vrací seřazené hodnoty [%] (střed každého vyhovujícího intervalu).
function jointGrades(run){if(!run?.length)return [];const P=data.params[scOfSeg(run[0].id)];if(!P)return [];
  const a=run[0],b=run[run.length-1],z0=a.entry==='s'?a.gm.zs:a.gm.ze,z1=b.entry==='s'?b.gm.ze:b.gm.zs,dir=z1>=z0?1:-1;
  const js=[];let acc=0;for(const c of run){acc+=c.gm.g.L;const pt=c.entry==='s'?c.gm.pe:c.gm.ps,box=boxBelow(pt,Math.max(pt.z,z0)+1);if(!box)return [];js.push({L:acc,top:box.top});}
  const ok=g=>js.every(j=>T.levelFor(z0+dir*g*j.L/100-P.Ts-j.top,P).ok);
  const out=[];let from=null;const max=T.SETTINGS.maxGrade,st=0.0005;
  for(let g=0.3;g<=max+1e-9;g+=st){const o=ok(g);if(o&&from==null)from=g;if((!o||g+st>max+1e-9)&&from!=null){out.push(Math.round((from+(o?g:g-st))/2*1000)/1000);from=null;}}
  return out;}
function gradeBlock(s,gm,sec,P){
  const typ=gm.part.typ;
  if(typ==='segment_naj')return `<p class="hint">${__kbL("Nájezd: rovná šikmá deska, stoupání")} ${pc(gm.gS)} ${__kbL("%. Úsek za ním smí stoupat nejméně")} ${fmt(gm.gS-T.SETTINGS.kinkLimit,2)} ${__kbL("% (konvexní zlom nejvýš")} ${fmt(T.SETTINGS.kinkLimit,1)} %).</p>`;
  if(typ==='segment_vyj')return `<p class="hint">${__kbL("Výjezd (pevný díl): převýšení")} ${fmt(Math.abs(gm.ze-gm.zs),2)} ${__kbL("mm, stoupání")} ${pc(gm.gS)} ${__kbL("% na začátku →")} ${pc(gm.gE)} % ${gm.gE<-0.005?__kbL("klesání "):''}${__kbL("na konci")}${gm.vMod?`, <b>${gm.vt>0?__kbL("zvednut"):__kbL("sklopen")} o ${pc(gm.vt)} %</b> ${gm.vAuto?__kbL("(automaticky – zlomy na obou koncích do 1 %)"):__kbL("(zadáno při napojení k základní desce)")}`:''}${__kbL(". Bez naklonění")} ${fmt(P?.exitS,2)} → ${fmt(P?.exitE,2)} ${__kbL("%, převýšení")} ${fmt(P?.h2,2)} mm.</p>`;
  const own=s.grade!=null;
  const run=sec&&slopeRun(sec,s.id);
  const ch=sec?.chain,ci=ch?ch.findIndex(c=>c.id===s.id):-1,cc=ci>=0?ch[ci]:null,ref=cc?kbgRefEnd(sec):null,eA=ch?.[0]?.id,eB=ch?.[ch.length-1]?.id;
  const opts=[['one',__kbL("jen tento díl")]];if(cc&&ci>0)opts.push(['toA',__kbL("tento díl a navazující směrem k #")+eA]);if(cc&&ci<ch.length-1)opts.push(['toB',__kbL("tento díl a navazující směrem k #")+eB]);
  if(multi.size)opts.push(['sel',__kbL("vybrané díly (")+(multi.size+1)+')']);if(run)opts.push(['run',__kbL("celou šikmou část")]);opts.push(['all',__kbL("všechny šikmé části sestavy")]);
  const pick=multi.size?'sel':(opts.some(o=>o[0]===kbGradeScope)?kbGradeScope:'one');
  const scope=`<div class="lp-stack"><label for="dr-gradeScope">${__kbL("Platí pro")}</label><select id="dr-gradeScope">${opts.map(o=>`<option value="${o[0]}"${o[0]===pick?' selected':''}>${o[1]}</option>`).join('')}</select></div>`;
  const val=cc?kbgVal(sec,cc):gm.T;
  return scope+`<div class="lp-fld"><label for="dr-segGrade">${cc?__kbL("Sklon [%] – kladný stoupá směrem k #")+ref:__kbL("Sklon [%] – ve směru od pevného bodu (+ stoupá, − klesá)")}${cc&&eA!==eB?` <button id="dr-gradeRef" type="button" class="mini" title="${__kbL("Obrátit směr měření sklonu (+ stoupá k druhému konci sestavy)")}">⇄</button>`:''}</label><input id="dr-segGrade" type="number" step="0.1" min="-5" max="5" value="${Math.round(val*100)/100||0}"><button id="dr-gradeSet" type="button" title="${__kbL("Nastavit sklon dílům podle volby „Platí pro“")}">${__kbL("Nastavit")}</button></div>
    <p class="hint">${own?__kbL("Díl má vlastní zadaný sklon."):__kbL("Stoupání převzaté z předchozího dílu.")} ${cc?__kbL("Kladná hodnota = dráha stoupá směrem k #")+ref+__kbL(", záporná = klesá. Pevný bod (zůstává ve své výšce): #")+rootOf(s.id).id+'.':__kbL("Kladná hodnota = dráha stoupá, záporná = klesá (ve směru od pevného bodu #")+rootOf(s.id).id+').'} ${__kbL("U volby „všechny šikmé části sestavy“ se mění jen velikost sklonu, každá šikmá část si ponechá svůj směr.")}${tracksText(gm,'s')}</p>
    ${(()=>{if(!run)return '';const jg=jointGrades(run),cur=Math.abs(gm.T);if(!jg.length)return '';
      const onJ=jg.some(g=>Math.abs(g-cur)<0.01);if(onJ)return __kbL("<p class=\"hint keep ok\">Spoje šikmé části leží na hladinách – sloupky stojí ve spojích.</p>");
      const near=[...jg].sort((x,y)=>Math.abs(x-cur)-Math.abs(y-cur)).slice(0,3).sort((x,y)=>x-y);
      return `<p class="hint keep">${__kbL("Při stoupání")} ${pc(cur)} ${__kbL("% spoje šikmé části neleží na hladinách typových sloupků, proto sloupky stojí mezi spoji (jen tam, kde výška dráhy vychází na hladinu). Sloupky ve spojích a rovnoměrně mezi nimi budou při stoupání:")} ${near.map(g=>`<a href="#" class="jg-pick" data-g="${g}">${fmt(g,2)} %</a>`).join(' · ')} ${__kbL("(klepnutím nastavíte celé šikmé části).")}</p>`;})()}
    <div class="btnrow">${own?__kbL("<button id=\"dr-gradeInherit\" type=\"button\">Převzít z předchozího</button>"):''}<button id="dr-gradeLevel" type="button" title="${__kbL("Doladí stoupání tak, aby horní konec šikmé části ležel přesně na hladině sloupků")}">${__kbL("Dorovnat na hladinu")}</button></div>`;
}
// šikmá část, do které patří díl: souvislé díly se stoupáním na řetězci úseku
// šikmá část pro zadání převýšení: ta, ve které je díl; u nájezdu / výjezdu sousední; jinak jediná v úseku
function riseRun(sec,id){
  if(!sec)return null;let r=slopeRun(sec,id);if(r)return r;
  const i=sec.chain.findIndex(c=>c.id===id);for(const j of [i+1,i-1]){const c=sec.chain[j];if(c){r=slopeRun(sec,c.id);if(r)return r;}}
  const all=[],seen=new Set();for(const c of sec.chain){if(seen.has(c.id))continue;const q=slopeRun(sec,c.id);if(q){q.forEach(x=>seen.add(x.id));all.push(q);}}
  return all.length===1?all[0]:null;
}
const runEnds=run=>{const a=run[0],b=run[run.length-1];const z0=a.entry==='s'?a.gm.zs:a.gm.ze,z1=b.entry==='s'?b.gm.ze:b.gm.zs;return {z0,z1,L:run.reduce((t,c)=>t+c.gm.g.L,0)};};
// celé stoupání: souvislé šikmé díly kolem šikmé části včetně nájezdu, výjezdu a náběhu napojení
function climbOf(sec,id){
  const run=riseRun(sec,id);if(!run)return null;const ch=sec.chain.map(c=>({...c,gm:result.pose.get(c.id)}));
  const isC=c=>c.gm&&(['segment_naj','segment_vyj'].includes(c.gm.part.typ)||Math.abs(c.gm.G)>0.005);
  let i0=ch.findIndex(c=>c.id===run[0].id),i1=ch.findIndex(c=>c.id===run[run.length-1].id);if(i0<0||i1<0)return null;if(i0>i1)[i0,i1]=[i1,i0];
  while(i0>0&&isC(ch[i0-1]))i0--;while(i1<ch.length-1&&isC(ch[i1+1]))i1++;
  const part=ch.slice(i0,i1+1),zIn=c=>c.entry==='s'?c.gm.zs:c.gm.ze,zOut=c=>c.entry==='s'?c.gm.ze:c.gm.zs;
  const z0=zIn(part[0]),z1=zOut(part[part.length-1]),runIds=new Set(run.map(c=>c.id));
  const sum=f=>part.filter(f).reduce((t,c)=>t+Math.abs(zOut(c)-zIn(c)),0);
  const najR=sum(c=>c.gm.part.typ==='segment_naj'),vyjR=sum(c=>c.gm.part.typ==='segment_vyj'),runR=sum(c=>runIds.has(c.id)),othR=Math.abs(z1-z0)-najR-vyjR-runR;
  const runL=run.reduce((t,c)=>t+c.gm.g.L,0);
  return {part,run,z0,z1,total:Math.abs(z1-z0),najR,vyjR,runR,othR,runL,ids:new Set(part.map(c=>c.id))};
}
function climbText(cl){const pp=[];if(cl.najR>0.05)pp.push(__kbLT("nájezd {0}",[fmt(cl.najR,1)]));pp.push(__kbLT("šikmá část {0} ({1} cm, {2} %)",[fmt(cl.runR,1),fmt(cl.runL/10,1),fmt(cl.runR/cl.runL*100,2)]));
  if(cl.vyjR>0.05)pp.push(__kbLT("výjezd {0}",[fmt(cl.vyjR,1)]));if(Math.abs(cl.othR)>0.05)pp.push(__kbLT("náběh / další díly {0}",[fmt(cl.othR,1)]));
  return __kbLT("Od Z {0} cm do Z {1} cm: {2} mm.",[fmt(Math.min(cl.z0,cl.z1)/10,2),fmt(Math.max(cl.z0,cl.z1)/10,2),pp.join(' + ')]);}/* KROK 88: překlad */
function riseBlock(s,sec,P){
  const cl=sec&&climbOf(sec,s.id);if(!cl)return '';
  return `<div class="lp-fld"><label for="dr-riseMm">${__kbL("Převýšení celého stoupání [mm]")}</label><input id="dr-riseMm" type="number" step="0.1" min="0" value="${Math.round(cl.total*10)/10}"><button id="dr-riseSet" type="button" title="${__kbL("Dopočítat stoupání tak, aby celé stoupání mělo zadané převýšení")}">${__kbL("Dopočítat")}</button></div>
    <p class="hint keep" id="dr-riseHint">${climbText(cl)}</p>${P?(()=>{const base=cl.total-cl.runR,m0=Math.round(cl.runR/P.step),v=[];for(let m=m0-2;m<=m0+2;m++)if(m>0)v.push(base+m*P.step);
      return `<p class="hint keep">${__kbL("Převýšení, při kterých šikmá část stoupá o celé hladiny sloupků:")} ${v.map(x=>`<a href="#" class="rise-pick" data-v="${x.toFixed(1)}">${fmt(x,1)}</a>`).join(' · ')} mm.</p>`;})():''}`;
}
function bindRise(s,sec,P){
  if(!$('riseMm'))return;const cl0=climbOf(sec,s.id);const max=T.SETTINGS.maxGrade,lim=T.SETTINGS.kinkLimit;
  const num=()=>Number(String($('riseMm').value).replace(',','.'));
  $('riseMm').oninput=()=>{const v=num();if(!Number.isFinite(v))return;const g=(cl0.runR+(v-cl0.total))/cl0.runL*100;
    $('riseHint').innerHTML=`${climbText(cl0)}<br>${__kbL("Odhad: šikmá část asi")} <b class="${g>max+0.005||g<0?'err':''}">${fmt(g,2)} %</b>${g>max+0.005?__kbLT(" – překračuje limit {0} %",[max]):g<0?__kbL(" – převýšení je menší než nájezd a výjezd dohromady"):''}${__kbL(". Přesně se dopočítá tlačítkem.")}`;};
  const go=()=>{const target=num();if(!Number.isFinite(target)||target<0)return;pushUndo();
    const meas=()=>{const c=climbOf(sectionOf(s.id),s.id);return c?c.total:NaN;};let sign=1,ok=false;
    for(let it=0;it<12;it++){const cur=meas(),diff=target-cur;if(!Number.isFinite(cur))break;if(Math.abs(diff)<0.05){ok=true;break;}
      const snap=JSON.stringify(scene.segs);shiftRun(riseRun(sectionOf(s.id),s.id),sign*diff);refresh();
      if(it===0&&Math.abs(target-meas())>Math.abs(diff)){scene.segs=JSON.parse(snap);refresh();sign=-sign;shiftRun(riseRun(sectionOf(s.id),s.id),sign*diff);refresh();}}
    const cl=climbOf(sectionOf(s.id),s.id);if(!cl){toast(__kbL("Stoupání nelze dopočítat."),true);return;}
    const g=cl.runR/cl.runL*100,probs=[];
    if(!ok)probs.push(__kbLT("zadané převýšení nelze přesně dosáhnout (nyní {0} mm)",[fmt(cl.total,1)]));
    const steep=Math.max(...[...cl.ids].map(id=>T.maxTrackGrade(result.pose.get(id))));if(steep>max+0.005)probs.push(__kbLT("stoupání {0} % překračuje limit {1} %",[fmt(steep,2),max]));
    const wk=worstKink(cl.ids);if(wk.val>lim+0.005)probs.push(__kbLT("{0} zlom {1} % mezi #{2} a #{3} (limit {4} %)",[wk.convex?__kbL("konvexní"):__kbL("konkávní"),fmt(wk.val,2),wk.a,wk.b,fmt(lim,1)]));
    const sec2=sectionOf(s.id),pe=result.posts.filter(p=>p.section===sec2?.root&&p.error&&p.side<0).length;if(pe)probs.push(__kbLT("{0} {1} postavit",[pe,pe===1?__kbL("pár sloupků nelze"):pe<5?__kbL("páry sloupků nelze"):__kbL("párů sloupků nelze")]));
    if(result.posts.length&&renderedNajIssue(cl))probs.push(__kbL("nájezd neleží na základní desce"));
    if(probs.length)toast(__kbLT("Převýšení {0} mm, šikmá část {1} %. Problém: {2}. Podrobnosti v Kontrolách.",[fmt(cl.total,1),fmt(g,2),probs.join('; ')]),true,9000);
    else toast(__kbLT("Převýšení {0} mm: šikmá část {1} %, bez problémů.",[fmt(cl.total,1),fmt(g,2)]));};
  const goB=()=>busy(__kbL("Dopočítávám stoupání…"),go);
  $('riseSet').onclick=goB;$('riseMm').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();goB();}};
  document.querySelectorAll('.rise-pick').forEach(a=>a.onclick=e=>{e.preventDefault();$('riseMm').value=a.dataset.v;goB();});
}
// nájezd na desce: nižší konec nájezdu (spodní plocha) musí ležet na horní ploše desky pod ním
function najSeat(gm){const lowP=gm.zs<=gm.ze?gm.ps:gm.pe,base=Math.min(gm.zs,gm.ze)-gm.part.height;
  const box=scene.boxes.filter(q=>lowP.x>=q.x-0.5&&lowP.x<=q.x+q.w+0.5&&lowP.y>=q.y-0.5&&lowP.y<=q.y+q.d+0.5&&q.top<=Math.min(gm.zs,gm.ze)+0.5).sort((p,q)=>q.top-p.top)[0];
  // KROK 42: bez desky pod nižším koncem je podkladem podlaha (Z = 0), stejně jako u sloupků (KROK 29)
  const sup=box||(base<=T.SETTINGS.heightTolerance+0.01?{id:'floor',floor:true,top:0,name:__kbL("podlaha")}:null);
  const dev=sup?base-sup.top:null;return {box:sup,base,dev,ok:!!sup&&Math.abs(dev)<=T.SETTINGS.heightTolerance};}
function renderedNajIssue(cl){return [...cl.ids].some(id=>{const gm=result.pose.get(id);return gm?.part.typ==='segment_naj'&&!najSeat(gm).ok;});}
// rovnoměrně změní stoupání všech dílů šikmé části tak, aby se její konec posunul o dz [mm]; tvar (zlomy uvnitř) zůstává
function shiftRun(run,dz){
  const L=run.reduce((a,c)=>a+c.gm.g.L,0),d=dz/L*100,ids=new Set(run.map(c=>c.id));
  const oldT=new Map([...result.pose.values()].map(x=>[x.s.id,x.T]));
  for(const x of scene.segs)if(x.att&&ids.has(x.att.to)&&!ids.has(x.id)&&x.grade==null&&!['segment_naj','segment_vyj'].includes(data.byCode.get(x.code)?.typ))x.grade=oldT.get(x.id)??0;
  for(const c of run){const x=scene.segs.find(q=>q.id===c.id);x.grade=Math.round((oldT.get(c.id)+d)*10000)/10000;}
  return d;
}
// Režim sestavy: 'strict' = typový sloupek důsledně na začátku výjezdu; 'glued' = spoj se slepí, sloupky i mimo spoje
const secGlued=sec=>!!sec&&sec.ids.some(id=>scene.segs.find(x=>x.id===id)?.glued);
const secByRoot=root=>result?.secs.find(x=>x.root===root);
/* KROK 86: sklon v jednom referenčním směru pro celou sestavu (+ stoupá směrem ke zvolenému konci řetězce).
   Uložený grade dílu je „od pevného bodu“ (od portu att.my, u kořene s→e); přepočet: grade = v · fwd · away. */
function kbgRefEnd(sec){const ch=sec.chain,A=ch[0].id,B=ch[ch.length-1].id,k=kbGradeRef.get(sec.root);if(k===A||k===B)return k;const ri=ch.findIndex(c=>c.id===sec.root);return ri>=0&&ri>(ch.length-1)/2?A:B;}
function kbgFwd(sec,c){const B=sec.chain[sec.chain.length-1].id;return (c.entry==='s'?1:-1)*(kbgRefEnd(sec)===B?1:-1);}
function kbgAway(id){const x=scene.segs.find(q=>q.id===id);return !x?.att?1:(x.att.my==='e'?-1:1);}
function kbgC(sec,id){return sec?.chain?.find(c=>c.id===id)||null;}
function kbgVal(sec,c){const g=result.pose.get(c.id);return g?g.G*kbgFwd(sec,c):0;}
function slopeRun(sec,id){
  const ch=sec.chain.map(c=>({...c,gm:result.pose.get(c.id)}));const i=ch.findIndex(c=>c.id===id);if(i<0)return null;
  const isS=c=>c.gm&&!['segment_naj','segment_vyj'].includes(c.gm.part.typ)&&Math.abs(c.gm.G)>0.005;
  if(!isS(ch[i]))return null;
  // KROK 22: šikmá část má jeden směr – kde se stoupání mění v klesání (nebo naopak), začíná další šikmá část
  const dir=c=>Math.sign(c.gm.G*(c.entry==='s'?1:-1))||1/* KROK 86: směr v pořadí řetězce (dřív od pevného bodu – údolí u pevného bodu se slilo do jedné části) */,d0=dir(ch[i]),same=c=>isS(c)&&dir(c)===d0;let a=i,b=i;while(a>0&&same(ch[a-1]))a--;while(b<ch.length-1&&same(ch[b+1]))b++;
  return ch.slice(a,b+1);
}
function bindGrade(s,gm,sec,P){
  if(!$('segGrade'))return;
  $('gradeSet').onclick=()=>{const v=Number(String($('segGrade').value).replace(',','.').replace('−','-'));if(!Number.isFinite(v))return; /* KROK 22: sklon se znaménkem (+ stoupá, − klesá) */if(Math.abs(v)>T.SETTINGS.maxGrade)toast(__kbLT("Stoupání nad {0} % – překročen limit.",[T.SETTINGS.maxGrade]),true);
    applyGrade($('gradeScope')?.value||'one',v,s,sec);};
  $('segGrade').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('gradeSet').click();}};
  /* KROK 85: volba v „Platí pro“ sama nic nemění – zvýraznit Nastavit, ať je jasné, že je potřeba potvrdit */
  if($('gradeRef'))$('gradeRef').onclick=()=>{const ch=sec.chain,A=ch[0].id,B=ch[ch.length-1].id;kbGradeRef.set(sec.root,kbgRefEnd(sec)===B?A:B);refresh();};
  if($('gradeScope'))$('gradeScope').onchange=()=>{kbGradeScope=$('gradeScope').value;$('gradeSet').classList.add('kb-need');const i=$('segGrade');i.focus();i.select?.();toast(__kbL("Zadejte sklon a potvrďte tlačítkem Nastavit (nebo Enter)."));};
  document.querySelectorAll('.jg-pick').forEach(a=>a.onclick=e=>{e.preventDefault();applyGrade('run',(Math.sign(kbgC(sec,s.id)?kbgVal(sec,kbgC(sec,s.id)):gm.T)||1)*Math.abs(+a.dataset.g),s,sec);});
  if($('gradeInherit'))$('gradeInherit').onclick=()=>{pushUndo();delete s.grade;refresh();};
  $('gradeLevel').onclick=()=>{
    const run=sec&&slopeRun(sec,s.id);if(!run){toast(__kbL("Díl není ve stoupání."),true);return;}
    // horní konec šikmé části ve směru jízdy od pevného bodu
    const last=run[run.length-1],lg=last.gm,zEnd=last.entry==='s'?lg.ze:lg.zs,pt=last.entry==='s'?lg.pe:lg.ps;
    const box=boxBelow(pt,zEnd);
    if(!box||!P){toast(__kbL("Pod koncem šikmé části není základní deska."),true);return;}
    const m=Math.round((zEnd-box.top-P.h1)/P.step),target=box.top+P.h1+m*P.step,Lrun=run.reduce((a,c)=>a+c.gm.g.L,0);
    pushUndo();const d=shiftRun(run,target-zEnd);refresh();
    toast(__kbLT("Stoupání šikmé části {0} o {1} % – konec šikmé části na hladině {2}.",[d>=0?__kbL("zvýšeno"):__kbL("sníženo"),pc(d,3),m]));
  };
}

// Nastaví stejný sklon všem dílům šikmé části bez ohledu na pořadí v řetězci: explicitní hodnota jen u dílů,
// jejichž rodič (díl, ke kterému jsou připojeny) leží mimo tuto část; ostatní ji převezmou. Směr (stoupá / klesá) zůstává.
function setRunGrade(run,T0,oldT,signed){const ids=new Set(run.map(c=>c.id));
  for(const c of run){const x=scene.segs.find(q=>q.id===c.id);if(!x)continue;
    if(x.att&&ids.has(x.att.to))delete x.grade;else x.grade=signed?T0:(Math.sign(oldT.get(x.id))||Math.sign(T0)||1)*Math.abs(T0);}}
// Změna stoupání pro díl, výběr, šikmou část nebo všechny šikmé části. Díly za změněnými zachovají své stoupání.
function applyGrade(scope,v,s,sec){
  /* KROK 86: v je sklon v referenčním směru sestavy (+ stoupá ke zvolenému konci); volby jen tento díl / navazující k jednomu či druhému konci / výběr / šikmá část / všechny */
  const oldT=new Map([...result.pose.values()].map(g=>[g.s.id,g.T]));const segOf=id=>scene.segs.find(x=>x.id===id);
  const normal=id=>{const g=result.pose.get(id);return g&&!['segment_naj','segment_vyj'].includes(g.part.typ);};
  const changed=new Set();
  const setG=(id,val)=>{const x=segOf(id);if(!x||!normal(id))return;const c=kbgC(sec,id);x.grade=c?Math.round(val*kbgFwd(sec,c)*kbgAway(id)*10000)/10000:val;changed.add(id);};
  const runs=()=>{const out=[],seen=new Set();for(const c of sec.chain){if(seen.has(c.id))continue;const r=slopeRun(sec,c.id);if(r){r.forEach(x=>seen.add(x.id));out.push(r);}}return out;};
  if(scope==='all'&&!(sec&&runs().length)){toast(__kbL("Sestava nemá šikmé části."),true);return;}
  pushUndo();
  if(scope==='one')setG(s.id,v);
  else if(scope==='toA'||scope==='toB'){const ch=sec?.chain||[],i=ch.findIndex(c=>c.id===s.id);if(i<0)setG(s.id,v);else(scope==='toA'?ch.slice(0,i+1):ch.slice(i)).forEach(c=>{if(c.id===s.id||!segOf(c.id)?.zLock)setG(c.id,v);});}
  else if(scope==='sel'){for(const id of [s.id,...multi])setG(id,v);}
  else if(scope==='run'){(sec&&slopeRun(sec,s.id)||[{id:s.id}]).forEach(c=>setG(c.id,v));}
  else if(scope==='all'){for(const r of runs()){const d=Math.sign(r.reduce((a,c)=>a+kbgVal(sec,c)*(c.gm.g?.L||1),0))||1;r.forEach(c=>setG(c.id,d*Math.abs(v)));}}
  // navazující díly mimo změnu si ponechají dosavadní stoupání
  for(const x of scene.segs)if(x.att&&changed.has(x.att.to)&&!changed.has(x.id)&&x.grade==null&&normal(x.id))x.grade=oldT.get(x.id)??0;
  refresh();toast(scope==='all'?__kbLT("Stoupání {0} % nastaveno (směr stoupání/klesání zachován).",[fmt(Math.abs(v),2)]):changed.size>1?__kbLT("Sklon {0} % nastaven na {1} dílech.",[fmt(v,2),changed.size]):__kbLT("Sklon {0} % nastaven.",[fmt(v,2)]));
}
function bindAssembly(s,sec){
  if(!s)return;
  // zrcadlení celé sestavy podle vodorovné (↕) nebo svislé (↔) osy procházející jejím středem
  const mirror=axis=>{if(!sec)return;const [cx,cy]=sectionCentroid(sec),r=rootOf(s.id);pushUndo();
    // zrcadlí se celá souvislá dráha od kořene (u rozdělené sestavy i navazující části – jinak by se rozpojila)
    for(const id of descendants(r.id)){const x=scene.segs.find(q=>q.id===id);const p=data.byCode.get(x.code);if(p?.typ==='segment_obl')x.flipped=!x.flipped;if(x.ron)x.ron.hand=-x.ron.hand;if(x.att&&x.att.side)x.att.side=-x.att.side;if(x.cut)x.cut={l:x.cut.r,r:x.cut.l};}
    if(axis==='v'){r.y=2*cy-r.y;r.h=-(r.h||0);}else{r.x=2*cx-r.x;r.h=180-(r.h||0);}
    refresh();};
  if($('asmDir'))$('asmDir').onclick=()=>reverseDirection(sec);
  if($('asmDelete'))$('asmDelete').onclick=()=>{if(!sec)return;const name=sec.name||'',n=sec.ids.length,fz=kbDeleteSegs(sec.ids);
    toast(__kbLT("Smazáno: {0} ({1}) – Ctrl+Z vrátí.",[name,kbParts(n)])+(fz?' '+__kbLT("Patro nad ní zůstalo na místě ({0}), už ale nesleduje dráhu pod sebou.",[kbParts(fz)]):''),false,6000);};
  if($('ronPat'))$('ronPat').onchange=e=>{if(!sec)return;pushUndo();for(const id of sec.ids){const x=scene.segs.find(q=>q.id===id);if(x?.ronPat){x.ronPat.on=e.target.checked;x.jointPosts=e.target.checked;}}refresh();};
  if($('asmBoards'))$('asmBoards').onclick=()=>startPickBoxes(sec,2);
  if($('najZ')){$('najZ').onchange=e=>{const v=Number(String(e.target.value).replace(',','.'));if(!Number.isFinite(v))return;const r=rootOf(s.id);pushUndo();r.z=v*10;refresh();};$('najPick').onclick=()=>startPickBoxes(sec,1);}
  if($('asmReverse'))$('asmReverse').onclick=()=>{if(!sec)return;const typs=sec.ids.map(id=>result.pose.get(id)?.part.typ);
    if(typs.some(t=>t==='segment_naj'||t==='segment_vyj')){toast(__kbL("Sestava obsahuje nájezd nebo výjezd. Ty mají pevný směr – sklon v ní obrátit nelze."),true,6000);return;}
    const own=sec.ids.map(id=>scene.segs.find(q=>q.id===id)).filter(x=>x.grade!=null);if(!own.length){toast(__kbL("Sestava nemá zadané stoupání."),true);return;}
    pushUndo();own.forEach(x=>x.grade=-x.grade);refresh();toast(__kbL("Sklon obrácen – pevný bod zůstává ve své výšce."));};
}

// OBRÁTIT SMĚR: každý díl úseku se otočí konci naopak (stejný půdorys a výšky, zámky / šipky obráceně)
function reverseDirection(sec){
  if(!sec||!result)return;
  if(sec.split){toast(__kbL("Sestava je rozdělená – směr obraťte po spojení sestav (paletka → Spojit sestavy)."),true,6000);return;}const typs=sec.ids.map(id=>result.pose.get(id)?.part.typ);
  if(typs.some(t=>['segment_naj','segment_vyj','segment_napoj'].includes(t))){toast(__kbL("Směr nelze obrátit: úsek obsahuje nájezd, výjezd nebo napojovací díl (mají pevnou orientaci). Odeberte je, obraťte směr a vložte je znovu."),true,8000);return;}
  const root=scene.segs.find(x=>x.id===sec.root),rg=result.pose.get(root.id);if(!rg)return;
  const before=new Map(sec.ids.map(id=>{const g=result.pose.get(id);return [id,[g.zs,g.ze]];}));
  pushUndo();const sw=p=>p==='s'?'e':'s';
  for(const id of sec.ids){const x=scene.segs.find(q=>q.id===id);if(data.byCode.get(x.code)?.typ==='segment_obl')x.flipped=!x.flipped;
    if(x.att)x.att={...x.att,toPort:sw(x.att.toPort),my:sw(x.att.my),side:-(x.att.side||0)};}
  root.x=rg.pe.x;root.y=rg.pe.y;root.h=T.norm(rg.pe.dir+180);root.z=rg.ze;if(rg.T)root.grade=-rg.T;
  refresh();
  // kontrola: výšky obou konců každého dílu zůstaly (jen prohozené)
  const bad=sec.ids.filter(id=>{const g=result.pose.get(id),[a,b]=before.get(id);return !g||Math.abs(g.zs-b)>0.05||Math.abs(g.ze-a)>0.05;});
  if(bad.length)toast(__kbLT("Směr obrácen, ale výšky dílů {0} se změnily – zkontrolujte stoupání.",[bad.map(i=>'#'+i).join(', ')]),true,7000);
  else toast(__kbL("Směr dráhy obrácen – zámky na koncích jsou nyní opačně."));
}
// výběr desek ve výkresu: n = 1 (základna pro nájezd) nebo 2 (spodní pro nájezd, horní pro výjezd)
function startPickBoxes(sec,n){
  if(!sec||!result)return;const ids=sec.ids,naj=ids.map(id=>result.pose.get(id)).find(g=>g?.part.typ==='segment_naj');
  if(!naj){toast(__kbL("Stoupání bez nájezdového segmentu nelze se základní deskou výškově zarovnat. Přidejte nájezd."),true,7000);return;}
  if(n===2&&!ids.some(id=>result.pose.get(id)?.part.typ==='segment_vyj')){toast(__kbL("Úsek nemá výjezdový segment – použijte „Na základnu“."),true,6000);return;}
  if(scene.boxes.length<n){toast(n===2?__kbL("Ve scéně musí být alespoň dvě základní desky (spodní a horní základní deska)."):__kbL("Ve scéně není žádná základní deska."),true);return;}
  mode={kind:'pickBox',picked:[],onPick:id=>{mode.picked.push(id);if(mode.picked.length<n){banner(__kbL("K ZÁKLADNÍM DESKÁM 2/2: klikněte na HORNÍ základní desku, na kterou má dosednout výjezd. Esc zruší."));refresh();return;}
    const pk=mode.picked;endMode();refresh();if(n===1)placeOnBase(sec,pk[0]);else busy(__kbL("Počítám zarovnání k základním deskám…"),()=>alignBoards(sec,pk[0],pk[1]));}};
  banner(n===1?__kbL("NA ZÁKLADNU: klikněte na základní desku, na kterou má dosednout nájezd. Esc zruší."):__kbL("K ZÁKLADNÍM DESKÁM 1/2: klikněte na SPODNÍ základní desku, na kterou má dosednout nájezd. Esc zruší."));refresh();
}
const najOf=sec=>sec.ids.map(id=>result.pose.get(id)).find(g=>g?.part.typ==='segment_naj');
function najOnBoxXY(g,b){const o=T.outline(g).poly;return o.every(([x,y])=>x>=b.x-0.5&&x<=b.x+b.w+0.5&&y>=b.y-0.5&&y<=b.y+b.d+0.5);}
// nájezd dosedne na desku: celá sestava se posune v ose Z (pevný bod je nájezd)
function shiftToBase(sec,b){const g=najOf(sec),low=Math.min(g.zs,g.ze)-g.part.height,dz=b.top-low;const r=scene.segs.find(x=>x.id===sec.root);r.z+=dz;return dz;}
function placeOnBase(sec,boxId){const b=scene.boxes.find(x=>x.id===boxId);const g=najOf(sec);
  pushUndo();const dz=shiftToBase(sec,b);refresh();
  toast(__kbLT("Sestava posunuta o {0}{1} mm – nájezd leží na základní desce {2} (Z {3} cm).{4}",[dz>=0?'+':'',fmt(dz,1),b.name,cm(b.top),najOnBoxXY(g,b)?'':__kbL(" Pozor: nájezd v půdorysu neleží celý na této základní desce.")]),!najOnBoxXY(g,b),7000);}
// nájezd na spodní desku, výjezd (jeho horní konec) na horní desku: dopočítá stoupání, ukáže změny a případné problémy
function alignBoards(sec,lowId,highId){
  const lo=scene.boxes.find(x=>x.id===lowId),hi=scene.boxes.find(x=>x.id===highId);if(!lo||!hi)return;
  const s=selSeg()||scene.segs.find(x=>x.id===sec.root),vyj=sec.ids.map(id=>result.pose.get(id)).find(g=>g?.part.typ==='segment_vyj');
  const runSeg=sec.ids.find(id=>{const g=result.pose.get(id);return g&&!['segment_naj','segment_vyj'].includes(g.part.typ)&&Math.abs(g.G)>0.005;});
  if(!runSeg){toast(__kbL("Úsek nemá šikmou část mezi nájezdem a výjezdem."),true);return;}
  const P=data.params[vyj.part.scale],lim=T.SETTINGS.kinkLimit,max=T.SETTINGS.maxGrade;
  const snap=JSON.stringify(scene),u=undoStack.length;
  const cl0=climbOf(sectionOf(runSeg),runSeg),g0=cl0.runR/cl0.runL*100,vt0=vyj.vt,top0=vyj.ze;
  // 1) nájezd na spodní desku, 2) převýšení tak, aby horní konec výjezdu byl ve výšce horní desky
  shiftToBase(sec,lo);refresh();
  const vtop=()=>{const v=sectionOf(runSeg).ids.map(id=>result.pose.get(id)).find(g=>g?.part.typ==='segment_vyj');return Math.max(v.zs,v.ze);};
  let sign=1;for(let it=0;it<14;it++){const diff=hi.top-vtop();if(Math.abs(diff)<0.05)break;const sn=JSON.stringify(scene.segs);shiftRun(riseRun(sectionOf(runSeg),runSeg),sign*diff);refresh();
    if(it===0&&Math.abs(hi.top-vtop())>Math.abs(diff)){scene.segs=JSON.parse(sn);refresh();sign=-sign;shiftRun(riseRun(sectionOf(runSeg),runSeg),sign*diff);refresh();}}
  const sec2=sectionOf(runSeg),cl=climbOf(sec2,runSeg),v2=sec2.ids.map(id=>result.pose.get(id)).find(g=>g?.part.typ==='segment_vyj'),g1=cl.runR/cl.runL*100;
  const why=[];const reach=Math.abs(hi.top-vtop());if(reach>0.3)why.push(__kbLT("horní konec výjezdu nelze dostat na výšku základní desky {0} (zbývá {1} mm)",[hi.name,fmt(reach,1)]));
  const steep=Math.max(...[...cl.ids].map(id=>T.maxTrackGrade(result.pose.get(id))));if(steep>max+0.005)why.push(__kbLT("stoupání {0} % by překročilo limit {1} % – šikmá část je pro tento výškový rozdíl krátká",[fmt(steep,2),max]));
  const wk=worstKink(cl.ids);
  if(wk.val>lim+0.005){const cv=wk.convex;why.push(__kbLT("{0} zlom {1} % mezi #{2} a #{3} (limit {4} %){5}",[cv?__kbL("konvexní"):__kbL("konkávní"),fmt(wk.val,2),wk.a,wk.b,fmt(lim,1),g1<(P?.najGrade??0)-lim?__kbL(" – šikmá část by stoupala příliš mírně, je pro tento výškový rozdíl dlouhá"):'']));}
  const pe=result.posts.filter(p=>p.section===sec2.root&&p.error&&p.side<0);if(pe.length)why.push(`${pe.length} ${pe.length===1?__kbL("pár sloupků nelze postavit"):pe.length<5?__kbL("páry sloupků nelze postavit"):__kbL("párů sloupků nelze postavit")} (${(pe[0].error||'').replace(/\.$/,'')})`);
  const najG=najOf(sec2);if(!najOnBoxXY(najG,lo))why.push(__kbLT("nájezd v půdorysu neleží celý na základní desce {0}",[lo.name]));
  const steps=P?((hi.top-lo.top)-P.h1-v2.rise)/P.step:null;
  const rows=[[__kbL("Převýšení celého stoupání"),`${fmt(cl0.total,1)} mm`,`${fmt(cl.total,1)} mm`],[__kbL("Stoupání šikmé části"),`${fmt(g0,2)} %`,`${fmt(g1,2)} %`],
    [__kbL("Náklon výjezdu"),`${vtTxt(vt0)}`,`${vtTxt(v2.vt)}`],[__kbL("Převýšení výjezdu"),`${fmt(vyj.ze-vyj.zs,2)} mm`,`${fmt(v2.ze-v2.zs,2)} mm`],
    [__kbL("Horní konec výjezdu (Z)"),`${cm(top0)} cm`,`${cm(vtop())} cm`]];
  const after=JSON.stringify(scene);scene=JSON.parse(snap);undoStack.length=u;refresh();
  const tbl=`<table class="it-table"><thead><tr><th>${__kbL("Parametr")}</th><th class="num">${__kbL("Nyní")}</th><th class="num">${__kbL("Po zarovnání")}</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td class="num">${r[1]}</td><td class="num">${r[2]}</td></tr>`).join('')}</tbody></table>`;
  const apply=()=>{pushUndo();scene=JSON.parse(after);refresh();toast(why.length?__kbL("Zarovnáno – zkontrolujte upozornění v Kontrolách."):__kbL("Zarovnáno k základním deskám."),!!why.length,6000);};
  msg(__kbL("Zarovnat k základním deskám"),`<p>${__kbL("Nájezd na základní desku")} <b>${lo.name}</b> (Z ${cm(lo.top)} ${__kbL("cm), horní konec výjezdu na základní desku")} <b>${hi.name}</b> (Z ${cm(hi.top)} ${__kbL("cm). Pevným bodem zůstává nájezd; změní se stoupání šikmé části.")}</p>${tbl}
    ${why.length?`<p class="err"><b>${__kbL("Takto stoupání sestavit nelze:")}</b></p><ul>${why.map(w=>`<li>${w}</li>`).join('')}</ul>`:__kbL("<p class=\"ok\">Stoupání lze sestavit bez problémů.</p>")}
    ${P&&why.length?`<p class="muted">${__kbL("Výškový rozdíl základních desek")} ${fmt(hi.top-lo.top,1)} ${__kbL("mm. Typové sloupky vyjdou, když je rozdíl nájezd + výjezd + celé hladiny (")}${fmt(P.step,2)} ${__kbL("mm): např.")} ${[Math.floor(steps),Math.ceil(steps)].filter((v,i,a)=>v>0&&a.indexOf(v)===i).map(m=>fmt(P.h1+v2.rise+m*P.step,1)+' mm').join(__kbL(" nebo "))}.</p>`:''}`,
    why.length?[{text:__kbL("Přesto použít"),run:apply}]:[{text:__kbL("Použít"),primary:true,run:apply}]);
}

// SLOUPKY DO SPOJŮ: stoupání každého šikmého dílu se upraví na celý počet hladin (spoje pak leží na hladinách);
// pokud se dráha v úseku kříží sama nad sebou (spirála), mezi patry musí být celý počet nástavbových sloupků SR (12 hladin)
function fitGradesToJoints(sec){
  const P=data.params[scOfSeg(sec.root)];if(!P){toast(__kbL("Chybí parametry měřítka."),true);return;}
  const step=P.step,sr=data.parts.find(q=>q.typ==='sloupek_nast'&&q.scale===scOfSeg(sec.root)),srLv=sr?Math.round(sr.height/step):12,lim=T.SETTINGS.kinkLimit;
  const ch=sec.chain.map(c=>({...c,gm:result.pose.get(c.id)})),pos=ch.map(c=>c.entry==='s'?c.gm.pe:c.gm.ps);
  // patra: spoje téhož úseku nad sebou (stejné místo, jiná výška) → počet dílů jedné otáčky
  let turn=null;for(let i=0;i<pos.length&&!turn;i++)for(let j=i+1;j<pos.length;j++)if(Math.hypot(pos[i].x-pos[j].x,pos[i].y-pos[j].y)<3&&Math.abs(pos[i].z-pos[j].z)>5){turn={i,j,n:j-i};break;}
  const isRun=c=>c.gm&&!['segment_naj','segment_vyj','segment_napoj'].includes(c.gm.part.typ)&&Math.abs(c.gm.G)>0.005;
  const runIds=ch.filter(isRun).map(c=>c.id);if(!runIds.length){toast(__kbL("Úsek nemá šikmou část."),true);return;}
  const msgs=[];let kTurn=null;
  if(turn){const inTurn=ch.slice(turn.i+1,turn.j+1);if(inTurn.every(isRun)){const lv=srLv*Math.max(1,Math.round(Math.abs(pos[turn.j].z-pos[turn.i].z)/(srLv*step)));
      if(lv%turn.n===0)kTurn=lv/turn.n;else msgs.push(__kbLT("jedna otáčka má {0} dílů – {1} hladin mezi patry nelze rozdělit rovnoměrně, patra nebudou přesně o {2} {3} SR",[turn.n,lv,lv/srLv,lv/srLv===1?__kbL("nástavec"):__kbL("nástavce")]));}}
  pushUndo();
  // bez pater nad sebou: každá šikmá část dostane jedno společné stoupání se spoji na hladinách (nejbližší dosavadnímu),
  // aby se stoupání mezi díly neměnilo; kde takové není, upraví se každý díl zvlášť na celý počet hladin
  const common=new Map();
  if(!turn){const seen=new Set(),oldT=new Map([...result.pose.values()].map(g=>[g.s.id,g.T]));
    for(const c of ch){if(!runIds.includes(c.id)||seen.has(c.id))continue;const r=slopeRun(sec,c.id);if(!r)continue;r.forEach(q=>seen.add(q.id));
      const cur=Math.abs(r[0].gm.T),jg=jointGrades(r).filter(g=>Math.abs(g-cur)<=1.5);if(!jg.length)continue;
      const g=jg.reduce((a,b)=>Math.abs(b-cur)<Math.abs(a-cur)?b:a);setRunGrade(r,g,oldT);r.forEach(q=>{common.set(q.id,g);const x=scene.segs.find(y=>y.id===q.id);if(x)x.jpGrade=true;});}}
  for(const c of ch){if(!runIds.includes(c.id)||common.has(c.id))continue;const x=scene.segs.find(q=>q.id===c.id),L=c.gm.g.L,T0=c.gm.T,sg=Math.sign(T0)||1;
    const k=kTurn??Math.max(1,Math.round(Math.abs(c.gm.G)*L/100/step));x.grade=sg*Math.round(k*step/L*100*10000)/10000;x.jpGrade=true;}
  // spojitost převzatého stoupání: díly s rodičem v šikmé části a stejnou hodnotou mohou stoupání převzít
  for(const id of sec.ids){const x=scene.segs.find(q=>q.id===id);if(x)x.jointPosts=true;}
  refresh();
  const sec2=sectionOf(sec.root)||sectionOf(runIds[0]),gr=[...new Set(runIds.map(id=>Math.abs(result.pose.get(id).G).toFixed(2)))];
  const wk=worstKink(new Set(sec2.ids));if(wk.val>lim+0.005)msgs.push(__kbLT("{0} zlom {1} % mezi #{2} a #{3} (limit {4} %)",[wk.convex?__kbL("konvexní"):__kbL("konkávní"),fmt(wk.val,2),wk.a,wk.b,fmt(lim,1)]));
  const steep=Math.max(...runIds.map(id=>T.maxTrackGrade(result.pose.get(id))));if(steep>T.SETTINGS.maxGrade+0.005)msgs.push(__kbLT("stoupání {0} % nad limitem {1} %",[fmt(steep,2),T.SETTINGS.maxGrade]));
  const pe=result.columns.filter(c=>c.error&&c.items.some(p=>p.section===sec2.root)).length,stacked=result.columns.filter(c=>c.items.length>1&&c.items.some(p=>p.section===sec2.root)).length;
  if(pe)msgs.push(__kbLT("{0} sloupků nelze postavit",[pe]));
  toast(__kbLT("Sloupky do spojů: stoupání {0} %{1}.{2}",[gr.map(g=>fmt(+g,2)).join(' / '),turn?__kbLT(", patra po {0} hladinách, {1} sloupků nese více pater",[kTurn?kTurn*turn.n:'?',stacked]):'',msgs.length?__kbL(" Problém: ")+msgs.join('; ')+'.':'']),!!msgs.length,9000);
}

/* ---------- indikátor výpočtu ---------- */
// delší výpočet (napojení k desce, zarovnání, dopočet stoupání): nejdřív se ukáže „Počítám…“, pak se počítá
function busy(text,fn){const b=$('busy');$('busyText').textContent=text;b.hidden=false;document.body.style.cursor='progress';
  requestAnimationFrame(()=>setTimeout(()=>{try{fn();}finally{b.hidden=true;document.body.style.cursor='';}},20));}
/* ---------- napojení k desce ---------- */
function msg(title,html,buttons=[],onCancel=null){let done=false;$('msgTitle').textContent=title;$('msgBody').innerHTML=html;const f=$('msgFoot');f.replaceChildren();
  for(const b of buttons){const e=document.createElement('button');e.textContent=b.text;if(b.primary)e.className='it-primary';e.onclick=()=>{done=true;$('msgDialog').close();b.run?.();};f.append(e);}
  const ok=document.createElement('button');ok.textContent=buttons.length?__kbL("Zavřít"):'OK';if(!buttons.length)ok.className='it-primary';ok.onclick=()=>$('msgDialog').close();f.append(ok);
  $('msgDialog').onclose=()=>{if(!done&&onCancel){done=true;onCancel();}};$('msgDialog').showModal();}
$('msgClose').onclick=()=>$('msgDialog').close();
$('tbBoard').onclick=()=>{const s=selSeg();if(!s||!result)return;
  // vybraný napojovací segment: napojí se (zkrátí / zkosí) k desce místo něj – nahradí se novým výpočtem
  if(data.byCode.get(s.code)?.typ==='segment_napoj'){
    if(!s.att){toast(__kbL("Napojovací segment není připojen k dráze. Připojte ho k volnému konci, nebo vyberte konec dráhy."),true,6000);return;}
    const pg=result.pose.get(s.att.to);if(!pg)return;const port={...(s.att.toPort==='s'?pg.ps:pg.pe)};
    mode={kind:'board',port,replace:s.id};banner(__kbL("NAPOJIT K ZÁKLADNÍ DESCE: klikněte na zvýrazněnou hranu základní desky. Napojovací segment se upraví (zkrácení, zkosení). Esc zruší."));refresh();return;}
  const fr=result.conn.free.filter(p=>p.seg===s.id);
  if(!fr.length){toast(__kbL("Vybraný segment nemá volný konec."),true);return;}
  const port=fr.find(p=>prefPort&&p.seg===prefPort.seg&&p.port===prefPort.port)||fr.find(p=>p.port==='e')||fr[0];
  mode={kind:'board',port};banner(__kbL("NAPOJIT K ZÁKLADNÍ DESCE: klikněte na zvýrazněnou hranu základní desky, ke které se má dráha napojit. Esc zruší."));refresh();};
const cross2=(a,b)=>a[0]*b[1]-a[1]*b[0];
// KROK 8: klepnutá hrana může patřit více deskám nad sebou (a deska se skrytým nádražím má dvě úrovně) → nabídnout volbu
function kbEdgeChoices(bid,ei){const B=scene.boxes.find(b=>b.id===bid);if(!B)return [];
  const corners=b=>[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.d],[b.x,b.y+b.d]],c0=corners(B),A=c0[ei],Q=c0[(ei+1)%4],E=[Q[0]-A[0],Q[1]-A[1]],L=Math.hypot(...E),u=[E[0]/L,E[1]/L],tol=1.5,out=[];
  for(const b of scene.boxes){const c=corners(b);for(let j=0;j<4;j++){const P=c[j],R=c[(j+1)%4];
      const off=p=>Math.abs((p[0]-A[0])*u[1]-(p[1]-A[1])*u[0]);if(off(P)>tol||off(R)>tol)continue;
      const t1=(P[0]-A[0])*u[0]+(P[1]-A[1])*u[1],t2=(R[0]-A[0])*u[0]+(R[1]-A[1])*u[1];if(Math.min(L,Math.max(t1,t2))-Math.max(0,Math.min(t1,t2))<=1)continue;
      out.push({box:b.id,ei:j,top:b.top,level:'upper',name:b.name});if(b.lower!=null)out.push({box:b.id,ei:j,top:b.lower,level:'lower',name:b.name});break;}}
  return out.sort((a,b)=>b.top-a.top);}
function boardConnectPick(bid,ei){const ch=kbEdgeChoices(bid,ei);if(ch.length<=1){boardConnect(bid,ei);return;}
  const m=mode;const two=ch.some(c=>c.level==='lower');
  msg(__kbL("Napojení k základní desce"),`<p>${__kbL("Hrana patří více základním deskám nebo úrovním nad sebou. Vyberte, ke které se má dráha napojit:")}</p>`,
    ch.map((c,i)=>({text:`${c.name}${c.level==='lower'?' – '+__kbL("spodní trať"):two&&scene.boxes.find(b=>b.id===c.box)?.lower!=null?' – '+__kbL("horní trať"):''} · Z ${cm(c.top)} cm`,primary:i===0,run:()=>{mode=m;boardConnect(c.box,c.ei,c.level);}})));}
function boardConnect(boxId,ei,level){const m=mode;endMode();refresh();busy(__kbL("Počítám možnosti napojení k základní desce…"),()=>boardConnectRun(m,boxId,ei,level));}
function boardConnectRun(mode,boxId,ei,level){
  const port0=mode.port,replace=mode.replace;let box=scene.boxes.find(b=>b.id===boxId);
  if(box&&level==='lower'&&box.lower!=null)box={...box,top:box.lower,levelOff:60,name:box.name+' – '+__kbL("spodní trať")};
  // nahrazovaný napojovací segment dočasně odebrat (zpět vrátí Zpět / Zavřít)
  if(replace){pushUndo();for(const c of scene.segs)if(c.att&&c.att.to===replace)poseToRoot(c);scene.segs=scene.segs.filter(x=>x.id!==replace);}
  refresh();
  const plan=planConnection(port0,box,ei);if(plan.error){if(replace)undo();msg(__kbL("Napojení k základní desce"),plan.error);return;}
  const port=result.conn.free.find(q=>q.seg===port0.seg&&q.port===port0.port)||port0,dz=port.z-box.top;
  const dI=bottomInfo(orientSec(sectionOf(port.seg),port),port);
  if(Math.abs(dz)<=1&&!(dI&&dI.g>T.SETTINGS.kinkLimit)){if(!replace)pushUndo();applyConnection(plan,0);connectionReport(plan);return;}
  // patro sleduje sestavu pod sebou – jeho sklon napojení nepřizpůsobí
  if(floorSegsOf(sectionOf(port.seg)).length){if(replace)undo();msg(__kbL("Napojení k základní desce"),`<p>${__kbL("Konec patra je")} ${fmt(Math.abs(dz),1)} mm ${dz>0?__kbL("nad"):__kbL("pod")} ${__kbL("horní plochou základní desky")} ${box.name||''}${__kbL(". Patro sleduje sklon sestavy pod sebou, a proto se mu stoupání pro napojení upravit nedá.")}</p><p>${__kbL("Změňte výšku základní desky, výšku patra (po celých SR), nebo zrušte propojení patra a napojte ho znovu.")}</p>`);return;}
  heightMismatch(plan,port,box,dz,replace?()=>undo():null);
}
// půdorysný návrh napojení: vložené díly a zkrácení / zkosení napojovacího segmentu
function planConnection(port,box,ei){
  const SC=scOfSeg(port.seg);const segPart=data.byCode.get(scene.segs.find(x=>x.id===port.seg).code),tracks=T.trackCount(segPart);
  const pick=(typ,pred=()=>true)=>data.parts.filter(p=>p.typ===typ&&p.scale===SC&&T.trackCount(p)===tracks&&p.shape!=='dxf'&&pred(p)); // KROK 42: bez dílů s odbočkou
  const nap=pick('segment_napoj')[0];if(!nap)return {error:__kbLT("V databázi chybí napojovací segment ({0}, {1}kolejný).",[SC,tracks])};
  const c=[[box.x,box.y],[box.x+box.w,box.y],[box.x+box.w,box.y+box.d],[box.x,box.y+box.d]],A=c[ei],B=c[(ei+1)%4],E=[B[0]-A[0],B[1]-A[1]];
  const u=[Math.cos(port.out*Math.PI/180),Math.sin(port.out*Math.PI/180)],v=T.leftNormal(port.out),W=nap.width,det=cross2(u,E);
  if(Math.abs(det)<1e-9)return {error:__kbL("Hrana je rovnoběžná se směrem dráhy.")};
  const ang=Math.asin(Math.min(1,Math.abs(u[0]*E[0]+u[1]*E[1])/Math.hypot(...E)))*180/Math.PI;
  // KROK 19: v režimu Expert lze napojit i nad 60° (dráha svírá s hranou aspoň 10°) – rovný segment se zkrátí a zkosí podle hrany
  const edgeMode=ang>60.0001;
  if(edgeMode&&!T.SETTINGS.expert)return {error:__kbLT("Úhel napojení {0}° překračuje povolených 60°.",[fmt(ang,1)])};
  if(edgeMode&&ang>80.0001)return {error:__kbLT("Úhel napojení {0}° je příliš velký – i v režimu Expert nejvýš 80° (dráha musí svírat s hranou základní desky aspoň 10°).",[fmt(ang,1)])};
  const d={};for(const [k,sg] of [['L',1],['R',-1]]){const o=[port.x+sg*v[0]*W/2,port.y+sg*v[1]*W/2],dl=[A[0]-o[0],A[1]-o[1]];d[k]=cross2(dl,E)/det;const t=cross2(dl,u)/det;
    if(!(d[k]>0.1)||t<-1e-4||t>1+1e-4)return {error:__kbL("Hrana základní desky neleží před volným koncem dráhy v celé šířce napojovacího segmentu. Vyberte jinou hranu nebo dráhu natočte.")};}
  // zvolená hrana musí být první hranou desky, na kterou osa dráhy narazí (dráha nesmí přejet přes desku)
  {const ctr=[port.x,port.y];let first=Infinity;for(let i=0;i<4;i++){const P0=c[i],Q=c[(i+1)%4],F=[Q[0]-P0[0],Q[1]-P0[1]],dd=cross2(u,F);if(Math.abs(dd)<1e-9)continue;const w=[P0[0]-ctr[0],P0[1]-ctr[1]],t=cross2(w,F)/dd,sp=cross2(w,u)/dd;if(t>0.1&&sp>=-1e-4&&sp<=1+1e-4)first=Math.min(first,t);}
   if((d.L+d.R)/2>first+0.5)return {error:__kbL("Zvolená hrana není první hranou základní desky ve směru dráhy – dráha by přejela přes základní desku. Vyberte bližší hranu.")};}
  if(edgeMode)return planEdgeCut(port,box,ei,d,ang,pick);
  // KROK 19: když standardní napojení (napojovací segment) nevyjde, v režimu Expert se použije zkrácený a zkosený rovný segment
  const std=(()=>{
  const pieces=[];let sum=0;
  if(port.lock==='U'){const xa=pick('segment_spoj',p=>p.lock==='AA')[0];if(!xa)return {error:__kbL("Volný konec má otvor (U) – chybí spojovací díl XA.")};pieces.push(xa);sum+=xa.length;}
  const rov=pick('segment_rov',p=>p.lock==='UA').sort((a,b)=>b.length-a.length);
  const delta=Math.abs(d.L-d.R)/2,Lc0=(d.L+d.R)/2-sum,MINC=17;
  // zbytek pro napojovací segment r (střední délka): kratší hrana aspoň MINC, delší nejvýš katalogová délka
  const fits=r=>r-delta>=MINC-1e-6&&r+delta<=nap.length+1e-6;
  const who=ronOfSec(sectionOf(port.seg))?__kbL("Rondelu"):__kbL("sestavu");
  if(Lc0-delta<MINC-1e-6)return {error:__kbLT("Hrana základní desky je příliš blízko volného konce – napojovací segment nelze vložit. Posuňte {0} dál od základní desky.",[who])};
  // kombinace standardních rovných segmentů (nejméně dílů, napojovací segment co nejméně zkrácený)
  let best=null;if(!fits(Lc0)){const L=rov.map(p=>p.length);
    const dfs=(i,acc,list)=>{const r=Lc0-acc;if(r-delta<MINC-1e-6||list.length>8)return;
      if(fits(r)){const sc=list.length*1000+(nap.length-delta-r);if(!best||sc<best.sc)best={sc,list:[...list]};}
      for(let k=i;k<L.length;k++){list.push(k);dfs(k,acc+L[k],list);list.pop();}};
    dfs(0,0,[]);}
  if(!fits(Lc0)&&best)for(const k of best.list){pieces.push(rov[k]);sum+=rov[k].length;}
  else if(!fits(Lc0)){
    // EXPERT: standardní rovný segment zkrácený na potřebnou délku (vyznačí se červeně)
    if(!T.SETTINGS.expert||!rov.length)return {error:__kbLT("Připojovací hrana je v nevhodné vzdálenosti. Pro napojení nelze použít kombinaci standardních segmentů. Posuňte {0} blíže k základní desce nebo dál od ní.{1}",[who,rov.length?__kbL(" (V režimu Expert lze použít standardní rovný segment zkrácený na potřebnou délku.)"):''])};
    const MINP=40;let sol=null;
    for(let r=nap.length-delta;r>=MINC+delta-1e-6&&!sol;r-=1){let S=Lc0-r;const list=[];
      for(const p of rov)while(S-p.length>=MINP-1e-6||Math.abs(S-p.length)<0.05){list.push(p);S-=p.length;if(Math.abs(S)<0.05)break;}
      if(Math.abs(S)<0.05){sol={list,x:0};break;}
      const host=[...rov].reverse().find(p=>p.length>=S+1);if(S>=MINP&&host)sol={list,x:S,host};}
    if(!sol)return {error:__kbLT("Připojovací hrana je v nevhodné vzdálenosti – ani se zkráceným segmentem napojení nevychází. Posuňte {0} blíže k základní desce nebo dál od ní.",[who])};
    for(const p of sol.list){pieces.push(p);sum+=p.length;}
    if(sol.x){pieces.push({...sol.host,length:sol.x,cutTo:sol.x});sum+=sol.x;}}
  const cut={l:d.R-sum,r:d.L-sum};
  if(Math.min(cut.l,cut.r)<=1)return {error:__kbLT("Hrana základní desky je příliš blízko volného konce – napojovací segment nelze vložit. Posuňte {0} dál od základní desky.",[who])};
  return {ei,port:{seg:port.seg,port:port.port},box,pieces,nap,cut,ang,Lc:(cut.l+cut.r)/2,Ltot:sum+(cut.l+cut.r)/2};
  })();
  if(std.error){const e2=planEdgeCut(port,box,ei,d,ang,pick);if(!e2.error){if(T.SETTINGS.expert)return e2;
    return {error:__kbL("Dráhu nelze napojit ze standardních dílů I-Track. Přepněte do režimu Expert – napojení se sestaví ze zkráceného a zkoseného rovného segmentu.")};}}
  return std;
}
// KROK 19 (Expert, úhel 60–80°): standardní rovné segmenty k hraně, poslední se zkrátí a zkosí podle hrany základní desky (červeně)
function planEdgeCut(port,box,ei,d,ang,pick){
  const rov=pick('segment_rov',p=>p.lock==='UA').sort((a,b)=>b.length-a.length);
  const who=ronOfSec(sectionOf(port.seg))?__kbL("Rondelu"):__kbL("sestavu");
  if(!rov.length)return {error:__kbL("V databázi chybí rovný segment pro zkrácené napojení.")};
  const delta=Math.abs(d.L-d.R)/2,Lc0=(d.L+d.R)/2,L=rov.map(p=>p.length),MINC=17;
  if(Lc0-delta<=1)return {error:__kbLT("Hrana základní desky je příliš blízko volného konce – zkrácený segment nelze vložit. Posuňte {0} dál od základní desky.",[who])};
  let best=null;
  const consider=(list,acc)=>{const r=Lc0-acc;if(r-delta<=1)return;const host=[...rov].reverse().find(p=>p.length>=r+delta-1e-6);if(!host)return;
    const ok=r-delta>=MINC-1e-6;const sc=(ok?0:100000)+list.length*1000+(host.length-(r+delta));if(!best||sc<best.sc)best={sc,list:[...list],host,r};};
  const dfs=(i,acc,list)=>{if(Lc0-acc-delta<=1||list.length>10)return;consider(list,acc);for(let k=i;k<L.length;k++){list.push(k);dfs(k,acc+L[k],list);list.pop();}};
  dfs(0,0,[]);
  if(!best)return {error:__kbLT("Pod tímto úhlem nelze napojení sestavit – zkosení je delší než nejdelší rovný segment. Natočte {0} kolměji k hraně základní desky.",[who])};
  const pieces=best.list.map(k=>rov[k]),sum=pieces.reduce((a,p)=>a+p.length,0);
  const cut={l:d.R-sum,r:d.L-sum};
  return {ei,port:{seg:port.seg,port:port.port},box,pieces,nap:{...best.host,edgeCut:true},cut,ang,edge:true,Lc:(cut.l+cut.r)/2,Ltot:sum+(cut.l+cut.r)/2};
}
// vloží díly napojení; grade = stoupání vložených dílů ve směru k desce [%] (sklon napojovacího segmentu do 1 %)
function applyConnection(plan,grade){
  let cur=result.conn.free.find(q=>q.seg===plan.port.seg&&q.port===plan.port.port);if(!cur)return null;const made=[];
  for(const p of [...plan.pieces,plan.nap]){const att=attachInfo(p,cur);if(!att)return null;
    const s={id:scene.nextId++,code:p.code,flipped:false,att};if(p===plan.nap)s.board={box:plan.box.id,name:plan.box.name};if(Array.isArray(grade))s.grade=grade[made.length]??0;else if(!made.length)s.grade=grade;if(p===plan.nap)s.cut={...plan.cut};if(p===plan.nap&&plan.edge){const fw=att.my==='s';s.cut={l:fw?plan.cut.r:plan.cut.l,r:fw?plan.cut.l:plan.cut.r,piece:true,edge:true,fwd:fw,ang:Math.round(plan.ang*10)/10};}if(p.cutTo)s.cut={l:p.cutTo,r:p.cutTo,piece:true};
    const src=scene.segs.find(x=>x.id===plan.port.seg);if(src?.posts)s.posts=true;if(src?.glued)s.glued=true;scene.segs.push(s);made.push(s);
    // KROK 13: další volný konec plyne ze zámků dílu – bez přepočtu celé scény po každém dílu
    const lk=T.locks(p),oth=att.my==='s'?'e':'s';cur={seg:s.id,port:oth,lock:lk[oth],scale:p.scale};if(p!==plan.nap&&(!cur.lock||cur.lock==='-'))return null;}
  sel={kind:'seg',id:made[made.length-1].id};refresh();return made;
}
function connectionReport(plan,extra=''){
  const {cut,nap,pieces,box,ang}=plan,short=Math.min(cut.l,cut.r);
  msg(__kbL("Napojení k základní desce"),`<p>${__kbL("Napojeno k základní desce")} ${box.name}${ang>0.05?__kbLT(" pod úhlem {0}°",[fmt(ang,1)]):''}.</p><ul>${pieces.length?`<li>${__kbL("Vložené díly:")} ${pieces.map(p=>p.cutTo?`<b style="color:#c21c1c">${p.code} ${__kbL("zkrácený na")} ${fmt(p.cutTo,1)} mm</b>`:p.code).join(', ')}</li>${pieces.some(p=>p.cutTo)?__kbL("<li>Zkrácený díl (režim Expert) je ve výkresu vyznačen červeně; ve výkazu je celý standardní díl s poznámkou, na kolik ho zkrátit.</li>"):''}`:''}${plan.edge?`<li><b style="color:#c21c1c">${__kbL("Rovný segment")} ${nap.code} ${__kbL("zkrácený a zkosený podle hrany základní desky (režim Expert): hrany")} ${fmt(cut.l,1)} / ${fmt(cut.r,1)} ${__kbL("mm (katalog")} ${fmt(nap.length,0)} mm)</b></li><li>${__kbL("Ve výkazu je celý standardní díl s poznámkou, jak ho zkrátit a zkosit.")}</li>`:`<li>${__kbL("Napojovací segment")} ${nap.code}${__kbL(": hrany")} ${fmt(cut.l,1)} / ${fmt(cut.r,1)} ${__kbL("mm (katalog")} ${fmt(nap.length,0)} mm)${Math.abs(cut.l-cut.r)>0.1?__kbL(" – zkosený"):''}</li>`}${extra}${short<17?`<li class="err">${__kbL("Kratší hrana")} ${fmt(short,1)} ${__kbL("mm je pod výrobním minimem 17 mm.")}</li>`:''}</ul>`);
}
// šikmá část před volným koncem (proti směru od kořene); null, pokud konec není na konci řetězce
// úsek s řetězcem otočeným tak, aby volný konec `port` byl na jeho konci (pořadí řetězce jinak závisí na pořadí stavby)
function orientSec(sec,port){if(!sec)return sec;const ch=sec.chain,last=ch[ch.length-1],first=ch[0];
  if(last&&last.id===port.seg&&(last.entry==='s'?'e':'s')===port.port)return sec;
  if(first&&first.id===port.seg&&first.entry===port.port)return {...sec,chain:[...ch].reverse().map(c=>({...c,entry:c.entry==='s'?'e':'s'}))};
  return sec;}
function runBeforePort(sec,port){
  sec=orientSec(sec,port);const ch=sec.chain,last=ch[ch.length-1];if(!last||last.id!==port.seg||(last.entry==='s'?'e':'s')!==port.port)return null;
  for(let i=ch.length-1;i>=0;i--){const r=slopeRun(sec,ch[i].id);if(r)return r;}return null;
}
// varianta: provede úpravy na kopii scény, napojí a vyhodnotí; scénu vrátí
// provedení varianty: úpravy dráhy, případně nový návrh napojení (změnila se poloha konce), vložení dílů napojení
function execVariant(plan,c){if(c.shim){const b=scene.boxes.find(x=>x.id===c.shim.box);if(b){b.top+=c.shim.t;b.shim={t:c.shim.t,a:c.shim.a,b:c.shim.b};kbShimSet(b.id,b.shim);}}
  if(c.custom){if(c.prep)c.prep();refresh();const made=c.custom();return made?{made,plan}:null;}
  if(c.prep)c.prep();if(!c.noPrepRefresh)refresh();let pl=plan;if(c.replan){pl=c.replan();if(!pl||pl.error)return null;}const made=applyConnection(pl,c.grade??0);return made?{made,plan:pl}:null;}
let inTrial=false;
function trial(plan,box,c){
  const base=new Map(T.kinks(result).map(k=>[k.a+'-'+k.b,k]));
  const snap=JSON.stringify(scene),u=undoStack.length;let out=null;inTrial=true;
  try{const ex=execVariant(plan,c);const made=ex&&ex.made;if(ex)out={plan:ex.plan};
    if(made){const gm=result.pose.get(made[made.length-1].id),bp=[gm.ps,gm.pe].find(q=>q.lock==='-'),zb=gm.part.typ==='segment_naj'?Math.min(gm.zs,gm.ze)-gm.part.height:bp?bp.z:Math.min(gm.zs,gm.ze),sec=sectionOf(made[0].id);
      const ids=new Set(sec?sec.ids:[]),wk0=worstKink(ids),wk=wk0.a!=null?wk0:null,pe=result.posts.find(p=>sec&&p.section===sec.root&&p.error&&p.side<0);
      let cvM=0,ccM=0,cvK=null,ccK=null;for(const k of T.kinks(result)){if(!ids.has(k.a)&&!ids.has(k.b))continue;const b0=base.get(k.a+'-'+k.b);if(b0&&k.hrb<=b0.hrb+0.005&&k.udoli<=b0.udoli+0.005)continue;if(k.hrb>cvM){cvM=k.hrb;cvK=k;}if(k.udoli>ccM){ccM=k.udoli;ccK=k;}}
      out={...out,glued:secGlued(sec),worstKink:wk,cvMax:cvM,ccMax:ccM,cvK,ccK,postMsg:pe?.error,dz:zb-(c.boxTop??box.top),convex:wk0.val,grade:Math.max(0,...[...ids].map(id=>T.maxTrackGrade(result.pose.get(id)))),
        postErr:result.posts.filter(p=>sec&&p.section===sec.root&&p.error&&p.side<0).length,
        exitStart:(result.exitJointIssues||[]).filter(q=>q.start&&sec&&q.section===sec.root).length,boardKink:gm.part.typ==='segment_napoj'?Math.abs(gm.G):0};}}
  finally{scene=JSON.parse(snap);undoStack.length=u;inTrial=false;refresh();}
  return out;
}
// PODLOŽKY pod SA sloupky desky (3 a 5 mm, skladba nejvýš saShimMax): možné tloušťky, nejméně kusů pro každou
function shimCombos(){return [];const sh=T.SETTINGS.saShims,out=[];for(let a=0;a<=6;a++)for(let b=0;b<=4;b++){const t=a*sh[0]+b*sh[1];if(t>0&&t<=T.SETTINGS.saShimMax)out.push({t,a,b});}
  out.sort((p,q)=>p.t-q.t||(p.a+p.b)-(q.a+q.b));return out.filter((c,i)=>out.findIndex(d=>d.t===c.t)===i);}
const shimOf=(box,t)=>{const c=shimCombos().find(x=>x.t===t);return {box:box.id,t,a:c?.a||0,b:c?.b||0};};
const shimTxt=t=>{const c=shimCombos().find(x=>x.t===t),sh=T.SETTINGS.saShims;return c?[c.b?`${c.b}× ${sh[1]} mm`:'',c.a?`${c.a}× ${sh[0]} mm`:''].filter(Boolean).join(' + '):'';};
// deska pod bodem (nejvyšší s horní plochou nejvýš zMax)
const boxBelow=(pt,zMax=Infinity)=>T.boxUnder(scene,[[pt.x,pt.y]],zMax);
// nejhorší zlom (konvexní nebo konkávní) na spojích dílů z množiny ids
function worstKink(ids){let w=null,v=0;for(const k of T.kinks(result)){if(!ids.has(k.a)&&!ids.has(k.b))continue;const m=Math.max(k.hrb,k.udoli);if(!w||m>v){w=k;v=m;}}return w?{...w,val:v,convex:w.hrb>=w.udoli}:{val:0};}
// KONEC KLESAJÍCÍ ČÁSTI u nižší desky: napojovací segment by tvořil konkávní zlom (klesání → rovina desky) nad 1 %;
// dráha se proto zakončí nájezdem, který leží na desce, a klesání šikmé části se dorovná tak, aby nájezd dosedl přesně
function descentInfo(sec,port){const run=sec&&runBeforePort(sec,port);if(!run)return null;if(run[run.length-1].id!==port.seg)return null;
  const re=runEnds(run);if(!(re.z1<re.z0-0.5))return null;return {run,g:(re.z0-re.z1)/re.L*100};}
function descentVariants(plan,port,box,info){
  const SC=scOfSeg(port.seg);const P=data.params[SC],out=[];if(!P)return out;const lim=T.SETTINGS.kinkLimit;
  const tracks=T.trackCount(data.byCode.get(scene.segs.find(x=>x.id===port.seg).code));
  const pick=(typ,pred=()=>true)=>data.parts.filter(p=>p.typ===typ&&p.scale===SC&&T.trackCount(p)===tracks&&p.shape!=='dxf'&&pred(p)); // KROK 42: bez dílů s odbočkou
  const naj=pick('segment_naj')[0];if(!naj){out.push({off:true,name:__kbL("Zakončit nájezdem"),desc:__kbL("v databázi chybí nájezdový segment")});return out;}
  if(plan.ang>0.5){out.push({off:true,name:__kbL("Zakončit nájezdem"),desc:__kbLT("hrana základní desky je k dráze šikmo ({0}°) – nájezd nelze zkosit, natočte dráhu kolmo k hraně",[fmt(plan.ang,1)])});return out;}
  // nájezd se připojí přímo (rovné díly UA zakončení konce nemění); spojovací díl XA se nepoužije
  const lkN=T.locks(naj),endLock=[lkN.s,lkN.e].find(l=>l!=='-');
  if(!T.compatible(endLock,port.lock)){out.push({off:true,name:__kbL("Zakončit nájezdem"),desc:__kbLT("zakončení volného konce ({0}) neodpovídá nájezdu ({1}) – stavte dráhu od druhého konce",[port.lock,endLock])});return out;}
  const dist=plan.Ltot;
  const rov=pick('segment_rov',p=>p.lock==='UA').sort((a,b)=>b.length-a.length);
  // nejvýš 3 rovné díly: šikmá část skončí na hraně desky nebo kousek za ní, nájezd pak leží celý na desce
  const u=[Math.cos(port.out*Math.PI/180),Math.sin(port.out*Math.PI/180)],inBox=d=>{const x=port.x+u[0]*d,y=port.y+u[1]*d;return x>=box.x-0.5&&x<=box.x+box.w+0.5&&y>=box.y-0.5&&y<=box.y+box.d+0.5;};
  const combos=[];const rec=(arr,sum,i0)=>{const S=sum;if(S>=dist-0.5&&S<=dist+250&&!combos.some(c=>Math.abs(c.S-S)<0.5))combos.push({arr:[...arr],S});if(arr.length>=3)return;for(let i=i0;i<rov.length;i++){arr.push(rov[i]);rec(arr,sum+rov[i].length,i);arr.pop();}};
  rec([],0,0);combos.sort((a,b)=>a.S-b.S||a.arr.length-b.arr.length);
  const good=combos.filter(c=>inBox(c.S+naj.length-1)).slice(0,2);
  if(!good.length){out.push({off:true,name:__kbL("Zakončit nájezdem"),desc:__kbLT("nájezd ({0} cm) by se za koncem dráhy nevešel celý na základní desku {1}",[fmt(naj.length/10,1),box.name])});return out;}
  const order=[];good.forEach(cb=>order.push([cb,0]));shimCombos().forEach(c=>order.push([good[0],c.t]));
  order.forEach(([cb,t])=>{
    const codes=cb.arr.map(p=>p.code);
    out.push({best:true,btn:__kbLT("Nájezd{0}{1}",[cb.arr.length?' + '+cb.arr.map(p=>p.code).join('+'):'',t?__kbLT(", podložka {0} mm",[t]):'']),
      name:__kbLT("Zakončit nájezdem {0} na základní desce {1}{2}{3}",[naj.code,box.name,cb.arr.length?__kbLT(", před něj vložit {0} (šikmá část skončí {1} cm za hranou základní desky)",[cb.arr.map(p=>p.code).join(', '),fmt((cb.S-dist)/10,1)]):'',t?__kbLT(", podložit základní desku o {0} mm ({1} pod každý SA sloupek)",[t,shimTxt(t)]):'']),
      desc:__kbLT("klesání šikmé části (nyní {0} %) se dorovná tak, aby nájezd ležel na základní desce",[fmt(info.g,2)]),
      boxTop:box.top+t,shim:t?shimOf(box,t):null,shimAlt:!!t,
      custom:()=>{let cur=result.conn.free.find(q=>q.seg===plan.port.seg&&q.port===plan.port.port);if(!cur)return null;const made=[];const topId=sectionOf(port.seg).root,zTop0=result.pose.get(topId).zs;const src=scene.segs.find(x=>x.id===plan.port.seg);
        for(const p of [...cb.arr,naj]){const att=attachInfo(p,cur);if(!att)return null;const ns={id:scene.nextId++,code:p.code,flipped:false,att};if(src?.posts)ns.posts=true;if(src?.glued)ns.glued=true;scene.segs.push(ns);made.push(ns);refresh();
          cur=result.conn.free.find(q=>q.seg===ns.id&&q.lock!=='-');if(!cur&&p!==naj)return null;}
        // nájezd se stane pevným bodem (přeorientování při refresh): položí se na desku a stoupání se dorovná tak,
        // aby horní část dráhy zůstala ve své výšce (výjezd nahoře se naklání podle stoupání, proto několik kroků)
        const nj=scene.segs.find(x=>x.id===made[made.length-1].id);if(nj.att){refresh();}
        const rootNow=rootOf(nj.id);if(rootNow.id!==nj.id)return null;rootNow.z=box.top+t;refresh();
        let sign=1;for(let it=0;it<14;it++){const cur=result.pose.get(topId);if(!cur)return null;const diff=zTop0-cur.zs;if(Math.abs(diff)<0.05)break;
          const sn=JSON.stringify(scene.segs);const sec2=sectionOf(port.seg),run2=sec2&&slopeRun(sec2,port.seg);if(!run2)return null;shiftRun(run2,sign*diff);refresh();
          if(it===0&&Math.abs(zTop0-result.pose.get(topId).zs)>Math.abs(diff)){scene.segs=JSON.parse(sn);refresh();sign=-sign;const r3=slopeRun(sectionOf(port.seg),port.seg);shiftRun(r3,sign*diff);refresh();}}
        sel={kind:'seg',id:made[made.length-1].id};return made;},
      report:()=>`<li>${__kbL("Dráha zakončena nájezdem")} ${naj.code} ${__kbL("na základní desce")} ${box.name}${codes.length?__kbLT(", vloženo: {0}",[codes.join(', ')]):''}.</li>${t?`<li>${__kbL("Základní deska")} ${box.name} ${__kbL("podložena o")} ${t} mm (${shimTxt(t)} ${__kbL("pod každý SA sloupek).")}</li>`:''}`});
    });
  return out;
}
// konec šikmé části u desky – A: konec řetězce (pevný bod je výš na dráze), B: volný konec kořene (pevný bod je přímo tento díl)
function bottomInfo(sec,port){const d=sec&&sec.root!==port.seg&&descentInfo(sec,port);if(d)return {...d,topo:'A',out:[...d.run].reverse()};
  if(!sec||sec.root!==port.seg)return null;const ch=sec.chain;const atStart=ch[0].id===port.seg&&ch[0].entry===port.port,atEnd=ch[ch.length-1].id===port.seg&&(ch[ch.length-1].entry==='s'?'e':'s')===port.port;
  if(!atStart&&!atEnd)return null;let run=slopeRun(sec,port.seg);if(!run)return null;if(atEnd)run=[...run].reverse();if(run[0].id!==port.seg)return null;
  const zP=port.z,last=run[run.length-1].gm,zF=atStart?(run[run.length-1].entry==='s'?last.ze:last.zs):(run[run.length-1].entry==='s'?last.zs:last.ze);
  if(!(zF>zP+0.5))return null;if(sec.ids.some(id=>['segment_naj','segment_napoj'].includes(result.pose.get(id)?.part.typ)))return null;
  const L=run.reduce((a,c)=>a+c.gm.g.L,0);return {topo:'B',run,out:run,g:(zF-zP)/L*100};}
// PŘÍMÉ NAPOJENÍ STOUPÁNÍ napojovacím segmentem (bez nájezdu): sklon u hrany desky nejvýš jako nájezd, dál náběh po 1 %
function directVariants(plan,port,box,info){
  const SC=scOfSeg(port.seg);const P=data.params[SC],out=[];if(!P)return out;const lim=T.SETTINGS.kinkLimit,nj=P.najGrade,T0=info.g;
  const shims=shimCombos().map(c=>c.t);
  const nP=plan.pieces.length+1,ks=[1,2,3,4].filter(k=>T0-k>-lim);
  if(!ks.length)return out;
  const order=[];ks.forEach(k=>order.push([k,0]));ks.forEach(k=>shims.forEach(t=>order.push([k,t])));
  for(const [k,t] of order){
    const steps=k===1?__kbL("jedním krokem"):__kbLT("v {0} krocích",[k]);
    out.push({best:true,direct:true,shimAlt:!!t,boxTop:box.top+t,shim:t?shimOf(box,t):null,
      btn:__kbLT("Přímo, náběh {0}{1}",[k,t?__kbLT(", podložka {0} mm",[t]):'']),
      name:__kbLT("Napojit stoupání přímo napojovacím segmentem, náběh {0} po {1} %{2}",[steps,fmt(lim,1),t?__kbLT(", podložit základní desku o {0} mm ({1} pod každý SA sloupek)",[t,shimTxt(t)]):'']),
      desc:__kbLT("u hrany základní desky sklon asi {0} % (nájezd {1} %), pak stoupání roste po {2} % až na stoupání šikmé části",[fmt(Math.max(0,T0-k),2),fmt(nj,2),fmt(lim,1)]),
      custom:()=>{const made=applyConnection(plan,Array(nP).fill(0));if(!made)return null;const madeIds=new Set(made.map(m=>m.id));
        const outIds=info.out.map(c=>c.id),dirSign=Object.fromEntries(outIds.map(id=>[id,Math.sign(result.pose.get(id).T)||1]));let Tm=T0;
        for(let it=0;it<12;it++){
          // náběh od desky: díl u desky Tm−k, každý další o 1 % víc, až do stoupání šikmé části Tm
          const seq=[...made].reverse().concat(outIds.map(id=>scene.segs.find(x=>x.id===id)));let nRamp=0,i=0;
          for(const x of seq){const mag=Math.max(0,Math.min(Tm,Tm-k*lim+i*lim));x.grade=madeIds.has(x.id)?-mag:dirSign[x.id]*mag;
            if(!madeIds.has(x.id)){nRamp++;if(mag>=Tm)break;}i++;}
          refresh();
          const ng=result.pose.get(made[made.length-1].id),bp=[ng.ps,ng.pe].find(q=>q.lock==='-');if(!bp)return null;const diff=bp.z-(box.top+t);
          if(Math.abs(diff)<0.05)break;
          if(info.topo==='B'){const r=scene.segs.find(x=>x.id===port.seg);r.z-=diff;refresh();continue;}
          // A: dorovnat stoupáním dílů za náběhem (dál od desky)
          const sec2=sectionOf(port.seg),farIds=new Set(outIds.slice(nRamp-1));const r2=sec2&&slopeRun(sec2,outIds[outIds.length-1]);if(!r2)return null;
          const far=r2.filter(c=>farIds.has(c.id));if(!far.length)return null;shiftRun(far,-diff);refresh();
          Tm=Math.abs(result.pose.get(outIds[outIds.length-1]).T);}
        sel={kind:'seg',id:made[made.length-1].id};return made;},
      report:()=>{const ng=result.pose.get(scene.segs.find(x=>x.code===plan.nap.code&&x.cut)?.id);const gk=ng?Math.abs(ng.G):0;
        return `<li>${__kbL("Stoupání napojeno přímo k základní desce")} ${box.name} ${__kbL("napojovacím segmentem")} ${plan.nap.code}${plan.pieces.length?__kbLT(" (vloženo: {0})",[plan.pieces.map(p=>p.code).join(', ')]):''}.</li><li>${__kbL("Zlom u hrany základní desky")} ${fmt(gk,2)} ${__kbL("% – nejvýš jako u nájezdu (")}${fmt(nj,2)} ${__kbL("%); další zlomy do")} ${fmt(lim,1)} %.</li>${t?`<li>${__kbL("Základní deska")} ${box.name} ${__kbL("podložena o")} ${t} mm (${shimTxt(t)} ${__kbL("pod každý SA sloupek).")}</li>`:''}`;}});}
  return out;
}
const RANK_TXT_KEEP=0;const RANK_TXT={1:__kbLZ("Jen napojovací segment"),2:__kbLZ("Napojovací segment + náklon výjezdu"),3:__kbLZ("Napojovací segment + další díl"),4:__kbLZ("Napojovací segment + další díl + náklon výjezdu"),5:__kbLZ("Změna stoupání (případně s náklonem výjezdu)"),6:__kbLZ("Podložení základní desky")};
/* ---------- KROK 13: VÝŠKOVÝ PROFIL NAPOJENÍ – přímý výpočet ----------
   Půdorys: rovné katalogové díly + zkrácený napojovací segment (jako planConnection, víc skladeb délek).
   Výšky: sklony g1..gn vložených dílů (a existujících rovných dílů za výjezdem), sklon napojovacího segmentu (do kinkLimit),
   náklon výjezdu vt. Podmínky: konec přesně na horní ploše desky; konvexní zlom (sklon klesá ve směru k desce) do kinkLimit,
   konkávní (sklon roste) do kinkLimitConcave; deska je vodorovná (0 %). Výška sloupků se neřeší – v režimu Expert ji
   dorovnají podložky 1 mm; vybrané varianty se ověří plným výpočtem sloupků (trial). */
function profileVariants(plan,port,box,sec,isRon){
  const out=[];if(!sec||!result||!plan||plan.error)return out;const SC=scOfSeg(port.seg),P=data.params[SC];if(!P)return out;
  const S=T.SETTINGS,cv=S.kinkLimit,cc=S.kinkLimitConcave??cv,napMax=S.kinkLimit,mx=S.maxGrade,EPS=1e-7;
  const ch=sec.chain;let i=ch.length-1;if(!ch.length||ch[i].id!==port.seg)return out;
  const slopeOut=(c,g)=>c.entry==='s'?(g.gE??g.G??0):-(g.gS??g.G??0);
  // existující rovné díly za výjezdem (smí měnit sklon), pak výjezd (smí se naklonit)
  const ex=[];let j=i;while(j>=0){const c=ch[j],g=result.pose.get(c.id),x=segById(c.id);if(!g||c.entry!=='s'||g.part.typ!=='segment_rov'||!x||x.ron||x.link||x.cut||x.board)break;ex.unshift({id:c.id,L:g.g.L});j--;}
  const pc0=ch[j],pg=pc0&&result.pose.get(pc0.id);let exit=null,T0=null,z0,s0fix=null;
  if(pg&&pg.part.typ==='segment_vyj'&&pc0.entry==='s'){exit={id:pc0.id,L:pg.g.L,zs:pg.zs,kit:!!segById(pc0.id)?.ron};const qc=ch[j-1],qg=qc&&result.pose.get(qc.id);T0=qg?slopeOut(qc,qg):pg.gS;}
  else{ex.length=0;const g=result.pose.get(port.seg);s0fix=slopeOut(ch[i],g);z0=port.z;}
  const tracks=T.trackCount(data.byCode.get(segById(port.seg).code));
  const W0=data.byCode.get(segById(port.seg).code)?.width;
  const rov=data.parts.filter(p=>p.typ==='segment_rov'&&p.scale===SC&&T.trackCount(p)===tracks&&p.lock==='UA'&&p.shape!=='dxf'&&(!W0||Math.abs(p.width-W0)<1));
  const lens=[...new Map(rov.map(p=>[p.length,p])).values()].sort((a,b)=>b.length-a.length);
  // skladby půdorysu: XA zůstává první, pak 0–5 rovných dílů, zbytek napojovací segment (17 mm … katalogová délka)
  const xa=plan.pieces.filter(q=>q.typ==='segment_spoj'),sum0=xa.reduce((a,q)=>a+q.length,0),planSum=plan.pieces.reduce((a,q)=>a+q.length,0);
  const dR=plan.cut.l+planSum,dL=plan.cut.r+planSum,MINC=17,layouts=[];
  const dfs=(k,acc,list)=>{const rl=dR-sum0-acc,rr=dL-sum0-acc;if(Math.min(rl,rr)<MINC-1e-6)return;
    if(Math.max(rl,rr)<=plan.nap.length+1e-6)layouts.push({pieces:[...xa,...list.map(q=>q)],cut:{l:rl,r:rr},Lc:(rl+rr)/2});
    if(list.length>=5||layouts.length>400)return;for(let q=k;q<lens.length;q++){list.push(lens[q]);dfs(q,acc+lens[q].length,list);list.pop();}};
  dfs(0,0,[]);if(!layouts.length)return out;
  const kinkOk=(a,b,kv,kc)=>{const d=b-a;return d<=kc+1e-6&&-d<=kv+1e-6;};
  const check=(s0,xs,kv,kc)=>{let a=s0;for(let q=0;q<xs.length;q++){const b=xs[q];if(Math.abs(b)>mx+1e-6||!kinkOk(a,b,kv,kc))return false;a=b;}
    return Math.abs(xs[xs.length-1])<=napMax+1e-6&&kinkOk(a,0,kv,kc);};
  const env=(Ls,s0,kv,kc)=>{const m=Ls.length,eu=Math.min(napMax,kv),el=-Math.min(napMax,kc),up=[],lo=[];
    for(let q=0;q<m;q++){let u=Math.min(s0+(q+1)*kc,eu+(m-1-q)*kv,mx),l=Math.max(s0-(q+1)*kv,el-(m-1-q)*kc,-mx);if(q===m-1){u=Math.min(u,napMax);l=Math.max(l,-napMax);}up.push(u);lo.push(l);}
    return {up,lo};};
  const rise=(Ls,xs)=>Ls.reduce((a,L,q)=>a+L*xs[q]/100,0);
  // nejmenší zlom k, při kterém lze převýšení R rozdělit: obálky max/min profilu, mezi nimi lineární interpolace
  const solve=(Ls,s0,R)=>{const tryK=k=>{const kv=Math.min(cv,k),kc=Math.min(cc,k),{up,lo}=env(Ls,s0,kv,kc);if(!check(s0,up,kv,kc)||!check(s0,lo,kv,kc))return null;
      const ru=rise(Ls,up),rl=rise(Ls,lo);if(R>ru+1e-6||R<rl-1e-6)return null;const t=ru-rl>1e-9?(R-rl)/(ru-rl):0;const xs=up.map((u,q)=>lo[q]+t*(u-lo[q]));return check(s0,xs,kv,kc)?xs:null;};
    const kMax=Math.max(cv,cc);if(!tryK(kMax))return null;let a=0,b=kMax;for(let it=0;it<28;it++){const m=(a+b)/2;if(tryK(m))b=m;else a=m;}
    const xs=tryK(b);if(!xs)return null;let k=0,kv=0,kc=0,prev=s0;for(const x of [...xs,0]){const d=x-prev;if(d>0)kc=Math.max(kc,d);else kv=Math.max(kv,-d);prev=x;}k=Math.max(kv,kc);return {xs,k,kv,kc};};
  // náklon výjezdu: zlom na začátku výjezdu do limitů; u Rondely přednostně beze změny (sloupky z balení)
  const vts=[];if(exit){const lo=T0-cv-P.exitS,hi=Math.min(T0+cc-P.exitS,mx-P.exitS);vts.push(0);for(let v=0.05;v<=Math.max(Math.abs(lo),Math.abs(hi))+1e-9;v+=0.05){if(v<=hi+1e-9)vts.push(+v.toFixed(2));if(-v>=lo-1e-9)vts.push(-(+v.toFixed(2)));}}
  else vts.push(null);
  const sols=[];
  for(const lay of layouts){const Lnew=[...lay.pieces.map(q=>q.length),lay.Lc],Ls=[...ex.map(e=>e.L),...Lnew];let best=null;
    for(const vt of vts){let s0,zs;if(exit){s0=P.exitE+vt;zs=exit.zs+P.h2+exit.L*vt/100;}else{s0=s0fix;zs=z0;}
      const r=solve(Ls,s0,box.top-zs);if(!r)continue;
      const cost=(lay.pieces.length-xa.length)*1+r.k*1.5+(vt?Math.abs(vt)*(exit?.kit?4:1)+0.3:0);
      if(!best||cost<best.cost)best={lay,vt,r,cost,Ls};
      if(vt===0&&r.k<=Math.min(cv,cc)*0.9)break;}
    if(best)sols.push(best);}
  sols.sort((a,b)=>a.cost-b.cost);
  if(!sols.length)out.push({off:true,rank:4.5,name:__kbL("Výpočet výškového profilu"),desc:__kbLT("převýšení {0} mm nelze na délce napojení rozdělit do vložených rovných dílů (nejvýš 5) se zlomy v limitech (konvexní {1} %, konkávní {2} %) a sklonem napojovacího segmentu do {3} %",[fmt(Math.abs(box.top-(exit?exit.zs+P.h2:z0)),1),fmt(cv,1),fmt(cc,1),fmt(napMax,1)])});
  const seen=new Set();
  for(const sl of sols){const key=sl.lay.pieces.map(q=>q.code).join('+');if(seen.has(key))continue;seen.add(key);if(out.length>=4)break;
    const nEx=ex.length,xs=sl.r.xs.map(v=>Math.round(v*1000)/1000),gEx=xs.slice(0,nEx),gNew=xs.slice(nEx),newPl={...plan,pieces:sl.lay.pieces,cut:sl.lay.cut,Lc:sl.lay.Lc,Ltot:sl.lay.pieces.reduce((a,q)=>a+q.length,0)+sl.lay.Lc};
    const nm=sl.lay.pieces.filter(q=>q.typ!=='segment_spoj').map(q=>q.code),vt=sl.vt;
    const prof=[...gEx.map(v=>pc(v)),...gNew.slice(0,-1).map(v=>pc(v))].join(' / ');
    out.push({rank:4.5,profile:true,best:true,rkTxt:__kbL("Výpočet výškového profilu"),
      btn:(nm.length?nm.join(' + '):__kbL("Jen napojovací"))+(vt?` · ${__kbL("výjezd")} ${vt>0?'↑':'↓'}${pc(vt)} %`:''),
      name:__kbLT("Profil napojení: {0}{1}sklony {2} %, napojovací segment {3} %{4}",[nm.length?__kbLT("vložit {0}, ",[nm.join(' + ')]):'',nEx?__kbLT("změnit sklon {0} {1}, ",[nEx,nEx===1?__kbL("existujícího dílu"):__kbL("existujících dílů")]):'',prof||'–',pc(gNew[gNew.length-1]),
        exit?(vt?__kbLT(", výjezd {0} o {1} % (stoupání {2} → {3} %)",[vt>0?__kbL("zvednout"):__kbL("sklopit"),pc(Math.abs(vt)),pc(P.exitS+vt),pc(P.exitE+vt)]):__kbL(", výjezd beze změny")):'']),
      desc:__kbLT("zlomy: konvexní nejvýš {0} % (limit {1} %), konkávní nejvýš {2} % (limit {3} %)",[fmt(sl.r.kv,2),fmt(cv,1),fmt(sl.r.kc,2),fmt(cc,1)])+(S.expert?__kbL("; výšku sloupků dorovnají podložky 1 mm"):__kbL("; sloupky musí vyjít na hladiny (podložky jen v režimu Expert)")),
      prep:()=>{if(exit){const x=segById(exit.id);if(x){delete x.vs;delete x.ve;x.vt=+(+vt).toFixed(3);}}ex.forEach((e,q)=>{const x=segById(e.id);if(x)x.grade=gEx[q];});},
      replan:()=>newPl,grade:gNew,noPrepRefresh:true});}
  return out;}
function heightMismatch(plan,port,box,dz,onCancel){
  const SC=scOfSeg(port.seg);const P=data.params[SC],higher=dz>0,sec=orientSec(sectionOf(port.seg),port),lim=T.SETTINGS.kinkLimit;
  const segOf=id=>scene.segs.find(x=>x.id===id);const cands=[];
  // hotová Rondela: výjezd se smí jen naklonit (u spoje za ním pak sloupky jako u slepeného spoje)
  const isRon=!!ronOfSec(sectionOf(port.seg));
  const desc=bottomInfo(sec,port),descOnly=desc&&desc.g>2*lim+1e-6;
  if(desc){if(desc.topo==='A')cands.push(...descentVariants(plan,port,box,desc));cands.push(...directVariants(plan,port,box,desc));}
  // 1) sklon vložených dílů / napojovacího segmentu do 1 %
  const gTilt=-dz/plan.Ltot*100;
  if(Math.abs(gTilt)<=lim+1e-9)cands.push({rank:plan.pieces.length?3:1,btn:__kbL("Sklon napojovacího"),name:__kbLT("Sklon napojovacího segmentu {0} %",[fmt(Math.abs(gTilt),2)])+(plan.pieces.length?__kbL(" (včetně vložených dílů)"):''),desc:__kbLT("{0} k základní desce na délce {1} mm",[higher?__kbL("klesá"):__kbL("stoupá"),fmt(plan.Ltot,0)]),grade:gTilt});
  else cands.push({name:__kbL("Sklon napojovacího segmentu"),desc:__kbLT("nestačí: na délce {0} mm by byl potřeba sklon {1} % (max {2} %)",[fmt(plan.Ltot,0),fmt(Math.abs(gTilt),2),fmt(lim,1)]),off:true});
  // 2) a 3) změna stoupání šikmé části před napojením
  const run=sec&&runBeforePort(sec,port);
  // (změna stoupání celé šikmé části / posledních n dílů: viz PŘEPOČET STOUPÁNÍ níže – iterativně i s náklonem výjezdu)
  // KOMBINACE (preferovaná u šikmé části zakončené výjezdem): začátek výjezdu na hladině, zbytek vyrovná sklon napojení do 1 %
  if(run){const ch=sec.chain,iE=ch.findIndex(c=>c.id===run[run.length-1].id),iP=ch.findIndex(c=>c.id===port.seg);
    const vyjBetween=ch.slice(iE+1,iP+1).some(c=>result.pose.get(c.id)?.part.typ==='segment_vyj');
    if(vyjBetween&&P){const {z1:zEnd}=runEnds(run),lc=run[run.length-1],pt=lc.entry==='s'?lc.gm.pe:lc.gm.ps;
      const bx=boxBelow(pt,zEnd);
      if(bx){const m0=Math.round((zEnd-bx.top-P.h1)/P.step);const combos=[];
        for(const m of [m0-1,m0,m0+1]){if(m<0)continue;const dzRun=bx.top+P.h1+m*P.step-zEnd,r=port.z+dzRun-box.top,g=Math.abs(r)<=1?0:-r/plan.Ltot*100;
          combos.push({m,dzRun,r,g});}
        combos.sort((a,b)=>Math.abs(a.r)-Math.abs(b.r));
        const arr=[];for(const k of combos){if(Math.abs(k.g)>lim+1e-9){arr.push({off:true,name:__kbLT("Začátek výjezdu na hladině {0}",[k.m]),desc:__kbLT("zbývá {0} mm, na délce napojení {1} mm by byl potřeba sklon {2} % (max {3} %)",[fmt(Math.abs(k.r),1),fmt(plan.Ltot,0),fmt(Math.abs(k.g),2),fmt(lim,1)])});continue;}
          arr.push({rank:5,best:true,btn:__kbLT("Výjezd na hladině {0}",[k.m]),name:__kbLT("Začátek výjezdu na hladině {0} + {1}",[k.m,k.g?__kbLT("sklon napojení {0} %",[fmt(Math.abs(k.g),2)]):__kbL("napojení bez sklonu")]),
            desc:__kbLT("stoupání šikmé části {0} o {1} %, zbylý rozdíl {2} mm vyrovná napojení",[k.dzRun>=0?__kbL("vyšší"):__kbL("nižší"),pc(k.dzRun/runEnds(run).L*100,3),fmt(Math.abs(k.r),1)]),prep:()=>shiftRun(run,k.dzRun),grade:k.g});}
        cands.unshift(...arr.filter(x=>!x.off),...arr.filter(x=>x.off));}}}
  // NAKLONĚNÍ VÝJEZDU: výjezd je pevný díl (stálé zakřivení), lze ho jen naklonit – stoupání na začátku i na konci se změní o stejnou hodnotu
  // a s ním převýšení výjezdu. Zlom na začátku i na konci výjezdu musí zůstat do 1 % (konvexní i konkávní).
  // Kombinuje se se začátkem výjezdu na hladině, se sklonem napojení (celého nebo jen posledních dílů u desky) a s podložením desky.
  const tiltSearch=(boxTop,label,short)=>{const res=[],offs=[];
    if(!(run&&P))return {res,offs};const ch=sec.chain,lastRun=run[run.length-1],iE=ch.findIndex(c=>c.id===lastRun.id),nextC=ch[iE+1],vg=nextC&&result.pose.get(nextC.id);
    const iP=ch.findIndex(c=>c.id===port.seg);
    if(!(vg&&vg.part.typ==='segment_vyj'&&vg.fwd&&vg.ze>vg.zs&&iP>iE))return {res,offs};
    const L=vg.g.L,re=runEnds(run),T0=result.pose.get(lastRun.id).T,mx=T.SETTINGS.maxGrade,tol=T.SETTINGS.heightTolerance-0.05;
    const zEnd=re.z1,pt=lastRun.entry==='s'?lastRun.gm.pe:lastRun.gm.ps;
    const bx=boxBelow(pt,zEnd);
    if(!bx)return {res,offs};
    const opts=[];const m0=Math.round((zEnd-bx.top-P.h1)/P.step);for(let m=m0-2;m<=m0+2;m++)if(m>=0)opts.push({m,dzRun:bx.top+P.h1+m*P.step-zEnd});
    const glued=secGlued(sec)||isRon,max=result.max||0;
    if(glued&&!opts.some(o=>Math.abs(o.dzRun)<0.05))opts.unshift({m:null,dzRun:0});
    const onLv=z=>{const o=((z-bx.top-P.h1)%P.step+P.step)%P.step;return o<=tol||o>=P.step-tol;};
    const lens=[...plan.pieces.map(q=>q.length),plan.Lc],nP=lens.length,zAfter=port.z-(vg.ze-vg.zs); // zAfter = začátek výjezdu nyní
    for(const o of opts){const Tn=T0+o.dzRun/re.L*100,zs=zEnd+o.dzRun;const ok=[];let anyH=false;
      for(let kT=nP;kT>=1;kT--){const tail=lens.slice(nP-kT).reduce((a,b)=>a+b,0),gArr=g=>kT===nP?g:lens.map((_,i)=>i>=nP-kT?g:0);
        for(let gi=-Math.round(lim*100);gi<=Math.round(lim*100);gi+=5){const g=gi/100;if(kT<nP&&g===0)continue;
          const rise=boxTop-tail*g/100-zs,vt=100*(rise-P.h2)/L,sS=P.exitS+vt,eE=P.exitE+vt,gF=kT===nP?g:0;
          if(Math.abs(sS-Tn)>lim+1e-6||sS>mx+1e-6||Math.abs(eE-gF)>lim+1e-6)continue;anyH=true;
          const zAtX=x=>boxTop-g*Math.min(x,tail)/100,topOk=onLv(zAtX(plan.Ltot));
          if(!glued&&(o.m==null||!topOk))continue;if(kT<nP&&!topOk)continue;
          // podepření od hrany desky (x = 0) k výjezdu: místa na hladině na napojení, konec výjezdu, hladiny uvnitř výjezdu
          const pts=[],x0=(P.patka_tecna||0)/2+5,lvOf=z=>Math.floor((z-bx.top-P.h1)/P.step+1e-9);
          // na nakloněném úseku jen průsečíky s hladinou, na vodorovném úseku kdekoli, pokud leží na hladině
          if(g!==0)for(let x=x0;x<Math.min(tail,plan.Ltot);x+=1)if(lvOf(zAtX(x))!==lvOf(zAtX(x+1)))pts.push({x:x+0.5});
          if(onLv(zAtX(tail)))for(let x=Math.max(x0,tail);x<=plan.Ltot-1;x+=5)pts.push({x});
          if(topOk)pts.push({x:plan.Ltot,exit:true});
          {const sg=sS/100,e=eE/100;for(let u=10;u<=L-10;u+=2){const f=uu=>{const t=uu/L;return zs+L*(sg*t-(sg-e)*t*t/2);};
            if(Math.floor((f(u)-bx.top-P.h1)/P.step)!==Math.floor((f(u+2)-bx.top-P.h1)/P.step))pts.push({x:plan.Ltot+L-u,exit:true});}}
          pts.sort((a,b)=>a.x-b.x);let cur=0,reached=false;
          while(true){const nx=pts.filter(q=>q.x>cur+1e-6&&q.x<=cur+max-5);if(!nx.length)break;const f=nx[nx.length-1];cur=f.x;if(f.exit){reached=true;break;}}
          if(!reached)continue;
          ok.push({g,vt,sS,eE,rise,kT,tail,topOk,grade:gArr(g),cost:Math.abs(g)+(topOk?0:0.2)+(kT<nP?0.1:0)+Math.abs(vt)*0.05});}}
      ok.sort((a,b)=>a.cost-b.cost);ok.slice(0,2).forEach(k=>res.push({o,k}));
      if(!ok.length)offs.push({o,anyH});}
    const v=res.map(({o,k})=>({rank:o.dzRun?5:(plan.pieces.length?4:2),best:true,
      btn:__kbLT("{0}výjezd {1} {2} %{3}{4}",[short?short+' + ':'',k.vt>=0?'↑':'↓',pc(k.vt),o.m!=null?` (hl. ${o.m})`:'',k.g?__kbLT(", sklon {0} %",[fmt(Math.abs(k.g),2)]):'']),
      name:__kbLT("{0}{1} výjezd o {2} % (stoupání {3} → {4} %{5}){6}{7}",[label?label+', ':'',k.vt>=0?__kbL("zvednout"):__kbL("sklopit"),pc(k.vt),pc(k.sS),pc(k.eE),k.eE<-0.005?__kbL(" klesání"):'',o.m!=null?__kbLT(", začátek výjezdu na hladině {0}",[o.m]):'',k.g?__kbLT(", sklon {0} {1} % ({2} k základní desce)",[k.kT<nP?__kbLT("{0} napojení ({1} mm)",[k.kT===1?__kbL("posledního dílu"):__kbLT("posledních {0} dílů",[k.kT]),fmt(k.tail,0)]):__kbL("napojení"),fmt(Math.abs(k.g),2),k.g>0?__kbL("stoupá"):__kbL("klesá")]):__kbL(", napojení vodorovně")]),
      desc:__kbLT("převýšení výjezdu {0} mm",[fmt(k.rise,2)])+(isRon&&!k.topOk&&!secGlued(sec)?__kbL(", spoj za výjezdem se slepí (sloupky výjezdu stojí na hladinách)"):'')+(o.dzRun?__kbLT(", stoupání šikmé části {0} o {1} %",[o.dzRun>=0?__kbL("vyšší"):__kbL("nižší"),pc(o.dzRun/re.L*100,3)]):''),
      prep:()=>{if(o.dzRun)shiftRun(run,o.dzRun);const x=segOf(vg.s.id);delete x.vs;delete x.ve;x.vt=+k.vt.toFixed(3);
        if(isRon&&!k.topOk&&!secGlued(sec))for(const id of sectionOf(vg.s.id)?.ids||[]){const q=segOf(id);if(q)q.glued=true;}},grade:k.grade}));
    return {res:v,offs};};
  {const {res,offs}=tiltSearch(box.top,'');cands.unshift(...res);
    if(!res.length&&offs.length)cands.push({off:true,name:__kbL("Naklonění výjezdu"),desc:offs.some(q=>q.anyH)?__kbLT("výšku by šlo vyrovnat, ale u základní desky by v dosahu {0} cm nebylo místo, kde dráha leží přesně na hladině typového sloupku (pod typové sloupky se nic nepodkládá)",[fmt((result.max||0)/10,1)]):__kbLT("ani naklonění výjezdu se zlomy do {0} % a sklonem napojení do {1} % rozdíl nevyrovná",[fmt(lim,1),fmt(lim,1)])});}
  // PODLOŽENÍ DESKY: podložky 3 / 5 mm pod SA sloupky desky – deska se zvedne; dráha se dorovná nakloněním výjezdu a sklonem napojení
  const shimVariants=[];
  {const combos=shimCombos();let n=0;
    for(const c of combos){if(n>=2)break;const nt=box.top+c.t;
      const simple=-(port.z-nt)/plan.Ltot*100;   // jen sklon napojení
      const list=[];if(Math.abs(port.z-nt)<=1)list.push({grade:0,txt:__kbL("napojení vodorovně")});else if(Math.abs(simple)<=lim+1e-9)list.push({grade:simple,txt:__kbLT("sklon napojení {0} % ({1} k základní desce)",[fmt(Math.abs(simple),2),simple>0?__kbL("stoupá"):__kbL("klesá")])});
      const lab=__kbLT("Podložit základní desku {0} o {1} mm ({2} pod každý SA sloupek)",[box.name,c.t,shimTxt(c.t)]);
      const mk=x=>({...x,rank:6,boxTop:nt,shim:shimOf(box,c.t)});
      const vs=list.map(l=>mk({best:true,btn:__kbLT("Podložka {0} mm",[c.t]),name:`${lab}, ${l.txt}`,desc:__kbL("dráha beze změny"),grade:l.grade}));
      const tv=tiltSearch(nt,lab,__kbLT("Podložka {0} mm",[c.t])).res.map(mk);
      // jen sklon napojení vyhoví bez dalších úprav jen tehdy, když dráha zůstane na hladinách – jinak přednost náklonu výjezdu
      const pick=(Math.abs(port.z-nt)<=1?vs:[]).concat(tv,vs)[0];
      if(pick&&(tv.length||Math.abs(port.z-nt)<=1)){shimVariants.push(pick);n++;}}}
  // VLOŽENÍ STANDARDNÍHO DÍLU mezi šikmou část a výjezd: výjezd se posune blíž k desce (kratší napojení),
  // stoupání šikmé části se pak dorovná tak, aby konec dráhy přesně dosedl na desku; výjezd se podepře uvnitř své délky
  if(run){const ch=sec.chain,lastRun=run[run.length-1],iE=ch.findIndex(c=>c.id===lastRun.id),nextC=ch[iE+1],nextG=nextC&&result.pose.get(nextC.id);
    if(nextG&&nextG.part.typ==='segment_vyj'&&nextG.s.att&&nextG.s.att.to===lastRun.id){
      const tracks=T.trackCount(nextG.part);const rov=data.parts.filter(p=>p.typ==='segment_rov'&&p.scale===SC&&T.trackCount(p)===tracks&&p.lock==='UA'&&p.shape!=='dxf').sort((a,b)=>a.length-b.length);
      const lens=rov;const ins=[];
      for(const p0 of lens){if(p0&&p0.length>=plan.Ltot-17)continue;
        ins.push({rank:5,btn:p0?__kbLT("Vložit {0}",[p0.code]):__kbL("Dorovnat na základní desku"),name:p0?__kbLT("Vložit {0} ({1} cm) před výjezd a dorovnat stoupání",[p0.code,fmt(p0.length/10,1)]):__kbL("Dorovnat stoupání šikmé části na výšku základní desky"),
          desc:p0?__kbL("výjezd se posune o ")+fmt(p0.length/10,1)+__kbL(" cm blíž k základní desce, napojení se zkrátí"):__kbL("konec dráhy přesně na výšku základní desky, výjezd podepřen uvnitř své délky"),
          prep:p0?()=>{const v=scene.segs.find(x=>x.id===nextG.s.id),ns={id:scene.nextId++,code:p0.code,flipped:false,att:{to:v.att.to,toPort:v.att.toPort,my:'s',side:0}};
            const src=scene.segs.find(x=>x.id===lastRun.id);if(src.posts)ns.posts=true;if(src.glued)ns.glued=true;scene.segs.push(ns);v.att={...v.att,to:ns.id,toPort:'e'};}:null,
          replan:()=>{const fp=result.conn.free.find(q=>q.seg===plan.port.seg&&q.port===plan.port.port);if(!fp)return null;const s2=sectionOf(fp.seg),r2=s2&&runBeforePort(s2,fp);if(!r2)return null;
            shiftRun(r2,box.top-fp.z);refresh();const fp2=result.conn.free.find(q=>q.seg===plan.port.seg&&q.port===plan.port.port);return fp2?planConnection(fp2,box,plan.ei):null;}});}
      cands.unshift(...ins);}}
  // PŘEPOČET STOUPÁNÍ (vždy nabídnout řešení): celá šikmá část nebo jen posledních k dílů se dorovná tak, aby konec
  // napojovacího segmentu přesně dosedl na desku; výjezd se naklání sám (zlomy do 1 %). V režimu „typový sloupek ve spoji“
  // nelze libovolnou výšku desky trefit (začátek výjezdu musí ležet na hladině), proto varianta sestavu přepne na slepený spoj.
  if(run&&!desc){const runIds=run.map(c=>c.id),glued0=secGlued(sec),Lr=run.map(c=>c.gm.g.L);
    const mk=(k,glue)=>{const sub=runIds.slice(runIds.length-k),Ls=Lr.slice(Lr.length-k).reduce((a,b)=>a+b,0);
      return {rank:glue?5.5:5,best:true,btn:`${k===runIds.length?__kbL("Přepočítat celé stoupání"):__kbLT("Přepočítat {0}",[k===1?__kbL("poslední díl"):__kbLT("posledních {0} dílů",[k])])}${glue?__kbL(" (slepeně)"):''}`,
        name:__kbLT("Přepočítat {0} tak, aby napojovací segment dosedl na základní desku{1}",[k===runIds.length?__kbL("stoupání celé šikmé části"):k===1?__kbL("stoupání posledního dílu šikmé části"):__kbLT("stoupání posledních {0} dílů šikmé části",[k]),glue?__kbL(" – sestava se přepne na „slepený spoj“"):'']),
        desc:__kbLT("{0} {1}, {2} cm; výjezd se nakloní sám (zlomy do {3} %), napojení vodorovně",[k,k===1?__kbL("díl"):k<5?__kbL("díly"):__kbL("dílů"),fmt(Ls/10,1),fmt(lim,1)]),
        custom:()=>{if(glue)for(const id of sec.ids){const x=segOf(id);if(x)x.glued=true;}refresh();
          const made=applyConnection(plan,0);if(!made)return null;const nap=made[made.length-1].id;
          const subRun=()=>{const id0=sub[0],sc=sectionOf(id0),r=sc&&slopeRun(sc,id0);return r?r.filter(c=>sub.includes(c.id)):null;};
          const endZ=()=>{const g=result.pose.get(nap),bp=g&&[g.ps,g.pe].find(q=>q.lock==='-');return bp?bp.z:NaN;};
          let sign=1;for(let it=0;it<14;it++){const diff=box.top-endZ();if(!Number.isFinite(diff))return null;if(Math.abs(diff)<0.05)break;
            const sn=JSON.stringify(scene.segs),r=subRun();if(!r||!r.length)return null;shiftRun(r,sign*diff);refresh();
            if(it===0&&Math.abs(box.top-endZ())>Math.abs(diff)){scene.segs=JSON.parse(sn);refresh();sign=-sign;const r2=subRun();if(!r2)return null;shiftRun(r2,sign*diff);refresh();}}
          return made;},
        report:()=>`<li>${__kbL("Napojeno k základní desce")} ${box.name}${__kbL("; přepočteno stoupání")} ${k===runIds.length?__kbL("celé šikmé části"):__kbLT("posledních {0} dílů",[k])}${glue?__kbL(", sestava přepnuta na „slepený spoj“ (po sestavení vše důkladně slepit)"):''}.</li>`};};
    const ks=[runIds.length];for(let k=runIds.length-1;k>=1;k--)ks.push(k);
    for(const k of ks)cands.push(mk(k,false));
    if(!glued0)for(const k of ks)cands.push({...mk(k,true),glueAlt:true});}
  // KROK 13: výpočet výškového profilu (vložené rovné díly se sklony, náklon výjezdu) – spočítá se přímo, ověří se jen nejlepší
  {const pv=profileVariants(plan,port,box,sec,isRon);cands.unshift(...pv);}
  cands.push(...shimVariants);
  // HOTOVÁ RONDELA zůstává kompaktní: jen jednoduché napojení (napojovací díl, vložený díl, náklon výjezdu);
  // žádné přepočty výšek ani podložky – jinak si uživatel pomůže výškou desky nebo polohou Rondely
  if(isRon){const keep=cands.filter(c=>Math.floor(c.rank??5)<=4&&!c.shim);cands.length=0;cands.push(...keep);}
  if(descOnly){const keep=cands.filter(c=>c.custom||(c.off&&/^(Zakončit|Napojit stoupání)/.test(c.name)));cands.length=0;cands.push(...keep);}
  // vyhodnocení variant zkušebním napojením
  const rows=[],rowsOk=[],buttons=[];
  let plainOk=false,shimOk=0,anyOk=false,profOk=0;
  for(const c of cands){if(c.off){rows.push(`<li class="muted"><b>${c.name}</b> – ${c.desc}</li>`);continue;}
    if(c.shimAlt&&(plainOk||shimOk>=2))continue;
    if(c.glueAlt&&anyOk)continue;
    if(c.profile&&profOk>=2)continue;
    const r=trial(plan,box,c);
    if(!r||r.dz==null||Math.abs(r.dz)>1){rows.push(`<li class="muted"><b>${c.name}</b> ${__kbL("– nelze (konec nedosedne na základní desku)")}</li>`);continue;}
    const why=[];
    {const limC=T.SETTINGS.kinkLimitConcave??lim;
     for(const [val,k,cv,L] of [[r.cvMax??r.convex,r.cvK,true,lim],[r.ccMax??0,r.ccK,false,limC]])if(val>L+0.005)why.push(__kbLT("by vznikl {0} zlom {1} %{2}, povoleno je nejvýš {3} %",[cv?__kbL("konvexní (vypouklý)"):__kbL("konkávní (vydutý)"),fmt(val,2),k?__kbLT(" mezi #{0} a #{1} ({2} → {3} %)",[k.a,k.b,spc(cv?k.ga:k.ua),spc(cv?k.gb:k.ub)]):'',fmt(L,1)]));}
    if(c.direct&&P&&r.boardKink>P.najGrade+0.005)why.push(__kbLT("sklon u hrany základní desky {0} % by byl větší než u nájezdu ({1} %)",[fmt(r.boardKink,2),fmt(P.najGrade,2)]));
    if(r.grade>T.SETTINGS.maxGrade+0.005)why.push(__kbLT("stoupání {0} % by překročilo limit {1} %",[fmt(r.grade,2),T.SETTINGS.maxGrade]));
    if(r.exitStart&&!r.glued)why.push(__kbL("začátek výjezdu by neležel na hladině sloupků, takže pod spoj nelze dát typový sloupek (v režimu „slepený spoj“ by to nevadilo)"));
    if(r.postErr)why.push(__kbLT("{0} {1} mimo hladinu – {2}",[r.postErr,r.postErr===1?__kbL("pár sloupků by vyšel"):r.postErr<5?__kbL("páry sloupků by vyšly"):__kbL("párů sloupků by vyšlo"),r.postMsg?(r.postMsg.charAt(0).toLowerCase()+r.postMsg.slice(1)).replace(/\.$/,''):__kbL("sloupek by nesedl pod dráhu")]));
    if(c.profile&&r.postErr&&!T.SETTINGS.expert)why.push(__kbL("v režimu Expert by výšku sloupků vyrovnaly podložky 1 mm"));
    const ok=!why.length;if(ok&&!c.shim)anyOk=true;if(ok&&c.profile)profOk++;if(ok&&c.custom){if(c.shimAlt)shimOk++;else plainOk=true;}
    const rk=c.rank??5;(ok?rowsOk:rows).push(`<li data-rank="${rk}"${c.best||ok?' style="font-weight:600"':''}>${ok?`<span class="rk">${c.rkTxt||RANK_TXT[Math.floor(rk)]||''}</span>`:''}<b>${c.name}</b> – ${c.desc}. ${ok?`<span class="ok">${__kbL("Vyhovuje")}</span> ${__kbL("(zlom nejvýš")} ${fmt(Math.max(r.cvMax??r.convex,r.ccMax??0),2)} ${__kbL("%, stoupání nejvýš")} ${fmt(r.grade,2)} %${r.exitStart&&r.glued?__kbL(", začátek výjezdu slepený bez sloupku"):''}).`:`<span class="err">${__kbL("Nevyhovuje")}</span>${__kbL(", protože")} ${why.join('; ')}.`}</li>`);
    if(ok)buttons.push({variant:true,rank:rk,shim:!!c.shim,text:c.btn,run:()=>{pushUndo();const ex=execVariant(plan,c);if(c.custom){msg(__kbL("Napojení k základní desce"),`<ul>${c.report()}</ul>`);return;}connectionReport(ex?ex.plan:plan,`<li>${__kbL("Výškový rozdíl")} ${fmt(Math.abs(dz),1)} ${__kbL("mm vyrovnán:")} ${c.name}.</li>`);}});}
  // nejjednodušší řešení první: 1 jen napojovací segment, 2 + náklon výjezdu, 3 + vložený díl, 4 + díl a náklon výjezdu,
  // 5 změna stoupání, 6 podložení desky
  const rkOf=h=>+(/data-rank="([\d.]+)"/.exec(h)||[0,9])[1];rowsOk.sort((a,b)=>rkOf(a)-rkOf(b));
  {const v=buttons.filter(b=>b.variant).sort((a,b)=>a.rank-b.rank),o=buttons.filter(b=>!b.variant);buttons.length=0;buttons.push(...v,...o);if(v.length)v[0].primary=true;}
  if(!run&&!desc&&!isRon)rows.push(`<li class="muted">${__kbL("Změna stoupání: před volným koncem není šikmá část (nebo konec není na konci úseku ve směru od pevného bodu).")}</li>`);
  // další možnosti bez automatiky
  const other=[];
  other.push(__kbLT("zvětšit mezeru mezi koncem dráhy a základní deskou (posunout základní desku nebo sestavu) – na delším napojení stačí menší sklon (1 % na každých 100 mm = 1 mm)",[]));
  other.push(higher?__kbL("vložit výjezd (obráceně) a klesající díly; dole přechod do roviny základní desky je konkávní zlom (také do 1 %)"):__kbL("vložit stoupající díly a výjezd, který převede dráhu do roviny základní desky"));
  const hasNaj=sec&&sec.ids.some(id=>result.pose.get(id)?.part.typ==='segment_naj');const nLv=P?Math.round(Math.abs(dz)/P.step):0;
  if(P&&!hasNaj&&nLv>0&&Math.abs(Math.abs(dz)-nLv*P.step)<=0.3){other.push(__kbLT("posunout celou sestavu {0} o {1} mm ({2} {3})",[higher?__kbL("dolů"):__kbL("nahoru"),fmt(Math.abs(dz),1),nLv,nLv===1?__kbL("hladinu"):nLv<5?__kbL("hladiny"):__kbL("hladin")]));
    buttons.push({text:__kbL("Posunout sestavu"),run:()=>{const r=rootOf(port.seg);pushUndo();r.z-=dz;refresh();applyConnection(plan,0);connectionReport(plan,`<li>${__kbL("Sestava posunuta o")} ${fmt(-dz,1)} mm.</li>`);}});}
  other.push(__kbLT("{0} základní desku o {1} mm (jiné rámy nebo nohy)",[higher?__kbL("zvýšit"):__kbL("snížit"),fmt(Math.abs(dz),1)]));
  // výšky desky, při kterých začátek výjezdu leží na hladině a dráha za ním dosedne přesně (jako u Rondely)
  if(run&&P){const {z1:zEnd}=runEnds(run),lc=run[run.length-1],pt=lc.entry==='s'?lc.gm.pe:lc.gm.ps;
    const bx=boxBelow(pt,zEnd);
    const ch=sec.chain,iE=ch.findIndex(c=>c.id===lc.id),iP=ch.findIndex(c=>c.id===port.seg);const hasVyj=iE>=0&&iP>=0&&ch.slice(iE+1,iP+1).some(c=>result.pose.get(c.id)?.part.typ==='segment_vyj');
    if(bx){const tops=[];const vg=hasVyj?ch.slice(iE+1,iP+1).map(c=>result.pose.get(c.id)).find(g=>g&&g.part.typ==='segment_vyj'):null,Lr=runEnds(run).L,zr0=runEnds(run).z0;
      // převýšení výjezdu při stoupání T (výjezd se naklání sám: přednostně o celou hladinu, zlomy do 1 %)
      const exitRise=Tg=>vg?P.h2+vg.g.L*T.exitAutoTilt(P,vg.g.L,Tg,0)/100:0;
      for(let m=0;m<60;m++){const zs=bx.top+P.h1+m*P.step,Tg=(zs-zr0)/Lr*100;if(Tg<=0||Tg>T.SETTINGS.maxGrade)continue;const t=zs+exitRise(Tg);if(Math.abs(t-box.top)<=2*P.step)tops.push(t);}
      if(tops.length){other.push(__kbLT("vhodné výšky horní plochy základní desky {0} pro tuto sestavu: {1} mm nad základní deskou {2} – začátek {3} pak leží přesně na hladině",[box.name,tops.map(t=>fmt(t-bx.top,1)).join(' / '),bx.name,hasVyj?__kbL("výjezdu"):__kbL("konce")]));
        const t=tops.sort((a,b)=>Math.abs(a-box.top)-Math.abs(b-box.top))[0];
        buttons.push({text:__kbLT("Výška základní desky {0} {1} mm",[box.name,fmt(t-bx.top,1)]),run:()=>{pushUndo();kbSetBoxTop(box,t);refresh();toast(__kbLT("Základní deska {0} posunuta na {1} mm – nyní znovu použijte Napojit k základní desce (případně Dorovnat na hladinu).",[box.name,fmt(t-bx.top,1)]),false,7000);}});}}}
  if(isRon){other.length=0;for(let i=buttons.length-1;i>=0;i--)if(!buttons[i].variant)buttons.splice(i,1);
    other.push(__kbLT("{0} základní desku {1} o {2} mm – výjezd pak dosedne bez náklonu (malý zbytek vyrovná náklon výjezdu do {3} %)",[higher?__kbL("zvýšit"):__kbL("snížit"),box.name,fmt(Math.abs(dz),1),fmt(lim,1)]),
      __kbL("posunout Rondelu dál od základní desky nebo blíž k ní – na delším napojení stačí menší sklon (1 % na každých 100 mm = 1 mm)"),
      __kbL("Rondelu otočit tak, aby výjezd mířil k jiné hraně základní desky nebo k jiné základní desce"));}
  if(descOnly){const nj=P?.najGrade??0;other.length=0;
    if(desc.topo==='A')other.push(__kbLT("klesání před nájezdem musí být {0}–{1} % (zlom s nájezdem {2} % do {3} %) – při malém převýšení šikmou část zkraťte, při velkém prodlužte",[fmt(nj-lim,2),fmt(Math.min(nj+lim,T.SETTINGS.maxGrade),2),fmt(nj,2),fmt(lim,1)]),
      __kbL("výška základní desky mění potřebné klesání: základní deska o 10 mm níž = klesání strmější o 1 % na každém metru šikmé části; základní deska výš (podložky pod SA sloupky) = klesání mírnější"));
    if(desc.topo==='B')other.push(__kbL("když přímé napojení bez úprav nevyjde, program zkouší i podložení základní desky (podložky 3 a 5 mm pod SA sloupky, nejvýš 10 mm)"),__kbL("napojení nájezdem: postavte úsek od nájezdu ležícího na základní desce"));
    for(let i=buttons.length-1;i>=0;i--)if(!buttons[i].variant)buttons.splice(i,1);}
  const nOk=buttons.filter(b=>b.variant).length,glued=secGlued(sec);
  // jen podložky: vysvětlit proč úprava stoupání nestačí
  let onlyShim='';if(nOk&&buttons.filter(b=>b.variant).every(b=>b.shim)&&P){const bx=boxBelow(port,box.top-0.02);
    if(bx){const o=((box.top-bx.top-P.h1)%P.step+P.step)%P.step,d=Math.min(o,P.step-o);onlyShim=`<p>${__kbL("Samotným přepočtem stoupání to nejde: dráha mezi výjezdem a základní deskou leží nad základní deskou")} ${bx.name} ${__kbL("a typové sloupky pod ní musí stát přesně na hladině. Horní plocha základní desky")} ${box.name} je ${fmt(d,1)} ${__kbL("mm mimo hladinu sloupků a sklon napojení do")} ${fmt(lim,1)} ${__kbL("% ani náklon výjezdu to na délce napojení")} ${fmt(plan.Ltot/10,1)} ${__kbL("cm nevyrovná. Proto podložky pod SA sloupky základní desky (nebo kratší mezera k základní desce).")}</p>`;}}
  const head=nOk?'':isRon?`<p class="err"><b>${__kbL("Hotovou Rondelu nelze k základní desce napojit jednoduchým způsobem.")}</b></p><p>${__kbL("Rondela je kompaktní výrobek – výšky ani stoupání kruhu se nepřepočítávají. Upravte výšku základní desky, nebo polohu Rondely (viz Další možnosti).")}</p>`:`<p class="err"><b>${__kbL("V této variantě nelze zajistit správné výškové napojení mezi tratí a základní deskou.")}</b></p><p>${glued?__kbL("Ani při slepených spojích nevyhoví žádná automatická úprava – důvody jsou uvedeny u jednotlivých variant níže."):__kbL("Sestava je v režimu „typový sloupek ve spoji (důsledně)“: začátek výjezdu musí ležet na hladině sloupků, a tím je výška konce dráhy dána. Rozdíl k základní desce se pak nedá vyrovnat v povolených mezích. Řešení: přepnout sestavu na „slepený spoj, sloupky i mimo spoje“ (tlačítko níže), upravit výšku základní desky, nebo zvětšit mezeru k základní desce.")}</p>`;
  if(!glued&&!nOk&&!isRon)buttons.unshift({text:__kbL("Přepnout na slepený spoj"),primary:true,run:()=>{pushUndo();for(const id of sec.ids){const x=scene.segs.find(q=>q.id===id);x.glued=true;}refresh();toast(__kbL("Sestava přepnuta na slepený spoj – nyní znovu použijte Napojit k základní desce."),false,6000);}});
  msg(descOnly?__kbL("Napojení stoupání k základní desce"):__kbL("Napojení k základní desce – výšky nesouhlasí"),`${descOnly?`<p>${__kbL("Od základní desky")} ${box.name} ${__kbL("dráha stoupá (")}${fmt(desc.g,2)} ${__kbL("%). Napojovací segment bez úprav by u hrany základní desky vytvořil zlom")} ${fmt(desc.g,2)} ${__kbL("%. Možnosti:")}</p><ul>${desc.topo==='A'?__kbL("<li><b>nájezd ležící na základní desce</b> – klesání se dorovná tak, aby nájezd dosedl přesně;</li>"):''}<li><b>${__kbL("přímé napojení napojovacím segmentem s náběhem")}</b> ${__kbL("– díly u základní desky mají menší sklon a stoupání roste po")} ${fmt(lim,1)} ${__kbL("%. Zlom u hrany základní desky je nejvýš jako u nájezdu (")}${fmt(P?.najGrade,2)} ${__kbL("%), ostatní zlomy do")} ${fmt(lim,1)} %. ${desc.topo==='B'?__kbL("Výška sestavy se posune tak, aby konec přesně dosedl na základní desku."):__kbL("Stoupání dál od základní desky se dorovná.")}</li></ul>`:`<p>${__kbL("Konec dráhy je")} ${fmt(Math.abs(dz),1)} mm ${higher?__kbL("nad"):__kbL("pod")} ${__kbL("horní plochou základní desky")} ${box.name} ${__kbL("(bez úprav povoleno ±1 mm).")}</p>`}${descOnly&&nOk?'':head}${onlyShim}<p class="lbl">${__kbL("Automatické varianty")}</p><ul>${rowsOk.join('')}${rows.join('')}</ul><p class="lbl">${__kbL("Další možnosti")}</p><ul>${other.map(t=>`<li>${t}</li>`).join('')}</ul>`,buttons,onCancel);
}

/* ---------- přidávání a připojování (nejdřív CO, pak KAM) ---------- */
function freePortsFor(part,exclude=new Set()){if(!result)return[];const lk=T.locks(part);return result.conn.free.filter(p=>!exclude.has(p.seg)&&p.scale===part.scale&&(T.compatible(lk.s,p.lock)||T.compatible(lk.e,p.lock)));}
function startPlace(code){
  const part=data.byCode.get(code);if(!part)return;
  mode={kind:'place',code};
  const cands=freePortsFor(part);if(prefPort&&!cands.some(p=>p.seg===prefPort.seg&&p.port===prefPort.port))prefPort=null;
  if(!prefPort&&cands.length===1)prefPort={seg:cands[0].seg,port:cands[0].port};
  banner(__kbLT("KAM: klikněte na zelený volný konec{0}, nebo do prázdna pro volné položení. Esc zruší.",[prefPort?__kbL(" (Enter = předvybraný)"):'']));refresh();
}
function attachInfo(part,port){
  if(port.scale&&part.scale&&port.scale!==part.scale)return null;  // dráhy různých měřítek se nespojují
  const lk=T.locks(part);const my=T.compatible(lk.s,port.lock)?'s':T.compatible(lk.e,port.lock)?'e':null;
  const tgt=scene.segs.find(s=>s.id===port.seg),tp=data.byCode.get(tgt.code);
  const side=Math.abs(tp.width-part.width)>0.5?1:0;
  return my?{to:port.seg,toPort:port.port,my,side}:null;
}
function finishPlaceOnPort(portKey){
  const [segId,port]=portKey.split(':');
  if(port==='f'){kbPlaceOnTurnout(+segId);return;} // KROK 31
  const p=result.conn.free.find(x=>x.seg===+segId&&x.port===port);if(!p)return;
  if(mode.kind==='dup'){kbDupPort(p);return;}
  if(mode.kind==='place'){
    const part=data.byCode.get(mode.code);const att=attachInfo(part,p);
    if(!att){offerReducer(part,p);return;}
    pushUndo();const s={id:scene.nextId++,code:part.code,flipped:false,att};scene.segs.push(s);sel={kind:'seg',id:s.id};
    endMode();refresh();const gm=result.pose.get(s.id);const nextPort=att.my==='s'?'e':'s';
    const np=result.conn.free.find(x=>x.seg===s.id&&x.port===nextPort);prefPort=np?{seg:s.id,port:nextPort}:null;refresh();
  }else if(mode.kind==='attach'){
    const s=scene.segs.find(x=>x.id===mode.segId),part=data.byCode.get(s.code);const att=attachInfo(part,p);
    if(!att){offerReducer(part,p,s);return;}
    pushUndo();s.att=att;endMode();refresh();
  }
}
// KROK 31: nový díl na konci odbočky – samostatná sestava (kořen) přesně v poloze, směru a výšce odbočky; spojení se neudržuje, jen kontroluje
function kbPlaceOnTurnout(segId){const p=(result.conn.freeF||[]).find(x=>x.seg===segId);
  if(p&&mode?.kind==='attach'){/* KROK 76: Připojit k… → odbočka: celá sestava se přesune na konec odbočky */const s=segById(mode.segId),own=s?stackIds(rootOf(s.id).id):null;
    if(own){pushUndo();if(kbSnapToBranch(rootOf(s.id),own,p,null,s.id)){endMode();return;}undoStack.pop();}toast(__kbL("Sestavu nelze na odbočku napojit – volný konec sestavy musí mít vhodné zakončení (zámek) a sestava nesmí být připojená k jiné dráze."),true,6000);return;}
  if(!p||!mode||mode.kind!=='place'){if(mode&&mode.kind!=='place')toast(__kbL("Na odbočku lze jen položit nový díl."),true);return;}
  const part=data.byCode.get(mode.code);if(!part)return;
  if(p.scale!==part.scale){toast(__kbLT("Dráhy různých měřítek nelze spojit ({0} a {1}).",[p.scale,part.scale]),true,6000);return;}
  // kořen nové sestavy přesně v poloze, směru a výšce konce (odbočky nebo vloženého spojovacího dílu)
  const rootAt=(pt,port)=>{const lk=T.locks(pt),my=T.compatible(lk.s,port.lock)?'s':T.compatible(lk.e,port.lock)?'e':null;if(!my)return null;
    const g=T.localGeom(pt,false,null);let x=port.x,y=port.y,h=port.out;if(my==='e'){h=port.out+180-g.end.h;const [ex,ey]=T.rot(g.end.x,g.end.y,h);x=port.x-ex;y=port.y-ey;}
    return {seg:{id:scene.nextId++,code:pt.code,flipped:false,att:null,x,y,h,z:pt.typ==='segment_naj'?port.z-pt.height:port.z,fromF:{seg:segId}},my};};
  let r=rootAt(part,p);
  if(r){pushUndo();scene.segs.push(r.seg);sel={kind:'seg',id:r.seg.id};endMode();refresh();
    const np=result.conn.free.find(q=>q.seg===r.seg.id&&q.port===(r.my==='s'?'e':'s'));prefPort=np?{seg:r.seg.id,port:np.port}:null;refresh();return;}
  // stejné zámky: mezi otvory XA (AA), mezi výstupky XU (UU) – stejně jako u jiných volných konců
  const need=p.lock==='U'?'AA':'UU',tracks=T.trackCount(data.byCode.get(scene.segs.find(x=>x.id===segId).code));
  const red=data.parts.find(q=>q.typ==='segment_spoj'&&q.scale===part.scale&&q.lock===need&&T.trackCount(q)===tracks)||data.parts.find(q=>q.typ==='segment_spoj'&&q.scale===part.scale&&q.lock===need);
  if(!red){toast(__kbLT("Nekompatibilní zámky a v databázi chybí spojovací díl {0} pro {1}.",[need==='AA'?'XA':'XU',part.scale]),true,6000);return;}
  if(!confirm(__kbLT("Konce mají stejné zámky. Vložit spojovací díl {0} ({1}) a připojit k němu díl?",[red.code,need==='AA'?__kbL("XA – výstupky na obou koncích"):__kbL("XU – otvory na obou koncích")])))return;
  r=rootAt(red,p);if(!r)return;pushUndo();scene.segs.push(r.seg);refresh();
  const rp=result.conn.free.find(x=>x.seg===r.seg.id);if(!rp){endMode();refresh();return;}
  const s2={id:scene.nextId++,code:part.code,flipped:false,att:attachInfo(part,rp)};if(!s2.att){endMode();refresh();return;}
  scene.segs.push(s2);sel={kind:'seg',id:s2.id};endMode();refresh();}
function offerReducer(part,port,existing){
  if(port.scale&&part.scale&&port.scale!==part.scale){toast(__kbLT("Dráhy různých měřítek nelze spojit ({0} a {1}).",[port.scale,part.scale]),true,6000);return;}
  // dva stejné konce: mezi otvory XA (AA), mezi výstupky XU (UU)
  const need=port.lock==='U'?'AA':'UU';const tracks=T.trackCount(data.byCode.get(scene.segs.find(s=>s.id===port.seg).code));
  const red=data.parts.find(p=>p.typ==='segment_spoj'&&p.scale===part.scale&&p.lock===need&&T.trackCount(p)===tracks)||data.parts.find(p=>p.typ==='segment_spoj'&&p.scale===part.scale&&p.lock===need);
  if(!red){toast(__kbLT("Nekompatibilní zámky a v databázi chybí spojovací díl {0} pro {1}.",[need==='AA'?'XA':'XU',part.scale]),true,6000);return;}
  if(!confirm(__kbLT("Konce mají stejné zámky. Vložit spojovací díl {0} ({1}) a připojit k němu díl?",[red.code,need==='AA'?__kbL("XA – výstupky na obou koncích"):__kbL("XU – otvory na obou koncích")])))return;
  pushUndo();const r={id:scene.nextId++,code:red.code,flipped:false,att:attachInfo(red,port)};scene.segs.push(r);refresh();
  const rp=result.conn.free.find(x=>x.seg===r.id);if(!rp){endMode();refresh();return;}
  const att=attachInfo(part,rp);
  if(existing){existing.att=att;sel={kind:'seg',id:existing.id};}
  else{const s={id:scene.nextId++,code:part.code,flipped:false,att};scene.segs.push(s);sel={kind:'seg',id:s.id};}
  endMode();refresh();
}
function placeFree(pt,surf){
  const part=data.byCode.get(mode.code);const P=data.params[part.scale];
  if(surf===undefined&&MAIN()?.surfacesAt){const list=MAIN().surfacesAt(pt.x,pt.y,{floor:true});if(list.length>1){const md=mode;MAIN().pickSurfaceAt(pt.x,pt.y,{floor:true},s=>{if(!s)return;mode=md;placeFree(pt,s);});return;}}/* KROK 68: víc ploch → volba */
  const box=boxBelow(pt);
  const base=surf?surf.top:box?box.top:0;pushUndo();
  const s={id:scene.nextId++,code:part.code,flipped:false,att:null,x:pt.x,y:pt.y,h:0,z:part.typ==='segment_naj'?base:base+(P?P.h1:0)};
  scene.segs.push(s);sel={kind:'seg',id:s.id};endMode();refresh();
  const np=result.conn.free.find(x=>x.seg===s.id&&x.port==='e');prefPort=np?{seg:s.id,port:'e'}:null;refresh();
}
/* KROK 102: RUČNÍ ÚPRAVA SLOUPKŮ – posun po dráze, odebrání, přidání (data na dílu: postAdd / postDel, t od portu s v mm) */
function peSec(){return mode?.kind==='postEdit'?secByRoot(mode.root):null;}
let peSingle=false;   // KROK 102b: upravovat jeden sloupek (true) nebo pár sloupků po obou stranách dráhy (false)
const peCen=poly=>poly&&poly.length?[poly.reduce((a,p)=>a+p[0],0)/poly.length,poly.reduce((a,p)=>a+p[1],0)/poly.length]:null;
function peList(){const sec=peSec();if(!sec||!result)return [];const own=new Set(sec.ids.filter(id=>!scene.segs.find(q=>q.id===id)?.link)),geo=sec.geo,out=[];
  for(const q of result.posts){if(q.section!==sec.root||q.exitPost||!own.has(q.seg))continue;const col=result.columns.find(c=>c.items.includes(q));
    const fixed=!!q.fixed||!!col?.items.some(x=>x.kit||x.exitPost),err=q.error||col?.error||'';
    const it={side:q.side,seg:q.seg,local:q.local,manual:!!q.manual,fixed};
    const o=out.find(o=>Math.abs(o.d-q.d)<0.5&&(!peSingle||o.side===q.side));
    if(o){o.items.push(it);o.fixed=o.fixed||fixed;o.manual=o.manual&&it.manual;if(err)o.error=o.error||err;continue;}
    const a=geo?.at(q.d);
    out.push({d:q.d,side:peSingle?q.side:0,seg:q.seg,local:q.local,manual:!!q.manual,fixed,error:err,items:[it],off:Math.hypot(...(peCen(q.post)||q.pos).map((v,k)=>v-q.pos[k])),
      pos:peSingle?(peCen(q.post)||q.pos):(a?a.pos:q.pos),name:col?.base?(col.base+(col.sr?' + '+col.sr+'× SR':'')+(col.spacer?' + '+T.spacerText(col.spacer):'')):''});}
  return out.sort((a,b)=>a.d-b.d||a.side-b.side);}
function peSideAt(sec,d,pt){const a=sec.geo.at(d);if(!a)return 1;const n=T.leftNormal(a.dirH);return ((pt.x-a.pos[0])*n[0]+(pt.y-a.pos[1])*n[1])>=0?1:-1;}
function pePosAt(sec,d,side,off){const a=sec.geo.at(d);if(!a)return null;if(!side)return a.pos;const n=T.leftNormal(a.dirH);return [a.pos[0]+side*n[0]*off,a.pos[1]+side*n[1]*off];}
function peStart(root){const sec=secByRoot(root);if(!sec)return;endMode();mode={kind:'postEdit',root:sec.root,selD:null};
  banner(__kbL("UPRAVIT SLOUPKY: sloupek posunete tažením po dráze · dvojklik na dráhu přidá sloupek · Delete odebere vybraný sloupek · pár nebo jeden sloupek zvolíte ve Vybraném dílu · Esc nebo Enter režim ukončí."));refresh();
  toast(T.SETTINGS.expert?__kbL("Režim Expert: sloupek může stát kdekoli, výšku vyrovnají podložky."):__kbL("Na vodorovné dráze se sloupek posouvá volně, na sklonu jen na místa se standardní výškou sloupku."),false,4500);}
function peSamples(sec){const g=sec.geo,out=[];if(!g)return out;const n=Math.max(2,Math.ceil(g.total/4));for(let k=0;k<=n;k++){const d=g.total*k/n,a=g.at(d);if(a)out.push([d,a.pos[0],a.pos[1]]);}return out;}
function peNearest(sec,pt,smp){let best=null,bd=Infinity;for(const s of smp){const dd=(s[1]-pt.x)**2+(s[2]-pt.y)**2;if(dd<bd){bd=dd;best=s;}}return best?{d:best[0],dist:Math.sqrt(bd)}:null;}
function peSnap(sec,d){const g=sec.geo;d=Math.max(0,Math.min(g.total,d));if(!T.SETTINGS.expert&&g.sloped(d)){const lv=g.levels.filter(x=>g.sloped(x));if(!lv.length)return null;return lv.reduce((a,b)=>Math.abs(b-d)<Math.abs(a-d)?b:a);}return Math.round(d);}
function peSegAt(sec,d){const a=sec.geo.at(d);return a?{seg:a.gm.s.id,t:Math.round(a.local*10)/10}:null;}
const peEnt=e=>typeof e==='number'?{t:e,side:0}:{t:+e.t,side:e.side||0};
function peRemove(q){for(const it of q.items){const x=scene.segs.find(z=>z.id===it.seg);if(!x)continue;const t=Math.round(it.local*10)/10;
    if(it.manual){const L=[];for(const e of x.postAdd||[]){const E=peEnt(e);if(Math.abs(E.t-it.local)>1||(E.side&&E.side!==it.side)){L.push(e);continue;}
        if(!E.side&&q.items.filter(o=>o.manual&&o.seg===it.seg&&Math.abs(o.local-it.local)<=1).length<2)L.push({t:E.t,side:-it.side});}   // z páru zůstane druhý sloupek
      x.postAdd=L;if(!x.postAdd.length)delete x.postAdd;}
    else x.postDel=[...(x.postDel||[]),{t,side:it.side}];
    // dvě poloviny téhož odebraného páru → jedno číslo
    if(x.postDel){const D=x.postDel.map(peEnt),o=[];for(const E of D){if(!E.side){o.push(E.t);continue;}const m=o.findIndex(v=>typeof v==='object'&&Math.abs(v.t-E.t)<=1&&v.side===-E.side);if(m>=0)o[m]=o[m].t;else o.push({t:E.t,side:E.side});}x.postDel=o;}}}
function peAdd(sec,d,sides){const r=peSegAt(sec,d);if(!r)return;const x=scene.segs.find(z=>z.id===r.seg);if(!x)return;sides=sides&&sides.length?[...new Set(sides)]:[-1,1];
  x.postAdd=[...(x.postAdd||[]),...(sides.length>1?[r.t]:[{t:r.t,side:sides[0]}])];}
function peReport(d,side){const L=peList(),q=L.find(o=>Math.abs(o.d-d)<2&&(!peSingle||!side||o.side===side));if(!q)return;if(q.error)toast(q.error,true,5000);else toast(__kbLT("Sloupek: {0}",[q.name||'–']),false,2500);}
function peSel(){return (mode.list||peList()).find(o=>Math.abs(o.d-mode.selD)<0.5&&(!peSingle||o.side===mode.selSide));}
function peGapAfter(sec,q){const g=sec.geo;let worst=0;for(const it of q.items){const S=(g.supSide?.[it.side]||g.sup).filter(v=>Math.abs(v-q.d)>0.5),prev=[...S].reverse().find(v=>v<q.d),next=S.find(v=>v>q.d);
    if(prev!=null&&next!=null)worst=Math.max(worst,g.M(next)-g.M(prev));}return worst;}
function peDelete(){const sec=peSec();if(!sec||mode.selD==null)return;const q=peSel();if(!q)return;
  if(q.fixed){toast(__kbL("Tento sloupek nelze posunout ani odebrat (konec, spoj, výjezd, Rondela nebo patro)."),true,3500);return;}
  const g=sec.geo,gap=peGapAfter(sec,q),prev=0,next=gap;
  if(gap>g.max+1){toast(__kbLT("Sloupek nelze odebrat – vzdálenost sousedních sloupků by byla {0} cm a překročila by maximum {1} cm. Nejdřív přidejte nebo posuňte sloupek blíž k tomuto místu.",[fmt(gap/10,1),fmt(g.max/10,1)]),true,6000);return;}
  pushUndo();peRemove(q);mode.selD=null;refresh();toast(q.items.length>1?__kbL("Pár sloupků odebrán."):__kbL("Sloupek odebrán."));}
function peReset(sec){if(!sec)return;pushUndo();let n=0;for(const id of sec.ids){const x=scene.segs.find(q=>q.id===id);if(x&&(x.postAdd||x.postDel)){delete x.postAdd;delete x.postDel;n++;}}refresh();toast(n?__kbL("Sloupky sestavy se opět rozmísťují automaticky."):__kbL("Sestava nemá upravené sloupky."));}
function endMode(){const wasDup=mode?.kind==='dup';mode=null;banner('');if(wasDup&&typeof kbGhost==='function')kbGhost(null);}
$('segAdd').onclick=()=>{const c=$('segPart').value;if(!c)return;startPlace(c);};
$('tbAttach').onclick=()=>{const s=selSeg();if(!s||(s.link&&floorGuard(s))||ronGuard(s))return;mode={kind:'attach',segId:s.id};banner(__kbL("KAM: klikněte na zelený volný konec, ke kterému se má vybraný segment připojit. Esc zruší."));refresh();};

/* ---------- úpravy ---------- */
function poseToRoot(s){const gm=result.pose.get(s.id);const part=data.byCode.get(s.code);s.x=gm.x;s.y=gm.y;s.h=gm.h;s.z=part.typ==='segment_naj'?gm.zs-part.height:gm.zs;s.att=null;}
const kbParts=n=>n+' '+(n===1?__kbL("díl"):n>=2&&n<=4?__kbL("díly"):__kbL("dílů"));
// KROK 8: smazání více dílů najednou (sestava, výběr oknem, Shift + klik).
// Díly navázané na mazané díly zůstanou na místě; patro nad smazanými díly zůstane jako samostatné.
function kbDeleteSegs(ids,noUndo){const set=new Set(ids);if(!set.size||!result)return 0;if(!noUndo)pushUndo();
  for(const c of scene.segs)if(!set.has(c.id)&&c.att&&set.has(c.att.to)&&result.pose.get(c.id))poseToRoot(c);
  const fz=scene.segs.filter(c=>!set.has(c.id)&&c.link&&set.has(c.link.src));fz.forEach(freezeSeg);
  scene.segs=scene.segs.filter(x=>!set.has(x.id));if(Array.isArray(scene.breaks))scene.breaks=scene.breaks.filter(([a,b])=>!set.has(a)&&!set.has(b));
  sel=null;multi.clear();prefPort=null;colHl=null;refresh();return fz.length;}
// výběr více dílů: díly hotové Rondely se smažou jen s celou Rondelou
function kbDeleteMulti(noUndo){const ids=selSegIds();if(!ids.length)return false;const set=new Set(ids);
  const kit=ids.filter(id=>{const x=segById(id);return x?.ron&&!scene.segs.filter(q=>q.ron?.id===x.ron.id).every(q=>set.has(q.id));});
  const go=ids.filter(id=>!kit.includes(id));if(kit.length)ronGuard(segById(kit[0]));if(!go.length)return true;
  const fz=kbDeleteSegs(go,noUndo);if(go.length>1)toast(__kbLT("Smazáno dílů: {0}.",[go.length])+(fz?' '+__kbLT("Patro nad nimi zůstalo na místě ({0}), už ale nesleduje dráhu pod sebou.",[kbParts(fz)]):''),false,5000);return true;}
function deleteSel(){
  if(!sel)return;
  if(sel.kind==='seg'&&multi.size&&!bedSel.size){kbDeleteMulti();return;}
  pushUndo();
  if(kbSelBedIds().length){scene.beds=kbBeds().filter(b=>!bedSel.has(b.id));bedSel.clear();if(sel?.kind==='bed')sel=null;if(sel?.kind==='seg')kbDeleteMulti(true);refresh();return;}/* KROK 62: všechny vybrané kusy podloží */
  if(sel.kind==='box'){scene.boxes=scene.boxes.filter(b=>b.id!==sel.id);sel=null;refresh();return;}
  const id=sel.id;if(ronGuard(scene.segs.find(x=>x.id===id))){undoStack.pop();return;}for(const c of scene.segs)if(c.att&&c.att.to===id)poseToRoot(c);
  // díl patra nad smazaným dílem zůstane na svém místě jako samostatný (propojení zanikne)
  const fz=scene.segs.filter(c=>c.link&&c.link.src===id);fz.forEach(freezeSeg);
  scene.segs=scene.segs.filter(s=>s.id!==id);sel=null;multi.clear();prefPort=null;refresh();
  if(fz.length)toast(__kbLT("Nad smazaným dílem bylo patro – díl{0} {1} zůstal{2} na místě, už ale nesleduje dráhu pod sebou.",[fz.length>1?'y':'',fz.map(x=>'#'+x.id).join(', '),fz.length>1?'y':'']),false,7000);
}
$('tbDelete').onclick=deleteSel;

/* ---------- PATRO nad sestavou ----------
   Propojená kopie celé sestavy přesně nad ní, výš o celý počet nástavbových sloupků SR. Díly patra (link) nemají vlastní
   polohu ani sklon – sledují díl pod sebou (posun, otočení, zrcadlení, stoupání). Sloupky patra stojí ve stejných místech
   jako sloupky spodní sestavy, společný sloupek = sloupek spodní dráhy + n× SR. Nájezd ani napojovací díl se nekopírují
   (patro začíná nad spojem za nájezdem); výjezd se kopíruje se stejným náklonem. Podmínky: dráhu pod patrem nic nekříží,
   sestava nevede sama nad sebou (spirála, rondela), nad sestavou není deska. Díly patra lze mazat a k volným koncům
   připojovat vlastní díly; propojení lze zrušit (patro se stane samostatnou sestavou). */
const srHOf=sc=>data.parts.find(q=>q.typ==='sloupek_nast'&&q.scale===sc)?.height||data.params[sc]?.h||0;
// patro → díly pod ním (celé sestavy spodních pater, vč. nájezdu a vlastních dílů)
function floorFamily(sec){const ids=new Set(),todo=[...sec.ids];
  while(todo.length){const id=todo.pop();if(ids.has(id))continue;ids.add(id);const x=scene.segs.find(q=>q.id===id);
    if(x?.link){const s2=sectionOf(x.link.src);(s2?s2.ids:[x.link.src]).forEach(i=>todo.push(i));}}
  return ids;}
const floorSegsOf=sec=>sec?sec.ids.map(id=>scene.segs.find(q=>q.id===id)).filter(x=>x?.link):[];
// číslo patra (1 = dráha na sloupcích od desky) a název spodní sestavy
function floorInfo(sec){let k=1,cur=sec,base=sec;const seen=new Set();
  while(cur){const f=floorSegsOf(cur)[0];if(!f||seen.has(cur.root))break;seen.add(cur.root);k++;base=sectionOf(f.link.src);cur=base;}
  return {level:k,base};}
function syncFloors(){const byId=new Map(scene.segs.map(x=>[x.id,x]));
  for(const x of scene.segs){if(!x.link)continue;const src=byId.get(x.link.src);if(!src){delete x.link;continue;}
    x.code=src.code;x.flipped=!!src.flipped;if(src.cut)x.cut={...src.cut};else delete x.cut;
    if(src.jointPosts)x.jointPosts=true;else delete x.jointPosts;if(src.glued)x.glued=true;else delete x.glued;}}
// samostatný díl na místě, kde právě leží (bez propojení a bez připojení)
function freezeSeg(x){const gm=result?.pose.get(x.id);delete x.link;x.att=null;if(!gm)return;
  x.x=gm.x;x.y=gm.y;x.h=gm.h;x.z=gm.zs;if(gm.part.typ==='segment_vyj'){x.vt=gm.vt;delete x.grade;}else x.grade=Math.round(gm.G*10000)/10000;}
function floorProblems(sec){
  const P=data.params[sec.scale]||{},dz=srHOf(sec.scale),fam=floorFamily(sec),probs=[];
  if(scene.segs.some(x=>x.link&&sec.ids.includes(x.link.src)))probs.push(__kbLT("Nad sestavou {0} už patro je. Další patro přidejte nad to horní.",[sec.name]));
  const copy=sec.chain.map(c=>result.pose.get(c.id)).filter(g=>g&&!['segment_naj','segment_napoj'].includes(g.part.typ));
  if(!copy.length)probs.push(__kbL("Sestava nemá díly, které by se daly zkopírovat do patra."));
  const pieces=gm=>T.outline(gm,gm.part.typ==='segment_obl'?Math.ceil(gm.part.angle/5):gm.part.typ==='segment_vyj'?12:Math.max(1,Math.ceil(gm.g.L/100))).pieces;
  const joined=(a,b)=>result.conn.used.get(a+':s')?.startsWith(b+':')||result.conn.used.get(a+':e')?.startsWith(b+':');
  const ov=(A,B)=>pieces(A).some(p=>pieces(B).some(q=>T.overlap2D(p,q,0.5)));
  // sestava vede sama nad sebou (spirála, rondela)
  for(let i=0;i<copy.length;i++)for(let j=i+1;j<copy.length;j++){const a=copy[i],b=copy[j];if(joined(a.s.id,b.s.id))continue;
    if(ov(a,b)){probs.push(__kbLT("Sestava vede sama nad sebou (díly #{0} a #{1}) – nad spirálu ani rondelu patro přidat nelze. U rondely použijte nástavbové kruhy (konfigurátor Rondel).",[a.s.id,b.s.id]));i=copy.length;break;}}
  // křížení s jinou dráhou (nad i pod)
  const cross=[];for(const g of result.pose.values()){if(fam.has(g.s.id))continue;const hit=copy.find(a=>ov(a,g));if(hit)cross.push(`#${hit.s.id} × #${g.s.id}`);}
  if(cross.length)probs.push(__kbLT("Sestavu kříží jiná dráha ({0}{1}). Patro lze přidat jen nad dráhu, kterou nic nekříží.",[cross.slice(0,6).join(', '),cross.length>6?' …':'']));
  // deska nad sestavou v dosahu patra
  const boxes=[];for(const b of scene.boxes){const bp=[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.d],[b.x,b.y+b.d]];
    if(copy.some(g=>{const lo=Math.min(g.zs,g.ze),hi=Math.max(g.zs,g.ze);return b.top>lo+0.5&&b.top-b.thick<hi+dz+0.5&&pieces(g).some(p=>T.overlap2D(p,bp,0.5));}))boxes.push(b.name||'#'+b.id);}
  if(boxes.length)probs.push(__kbLT("Nad sestavou je základní deska ({0}) – patro by do ní narazilo.",[boxes.join(', ')]));
  if(!dz||!P.h)probs.push(__kbLT("Chybí výška nástavbového sloupku SR pro měřítko {0}.",[sec.scale]));
  return {probs,copy,dz};}
function addFloor(sec){
  if(!sec||!result)return;const {probs,copy,dz}=floorProblems(sec);
  if(probs.length){msg(__kbL("Patro nelze přidat"),'<ul>'+probs.map(p=>`<li>${p}</li>`).join('')+'</ul>');return;}
  pushUndo();const {level,base}=floorInfo(sec),name=__kbLT("{0} – patro {1}",[base?.name||sec.name,level+1]),made=[];
  for(const g of copy){const x={id:scene.nextId++,code:g.s.code,link:{src:g.s.id,n:1,dz},sname:name};if(g.s.flipped)x.flipped=true;if(g.s.cut)x.cut={...g.s.cut};scene.segs.push(x);made.push(x.id);}
  syncFloors();refresh();const fsec=sectionOf(made[0]);if(fsec){sel={kind:'seg',id:made[0]};multi.clear();refresh();}
  const cols=result.columns.filter(c=>c.items.some(p=>fsec&&p.section===fsec.root)),shared=cols.filter(c=>c.items.some(p=>p.section!==fsec.root)).length,bad=cols.filter(c=>c.error&&(c.items.some(p=>p.section===fsec.root&&p.error)||!c.items.some(p=>p.error))).length,lowBad=cols.some(c=>c.items.some(p=>p.section!==fsec.root&&p.error));
  toast(__kbLT("{0}: {1} {2} o {3} cm výš (1× SR). Sloupků {4}, z toho {5} společných se sestavou pod ním{6}.{7}",[name,made.length,made.length===1?__kbL("díl"):made.length<5?__kbL("díly"):__kbL("dílů"),fmt(dz/10,2),cols.length,shared,bad?__kbLT(", {0} s chybou – viz Kontroly",[bad]):'',lowBad?__kbL(" Sestava pod patrem má chyby sloupků – opravte je nejdřív u ní."):'']),!!(bad||lowBad),8000);}
function setFloorN(sec,n){const fs=floorSegsOf(sec);if(!fs.length||n<1)return;const dz=srHOf(sec.scale)*n;pushUndo();fs.forEach(x=>{x.link.n=n;x.link.dz=dz;});refresh();}
// zrušit propojení: patro zůstane na místě jako samostatná sestava (strom připojení jako u spodní sestavy)
function unlinkFloor(sec){const fs=floorSegsOf(sec);if(!fs.length)return;pushUndo();
  const copyOf=new Map(fs.map(x=>[x.link.src,x])),byId=new Map(scene.segs.map(x=>[x.id,x]));
  for(const x of fs){const src=byId.get(x.link.src),gm=result.pose.get(x.id),sg=result.pose.get(src?.id);const a=src?.att,to=a&&copyOf.get(a.to);
    if(to&&sg){x.att={...a,to:to.id};delete x.x;delete x.y;delete x.h;delete x.z;
      if(gm.part.typ==='segment_vyj'){x.vt=gm.vt;delete x.grade;}else x.grade=Math.round(sg.T*10000)/10000;}
    else freezeSeg(x);}
  fs.forEach(x=>delete x.link);refresh();toast(__kbL("Propojení zrušeno – patro je samostatná sestava a změny sestavy pod ním už nesleduje."),false,6000);}
function floorGuard(s){const r=s&&rootOf(s.id);if(s?.link||r?.link){toast(__kbL("Díl patří k patru, které sleduje sestavu pod sebou. Polohu a sklon měňte u spodní sestavy, nebo propojení patra zrušte (panel vlevo)."),true,6000);return true;}return false;}
// střed otáčení / zrcadlení sestavy: u hotové Rondely střed kruhu, jinak průměr bodů obrysu – při otočení se nemění,
// takže otočení tam a zpět vrátí sestavu přesně na původní místo (střed obdélníku kolem sestavy by se při otáčení posouval)
function sectionCentroid(sec){const r=ronOfSec(sec),c=r&&ronCenter(r.id);if(c)return c;
  const pts=sec.ids.flatMap(id=>{const gm=result.pose.get(id);return gm?T.outline(gm,1).poly:[];});if(!pts.length)return [0,0];
  return [pts.reduce((a,p)=>a+p[0],0)/pts.length,pts.reduce((a,p)=>a+p[1],0)/pts.length];}
// otočení celé sestavy (úseku) kolem jejího středu
function rotateSection(delta,noUndo){if(!noUndo&&(kbMselActive()||kbSelRoots().length>1)){kbOpRotate(delta>0?1:-1);return;}const s=selSeg();if(!s||!result)return;const fl=inFloor(s.id),r=fl?baseRootOf(s.id):rootOf(s.id),sec=r&&sectionOf(fl?r.id:s.id);if(!sec||r.link)return;const [cx,cy]=sectionCentroid(sec);
  if(!noUndo)pushUndo();const [dx,dy]=T.rot(r.x-cx,r.y-cy,delta);r.x=cx+dx;r.y=cy+dy;r.h=(r.h||0)+delta;refresh();}
$('tbRotL').onclick=()=>rotateSection(-15);$('tbRotR').onclick=()=>rotateSection(15);
$('tbAngle').onclick=()=>{const s=selSeg();if(!s)return;const r=baseRootOf(s.id);if(!r||r.link)return;const v=prompt(__kbL("Úhel začátku úseku [°] (0 = vpravo, kladně po směru hodinových ručiček):"),String(Math.round((r.h||0)*100)/100));if(v==null)return;const n=Number(String(v).replace(',','.'));if(!Number.isFinite(n))return;pushUndo();rotateSection(n-(r.h||0),true);};
$('tbFlip').onclick=()=>{const s=selSeg();if(!s||(s.link&&floorGuard(s))||ronGuard(s))return;pushUndo();s.flipped=!s.flipped;refresh();};
$('tbSplit').onclick=()=>{const s=selSeg();if(!s||!result||ronGuard(s))return;const br=breaksOf(s.id);pushUndo();
  if(br.length){scene.breaks=scene.breaks.filter(x=>!br.includes(x));refresh();toast(__kbL("Sestavy spojeny – sloupky se opět počítají pro celou sestavu."));return;}
  const t=splitTarget(s);if(t==null){toast(__kbL("Za tímto dílem není žádný další díl."),true);return;}
  (scene.breaks=scene.breaks||[]).push([s.id,t]);
  // oddělená část si nenese „sloupky do spojů“ z původní sestavy
  refresh();const sec2=sectionOf(t);if(sec2){for(const id of sec2.ids){const x=scene.segs.find(q=>q.id===id);if(!x)continue;delete x.jointPosts;if(x.jpGrade){delete x.grade;delete x.jpGrade;}}refresh();}
  toast(__kbLT("Sestava rozdělena za dílem #{0}: díly #{1} a dál tvoří {2}. Výška a stoupání pokračují, sloupky se počítají zvlášť.",[s.id,t,sectionOf(t)?.name||__kbL("novou sestavu")]),false,6000);};
$('tbDetach').onclick=()=>{const s=selSeg();if(!s||!s.att||ronGuard(s))return;pushUndo();poseToRoot(s);const [nx,ny]=T.leftNormal(s.h);s.x+=nx*40;s.y+=ny*40;refresh();};
$('tbSide').onclick=()=>{const s=selSeg();if(!s?.att||ronGuard(s))return;pushUndo();s.att.side=s.att.side===1?-1:1;refresh();};
$('tbUndo').onclick=undo;
function boxValues(){const w=Number($('boxW').value)*10,d=Number($('boxD').value)*10,top=Number($('boxTop').value)*10;if(!(w>0&&d>0&&Number.isFinite(top))){toast(__kbL("Zadejte platné rozměry základní desky."),true);return null;}return {w,d,top};}
$('boxAdd').onclick=()=>{const v=boxValues();if(!v)return;pushUndo();const n=scene.boxes.length+1;const c={x:view.x+view.w/2-v.w/2,y:view.y+view.h/2-v.d/2};
  scene.boxes.push({id:scene.nextId++,name:'K'+n,x:Math.round(c.x/10)*10,y:Math.round(c.y/10)*10,...v,thick:60});sel={kind:'box',id:scene.boxes.at(-1).id};refresh();};
$('boxApply').onclick=()=>{const b=sel?.kind==='box'&&scene.boxes.find(x=>x.id===sel.id);const v=boxValues();if(!b||!v)return;pushUndo();Object.assign(b,v);refresh();};

/* ---------- myš ve 2D ---------- */
// objekty pod bodem: díly (shora dolů podle výšky), pak desky (podle výšky horní plochy)
/* KROK 73: POSTUPNÝ VÝBĚR – opakované klepnutí na stejné místo vybírá další překrývající se objekt: díly drah, kusy podloží i základní desky (shora dolů) */
function kbPickStack(pt){const M=MAIN();const st=objectsAt(pt).filter(o=>o.kind!=='bed'||(kbBedById(o.id)&&kbBedPickable(kbBedById(o.id))));
  for(const id of (M?.boardsAt?.(pt.x,pt.y)||[]))st.push({kind:'board',id});return st;}
function kbPickCur(st){const M=MAIN(),bs=kbSelBedIds(),sb=M?.selBoardsAll?.()||[];
  return st.findIndex(o=>o.kind==='board'?(sb.length===1&&sb[0].id===o.id&&!selSegIds().length&&!bs.length):o.kind==='bed'?(bs.length===1&&bs[0]===o.id&&!selSegIds().length):(sel&&sel.kind===o.kind&&sel.id===o.id));}
function kbPickName(o){const M=MAIN();return o.kind==='seg'?__kbL("díl #")+o.id+' '+(scene.segs.find(x=>x.id===o.id)?.code||''):o.kind==='bed'?__kbL("podloží")+' P'+o.id:o.kind==='board'?__kbL("základní deska")+' '+(M?.boardName?.(o.id)||''):__kbL("základní deska")+' '+(scene.boxes.find(x=>x.id===o.id)?.name||'');}
function kbPickCycle(pt,e,first){const st=kbPickStack(pt);if(!st.length)return false;const key=st.map(o=>o.kind+o.id).join(',');
  const same=lastPick&&Math.hypot(e.clientX-lastPick.x,e.clientY-lastPick.y)<=7&&lastPick.key===key;
  lastPick={x:e.clientX,y:e.clientY,key};const M=MAIN();
  if(!same){/* první klepnutí: běžný výběr (u podloží i výběr skupiny); hlášení jen při více dílech / podložích pod sebou */
    if(first?.kind==='bed'){const b=kbBedById(first.id);if(!b)return false;kbBedPointer(b,pt,e);return true;}
    const o=st[0];if(o.kind==='board')return false;const nb=st.filter(q=>q.kind!=='board').length;
    if(nb>1)toast(__kbLT("Výběr {0}/{1}: {2} – další klepnutí na stejné místo vybere objekt pod ním.",[1,st.length,kbPickName(o)]),false,3000);grab(o,pt,e);return true;}
  const idx=(kbPickCur(st)+1)%st.length,o=st[idx];
  toast(__kbLT("Výběr {0}/{1}: {2} – další klepnutí na stejné místo vybere objekt pod ním.",[idx+1,st.length,kbPickName(o)]),false,3000);
  if(o.kind==='board'){sel=null;multi.clear();bedSel.clear();kbGroupSel=null;M.selectIds([o.id]);refresh();return true;}
  if(o.kind==='bed'){const b=kbBedById(o.id);if(!b)return false;kbGroupSel=null;kbLastClickBed=b.id;kbBedSelOnly(b.id);if(M?.selectedCount)M.clearSelection();kbMarqueeSel=false;
    drag={kind:'bed',b,start:pt,orig:{x:b.x,y:b.y},moved:false,cx:e.clientX,cy:e.clientY};refresh();return true;}
  grab(o,pt,e);return true;}
function objectsAt(pt){const [x,y]=[pt.x,pt.y],inside=poly=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;};
  const segs=result?[...result.pose.values()].filter(g=>inside(T.outline(g).poly)).sort((a,b)=>Math.max(b.zs,b.ze)-Math.max(a.zs,a.ze)).map(g=>({kind:'seg',id:g.s.id})):[];
  const boxes=scene.boxLock?[]:scene.boxes.filter(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.d).sort((a,b)=>b.top-a.top).map(b=>({kind:'box',id:b.id}));
  const beds=kbBeds().map(b=>({b,gm:kbBedGeom(b)})).filter(o=>{if(!o.gm)return false;const cl=kbBedClip(o.b,o.gm);return cl&&!kbBedMoving(o.b)?cl.loops.some(L=>inside(L)):inside(o.gm.poly);})/* KROK 89: oříznutá část nejde chytit */.reverse().map(o=>({kind:'bed',id:o.b.id}));/* KROK 59 */
  return [...segs,...beds,...boxes];}
const svg=$('plan2d');let drag=null;
// KROK 43: LEHKÝ REŽIM při tažení (díl, deska, výběr) – kolize a pořadí kreslení podle výšky se počítají až po puštění myši
function kbLight(){return !!(drag&&drag.moved&&drag.kind!=='pan')||!!MAIN()?.dragging;}
let kbLightDirty=false; // KROK 46: při tažení se kolize nepřepočítaly – po puštění myši se přepočet vynutí
// výběr objektu a příprava tažení (díl táhne celou dráhu za kořenem, deska sám sebe)
function grab(o,pt,e){
  if(o.kind==='bed'){const b=kbBedById(o.id);if(!b)return;kbBedPointer(b,pt,e);return;}/* KROK 62 */
  if(o.kind==='seg')bedSel.clear();
  if(o.kind==='seg'){if(!(sel?.kind==='seg'&&sel.id===o.id))multi.clear();sel={kind:'seg',id:o.id};const fl=inFloor(o.id),r=fl?baseRootOf(o.id):rootOf(o.id);drag={kind:'seg',root:r,start:pt,orig:{x:r.x,y:r.y},moved:false,cx:e.clientX,cy:e.clientY,floor:fl,alt:!!e.altKey};}
  else{sel={kind:'box',id:o.id};const b=scene.boxes.find(x=>x.id===o.id);$('boxW').value=b.w/10;$('boxD').value=b.d/10;$('boxTop').value=b.top/10;drag={kind:'box',b,start:pt,orig:{x:b.x,y:b.y},moved:false,cx:e.clientX,cy:e.clientY};}
  refresh();}
function svgPoint(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());}
svg.addEventListener('pointerdown',e=>{
  if(bedMode&&e.button===0){e.stopPropagation();e.preventDefault();const t=e.target;if(t.dataset?.bedport!=null){const P=kbDrawBedPorts.list?.[+t.dataset.bedport];if(P&&P.ok)kbBedAttachAt(P);else if(P)toast(__kbL("Červený bod: jiná šířka podloží – navázat lze jen na zelený bod."),true,3500);return;}
    drag={kind:'pan',cx:e.clientX,cy:e.clientY,vx:view.x,vy:view.y,moved:false,click:true,pt:svgPoint(e),bedClick:true};svg.setPointerCapture(e.pointerId);return;}/* KROK 69 */
  if(mode&&mode.kind==='postEdit'&&e.button===0){const t=e.target;if(t.dataset?.pe!=null){e.stopPropagation();e.preventDefault();const q=mode.list?.[+t.dataset.pe];if(!q)return;mode.selD=q.d;mode.selSide=q.side;
      if(q.fixed){toast(__kbL("Tento sloupek nelze posunout ani odebrat (konec, spoj, výjezd, Rondela nebo patro).")+(q.name?' '+q.name:''),true,3500);refresh();return;}
      const sec=peSec();drag={kind:'pe',q,sec,smp:peSamples(sec),cx:e.clientX,cy:e.clientY,moved:false,start:svgPoint(e),d:q.d};svg.setPointerCapture(e.pointerId);refresh();return;}}
  if(!mode&&!e.target.closest?.('#dr-layer,.kb-trk'))return;e.stopPropagation();
  if(e.shiftKey&&e.button===0&&MAIN()?.selectedCount)kbMarqueeSel=true;
  const pt=svgPoint(e);const t=e.target;
  if(e.button===0&&t.dataset.pickbox&&mode&&mode.kind==='pickBox'){mode.onPick(+t.dataset.pickbox);return;}
  if(e.button===0&&t.dataset.edge&&mode&&mode.kind==='board'){const [bid,ei]=t.dataset.edge.split(':').map(Number);boardConnectPick(bid,ei);return;}
  if(e.button===0&&t.dataset.port&&mode&&mode.kind!=='board'){finishPlaceOnPort(t.dataset.port);return;}
  if(e.button!==0&&e.button!==1&&e.button!==2)return;
  if(e.button===1||e.button===2)e.preventDefault();  // potlačí gesta myší doplňků prohlížeče (pravé / prostřední tlačítko)
  svg.setPointerCapture(e.pointerId);
  if(e.button===0&&!mode&&t.dataset.bed){const b=kbBedById(+t.dataset.bed);if(b&&kbBedPickable(b)){const M9=MAIN(),inMulti=bedSel.has(b.id)&&(bedSel.size>1||selSegIds().length>0||!!M9?.selectedCount);if(!e.shiftKey&&!inMulti&&kbPickCycle(pt,e,{kind:'bed',id:b.id}))return;kbBedPointer(b,pt,e);return;}}/* KROK 62, KROK 73: postupný výběr i z podloží */
  if(e.button===0&&!mode&&t.dataset.seg&&e.shiftKey&&sel?.kind==='bed'){sel={kind:'seg',id:+t.dataset.seg};multi.clear();kbMarqueeSel=true;refresh();return;}/* KROK 62: Shift+klik na díl k vybranému podloží */
  if(e.button===0&&!mode&&t.dataset.seg&&e.shiftKey&&sel?.kind==='seg'){const id=+t.dataset.seg;if(id!==sel.id){multi.has(id)?multi.delete(id):multi.add(id);}refresh();return;}
  // POSTUPNÝ VÝBĚR: opakované klepnutí na stejné místo vybírá překrývající se objekty shora dolů
  // klik na popisek (sloupek, zlom…) se chová jako klik na díl pod ním
  if(e.button===0&&!mode&&!e.shiftKey&&(t.dataset.seg||t.tagName==='text')){const ids=selSegIds(),mm=!!document.getElementById('multiMode')?.checked,M0=MAIN();
    if(ids.length||mm&&M0?.selectedCount){kbMarqueeSel=kbMarqueePrev;let hit=objectsAt(pt).find(o=>o.kind==='seg'&&ids.includes(o.id)),added=false;
      if(!hit&&mm){const top=objectsAt(pt).find(o=>o.kind==='seg');if(top){if(sel?.kind==='seg')multi.add(top.id);else sel={kind:'seg',id:top.id};hit=top;added=true;if(M0?.selectedCount)kbMarqueeSel=true;}}
      if(hit&&kbMultiSel()){const M=MAIN(),gids=new Set();const boardsSel=(M?.selectedBoards||[]);boardsSel.forEach(b=>{if(b.groupId)gids.add(b.groupId);});
        const roots=new Set(kbSelRoots());for(const g of gids)groupRoots(g).forEach(r=>roots.add(r));
        if(boardsSel.length)kbMarqueeSel=true;
        drag={kind:'msel',hit:hit.id,mm,added,start:pt,moved:false,cx:e.clientX,cy:e.clientY,roots:[...roots].map(r=>({r,x:r.x,y:r.y})),boards:boardsSel.map(b=>({b,x:b.x,y:b.y})),beds:kbMselBeds(gids)};return;}
      if(added)refresh();kbMarqueeSel=false;}}
  if(e.button===0&&!mode&&(t.dataset.seg||t.dataset.box||t.tagName==='text')&&kbPickCycle(pt,e,null))return;/* KROK 73: společný postupný výběr (díly, podloží, základní desky) */
  if(e.button===0&&!mode&&(t.dataset.seg||t.dataset.box||t.tagName==='text')){const stack=objectsAt(pt);
    if(stack.length){let idx=0;const same=lastPick&&Math.hypot(e.clientX-lastPick.x,e.clientY-lastPick.y)<=7&&lastPick.key===stack.map(o=>o.kind+o.id).join(',');
      if(same){const cur=stack.findIndex(o=>sel&&o.kind===sel.kind&&o.id===sel.id);idx=(cur+1)%stack.length;}
      lastPick={x:e.clientX,y:e.clientY,key:stack.map(o=>o.kind+o.id).join(',')};const o=stack[idx];
      if(stack.length>1)toast(__kbLT("Výběr {0}/{1}: {2} – další klepnutí na stejné místo vybere objekt pod ním.",[idx+1,stack.length,o.kind==='seg'?__kbL("díl #")+o.id+' '+(scene.segs.find(x=>x.id===o.id)?.code||''):o.kind==='bed'?__kbL("podloží")+' P'+o.id:"základní deska "+(scene.boxes.find(x=>x.id===o.id)?.name||'')]),false,3000);
      grab(o,pt,e);return;}
    if(t.dataset.seg||t.dataset.box){grab(t.dataset.seg?{kind:'seg',id:+t.dataset.seg}:{kind:'box',id:+t.dataset.box},pt,e);return;}}
  drag={kind:'pan',cx:e.clientX,cy:e.clientY,vx:view.x,vy:view.y,moved:false,click:e.button===0,pt};
},{capture:true});
svg.addEventListener('pointermove',e=>{
  if(!drag)return;const dxp=e.clientX-drag.cx,dyp=e.clientY-drag.cy;if(!drag.moved&&Math.hypot(dxp,dyp)<4)return;
  if(!drag.moved&&(drag.kind==='seg'||drag.kind==='box'||drag.kind==='msel'||drag.kind==='bed'))pushUndo();if(!drag.moved&&drag.floor&&!drag.root.link)toast(__kbLT("Patro se přesouvá spolu se sestavou pod sebou ({0}).",[sectionOf(drag.root.id)?.name||'#'+drag.root.id]),false,2500);drag.moved=true;
  if(drag.kind==='pe'){const pt=svgPoint(e),n=peNearest(drag.sec,pt,drag.smp);if(!n)return;const d=peSnap(drag.sec,n.d);const gh=document.getElementById('kb-peGhost');if(d==null){if(gh)gh.style.display='none';drag.d=null;return;}drag.d=d;const a=pePosAt(drag.sec,d,drag.q.side,drag.q.off);if(gh&&a){gh.style.display='';gh.setAttribute('cx',a[0]);gh.setAttribute('cy',a[1]);}
    banner(__kbLT("UPRAVIT SLOUPKY: posun o {0} mm",[fmt(d-drag.q.d,0)]));return;}/* KROK 102 */
  if(drag.kind==='pan'){const k=view.w/svg.getBoundingClientRect().width;view.x=drag.vx-dxp*k;view.y=drag.vy-dyp*k;applyView();return;}
  const pt=svgPoint(e),dx=pt.x-drag.start.x,dy=pt.y-drag.start.y;
  if(drag.kind==='msel'){const [sx,sy]=kbMselBedSnap(drag,dx,dy),mx=dx+sx,my=dy+sy;/* KROK 63: přichytávání podloží ve výběru */for(const o of drag.roots){o.r.x=o.x+mx;o.r.y=o.y+my;}for(const o of (drag.beds||[])){o.b.x=o.x+mx;o.b.y=o.y+my;}
    if(drag.boards.length){const M=MAIN();for(const o of drag.boards){o.b.x=o.x+mx;o.b.y=o.y+my;}cacheBoards();M.render();cacheBoards();}}
  else if(drag.kind==='seg'){if(drag.root.att||drag.root.link)return;kbDragSeg(drag,dx,dy);}
  else if(drag.kind==='bed'){drag.b.x=kbGridQ(drag.orig.x+dx);drag.b.y=kbGridQ(drag.orig.y+dy);if(document.getElementById('edgeSnap')?.checked!==false)kbBedSnap(drag.b);}/* KROK 60: rastr + přichytávání z horní lišty */
  else{drag.b.x=Math.round((drag.orig.x+dx)/10)*10;drag.b.y=Math.round((drag.orig.y+dy)/10)*10;}
  refresh();
});
svg.addEventListener('pointerup',e=>{
  const d=drag;drag=null;kbDragEnd(d);if(!d)return;
  if(d.kind==='pe'){if(d.moved&&d.d!=null&&Math.abs(d.d-d.q.d)>=1){pushUndo();peRemove(d.q);peAdd(d.sec,d.d,d.q.items.map(o=>o.side));mode.selD=d.d;refresh();peReport(d.d,d.q.side);}else refresh();
    banner(__kbL("UPRAVIT SLOUPKY: sloupek posunete tažením po dráze · dvojklik na dráhu přidá sloupek · Delete odebere vybraný sloupek · pár nebo jeden sloupek zvolíte ve Vybraném dílu · Esc nebo Enter režim ukončí."));return;}/* KROK 102 */
  if(d.moved&&d.kind!=='pan')setTimeout(()=>refresh(),0); // KROK 43: po tažení plný přepočet (kolize, pořadí)
  // klepnutí bez tažení na díl ve větším výběru: vybere jen tento díl (jako běžné klepnutí)
  if(d.kind==='msel'&&d.bedHit!=null){const M=MAIN();if(!d.moved&&!d.noClickSel){kbBedSelOnly(d.bedHit);if(M?.selectedCount)M.clearSelection();kbMarqueeSel=false;}else kbMarqueeSel=true;refresh();return;}/* KROK 62 */
  if(d.kind==='msel'){const M=MAIN();
    if(!d.moved&&d.mm){// celý výběr: klepnutí přidá díl (už je přidán), klepnutí na vybraný díl ho z výběru odebere
      if(!d.added){if(sel?.id===d.hit){const r=[...multi];sel=r.length?{kind:'seg',id:r[0]}:null;multi=new Set(r.slice(1));}else multi.delete(d.hit);}
      kbMarqueeSel=!!M?.selectedCount&&!!sel;}
    else if(!d.moved){sel={kind:'seg',id:d.hit};multi.clear();bedSel.clear();kbMarqueeSel=false;M?.clearSelection();}
    else if(d.boards.length)kbMarqueeSel=true;refresh();return;}
  if(d.kind==='pan'&&!d.moved&&d.bedClick&&bedMode){kbBedFreePlace(d.pt);return;}/* KROK 69 */
  if(d.kind==='pan'&&!d.moved&&d.click){if(mode&&mode.kind==='ron')placeRondela(d.pt);else if(mode&&mode.kind==='place')placeFree(d.pt);else if(mode&&mode.kind==='dup')kbDupFree(d.pt);else if(!mode){sel=null;multi.clear();bedSel.clear();refresh();}}
});
svg.addEventListener('contextmenu',e=>e.preventDefault());
svg.addEventListener('dblclick',e=>{if(!mode||mode.kind!=='postEdit')return;e.preventDefault();e.stopPropagation();const sec=peSec();if(!sec?.geo)return;const pt=svgPoint(e),n=peNearest(sec,pt,peSamples(sec));
  if(!n||n.dist>Math.max(60,view.w/40)){toast(__kbL("Dvojklik na dráhu vybrané sestavy přidá sloupek."),true);return;}const d=peSnap(sec,n.d);if(d==null){toast(__kbL("Na sklonu stojí sloupek jen tam, kde výška dráhy odpovídá standardnímu sloupku (v režimu Expert kdekoli s podložkami)."),true,4500);return;}
  const side=peSingle?peSideAt(sec,d,pt):0;if((mode.list||peList()).some(o=>Math.abs(o.d-d)<20&&(!side||o.items.some(it=>it.side===side)))){toast(__kbL("Na tomto místě už sloupek je."),true);return;}
  pushUndo();peAdd(sec,d,side?[side]:null);mode.selD=d;mode.selSide=side;refresh();peReport(d,side);},{capture:true});/* KROK 102 */
svg.addEventListener('pointermove',e=>{if(!bedMode)return;const t=e.target;const P=t?.dataset?.bedport!=null?kbDrawBedPorts.list?.[+t.dataset.bedport]:null;kbBedGhost(P&&P.ok?P:null);});/* KROK 69: náhled navázaného kusu */
// Gesta myší (doplňky prohlížeče) se spouštějí tažením pravým tlačítkem: ve výkresu i ve 3D je potlačíme –
// výchozí akci myši zrušíme už ve fázi zachycení a zastavíme její šíření mimo kreslicí plochu.
for(const ev of ['mousedown','mouseup','mousemove']){$('stage').addEventListener(ev,e=>{if(e.buttons&2||e.button===2||e.buttons&4||e.button===1){e.preventDefault();}},{capture:true});}
$('stage').addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();},{capture:true});
function zoomAt(f,px,py){const nw=Math.max(200,Math.min(60000,view.w*f));if(px==null){px=view.x+view.w/2;py=view.y+view.h/2;}view.x=px-(px-view.x)*nw/view.w;view.y=py-(py-view.y)*nw/view.w;view.w=nw;applyView();}
svg.addEventListener('wheel',e=>{e.preventDefault();const p=svgPoint(e),f=Math.exp(Math.max(-0.5,Math.min(0.5,e.deltaY*(e.deltaMode===1?0.05:0.0015))));zoomAt(f,p.x,p.y);},{passive:false});
function zoomStep(dir){if($('stage').classList.contains('is-3d')){cam.zoom=Math.max(0.2,Math.min(12,cam.zoom*(dir>0?1.25:0.8)));draw3D();applyView();}else zoomAt(dir>0?0.8:1.25);}
$('tbZoomIn').onclick=()=>zoomStep(1);$('tbZoomOut').onclick=()=>zoomStep(-1);
function fit(){
  const pts=[];scene.boxes.forEach(b=>pts.push([b.x,b.y],[b.x+b.w,b.y+b.d]));if(result)for(const gm of result.pose.values())pts.push(...T.outline(gm).poly);
  if(!pts.length){view={x:-500,y:-800,w:3000,h:1800};applyView();return;}
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const r=svg.getBoundingClientRect(),ar=r.width/Math.max(1,r.height),pad=150;let w=maxX-minX+2*pad,h=maxY-minY+2*pad;if(w/h<ar)w=h*ar;
  view={x:(minX+maxX)/2-w/2,y:(minY+maxY)/2-w/ar/2,w,h:w/ar};applyView();
}
$('tbFit').onclick=()=>{fit();if($('stage').classList.contains('is-3d')){Object.assign(cam,{zoom:1,px:0,py:0});draw3D();applyView();}};
new ResizeObserver(()=>{applyView();if($('stage').classList.contains('is-3d'))draw3D();}).observe($('stage'));
document.addEventListener('keydown',e=>{
  if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||document.querySelector('dialog[open]'))return;
  if(mode&&mode.kind==='postEdit'&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();peDelete();return;}
  if(mode&&mode.kind==='postEdit'&&e.key==='Enter'){e.preventDefault();endMode();refresh();return;}/* KROK 102 */
  if(e.key==='Escape'&&(mode||hl||colHl)){e.preventDefault();hl=null;colHl=null;document.querySelectorAll('.hl-on').forEach(x=>x.classList.remove('hl-on'));if(mode)endMode();refresh();}
  else if(bedMode&&(e.key==='Escape'||e.key==='Enter'||e.key==='f'||e.key==='F')&&!/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName||'')){e.preventDefault();if(e.key==='Escape')kbBedModeEnd();else if(e.key==='Enter')kbBedNext();else{kbBedUI.fl=!kbBedUI.fl;kbBedRender();toast(kbBedUI.fl?__kbL("Oblouk doprava"):__kbL("Oblouk doleva"),false,1500);}}/* KROK 69 */
  else if(e.key==='Enter'&&mode&&prefPort){e.preventDefault();finishPlaceOnPort(prefPort.seg+':'+prefPort.port);}
  else if((e.key==='Delete'||e.key==='Backspace')&&sel){if(e.defaultPrevented)return;e.preventDefault();deleteSel();}

  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='d'&&sel){e.preventDefault();if(sel.kind==='bed'||bedSel.size)kbOpDup();else if(sel.kind==='seg'&&e.shiftKey)kbDupStart();else duplicateSel();}
  else if(e.key.toLowerCase()==='r'&&selSeg())rotateSection(e.shiftKey?-15:15);
  else if(e.key.toLowerCase()==='f'&&selSeg())$('tbFlip').click();
  else if(e.key.toLowerCase()==='f'&&!bedMode&&kbBedFlipList().length)kbBedFlipSel();/* KROK 73 */
  else if(e.key==='+'||e.key==='=')zoomStep(1);
  else if(e.key==='-'||e.key==='_')zoomStep(-1);
});

/* ---------- 3D ---------- */
const cam={yaw:-0.7,pitch:0.65,zoom:1,px:0,py:0};
function cuboid(pts,lo,hi,color,faces){
  const top=pts.map(p=>[p[0],p[1],hi]),bot=pts.map(p=>[p[0],p[1],lo]);
  faces.push({p:top,c:shade(color,0)},{p:bot,c:shade(color,-60)});
  pts.forEach((_,i)=>{const j=(i+1)%pts.length;faces.push({p:[top[i],top[j],bot[j],bot[i]],c:shade(color,-30)});});
}
function shade(hex,a){const n=parseInt(hex.slice(1),16);const c=[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,v+a)));return c;}
function draw3D(){
  const cv=$('view3d'),r=cv.getBoundingClientRect(),W=Math.max(1,Math.round(r.width)),H=Math.max(1,Math.round(r.height));cv.width=W;cv.height=H;
  const ctx=cv.getContext('2d'),img=ctx.createImageData(W,H);img.data.fill(255);const depth=new Float64Array(W*H).fill(-Infinity);
  const faces=[];
  const tag=(n0,o)=>{for(let i=n0;i<faces.length;i++)faces[i].o=o;};
  scene.boxes.forEach(b=>{const n0=faces.length;cuboid([[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.d],[b.x,b.y+b.d]],b.top-b.thick,b.top,'#d5dae1',faces);tag(n0,{kind:'box',id:b.id});});
  if(result){
    for(const gm of result.pose.values()){const n0=faces.length;const o=T.outline(gm);const n=o.pieces.length;
      if(gm.plate){const P3=gm.plate.poly.map((q,k)=>[q[0],q[1],gm.plate.z[k]]),H=gm.part.height,dn=q=>[q[0],q[1],q[2]-H],col=segColor(gm); // KROK 31: deska z DXF
        for(const [a,b,c] of gm.plate.tris){faces.push({p:[P3[a],P3[b],P3[c]],c:shade(col,0)},{p:[dn(P3[a]),dn(P3[b]),dn(P3[c])],c:shade(col,-60)});}
        P3.forEach((q,k)=>{const r=P3[(k+1)%P3.length];faces.push({p:[q,r,dn(r),dn(q)],c:shade(col,-30)});});tag(n0,{kind:'seg',id:gm.s.id});continue;}
      o.pieces.forEach((pc,i)=>{const z1=T.zAt(gm,gm.g.L*i/n),z2=T.zAt(gm,gm.g.L*(i+1)/n);
      const col=gm.s.cut?.piece?COLOR_CUT:COLORS[gm.part.typ]||'#dddddd';const top=[[pc[0][0],pc[0][1],z1],[pc[1][0],pc[1][1],z2],[pc[2][0],pc[2][1],z2],[pc[3][0],pc[3][1],z1]];
      const bot=top.map(p=>[p[0],p[1],p[2]-gm.part.height]);faces.push({p:top,c:shade(col,0)},{p:bot,c:shade(col,-60)});
      top.forEach((_,k)=>{const j=(k+1)%4;faces.push({p:[top[k],top[j],bot[j],bot[k]],c:shade(col,-30)});});});tag(n0,{kind:'seg',id:gm.s.id});}
    const P=result.P;
    for(const c of kbCols()){if(!c.box)continue;const n0=faces.length,col=c.error?'#e24a32':'#5b6b7a';
      if(c.shortened){cuboid(c.post,c.low,c.top,col,faces);tag(n0,{kind:'col',c});continue;}
      cuboid(c.foot,c.box.top,c.box.top+P.patka_vyska,'#9aa3ae',faces);if(c.zEnd&&!c.error){const cap=Math.min(12,c.top-c.box.top-P.patka_vyska);cuboid(c.post,c.box.top+P.patka_vyska,c.top-cap,col,faces);cuboid(c.post,c.top-cap,c.top,'#0f9d8f',faces);}else cuboid(c.post,c.box.top+P.patka_vyska,c.top,col,faces);tag(n0,{kind:'col',c});}
  }
  if(!faces.length){ctx.putImageData(img,0,0);return;}
  const all=faces.flatMap(f=>f.p);const mn=[0,1,2].map(i=>Math.min(...all.map(p=>p[i]))),mx=[0,1,2].map(i=>Math.max(...all.map(p=>p[i])));
  const ctr=mn.map((v,i)=>(v+mx[i])/2),rad=Math.max(1,Math.hypot(...mn.map((v,i)=>mx[i]-v))/2),sc=Math.max(1,Math.min(W,H)-60)/(2*rad)*cam.zoom;
  const proj=p=>{const x=p[0]-ctr[0],y=p[1]-ctr[1],z=p[2]-ctr[2];const u=Math.cos(cam.yaw)*x-Math.sin(cam.yaw)*y,v=Math.sin(cam.yaw)*x+Math.cos(cam.yaw)*y;
    return {x:W/2+cam.px+u*sc,y:H/2+cam.py+(v*Math.sin(cam.pitch)-z*Math.cos(cam.pitch))*sc,d:v*Math.cos(cam.pitch)+z*Math.sin(cam.pitch)};};
  // pozn.: osa y půdorysu míří „dolů“, v 3D proto pohled zespodu obrácený – kompenzace znaménkem v
  const tri=(a,b,c,col)=>{const den=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);if(Math.abs(den)<1e-9)return;
    const x0=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),x1=Math.min(W-1,Math.ceil(Math.max(a.x,b.x,c.x))),y0=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y))),y1=Math.min(H-1,Math.ceil(Math.max(a.y,b.y,c.y)));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((b.y-c.y)*(x+.5-c.x)+(c.x-b.x)*(y+.5-c.y))/den,v=((c.y-a.y)*(x+.5-c.x)+(a.x-c.x)*(y+.5-c.y))/den,w=1-u-v;
      if(u<0||v<0||w<0)continue;const d=u*a.d+v*b.d+w*c.d,i=y*W+x;if(d>depth[i]){depth[i]=d;img.data[i*4]=col[0];img.data[i*4+1]=col[1];img.data[i*4+2]=col[2];}}};
  // výběr a zvýraznění jako ve 2D: vybraný díl červeně, jeho sestava fialově, hlášení z Kontrol oranžově, sloupky modře
  const selId=sel?.kind==='seg'?sel.id:null,secIds=new Set((selId!=null&&sectionOf(selId)?.ids)||[]);
  const mix=(c,t,a)=>c.map((v,i)=>Math.round(v*(1-a)+t[i]*a));
  const tintOf=o=>{if(!o)return null;if(o.kind==='seg'){const id=o.id;return id===selId||multi.has(id)?[[200,20,20],0.6]:hl?.segs?.has?.(id)?[[245,158,11],0.5]:secIds.has(id)?[[124,58,237],0.15]:null;}
    if(o.kind==='box')return sel?.kind==='box'&&sel.id===o.id?[[21,112,239],0.25]:null;
    if(o.kind==='col')return colHl?.keys.has(colPk(o.c))?[[21,112,239],0.7]:null;return null;};
  for(const f of faces){const t=tintOf(f.o);if(t)f.c=mix(f.c,t[0],t[1]);}
  const pick=[];
  for(const f of faces){const pp=f.p.map(proj);pick.push({pp,o:f.o});for(let i=1;i<pp.length-1;i++)tri(pp[0],pp[i],pp[i+1],f.c);}
  last3D={W,H,faces:pick};
  ctx.putImageData(img,0,0);
}
$('tb3D').onclick=()=>{const on=!$('stage').classList.contains('is-3d');$('stage').classList.toggle('is-3d',on);$('tb3D').setAttribute('aria-pressed',String(on));$('tb3D').textContent=on?'2D':'3D';
  if(on&&mode){endMode();refresh();}else{lock3D();renderPalette();}if(on)draw3D();applyView();};
// ve 3D nejsou příkazy, které čekají na klepnutí na volný konec nebo hranu desky (KAM, Napojit k desce, Připojit k, výběr desky, umístění Rondely)
const LOCK3D=['segAdd','ronAdd','tbAttach','tbBoard','selBoard','asmBoards','najPick'];
function lock3D(){const on=$('stage').classList.contains('is-3d');
  for(const id of LOCK3D){const b=$(id);if(!b)continue;if(b.dataset.t0==null)b.dataset.t0=b.title||'';
    if(on){if(!b.classList.contains('off3d')){b.dataset.d0=b.disabled?'1':'';b.classList.add('off3d');}b.disabled=true;b.title=(b.dataset.t0?b.dataset.t0+' – ':'')+__kbL("jen ve 2D pohledu");}
    else if(b.classList.contains('off3d')){b.classList.remove('off3d');b.title=b.dataset.t0;b.disabled=['tbAttach','tbBoard'].includes(id)?!selSeg():b.dataset.d0==='1';}}}
// VÝBĚR VE 3D: objekty pod kurzorem seřazené od nejbližšího (opakované klepnutí na stejné místo vybere objekt za ním)
let last3D=null,lastPick3=null;
function hits3D(x,y){if(!last3D)return [];const best=new Map();
  for(const f of last3D.faces){if(!f.o||(f.o.kind==='box'&&scene.boxLock))continue;const pp=f.pp;
    for(let i=1;i<pp.length-1;i++){const a=pp[0],b=pp[i],c=pp[i+1],den=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);if(Math.abs(den)<1e-9)continue;
      const u=((b.y-c.y)*(x-c.x)+(c.x-b.x)*(y-c.y))/den,v=((c.y-a.y)*(x-c.x)+(a.x-c.x)*(y-c.y))/den,w=1-u-v;if(u<-1e-6||v<-1e-6||w<-1e-6)continue;
      const d=u*a.d+v*b.d+w*c.d,k=f.o.kind==='col'?'col'+colPk(f.o.c):f.o.kind+f.o.id;const e=best.get(k);if(!e||d>e.d)best.set(k,{d,o:f.o,k});}}
  return [...best.values()].sort((a,b)=>b.d-a.d);}
function pick3D(e,cv){const r=cv.getBoundingClientRect(),stack=hits3D(e.clientX-r.left,e.clientY-r.top);
  if(!stack.length){if(!mode){sel=null;multi.clear();colHl=null;refresh();}return;}
  const key=stack.map(h=>h.k).join(','),same=lastPick3&&Math.hypot(e.clientX-lastPick3.x,e.clientY-lastPick3.y)<=7&&lastPick3.key===key;
  const idx=same?(lastPick3.idx+1)%stack.length:0;lastPick3={x:e.clientX,y:e.clientY,key,idx};const o=stack[idx].o;
  const nm=o.kind==='seg'?__kbL("díl #")+o.id+' '+(scene.segs.find(x=>x.id===o.id)?.code||''):o.kind==='box'?"základní deska "+(scene.boxes.find(x=>x.id===o.id)?.name||''):__kbL("sloupek ")+(o.c.error?__kbL("(chyba)"):o.c.base+(o.c.sr?' + '+o.c.sr+'× SR':''));
  if(o.kind==='seg'){if(e.shiftKey&&sel?.kind==='seg'){if(o.id!==sel.id)multi.has(o.id)?multi.delete(o.id):multi.add(o.id);}else{if(!(sel?.kind==='seg'&&sel.id===o.id))multi.clear();sel={kind:'seg',id:o.id};}colHl=null;}
  else if(o.kind==='box'){sel={kind:'box',id:o.id};multi.clear();colHl=null;const b=scene.boxes.find(x=>x.id===o.id);$('boxW').value=b.w/10;$('boxD').value=b.d/10;$('boxTop').value=b.top/10;}
  else{const it=o.c.items.reduce((a,b)=>b.zTop>a.zTop?b:a),sid=it.seg??it.section;sel={kind:'seg',id:sid};multi.clear();const pk=colPk(o.c);colHl={sec:sectionOf(sid)?.root,row:pk,keys:new Set([pk])};}
  if(stack.length>1)toast(__kbLT("Výběr {0}/{1}: {2} – další klepnutí na stejné místo vybere objekt za ním.",[idx+1,stack.length,nm]),false,3000);
  refresh();}
{let o=null;const cv=$('view3d');cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('pointerdown',e=>{e.preventDefault();o={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,moved:false,btn:e.button,pan:e.shiftKey&&e.button!==0||e.button===2||e.button===1};cv.setPointerCapture(e.pointerId);});
 cv.addEventListener('pointermove',e=>{if(!o)return;if(!o.moved&&Math.hypot(e.clientX-o.x0,e.clientY-o.y0)<4)return;o.moved=true;const dx=e.clientX-o.x,dy=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY;if(o.pan){cam.px+=dx;cam.py+=dy;}else{cam.yaw-=dx*0.008; /* KROK 41: CAD směr otáčení */cam.pitch=Math.max(-1.4,Math.min(1.55,cam.pitch+dy*0.006));}draw3D();});
 cv.addEventListener('pointerup',e=>{const d=o;o=null;if(d&&!d.moved&&d.btn===0)pick3D(e,cv);});cv.addEventListener('wheel',e=>{e.preventDefault();cam.zoom=Math.max(0.2,Math.min(12,cam.zoom*Math.exp(-e.deltaY*0.001)));draw3D();applyView();},{passive:false});}

/* ---------- výkaz ---------- */
let lastBill=null;
/* KROK 98: měna podle jazyka – CZK jen v češtině, jinak EUR */
function kbCur(){return __kbLocale()==='cs-CZ'?'CZK':'EUR';}
function kbCurSuffix(){return kbCur()==='CZK'?__kbL(" Kč"):' €';}
function money(v){return v==null?'—':v.toLocaleString(__kbLocale(),{style:'currency',currency:kbCur()});}
$('billOpen').onclick=()=>{
  if(!result){toast(__kbL("Nejdřív načtěte data."),true);return;}
  const b=T.bill(scene,data.parts,data.byCode,result,data.prices,kbCur());lastBill=b;
  $('billRows').replaceChildren(...b.rows.map(r=>{const tr=document.createElement('tr');tr.innerHTML=`<td>${r.code}</td><td>${r.name}${r.note?`<div class="hint${r.adjusted?' bill-adj':''}">${r.note}</div>`:''}</td><td class="num">${r.used}</td><td class="num">${r.pack}</td><td class="num">${r.packs}</td><td class="num">${r.spare}</td><td class="num">${money(r.price)}</td><td class="num">${money(r.total)}</td>`;return tr;}));
  const errs=result.columns.filter(c=>c.error).length;
  $('billNote').textContent=[b.sets?__kbLT("Použito {0}× sada S1–S12 (cenově výhodnější).",[b.sets]):'',errs?__kbLT("⚠ {0} sloupků nelze sestavit – ve výkazu chybí.",[errs]):'',...scene.boxes.filter(x=>x.shim).map(x=>__kbLT("Podložky pod SA sloupky základní desky {0}: {1} pod každý sloupek (základní deska výš o {2} mm; podložky zatím nejsou v databázi).",[x.name,[x.shim.b?`${x.shim.b}× 5 mm`:'',x.shim.a?`${x.shim.a}× 3 mm`:''].filter(Boolean).join(' + '),x.shim.t])),scene.segs.some(x=>x.glued)?__kbL("Sestava se slepenými spoji (začátek výjezdu bez sloupku): po sestavení celou dráhu důkladně slepit."):'',b.missing.length?__kbL("Chybí v databázi: ")+b.missing.join(', '):'',b.incomplete?__kbL("Některé ceny chybí; celková cena je neúplná."):'',__kbL("Testovací ceny položek TEST-… jsou vymyšlené.")].filter(Boolean).join(' ');
  $('billTotal').textContent=__kbL("Celkem: ")+money(b.total)+(b.incomplete?__kbL(" (neúplné)"):'');$('billDialog').showModal();};
$('billClose').onclick=$('billOk').onclick=()=>$('billDialog').close();
$('billCsv').onclick=()=>{if(!lastBill)return;const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';const n=v=>v==null?'':String(v).replace('.',__kbDec());
  const lines=[['katalogove_cislo','nazev','pouzito_ks','ks_v_baleni','baleni','zbyva_ks','cena_baleni_'+kbCur(),'cena_celkem_'+kbCur(),'poznamka'].join(';'),...lastBill.rows.map(r=>[q(r.code),q(r.name),r.used,r.pack,r.packs,r.spare,n(r.price),n(r.total),q(r.note)].join(';'))];
  const url=URL.createObjectURL(new Blob(['﻿'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='itrack_drahy_test_vykaz.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);};

/* ---------- uložení scény ---------- */
$('tbSave').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({format:'itrack-drahy-test',version:1,scene})],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='drahy_test_scena.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);};
$('tbLoad').onclick=()=>$('sceneFile').click();
$('sceneFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const o=JSON.parse(await f.text());if(o.format!=='itrack-drahy-test')throw Error(__kbL("Neznámý formát"));pushUndo();scene=o.scene;kbSegHi=-1;sel=null;fillScales();fillParts();refresh();fit();}catch(err){toast(__kbL("Scénu nelze načíst: ")+err.message,true);}e.target.value='';};

$('tbNew').onclick=()=>{if((scene.segs.length||scene.boxes.length)&&!confirm(__kbL("Začít novou prázdnou scénu? Aktuální scénu lze vrátit tlačítkem Zpět.")))return;pushUndo();const sc=scene.scale;kbSegHi=-1;scene=T.createScene();scene.scale=sc;sel=null;endMode();prefPort=null;scene.boxes.push({id:scene.nextId++,name:'K1',x:-200,y:-400,w:2400,d:1200,top:0,thick:60});refresh();fit();};

function restoreStored(){try{const o=JSON.parse(localStorage.getItem(STORE_KEY)||'null');if(o&&o.format==='itrack-drahy-test'&&o.scene&&(o.scene.segs?.length||o.scene.boxes?.length)){scene=o.scene;kbSegHi=-1;return o.saved;}}catch(e){}return null;}


/* ---------- HOTOVÁ RONDELA přímo ve scéně ----------
   Okno „Vložit Rondelu“: měřítko scény, 1/2kolejná, poloměr a základní kruh (1 / 1,5 otáčky) z databáze Rondel, nástavbové
   kruhy (nejvýš 15, nad 10 vtipné upozornění), směr ↻ / ↺. Rondela se skládá ze skutečných dílů (nájezd, oblouky, výjezd)
   s příznakem ron – jde o hotový výrobek: díly a sloupky kruhu se nemění, volný je jen výjezd (náklon podle pravidla 1 %).
   Ve výkazu je Rondela jako výrobky (základní kruh + n× nástavbový kruh), balení obsahuje všechny díly i sloupky. */
// koncovka Z u dílu: kolik sloupků díl nese (all) a u kolika je nejvyšší dráhou (top) – jen tam koncovka sedí
function zEndInfo(id){let all=0,top=0;if(!result)return {all,top};
  for(const c of result.columns){if(!c.items.some(p=>(p.carry||[p.seg]).includes(id)))continue;all++;const t=c.items.reduce((a,b)=>b.zTop>a.zTop?b:a);if((t.carry||[t.seg]).includes(id))top++;}
  return {all,top};}
const RON_MAX_EXT=15,RON_JOKE_EXT=10;
const ronKey=c=>`${c.Rin.toFixed(1)}/${c.Rout.toFixed(1)}`;
const ronRLabel=c=>{const m=/R=([\d.\/]+)/.exec(c.name||'');return 'R '+(m?m[1].split('/').map(v=>fmt(Number(v),1).replace(/,0$/,'')).join(' / '):fmt((c.Rin+c.Rout)/2,1))+' mm';};
function ronParts(base){if(!base)return {error:__kbL("Rondela není v databázi.")};const sc=base.scale,tr=base.tracks,P=data.params[sc];
  const ok=p=>p.scale===sc&&T.trackCount(p)===tr;
  const arcs=data.parts.filter(p=>p.typ==='segment_obl'&&ok(p)&&p.shape!=='dxf'&&Math.abs(p.Rin-base.Rin)<=1.5&&Math.abs(p.Rout-base.Rout)<=1.5);
  const pref=String(base.code).toLowerCase().replace(/r[35]a?$/,'');
  const arc=arcs.find(p=>p.code.toLowerCase()===pref)||arcs.filter(p=>360%p.angle===0).sort((a,b)=>b.angle-a.angle)[0];
  const naj=data.parts.find(p=>p.typ==='segment_naj'&&ok(p)),vyj=data.parts.find(p=>p.typ==='segment_vyj'&&ok(p));
  const miss=[!P&&__kbL("parametry měřítka"),!arc&&__kbL("oblouk tohoto poloměru"),!naj&&__kbL("nájezd"),!vyj&&__kbL("výjezd")].filter(Boolean);
  if(miss.length)return {error:__kbLT("V databázi dílů chybí {0} ({1}, {2}kolejné).",[miss.join(', '),sc,tr])};
  return {P,arc,naj,vyj};}
function ronSpecs(cfg){const pr=ronParts(cfg.base);if(pr.error)return pr;
  const total=cfg.base.turns+cfg.n,N=Math.round(total*360/pr.arc.angle);
  if(Math.abs(N*pr.arc.angle-total*360)>1e-6)return {error:__kbLT("Oblouk {0} ({1}°) nedělí {2} otáčky beze zbytku.",[pr.arc.code,pr.arc.angle,fmt(total,1)])};
  const L=T.localGeom(pr.arc,false).L,grade=Math.round((pr.P.h*pr.arc.angle/360)/L*100*1e6)/1e6;
  return {...pr,N,total,flipped:cfg.hand>0,grade};}
function ronMark(id,cfg){return {id,base:cfg.base.code,baseName:cfg.base.name,ext:cfg.n?cfg.ext?.code:null,extName:cfg.n?cfg.ext?.name:null,n:cfg.n,turns:cfg.base.turns,hand:cfg.hand,scale:cfg.base.scale,tracks:cfg.base.tracks};}
// oblouky kruhu za nájezdem naj (vrací poslední oblouk)
function ronArcs(naj,sp,mark){let prev=naj;for(let i=0;i<sp.N;i++){const a={id:scene.nextId++,code:sp.arc.code,flipped:sp.flipped,att:{to:prev.id,toPort:'e',my:'s',side:0},ron:{...mark}};if(i===0)a.grade=sp.grade;scene.segs.push(a);prev=a;}return prev;}
const ronSegs=id=>scene.segs.filter(x=>x.ron&&x.ron.id===id);
const ronOfSec=sec=>sec?sec.ids.map(id=>scene.segs.find(q=>q.id===id)).find(x=>x?.ron)?.ron||null:null;
function ronCenter(id){const a=ronSegs(id).map(x=>result.pose.get(x.id)).find(g=>g?.part.typ==='segment_obl');if(!a)return null;
  const P3=[0,a.g.L/2,a.g.L].map(t=>{const q=a.g.at(t);return a.toW(q.x,q.y);}),[A,B,C]=P3;
  const d=2*(A[0]*(B[1]-C[1])+B[0]*(C[1]-A[1])+C[0]*(A[1]-B[1]));if(Math.abs(d)<1e-9)return null;
  const s2=p=>p[0]*p[0]+p[1]*p[1];
  return [(s2(A)*(B[1]-C[1])+s2(B)*(C[1]-A[1])+s2(C)*(A[1]-B[1]))/d,(s2(A)*(C[0]-B[0])+s2(B)*(A[0]-C[0])+s2(C)*(B[0]-A[0]))/d];}
function placeRondela(pt){const cfg=mode.cfg,sp=ronSpecs(cfg);if(sp.error){toast(sp.error,true,6000);return;}
  const box=boxBelow(pt);if(!box){toast(__kbL("Rondela musí stát na základní desce – klikněte do základní desky."),true,5000);return;}
  pushUndo();const id=scene.nextId,mark=ronMark(id,cfg);
  const naj={id:scene.nextId++,code:sp.naj.code,att:null,x:pt.x,y:pt.y,h:0,z:box.top,ron:{...mark}};scene.segs.push(naj);
  const last=ronArcs(naj,sp,mark);scene.segs.push({id:scene.nextId++,code:sp.vyj.code,att:{to:last.id,toPort:'e',my:'s',side:0},ron:{...mark}});
  endMode();refresh();const c=ronCenter(id);if(c){naj.x+=pt.x-c[0];naj.y+=pt.y-c[1];}
  sel={kind:'seg',id:naj.id};multi.clear();refresh();
  toast(__kbLT("Rondela vložena ({0}{1}). Otočíte ji klávesou R nebo v panelu, posunete tažením. Volný je jen výjezd.",[mark.base,mark.n?` + ${mark.n}× ${mark.ext}`:'']),false,7000);}
function ronApply(id,cfg){const sp=ronSpecs(cfg);if(sp.error){toast(sp.error,true,6000);return false;}
  const segs=ronSegs(id),naj=segs.find(x=>data.byCode.get(x.code)?.typ==='segment_naj'),vyj=segs.find(x=>data.byCode.get(x.code)?.typ==='segment_vyj');if(!naj||!vyj)return false;
  pushUndo();const arcIds=new Set(segs.filter(x=>x!==naj&&x!==vyj).map(x=>x.id));
  const sw=segs.filter(x=>arcIds.has(x.id)).map((x,i)=>x.ronSw?{i,code:x.code}:null).filter(Boolean); // KROK 33: segmenty s odbočkou zůstanou na svých místech
  scene.segs=scene.segs.filter(x=>!arcIds.has(x.id));const mark=ronMark(id,cfg);
  naj.code=sp.naj.code;naj.ron={...mark};const last=ronArcs(naj,sp,mark);vyj.code=sp.vyj.code;vyj.att={to:last.id,toPort:'e',my:'s',side:0};vyj.ron={...mark};
  if(sw.length){const arcs=ronSegs(id).filter(x=>x!==naj&&x!==vyj),ok=ronTurnouts(sp.arc).map(p=>p.code);let lost=0;
    for(const w of sw){const a=arcs[w.i];if(a&&ok.includes(w.code)){a.ronSw=a.code;a.code=w.code;}else lost++;}
    if(lost)toast(__kbLT("Segmenty s odbočkou, které se do upravené Rondely nevejdou, byly odebrány ({0}).",[lost]),true,7000);}
  refresh();return true;}
function ronExplode(id){const segs=ronSegs(id);if(!segs.length)return;pushUndo();
  for(const x of segs){delete x.ron;if(data.byCode.get(x.code)?.typ==='segment_obl'){x.jointPosts=true;x.ronPat={on:true};}}{const n=segs.find(x=>data.byCode.get(x.code)?.typ==='segment_naj');if(n)n.ownRondela=true;}
  refresh();toast(__kbL("Rondela rozložena na jednotlivé díly – ve výkazu jsou teď segmenty a sloupky zvlášť. Zpět vrátí hotovou Rondelu."),false,7000);}
// ruční kruh za nájezdem → hotová Rondela na stejném místě (díly za výjezdem zůstanou připojené)
function ronReplace(sec,h){
  if(h.next!=null&&h.nextTyp!=='segment_vyj'){toast(__kbL("Za kruhem pokračuje jiný díl než výjezd – hotová Rondela končí výjezdem. Rozdělte sestavu za kruhem, nebo díl za kruhem odeberte."),true,8000);return;}
  let chain=sec.chain;if(result.pose.get(chain[chain.length-1].id)?.part.typ==='segment_naj')chain=[...chain].reverse();
  const naj=scene.segs.find(x=>x.id===chain[0].id),arcIds=new Set(chain.slice(1,1+h.arcs).map(c=>c.id)),vyj=h.nextTyp==='segment_vyj'?scene.segs.find(x=>x.id===h.next):null;
  const cfg={base:h.base,ext:h.ext,n:h.nExt,hand:h.hand},sp=ronSpecs(cfg);if(sp.error){toast(sp.error,true,6000);return;}
  pushUndo();for(const c of scene.segs)if(c.att&&(arcIds.has(c.att.to)||(c===naj)))poseToRoot(c);if(naj.att)poseToRoot(naj);
  if(vyj&&vyj.att)poseToRoot(vyj);
  scene.segs=scene.segs.filter(x=>!arcIds.has(x.id));scene.breaks=(scene.breaks||[]).filter(([a,b])=>!arcIds.has(a)&&!arcIds.has(b));
  const id=naj.id,mark=ronMark(id,cfg);naj.code=sp.naj.code;naj.ron={...mark};delete naj.ownRondela;delete naj.jointPosts;
  const last=ronArcs(naj,sp,mark);
  if(vyj){vyj.code=sp.vyj.code;vyj.att={to:last.id,toPort:'e',my:'s',side:0};delete vyj.x;delete vyj.y;delete vyj.h;delete vyj.z;delete vyj.grade;delete vyj.jointPosts;vyj.ron={...mark};}
  else scene.segs.push({id:scene.nextId++,code:sp.vyj.code,att:{to:last.id,toPort:'e',my:'s',side:0},ron:{...mark}});
  sel={kind:'seg',id:naj.id};multi.clear();refresh();toast(__kbLT("Nahrazeno hotovou Rondelou {0}{1}.",[mark.base,mark.n?` + ${mark.n}× ${mark.ext}`:'']),false,6000);}
// KROK 33: obloukový segment hotové Rondely ↔ segment s odbočkou se stejným poloměrem a úhlem (odbočka vždy ven z kruhu)
function ronTurnouts(arc){if(!arc||arc.typ!=='segment_obl')return [];
  return data.parts.filter(p=>p.typ==='segment_obl'&&p.shape==='dxf'&&p.dxf&&p.scale===arc.scale&&T.trackCount(p)===T.trackCount(arc)&&Math.abs(p.Rin-arc.Rin)<=1.5&&Math.abs(p.Rout-arc.Rout)<=1.5&&Math.abs(p.angle-arc.angle)<1e-6);}
function ronChain(rid){const segs=ronSegs(rid),ids=new Set(segs.map(x=>x.id)),out=[];let cur=segs.find(x=>!x.att||!ids.has(x.att.to));const seen=new Set();
  while(cur&&!seen.has(cur.id)){seen.add(cur.id);out.push(cur);cur=segs.find(x=>x.att&&x.att.to===cur.id&&!seen.has(x.id));}for(const x of segs)if(!seen.has(x.id))out.push(x);return out;}
function ronNextArc(id){const x=scene.segs.find(q=>q.id===id);if(!x?.ron)return null;const ch=ronChain(x.ron.id),i=ch.findIndex(q=>q.id===id);
  for(let j=i+1;j<ch.length;j++){const q=ch[j],pt=data.byCode.get(q.code);if(!q.ronSw&&pt?.typ==='segment_obl'&&pt.shape!=='dxf'&&ronTurnouts(pt).some(t=>t.code===x.code))return q;}return null;}
function ronSwapNext(id){const x=scene.segs.find(q=>q.id===id),q=ronNextArc(id);if(!x||!q)return;ronSwap(q.id,x.code);sel={kind:'seg',id:q.id};multi.clear();refresh();}
function ronSwap(id,code){const x=scene.segs.find(q=>q.id===id);if(!x?.ron)return;pushUndo();
  if(code){if(!x.ronSw)x.ronSw=x.code;x.code=code;}else if(x.ronSw){x.code=x.ronSw;delete x.ronSw;}
  refresh();toast(code?__kbLT("Vyměněno za {0} – ve výkazu dílů navíc k Rondele.",[code]):__kbL("Obloukový segment vrácen."),false,5000);}
function ronGuard(s,allowExit){if(!s?.ron)return false;if(allowExit&&data.byCode.get(s.code)?.typ==='segment_vyj')return false;
  toast(__kbL("Díl patří k hotové Rondele – díly i sloupky kruhu se nemění. Parametry změníte v panelu (Upravit Rondelu), případně Rondelu rozložte na díly."),true,6500);return true;}
// okno
let ronCtx=null,ronJokeOk=false;
/* KROK 105: měřítko Rondely – výběr v okně; předvolené je hlavní měřítko (při „Vše“ naposledy použité), u úpravy pevné */
const RON_SC_ORDER=['H0','TT','N','Märklin'];
function ronScales(){return [...new Set((data.rondelas||[]).map(c=>c.scale))].sort((a,b)=>(RON_SC_ORDER.indexOf(a)+1||9)-(RON_SC_ORDER.indexOf(b)+1||9));}
function ronSetScale(sc,tracks){const cat=(data.rondelas||[]).filter(c=>c.scale===sc);ronCtx.sc=sc;ronCtx.cat=cat;
  const trs=[...new Set(cat.map(c=>c.tracks))].sort();$('ronTracks').replaceChildren(...trs.map(t=>new Option(t===1?__kbL("1kolejná"):__kbL("2kolejná"),t)));
  $('ronTracks').value=String(trs.includes(tracks)?tracks:trs[0]);}
function ronOpen(editId){const rs=editId!=null?ronSegs(editId)[0]?.ron:null;
  const scs=ronScales();let sc=rs?.scale||scene.scale;if(!rs&&!scs.includes(sc)&&scs.length)sc=scs[0];const cat=(data.rondelas||[]).filter(c=>c.scale===sc);
  if(!cat.length){toast(__kbLT("Pro měřítko {0} nejsou v databázi Rondel žádné Rondely.",[sc]),true,6000);return;}
  ronCtx={editId,sc,cat};ronJokeOk=false;
  $('ronScale').replaceChildren(...scs.map(s=>new Option(s,s)));$('ronScale').value=sc;$('ronScale').disabled=!!rs;
  ronSetScale(sc,rs?.tracks);ronFillR(rs?ronKey(cat.find(c=>c.code===rs.base)||cat[0]):null);
  if(rs){$('ronBase').value=String(rs.turns);$('ronExt').value=rs.n;$('ronHand').value=String(rs.hand);}else{$('ronExt').value=0;$('ronHand').value='1';}
  $('ronTitle').textContent=rs?__kbL("Upravit Rondelu"):__kbL("Vložit Rondelu");$('ronOk').textContent=rs?__kbL("Použít"):__kbL("Vložit do scény");
  ronPreview();$('ronDlg').showModal();}
function ronFillR(key){const tr=+$('ronTracks').value,list=ronCtx.cat.filter(c=>!c.ext&&c.tracks===tr),seen=new Map();for(const c of list)if(!seen.has(ronKey(c)))seen.set(ronKey(c),c);
  const arr=[...seen.values()].sort((a,b)=>a.Rin-b.Rin);$('ronR').replaceChildren(...arr.map(c=>new Option(ronRLabel(c),ronKey(c))));if(key&&seen.has(key))$('ronR').value=key;ronFillBase();}
function ronFillBase(){const tr=+$('ronTracks').value,k=$('ronR').value,old=$('ronBase').value;const bs=ronCtx.cat.filter(c=>!c.ext&&c.tracks===tr&&ronKey(c)===k).map(c=>c.turns).sort();
  $('ronBase').replaceChildren(...[...new Set(bs)].map(t=>new Option(`${fmt(t,1).replace(/,0$/,'')} ${t===1?__kbL("otáčka"):__kbL("otáčky")}`,t)));if(bs.includes(+old))$('ronBase').value=old;}
function ronCfg(){const tr=+$('ronTracks').value,k=$('ronR').value,bt=+$('ronBase').value,n=Math.max(0,Math.min(RON_MAX_EXT,Math.round(+$('ronExt').value||0)));
  const base=ronCtx.cat.find(c=>!c.ext&&c.tracks===tr&&ronKey(c)===k&&c.turns===bt),ext=ronCtx.cat.find(c=>c.ext&&c.tracks===tr&&ronKey(c)===k);
  return {base,ext,n,hand:+$('ronHand').value};}

// schéma hotové Rondely: půdorys (kruh, nájezd, výjezd, směr) a rozvinutý řez (výšky po otáčkách)
function ronDiagram(cfg,sp){const P=sp.P,tot=cfg.base.turns+cfg.n,arc=sp.arc,Rin=arc.Rin,Rout=arc.Rout,Rm=(Rin+Rout)/2,w=Rout-Rin,per=Math.max(1,Math.round(360/arc.angle));
  const hand=cfg.hand>0?1:-1,S=70/Rout,cx=100,cy=112,L=Rm*S*1.05,top=P.h1+tot*P.h;
  const f=v=>Math.round(v*10)/10;const arcPath=(r)=>`M ${cx} ${cy-r} A ${r} ${r} 0 1 1 ${cx-0.01} ${cy-r} Z`;
  let s=`<svg class="ron-diag-svg" viewBox="0 0 520 210" role="img" aria-label="${__kbL("Schéma Rondely")}">`;
  // půdorys
  s+=`<text x="${cx}" y="14" class="rd-h">${__kbL("Půdorys")}</text>`;
  s+=`<path d="${arcPath(Rout*S)} ${arcPath(Rin*S)}" class="rd-ring" fill-rule="evenodd"/>`;
  for(let i=0;i<per;i++){const a=(90+i*360/per)*Math.PI/180;s+=`<line x1="${f(cx+Rin*S*Math.cos(a))}" y1="${f(cy+Rin*S*Math.sin(a))}" x2="${f(cx+Rout*S*Math.cos(a))}" y2="${f(cy+Rout*S*Math.sin(a))}" class="rd-sep"/>`;}
  // nájezd dole (tečna), výjezd podle počtu otáček
  const yB=cy+Rm*S,hw=w*S/2,ex=(tot%1)>0.25&&(tot%1)<0.75;
  s+=`<rect x="${hand>0?cx:cx-L}" y="${f(yB-hw)}" width="${f(L)}" height="${f(2*hw)}" class="rd-naj"/>`;
  s+=`<text x="${hand>0?cx+L/2:cx-L/2}" y="${f(yB+hw+12)}" class="rd-t">${__kbL("nájezd")}</text>`;
  const yE=ex?cy-Rm*S:yB,dirE=ex?hand:-hand;
  s+=`<rect x="${dirE>0?cx:cx-L}" y="${f(yE-hw)}" width="${f(L)}" height="${f(2*hw)}" class="rd-vyj${ex?'':' rd-up'}"/>`;
  s+=`<text x="${dirE>0?cx+L/2:cx-L/2}" y="${f(ex?yE-hw-5:yE-hw-5)}" class="rd-t">${__kbL("výjezd")}</text>`;
  // šipka směru
  const ar=(Rout*S+9),a0=-30*Math.PI/180,a1=30*Math.PI/180,p0=[cx+ar*Math.cos(a0),cy+ar*Math.sin(a0)],p1=[cx+ar*Math.cos(a1),cy+ar*Math.sin(a1)];
  const [q0,q1]=hand>0?[p0,p1]:[p1,p0];s+=`<path d="M ${f(q0[0])} ${f(q0[1])} A ${ar} ${ar} 0 0 ${hand>0?1:0} ${f(q1[0])} ${f(q1[1])}" class="rd-arrow" marker-end="url(#rdArr)"/>`;
  s+=`<defs><marker id="rdArr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="rd-arrhead"/></marker></defs>`;
  s+=`<text x="${cx}" y="${cy+4}" class="rd-c">R ${Math.round(Rm)}</text><text x="${cx}" y="${cy+17}" class="rd-cs">${fmt(tot,1).replace(/,0$/,'')} ${__kbL("ot.")}</text>`;
  // rozvinutý řez: výška podél dráhy
  const X0=225,X1=505,Y0=184,Y1=34,turns=Math.max(1,tot),najL=0.35,vyjL=0.35,span=najL+turns+vyjL,sx=(X1-X0)/span,sy=(Y0-Y1)/Math.max(1,top);
  const X=t=>f(X0+t*sx),Y=z=>f(Y0-z*sy);
  s+=`<text x="${(X0+X1)/2}" y="14" class="rd-h">${__kbL("Výška podél dráhy")}</text>`;
  s+=`<line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" class="rd-base"/><text x="${X0}" y="${Y0+14}" class="rd-tl">${__kbL("základní deska")}</text>`;
  const pts=[[0,0],[najL,P.h1]];pts.push([najL+tot,top],[najL+tot+vyjL,top]);
  s+=`<polyline points="${pts.map(p=>X(p[0])+','+Y(p[1])).join(' ')}" class="rd-prof"/>`;
  for(let k=1;k<=Math.floor(tot+1e-9);k++){const t=najL+k,z=P.h1+k*P.h;s+=`<line x1="${X(t)}" y1="${Y0}" x2="${X(t)}" y2="${Y(z)}" class="rd-tick"/><text x="${X(t)}" y="${f(Y(z)-5)}" class="rd-t">${cm(z)}</text>`;}
  s+=`<text x="${X(najL/2)}" y="${f(Y(P.h1/2)-6)}" class="rd-t">${__kbL("nájezd")}</text>`;
  s+=`<text x="${X(najL+tot+vyjL/2)}" y="${f(Y(top)-6)}" class="rd-t rd-b">${cm(top)} cm</text>`;
  s+=`<text x="${X(najL+tot+vyjL/2)}" y="${f(Y(top)+14)}" class="rd-t">${__kbL("výjezd")}</text>`;
  return s+'</svg>';}
function ronPreview(){const cfg=ronCfg(),out=[];let err=null;
  if(+$('ronExt').value>RON_MAX_EXT){$('ronExt').value=RON_MAX_EXT;}
  if(cfg.n>RON_JOKE_EXT&&!ronJokeOk)$('ronJoke').hidden=false;else if(cfg.n<=RON_JOKE_EXT){ronJokeOk=false;$('ronJoke').hidden=true;}
  if(!cfg.base)err=__kbL("Tato kombinace není v databázi Rondel.");else if(cfg.n&&!cfg.ext)err=__kbL("K této Rondele chybí v databázi nástavbový kruh.");
  const sp=!err&&ronSpecs(cfg);if(sp?.error)err=sp.error;
  if(!err){const P=sp.P,tot=cfg.base.turns+cfg.n,top=P.h1+tot*P.h,pr=c=>data.prices.get(String(c).toUpperCase())?.[kbCur()];
    const p1=pr(cfg.base.code),p2=cfg.n?pr(cfg.ext.code):0,price=p1!=null&&(p2!=null)?p1+cfg.n*(p2||0):null;
    out.push(`<dt>${__kbL("Otáček celkem")}</dt><dd>${fmt(tot,1).replace(/,0$/,'')}</dd>`,`<dt>${__kbL("Výška začátku výjezdu nad základní deskou")}</dt><dd>${cm(top)} cm</dd>`,
      `<dt>${__kbL("Díly kruhu")}</dt><dd>${sp.N}× ${sp.arc.code}</dd>`,`<dt>${__kbL("Výrobky")}</dt><dd>${cfg.base.code}${cfg.n?`<br>+ ${cfg.n}× ${cfg.ext.code}`:''}</dd>`,
      `<dt>${__kbL("Cena")}</dt><dd>${price!=null?fmt(price,0)+kbCurSuffix():'–'}</dd>`);}
  $('ronPrev').innerHTML=err?`<p class="hint keep err">${err}</p>`:`<div class="ron-diag">${ronDiagram(cfg,sp)}</div><dl class="lp-kv">${out.join('')}</dl>`;$('ronOk').disabled=!!err;}
$('ronTracks').onchange=()=>{ronFillR($('ronR').value);ronPreview();};$('ronR').onchange=()=>{ronFillBase();ronPreview();};
['ronBase','ronHand'].forEach(id=>$(id).onchange=ronPreview);$('ronExt').oninput=ronPreview;
$('ronExtMinus').onclick=()=>{$('ronExt').value=Math.max(0,(+$('ronExt').value||0)-1);ronPreview();};$('ronExtPlus').onclick=()=>{$('ronExt').value=Math.min(RON_MAX_EXT,(+$('ronExt').value||0)+1);ronPreview();};
$('ronJokeOk').onclick=()=>{ronJokeOk=true;$('ronJoke').hidden=true;};
$('ronClose').onclick=$('ronCancel').onclick=()=>$('ronDlg').close();
$('ronOk').onclick=()=>{const cfg=ronCfg();$('ronDlg').close();
  if(ronCtx.editId!=null){if(ronApply(ronCtx.editId,cfg))toast(__kbL("Rondela upravena."));return;}
  if(ronCtx.replace){ronReplace(ronCtx.replace.sec,ronCtx.replace.h);return;}
  endMode();mode={kind:'ron',cfg};banner(__kbL("RONDELA: klikněte do základní desky na místo, kde má být střed kruhu. Esc zruší."));refresh();};
$('ronAdd').onclick=()=>ronOpen(null);
$('ronScale').onchange=()=>{if(!ronCtx||ronCtx.editId!=null)return;ronSetScale($('ronScale').value,+$('ronTracks').value);ronFillR(null);$('ronExt').value=0;ronPreview();};
$('boxLock').onclick=()=>{pushUndo();scene.boxLock=!scene.boxLock;if(scene.boxLock&&sel?.kind==='box')sel=null;refresh();toast(scene.boxLock?__kbL("Základní desky zamčeny – klepnutí ve výkresu vybírá jen díly dráhy. Základní desku upravíte výběrem ze seznamu."):__kbL("Základní desky odemčeny."));};
window.__drahy={get scene(){return scene;},get result(){return result;},data,refresh:()=>refresh(),select:id=>{sel={kind:'seg',id};multi.clear();refresh();}};
/* ===== VLOŽENÍ MODULU VYVÝŠENÉ DRÁHY DO HLAVNÍHO KONFIGURÁTORU (sestavení) =====
   Modul Vyvýšené dráhy zůstává beze změny výpočtů; s hlavním programem komunikuje jen přes:
   window.ITrackMain   – rozhraní hlavního konfigurátoru (desky, výběr, zpět, 3D)
   window.ITrackBridge – rozhraní modulu drah (scéna drah do projektu, 3D plochy, oznámení o změně desek)
   Kreslí se do společného výkresu (svg #workspace, skupina #dr-layer) se stejným zoomem a posunem. */
const MAIN=()=>window.ITrackMain||null;
// --- desky hlavního konfigurátoru → podklad pro sloupky (scene.boxes) ---
function mainBoxes(){const M=MAIN();if(!M)return [];const out=[];
  for(const b of M.boards){if((b.category||'deska')!=='deska'||b.rondela||!M.visibleBoard(b))continue;
    const pts=M.boardPolygon(b);const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const x=Math.min(...xs),y=Math.min(...ys);
    const two=b.shape==='rect'&&Math.abs((b.t||0)-260)<0.001; // deska se skrytým nádražím: spodní trať 60 mm nad spodní plochou
    out.push({id:b.id,name:M.boardName(b),x,y,w:Math.max(...xs)-x,d:Math.max(...ys)-y,top:(b.z||0)+(b.t||0),thick:b.t||60,main:true,...(two?{lower:(b.z||0)+60}:{})});} // KROK 7: sloupky SA nikdy nedostávají podložky
  return out;}
// podložky pod sloupky SA (návrh napojení) se pamatují ve scéně drah podle desky
function kbShimSet(id,sh){/* KROK 7: podložky pod sloupky SA se nepoužívají */}
// návrh „Výška desky …“: změní výšku skutečné desky v hlavním programu
function kbSetBoxTop(box,t){const M=MAIN(),b=M?.boards.find(x=>x.id===box.id);if(!b){box.top=t;return;}b.z=t-(box.levelOff??(b.t||0));box.top=t;M.render();}
function syncBoxesFromMain(){scene.boxes=mainBoxes();}
let boardsSig='';
function boardsSignature(){const M=MAIN();return JSON.stringify([mainBoxes().map(b=>[b.id,Math.round(b.x),Math.round(b.y),Math.round(b.w),Math.round(b.d),Math.round(b.top)]),
  (M?.layers||[]).map(l=>[l.visible,l.locked,l.hideLabels,l.transparency,l.kind,l.color]),M?.saSig?.()||'']);} // KROK 50: i barva vrstvy
// --- přepsání funkcí modulu pro vložený režim ---
const refreshCore=refresh;
let inRefresh=false;
let kbCollBoardSig='';
refresh=function(){if(inRefresh)return;inRefresh=true;setTimeout(()=>{const s=ITrackBridge.collBoardIds().sort().join(',');if(s!==kbCollBoardSig){kbCollBoardSig=s;MAIN()?.recheckCollisions?.();}},0); /* KROK 45 */try{syncBoxesFromMain();boardsSig=boardsSignature();const M=MAIN();
    for(const x of scene.segs)if(x.layer==null){const src=x.link?segById(x.link.src):null;x.layer=src?.layer??defaultTrackLayer();}
    // vybraný díl na skryté nebo zamčené vrstvě se odznačí
    if(sel?.kind==='seg'){const x=segById(sel.id);if(!x||segHidden(x)||segLocked(x)){sel=null;multi.clear();}}
    for(const id of [...multi]){const x=segById(id);if(!x||segHidden(x))multi.delete(id);}
    applyClickGroup();
    // výběr dílu dráhy ruší výběr desek v hlavním programu – kromě výběru skupiny a Shift + klik
    if(sel&&M?.selectedCount&&!kbGroupSel&&!kbMarqueeSel&&!shiftRecent())M.clearSelection();
    if(!sel)kbGroupSel=null;
    refreshCore();kbInterleave();kbLabelLayers();{const pal=$('palette');if(pal)pal.style.display=kbMselActive()?'none':'';}kbMselSync();updateTabs();kbSWSoon();const lg=document.querySelector('.dr-legend');if(lg)lg.style.display=scene.segs.length?'':'none';
    toolbarHook();drawZMeasure();if(M){M.syncTools();if(M.main3D)M.requestOrbit();}}finally{inRefresh=false;}};
applyView=function(){const vb=svg.viewBox.baseVal;if(vb&&vb.width){view.x=vb.x;view.y=vb.y;view.w=vb.width;view.h=vb.height;}
  try{placeRiseLabels();}catch(e){}positionPalette();kbMselPos();};
fit=function(){MAIN()?.fitAll();};
zoomAt=function(){};
draw3D=function(){MAIN()?.requestOrbit();};
autosave=function(){};
restoreStored=function(){return null;};
const pushUndoCore=pushUndo;
pushUndo=function(){pushUndoCore();MAIN()?.saveForUndo();};
// --- pravý panel: rozbalovací skupiny jako v levém panelu ---
let lastSelKey=null,pickedByClick=false;
// skupina „Vybraný díl“ se rozbalí při klepnutí na díl ve výkresu; po vložení dílu zůstává panel v části Přidat díl (navazování dalších dílů)
document.addEventListener('pointerdown',e=>{pickedByClick=!mode&&e.button===0&&!!e.target.closest?.('#dr-layer,.kb-trk');},true);
function updateTabs(){const key=sel?sel.kind+sel.id:null;
  /* KROK 73: sekce „Vybraný díl“ se při výběru už sama nerozbaluje ani neposouvá – zůstává, jak ji uživatel nechal */
  lastSelKey=key;pickedByClick=false;
  const cnt=$('tabCnt');if(cnt){const e=document.querySelectorAll('#dr-checks li.err').length,w=document.querySelectorAll('#dr-checks li.warn').length;
    cnt.innerHTML=(e?`<i class="cnt e" title="Chyby">${e}</i>`:'')+(w?`<i class="cnt w" title="${__kbL("Varování")}">${w}</i>`:'');}
  const ex=$('kbExOn');if(ex)ex.innerHTML=$('expertOn')?.checked?__kbL("<i class=\"cnt on\">zapnuto</i>"):'';}
// desky kreslí a vybírá hlavní program – postupný výběr v modulu jen mezi díly drah
const objectsAtCore=objectsAt;objectsAt=pt=>objectsAtCore(pt).filter(o=>o.kind!=='box');
// --- jedno společné měřítko (výběr „Měřítko“ v horní liště hlavního programu; prázdná hodnota = Vše) ---
const scaleSel=document.getElementById('catalogScaleFilter');
const normSc=v=>String(v||'').trim().toLowerCase().replace('ä','a');
function generalScale(){const v=scaleSel?.value||'';if(!v)return '';const sc=[...new Set(data.parts.filter(p=>p.typ.startsWith('segment_')&&p.scale).map(p=>p.scale))];return sc.find(x=>normSc(x)===normSc(v))||v;}
const SC_ORDER=['H0','TT','N','Märklin'];
fillParts=function(){
  const tracks=+$('segTracks').value,kind=$('segKind').value,s=$('segPart'),old=s.value,gs=generalScale();
  if(gs&&scene.scale!==gs){scene.scale=gs;try{$('scale').value=gs;}catch(e){}}
  const list=data.parts.filter(p=>p.typ===kind&&(!gs||p.scale===gs)&&T.trackCount(p)===tracks)
    .sort((a,b)=>gs?0:(SC_ORDER.indexOf(a.scale)+1||9)-(SC_ORDER.indexOf(b.scale)+1||9));
  s.replaceChildren(...list.map(p=>{const extra=p.typ==='segment_obl'?` · R ${p.tracks.map(r=>fmt(r/10,1)).join('/')} cm · ${p.angle}°`:` · ${cm(p.length)} cm`;
    return new Option(`${p.code} · ${p.names.loc.replace(/^TEST /,'')}${extra}${gs?'':' · '+p.scale}`,p.code);}));
  if([...s.options].some(o=>o.value===old))s.value=old;
  $('segAdd').disabled=!list.length;};
$('segTracks').onchange=fillParts;$('segKind').onchange=fillParts;
// při měřítku „Vše“ se pro přidávaný díl a Rondelu použije měřítko vybraného dílu
const partScale=()=>data.byCode.get($('segPart').value)?.scale;
for(const id of ['segAdd','ronAdd'])$(id).addEventListener('click',()=>{const sc=generalScale()||partScale();if(sc&&scene.scale!==sc)scene.scale=sc;},true);
scaleSel?.addEventListener('change',()=>{fillParts();refresh();});
// --- záhlaví panelů: stejné uspořádání vlevo i vpravo (název panelu + připnutí, pod ním stav dat) ---
function panelHeads(){
  const L=document.querySelector('aside.side>.itrack-pinbar');
  if(L&&!L.querySelector('.kb-ptitle')){const st=L.querySelector('.itrack-data-statuses');const t=document.createElement('strong');t.className='kb-ptitle';t.textContent=__kbL("Základní konstrukce");L.prepend(t);
    if(st){st.classList.add('kb-lstatus');L.after(st);}}
  const R=document.querySelector('#axonStrip>.itrack-pinbar'),ds=document.querySelector('#dr-panel>.kb-dstatus');
  if(R&&ds&&ds.previousElementSibling!==R)R.after(ds);}
panelHeads();setTimeout(panelHeads,500);setTimeout(panelHeads,2000);
// --- rozhraní pro hlavní program ---
let mainRenderQueued=false;
// KROK 26: nástroj „Z?“ – výška horní plochy všech objektů v bodě na hraně (přichytávání jako při tažení dráhy: rohy, středy hran, hrany)
function kbSegCodes(){const o={};for(const s of scene.segs)o[s.id]=s.ron?(s.ron.base||s.code):s.code;return o;}
const KB_ZQ_WORDS={cs:{title:'Z? – výška bodu: klikněte na hranu objektu. Zobrazí se výška horní plochy všech objektů v tomto bodě. Esc = konec.',edge:'Klikněte na hranu objektu (bod se přichytí k rohu nebo hraně).',none:'V tomto bodě není žádný objekt.',need2D:'Nástroj Z? funguje jen ve 2D pohledu.',tip:'Z? – výška horní plochy objektů v bodě na hraně'},
  en:{title:'Z? – point height: click an edge of an object. The top surface height of all objects at that point is shown. Esc = finish.',edge:'Click an edge of an object (the point snaps to a corner or an edge).',none:'There is no object at this point.',need2D:'The Z? tool works only in the 2D view.',tip:'Z? – top surface height of objects at a point on an edge'},
  de:{title:'Z? – Höhe eines Punktes: Klicken Sie auf eine Kante eines Objekts. Angezeigt wird die Höhe der Oberseite aller Objekte an diesem Punkt. Esc = beenden.',edge:'Klicken Sie auf eine Kante eines Objekts (der Punkt rastet an einer Ecke oder Kante ein).',none:'An diesem Punkt ist kein Objekt.',need2D:'Das Werkzeug Z? funktioniert nur in der 2D-Ansicht.',tip:'Z? – Höhe der Oberseite von Objekten an einem Punkt auf einer Kante'},
  fr:{title:'Z? – hauteur d’un point : cliquez sur une arête d’un objet. La hauteur du dessus de tous les objets à cet endroit s’affiche. Échap = terminer.',edge:'Cliquez sur une arête d’un objet (le point s’accroche à un coin ou à une arête).',none:'Aucun objet à cet endroit.',need2D:'L’outil Z? fonctionne uniquement en vue 2D.',tip:'Z? – hauteur du dessus des objets en un point d’une arête'}};
const kbZqW=()=>KB_ZQ_WORDS[window.__kbLang?__kbLang():'cs']||KB_ZQ_WORDS.cs;
const kbZqK=()=>svg.viewBox.baseVal.width/Math.max(1,svg.getBoundingClientRect().width);
let kbZq=null; // {targets, pts:[{x,y,rows}], layer, handlers}
function kbZqSnap(x,y){const T0=kbZq.targets,tol=12*kbZqK();let best=null;
  for(const c of T0.corners){const d=Math.hypot(c[0]-x,c[1]-y);if(d<tol&&(!best||d<best.d))best={d,at:c};}if(best)return best.at;
  for(const c of T0.mids){const d=Math.hypot(c[0]-x,c[1]-y);if(d<tol*0.8&&(!best||d<best.d))best={d,at:c};}if(best)return best.at;
  for(const [a,b] of T0.edges){const vx=b[0]-a[0],vy=b[1]-a[1],L2=vx*vx+vy*vy;if(!L2)continue;const t=Math.max(0,Math.min(1,((x-a[0])*vx+(y-a[1])*vy)/L2)),px=a[0]+vx*t,py=a[1]+vy*t,d=Math.hypot(px-x,py-y);
    if(d<tol&&(!best||d<best.d))best={d,at:[px,py]};}
  return best?best.at:null;}
// výšky horní plochy všech viditelných objektů v bodě (na hraně nebo uvnitř obrysu), od nejvyšší
function kbZqHeights(x,y){const M=MAIN(),out=[],eps=1.5;
  const inside=(poly,px,py)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>py)!==(yj>py)&&px<(xj-xi)*(py-yi)/(yj-yi)+xi)c=!c;}return c;};
  const nearEdge=(poly,px,py)=>{for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],vx=b[0]-a[0],vy=b[1]-a[1],L2=vx*vx+vy*vy;if(!L2)continue;const t=Math.max(0,Math.min(1,((px-a[0])*vx+(py-a[1])*vy)/L2));if(Math.hypot(a[0]+vx*t-px,a[1]+vy*t-py)<=eps)return true;}return false;};
  if(M)for(const b of M.boards){if(!M.visibleBoard(b))continue;let p;try{p=M.boardPolygon(b);}catch(e){continue;}if(!p?.length||!(inside(p,x,y)||nearEdge(p,x,y)))continue;
    out.push({name:(b.atyp?'atyp':(b.catalogCode||b.type))+' (#'+b.id+')',z:(b.z||0)+(b.t||0)});}
  if(result)for(const gm of result.pose.values()){const s=gm.s;if(!s||segHidden(s))continue;let o;try{o=T.outline(gm);}catch(e){continue;}if(!(inside(o.poly,x,y)||nearEdge(o.poly,x,y)))continue;
    let bs=0,bd=Infinity;const L=gm.g.L||0;for(let i=0;i<=48;i++){const sv=L*i/48,lp=gm.g.at(sv),w=gm.toW(lp.x,lp.y),d=(w[0]-x)**2+(w[1]-y)**2;if(d<bd){bd=d;bs=sv;}}
    out.push({name:'#'+s.id+' '+String(s.code).replace(/^TEST-/,''),z:T.zAt(gm,bs)});}
  return out.filter(r=>Number.isFinite(r.z)).sort((a,b)=>b.z-a.z);}
function kbZqDraw(cursor){if(!kbZq)return;const g=kbZq.layer;if(g.parentNode!==svg||g.nextSibling)svg.append(g);g.replaceChildren();const k=kbZqK(),zcm=v=>fmt(v/10,1);
  for(const p of kbZq.pts){el('circle',{cx:p.x,cy:p.y,r:4*k,fill:'#7c3aed',stroke:'#fff','stroke-width':1.5,'vector-effect':'non-scaling-stroke'},g);
    const lines=p.rows.length?p.rows.map(r=>r.name+' – Z '+zcm(r.z)+' cm'):[kbZqW().none],fs=13*k,x=p.x+10*k,y0=p.y-8*k-(lines.length-1)*fs*1.25;
    const W=Math.max(...lines.map(t=>t.length))*fs*0.56+12*k,H=lines.length*fs*1.25+8*k;
    el('rect',{x:x-6*k,y:y0-fs-2*k,width:W,height:H,rx:4*k,fill:'#fff','fill-opacity':0.95,stroke:'#7c3aed','stroke-width':1.2,'vector-effect':'non-scaling-stroke'},g);
    lines.forEach((t,i)=>{const e=el('text',{x,y:y0+i*fs*1.25,'font-size':fs,fill:i===0&&p.rows.length?'#4c1d95':'#344054','font-weight':i===0?'bold':'normal'},g);e.textContent=t;});}
  if(cursor)el('circle',{cx:cursor[0],cy:cursor[1],r:7*k,fill:'none',stroke:'#16a34a','stroke-width':2,'vector-effect':'non-scaling-stroke'},g);}
function kbZqStop(){if(!kbZq)return;const z=kbZq;kbZq=null;for(const [t,f] of z.h)window.removeEventListener(t,f,true);z.obs.disconnect();z.layer.remove();svg.style.cursor=z.cursor;const b=document.getElementById('kbZqBtn');if(b)b.setAttribute('aria-pressed','false');}
function kbZqStart(){if(kbZq){kbZqStop();return;}const M=MAIN();if(M?.main3D){toast(kbZqW().need2D,true);return;}
  /* KROK 71: Z? a Měření Z (i 2D měření) se navzájem vypínají */for(const id of ['measureZBtn','measureXYBtn']){const bt=document.getElementById(id);if(bt?.getAttribute('aria-pressed')==='true')bt.click();}
  const layer=el('g',{id:'kbZqLayer','pointer-events':'none'},svg);
  kbZq={targets:mergeTargets(boardTargets(),trackTargets(new Set())),pts:[],layer,cursor:svg.style.cursor,h:[]};svg.style.cursor='crosshair';
  const b=document.getElementById('kbZqBtn');if(b)b.setAttribute('aria-pressed','true');toast(kbZqW().title,false,7000);
  const inSvg=e=>e.target===svg||svg.contains(e.target),stop=e=>{e.preventDefault();e.stopImmediatePropagation();};let cur=null;
  const pt=e=>{const m=svg.getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return [q.x,q.y];};
  const on=(t,f)=>{window.addEventListener(t,f,true);kbZq.h.push([t,f]);};
  on('pointermove',e=>{if(!inSvg(e))return;const p=pt(e);cur=kbZqSnap(p[0],p[1]);kbZqDraw(cur);});
  on('pointerdown',e=>{if(!inSvg(e))return;stop(e);if(e.button!==0){kbZqStop();return;}const p=pt(e),s=kbZqSnap(p[0],p[1]);if(!s){toast(kbZqW().edge,true,3500);return;}
    kbZq.pts.push({x:s[0],y:s[1],rows:kbZqHeights(s[0],s[1])});kbZqDraw(s);});
  for(const t of ['pointerup','mousedown','mouseup','click','dblclick','contextmenu'])on(t,e=>{if(inSvg(e))stop(e);});
  on('keydown',e=>{if(e.key==='Escape'){stop(e);kbZqStop();}});
  kbZq.obs=new MutationObserver(()=>{if(kbZq)requestAnimationFrame(()=>kbZqDraw(cur));});kbZq.obs.observe(svg,{attributes:true,attributeFilter:['viewBox']});
  document.activeElement?.blur?.();}
window.kbZqLang=()=>{const b=document.getElementById('kbZqBtn');if(b){b.title=kbZqW().tip;b.setAttribute('aria-label',kbZqW().tip);}};
(()=>{if(document.getElementById('kbZqBtn'))return;const ref=document.getElementById('measureZBtn');const b=document.createElement('button');b.id='kbZqBtn';b.type='button';b.textContent='Z?';b.setAttribute('aria-pressed','false');
  b.style.cssText='font-weight:700;min-width:34px;width:auto;padding:0 7px';b.onclick=()=>kbZqStart();
  for(const id of ['measureZBtn','measureXYBtn'])document.getElementById(id)?.addEventListener('click',()=>{if(kbZq)kbZqStop();},true);/* KROK 71 */if(ref)ref.after(b);else document.querySelector('.toolbar-left')?.append(b);window.kbZqLang();})();
// KROK 34: „Osy konců“ – spojení sestav. Osy všech volných konců; 1) konec posouvané sestavy A → konec B: A se natočí proti B
// a její konec se položí na osu B; 2) druhý konec A → konec C: A se posune po ose B, až její druhý konec leží na ose C (obecný úhel).
// Mezery na osách lze vyplnit rovnými segmenty (Expert: poslední zkrácený ✂).
const KB_AX_WORDS={
 cs:{bothLocked:"Obě sestavy mají zamčenou polohu a jejich konce neleží na společné ose.",lift:"Sestava „{2}“ se posune o {0} mm {1}, aby sklony navazovaly.",lockHint:"Sestavy se zámkem výšky se ve výšce neposouvají.",up:"výš",down:"níž",grades:"sklon {0} %",noRamp:"Mezeru {0} cm nelze vyplnit se zlomy do limitu ani posunem sestavy ve výšce – rozdíl sklonů nebo výšek je na tuto mezeru příliš velký.",tip:'Osy konců – spojení sestav: zobrazí osy volných konců. Klikněte na konec sestavy, kterou chcete posunout, a pak na konec, ke kterému se má zarovnat.',
  start:'Osy konců: klikněte na volný konec sestavy, kterou chcete posunout. Esc = konec.',pickB:'Teď klikněte na konec, na jehož osu se sestava zarovná.',
  done1:'Zarovnáno na osu, mezera {0} cm. Druhý spoj: klikněte na druhý konec stejné sestavy a pak na cílový konec – sestava se posune po ose. Enter = vyplnit mezeru.',
  pickC:'Teď klikněte na cílový konec pro druhý spoj.',done2:'Sestava posunuta po ose – mezery {0} cm a {1} cm.',
  ask:'Vyplnit mezery rovnými segmenty?',filled:'Mezery vyplněny: {0}.',same:'Konec patří ke stejné sestavě – vyberte konec jiné sestavy.',
  locked:'Sestava je zamčená nebo ve skupině se základní deskou – nelze ji posunout.',
  angle:'Úhel nesedí o {0}° – druhý konec sestavy nemíří proti cílovému konci. Změňte díly sestavy (jiný oblouk) a zkuste to znovu.',
  parallel:'Osy obou cílových konců jsou rovnoběžné a vzdálené o {0} mm – posunem po ose spoj nevznikne.',
  overlap:'Sestava by se s cílovým koncem překrývala (mezera {0} mm) – sestava se neposunula.',notAligned:'První pár už není zarovnaný na ose – začněte znovu.',
  need2D:'Nástroj Osy konců funguje jen ve 2D pohledu.',
  noFill:'Mezeru {0} mm nelze vyplnit standardními rovnými segmenty (nejbližší kombinace se liší o {1} mm). V režimu Expert se použije zkrácený rovný segment.',
  noFillX:'Mezeru {0} mm nelze vyplnit ani se zkráceným rovným segmentem.',short:'Mezera {0} mm je kratší než spojovací díl {1}.',
  noRed:'Konce mají stejné zakončení a v databázi chybí spojovací díl {0}.',twoF:'Mezeru mezi dvěma odbočkami vyplňte ručně.',
  notAxis:'Konce neleží na společné ose – mezeru nelze vyplnit rovnými segmenty.',steep:'Pozor: sklon {0} % – viz Kontroly.',none:'Mezera je nulová – konce jsou spojené.'},
 en:{bothLocked:"Both assemblies have a locked position and their ends do not lie on a common axis.",lift:"Assembly “{2}” moves {0} mm {1} so the gradients follow on.",lockHint:"Assemblies with a height lock are not moved up or down.",up:"up",down:"down",grades:"gradient {0} %",noRamp:"The gap of {0} cm cannot be filled with kinks within the limit, not even by moving the assembly up or down – the difference in gradients or heights is too big for this gap.",tip:'End axes – connect assemblies: shows the axes of free ends. Click an end of the assembly you want to move, then the end it should align to.',
  start:'End axes: click a free end of the assembly you want to move. Esc = finish.',pickB:'Now click the end whose axis the assembly aligns to.',
  done1:'Aligned to the axis, gap {0} cm. Second joint: click the other end of the same assembly, then the target end – the assembly slides along the axis. Enter = fill the gap.',
  pickC:'Now click the target end for the second joint.',done2:'Assembly moved along the axis – gaps {0} cm and {1} cm.',
  ask:'Fill the gaps with straight segments?',filled:'Gaps filled: {0}.',same:'This end belongs to the same assembly – choose an end of another assembly.',
  locked:'The assembly is locked or grouped with a baseboard – it cannot be moved.',
  angle:'The angle is off by {0}° – the other end of the assembly does not face the target end. Change parts of the assembly (another curve) and try again.',
  parallel:'The axes of both target ends are parallel and {0} mm apart – sliding along the axis cannot make the joint.',
  overlap:'The assembly would overlap the target end (gap {0} mm) – the assembly was not moved.',notAligned:'The first pair is no longer aligned on the axis – start again.',
  need2D:'The End axes tool works only in 2D view.',
  noFill:'The gap of {0} mm cannot be filled with standard straight segments (nearest combination differs by {1} mm). In Expert mode a cut straight segment is used.',
  noFillX:'The gap of {0} mm cannot be filled even with a cut straight segment.',short:'The gap of {0} mm is shorter than the connecting part {1}.',
  noRed:'Both ends have the same end type and the connecting part {0} is missing in the database.',twoF:'Fill the gap between two turnout branches manually.',
  notAxis:'The ends do not lie on a common axis – the gap cannot be filled with straight segments.',steep:'Note: gradient {0} % – see Checks.',none:'The gap is zero – the ends are connected.'},
 de:{bothLocked:"Beide Baugruppen haben eine gesperrte Position und ihre Enden liegen nicht auf einer gemeinsamen Achse.",lift:"Die Baugruppe „{2}“ wird um {0} mm {1} verschoben, damit die Steigungen anschließen.",lockHint:"Baugruppen mit Höhensperre werden nicht in der Höhe verschoben.",up:"nach oben",down:"nach unten",grades:"Steigung {0} %",noRamp:"Die Lücke von {0} cm lässt sich weder mit Knicken im Grenzwert noch durch Verschieben der Baugruppe in der Höhe füllen – der Unterschied der Steigungen oder Höhen ist für diese Lücke zu groß.",tip:'Endachsen – Baugruppen verbinden: zeigt die Achsen der freien Enden. Klicken Sie auf ein Ende der Baugruppe, die verschoben werden soll, dann auf das Ende, an dem sie ausgerichtet wird.',
  start:'Endachsen: Klicken Sie auf ein freies Ende der Baugruppe, die verschoben werden soll. Esc = Ende.',pickB:'Klicken Sie jetzt auf das Ende, an dessen Achse die Baugruppe ausgerichtet wird.',
  done1:'An der Achse ausgerichtet, Lücke {0} cm. Zweite Verbindung: Klicken Sie auf das andere Ende derselben Baugruppe, dann auf das Zielende – die Baugruppe gleitet entlang der Achse. Enter = Lücke füllen.',
  pickC:'Klicken Sie jetzt auf das Zielende der zweiten Verbindung.',done2:'Baugruppe entlang der Achse verschoben – Lücken {0} cm und {1} cm.',
  ask:'Lücken mit Gerade-Segmenten füllen?',filled:'Lücken gefüllt: {0}.',same:'Dieses Ende gehört zur selben Baugruppe – wählen Sie ein Ende einer anderen Baugruppe.',
  locked:'Die Baugruppe ist gesperrt oder mit einer Basisplatte gruppiert – sie kann nicht verschoben werden.',
  angle:'Der Winkel weicht um {0}° ab – das andere Ende der Baugruppe zeigt nicht auf das Zielende. Ändern Sie Teile der Baugruppe (anderer Bogen) und versuchen Sie es erneut.',
  parallel:'Die Achsen beider Zielenden sind parallel und {0} mm voneinander entfernt – durch Verschieben entlang der Achse entsteht keine Verbindung.',
  overlap:'Die Baugruppe würde das Zielende überlappen (Lücke {0} mm) – die Baugruppe wurde nicht verschoben.',notAligned:'Das erste Paar ist nicht mehr an der Achse ausgerichtet – beginnen Sie neu.',
  need2D:'Das Werkzeug Endachsen funktioniert nur in der 2D-Ansicht.',
  noFill:'Die Lücke von {0} mm lässt sich nicht mit Standard-Gerade-Segmenten füllen (nächste Kombination weicht um {1} mm ab). Im Expert-Modus wird ein gekürztes Gerade-Segment verwendet.',
  noFillX:'Die Lücke von {0} mm lässt sich auch mit einem gekürzten Gerade-Segment nicht füllen.',short:'Die Lücke von {0} mm ist kürzer als das Verbindungsteil {1}.',
  noRed:'Beide Enden haben dieselbe Endform und das Verbindungsteil {0} fehlt in der Datenbank.',twoF:'Füllen Sie die Lücke zwischen zwei Abzweigen von Hand.',
  notAxis:'Die Enden liegen nicht auf einer gemeinsamen Achse – die Lücke lässt sich nicht mit Gerade-Segmenten füllen.',steep:'Achtung: Steigung {0} % – siehe Prüfungen.',none:'Die Lücke ist null – die Enden sind verbunden.'},
 fr:{bothLocked:"Les deux ensembles ont une position verrouillée et leurs extrémités ne sont pas sur un axe commun.",lift:"L’ensemble « {2} » est déplacé de {0} mm vers le {1} pour que les pentes se raccordent.",lockHint:"Les ensembles avec verrouillage de hauteur ne sont pas déplacés en hauteur.",up:"haut",down:"bas",grades:"pente {0} %",noRamp:"L’écart de {0} cm ne peut pas être comblé avec des cassures dans la limite, même en déplaçant l’ensemble en hauteur – la différence de pentes ou de hauteurs est trop grande pour cet écart.",tip:'Axes des extrémités – relier des ensembles : affiche les axes des extrémités libres. Cliquez sur une extrémité de l’ensemble à déplacer, puis sur l’extrémité à laquelle l’aligner.',
  start:'Axes des extrémités : cliquez sur une extrémité libre de l’ensemble à déplacer. Échap = terminer.',pickB:'Cliquez maintenant sur l’extrémité dont l’axe sert à l’alignement.',
  done1:'Aligné sur l’axe, écart {0} cm. Deuxième jonction : cliquez sur l’autre extrémité du même ensemble, puis sur l’extrémité cible – l’ensemble glisse le long de l’axe. Entrée = combler l’écart.',
  pickC:'Cliquez maintenant sur l’extrémité cible de la deuxième jonction.',done2:'Ensemble déplacé le long de l’axe – écarts {0} cm et {1} cm.',
  ask:'Combler les écarts avec des segments droits ?',filled:'Écarts comblés : {0}.',same:'Cette extrémité appartient au même ensemble – choisissez une extrémité d’un autre ensemble.',
  locked:'L’ensemble est verrouillé ou groupé avec un module de base – il ne peut pas être déplacé.',
  angle:'L’angle diffère de {0}° – l’autre extrémité de l’ensemble ne fait pas face à l’extrémité cible. Modifiez des pièces de l’ensemble (autre courbe) et réessayez.',
  parallel:'Les axes des deux extrémités cibles sont parallèles et distants de {0} mm – le glissement le long de l’axe ne peut pas créer la jonction.',
  overlap:'L’ensemble chevaucherait l’extrémité cible (écart {0} mm) – l’ensemble n’a pas été déplacé.',notAligned:'La première paire n’est plus alignée sur l’axe – recommencez.',
  need2D:'L’outil Axes des extrémités fonctionne uniquement en vue 2D.',
  noFill:'L’écart de {0} mm ne peut pas être comblé avec des segments droits standard (la combinaison la plus proche diffère de {1} mm). En mode Expert, un segment droit raccourci est utilisé.',
  noFillX:'L’écart de {0} mm ne peut pas être comblé, même avec un segment droit raccourci.',short:'L’écart de {0} mm est plus court que la pièce de raccordement {1}.',
  noRed:'Les deux extrémités ont le même type et la pièce de raccordement {0} manque dans la base de données.',twoF:'Comblez à la main l’écart entre deux bifurcations.',
  notAxis:'Les extrémités ne sont pas sur un axe commun – l’écart ne peut pas être comblé avec des segments droits.',steep:'Attention : pente {0} % – voir Contrôles.',none:'L’écart est nul – les extrémités sont reliées.'}};
const kbAxW=()=>KB_AX_WORDS[window.__kbLang?__kbLang():'cs']||KB_AX_WORDS.cs;
const kbAxT=(k,a=[])=>String(kbAxW()[k]).replace(/\{(\d)\}/g,(m,i)=>a[+i]);
let kbAx=null; // {layer,h,obs,st:{a1,b,a2}}
const kbAxKey=p=>p.seg+':'+p.port;
function kbAxEnds(){if(!result)return [];const out=[];
  for(const p of result.conn.free){const s=segById(p.seg);if(!s||segHidden(s))continue;out.push(p);}
  for(const p of result.conn.freeF||[]){const s=segById(p.seg);if(!s||segHidden(s))continue;out.push(p);}
  return out;}
const kbAxFind=k=>kbAxEnds().find(p=>kbAxKey(p)===k)||null;
const kbAxU=p=>[Math.cos(p.out*Math.PI/180),Math.sin(p.out*Math.PI/180)];
const kbAxSecIds=seg=>{const r=baseRootOf(seg);const ids=new Set(stackIds(r?r.id:seg));return ids;};
function kbAxRoots(seg){const out=new Set();for(const id of kbAxSecIds(seg)){const r=baseRootOf(id);if(r&&!r.att&&!r.link)out.add(r);}return [...out];}
function kbAxFree(seg){return kbAxMovable(seg)&&![...kbAxSecIds(seg)].some(id=>segById(id)?.pLock);} // KROK 37: smí se posunout v půdorysu
function kbAxMovable(seg){for(const id of kbAxSecIds(seg)){const s=segById(id);if(!s||segLocked(s))return false;}return !groupOfSeg(seg);}
function kbAxXform(roots,cx,cy,deg,dx,dy){for(const r of roots){if(deg){const [ux,uy]=T.rot(r.x-cx,r.y-cy,deg);r.x=cx+ux;r.y=cy+uy;r.h=(r.h||0)+deg;}r.x+=dx;r.y+=dy;}}
const kbAxCross=(a,b)=>a[0]*b[1]-a[1]*b[0];
// mezera mezi dvěma konci na společné ose: délka, rozdíl výšek, plán dílů
function kbAxPlan(pa,pb,maxLen=Infinity){const W=kbAxW(),u=kbAxU(pa),d=[pb.x-pa.x,pb.y-pa.y],gap=d[0]*u[0]+d[1]*u[1],lat=Math.abs(kbAxCross(u,d));
  if(Math.abs(T.norm(pb.out-pa.out-180))>0.2||lat>1+Math.abs((pa.width||0)-(pb.width||0))/2)return {error:W.notAxis};
  if(pa.port==='f'&&pb.port==='f')return {error:W.twoF};
  const from=pa.port==='f'?pb:pa,to=from===pa?pb:pa;
  const fs=segById(from.seg),fp=data.byCode.get(fs.code),SC=fp.scale,tracks=T.trackCount(fp);
  if(gap<=2&&T.compatible(from.lock,to.lock))return {none:true,gap};
  const pieces=[];let R=gap;
  if(from.lock===to.lock){const need=from.lock==='U'?'AA':'UU',red=data.parts.find(q=>q.typ==='segment_spoj'&&q.scale===SC&&q.lock===need&&T.trackCount(q)===tracks);
    if(!red)return {error:kbAxT('noRed',[need==='AA'?'XA':'XU'])};pieces.push(red);R-=red.length;if(R<-2)return {error:kbAxT('short',[Math.round(gap),red.code])};}
  const rov=data.parts.filter(q=>q.typ==='segment_rov'&&q.scale===SC&&T.trackCount(q)===tracks&&q.lock==='UA'&&q.shape!=='dxf'&&q.length>0&&q.length<=maxLen+0.01).sort((a,b)=>b.length-a.length);
  if(R>2&&!rov.length)return {error:kbAxT('noFillX',[Math.round(gap)])};
  const L=[...new Set(rov.map(p=>p.length))],maxL=L[0]||0,MINP=40,ex=T.SETTINGS.expert;let best=null,near=Infinity;
  if(R>2){const dfs=(i,acc,list)=>{const r=R-acc;if(Math.abs(r)<Math.abs(near))near=r;if(r<-2||list.length>40)return;
      if(Math.abs(r)<=2){const sc=list.length;if(!best||sc<best.sc)best={sc,list:[...list],x:0};return;}
      if(ex&&r>=MINP&&r<=maxL-1){const sc=list.length+1.5;if(!best||sc<best.sc)best={sc,list:[...list],x:Math.round(r*10)/10};}
      if(best&&list.length+1>=best.sc)return;
      for(let k=i;k<L.length;k++){list.push(L[k]);dfs(k,acc+L[k],list);list.pop();}};
    // dlouhé mezery: nejdřív celé nejdelší segmenty, zbytek hledá DFS
    let pre=[];while(R-pre.reduce((a,b)=>a+b,0)>maxL*4)pre.push(maxL);
    const R0=R;R=R0-pre.reduce((a,b)=>a+b,0);dfs(0,0,[]);R=R0;if(best)best.list=[...pre,...best.list];
    if(!best)return {error:ex?kbAxT('noFillX',[Math.round(gap)]):kbAxT('noFill',[Math.round(gap),Math.abs(Math.round(near))])};
    for(const l of best.list)pieces.push(rov.find(p=>p.length===l));
    if(best.x){const host=[...rov].reverse().find(p=>p.length>=best.x+1);pieces.push({...host,length:best.x,cutTo:best.x});}}
  return {from:{seg:from.seg,port:from.port},to:{seg:to.seg,port:to.port},gap,dz:to.z-from.z,pieces,lens:pieces.map(p=>p.cutTo||p.length),gIn:kbAxOutG(from),gEnd:-kbAxOutG(to)};}
// KROK 35: sklon na konci ve směru ven z dílu [%]
function kbAxOutG(p){const gm=result.pose.get(p.seg);if(!gm)return 0;if(p.port==='f')return T.branchGrade(gm);
  const t=T.trackGrades(gm,p.port);const g=t.length?t.reduce((a,b)=>Math.abs(b.off)<Math.abs(a.off)?b:a).g:0;return p.port==='e'?g:-g;}
// sklony dílů výplně: od sklonu na začátku ke sklonu na konci, každý zlom do limitu (konvexní / konkávní), nejvýš max. sklon
function kbAxEnv(pl,f){const S=T.SETTINGS,cv=S.kinkLimit*f,cc=S.kinkLimitConcave*f,M=S.maxGrade,n=pl.lens.length,lo=[],hi=[];
  for(let i=1;i<=n;i++){hi.push(Math.min(pl.gIn+i*cc,pl.gEnd+(n+1-i)*cv,M));lo.push(Math.max(pl.gIn-i*cv,pl.gEnd-(n+1-i)*cc,-M));}
  if(!n||lo.some((v,i)=>v>hi[i]+1e-9))return null;const sum=a=>a.reduce((s,g,i)=>s+g*pl.lens[i]/100,0);return {lo,hi,dmin:sum(lo),dmax:sum(hi)};}
function kbAxGrades(pl,dz){let e=kbAxEnv(pl,1);if(!e||dz<e.dmin-1e-6||dz>e.dmax+1e-6)return null;let a=0,b=1;
  for(let k=0;k<30;k++){const m=(a+b)/2,q=kbAxEnv(pl,m);if(q&&dz>=q.dmin-1e-6&&dz<=q.dmax+1e-6)b=m;else a=m;}
  e=kbAxEnv(pl,b);const t=e.dmax-e.dmin>1e-9?Math.max(0,Math.min(1,(dz-e.dmin)/(e.dmax-e.dmin))):0.5;return e.lo.map((v,i)=>Math.round((v+t*(e.hi[i]-v))*1e6)/1e6);}
function kbAxApply(plan){if(plan.none||!plan.pieces.length)return [];let cur=result.conn.free.find(q=>q.seg===plan.from.seg&&q.port===plan.from.port)||(result.conn.freeF||[]).find(q=>q.seg===plan.from.seg&&plan.from.port==='f');if(!cur)return null;const made=[],g=0;
  for(const p of plan.pieces){const att=attachInfo(p,cur);if(!att)return null;const s={id:scene.nextId++,code:p.code,flipped:false,att,grade:plan.grades?plan.grades[made.length]:g};if(p.cutTo)s.cut={l:p.cutTo,r:p.cutTo,piece:true};
    const src=segById(plan.from.seg);if(src?.posts)s.posts=true;scene.segs.push(s);made.push(s);const lk=T.locks(p),oth=att.my==='s'?'e':'s';cur={seg:s.id,port:oth,lock:lk[oth],scale:p.scale};}
  return made;}
const kbAxDesc=plan=>{if(plan.none)return '0';const c=new Map();for(const p of plan.pieces){const k=p.cutTo?'✂ '+p.code+' '+fmt(p.cutTo/10,1)+' cm':p.code;c.set(k,(c.get(k)||0)+1);}
  const gs=plan.grades||[],gr=gs.length?' ('+kbAxT('grades',[fmt(Math.min(...gs),2)+(Math.max(...gs)-Math.min(...gs)>0.005?' … '+fmt(Math.max(...gs),2):'')]) +')':'';
  return fmt(plan.gap/10,1)+' cm = '+[...c].map(([k,n])=>(n>1?n+'× ':'')+k).join(' + ')+gr;};
function kbAxFill(pairs,aSeg){const W=kbAxW(),cands=[];
  // KROK 35: varianty výplně – nejméně dílů, pak kratší segmenty (víc spojů = víc zlomů do limitu na změnu sklonu)
  for(const [a,b] of pairs){const pa=kbAxFind(a),pb=kbAxFind(b);if(!pa||!pb)continue;const first=kbAxPlan(pa,pb);if(first.none)continue;
    const fp=data.byCode.get(segById(pa.seg)?.code),Ls=[...new Set(data.parts.filter(q=>q.typ==='segment_rov'&&q.scale===fp?.scale&&q.shape!=='dxf'&&q.length>0).map(q=>q.length))].sort((x,y)=>y-x);
    const list=first.error?[]:[first];for(const m of Ls){const pl=kbAxPlan(pa,pb,m);if(!pl.error&&!pl.none&&!list.some(q=>q.pieces.length===pl.pieces.length))list.push(pl);}
    if(!list.length){toast(first.error,true,8000);return false;}
    list.sort((x,y)=>x.pieces.length-y.pieces.length);cands.push(list);}
  if(!cands.length){toast(W.none,false,4000);return false;}
  // výška posouvané sestavy – jeden posun h platný pro všechny mezery (sklony navazují se zlomy do limitu)
  // KROK 36: ve výšce se posune jen sestava bez zámku výšky – nejdřív posouvaná, pak cílové; když jsou všechny zamčené, jen rampa
  const lifters=[],addL=seg=>{if(seg==null||lifters.some(l=>l.ids.has(seg)))return;const ids=kbAxSecIds(seg);if(kbAxMovable(seg)&&![...ids].some(id=>segById(id)?.zLock))lifters.push({seg,ids});};
  addL(aSeg);for(const list of cands){addL(list[0].from.seg);addL(list[0].to.seg);}
  let X=null;const solve=todo=>{let lo=-Infinity,hi=Infinity;for(const pl of todo){const e=kbAxEnv(pl,1);if(!e)return null;
      pl.sg=X?(X.ids.has(pl.to.seg)?1:X.ids.has(pl.from.seg)?-1:0):0;
      if(!pl.sg){if(pl.dz<e.dmin-1e-6||pl.dz>e.dmax+1e-6)return null;continue;}
      const a=(e.dmin-pl.dz)/pl.sg,b=(e.dmax-pl.dz)/pl.sg;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));}
    if(lo>hi+1e-6)return null;const h=lo>0?Math.min(hi,lo+0.2):hi<0?Math.max(lo,hi-0.2):0;
    for(const pl of todo){pl.grades=kbAxGrades(pl,pl.dz+(pl.sg||0)*h);if(!pl.grades)return null;}return {h,todo};};
  const combos=cands.reduce((acc,list)=>acc.flatMap(c=>list.map(pl=>[...c,pl])),[[]]).sort((x,y)=>x.reduce((a,p)=>a+p.pieces.length,0)-y.reduce((a,p)=>a+p.pieces.length,0));
  let sol=null;for(const x of lifters.length?lifters:[null]){for(const c of combos){X=x;sol=solve(c);if(sol){sol.X=x;break;}}if(sol)break;}
  if(!sol){toast(kbAxT('noRamp',[cands.map(l=>fmt(l[0].gap/10,1)).join(' + ')])+(lifters.length<2?' '+W.lockHint:''),true,10000);return false;}
  const {h,todo}=sol,hz=Math.round(h*10)/10,nm=sol.X?(sectionOf(sol.X.seg)?.name||'#'+sol.X.seg):'';
  if(!confirm(W.ask+'\n'+todo.map(kbAxDesc).join('\n')+(Math.abs(hz)>=0.1?'\n'+kbAxT('lift',[fmt(Math.abs(hz),1),hz>0?W.up:W.down,nm]):'')))return false;
  pushUndo();if(Math.abs(h)>1e-6&&sol.X){for(const r of kbAxRoots(sol.X.seg))r.z=(r.z||0)+h;refresh();}
  for(const pl of todo){const m=kbAxApply(pl);refresh();if(m===null){toast(W.notAxis,true,6000);break;}}
  toast(kbAxT('filled',[todo.map(kbAxDesc).join('; ')])+(Math.abs(hz)>=0.1?' '+kbAxT('lift',[fmt(Math.abs(hz),1),hz>0?W.up:W.down,nm]):''),false,9000);return true;}
// KROK 37: kdo se posune – sestava bez zámku polohy. Spoj 1: A (pokud smí), jinak B na osu A. Spoj 2: A po ose B (pokud se A posouvala), jinak C na osu A.
function kbAxAlignTo(mv,fx){const deg=T.norm(fx.out+180-mv.out),u=kbAxU(fx),roots=kbAxRoots(mv.seg);
  let mg=0;if(mv.lock===fx.lock){const fp=data.byCode.get(segById(fx.seg)?.code),need=fx.lock==='U'?'AA':'UU',red=fp&&data.parts.find(q=>q.typ==='segment_spoj'&&q.scale===fp.scale&&q.lock===need&&T.trackCount(q)===T.trackCount(fp));mg=red?red.length:0;} // místo pro XA/XU
  const t=Math.max(mg,(mv.x-fx.x)*u[0]+(mv.y-fx.y)*u[1]);kbAxXform(roots,mv.x,mv.y,deg,0,0);kbAxXform(roots,0,0,0,fx.x+t*u[0]-mv.x,fx.y+t*u[1]-mv.y);return t;}
const kbAxOnAxis=(p,q)=>{const u=kbAxU(q),d=[p.x-q.x,p.y-q.y];return Math.abs(T.norm(p.out-q.out-180))<=0.2&&Math.abs(kbAxCross(u,d))<=1&&d[0]*u[0]+d[1]*u[1]>=-0.5;};
function kbAxPick(p){const W=kbAxW(),st=kbAx.st;
  // 1. konec sestavy A
  if(!st.a1){if(!kbAxMovable(p.seg)){toast(W.locked,true,6000);return;}st.a1=kbAxKey(p);st.aSeg=p.seg;toast(W.pickB,false,6000);return;}
  // 2. cíl prvního páru
  if(!st.b){if(kbAxSecIds(st.aSeg).has(p.seg)){if(kbAxKey(p)!==st.a1){st.a1=kbAxKey(p);toast(W.pickB,false,6000);}return;}
    const a=kbAxFind(st.a1);if(!a){kbAx.st={};return;}let t;
    if(kbAxFree(a.seg)){pushUndo();t=kbAxAlignTo(a,p);refresh();st.mover='A';}
    else if(kbAxFree(p.seg)){pushUndo();t=kbAxAlignTo(p,a);refresh();st.mover='B';}
    else if(kbAxOnAxis(a,p)){t=(a.x-p.x)*kbAxU(p)[0]+(a.y-p.y)*kbAxU(p)[1];st.mover='-';}
    else{toast(W.bothLocked,true,8000);return;}
    st.b=kbAxKey(p);toast(kbAxT('done1',[fmt(t/10,1)]),false,9000);return;}
  // 3. druhý konec téže sestavy
  if(!st.a2){if(!kbAxSecIds(st.aSeg).has(p.seg)){kbAx.st={};kbAxPick(p);return;}if(kbAxKey(p)===st.a1)return;st.a2=kbAxKey(p);toast(W.pickC,false,6000);return;}
  // 4. cíl druhého páru
  if(kbAxSecIds(st.aSeg).has(p.seg)){st.a2=kbAxKey(p);return;}
  const a1=kbAxFind(st.a1),b=kbAxFind(st.b),a2=kbAxFind(st.a2);if(!a1||!b||!a2){kbAx.st={};toast(W.notAligned,true,5000);return;}
  const pairs=[[st.a1,st.b],[st.a2,kbAxKey(p)]],aS=st.aSeg;
  if(st.mover!=='A'||!kbAxFree(a1.seg)){// A stojí: druhý cíl C se zarovná na osu konce A
    let s2;if(kbAxFree(p.seg)&&!kbAxSecIds(b.seg).has(p.seg)){pushUndo();s2=kbAxAlignTo(p,a2);refresh();}
    else if(kbAxOnAxis(p,a2)){s2=(p.x-a2.x)*kbAxU(a2)[0]+(p.y-a2.y)*kbAxU(a2)[1];}
    else{toast(W.bothLocked,true,8000);return;}
    const b2=kbAxFind(st.b),a12=kbAxFind(st.a1),g1=b2&&a12?(a12.x-b2.x)*kbAxU(b2)[0]+(a12.y-b2.y)*kbAxU(b2)[1]:0;
    kbAx.st={};toast(kbAxT('done2',[fmt(g1/10,1),fmt(s2/10,1)]),false,8000);kbAxDraw();setTimeout(()=>{if(kbAxFill(pairs,aS))kbAxDraw();},60);return;}
  const uB=kbAxU(b),uC=kbAxU(p),dA=[a1.x-b.x,a1.y-b.y];
  if(Math.abs(T.norm(a1.out-b.out-180))>0.2||Math.abs(kbAxCross(uB,dA))>1){kbAx.st={};toast(W.notAligned,true,6000);return;}
  const dAng=T.norm(a2.out-p.out-180);if(Math.abs(dAng)>0.2){toast(kbAxT('angle',[fmt(Math.abs(dAng),1)]),true,9000);return;}
  const tCur=dA[0]*uB[0]+dA[1]*uB[1];let t,s;const den=kbAxCross(uB,[-uC[0],-uC[1]]);
  if(Math.abs(den)<1e-6){const lat=kbAxCross(uC,[a2.x-p.x,a2.y-p.y]);if(Math.abs(lat)>1){toast(kbAxT('parallel',[fmt(Math.abs(lat),1)]),true,8000);return;}t=tCur;s=(a2.x-p.x)*uC[0]+(a2.y-p.y)*uC[1];}
  else{const v=[a2.x-a1.x,a2.y-a1.y],w=[p.x-b.x-v[0],p.y-b.y-v[1]];t=kbAxCross(w,[-uC[0],-uC[1]])/den;s=kbAxCross(uB,w)/den;}
  if(t<-0.5||s<-0.5){toast(kbAxT('overlap',[fmt(Math.min(t,s),1)]),true,8000);return;}
  pushUndo();kbAxXform(kbAxRoots(a1.seg),0,0,0,(t-tCur)*uB[0],(t-tCur)*uB[1]);refresh();
  kbAx.st={};toast(kbAxT('done2',[fmt(t/10,1),fmt(s/10,1)]),false,8000);kbAxDraw();
  setTimeout(()=>{if(kbAxFill(pairs,aS))kbAxDraw();},60);}
function kbAxDraw(cur){if(!kbAx)return;const g=kbAx.layer;if(g.parentNode!==svg||g.nextSibling)svg.append(g);g.replaceChildren();const k=kbZqK(),st=kbAx.st,LEN=30000;
  const role=key=>key===st.a1||key===st.a2?'#ea580c':key===st.b?'#7c3aed':null;
  for(const p of kbAxEnds()){const u=kbAxU(p),key=kbAxKey(p),c=role(key);
    el('line',{x1:p.x,y1:p.y,x2:p.x+u[0]*LEN,y2:p.y+u[1]*LEN,stroke:c||'#0e7490','stroke-opacity':c?0.95:0.6,'stroke-width':c?1.6:1,'stroke-dasharray':`${7*k} ${5*k}`,'vector-effect':'non-scaling-stroke'},g);
    el('circle',{cx:p.x,cy:p.y,r:(c?7:5)*k,fill:c||'#fff',stroke:c||'#0e7490','stroke-width':2,'vector-effect':'non-scaling-stroke'},g);}
  if(cur)el('circle',{cx:cur.x,cy:cur.y,r:10*k,fill:'none',stroke:'#16a34a','stroke-width':2.5,'vector-effect':'non-scaling-stroke'},g);}
function kbAxStop(){if(!kbAx)return;const z=kbAx;kbAx=null;window.__kbAxOn=false;for(const [t,f] of z.h)window.removeEventListener(t,f,true);z.obs.disconnect();z.layer.remove();svg.style.cursor=z.cursor;const b=document.getElementById('kbAxBtn');if(b)b.setAttribute('aria-pressed','false');}
function kbAxStart(){if(kbAx){kbAxStop();return;}const M=MAIN();if(M?.main3D){toast(kbAxW().need2D,true);return;}if(kbZq)kbZqStop();
  const layer=el('g',{id:'kbAxLayer','pointer-events':'none'},svg);kbAx={layer,h:[],st:{},cursor:svg.style.cursor};svg.style.cursor='crosshair';
  window.__kbAxOn=true;const b=document.getElementById('kbAxBtn');if(b)b.setAttribute('aria-pressed','true');toast(kbAxW().start,false,7000);
  const inSvg=e=>e.target===svg||svg.contains(e.target),stop=e=>{e.preventDefault();e.stopImmediatePropagation();};
  const pt=e=>{const m=svg.getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return [q.x,q.y];};
  const near=e=>{const [x,y]=pt(e),tol=14*kbZqK();let best=null,bd=tol;for(const p of kbAxEnds()){const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;best=p;}}return best;};
  const on=(t,f)=>{window.addEventListener(t,f,true);kbAx.h.push([t,f]);};
  on('pointermove',e=>{if(!inSvg(e))return;kbAxDraw(near(e));});
  on('pointerdown',e=>{if(!inSvg(e))return;stop(e);if(e.button!==0){kbAxStop();return;}const p=near(e);if(!p)return;kbAxPick(p);kbAxDraw(p);});
  for(const t of ['pointerup','mousedown','mouseup','click','dblclick','contextmenu'])on(t,e=>{if(inSvg(e))stop(e);});
  on('keydown',e=>{if(e.key==='Escape'){stop(e);kbAxStop();}else if(e.key==='Enter'&&kbAx.st.a1&&kbAx.st.b&&!kbAx.st.a2){stop(e);const pr=[[kbAx.st.a1,kbAx.st.b]],aS=kbAx.st.aSeg;kbAx.st={};if(kbAxFill(pr,aS))kbAxDraw();}});
  kbAx.obs=new MutationObserver(()=>{if(kbAx)requestAnimationFrame(()=>kbAxDraw());});kbAx.obs.observe(svg,{attributes:true,attributeFilter:['viewBox']});
  kbAxDraw();document.activeElement?.blur?.();}
window.kbAxLang=()=>{const b=document.getElementById('kbAxBtn');if(b){b.title=kbAxW().tip;b.setAttribute('aria-label',kbAxW().tip);}};
// KROK 38: tlačítko vedle „Položit na…“ (řádek s vrstvou a Z), ne mezi měřicími nástroji
/* KROK 54: tlačítko Osy konců je v panelu Vybraný díl (sekce Osy konců), ne v horní liště */(()=>{return;const b=document.createElement('button');b.id='kbAxBtn';b.type='button';b.textContent='⇥⇤';b.setAttribute('aria-pressed','false');
  b.style.cssText='font-weight:700;min-width:34px;width:auto!important;flex:0 0 auto!important;padding:0 9px!important;height:30px;margin-left:6px;display:inline-flex!important;align-items:center;justify-content:center';b.onclick=()=>kbAxStart();
  let n=0;const put=()=>{const ref=document.getElementById('kbAlignZBtn');if(ref){ref.after(b);window.kbAxLang();return;}if(++n<50){setTimeout(put,100);return;}(document.getElementById('kbZqBtn')||document.querySelector('.toolbar-left'))?.after(b);window.kbAxLang();};put();})();
// KROK 23: „Zarovnat Z na…“ – spodní plocha vybraných dílů drah a horní plocha dílu dráhy v bodě kliknutí
function kbSelBottom(){if(!result)return null;let m=null;for(const id of selSegIds()){const gm=result.pose.get(id);if(!gm)continue;const b=Math.min(gm.zs,gm.ze)-(gm.part.height||0);if(m==null||b<m)m=b;}for(const b of kbSelBeds()){const z=kbBedZ(b);if(m==null||z<m)m=z;}return m;}
function kbTopAt(x,y,skipSel){if(!result)return null;const skip=skipSel?new Set(selSegIds()):new Set();let best=null;
  const inside=poly=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;};
  for(const gm of result.pose.values()){const s=gm.s;if(!s||skip.has(s.id)||segHidden(s))continue;let o;try{o=T.outline(gm);}catch(e){continue;}if(!inside(o.poly))continue;
    let bs=0,bd=Infinity;const L=gm.g.L||0;for(let i=0;i<=32;i++){const sv=L*i/32,lp=gm.g.at(sv),w=gm.toW(lp.x,lp.y),d=(w[0]-x)**2+(w[1]-y)**2;if(d<bd){bd=d;bs=sv;}}
    const top=T.zAt(gm,bs);if(Number.isFinite(top)&&(!best||top>best.top))best={top,id:s.id,name:'#'+s.id+' '+String(s.code).replace(/^TEST-/,'')};}
  return best;}
// KROK 21: podklad pro tisk plánu – viditelné díly drah (obrys, střed, směr, kód, Rondela)
function kbPrintSegs(){if(!result)return [];const out=[];for(const b of kbBeds()){if(kbBedLayer(b).visible===false)continue;const c=kbBedPolyC(b);if(!c)continue;out.push({id:-b.id,code:b.code,poly:c.P.map(p=>[p[0],p[1]]),x:c.cx,y:c.cy,ang:b.h||0,L:c.gm.L||c.gm.part.length||0,w:c.gm.W||c.gm.part.width||0,z:kbBedZ(b),ron:null});}/* KROK 62 */
  for(const gm of result.pose.values()){const s=gm.s;if(!s||segHidden(s))continue;let o;try{o=T.outline(gm);}catch(e){continue;}
    const mid=gm.g.at(gm.g.L/2),mp=gm.toW(mid.x,mid.y);
    out.push({id:s.id,code:s.code,poly:o.poly.map(p=>[p[0],p[1]]),x:mp[0],y:mp[1],ang:gm.h+mid.h,L:gm.g.L,w:gm.part.width,z:Math.max(gm.zs??0,gm.ze??0),
      ron:s.ron?{id:s.ron.id,base:s.ron.base,ext:s.ron.ext,n:s.ron.n}:null});}
  return out;}
// KROK 30: označení sloupků pro tisk (stejný text jako ve výkresu, L/P se stejným textem jen jednou)
function kbPrintPosts(){if(!result)return [];const lab=kbCols().map(c=>({c,...postLabel(c)})),out=[];
  for(const L of lab){const c=L.c,p=c.items[0];if(c.side>0){const mate=lab.find(o=>o.c.side<0&&o.c.items[0].section===p.section&&Math.abs(o.c.items[0].d-p.d)<1);if(mate&&mate.t===L.t)continue;}
    const cx=c.post.reduce((a,q)=>a+q[0],0)/c.post.length,cy=c.post.reduce((a,q)=>a+q[1],0)/c.post.length,[nx,ny]=T.leftNormal(c.dirH),r=Math.max(...c.post.map(q=>Math.hypot(q[0]-cx,q[1]-cy)));
    out.push({x:cx,y:cy,ux:nx*c.side,uy:ny*c.side,r,t:L.t,bad:!!L.bad,z:!!c.zEnd});}
  return out;}
// KROK 43: 3D plochy drah v souřadnicích světa se drží, dokud se nezmění výsledek výpočtu, výběr ani vrstvy; při otáčení pohledu se jen promítnou
let kbF3=null;
function kbFaces3D(project,faces,outlines){if(!result)return;const M=MAIN(),key=(sel?.kind==='seg'?sel.id:'')+'|'+[...multi].join(',')+'|'+(M?.layers||[]).map(l=>(l.visible?1:0)+':'+(l.transparency||0)+':'+(l.deleted?1:0)+':'+(l.color||'')).join(',');
  if(!kbF3||kbF3.res!==result||kbF3.key!==key){const F=[],O=[];ITrackBridge.faces3DBuild((x,y,z)=>[x,y,z],F,O);kbF3={res:result,key,f:F,o:O};}
  for(const f of kbF3.f)faces.push({pts:f.pts.map(q=>project(q[0],q[1],q[2])),color:f.color,alpha:f.alpha,boardId:f.boardId,drSeg:f.drSeg,dr:f.dr});
  if(outlines)for(const l of kbF3.o)outlines.push([project(l[0][0],l[0][1],l[0][2]),project(l[1][0],l[1][1],l[1][2])]);}
const kbjEsc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
/* KROK 79: SPOJIT VOLNÉ KONCE („Spojit vše“) – hledá spojení volných konců dílů z katalogových dílů.
   V1: stávající díly se v půdorysu nehýbou (jen nové díly; výšky nových dílů dopočítané). Varianty od nejjednodušších:
   rovné bez krácení → oblouky → esíčka / oblouk–rovná–oblouk; krácené díly ✂ až jako další možnosti.
   Sklon: max. stoupání (pole v nástroji, výchozí limit programu) a limity zlomu z režimu Expert. */
const KBJ={tolExact:1.0,tolLat:2.5,minCut:20,maxRun:4000,maxPairDist:4000,maxPcs:30};
function kbjNorm(a){return T.norm(a);}
const kbjCatCache=new Map();function kbjCatalog(scale,width){const ck=scale+'|'+Math.round(width);if(kbjCatCache.has(ck)&&kbjCatCache.get(ck).parts===data.parts)return kbjCatCache.get(ck).C;const C=kbjCatalog0(scale,width);kbjCatCache.set(ck,{parts:data.parts,C});return C;}
function kbjCatalog0(scale,width){const ok=p=>p.scale===scale&&Math.abs((p.width||0)-width)<0.6&&p.shape!=='dxf'&&!p.ron;
  const st=data.parts.filter(p=>ok(p)&&p.typ==='segment_rov'&&p.lock==='UA'&&p.length>0).map(p=>({code:p.code,len:p.length})).sort((a,b)=>b.len-a.len);
  const xu=data.parts.find(p=>ok(p)&&p.typ==='segment_spoj'&&p.lock==='UU'),xa=data.parts.find(p=>ok(p)&&p.typ==='segment_spoj'&&p.lock==='AA');
  const arcs=new Map();for(const p of data.parts.filter(p=>ok(p)&&p.typ==='segment_obl'&&p.lock==='UA'&&p.angle>0)){const R=Math.round((p.Rin+p.Rout)/2*10)/10;if(!arcs.has(R))arcs.set(R,[]);arcs.get(R).push({code:p.code,angle:p.angle,R});}
  const groups=[];for(const [R,ps] of arcs){ps.sort((a,b)=>b.angle-a.angle);const g=ps.reduce((a,p)=>{const f=(x,y)=>y<1e-6?x:f(y,x%y);return a?f(a,p.angle):p.angle;},0);groups.push({R,ps,base:g});}
  /* součty rovných dílů (nejméně kusů) */
  const sums=new Map();const rec=(i,tot,list)=>{if(list.length>7||tot>KBJ.maxRun)return;const k=Math.round(tot*10);const o=sums.get(k);if(!o||o.length>list.length)sums.set(k,list.slice());
    for(let j=i;j<st.length;j++){list.push(st[j]);rec(j,tot+st[j].len,list);list.pop();}};rec(0,0,[]);
  const sumArr=[...sums].map(([k,l])=>({len:k/10,pcs:l})).sort((a,b)=>a.len-b.len);
  const sum2=sumArr.filter(s=>s.pcs.length<=2&&s.len>0&&s.len<=2000).map(s=>s.len);const byN=[];for(const s of sumArr){(byN[s.pcs.length]=byN[s.pcs.length]||[]).push(s);}return {st,xu,xa,groups,sumArr,sum2,byN};}
function kbjNearest(arr,v){let lo=0,hi=arr.length-1;while(lo<hi){const m=(lo+hi)>>1;if(arr[m].len<v)lo=m+1;else hi=m;}let best=arr[lo];if(lo>0&&Math.abs(arr[lo-1].len-v)<Math.abs(best.len-v))best=arr[lo-1];return best;}
/* rozklad délky L na rovné díly; conn = spojka uvnitř úseku; cut: povolit jeden krácený díl */
function kbjDecomp(C,L,conn,cut){let need=L-(conn?conn.length:0);if(need<-KBJ.tolExact)return null;const out=[];if(conn)out.push({k:'x',code:conn.code,len:conn.length,conn});
  if(Math.abs(need)<=KBJ.tolExact)return {pcs:out,cuts:0,err:need};
  const n=kbjNearest(C.sumArr,need);if(n&&Math.abs(n.len-need)<=KBJ.tolExact){for(const p of n.pcs)out.push({k:'s',code:p.code,len:p.len});return {pcs:out,cuts:0,err:need-n.len};}
  if(!cut)return null;let best=null;const asc=C.st.slice().reverse();
  /* KROK 82: nejméně kusů – zbytek do jednoho kráceného dílu; až 7 dalších kusů (i katalog bez dlouhých rovných) */
  for(let c=0;c<C.byN.length&&!best;c++)for(const s of C.byN[c]||[]){const r=need-s.len;if(r<KBJ.minCut)continue;const base=asc.find(p=>p.len>r+0.5);if(!base)continue;best={n:c+1,s,base,r};break;}
  if(!best)return null;for(const p of best.s.pcs)out.push({k:'s',code:p.code,len:p.len});out.push({k:'s',code:best.base.code,len:best.r,cut:Math.round(best.r*10)/10});return {pcs:out,cuts:1,err:0};}
function kbjArcPcs(g,a){/* skupina oblouků o celkovém úhlu a (se znaménkem) – nejvíc velkých kusů */let rest=Math.abs(a);const out=[];for(const p of g.ps){while(rest>=p.angle-1e-6){out.push({k:'c',code:p.code,R:g.R,turn:Math.sign(a)*p.angle});rest-=p.angle;}}return rest>1e-6?null:out;}
function kbjArcDisp(R,a,h0){const A=Math.abs(a)*Math.PI/180,x=R*Math.sin(A),y=Math.sign(a)*R*(1-Math.cos(A));const c=Math.cos(h0*Math.PI/180),s=Math.sin(h0*Math.PI/180);return [x*c-y*s,x*s+y*c];}
/* geometrie řešení: úseky [L0, oblouk1, L1, oblouk2, L2] v souřadnicích konce A (směr jízdy 0°) */
function kbjSolve(C,bx,by,hb,needConn,lim){const res=[];const U=h=>[Math.cos(h*Math.PI/180),Math.sin(h*Math.PI/180)];const conn=needConn;
  const push=(runs,arcsDef,family)=>{for(const cut of [false,true]){const dec=[];let cuts=0,okc=false,fail=false;
      for(let i=0;i<3;i++){const L=runs[i];if(L==null){dec.push(null);continue;}const useC=conn&&!okc&&L>=conn.length-KBJ.tolExact;const d=kbjDecomp(C,L,useC?conn:null,cut);if(!d){fail=true;break;}if(useC)okc=true;cuts+=d.cuts;dec.push(d);}
      if(fail||(conn&&!okc)||cuts>2)continue;const pcs=[];
      const addRun=i=>{if(dec[i])pcs.push(...dec[i].pcs);};addRun(0);if(arcsDef[0])pcs.push(...arcsDef[0]);addRun(1);if(arcsDef[1])pcs.push(...arcsDef[1]);addRun(2);
      if(!pcs.length)continue;res.push({pcs,cuts,arcs:arcsDef.filter(Boolean).length,family,n:pcs.length,len:pcs.reduce((a,p)=>a+(p.k==='c'?p.R*Math.abs(p.turn)*Math.PI/180:p.len),0)});break;}};
  const par=Math.abs(kbjNorm(hb))<0.3,anti=Math.abs(Math.abs(kbjNorm(hb))-180)<0.3;
  if(par&&Math.abs(by)<=KBJ.tolLat&&bx>0)push([bx,null,null],[null,null],'rovně');
  for(const g1 of C.groups){
    /* jeden oblouk: a1 = hb */
    {const a1=kbjNorm(hb);if(!par&&!anti&&Math.abs(a1)<=180){const k=Math.abs(a1)/g1.base;if(Math.abs(k-Math.round(k))<0.3/g1.base){const pa=kbjArcPcs(g1,Math.round(k)*g1.base*Math.sign(a1));
      if(pa){const [cx,cy]=kbjArcDisp(g1.R,a1,0),qx=bx-cx,qy=by-cy,u2=U(a1),L2=qy/u2[1],L0=qx-L2*u2[0];if(L0>-KBJ.tolExact&&L2>-KBJ.tolExact)push([Math.max(0,L0),null,Math.max(0,L2)],[pa,null],'oblouk');}}}}
    /* dva oblouky */
    for(let k1=1;k1*g1.base<=180+1e-6;k1++)for(const sg of [1,-1]){const a1=sg*k1*g1.base,a2=kbjNorm(hb-a1);if(Math.abs(a2)<1e-6||Math.abs(a2)>180)continue;if(Math.abs(a1)+Math.abs(a2)>Math.min(270,Math.abs(kbjNorm(hb))+120))continue;/* bez zbytečných smyček */const p1=kbjArcPcs(g1,a1);if(!p1)continue;
      for(const g2 of C.groups){const k2=Math.abs(a2)/g2.base;if(Math.abs(k2-Math.round(k2))>0.3/g2.base)continue;const p2=kbjArcPcs(g2,Math.round(k2)*g2.base*Math.sign(a2));if(!p2)continue;
        const [c1x,c1y]=kbjArcDisp(g1.R,a1,0),[c2x,c2y]=kbjArcDisp(g2.R,a2,a1),u1=U(a1);
        if(par||anti){/* rovnoběžné konce: L1 z příčného posunu, L0+L2 z podélného */const s1=u1[1];if(Math.abs(s1)<1e-6)continue;const L1=(by-c1y-c2y)/s1;if(L1<-KBJ.tolExact)continue;
          const S=bx-c1x-c2x-Math.max(0,L1)*u1[0];if(par){if(S<-KBJ.tolExact)continue;push([null,Math.max(0,L1)||null,Math.max(0,S)],[p1,p2],'esíčko');}
          else push(S>=0?[S,Math.max(0,L1)||null,null]:[null,Math.max(0,L1)||null,-S],[p1,p2],'obrat');}
        else{const u2=U(hb);const L1s=[0,...C.sum2];const seen=new Set();
          for(const L1 of L1s){const qx=bx-c1x-L1*u1[0]-c2x,qy=by-c1y-L1*u1[1]-c2y,L2=qy/u2[1],L0=qx-L2*u2[0];if(L0<-KBJ.tolExact||L2<-KBJ.tolExact)continue;const key=Math.round(L0)+':'+Math.round(L2);if(seen.has(key))continue;seen.add(key);
            push([Math.max(0,L0),L1||null,Math.max(0,L2)],[p1,p2],'oblouk–rovná–oblouk');if(res.length>1500)break;}}}}}
  return res;}
/* kontrola skutečnou geometrií dílů (localGeom) a orientace (zámky, převrácení, otočení) */
function kbjBuildChain(sol,lA,lB){let ex=lA;const out=[];for(const p of sol.pcs){const part=data.byCode.get(p.code);if(!part)return null;
    if(p.k==='x'){const lk=T.locks(part);if(!T.compatible(lk.s,ex))return null;out.push({...p,rev:false,flipped:false});ex=lk.e;continue;}
    const rev=ex==='U';const flipped=p.k==='c'?(rev?p.turn<0:p.turn>0):false;out.push({...p,rev,flipped});ex=rev?'U':'A';}
  if(!T.compatible(ex,lB))return null;return out;}
function kbjTrace(chain){let x=0,y=0,h=0;for(const p of chain){const part=data.byCode.get(p.code);const g=T.localGeom(part,p.flipped,p.cut?{l:p.cut,r:p.cut}:null);let dx,dy,dh;
    if(!p.rev){dx=g.end.x;dy=g.end.y;dh=g.end.h;}else{dh=-g.end.h;const c=Math.cos((h-g.end.h-180)*Math.PI/180),s=Math.sin((h-g.end.h-180)*Math.PI/180);
      const wx=-g.end.x*c+g.end.y*s,wy=-g.end.x*s-g.end.y*c;x+=wx;y+=wy;h+=dh;p.L=g.L;continue;}
    const c=Math.cos(h*Math.PI/180),s=Math.sin(h*Math.PI/180);x+=dx*c-dy*s;y+=dx*s+dy*c;h+=dh;p.L=g.L;}
  return {x,y,h};}
/* sklon nových dílů: rampa v mezích zlomu, max. stoupání */
function kbjGrades(chain,dz,gOut,gIn,max){const n=chain.length,Ls=chain.map(p=>p.L),limV=T.SETTINGS.kinkLimit,limC=T.SETTINGS.kinkLimitConcave??limV;
  const lo=[],hi=[];for(let i=0;i<n;i++){const a=i+1,b=n-i;lo.push(Math.max(gOut-a*limV,gIn-b*limC,-max));hi.push(Math.min(gOut+a*limC,gIn+b*limV,max));if(lo[i]>hi[i]+1e-9)return null;}
  const rise=c=>Ls.reduce((s,L,i)=>s+Math.min(hi[i],Math.max(lo[i],c))*L/100,0);let a=-max-50,b=max+50;if(rise(a)>dz+0.01||rise(b)<dz-0.01)return null;
  for(let k=0;k<60;k++){const m=(a+b)/2;if(rise(m)<dz)a=m;else b=m;}const c=(a+b)/2;return Ls.map((L,i)=>Math.round(Math.min(hi[i],Math.max(lo[i],c))*10000)/10000);}
function kbjEnds(){if(!result)return [];const out=[];const vis=s=>s&&!segHidden(s)&&(!kbjScope||kbjScope.has(s.id));
  for(const p of result.conn.free){const s=segById(p.seg);if(!vis(s)||s.link)continue;const gm=result.pose.get(p.seg);out.push({key:p.seg+':'+p.port,seg:p.seg,port:p.port,x:p.x,y:p.y,z:p.z,out:p.out,lock:p.lock,scale:p.scale,width:p.width||gm.part.width,g:(p.port==='e'?1:-1)*(gm.G||0),branch:false});}
  for(const p of result.conn.freeF||[]){const s=segById(p.seg);if(!vis(s))continue;const gm=result.pose.get(p.seg);out.push({key:p.seg+':f',seg:p.seg,port:'f',x:p.x,y:p.y,z:p.z,out:p.out,lock:p.lock,scale:p.scale,width:p.width||gm.part.width,g:gm.G||0,branch:true});}
  return out;}
/* všechna řešení pro dvojici konců (A = připojovaný konec, B = cíl) */
function kbjPair(A,B,opt){if(A.branch&&!B.branch)[A,B]=[B,A];if(A.branch)return [];if(A.scale!==B.scale||Math.abs(A.width-B.width)>0.6||A.seg===B.seg)return [];
  const d=Math.hypot(B.x-A.x,B.y-A.y);if(d>KBJ.maxPairDist)return [];
  /* KROK 83: konce se už dotýkají (poloha i směr sedí), jen výška / sklon ne → spojení bez dílů, výšky dořeší kbjHeights */
  if(d<=KBJ.tolLat){if(Math.abs(kbjNorm(B.out+180-A.out))<=0.5&&T.compatible(A.lock,B.lock))return [{A,B,chain:[],cuts:0,arcs:0,n:0,len:0,family:'jen výška',maxG:0,err:d,zOnly:true}];return [];}
  const C=kbjCatalog(A.scale,A.width);
  const needConn=A.lock===B.lock?(A.lock==='A'?C.xu:C.xa):null;if(A.lock===B.lock&&!needConn)return [];
  const c=Math.cos(-A.out*Math.PI/180),s=Math.sin(-A.out*Math.PI/180),dx=B.x-A.x,dy=B.y-A.y,bx=dx*c-dy*s,by=dx*s+dy*c,hb=kbjNorm(B.out+180-A.out);
  const raw=kbjSolve(C,bx,by,hb,needConn);const out=[],seen=new Set();
  const cst=r=>r.n+4*r.cuts+3*r.arcs+r.len/1000;raw.sort((p,q)=>cst(p)-cst(q));
  for(const r of raw){const ch=kbjBuildChain(r,A.lock,B.lock);if(!ch)continue;if(ch.length>KBJ.maxPcs)continue;const t=kbjTrace(ch);const err=Math.hypot(t.x-bx,t.y-by),ea=Math.abs(kbjNorm(t.h-hb));if(err>KBJ.tolLat||ea>0.3)continue;
    const sig=ch.map(p=>p.code+(p.cut?'✂'+p.cut:'')+(p.rev?'r':'')+(p.flipped?'f':'')).join(',');if(seen.has(sig))continue;seen.add(sig);
    const L=ch.reduce((a,p)=>a+p.L,0);if(L>2*d+600)continue;let gr=kbjGrades(ch,B.z-A.z,A.g,-B.g,opt.max);const needZ=!gr;if(!gr){const u=Math.max(-opt.max,Math.min(opt.max,(B.z-A.z)/L*100));gr=ch.map(()=>Math.round(u*10000)/10000);}ch.forEach((p,i)=>p.grade=gr[i]);/* KROK 80: výšky dořeší kbjHeights */
    out.push({A,B,chain:ch,cuts:r.cuts,arcs:r.arcs,n:ch.length,len:L,family:r.family,maxG:Math.max(...gr.map(Math.abs)),err,needZ});if(out.length>=6)break;}
  return out;}
/* vložení řešení do scény (nové díly připojené ke konci A) */
function kbjApply(sol){let prev={seg:sol.A.seg,port:sol.A.port};const a0=segById(sol.A.seg);const made=[];if(sol.zOnly){for(const e of [sol.A,sol.B]){const r=rootOf(e.seg);if(r&&!r.att&&!r.link)r.keepRoot=true;}if(sol.B.branch){const x=segById(sol.A.seg);if(x)x.fromF={seg:sol.B.seg};}return made;}
  for(const e of [sol.A,sol.B]){const r=rootOf(e.seg);if(r&&!r.att&&!r.link)r.keepRoot=true;}/* stávající sestavy se v půdorysu nepohnou */
  for(const p of sol.chain){const part=data.byCode.get(p.code);const n={id:scene.nextId++,code:p.code,flipped:!!p.flipped,att:{to:prev.seg,toPort:prev.port,my:p.rev?'e':'s',side:0},grade:p.grade};
    if(a0?.layer!=null)n.layer=a0.layer;if(p.cut)n.cut={l:p.cut,r:p.cut,piece:true};if(a0?.noBed)n.noBed=true;scene.segs.push(n);made.push(n.id);prev={seg:n.id,port:p.rev?'s':'e'};}
  if(sol.B.branch){const last=segById(made[made.length-1]);if(last)last.fromF={seg:sol.B.seg};}return made;}
/* dvojice → nejlepší sady spojení (každý konec nejvýš jednou) */
function kbjPlan(opt){const E=kbjEnds();const pairs=[];
  for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){const s=kbjPair(E[i],E[j],opt);if(s.length)pairs.push({i,j,sols:s});}
  const cost=s=>s.n+4*s.cuts+3*s.arcs+s.len/1000;
  const tops=[];const n=E.length,used=new Set();let cnt=0;
  const rec=(k,cur)=>{if(++cnt>200000)return;while(k<n&&used.has(k))k++;if(k>=n){if(!cur.length)return;const sc=cur.length*1000-cur.reduce((a,p)=>a+cost(p.sols[0]),0);tops.push({sc,set:cur.slice()});tops.sort((a,b)=>b.sc-a.sc);if(tops.length>5)tops.pop();return;}
    used.add(k);rec(k+1,cur);for(const p of pairs){if(p.i!==k||used.has(p.j))continue;used.add(p.j);cur.push(p);rec(k+1,cur);cur.pop();used.delete(p.j);}used.delete(k);};
  rec(0,[]);const set=tops[0]?.set||[];
  /* varianty: nejlepší sady dvojic; u nejlepší sady i záměna jedné dvojice za její další řešení */
  const vars=tops.map(t=>t.set.map(p=>p.sols[0]));for(const p of set)for(let r=1;r<p.sols.length&&vars.length<14;r++)vars.push(set.map(q=>q===p?q.sols[r]:q.sols[0]));
  const lone=E.filter((e,i)=>!set.some(p=>p.i===i||p.j===i));return {E,vars,lone,pairs};}
/* KROK 80: VOLNÉ SPOJOVÁNÍ – celé sestavy se smějí posunout a pootočit (jen vybrané / všechny bez 📌) tak, aby jejich volný konec
   přesně dosedl na vhodný volný konec (i odbočku); zbylé mezery dořeší řešič z verze 1. Posun max. 1,5 m, pootočení max. 45°. */
const KBJ2={maxMove:1500,maxTurn:45,budget:9000,gapPcs:2,gapCands:3};/* KROK 104: gapPcs = max. kusů rovné mezery, gapCands = délek mezery na dvojici konců */
function kbjComps(modeSel){if(!result)return [];const seen=new Set(),out=[];const selIds=new Set(selSegIds());
  for(const s of scene.segs){if(s.att||seen.has(s.id))continue;const ids=stackIds(s.id);for(const i of ids)seen.add(i);
    const segs=[...ids].map(segById).filter(Boolean);const roots=segs.filter(x=>!x.att);
    if(roots.length!==1||segs.some(x=>x.link||x.ron||x.pLock||segHidden(x)))continue;
    let ext=false;for(const [ka,kb] of result.conn.used){const a=+ka.split(':')[0],b=+kb.split(':')[0];if(ids.has(a)!==ids.has(b)){ext=true;break;}}
    for(const gm of result.pose.values())if(gm.pf?.joined&&ids.has(gm.pf.joined)&&!ids.has(gm.s.id))ext=true;if(ext)continue;
    if(modeSel&&!segs.some(x=>selIds.has(x.id)||kbjScope?.has(x.id)))continue;out.push({root:roots[0],ids,name:roots[0].sname||('#'+roots[0].id)});}
  return out;}
function kbjXf(e,c,dh,dz){const cs=Math.cos(dh*Math.PI/180),sn=Math.sin(dh*Math.PI/180),rx=e.x-c.from.x,ry=e.y-c.from.y;return {...e,x:c.to.x+rx*cs-ry*sn,y:c.to.y+rx*sn+ry*cs,out:T.norm(e.out+dh),z:e.z+dz};}
function kbjOutlines(ids,c,dh,dz){const out=[];for(const id of ids){const gm=result.pose.get(id);if(!gm)continue;let o;try{o=T.outline(gm);}catch(e){continue;}
  let poly=o.poly;if(c){const cs=Math.cos(dh*Math.PI/180),sn=Math.sin(dh*Math.PI/180);poly=poly.map(([x,y])=>{const rx=x-c.from.x,ry=y-c.from.y;return [c.to.x+rx*cs-ry*sn,c.to.y+rx*sn+ry*cs];});}
  out.push({id,poly,z:[Math.min(gm.zs,gm.ze)+(dz||0)-(gm.part.height||10),Math.max(gm.zs,gm.ze)+(dz||0)+70]});}return out;}
function kbjHit(A,B){for(const a of A)for(const b of B){if(!(a.z[0]<b.z[1]&&b.z[0]<a.z[1]))continue;if(T.overlap2D(a.poly,b.poly,2))return true;}return false;}
/* dvojice → sady (sdílené s verzí 1; s mezipamětí řešení dvojic) */
function kbjPlanE(E,opt,cache){const pairs=[];const key=e=>e.key+'@'+Math.round(e.x)+','+Math.round(e.y)+','+Math.round(e.out*10)+','+Math.round(e.z);
  for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){if(E[i].comp!=null&&E[i].comp===E[j].comp)continue;const k=key(E[i])+'|'+key(E[j]);let s=cache?.get(k);if(!s){s=kbjPair(E[i],E[j],opt);cache?.set(k,s);}if(s.length)pairs.push({i,j,sols:s});}
  const cost=s=>s.n+4*s.cuts+3*s.arcs+s.len/1000;const tops=[];const n=E.length,used=new Set();let cnt=0;
  const rec=(k,cur)=>{if(++cnt>100000)return;while(k<n&&used.has(k))k++;if(k>=n){const sc=cur.length*1000-cur.reduce((a,p)=>a+cost(p.sols[0]),0);tops.push({sc,set:cur.slice()});tops.sort((a,b)=>b.sc-a.sc);if(tops.length>5)tops.pop();return;}
    used.add(k);rec(k+1,cur);for(const p of pairs){if(p.i!==k||used.has(p.j))continue;used.add(p.j);cur.push(p);rec(k+1,cur);cur.pop();used.delete(p.j);}used.delete(k);};
  rec(0,[]);return {pairs,tops};}
function kbjFree(opt,modeSel){const t0=performance.now();const comps=kbjComps(modeSel);if(!comps.length)return {comps,leaves:[]};
  const E0=kbjEnds();const compOf=new Map();comps.forEach((c,ci)=>{for(const id of c.ids)compOf.set(id,ci);});
  const fixedEnds=E0.filter(e=>!compOf.has(e.seg)),compEnds=comps.map((c,ci)=>E0.filter(e=>compOf.get(e.seg)===ci).map(e=>({...e,comp:ci})));
  const fixedOut=kbjOutlines(scene.segs.filter(s=>!compOf.has(s.id)).map(s=>s.id));
  const limV=T.SETTINGS.kinkLimit,limC=T.SETTINGS.kinkLimitConcave??limV;
  /* blízkost k pevné dráze – dřív se umisťují sestavy blíž pevným koncům */
  const near=ci=>Math.min(...compEnds[ci].map(a=>Math.min(1e9,...fixedEnds.map(b=>Math.hypot(a.x-b.x,a.y-b.y)))));
  const order=comps.map((c,ci)=>ci).sort((a,b)=>near(a)-near(b));const cache=new Map();const leaves=[];let aborted=false;
  const rec=(oi,placed,targets,docks,outl,usedT)=>{if(performance.now()-t0>KBJ2.budget){aborted=true;return;}
    if(oi>=order.length){const E=[...targets.filter(e=>!usedT.has(e.key))];const P=kbjPlanE(E,opt,cache);const best=P.tops[0];const joins=docks.length+(best?best.set.length:0);
      const dcost=docks.reduce((a,d)=>a+0.5+d.move/2000+Math.abs(d.dh)/90+(d.gap?0.5+d.gap.n:0),0),scost=best?best.set.reduce((a,p)=>a+p.sols[0].n+4*p.sols[0].cuts+3*p.sols[0].arcs,0):0;
      leaves.push({docks:docks.slice(),set:best?best.set.map(p=>p.sols[0]):[],joins,cost:dcost+scost});return;}
    const ci=order[oi],c=comps[ci],ends=compEnds[ci];
    /* 1) sestava zůstane */
    rec(oi+1,placed,[...targets,...ends],docks,[...outl,...kbjOutlines(c.ids)],usedT);
    /* 2) dosednutí volného konce na vhodný konec */
    for(const eM of ends)for(const eT of targets){if(usedT.has(eT.key)||eT.comp===ci)continue;if(eM.scale!==eT.scale||Math.abs(eM.width-eT.width)>0.6||!T.compatible(eM.lock,eT.lock))continue;
      const move=Math.hypot(eT.x-eM.x,eT.y-eM.y),dh=T.norm(eT.out+180-eM.out);if(move>KBJ2.maxMove||Math.abs(dh)>KBJ2.maxTurn)continue;
      const ch=(-eM.g)-eT.g;if(ch>limC+0.01||-ch>limV+0.01)continue;const dz=eT.z-eM.z,cx={from:{x:eM.x,y:eM.y},to:{x:eT.x,y:eT.y}};
      const ol=kbjOutlines(c.ids,cx,dh,dz);const others=outl.filter(o=>!(o.id===eT.seg));if(kbjHit(ol,others))continue;
      const moved=ends.filter(e=>e.key!==eM.key).map(e=>kbjXf(e,cx,dh,dz));const u2=new Set(usedT);u2.add(eT.key);
      rec(oi+1,placed,[...targets,...moved],[...docks,{ci,name:c.name,root:c.root.id,eM,eT,dh,dz,move,cx}],[...outl,...ol],u2);}
    /* 3) KROK 104: dosednutí s rovnou mezerou – volný konec v ose cílového konce, mezeru vyplní celé katalogové rovné díly (1–2 ks, bez krácení) */
    for(const eM of ends)for(const eT of targets){if(usedT.has(eT.key)||eT.comp===ci)continue;if(eM.scale!==eT.scale||Math.abs(eM.width-eT.width)>0.6||!T.compatible(eM.lock,eT.lock))continue;
      const dh=T.norm(eT.out+180-eM.out);if(Math.abs(dh)>KBJ2.maxTurn)continue;const dz=eT.z-eM.z,C=kbjCatalog(eT.scale,eT.width),ux=Math.cos(eT.out*Math.PI/180),uy=Math.sin(eT.out*Math.PI/180);
      const cands=C.sumArr.filter(q=>q.len>0&&q.pcs.length>=1&&q.pcs.length<=KBJ2.gapPcs).map(q=>{const P={x:eT.x+ux*q.len,y:eT.y+uy*q.len};return {q,P,move:Math.hypot(P.x-eM.x,P.y-eM.y)};}).filter(o=>o.move<=KBJ2.maxMove).sort((a,b)=>a.move-b.move).slice(0,KBJ2.gapCands);
      for(const o of cands){const cx={from:{x:eM.x,y:eM.y},to:o.P};const ol=kbjOutlines(c.ids,cx,dh,dz);if(kbjHit(ol,outl))continue;
        const hw=eT.width/2,nx=-uy*hw,ny=ux*hw,a0=3,a1=o.q.len-3,pt=(t,k)=>[eT.x+ux*t+nx*k,eT.y+uy*t+ny*k];
        const strip={id:-1,poly:[pt(a0,1),pt(a1,1),pt(a1,-1),pt(a0,-1)],z:[eT.z-12,eT.z+70]};if(kbjHit([strip],outl.filter(q=>q.id!==eT.seg)))continue;
        const moved=ends.filter(e=>e.key!==eM.key).map(e=>kbjXf(e,cx,dh,dz));const u2=new Set(usedT);u2.add(eT.key);
        rec(oi+1,placed,[...targets,...moved],[...docks,{ci,name:c.name,root:c.root.id,eM,eT,dh,dz,move:o.move,cx,gap:{len:o.q.len,n:o.q.pcs.length,codes:o.q.pcs.map(p=>p.code)}}],[...outl,...ol,strip],u2);}}};
  rec(0,[],fixedEnds,[],fixedOut,new Set());
  leaves.sort((a,b)=>b.joins-a.joins||a.cost-b.cost);const uniq=[],seen=new Set();for(const l of leaves){const k=l.docks.map(d=>d.ci+':'+d.eM.key+'>'+d.eT.key+(d.gap?'~'+d.gap.len:'')).join(',')+'|'+l.set.map(s=>s.A.key+'>'+s.B.key+':'+s.chain.map(p=>p.code+(p.cut||'')).join('.')).join(',');if(seen.has(k))continue;seen.add(k);uniq.push(l);if(uniq.length>=8)break;}
  return {comps,leaves:uniq,aborted,ms:performance.now()-t0};}
/* vložení posunů (dosednutí) do scény */
function kbjApplyDocks(docks){for(const d of docks){const r=segById(d.root);if(!r)continue;const cs=Math.cos(d.dh*Math.PI/180),sn=Math.sin(d.dh*Math.PI/180),rx=r.x-d.cx.from.x,ry=r.y-d.cx.from.y;
    r.x=d.cx.to.x+rx*cs-ry*sn;r.y=d.cx.to.y+rx*sn+ry*cs;r.h=T.norm((r.h||0)+d.dh);r.z=(r.z||0)+d.dz;r.keepRoot=true;const tr=rootOf(d.eT.seg);if(tr&&!tr.att&&!tr.link)tr.keepRoot=true;
    for(const id of stackIds(r.id)){const x=segById(id);if(x?.fromF&&!(d.eT.branch&&!d.gap&&id===d.eM.seg))delete x.fromF;}if(d.eT.branch&&!d.gap){const x=segById(d.eM.seg);if(x)x.fromF={seg:d.eT.seg};}}}

/* KROK 80: VÝŠKY PO SPOJENÍ – celá spojená dráha dostane výškový profil najednou: pevné jsou jen díly se zámkem výšky (🔒 Z),
   nájezd / výjezd, Rondela a patra; konec na odbočce převezme výšku odbočky. Ostatní (i stávající sestavy) se smějí posunout
   a změnit sklon – co nejméně (nové díly ochotněji než stávající), v mezích zlomu Expert a max. stoupání. */
function kbjProfile(P,zA,gA,zB,gB,max){/* P: [{L,g0,w,grp}] – díly se stejnou skupinou (stávající sestava) mají společnou změnu sklonu (posun + naklonění celé sestavy, vnitřní zlomy beze změny); nové díly každý svůj sklon */
  const n=P.length;if(!n)return [];const limV=T.SETTINGS.kinkLimit,limC=T.SETTINGS.kinkLimitConcave??limV;
  const vars=[],vOf=[];const gm=new Map();P.forEach((p,i)=>{if(p.grp!=null){if(!gm.has(p.grp)){gm.set(p.grp,vars.length);vars.push({off:true,val:0,c:0,w:p.w,pcs:[]});}const v=gm.get(p.grp);vOf.push(v);vars[v].c+=p.L;vars[v].pcs.push(i);}
    else{vOf.push(vars.length);vars.push({off:false,val:p.g0,c:p.L,w:p.w,pcs:[i]});}});
  const g=i=>{const v=vars[vOf[i]];return v.off?P[i].g0+v.val:v.val;};const add=(i,e)=>{vars[vOf[i]].val+=e;};
  const rise=zA!=null&&zB!=null?zB-zA:null;const SW=vars.reduce((a,v)=>a+v.c*v.c/v.w,0);
  for(let it=0;it<500;it++){
    if(rise!=null&&SW>0){let r=rise*100;for(let i=0;i<n;i++)r-=g(i)*P[i].L;for(const v of vars)v.val+=r*(v.c/v.w)/SW;}
    for(const v of vars){if(!v.off)v.val=Math.max(-max,Math.min(max,v.val));else{const g0=v.pcs.map(i=>P[i].g0);v.val=Math.max(-max-Math.min(...g0),Math.min(max-Math.max(...g0),v.val));}}
    if(gA!=null){const d=g(0)-gA;if(d>limC)add(0,-(d-limC));else if(d<-limV)add(0,-limV-d);}
    for(let i=0;i+1<n;i++){if(vOf[i]===vOf[i+1])continue;const d=g(i+1)-g(i);if(d>limC){const e=(d-limC)/2;add(i,e);add(i+1,-e);}else if(d<-limV){const e=(-limV-d)/2;add(i,-e);add(i+1,e);}}
    if(gB!=null){const d=gB-g(n-1);if(d>limC)add(n-1,d-limC);else if(d<-limV)add(n-1,d+limV);}}
  return P.map((p,i)=>Math.round(g(i)*10000)/10000);}
function kbjHeights(newSet,touch,max,anch){if(!result)return;const R=result;const fixedSeg=id=>{const x=segById(id),gm=R.pose.get(id);return !x||!gm||x.zLock||x.link||x.ron||['segment_naj','segment_vyj'].includes(gm.part.typ);};
  for(const sec of R.secs){if(!sec.ids.some(id=>touch.has(id)))continue;let ch=sec.chain.slice();if(!ch.length)continue;
    if(ch.some(c=>{const x=segById(c.id);return x?.link||x?.ron;}))continue;
    if(sec.loop){const k=ch.findIndex(c=>fixedSeg(c.id));if(k>0)ch=[...ch.slice(k),...ch.slice(0,k)];}
    const info=ch.map(c=>{const gm=R.pose.get(c.id),f=c.entry==='s';return {id:c.id,gm,f,L:gm.g.L,z0:f?gm.zs:gm.ze,z1:f?gm.ze:gm.zs,g0:(f?1:-1)*(gm.G||0),fixed:fixedSeg(c.id),w:newSet.has(c.id)?1:4,grp:newSet.has(c.id)?null:(kbjGrp.get(c.id)??('r'+c.id))};});
    /* odbočka na konci řetězce = pevná výška */
    /* pevný bod na konci řetězce: zadaný (konec nového spojení / dosednutí) nebo odbočka; gN = sklon souseda směrem od spoje */
    const endAt=(c,which)=>{const gm=c.gm,port=(which==='start')===c.f?'s':'e',p=port==='s'?gm.ps:gm.pe;const a=anch?.get(c.id+':'+port);if(a)return a;
      for(const g2 of R.pose.values()){const f=g2.pf;if(f&&f.joined===c.id&&Math.hypot(p.x-f.x,p.y-f.y)<5)return {z:f.z,gN:-(g2.G||0)};}return null;};
    const a0=endAt(info[0],'start'),a1=endAt(info[info.length-1],'end');
    /* úseky mezi pevnými body */
    const out=new Map();let i=0;const nodesZ=new Array(info.length+1).fill(null);
    if(a0)nodesZ[0]=a0.z;if(a1)nodesZ[info.length]=a1.z;if(sec.loop&&info[0].fixed)nodesZ[info.length]=info[0].z0;
    info.forEach((p,k)=>{if(p.fixed){nodesZ[k]=p.z0;nodesZ[k+1]=p.z1;}});
    const gFix=k=>info[k]?.fixed?info[k].g0:null;
    while(i<info.length){if(info[i].fixed){out.set(info[i].id,info[i].g0);i++;continue;}let j=i;while(j<info.length&&!info[j].fixed)j++;
      const seg=info.slice(i,j),zA=nodesZ[i],zB=nodesZ[j],gA=i>0?gFix(i-1)??null:(a0?-a0.gN:null),gB=j<info.length?gFix(j):(a1?a1.gN:(sec.loop&&info[0].fixed?info[0].g0:null));
      const g=kbjProfile(seg.map(p=>({L:p.L,g0:p.g0,w:p.w,grp:p.grp})),zA,gA,zB,gB,max);seg.forEach((p,k)=>out.set(p.id,g[k]));i=j;}
    /* výšky uzlů: od prvního známého bodu dopředu i dozadu */
    let k0=nodesZ.findIndex(v=>v!=null);const z=new Array(info.length+1).fill(null);
    if(k0<0){const e=info.find(p=>!newSet.has(p.id))||info[0];k0=info.indexOf(e);z[k0]=e.z0;}else z[k0]=nodesZ[k0];
    for(let k=k0;k<info.length;k++)z[k+1]=info[k].fixed?info[k].z1:z[k]+out.get(info[k].id)*info[k].L/100;
    for(let k=k0-1;k>=0;k--)z[k]=info[k].fixed?info[k].z0:z[k+1]-out.get(info[k].id)*info[k].L/100;
    /* zápis: sklon dílu (od začátku dílu) a výška kořenů */
    info.forEach((p,k)=>{if(p.fixed)return;const x=segById(p.id);const G=(p.f?1:-1)*out.get(p.id),zs=p.f?z[k]:z[k+1];
      if(!x.att){x.z=Math.round(zs*1000)/1000;x.grade=G;}else x.grade=x.att.my==='s'?G:-G;});}}

/* ---------- panel „Spojit volné konce“ ---------- */
let kbJ=null;
let kbjGrp=new Map(),kbjScope=null;/* skupiny = původní sestavy (před spojením); rozsah = vybrané sestavy */
function kbjBuild(v,docks,max){kbjGrp=new Map();for(const x of scene.segs){const r=rootOf(x.id);if(r)kbjGrp.set(x.id,r.id);}if(docks?.length){kbjApplyDocks(docks);refresh();}const newIds=new Set();for(const s of v){const ids=kbjApply(s);ids.forEach(i=>newIds.add(i));s._last=ids[ids.length-1];s._ids=ids;}
  const zTouch=v.filter(s=>s.zOnly).flatMap(s=>[...stackIds(rootOf(s.A.seg)?.id??s.A.seg)]);
  refresh();const touch=new Set(newIds);for(const id of zTouch)touch.add(id);for(const d of docks||[])for(const id of stackIds(d.root))touch.add(id);
  if(touch.size){/* 1. průchod: konce nových spojení na výšku cílového konce (aby se spoje uzavřely); 2. průchod: celá spojená dráha */
    const br=new Map();for(const d of docks||[])if(d.eT.branch){const tg=result.pose.get(d.eT.seg);br.set(d.eM.seg+':'+d.eM.port,{z:d.eT.z,gN:-(tg?.G||0)});}
    const endKey=s=>s.zOnly?s.A.seg+':'+s.A.port:s._last+':'+(s.chain[s.chain.length-1].rev?'s':'e');
    for(const s of v)if(s.B.branch){const tg=result.pose.get(s.B.seg);br.set(endKey(s),{z:s.B.z,gN:-(tg?.G||0)});}
    const a1=new Map(br);for(const s of v)if(!s.B.branch)a1.set(endKey(s),{z:s.B.z,gN:-s.B.g});
    kbjHeights(newIds,touch,max,a1);refresh();kbjHeights(newIds,touch,max,br);refresh();}
  return newIds;}
function kbjEval(v,docks,max){let closed=0;const newIds=kbjBuild(v,docks,max);const R=result;if(!R)return {ok:false};
  for(const s of v){if(s.zOnly){if(s.B.branch?R.pose.get(s.B.seg)?.pf?.joined===s.A.seg:R.conn.used.get(s.A.seg+':'+s.A.port)===s.B.seg+':'+s.B.port)closed++;continue;}const last=R.pose.get(s._last);if(!last)continue;const lp=s.chain[s.chain.length-1].rev?'s':'e';
    if(s.B.branch?R.pose.get(s.B.seg)?.pf?.joined===s._last:R.conn.used.get(s._last+':'+lp)===s.B.seg+':'+s.B.port)closed++;}
  const errs=colls.filter(c=>!c.level&&(c.ids||[]).some(i=>newIds.has(i))).length/* KROK 80: podloží jen upozornění */;
  const limV=T.SETTINGS.kinkLimit,limC=T.SETTINGS.kinkLimitConcave??limV;const kinks=T.kinks(R).filter(k=>(k.hrb>limV+0.01||k.udoli>limC+0.01)).length+[...R.pose.values()].filter(g=>T.maxTrackGrade(g)>T.SETTINGS.maxGrade+0.005).length;
  const secs=R.secs.filter(q=>q.ids.some(id=>newIds.has(id)||(docks||[]).some(d=>d.root===id)||v.some(s=>s.zOnly&&s.A.seg===id)));let mr=0;for(const q of secs)for(const id of q.ids){const g=R.pose.get(id);if(g)mr=Math.max(mr,T.maxTrackGrade(g));}
  const mgs=v.map(s=>Math.max(0,...(s._ids||[]).map(id=>{const g=R.pose.get(id);return g?T.maxTrackGrade(g):0;})));
  return {closed,errs,kinks,newIds:[...newIds],maxReal:mr,mgs};}
function kbjEval2(leaf,opt){const sn=JSON.stringify(scene);kbjApplyDocks(leaf.docks);refresh();let E=kbjEnds();const gv=[];
  /* KROK 104: rovná mezera dosednutí – jen celé rovné díly */for(const d of leaf.docks){if(!d.gap)continue;const A=E.find(e=>e.key===d.eM.key),B=E.find(e=>e.key===d.eT.key);if(!A||!B)continue;const s=kbjPair(A,B,opt).filter(x=>!x.cuts&&!x.arcs&&!x.zOnly).sort((a,b)=>a.n-b.n)[0];if(!s)continue;gv.push(s);E=E.filter(e=>e!==A&&e!==B);}
  const P=kbjPlanE(E,opt);const v=[...gv,...(P.tops[0]?.set||[]).map(p=>p.sols[0])];
  const movedIds=new Set(leaf.docks.flatMap(d=>[...stackIds(d.root)]));scene=JSON.parse(sn);refresh();const r=kbjEval(v,leaf.docks,opt.max);let dk=0;const R=result;
  for(const d of leaf.docks){if(d.gap)continue;if(d.eT.branch?R.pose.get(d.eT.seg)?.pf?.joined===d.eM.seg:R.conn.used.get(d.eM.seg+':'+d.eM.port)===d.eT.seg+':'+d.eT.port)dk++;}
  const em=colls.filter(c=>!c.level&&(c.ids||[]).some(i=>movedIds.has(i))).length;return {...r,v,docks:leaf.docks,closed:(r.closed||0)+dk,errs:(r.errs||0)+em,moved:[...movedIds]};}
function kbjScopeFromSel(){const ids=new Set();for(const id of selSegIds()){const r=rootOf(id);for(const x of stackIds(r?r.id:id))ids.add(x);}
  /* i díly připojené k vybraným (celá spojená sestava) */let grow=true;while(grow){grow=false;for(const [ka,kb] of result.conn.used){const a=+ka.split(':')[0],b=+kb.split(':')[0];if(ids.has(a)&&!ids.has(b)){for(const x of stackIds(rootOf(b)?.id??b))ids.add(x);grow=true;}}}return ids;}
function kbjRun(){const w=kbJ;scene=JSON.parse(w.snap);refresh();const scp=kbjScopeFromSel();if(!scp.size){w.plan=null;w.vars=[];w.noSel=true;kbjRender();return;}w.noSel=false;kbjScope=scp;w.scopeN=new Set([...scp].map(id=>rootOf(id)?.id)).size;const max=Math.min(T.SETTINGS.maxGrade,Math.max(0.1,+w.el.querySelector('#kbj-max').value||T.SETTINGS.maxGrade));
  const mv=w.el.querySelector('#kbj-move')?.value||'no';w.move=mv;w.maxUsed=max;let plan,free=null;
  if(mv==='no')plan=kbjPlan({max});else{free=kbjFree({max},true);plan={E:kbjEnds(),vars:[],free};w.freeInfo=free;}
  w.plan=plan;inTrial=true;const evals=[];
  try{if(!free){for(const v of plan.vars){scene=JSON.parse(w.snap);const r=kbjEval(v,null,max);evals.push({v,...r});}}
    else for(const leaf of free.leaves.slice(0,7)){scene=JSON.parse(w.snap);evals.push(kbjEval2(leaf,{max}));}}
  finally{scene=JSON.parse(w.snap);inTrial=false;refresh();}
  const sc=e=>[((e.errs||0)+(e.kinks||0))>0?1:0,-(e.closed||0),(e.errs||0)+(e.kinks||0),e.v.reduce((a,s)=>a+s.n+4*s.cuts+3*s.arcs,0)+2*(e.docks||[]).length+(e.docks||[]).reduce((a,d)=>a+d.move/200+Math.abs(d.dh)/15,0)+2*(e.maxReal||0)];
  w.evals=evals;evals.sort((a,b)=>{const x=sc(a),y=sc(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]-y[i];return 0;});
  const seen=new Set();w.vars=evals.filter(e=>{const k=(e.docks||[]).map(d=>d.eM.key+'>'+d.eT.key+(d.gap?'~'+d.gap.len:'')).join(',')+'#'+e.v.map(s=>s.chain.map(p=>p.code+(p.cut||'')).join(',')).join('|');if(seen.has(k))return false;seen.add(k);return e.closed>0;}).slice(0,6);w.sel=-1;kbjRender();
  if(w.vars.length)kbjPreview(0);}
function kbjDesc(s,mg){if(s.zOnly){const nm=e=>'#'+e.seg+(e.branch?' '+__kbL('odbočka'):'');return `${nm(s.A)} → ${nm(s.B)}: ${__kbL("jen výška – konce se dotýkají")}`;}const nm=e=>'#'+e.seg+(e.branch?' '+__kbL('odbočka'):'');const cut=s.chain.filter(p=>p.cut).map(p=>'✂ '+fmt(p.cut/10,1)+' cm');
  return `${nm(s.A)} → ${nm(s.B)}: ${__kbL(s.family)}, ${s.n} ${s.n===1?__kbL("díl"):s.n<5?__kbL("díly"):__kbL("dílů")}${cut.length?' · '+cut.join(', '):''} · ${__kbL("sklon do")} ${fmt(mg??s.maxG,2)} %`;}
function kbjRender(){const w=kbJ,b=w.body;const p=w.plan;let h=`<p class="hint keep">${__kbL("Spojí volné konce VYBRANÝCH sestav (vyberte je ve výkresu, Shift+klik) z katalogových dílů; nejdřív varianty bez krácení. Stávající sestavy si nechají svůj průběh sklonu – smějí se jen posunout nahoru / dolů a naklonit jako celek; nové díly dostanou sklon v mezích zlomu z režimu Expert. Při posunu se vybraná samostatná sestava (bez 📌) posune a pootočí tak, aby přesně dosedla na vhodný konec.")+" "+__kbL("Nebo ji posune do osy konce a mezeru vyplní celými rovnými díly (1–2 ks).")}</p>${w.noSel?`<p class="hint keep kbj-bad">${__kbL("Nejdřív vyberte ve výkresu sestavy, které se mají spojit (Shift+klik na díl každé sestavy).")}</p>`:w.scopeN?`<p class="hint keep">${__kbL("Vybrané sestavy")}: ${w.scopeN}</p>`:''}
   <div class="lp-g2" style="align-items:center;gap:6px"><label for="kbj-max">${__kbL("Max. stoupání [%]")}</label><input id="kbj-max" type="number" min="0.1" max="${T.SETTINGS.maxGrade}" step="0.1" value="${w.max??T.SETTINGS.maxGrade}"></div>
   <div class="lp-g2" style="align-items:center;gap:6px;margin-top:4px"><label for="kbj-move">${__kbL("Posun sestav v půdorysu")}</label><select id="kbj-move">${[['no',__kbL("Ne")],['sel',__kbL("Ano – vybrané sestavy (bez 📌)")]].map(([v,t])=>`<option value="${v}"${(w.move||'no')===v?' selected':''}>${kbjEsc(t)}</option>`).join('')}</select></div>
   <button type="button" id="kbj-run" class="kb-full" style="margin-top:8px">${__kbL("Hledat varianty")}</button>`;
  if(p){if(!w.vars.length)h+=`<p class="hint keep" style="margin-top:8px">${w.move==='no'?__kbL("Žádné spojení z katalogových dílů nebylo nalezeno (bez posunu sestav)."):p.free&&!p.free.comps.length?__kbL("Mezi vybranými díly není žádná samostatná sestava, kterou lze posunout (nesmí být připojená k jiné dráze ani mít 📌)."):__kbL("Žádné spojení nebylo nalezeno.")}</p>`;
    if(p.free?.aborted)h+=`<p class="hint keep">${__kbL("Hledání bylo kvůli rozsahu zkráceno – zkuste posouvat jen vybrané sestavy.")}</p>`;
    else{h+=`<div class="kbj-list" role="radiogroup" style="margin-top:8px">`;w.vars.forEach((e,i)=>{const cuts=e.v.reduce((a,s)=>a+s.cuts,0),n=e.v.reduce((a,s)=>a+s.n,0),mg=e.maxReal??Math.max(0,...e.v.map(s=>s.maxG));
        h+=`<label class="kbj-var${i===w.sel?' on':''}"><input type="radio" name="kbj-v" value="${i}"${i===w.sel?' checked':''}><span><b>${__kbL("Varianta")} ${i+1}</b> – ${e.closed} ${e.closed===1?__kbL("spojení"):__kbL("spojení")}, ${n} ${n===1?__kbL("díl"):n>1&&n<5?__kbL("díly"):__kbL("dílů")}, ✂ ${cuts}${`, ${__kbL("sklon do")} ${fmt(mg,2)} %`}${e.errs||e.kinks?` · <span class="kbj-bad">${__kbL("kolize / zlomy")}: ${e.errs+e.kinks}</span>`:''}<br><small>${[...(e.docks||[]).map(d=>`${d.name}: ${__kbL("posun")} ${fmt(d.move/10,1)} cm, ${__kbL("pootočení")} ${fmt(d.dh,1)}° → #${d.eT.seg}${d.eT.branch?' '+__kbL('odbočka'):''}${d.gap?`, ${__kbL('s rovnou mezerou')} ${fmt(d.gap.len/10,1)} cm`:''}`),...e.v.map((s,i)=>kbjDesc(s,e.mgs?.[i]))].map(kbjEsc).join('<br>')}</small></span></label>`;});h+=`</div>`;}
    const lone=w.vars[w.sel]?p.E.filter(e=>!w.vars[w.sel].v.some(s=>s.A.key===e.key||s.B.key===e.key)&&!(w.vars[w.sel].docks||[]).some(d=>d.eM.key===e.key||d.eT.key===e.key)):p.E;
    if(lone.length)h+=`<p class="hint keep" style="margin-top:6px">${__kbL("Nespojené volné konce")}: ${lone.map(e=>'#'+e.seg+(e.branch?' ('+__kbL('odbočka')+')':'')).join(', ')}</p>`;}
  h+=`<div class="kbj-btns" style="display:flex;gap:6px;justify-content:flex-end;margin-top:10px"><button type="button" id="kbj-cancel">${__kbL("Zrušit")}</button><button type="button" id="kbj-ok" class="primary"${w.sel>=0?'':' disabled'}>${__kbL("Použít")}</button></div>`;
  b.innerHTML=h;const q=s=>b.querySelector(s);
  q('#kbj-max').onchange=e=>{w.max=+e.target.value;};q('#kbj-move').onchange=e=>{w.move=e.target.value;};q('#kbj-run').onclick=()=>{w.max=+q('#kbj-max').value;scene=JSON.parse(w.snap);refresh();kbjRun();};
  for(const r of b.querySelectorAll('input[name=kbj-v]'))r.onchange=()=>kbjPreview(+r.value);
  q('#kbj-cancel').onclick=()=>kbjClose(false);q('#kbj-ok').onclick=()=>kbjClose(true);}
function kbjPreview(i){const w=kbJ;w.sel=i;const e=w.vars[i];scene=JSON.parse(w.snap);const ids=kbjBuild(e.v,e.docks,w.maxUsed??T.SETTINGS.maxGrade);hl={segs:[...ids,...(e.moved||[])],pts:[]};refresh();kbjRender();}
function kbjClose(apply){const w=kbJ;if(!w)return;kbjScope=null;if(apply&&w.sel>=0){const cur=JSON.stringify(scene);scene=JSON.parse(w.snap);pushUndo();scene=JSON.parse(cur);/* společná historie (Zpět) */toast(__kbL("Spojení vložena. Zpět (Ctrl+Z) je vrátí."),false,3000);}
  else scene=JSON.parse(w.snap);hl=null;w.el.remove();kbJ=null;refresh();}
function kbjOpen(){if(kbJ){kbjClose(false);return;}if(!result){toast(__kbL("Nejdřív načtěte data dílů."),true);return;}if(mode)endMode();
  const el=document.createElement('div');el.id='kb-joinwin';el.className='kb-selwin dr';el.setAttribute('role','dialog');
  el.innerHTML=`<div class="kb-sw-head"><span class="kb-sw-grip" aria-hidden="true">⠿</span><strong class="kb-sw-title">${kbjEsc(__kbL("Spojit volné konce"))}</strong><span class="kb-sw-sp"></span><button type="button" class="kb-sw-x" aria-label="${kbjEsc(__kbL("Zavřít"))}">×</button></div><div class="kb-sw-body"></div>`;
  document.body.append(el);el.style.left=Math.max(10,innerWidth-680)+'px';el.style.top='110px';el.style.width='360px';
  kbJ={el,body:el.querySelector('.kb-sw-body'),snap:JSON.stringify(scene),plan:null,vars:[],sel:-1};
  for(const ev of ['pointerdown','mousedown','click','dblclick','wheel'])el.addEventListener(ev,e=>e.stopPropagation());el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();kbjClose(false);}else if(e.target.matches?.('input,select'))e.stopPropagation();});
  el.querySelector('.kb-sw-x').onclick=()=>kbjClose(false);
  const hd=el.querySelector('.kb-sw-head');let dr=null;hd.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=el.getBoundingClientRect();dr={sx:e.clientX,sy:e.clientY,x:r.left,y:r.top,id:e.pointerId};hd.setPointerCapture(e.pointerId);});
  hd.addEventListener('pointermove',e=>{if(!dr)return;el.style.left=Math.max(0,Math.min(innerWidth-60,dr.x+e.clientX-dr.sx))+'px';el.style.top=Math.max(0,Math.min(innerHeight-40,dr.y+e.clientY-dr.sy))+'px';});
  hd.addEventListener('pointerup',()=>{dr=null;});kbjRender();}
(()=>{return;/* KROK 88: tlačítko je ve Vybraném dílu (Spojení konců) */if(document.getElementById('dr-joinAll'))return;const row=document.getElementById('dr-segAdd')?.parentElement;if(!row)return;const b=document.createElement('button');b.type='button';b.id='dr-joinAll';b.className='kb-full';b.style.marginTop='6px';
  b.textContent='🔗 '+__kbL("Spojit volné konce…");b.title=__kbL("Najde spojení volných konců dráhy z katalogových dílů – varianty s náhledem");b.onclick=()=>kbjOpen();row.after(b);})();

window.ITrackBridge={
  _dbg(){return {result,colls,scene,T,data,bedZ:kbBedZ,bedClip:kbBedClip};},
  _join(o){return kbjPlan(o||{max:T.SETTINGS.maxGrade});},_joinEnds(){return kbjEnds();},_joinFree(o,sel){return kbjFree(o||{max:T.SETTINGS.maxGrade},!!sel);},_joinState(){return kbJ&&{evals:(kbJ.evals||[]).map(e=>({closed:e.closed,errs:e.errs,kinks:e.kinks,ok:e.ok,n:e.v.length})),vars:kbJ.vars.length};},/* ladění (testy) */
  get sel(){return sel;},
  // KROK 17: mazání vrstvy
  countOnLayer(id){return scene.segs.filter(x=>segLayerId(x)===id).length+kbBeds().filter(b=>(b.layer??6)===id).length;},
  deleteOnLayer(id){const set=new Set(scene.segs.filter(x=>segLayerId(x)===id).map(x=>x.id));if(!set.size&&!kbBeds().some(b=>(b.layer??6)===id))return 0;
    for(const x of scene.segs)if(x.ron&&scene.segs.some(q=>set.has(q.id)&&q.ron?.id===x.ron.id))set.add(x.id);
    const nb=kbBeds().filter(b=>(b.layer??6)===id).length;if(nb){scene.beds=kbBeds().filter(b=>(b.layer??6)!==id);bedSel.clear();}if(set.size)kbDeleteSegs([...set],true);else refresh();return set.size+nb;},
  selIds:()=>[...selSegIds(),...kbSelBedIds().map(id=>-id)], // KROK 62: kusy podloží jako záporná id
  marquee:(rect,crossing,keep)=>kbMarquee(rect,crossing,keep),
  marqueeEnd(){refresh();},
  setSelIds(ids){const sg=(ids||[]).filter(id=>id>0),bd=(ids||[]).filter(id=>id<0).map(id=>-id);bedSel=new Set(bd);if(sg.length){sel={kind:'seg',id:sg[0]};multi=new Set(sg.slice(1));}else if(bd.length){sel={kind:'bed',id:bd[0]};multi.clear();}else{sel=null;multi.clear();}kbMarqueeSel=false;refresh();},
  rotateSelBy(deg){return kbRotateCore(deg);},
  singleAssembly(){const M=MAIN();if(M?.selBoardsAll().length)return null;const r=kbSelRoots();if(r.length!==1)return null;return {h:Math.round((((r[0].h||0)%360)+360)%360*100)/100};},
  setAssemblyAngle(deg){const r=kbSelRoots();if(r.length!==1||!result)return false;const root=r[0],sec=sectionOf(root.id);if(!sec)return false;const [cx,cy]=sectionCentroid(sec),delta=deg-(root.h||0);
    const [dx,dy]=T.rot(root.x-cx,root.y-cy,delta);root.x=cx+dx;root.y=cy+dy;root.h=deg;refresh();return true;},
  selectAllTracks(){const ids=scene.segs.filter(x=>!segHidden(x)&&!segLocked(x)).map(x=>x.id);kbGroupSel=null;bedSel=new Set(kbBeds().filter(kbBedPickable).map(b=>b.id));kbMarqueeSel=ids.length+bedSel.size>0;
    if(ids.length){sel={kind:'seg',id:ids[0]};multi=new Set(ids.slice(1));}else if(bedSel.size){sel={kind:'bed',id:[...bedSel][0]};multi.clear();}else{sel=null;multi.clear();}refresh();},
  moveSelBy(dx,dy,dz,boardIds){const M=MAIN(),gids=new Set((M?.boards||[]).filter(b=>boardIds?.includes(b.id)&&b.groupId).map(b=>b.groupId));
    for(const r of kbSelRoots()){if(gids.has(groupOfSeg(r.id)))continue;r.x+=dx;r.y-=dy;if(dz)r.z=(r.z||0)+dz;}
    for(const b of kbSelBeds()){if(gids.has(b.groupId))continue;b.x+=dx;b.y-=dy;if(dz){b.z=kbBedZ(b)+dz;b.zFix=true;}}refresh();},
  holdSel(){if(selSegIds().length||bedSel.size)kbMarqueeSel=true;kbMoveSel=null;},
  moveSel(dx,dy,boardIds){kbMoveSelBy(dx,dy,boardIds);},
  moveSelEnd(moved){kbMoveSel=null;if(moved&&(selSegIds().length||bedSel.size))kbMarqueeSel=true;refresh();},
  deleteSelected(noUndo){const nb=kbSelBedIds().length;if(nb){if(!noUndo&&sel?.kind!=='seg')pushUndo();scene.beds=kbBeds().filter(b=>!bedSel.has(b.id));bedSel.clear();if(sel?.kind==='bed')sel=null;}const r=sel?.kind==='seg'?kbDeleteMulti(noUndo):false;if(nb)refresh();return r||nb>0;},
  // hlavní program se překreslil: změna desek → přepočet drah; výběr desek ruší výběr drah
  mainRendered(){if(inRefresh||mainRenderQueued)return;mainRenderQueued=true;requestAnimationFrame(()=>{mainRenderQueued=false;
    const M=MAIN();if(!M)return;let need=groupFollow();if(kbBedFollow())need=true;/* KROK 62: podloží sleduje desku */
    // výběr desek: deska ve skupině vybere i dráhy skupiny; jinak výběr desek ruší výběr drah (kromě Shift + klik)
    if(M.selectedCount&&!shiftRecent()&&!kbMarqueeSel){const gidsB=[...new Set(M.selectedBoards.map(b=>b.groupId).filter(Boolean))];{const gb=new Set(kbBeds().filter(x=>gidsB.includes(x.groupId)).map(x=>x.id));if(gb.size&&[...gb].some(id=>!bedSel.has(id))){for(const id of gb)bedSel.add(id);need=true;}}const gids=gidsB.filter(g=>groupSegIds(g).length);
      if(gids.length){const ids=gids.flatMap(groupSegIds);if(!sel||!ids.includes(sel.id)||kbGroupSel!==gids[0]){sel={kind:'seg',id:ids[0]};multi=new Set(ids.slice(1));kbGroupSel=gids[0];kbLastClickSeg=null;need=true;}}
      else if(sel||bedSel.size){sel=null;multi.clear();bedSel.clear();kbGroupSel=null;need=true;}}
    // měření Z kombinované s dráhou
    if(M.zMeasureMode){if(kbZ.length===1&&M.zMeasureIds.length===1){kbZ.push({kind:'board',id:M.zMeasureIds[0]});M.setZMeasureIds([]);}
      else if(kbZ.length===2&&M.zMeasureIds.length)kbZ=[];}else kbZ=[];
    const sig=boardsSignature();if(sig!==boardsSig)need=true;if(kbLightDirty&&!kbLight())need=true; // KROK 46
    if(need)refresh();else{applyView();toolbarHook();drawZMeasure();try{renderInfo();}catch(e){} /* KROK 49 */const pal=$('palette');if(pal)pal.style.display=kbMselActive()?'none':'';kbMselSync();}});},
  getScene(){const s=JSON.parse(JSON.stringify(scene));delete s.boxes;return s;},
  setScene(s,keepIds){scene=s&&s.segs?{...T.createScene(),...JSON.parse(JSON.stringify(s)),boxes:[]}:T.createScene();kbSegHi=-1;
    if(!scene.scale)scene.scale='H0';sel=null;multi.clear();mode=null;kbResetCache=true;kbGroupSel=null;kbZ=[];banner('');try{fillScales();fillParts();}catch(e){}
    // KROK 12: Zpět / Znovu zachová výběr dílů drah
    bedSel=new Set((keepIds||[]).filter(id=>id<0).map(id=>-id).filter(id=>kbBedById(id)));/* KROK 62 */
    const keep=(keepIds||[]).filter(id=>id>0&&scene.segs.some(x=>x.id===id));if(keep.length){sel={kind:'seg',id:keep[0]};multi=new Set(keep.slice(1));kbMarqueeSel=true;}else if(bedSel.size){sel={kind:'bed',id:[...bedSel][0]};kbMarqueeSel=true;}
    refresh();},
  // plochy drah a sloupků do 3D pohledu hlavního programu (stejné souřadnice mm)
  faces3D(project,faces,outlines){kbFaces3D(project,faces,outlines);},
  faces3DBuild(project,faces,outlines){if(!result)return;const line=(a,b)=>{if(outlines)outlines.push([project(a[0],a[1],a[2]),project(b[0],b[1],b[2])]);};const hex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
    let alpha=1,dseg=null;const push=(pts3,c)=>faces.push({pts:pts3.map(p=>project(p[0],p[1],p[2])),color:hex(c),alpha,boardId:null,drSeg:dseg,dr:true});
    const cub=(pts,lo,hi,col)=>{const top=pts.map(p=>[p[0],p[1],hi]),bot=pts.map(p=>[p[0],p[1],lo]);pts.forEach((_,i)=>{const j=(i+1)%pts.length;line(top[i],top[j]);line(bot[i],bot[j]);line(top[i],bot[i]);});push(bot,shade(col,-60));pts.forEach((_,i)=>{const j=(i+1)%pts.length;push([top[i],top[j],bot[j],bot[i]],shade(col,-30));});push(top,shade(col,0));};
    const selId=sel?.kind==='seg'?sel.id:null,secIds=new Set((selId!=null&&sectionOf(selId)?.ids)||[]);
    const mix=(c,t,a)=>c.map((v,i)=>v*(1-a)+t[i]*a);
    for(const gm of result.pose.values()){if(segHidden(gm.s))continue;const ly=segLayer(gm.s);alpha=1-(ly.transparency||0)/100;dseg=gm.s.id;const o=T.outline(gm);const n=o.pieces.length;let col=segColor(gm);
      if(gm.plate){const P3=gm.plate.poly.map((q,k)=>[q[0],q[1],gm.plate.z[k]]),H=gm.part.height,dn=q=>[q[0],q[1],q[2]-H]; // KROK 31: deska z DXF
        const t=gm.s.id===selId||multi.has(gm.s.id)?[[200,20,20],0.6]:secIds.has(gm.s.id)?[[124,58,237],0.15]:null,tint=c=>t?mix(c,t[0],t[1]):c;
        P3.forEach((q,k)=>{const r=P3[(k+1)%P3.length];line(q,r);line(dn(q),dn(r));});
        for(const [a,b,c] of gm.plate.tris)push([dn(P3[a]),dn(P3[b]),dn(P3[c])],tint(shade(col,-60)));
        P3.forEach((q,k)=>{const r=P3[(k+1)%P3.length];push([q,r,dn(r),dn(q)],tint(shade(col,-30)));});
        for(const [a,b,c] of gm.plate.tris)push([P3[a],P3[b],P3[c]],tint(shade(col,0)));continue;}
      {// obrysové hrany jako u desek: horní a spodní obvod, svislé hrany na koncích
        const H=gm.part.height,m=o.left.length-1,zl=i=>T.zAt(gm,gm.g.L*i/Math.max(1,m)),L=o.left.map((p,i)=>[p[0],p[1],zl(i)]),R=o.right.map((p,i)=>[p[0],p[1],zl(i)]),dn=p=>[p[0],p[1],p[2]-H];
        for(let i=0;i<m;i++){line(L[i],L[i+1]);line(R[i],R[i+1]);line(dn(L[i]),dn(L[i+1]));line(dn(R[i]),dn(R[i+1]));}
        for(const k of [0,m]){line(L[k],R[k]);line(dn(L[k]),dn(R[k]));line(L[k],dn(L[k]));line(R[k],dn(R[k]));}}
      o.pieces.forEach((pc,i)=>{const z1=T.zAt(gm,gm.g.L*i/n),z2=T.zAt(gm,gm.g.L*(i+1)/n);
        const top=[[pc[0][0],pc[0][1],z1],[pc[1][0],pc[1][1],z2],[pc[2][0],pc[2][1],z2],[pc[3][0],pc[3][1],z1]],bot=top.map(p=>[p[0],p[1],p[2]-gm.part.height]);
        let c0=shade(col,0);const t=gm.s.id===selId||multi.has(gm.s.id)?[[200,20,20],0.6]:secIds.has(gm.s.id)?[[124,58,237],0.15]:null;const tint=c=>t?mix(c,t[0],t[1]):c;
        push(bot,tint(shade(col,-60)));top.forEach((_,k)=>{const j=(k+1)%4;push([top[k],top[j],bot[j],bot[k]],tint(shade(col,-30)));});push(top,tint(c0));});}
    kbBed3D(push,line,shade,mix,v=>{alpha=v;},v=>{dseg=v;});/* KROK 62: podloží ve 3D */
    alpha=1;dseg=null;const P=result.P||{};
    for(const c of kbCols()){if(!c.box)continue;const col=c.error?'#e24a32':'#5b6b7a';
      if(c.shortened){cub(c.post,c.low,c.top,col);continue;}
      cub(c.foot,c.box.top,c.box.top+(P.patka_vyska||5),'#9aa3ae');
      if(c.zEnd&&!c.error){const cap=Math.min(12,c.top-c.box.top-(P.patka_vyska||5));cub(c.post,c.box.top+(P.patka_vyska||5),c.top-cap,col);cub(c.post,c.top-cap,c.top,'#0f9d8f');}
      else cub(c.post,c.box.top+(P.patka_vyska||5),c.top,col);}},
  refresh:()=>refresh(),
  selCount:()=>selSegIds().length+kbSelBedIds().length,
  selSectionCount:()=>selectedSectionsIds().length+kbSelBedIds().length,
  selectedSections:()=>[...selectedSectionsIds(),...kbSelBedIds().map(id=>[-id])],
  selectedGroups:()=>[...new Set([...selSegIds().map(groupOfSeg),...kbSelBeds().map(b=>b.groupId)].filter(Boolean))],
  setGroup(secs,gid){for(const ids of secs)for(const id of ids){const x=id<0?kbBedById(-id):segById(id);if(x)x.groupId=gid;}kbGroupSel=gid;refresh();},
  clearGroups(gs){const set=new Set(gs);for(const x of scene.segs)if(set.has(x.groupId))delete x.groupId;for(const x of kbBeds())if(set.has(x.groupId))delete x.groupId;kbGroupSel=null;refresh();},
  pickable(id){if(id<0){const b=kbBedById(-id);return !!b&&kbBedPickable(b);}const x=segById(id);return !!x&&!segHidden(x)&&!segLocked(x);},
  click3D(id,shift){if(id<0){const b=kbBedById(-id);if(!b)return;kbShiftAt=shift?Date.now():0;if(shift){if(bedSel.has(b.id))bedSel.delete(b.id);else bedSel.add(b.id);if(!selSegIds().length)sel=bedSel.size?{kind:'bed',id:[...bedSel][0]}:null;kbMarqueeSel=true;}else{kbBedSelOnly(b.id);MAIN()?.clearSelection?.();}refresh();return;}if(!shift)bedSel.clear();/* KROK 62 */kbClick={shift};pickedByClick=true;kbShiftAt=shift?Date.now():0;if(shift&&sel?.kind==='seg'){if(id!==sel.id){multi.has(id)?multi.delete(id):multi.add(id);}}else{if(!(sel?.kind==='seg'&&sel.id===id))multi.clear();sel={kind:'seg',id};}refresh();},
  clearSel(){if(sel||multi.size||bedSel.size){sel=null;multi.clear();bedSel.clear();kbGroupSel=null;refresh();}},
  toolbarHook:()=>toolbarHook(),
  interleave:()=>kbInterleave(),
  collBoardIds:()=>[...new Set((colls||[]).filter(c=>!c.level).flatMap(c=>c.boxIds||[]))], // KROK 45: desky zasažené dráhou
  printSegs:()=>kbPrintSegs(), // KROK 21
  printPosts:()=>kbPrintPosts(), // KROK 30
  selBottom:()=>kbSelBottom(), // KROK 23
  selBed:()=>{const b=sel?.kind==='bed'?kbBedSel():null;return b?{id:b.id,bottom:kbBedZ(b)}:null;}, // KROK 61
  setBedZ:z=>{const b=sel?.kind==='bed'?kbBedSel():null;if(!b||!Number.isFinite(z))return false;pushUndo();b.z=z;b.zFix=true;refresh();return true;},
  topAt:(x,y,skipSel)=>kbTopAt(x,y,skipSel), // KROK 23
  segIds:()=>scene.segs.map(s=>s.id), // KROK 24
  /* KROK 100: poznámky i ke kusům podloží */
  bedAt:(x,y)=>{let best=null;for(const b of kbBeds()){if(kbBedLayer(b).visible===false)continue;const gm=kbBedGeom(b);if(!gm||!kbOLInside([x,y],gm.poly))continue;const top=kbBedZ(b)+(gm.part.height||5);if(!best||top>best.top)best={id:b.id,top,name:String(b.code)};}return best;},
  bedInfo:id=>{const b=kbBedById(id);if(!b)return null;const gm=kbBedGeom(b);if(!gm)return null;const P=gm.poly;return {x:P.reduce((a,q)=>a+q[0],0)/P.length,y:P.reduce((a,q)=>a+q[1],0)/P.length,code:b.code,visible:kbBedLayer(b).visible!==false};},
  bedIds:()=>kbBeds().map(b=>b.id),
  segCodes:()=>kbSegCodes(), // KROK 26
  billRows:()=>billRowsMain(),
  showSeg(id){const x=segById(id),gm=result?.pose.get(id);if(!x||!gm)return null;sel={kind:'seg',id};multi.clear();pickedByClick=true;refresh();return T.outline(gm).poly;},
  errCount:()=>result?result.columns.filter(c=>c.error).length:0,
  openChecks(){const a=$('kbAccChk');if(a){a.open=true;a.scrollIntoView({block:'nearest'});}},
  billNote:()=>billNoteMain()};
// 3D režim hlavního programu → ve 3D nelze příkazy, které čekají na klepnutí do výkresu
new MutationObserver(()=>{const on=document.getElementById('toggle3D')?.getAttribute('aria-pressed')==='true'||!!MAIN()?.main3D;
  $('stage').classList.toggle('is-3d',on);if(on&&mode){endMode();refresh();}else{lock3D();renderPalette();}}).observe(document.getElementById('toggle3D'),{attributes:true,attributeFilter:['aria-pressed']});
// sledování zoomu a posunu hlavního výkresu (atribut viewBox)
new MutationObserver(()=>{applyView();}).observe(svg,{attributes:true,attributeFilter:['viewBox']});
// klepnutí do prázdna (mimo díly drah) ruší výběr dílu dráhy; hlavní program zpracuje klepnutí sám
let emptyDown=null;
svg.addEventListener('pointerdown',e=>{emptyDown=null;if(e.button!==0||mode||bedMode||(drag&&drag.kind!=='pan')||!e.target.isConnected||e.target.closest?.('#dr-layer,.kb-trk'))return;emptyDown={x:e.clientX,y:e.clientY};},{capture:true});
svg.addEventListener('pointerup',e=>{const d=emptyDown;emptyDown=null;if(!d||mode||e.target.closest?.('#dr-layer,.kb-trk'))return;
  if(e.shiftKey||document.getElementById('multiMode')?.checked&&MAIN()?.selectedCount){if(MAIN()?.selectedCount&&selSegIds().length)kbMarqueeSel=true;return;}if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<5&&(sel||multi.size)){sel=null;multi.clear();refresh();}},{capture:true});
/* ===== KROK 2: vrstvy, výběr ve 3D, horní lišta, přichytávání, skupiny, společný výkaz =====
   Doplňuje embed_post.js (běží ve stejném rozsahu jako modul drah). */
// ---------- vrstvy drah (vrstvy hlavního programu s kind:'track') ----------
const TL=()=>MAIN()?.layers||[];
function segLayerId(s){return s.layer??(s.link?7:6);}
const kbUsable=l=>!!l&&!l.deleted&&l.id!==4&&l.id!==5;
function segLayer(s){const L=TL(),l=L[segLayerId(s)];if(kbUsable(l))return l;const f=MAIN()?.fallbackLayer?L[MAIN().fallbackLayer('track')]:L[1];return f||{visible:true,locked:false,transparency:0,hideLabels:false};}
const segHidden=s=>segLayer(s).visible===false;
const segLocked=s=>!!segLayer(s).locked;
function defaultTrackLayer(){const M=MAIN(),L=TL(),a=M?.activeLayer;return kbUsable(L[a])?a:(M?.fallbackLayer?M.fallbackLayer('track'):1);}
function segById(id){return scene.segs.find(x=>x.id===id);}
// skupina svislé kresby jednoho dílu: průhlednost, skryté popisy a zámek vrstvy
// díly drah se v půdorysu řadí mezi desky podle výšky: deska, jejíž spodní plocha je nad dráhou, dráhu zakryje
let kbTrk=[];
function kbTrkReset(){for(const n of kbTrk)n.remove();kbTrk=[];queueMicrotask(kbInterleave);}
function kbTrkG(parent,top,cls){const g=el('g',{class:'dr kb-trk'+(cls?' '+cls:'')},parent);g.dataset.top=String(top);kbTrk.push(g);return g;}
function kbSegG(s,parent){const l=segLayer(s);if(l.visible===false)return null;const gm=result?.pose.get(s.id);
  const g=kbTrkG(parent,gm?Math.max(gm.zs,gm.ze):0,'kb-lyr'+(l.hideLabels?' kb-nolbl':'')+(l.locked?' kb-locked':''));
  if(gm){g.dataset.w=String(gm.part.width);g.dataset.len=String(gm.g.L);g.dataset.sid=String(s.id);}
  if(l.transparency)g.setAttribute('opacity',String(1-l.transparency/100));return g;}
function kbColG(c,parent){const g=kbTrkG(parent,c.top??0,'kb-col'),l=kbColLayer(c);if(l?.transparency)g.setAttribute('opacity',String(1-l.transparency/100));return g;}
// popisek dílu: písmo podle šířky dílu (jako popisky desek), aby se vešel do délky dílu
function kbSegLabels(){for(const g of kbTrk){const w=+g.dataset.w,L=+g.dataset.len;if(!w)continue;for(const t of g.querySelectorAll('text.lbl-seg:not(.cut)')){const n=Math.max(6,t.textContent.length);
  t.style.fontSize=Math.max(14,Math.min(0.42*w,0.92*L/(0.55*n),46))+'px';}}}
function kbLabelLayers(){const off=id=>{const x=id!==''&&id!=null?segById(+id):null;if(!x)return null;const l=segLayer(x);return l.visible===false||!!l.hideLabels;};
  for(const t of document.querySelectorAll('#dr-layer text[data-kbs]')){const a=off(t.dataset.kbs),b=t.dataset.kbs2!=null?off(t.dataset.kbs2):a;t.classList.toggle('kb-lbl-off',!!a&&(b==null||!!b));}}
// KROK 25: pořadí kreslení dílů drah podle výšky – kde se dva díly v půdorysu překrývají, rozhoduje výška horní plochy v místě překrytí
// (nižší se kreslí dřív, vyšší ho zakryje); jinak průměrná výška dílu. Stejné pravidlo jako u desek (KROK 18: jen výška Z).
let kbOrderRank=null; // KROK 43: pořadí z posledního plného výpočtu
const kbOrdKey=n=>n.dataset.sid!=null?'s'+n.dataset.sid:'t'+(n.dataset.top||'')+'|'+(n.getAttribute('class')||'');
function kbTrkOrder(){if(!result)return kbTrk.slice();
  if(kbLight()&&kbOrderRank){const r=n=>kbOrderRank.get(kbOrdKey(n))??1e9;return kbTrk.map((n,i)=>({n,i})).sort((a,b)=>r(a.n)-r(b.n)||a.i-b.i).map(x=>x.n);}
  const res=kbTrkOrderFull();kbOrderRank=new Map(res.map((n,i)=>[kbOrdKey(n),i]));return res;}
function kbTrkOrderFull(){
  const info=kbTrk.map((n,i)=>{const sid=n.dataset.sid!=null?+n.dataset.sid:null,gm=sid!=null?result.pose.get(sid):null;
    return {n,i,gm,key:gm?(gm.zs+gm.ze)/2:(+n.dataset.top||0)-0.1};});
  const segs=info.filter(x=>x.gm);
  for(const x of segs){try{x.poly=T.outline(x.gm).poly;}catch(e){x.poly=null;}if(x.poly){const xs=x.poly.map(p=>p[0]),ys=x.poly.map(p=>p[1]);x.bb=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];}}
  const inside=(poly,x,y)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;};
  const zNear=(gm,x,y)=>{let bs=0,bd=Infinity;const L=gm.g.L||0;for(let k=0;k<=24;k++){const sv=L*k/24,lp=gm.g.at(sv),w=gm.toW(lp.x,lp.y),d=(w[0]-x)**2+(w[1]-y)**2;if(d<bd){bd=d;bs=sv;}}return T.zAt(gm,bs);};
  const after=new Map(info.map(x=>[x,[]])),indeg=new Map(info.map(x=>[x,0]));
  for(let a=0;a<segs.length;a++)for(let b=a+1;b<segs.length;b++){const A=segs[a],B=segs[b];if(!A.bb||!B.bb)continue;
    if(A.bb[2]<B.bb[0]||B.bb[2]<A.bb[0]||A.bb[3]<B.bb[1]||B.bb[3]<A.bb[1])continue;
    // body překrytí: střednice dílu A (a dvě rovnoběžky) uvnitř obrysu dílu B
    let pt=null;const L=A.gm.g.L||0,W=(A.gm.part.width||0)/3;
    for(let k=1;k<24&&!pt;k++){const sv=L*k/24,lp=A.gm.g.at(sv),c=A.gm.toW(lp.x,lp.y),h=(A.gm.h+(lp.h||0))*Math.PI/180,nx=-Math.sin(h),ny=Math.cos(h);
      for(const o of [0,W,-W]){const x=c[0]+nx*o,y=c[1]+ny*o;if(inside(B.poly,x,y)){pt=[x,y,sv];break;}}}
    if(!pt)continue;const za=T.zAt(A.gm,pt[2]),zb=zNear(B.gm,pt[0],pt[1]);if(!Number.isFinite(za)||!Number.isFinite(zb)||Math.abs(za-zb)<0.5)continue;
    const [lo,hi]=za<zb?[A,B]:[B,A];after.get(lo).push(hi);indeg.set(hi,indeg.get(hi)+1);}
  // topologické řazení; mezi volnými díly rozhoduje průměrná výška (při cyklu zůstane původní řazení podle výšky)
  const base=(x,y)=>x.key-y.key||x.i-y.i,ready=info.filter(x=>!indeg.get(x)).sort(base),out=[];
  while(ready.length){const x=ready.shift();out.push(x);for(const y of after.get(x)){indeg.set(y,indeg.get(y)-1);if(!indeg.get(y)){let k=ready.findIndex(z=>base(y,z)<0);if(k<0)k=ready.length;ready.splice(k,0,y);}}}
  if(out.length<info.length){const seen=new Set(out);out.push(...info.filter(x=>!seen.has(x)).sort(base));}
  return out.map(x=>x.n);}
function kbInterleave(){const B=document.getElementById('boards');if(!B)return;kbSegLabels();
  const kids=[...B.children].filter(n=>!n.classList?.contains('kb-trk'));const tail=kids.find(n=>n.dataset?.kbz==null)||null;
  // KROK 25: díly drah v pořadí podle výšky; mezi desky se zařadí podle své výšky, pořadí drah mezi sebou se přitom zachová
  let minIdx=0;const idxOf=r=>r?kids.indexOf(r):kids.length;
  for(const n of kbTrkOrder()){if(n.dataset.under!=null){const u=+n.dataset.under;B.insertBefore(n,kids.find(k=>k.dataset?.kbz!=null&&+k.dataset.kbz>=u-0.5)||tail);continue;}/* KROK 67: zakryté podloží vždy pod deskou, která ho zakrývá */const top=+n.dataset.top;let ref=kids.find(k=>k.dataset?.kbz!=null&&+k.dataset.kbz>=top-0.5)||tail;let ix=idxOf(ref);if(ix<minIdx){ix=minIdx;ref=kids[ix]||null;}minIdx=ix;B.insertBefore(n,ref);}}
function hiddenSecRoots(){const out=new Set();if(!result)return out;for(const sec of result.secs){if(sec.ids.every(id=>{const s=segById(id);return s&&segHidden(s);}))out.add(sec.root);}return out;}
/* KROK 100: sloupek patří do vrstvy svých dílů – skrytý, když jsou skryté všechny díly, které nese (ne až celá sestava); průhlednost podle vrstvy nejvyššího viditelného dílu */
function kbColSegs(c){const out=[];for(const p of c.items)for(const id of (p.carry&&p.carry.length?p.carry:[p.seg]))if(id!=null)out.push(id);return out;}
function kbColLayer(c){const ids=kbColSegs(c);let best=null,bz=-Infinity;for(const p of c.items){for(const id of (p.carry&&p.carry.length?p.carry:[p.seg])){const s=segById(id);if(!s||segHidden(s))continue;if((p.zTop||0)>bz){bz=p.zTop||0;best=s;}}}return best?segLayer(best):(ids.length?segLayer(segById(ids[0])||{}):null);}
function kbColHidden(c){const ids=kbColSegs(c);return ids.length>0&&ids.every(id=>{const s=segById(id);return !s||segHidden(s);});}
function kbCols(){if(!result)return [];return result.columns.filter(c=>!kbColHidden(c));}
const objectsAtStep1=objectsAt;objectsAt=pt=>objectsAtStep1(pt).filter(o=>{const s=o.kind==='seg'&&segById(o.id);return !s||(!segHidden(s)&&!segLocked(s));});

// ---------- skupiny (deska + dráhy) ----------
function groupOfSeg(id){const sec=sectionOf(id);const ids=sec?sec.ids:[id];for(const i of ids){const g=segById(i)?.groupId;if(g)return g;}return null;}
function groupSegIds(g){return scene.segs.filter(x=>x.groupId===g||groupOfSeg(x.id)===g).map(x=>x.id);}
function groupRoots(g){const out=new Set();for(const id of groupSegIds(g)){const r=rootOf(id);if(r&&!r.att&&!r.link)out.add(r);}return [...out];}
function selSegIds(){return sel?.kind==='seg'?[sel.id,...multi]:[];}
function selectedSectionsIds(){const seen=new Set(),out=[];for(const id of selSegIds()){const sec=sectionOf(id);const key=sec?sec.root:id;if(seen.has(key))continue;seen.add(key);out.push(sec?sec.ids.slice():[id]);}return out;}
let kbGroupSel=null,kbLastClickSeg=null,kbClick=null,kbShiftAt=0;
// KROK 8: smíšený výběr oknem (desky + dráhy) – platí do dalšího klepnutí do výkresu
let kbMarqueeSel=false,kbMarqueePrev=false;
document.addEventListener('pointerdown',e=>{if(e.target.closest?.('#workspace')){kbMarqueePrev=kbMarqueeSel;kbMarqueeSel=false;}},true);
// KROK 10: přesun celého výběru – kořeny vybraných sestav (u patra sestava pod ním) a vybrané desky
function kbSelRoots(){const out=new Set();for(const id of selSegIds()){const r=baseRootOf(id);if(r&&!r.att&&!r.link)out.add(r);}return [...out];}
function kbMultiSel(){const M=MAIN();return kbSelRoots().length>1||(!!M?.selectedCount&&selSegIds().length>0&&!kbGroupSel)||(bedSel.size>0&&selSegIds().length>0);}
let kbMoveSel=null;
/* ---------- KROK 12: jedna paletka pro celý výběr (víc desek, nebo desky + dráhy) ----------
   Ukazuje jen tlačítka, která platí pro celý výběr; každé tlačítko mění celý výběr (patra jdou se sestavou pod nimi). */
/* KROK 73: ⇋ převrácení oblouku vybraných kusů podloží (jen oblouky a tvarové kusy, ne deska 60 × 40; jen samotné podloží ve výběru) */
function kbBedFlipList(){const M=MAIN();if(selSegIds().length||M?.selBoardsAll?.().length)return [];return kbSelBedIds().map(kbBedById).filter(b=>{const p=b&&data.byCode.get(b.code);return p&&p.typ!=='bed_deska'&&(p.typ==='bed_obl'||p.shape==='dxf');});}
function kbBedFlipSel(){const l=kbBedFlipList();if(!l.length)return false;pushUndo();for(const b of l)b.fl=!b.fl;refresh();return true;}
function kbMselActive(){const M=MAIN();if(!M||mode)return false;const B=M.selBoardsAll().length,Tn=selSegIds().length,Bd=kbSelBedIds().length;return B>1||(B>0&&Tn>0)||Bd>0;}/* KROK 62: i podloží */
let kbMsel=null,kbMselManual=null,kbMselKey=null,kbMselAuto=null;
function kbMselEl(){if(kbMsel)return kbMsel;const pal=$('palette');kbMsel=document.createElement('div');kbMsel.className='dr it-palette';kbMsel.id='kb-msel';kbMsel.hidden=true;
  const ic=d=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  kbMsel.innerHTML=`<span class="dr it-palette-grip" data-k="grip">⠿</span><button type="button" data-k="dup">⧉</button><button type="button" data-k="del">×</button><button type="button" data-k="rotL">↺</button><button type="button" data-k="rotR">↻</button>`+
    `<button type="button" data-k="mirV">${$('tbMirV').innerHTML}</button><button type="button" data-k="mirH">${$('tbMirH').innerHTML}</button><button type="button" data-k="move">${ic('M4 20V4M4 20h16M2.5 5.5 4 4l1.5 1.5M18.5 18.5 20 20l-1.5 1.5M4 20 14 10M10.5 20a6.5 6.5 0 0 0-1.9-4.6')}</button><button type="button" data-k="flip">${$('tbFlip').innerHTML}</button>`;/* KROK 73: ⇋ převrácení oblouku podloží */
  pal.parentElement.append(kbMsel);
  ['pointerdown','click','dblclick','wheel'].forEach(ev=>kbMsel.addEventListener(ev,e=>e.stopPropagation()));
  const act={dup:()=>kbOpDup(),del:()=>MAIN()?.deleteSelection(),rotL:()=>kbOpRotate(-1),rotR:()=>kbOpRotate(1),mirV:()=>kbOpMirror('v'),mirH:()=>kbOpMirror('h'),move:()=>MAIN()?.openMovePanel(),flip:()=>kbBedFlipSel()};
  kbMsel.querySelectorAll('button').forEach(b=>b.onclick=()=>act[b.dataset.k]());
  const grip=kbMsel.querySelector('[data-k=grip]');let dr=null;
  grip.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();const st=$('stage').getBoundingClientRect(),r=kbMsel.getBoundingClientRect();dr={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:r.left-st.left,y:r.top-st.top};grip.setPointerCapture(e.pointerId);});
  grip.addEventListener('pointermove',e=>{if(!dr||dr.id!==e.pointerId)return;kbMselManual={x:dr.x+e.clientX-dr.sx,y:dr.y+e.clientY-dr.sy};kbMselPos();});
  const end=e=>{if(dr&&dr.id===e.pointerId){dr=null;try{grip.releasePointerCapture(e.pointerId);}catch{}}};grip.addEventListener('pointerup',end);grip.addEventListener('pointercancel',end);
  return kbMsel;}
function kbMselSync(){const M=MAIN();const on=kbMselActive()&&!M?.busy;const el=kbMselEl();el.hidden=!on;try{M?.syncBoardPalette();}catch(e){}if(!on){kbMselKey=null;return;}
  const key=[...selSegIds()].sort().join(',')+'|'+M.selBoardsAll().map(b=>b.id).sort().join(',')+'|'+kbSelBedIds().sort().join(',');if(key!==kbMselKey){kbMselKey=key;kbMselManual=null;kbMselAuto=null;}
  const t={grip:__kbL("Přesunout paletku"),dup:__kbL("Duplikovat celý výběr – kopie se položí vedle"),del:__kbL("Smazat celý výběr (Delete)"),rotL:__kbL("Otočit celý výběr o −90°"),rotR:__kbL("Otočit celý výběr o +90°"),
    mirV:__kbL("Zrcadlit celý výběr podle vodorovné osy (nahoře ↔ dole)"),mirH:__kbL("Zrcadlit celý výběr podle svislé osy (vlevo ↔ vpravo)"),move:__kbL("Přesné hodnoty – posun a otočení výběru"),flip:__kbL("Převrátit oblouk podloží – změní směr zatáčení (F)")};
  {const fb=el.querySelector('[data-k=flip]');if(fb)fb.hidden=!kbBedFlipList().length;}
  el.querySelectorAll('[data-k]').forEach(b=>{b.title=t[b.dataset.k];b.setAttribute('aria-label',t[b.dataset.k]);});kbMselPos();}
// obrys celého výběru (body) – desky a díly drah včetně pater
function kbSelPoints(){const M=MAIN(),pts=[];for(const b of (M?.selBoardsAll()||[]))pts.push(...M.boardPolygon(b));
  const ids=new Set();for(const r of kbOpRoots())stackIds(r.id).forEach(i=>ids.add(i));for(const id of selSegIds())ids.add(id);
  for(const id of ids){const gm=result?.pose.get(id);if(gm)pts.push(...T.outline(gm).poly);}for(const b of kbOpBeds()){const gm=kbBedGeom(b);if(gm)pts.push(...gm.poly);}return pts;}
function kbSelCenter(){const p=kbSelPoints();if(!p.length)return null;const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);return {cx:(Math.min(...xs)+Math.max(...xs))/2,cy:(Math.min(...ys)+Math.max(...ys))/2,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)};}
function kbMselPos(){if(!kbMsel||kbMsel.hidden)return;const stage=$('stage').getBoundingClientRect(),r=kbMsel.getBoundingClientRect(),W=r.width,H=r.height;
  const clamp=(x,y)=>[Math.max(6,Math.min(x,stage.width-W-6)),Math.max(6,Math.min(y,stage.height-H-6))];let x,y;
  if(kbMselManual)[x,y]=clamp(kbMselManual.x,kbMselManual.y);
  else if($('stage').classList.contains('is-3d')||MAIN()?.main3D)[x,y]=[stage.width-W-12,stage.height-H-12];
  else{const c=kbSelCenter(),m=$('plan2d').getScreenCTM();if(!c||!m)return;const P=(px,py)=>{const q=$('plan2d').createSVGPoint();q.x=px;q.y=py;const t=q.matrixTransform(m);return [t.x-stage.left,t.y-stage.top];};
    if(!kbMselAuto){const a=P(c.x0,c.y0),b=P(c.x1,c.y1),top=Math.min(a[1],b[1])-H-12;kbMselAuto={x:(a[0]+b[0])/2-W/2,y:top>=6?top:Math.max(a[1],b[1])+12};}/* KROK 73: poloha se po výběru už nemění */
    [x,y]=clamp(kbMselAuto.x,kbMselAuto.y);}
  kbMsel.style.left=x+'px';kbMsel.style.top=y+'px';}
// kořeny sestav, se kterými operace pohne: vybrané sestavy (u patra sestava pod ním) + dráhy skupin vybraných desek
function kbOpRoots(){const M=MAIN(),roots=new Set(kbSelRoots());for(const b of (M?.selBoardsAll()||[]))if(b.groupId)groupRoots(b.groupId).forEach(r=>roots.add(r));return [...roots];}
function kbOpFinish(){const M=MAIN();cacheBoards();M?.render();cacheBoards();if(M?.selectedCount&&(selSegIds().length||bedSel.size)||bedSel.size>1||bedSel.size&&selSegIds().length)kbMarqueeSel=true;refresh();}
// KROK 16: otočení celého výběru o deg kolem jeho středu (bez vlastního kroku Zpět); desky jen po 90°
function kbRotateCore(deg){const M=MAIN();if(!result||!deg)return false;const B=M?M.selBoardsAll():[],roots=kbOpRoots(),BD=kbOpBeds();if(!B.length&&!roots.length&&!BD.length)return false;const c=kbSelCenter();if(!c)return false;
  for(const r of roots){const [dx,dy]=T.rot(r.x-c.cx,r.y-c.cy,deg);r.x=c.cx+dx;r.y=c.cy+dy;r.h=(r.h||0)+deg;}kbBedRot(BD,c.cx,c.cy,deg);
  if(B.length){const n=Math.round(deg/90);for(let i=0;i<Math.abs(n);i++)M.rotateBoardsAround(B,c.cx,c.cy,n>0?1:-1);}
  kbOpFinish();return true;}
// otočení: s deskami o 90°, samotné dráhy o 15° – kolem středu celého výběru
function kbOpRotate(dir){const M=MAIN();if(!result)return;const B=M?M.selBoardsAll():[],roots=kbOpRoots(),BD=kbOpBeds();if(!B.length&&!roots.length&&!BD.length)return;const c=kbSelCenter();if(!c)return;
  const delta=(B.length?90:15)*dir;pushUndo();
  for(const r of roots){const [dx,dy]=T.rot(r.x-c.cx,r.y-c.cy,delta);r.x=c.cx+dx;r.y=c.cy+dy;r.h=(r.h||0)+delta;}kbBedRot(BD,c.cx,c.cy,delta);
  if(B.length)M.rotateBoardsAround(B,c.cx,c.cy,dir);kbOpFinish();}
// zrcadlení celého výběru podle osy středem výběru (↕ 'v' = vodorovná osa, ↔ 'h' = svislá osa)
function kbOpMirror(axis){const M=MAIN();if(!result)return;const B=M?M.selBoardsAll():[],roots=kbOpRoots(),BD=kbOpBeds();if(!B.length&&!roots.length&&!BD.length)return;const c=kbSelCenter();if(!c)return;pushUndo();kbBedMir(BD,axis,c);
  for(const r of roots){for(const id of descendants(r.id)){const x=segById(id);const p=data.byCode.get(x.code);if(p?.typ==='segment_obl')x.flipped=!x.flipped;if(x.ron)x.ron.hand=-x.ron.hand;if(x.att&&x.att.side)x.att.side=-x.att.side;if(x.cut)x.cut={l:x.cut.r,r:x.cut.l};}
    if(axis==='v'){r.y=2*c.cy-r.y;r.h=-(r.h||0);}else{r.x=2*c.cx-r.x;r.h=180-(r.h||0);}}
  if(B.length)M.mirrorBoardsAround(B,axis,c.cx,c.cy);kbOpFinish();}
// duplikování celého výběru: kopie vpravo vedle výběru, vybere se kopie (tažením ji pak přesunete)
function kbOpDup(){const M=MAIN();if(!result)return;const B=M?M.selBoardsAll():[],roots=kbOpRoots();const c=kbSelCenter();if(!c)return;const dx=Math.round((c.x1-c.x0)/10)*10+100;pushUndo();if(!B.length&&!roots.length&&!kbOpBeds().length){undoStack.pop();return;}
  const gm=new Map(),gmap=g=>{if(!gm.has(g))gm.set(g,'g-copy-'+Date.now().toString(36)+'-'+gm.size);return gm.get(g);};
  const src=new Set();for(const r of roots)stackIds(r.id).forEach(i=>src.add(i));
  let nid=scene.nextId;const map=new Map(),ronMap=new Map();for(const id of src)map.set(id,nid++);const clones=[];
  for(const id of src){const x=segById(id);if(!x)continue;const cl=JSON.parse(JSON.stringify(x));cl.id=map.get(id);delete cl.sname;delete cl.kbCopyOf;if(cl.groupId)cl.groupId=gmap(cl.groupId);
    if(cl.ron){if(!ronMap.has(cl.ron.id))ronMap.set(cl.ron.id,'r'+(nid++)+'-'+Date.now());cl.ron={...cl.ron,id:ronMap.get(cl.ron.id)};}
    const g=result.pose.get(id),freeze=()=>{cl.att=null;delete cl.link;if(g){cl.x=g.x;cl.y=g.y;cl.h=g.h;cl.z=g.part.typ==='segment_naj'?Math.min(g.zs,g.ze)-g.part.height:g.zs;}};
    if(cl.link){if(map.has(cl.link.src))cl.link={...cl.link,src:map.get(cl.link.src)};else freeze();}
    else if(cl.att){if(map.has(cl.att.to))cl.att={...cl.att,to:map.get(cl.att.to)};else freeze();}
    if(!cl.att&&!cl.link)cl.x=(cl.x||0)+dx;clones.push(cl);}
  const bclones=kbOpBeds().map(b=>{const cl=JSON.parse(JSON.stringify(b));cl.id=nid++;cl.x+=dx;delete cl.on;if(cl.groupId)cl.groupId=gmap(cl.groupId);return cl;});/* KROK 62 */
  scene.nextId=nid;scene.segs.push(...clones);kbBeds().push(...bclones);
  if(B.length)M.duplicateBoardsBy(B,dx,0,gmap);
  const ids=clones.map(q=>q.id);bedSel=new Set(bclones.map(b=>b.id));if(ids.length){sel={kind:'seg',id:ids[0]};multi=new Set(ids.slice(1));}else if(bclones.length){sel={kind:'bed',id:bclones[0].id};multi.clear();}else{sel=null;multi.clear();}
  kbOpFinish();toast(__kbLT("Výběr zduplikován vedle originálu ({0} desek, {1} dílů drah). Kopie je vybraná – tažením ji přesunete.",[B.length,ids.length])+(bclones.length?' '+__kbLT("Kusů podloží: {0}.",[bclones.length]):''),false,4500);}
// posun dráh při tažení desky v hlavním programu (boardIds = posouvané desky; jejich skupiny posouvá groupFollow)
function kbMoveSelBy(dx,dy,boardIds){const M=MAIN();
  if(!kbMoveSel){const gids=new Set((M?.boards||[]).filter(b=>boardIds?.includes(b.id)&&b.groupId).map(b=>b.groupId));
    kbMoveSel=kbSelRoots().filter(r=>!gids.has(groupOfSeg(r.id))).map(r=>({r,x:r.x,y:r.y}));kbMoveSel.beds=kbSelBeds().filter(b=>!gids.has(b.groupId)).map(b=>({b,x:b.x,y:b.y}));}
  for(const o of kbMoveSel){o.r.x=o.x+dx;o.r.y=o.y+dy;}for(const o of (kbMoveSel.beds||[])){o.b.x=o.x+dx;o.b.y=o.y+dy;}}
function kbPolyTouchesRect(poly,r){const inside=p=>p[0]>=r.x&&p[0]<=r.x+r.w&&p[1]>=r.y&&p[1]<=r.y+r.h;if(poly.some(inside))return true;
  const C=[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]];if(C.some(p=>inPoly(p[0],p[1],poly)))return true;
  const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  for(let i=0;i<poly.length;i++)for(let j=0;j<4;j++){const a=poly[i],b=poly[(i+1)%poly.length],c=C[j],d=C[(j+1)%4];if(cr(a,b,c)*cr(a,b,d)<=0&&cr(c,d,a)*cr(c,d,b)<=0)return true;}
  return false;}
function kbMarquee(rect,crossing,keep){if(!result)return;const ids=new Set((keep||[]).filter(id=>id>0));const bids=new Set([...(keep||[]).filter(id=>id<0).map(id=>-id),...kbMarqueeBeds(rect,crossing)]);bedSel=bids;/* KROK 62 */
  for(const gm of result.pose.values()){const x=gm.s;if(segHidden(x)||segLocked(x))continue;const poly=T.outline(gm).poly;
    if(crossing?kbPolyTouchesRect(poly,rect):poly.every(p=>p[0]>=rect.x&&p[0]<=rect.x+rect.w&&p[1]>=rect.y&&p[1]<=rect.y+rect.h))ids.add(x.id);}
  const arr=[...ids];kbGroupSel=null;kbMarqueeSel=arr.length+bids.size>0;if(arr.length){sel={kind:'seg',id:arr[0]};multi=new Set(arr.slice(1));}else if(bids.size){sel={kind:'bed',id:[...bids][0]};multi.clear();}else{sel=null;multi.clear();}
  draw2D();}
const shiftRecent=()=>Date.now()-kbShiftAt<1200;
document.addEventListener('pointerdown',e=>{kbShiftAt=e.shiftKey?Date.now():0;
  if(e.button===0&&!mode&&e.target.closest?.('#dr-layer,.kb-trk')&&!MAIN()?.zMeasureMode)kbClick={shift:e.shiftKey};},true);
// klepnutí na díl ve skupině: 1. klepnutí vybere celou skupinu (desky i dráhy), 2. klepnutí na stejný díl jen tento díl
function applyClickGroup(){const c=kbClick;kbClick=null;if(!c||sel?.kind!=='seg')return;const M=MAIN();
  const g=groupOfSeg(sel.id);
  if(!g){if(!c.shift)kbGroupSel=null;kbLastClickSeg=sel.id;return;}
  if(!c.shift&&kbGroupSel===g&&kbLastClickSeg===sel.id){kbGroupSel=null;multi.clear();if(M?.selectedCount)M.clearSelection();kbLastClickSeg=sel.id;toast(__kbL("Vybrán jen tento díl skupiny. Posun tažením stále posune celou skupinu."),false,3500);return;}
  kbGroupSel=g;kbLastClickSeg=sel.id;
  for(const id of groupSegIds(g))if(id!==sel.id)multi.add(id);
  const ids=(M?.boards||[]).filter(b=>b.groupId===g).map(b=>b.id);if(M)M.selectIds(ids);}

// ---------- přesun skupiny tažením desky v hlavním programu ----------
let boardCache=new Map(),kbResetCache=true;
function boardSnap(b){const M=MAIN();return {pts:M.boardPolygon(b).map(p=>[p[0],p[1]]),z:b.z||0,rot:b.rot||0};}
function cacheBoards(){const M=MAIN();boardCache=new Map();if(!M)return;for(const b of M.boards)boardCache.set(b.id,boardSnap(b));}
const centroid=pts=>[pts.reduce((a,p)=>a+p[0],0)/pts.length,pts.reduce((a,p)=>a+p[1],0)/pts.length];
// deska ve skupině se posunula / otočila / změnila výšku → stejný pohyb dostanou dráhy skupiny (jejich pevné body)
function groupFollow(){const M=MAIN();if(!M)return false;if(kbResetCache){kbResetCache=false;cacheBoards();return false;}let moved=false;const done=new Set();
  for(const b of M.boards){const old=boardCache.get(b.id);const now=boardSnap(b);boardCache.set(b.id,now);
    if(!old||!b.groupId||done.has(b.groupId)||!old.pts.length||!now.pts.length)continue;
    const c0=centroid(old.pts),c1=centroid(now.pts),dz=now.z-old.z;let da=((now.rot-old.rot)%360+540)%360-180;
    if(Math.abs(c1[0]-c0[0])<1e-6&&Math.abs(c1[1]-c0[1])<1e-6&&Math.abs(dz)<1e-6&&Math.abs(da)<1e-9)continue;
    done.add(b.groupId);const roots=groupRoots(b.groupId);if(!roots.length&&!kbBeds().some(x=>x.groupId===b.groupId))continue;
    const a=da*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
    for(const r of roots){const rx=r.x-c0[0],ry=r.y-c0[1];r.x=c1[0]+rx*ca-ry*sa;r.y=c1[1]+rx*sa+ry*ca;r.h=((r.h||0)+da)%360;if(dz)r.z=(r.z||0)+dz;}
    for(const x of kbBeds()){if(x.groupId!==b.groupId)continue;const rx=x.x-c0[0],ry=x.y-c0[1];x.x=c1[0]+rx*ca-ry*sa;x.y=c1[1]+rx*sa+ry*ca;x.h=T.norm((x.h||0)+da);if(dz&&x.zFix)x.z=(x.z||0)+dz;}/* KROK 62 */
    moved=true;}
  return moved;}

// ---------- přichytávání drah při tažení ----------
let snapMark=null;
function svgK(){return view.w/Math.max(1,svg.getBoundingClientRect().width);}
// kotevní body sestavy: rohy a střed čela na volných koncích prvního a posledního dílu (konec, ke kterému není připojen jiný díl)
function segEnds(gm){const o=T.outline(gm),n=o.left.length-1;return [{port:'s',a:o.left[0],b:o.right[0]},{port:'e',a:o.left[n],b:o.right[n]}].map(e=>({...e,m:[(e.a[0]+e.b[0])/2,(e.a[1]+e.b[1])/2]}));}
function sectionAnchors(rootId){const sec=sectionOf(rootId);const ids=new Set(sec?sec.ids:[rootId]);const out={corners:[],mids:[],edges:[]};if(!result)return out;
  const all=[];for(const gm of result.pose.values())for(const e of segEnds(gm))all.push({seg:gm.s.id,...e});
  for(const e of all){if(!ids.has(e.seg))continue;if(all.some(o=>o.seg!==e.seg&&Math.hypot(o.m[0]-e.m[0],o.m[1]-e.m[1])<1))continue;
    out.corners.push(e.a,e.b);out.mids.push(e.m);out.edges.push([e.a,e.b]);}
  return out;}
function boardTargets(){const M=MAIN();const out={corners:[],mids:[],edges:[]};if(!M)return out;
  for(const b of M.boards){if(!M.visibleBoard(b))continue;const pts=M.boardPolygon(b);
    for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];out.corners.push(p);out.mids.push([(p[0]+q[0])/2,(p[1]+q[1])/2]);out.edges.push([p,q]);}}
  return out;}
// KROK 8: přichytávání k dílům jiných drah (rohy a středy čel, boční hrany a čela) – stejně jako k deskám
function kbSideEdges(gm){const o=T.outline(gm),out=[];for(const side of [o.left,o.right])for(let i=0;i+1<side.length;i++)out.push([side[i],side[i+1]]);return out;}
function trackTargets(own){const out={corners:[],mids:[],edges:[]};if(!result)return out;
  for(const gm of result.pose.values()){if(own.has(gm.s.id)||segHidden(gm.s))continue;
    for(const e of segEnds(gm)){out.corners.push(e.a,e.b);out.mids.push(e.m);out.edges.push([e.a,e.b]);}
    {const f=gm.pf;if(f&&!f.joined){const n=[-Math.sin(f.out*Math.PI/180),Math.cos(f.out*Math.PI/180)],w=(f.width||gm.part.width)/2,a=[f.x+n[0]*w,f.y+n[1]*w],b=[f.x-n[0]*w,f.y-n[1]*w];out.corners.push(a,b);out.mids.push([f.x,f.y]);out.edges.push([a,b]);}}/* KROK 76: volný konec odbočky */
    out.edges.push(...kbSideEdges(gm));}
  return out;}
function mergeTargets(a,b){return {corners:[...a.corners,...b.corners],mids:[...a.mids,...b.mids],edges:[...a.edges,...b.edges]};}
function bestPoint(srcs,tgts,dx,dy,tol){let best=null;for(const a of srcs)for(const t of tgts){const d=Math.hypot(a[0]+dx-t[0],a[1]+dy-t[1]);if(d<tol&&(!best||d<best.d))best={d,dx:t[0]-a[0],dy:t[1]-a[1],at:t};}return best;}
function snapDelta(kb,dx,dy){
  const tol=12*svgK(),A=kb.anchors,B=kb.targets;
  if(document.getElementById('edgeSnap')?.checked!==false){
    // 1) roh → roh, 2) střed čela → roh / střed hrany desky
    let b=bestPoint(A.corners,B.corners,dx,dy,tol);if(b)return {...b,kind:'corner'};
    b=bestPoint(A.mids,[...B.corners,...B.mids],dx,dy,tol);if(b)return {...b,kind:'mid'};
    // 3) hrana → hrana: čelo dílu rovnoběžné s hranou desky
    let e=null;for(const [a1,a2] of A.edges){const ux=a2[0]-a1[0],uy=a2[1]-a1[1],ul=Math.hypot(ux,uy);if(!ul)continue;
      for(const [b1,b2] of B.edges){const vx=b2[0]-b1[0],vy=b2[1]-b1[1],vl=Math.hypot(vx,vy);if(!vl)continue;
        if(Math.abs(ux*vy-uy*vx)/(ul*vl)>Math.sin(1.5*Math.PI/180))continue;
        const mx=(a1[0]+a2[0])/2+dx,my=(a1[1]+a2[1])/2+dy,nx=-vy/vl,ny=vx/vl,dist=(mx-b1[0])*nx+(my-b1[1])*ny,t=((mx-b1[0])*vx+(my-b1[1])*vy)/(vl*vl);
        if(Math.abs(dist)<tol&&t>-0.05&&t<1.05&&(!e||Math.abs(dist)<e.d))e={d:Math.abs(dist),dx:-dist*nx,dy:-dist*ny,at:[mx-dist*nx,my-dist*ny]};}}
    if(e)return {d:e.d,dx:dx+e.dx,dy:dy+e.dy,at:e.at,kind:'edge'};}
  // 4) rastr hlavního programu (krok v cm)
  if(document.getElementById('gridSnap')?.checked){const st=(Number(document.getElementById('gridStep')?.value)||10)*10;const ox=kb.ox+dx,oy=kb.oy+dy;
    return {dx:Math.round(ox/st)*st-kb.ox,dy:Math.round(oy/st)*st-kb.oy,kind:'grid'};}
  return null;}
function showSnapMark(p){if(!snapMark){snapMark=el('g',{id:'kb-snap','pointer-events':'none'});svg.append(snapMark);}snapMark.replaceChildren();if(!p)return;
  const r=7*svgK();el('circle',{cx:p[0],cy:p[1],r,fill:'none',stroke:'#16a34a','stroke-width':2,'vector-effect':'non-scaling-stroke'},snapMark);
  el('circle',{cx:p[0],cy:p[1],r:r*0.35,fill:'#16a34a'},snapMark);}
function kbDragSeg(d,dx,dy){const root=d.root,M=MAIN();
  if(!d.kb){const g=groupOfSeg(root.id);d.kb={g};
    if(g){d.kb.roots=groupRoots(g).map(r=>({r,x:r.x,y:r.y}));d.kb.boards=(M?.boards||[]).filter(b=>b.groupId===g).map(b=>({b,x:b.x,y:b.y}));}
    else if(!d.alt&&(()=>{const own=stackIds(root.id),rs=[...own].map(segById).filter(x=>x&&x!==root&&!x.att&&!x.link);if(!rs.length)return false;
      /* KROK 94: sestava z více řetězů (spojené konce) – tažení kteréhokoli dílu posune celou sestavu; Alt+tažení = jen vlastní řetěz (dřívější chování) */
      d.kb={g:'sec',roots:[root,...rs].map(r=>({r,x:r.x,y:r.y})),boards:[]};return true;})()){}
    else{const own=stackIds(root.id);d.kb.anchors=sectionAnchors(root.id);
      // boční hrany vlastní sestavy: zarovnání vedle jiné dráhy
      for(const id of own){const gm=result?.pose.get(id);if(gm)d.kb.anchors.edges.push(...kbSideEdges(gm));}
      d.kb.targets=mergeTargets(boardTargets(),trackTargets(own));d.kb.ox=root.x;d.kb.oy=root.y;}}
  if(d.kb.g){for(const o of d.kb.roots){o.r.x=o.x+dx;o.r.y=o.y+dy;}
    if(d.kb.boards.length){for(const o of d.kb.boards){o.b.x=o.x+dx;o.b.y=o.y+dy;}cacheBoards();M.render();cacheBoards();}return;}
  const s=snapDelta(d.kb,dx,dy);root.x=d.orig.x+(s?s.dx:dx);root.y=d.orig.y+(s?s.dy:dy);showSnapMark(s&&s.kind!=='grid'?s.at:null);}
/* KROK 76: NAPOJENÍ SESTAVY NA ODBOČKU – odbočka se nespojuje (jen kontroluje), proto se sestava přesně umístí: volný konec sestavy
   do polohy, směru a výšky konce odbočky (posun + pootočení + výška celé sestavy). Funguje i když volný konec není na kořeni sestavy. */
function kbSnapToBranch(root,own,onlyF,tol,prefSeg){if(!result||root.att||root.link||root.ron||root.pLock)return false;
  const roots=[...own].map(segById).filter(x=>x&&!x.att);if(roots.length!==1)return false;
  let best=null;for(const f of (result.conn.freeF||[])){if(own.has(f.seg)||(onlyF&&f!==onlyF))continue;
    for(const fp of result.conn.free.filter(p=>own.has(p.seg))){if(fp.scale!==f.scale||!T.compatible(fp.lock,f.lock))continue;const d=Math.hypot(fp.x-f.x,fp.y-f.y);
      const da=Math.abs(T.norm(f.out-fp.out-180));if(tol!=null&&(d>tol||da>25))continue;/* KROK 78: Připojit k… – libovolný úhel i vzdálenost */
      const pr=prefSeg!=null&&fp.seg===prefSeg?0:1;if(!best||pr<best.pr||(pr===best.pr&&d<best.d))best={d,f,fp,da,pr};}}
  if(!best)return false;const {f,fp}=best,dh=T.norm(f.out+180-fp.out),c=Math.cos(dh*Math.PI/180),sn=Math.sin(dh*Math.PI/180);
  const rx=root.x-fp.x,ry=root.y-fp.y;root.x=f.x+rx*c-ry*sn;root.y=f.y+rx*sn+ry*c;root.h=T.norm((root.h||0)+dh);root.z=(root.z||0)+(f.z-fp.z);
  for(const id of own){const x=segById(id);if(x?.fromF&&id!==fp.seg)delete x.fromF;}const x=segById(fp.seg);if(x)x.fromF={seg:f.seg};
  refresh();toast(__kbLT("Sestava napojena na odbočku dílu #{0} (poloha, směr i výška; spojení na odbočce se jen kontroluje).",[f.seg]),false,4000);return true;}
// po puštění: volný konec blízko volného konce jiné dráhy se automaticky připojí
function kbDragEnd(d){showSnapMark(null);if(!d||d.kind!=='seg'||!d.moved||d.kb?.g||!result)return;
  const root=d.root;if(root.att||root.link||root.ron)return;const own=stackIds(root.id);
  const tol=Math.min(30,14*svgK());
  if(kbSnapToBranch(root,own,null,tol))return;/* KROK 76 */
  for(const fp of result.conn.free.filter(p=>own.has(p.seg))){
    for(const op of result.conn.free){if(own.has(op.seg)||Math.hypot(op.x-fp.x,op.y-fp.y)>tol)continue;
      if(fp.seg===root.id){const part=data.byCode.get(root.code),att=attachInfo(part,op);
        if(att&&att.my===fp.port){root.att=att;refresh();toast(__kbLT("Volný konec připojen k dílu #{0}.",[op.seg]),false,3000);return;}}
      const other=segById(op.seg);
      if(other&&!other.att&&!other.link&&!other.ron&&rootOf(other.id)===other){const att=attachInfo(data.byCode.get(other.code),fp);
        if(att&&att.my===op.port){other.att=att;refresh();toast(__kbLT("Díl #{0} připojen k volnému konci.",[other.id]),false,3000);return;}}
      toast(__kbL("Konce jsou u sebe, ale nelze je spojit automaticky (zámky nebo měřítko). Použijte „Připojit k…“."),true,5000);return;}}}

// ---------- měření Z: volná výška pod dráhou / nad deskou ----------
let kbZ=[];let zmG=null;
function trackSamples(id){const gm=result?.pose.get(id);if(!gm)return [];const n=Math.max(4,Math.ceil(gm.g.L/40)),out=[],L=gm.g.L;
  // nájezd je klín: spodní plocha je rovná (leží na desce), horní plocha stoupá
  const flat=gm.part.typ==='segment_naj'?Math.min(gm.zs,gm.ze)-gm.part.height:null;
  for(let i=0;i<=n;i++){const sAt=Math.min(L-0.5,Math.max(0.5,L*i/n)),p=gm.g.at(sAt),w=gm.toW(p.x,p.y),top=T.zAt(gm,sAt);out.push({x:w[0],y:w[1],top,bot:flat??top-gm.part.height,r:gm.part.width/2});}return out;}
function inPoly(x,y,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;}
function zItem(o){const M=MAIN();if(o.kind==='seg'){const s=segById(o.id),gm=result?.pose.get(o.id);return gm?{label:`#${o.id} ${gm.part.code}`,top:Math.max(gm.zs,gm.ze),samples:trackSamples(o.id)}:null;}
  const b=M?.boards.find(x=>x.id===o.id);return b?{label:M.boardName(b),top:(b.z||0)+(b.t||0),bot:b.z||0,poly:M.boardPolygon(b)}:null;}
function zMeasureText(){const A=zItem(kbZ[0]),B=zItem(kbZ[1]);if(!A||!B)return null;const lines=[];
  const topTxt=x=>{if(!x.samples)return __kbLT("horní plocha Z {0} cm",[cm(x.top)]);const a=cm(Math.min(...x.samples.map(s=>s.top))),b=cm(Math.max(...x.samples.map(s=>s.top)));return __kbLT("horní plocha Z {0} cm",[a===b?a:a+'–'+b]);};
  lines.push(`${A.label} · ${topTxt(A)}`,`${B.label} · ${topTxt(B)}`);
  let clr=null;
  if(A.samples&&B.samples){for(const a of A.samples)for(const b of B.samples){if(Math.hypot(a.x-b.x,a.y-b.y)>a.r+b.r)continue;const [u,l]=a.top>b.top?[a,b]:[b,a];const v=u.bot-l.top;if(clr==null||v<clr)clr=v;}}
  else{const t=A.samples?A:B,bd=A.samples?B:A;for(const a of t.samples){if(!inPoly(a.x,a.y,bd.poly))continue;const v=a.top>bd.top?a.bot-bd.top:bd.bot-a.top;if(clr==null||v<clr)clr=v;}}
  if(clr!=null&&Math.abs(clr)<0.5)clr=0;
  if(clr!=null)lines.push(clr===0?__kbL("Díly na sebe dosedají – volná výška 0,0 cm"):__kbLT("Volná výška (průjezd): {0} cm{1}",[cm(clr),clr<0?__kbL(" – díly se překrývají!"):'']));
  else{const ta=A.samples?Math.max(...A.samples.map(s=>s.top)):A.top,tb=B.samples?Math.max(...B.samples.map(s=>s.top)):B.top;lines.push(__kbLT("Bez půdorysného překrytí — rozdíl horních ploch {0} cm",[cm(Math.abs(ta-tb))]));}
  lines.push(__kbL("Další klepnutí zahájí nové měření."));return lines;}
function drawZMeasure(){const M=MAIN();const ov=document.getElementById('zMeasureOverlay');
  if(!zmG){zmG=el('g',{id:'kb-zm'});svg.append(zmG);}zmG.replaceChildren();
  if(!M?.zMeasureMode||!kbZ.length){kbZ=M?.zMeasureMode?kbZ:[];if(ov)ov.style.display='';return;}
  if(ov)ov.style.display='none';
  for(const o of kbZ){if(o.kind==='seg'){const gm=result?.pose.get(o.id);if(gm)el('polygon',{points:T.outline(gm).poly.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#0284c7','stroke-width':5,'stroke-dasharray':'8 5','vector-effect':'non-scaling-stroke'},zmG);}
    else{const b=M.boards.find(x=>x.id===o.id);if(b)el('polygon',{points:M.boardPolygon(b).map(p=>p.join(',')).join(' '),fill:'none',stroke:'#0284c7','stroke-width':5,'stroke-dasharray':'8 5','vector-effect':'non-scaling-stroke'},zmG);}}
  /* KROK 71: stejný vzhled jako dialog výběru plochy – nadpis „Měření Z“, šedé texty, tučný výsledek, × ukončí měření */
  const lines=kbZ.length<2?[__kbL("Klikněte na druhý díl (základní desku nebo dráhu)")]:zMeasureText()||[];
  const k=svgK(),font=13*k,pad=14*k,lh=19.5*k,headH=(window.kbFCardHead||24)*k;const card=el('g',{},zmG);
  const head=window.kbFCardTitle?kbFCardTitle(card,__kbL("Měření Z"),pad,k):null;
  const texts=lines.map((t,i)=>{const x=el('text',{x:pad,y:pad+headH+font+i*lh,'font-size':font,class:i===lines.length-2&&kbZ.length===2?'kb-fcard-b':'kb-fcard-t'},card);x.textContent=t;return x;});
  const w=Math.max(head?head.getBBox().width+(window.kbFCardX||34)*k:0,...texts.map(t=>t.getBBox().width))+2*pad,h=headH+lines.length*lh+2*pad;
  if(window.kbFCardFrame)kbFCardFrame(card,w,h,k,()=>document.getElementById('measureZBtn')?.click());
  card.setAttribute('transform',`translate(${view.x+view.w-w-12*k} ${view.y+12*k})`);}
document.addEventListener('pointerdown',e=>{const M=MAIN();if(!M?.zMeasureMode||e.button!==0||mode)return;const t=e.target.closest?.('[data-seg]');if(t&&!t.closest('#dr-layer,.kb-trk'))return;if(!t)return;
  e.preventDefault();e.stopPropagation();const id=+t.dataset.seg;
  if(!kbZ.length&&M.zMeasureIds.length===1)kbZ=[{kind:'board',id:M.zMeasureIds[0]}];
  if(kbZ.length>=2)kbZ=[];kbZ.push({kind:'seg',id});M.setZMeasureIds([]);drawZMeasure();},true);

// ---------- horní lišta: vrstva, Z (jen čtení) a barva pro díly drah ----------
let tbTrack=false;
function toolbarHook(){const M=MAIN();if(!M)return;const lay=document.getElementById('objectLayer'),z=document.getElementById('objectZ');if(!lay||!z)return;
  tbTrack=sel?.kind==='seg'&&!M.selectedCount&&!!result?.pose.get(sel.id);
  z.readOnly=false;z.classList.remove('kb-ro');
  tbBeds=(!M.selectedCount&&!selSegIds().length)?kbSelBeds():[];tbBed=tbBeds[0]||null;/* KROK 63: vrstva a výška pro jeden i více kusů podloží */
  if(tbBed){const L=(M.layersSorted?M.layersSorted():M.layers.slice().reverse()).filter(kbUsable);lay.replaceChildren(...L.map(l=>new Option(M.layerName(l),l.id)));lay.value=String(tbBed.layer??defaultTrackLayer());lay.disabled=false;
    z.disabled=false;z.value=String(Math.round(Math.min(...tbBeds.map(kbBedZ)))/10);if(!z.dataset.kbTitle)z.dataset.kbTitle=z.title;z.title=__kbL("Spodní plocha podloží Z [cm] – zadáním se výška pevně nastaví; „Položit na…“ položí podloží na vybraný objekt.");const c=document.getElementById('boardColor');if(c)c.disabled=true;return;}
  if(!tbTrack){if(z.dataset.kbTitle){z.title=z.dataset.kbTitle;delete z.dataset.kbTitle;}return;}
  const s=selSeg(),gm=result.pose.get(s.id);
  const L=(M.layersSorted?M.layersSorted():M.layers.slice().reverse()).filter(kbUsable);
  lay.replaceChildren(...L.map(l=>new Option(M.layerName(l),l.id)));lay.value=String(segLayerId(s));lay.disabled=false;
  const kbRoot=rootOf(s.id),kbFix=kbRoot&&kbRoot.id===s.id&&!kbRoot.att&&!kbRoot.link;z.readOnly=!kbFix;z.classList.toggle('kb-ro',!kbFix);
  z.disabled=false;z.value=String(Math.round(kbBottom(gm)*10)/100);if(!z.dataset.kbTitle)z.dataset.kbTitle=z.title;
  z.title=kbFix?__kbL("Spodní plocha dílu Z [cm] – pevný bod sestavy: změnou posunete celou sestavu nahoru nebo dolů."):__kbL("Spodní plocha dílu Z [cm] (u šikmého dílu nižší konec) – jen pro čtení. Výšku sestavy měníte u jejího pevného bodu.");
  const c=document.getElementById('boardColor');if(c)c.disabled=true;}
const kbBottom=gm=>Math.min(gm.zs,gm.ze)-gm.part.height;
/* KROK 63: Z a vrstva v horní liště – jen podloží (1 i více kusů): provede se zde; smíšený výběr (desky / díl dráhy + podloží): hlavní program změní své objekty a podloží se změní hned potom */
document.addEventListener('change',e=>{const id=e.target.id;if(id!=='objectZ'&&id!=='objectLayer')return;
  const v=id==='objectZ'?Number(String(e.target.value).replace(',','.')):+e.target.value;if(!Number.isFinite(v))return;
  const apply=()=>{for(const b of kbSelBeds()){if(id==='objectZ'){b.z=Math.round(v*100)/10;b.zFix=true;}else b.layer=v;}};
  const same=()=>kbSelBeds().every(b=>id==='objectZ'?(b.zFix&&Math.abs((b.z??0)-Math.round(v*100)/10)<0.05):(b.layer??defaultTrackLayer())===v);
  if(tbBeds.length){e.stopImmediatePropagation();if(!kbSelBeds().length||same())return;pushUndo();apply();refresh();return;}
  if(kbSelBedIds().length&&!same())setTimeout(()=>{apply();refresh();},0);},true);
document.addEventListener('change',e=>{if(e.target.id!=='objectZ'||!tbTrack)return;e.stopImmediatePropagation();const s=selSeg();if(!s)return;const r=rootOf(s.id);if(!r||r.id!==s.id||r.att||r.link)return;
  const v=Number(String(e.target.value).replace(',','.'));if(!Number.isFinite(v))return;const gm=result.pose.get(s.id),cur=kbBottom(gm);pushUndo();r.z=(r.z||0)+(v*10-cur);refresh();},true);
document.addEventListener('change',e=>{if(e.target.id!=='objectLayer'||!tbTrack)return;e.stopImmediatePropagation();
  const v=+e.target.value;pushUndo();for(const id of selSegIds()){const s=segById(id);if(s)s.layer=v;}refresh();},true);

// ---------- společný výkaz: řádky drah a sloupků do výkazu hlavního programu ----------
function billRowsMain(){if(!result||!scene.segs.length)return [];try{return T.bill(scene,data.parts,data.byCode,result,data.prices,'CZK').rows;}catch(e){return [];}}
function billNoteMain(){if(!result||!scene.segs.length)return '';const errs=result.columns.filter(c=>c.error).length;let sets=0;try{sets=T.bill(scene,data.parts,data.byCode,result,data.prices,'CZK').sets;}catch(e){}
  return [sets?__kbLT("Dráhy: použito {0}× sada sloupků S1–S12 (cenově výhodnější).",[sets]):'',errs?__kbLT("⚠ {0} sloupků drah nelze sestavit – ve výkazu chybí (viz Kontroly).",[errs]):'',scene.segs.some(x=>x.glued)?__kbL("Dráhy se slepenými spoji: po sestavení důkladně slepit."):''].filter(Boolean).join(' ');}

// ---------- přejmenování: „Rozdělit sestavu“ drah se neplete s „Rozdělit skupinu“ ----------
{const b=$('tbSplit');if(b){b.title=__kbLZ("Oddělit část sestavy za tímto dílem (vznikne nová sestava)");b.setAttribute('aria-label','Oddělit část sestavy');}}
// výkaz je jeden společný (tlačítko Výkaz dílů vlevo)
{const f=document.querySelector('#dr-panel>.dr-foot');if(f)f.hidden=true;}

// ---------- jazyk části Vyvýšené dráhy podle přepínače jazyka hlavního programu ----------
const KB_MANUAL_LANGS=['en','de','cs']; /* KROK 98/99: jazyky, ve kterých návod existuje (manual/<jazyk>/); ostatní → en */
function kbLangApply(){const l=MAIN()?.lang||'cs';__kbSetLang(l);__kbApplyStatic();for(const e of document.querySelectorAll('[data-kb-k]'))try{e.textContent=__kbLT(e.dataset.kbK,JSON.parse(e.dataset.kbA||'[]'));}catch(_){}if(window.kbZqLang)window.kbZqLang();if(window.kbAxLang)window.kbAxLang();if(window.kbSWLang){window.kbSWLang();kbSWRender(true);}/* KROK 54: až po přepnutí jazyka modulu */
  const t=document.getElementById('lbl3D');if(t)t.dataset.kb=__kbL(__kbL("Vyvýšené dráhy"));
  for(const e of document.querySelectorAll('.kb-ptitle'))e.textContent=__kbL(__kbL("Základní konstrukce"));
  /* KROK 98: nový návod manual/<jazyk>/…; jazyky, které návod má (jinak angličtina) */
  {const l=MAIN()?.lang||'cs',m=KB_MANUAL_LANGS.includes(l)?l:'en';for(const e of document.querySelectorAll('a[data-manual]'))e.href='manual/'+m+'/'+e.dataset.manual;}
  try{syncPanel();fillParts();}catch(e){}if(window.KB_themeSync)KB_themeSync();refresh();}
document.addEventListener('itrack-language',()=>queueMicrotask(kbLangApply));

// úvodní stav
syncBoxesFromMain();applyView();refresh();loadHosted();
// statické texty pro překlad (po vytvoření záhlaví panelů), pak jazyk hlavního programu
panelHeads();__kbCollect([$('panel'),document.querySelector('.kb-dstatus'),...document.querySelectorAll('dialog.dr-dlg'),...document.querySelectorAll('#dr-stage>.dr'),document.querySelector('.kb-scale'),document.getElementById('kbManual')]);kbLangApply();

// KROK 52: sekce Rondela (jen vkládá – patří k Základním deskám) a Kontroly (desky i dráhy, úplně na konci za Souhrnem) do levého panelu.
// Přesun až po sběru textů pro překlad – přesunuté uzly si překlad ponechají; tlačítka se hledají podle id, chování se nemění.
/* KROK 59: podloží na základních deskách – kusy z katalogu a kusy desky 60×40 (scene.beds) */
const KB_BED_CUTS=[['full',1,1],['h2l',1,1/2],['h2c',1/2,1],['t3l',1,1/3],['q4',1/2,1/2],['s6',1/3,1/2],['strip',1,null],['custom',0,0]];
let kbBedUI={code:null,cut:'full',L:30,W:20};
function kbBeds(){return scene.beds||(scene.beds=[]);}
function kbBedCutName(k,S){const f=v=>fmt(v/10,Math.abs(v/10-Math.round(v/10))<0.05?0:1);const [l,w]=kbBedCutSize(k,S);return ({full:__kbL("Celá deska"),h2l:__kbL("½ podélně"),h2c:__kbL("½ příčně"),t3l:__kbL("⅓ podélně"),q4:'¼',s6:'⅙',strip:__kbL("Pás 1-kolejný"),custom:__kbL("Vlastní rozměr…")})[k]+(k==='custom'?'':' – '+f(l)+' × '+f(w)+' cm');}
function kbBedCutSize(k,S){const L=S[0],W=S[1];if(k==='strip'){const w1=data.parts.filter(p=>p.typ==='bed_rov'&&p.shape==='rect'&&p.scale===scene.scale).map(p=>p.width).sort((a,b)=>a-b)[0]||70;return [L,w1];}
  if(k==='custom')return [Math.min(L,Math.max(10,kbBedUI.L*10)),Math.min(W,Math.max(10,kbBedUI.W*10))];const c=KB_BED_CUTS.find(x=>x[0]===k)||KB_BED_CUTS[0];return [L*c[1],W*c[2]];}
function kbSheetSize(p){return p&&p.length>0&&p.width>0?[Math.max(p.length,p.width),Math.min(p.length,p.width)]:[600,400];}
function kbBedGeom(b){const p=data.byCode.get(b.code);if(!p)return null;const fl=b.fl?-1:1,h=(b.h||0)*Math.PI/180,c=Math.cos(h),sn=Math.sin(h),toW=(lx,ly)=>[b.x+lx*c-ly*sn,b.y+lx*sn+ly*c];
  if(p.typ==='bed_deska'){const S=kbSheetSize(p),L=b.L||S[0],W=b.W||S[1];return {part:p,poly:[[0,-W/2],[L,-W/2],[L,W/2],[0,W/2]].map(q=>toW(q[0],q[1])),ports:[],sheet:true,L,W};}
  const g=T.localGeom(p,!!b.fl,null);let poly;
  if(p.shape==='dxf'){if(!p.dxf)return null;poly=p.dxf.poly.map(([x,y])=>toW(x,fl*y));}
  else{const n=p.shape==='arc'?Math.max(2,Math.ceil(p.angle/5)):1,W=p.width/2,Lf=[],Rt=[];for(let i=0;i<=n;i++){const q=g.at(g.L*i/n),[nx,ny]=T.leftNormal(q.h);Lf.push(toW(q.x+nx*W,q.y+ny*W));Rt.push(toW(q.x-nx*W,q.y-ny*W));}poly=[...Lf,...Rt.reverse()];}
  const [ex,ey]=toW(g.end.x,g.end.y);return {part:p,poly,ports:[{x:b.x,y:b.y,out:T.norm((b.h||0)+180)},{x:ex,y:ey,out:T.norm((b.h||0)+g.end.h)}]};}
function kbBedOnBoard(poly){const M=MAIN();if(!M||!M.boards?.length)return false;const inside=(q,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if((yi>q[1])!==(yj>q[1])&&q[0]<(xj-xi)*(q[1]-yi)/(yj-yi)+xi)c=!c;}return c;};
  for(const b of M.boards){const P=M.boardPolygon(b).map(q=>[q[0],q[1]]);if(poly.some(q=>inside(q,P))||P.some(q=>inside(q,poly)))return true;}return false;}
/* KROK 75: nový díl dráhy přebírá podloží od dílu, ke kterému je připojen (vypnuté podloží sestavy zůstane vypnuté i u nově přidaných dílů);
   volně položený díl: podloží vypnuté, pokud je vypnuté u všech ostatních dílů. Při načtení scény a Zpět se nic nemění. */
function kbNewSegBed(){if(kbSegHi<0||scene.nextId<kbSegHi){kbSegHi=scene.nextId;return;}const lo=kbSegHi;kbSegHi=scene.nextId;
  const fresh=scene.segs.filter(x=>x.id>=lo).sort((a,b)=>a.id-b.id);if(!fresh.length)return;const old=scene.segs.filter(x=>x.id<lo);
  for(const x of fresh){if(x.noBed)continue;let nb=x.att?scene.segs.find(q=>q.id===x.att.to):null;if(!nb)nb=old.find(q=>q.att?.to===x.id)||null;if(!nb&&x.link)nb=scene.segs.find(q=>q.id===x.link.src)||null;
    if(nb){if(nb.noBed)x.noBed=true;}else if(old.length&&old.every(q=>q.noBed))x.noBed=true;}}
function kbBedPostHits(){/* KROK 75: sloupek nebo patka dráhy × kus podloží na desce (jen při překrytí výšek) */
  const out=[];if(!result?.columns||!kbBeds().length)return out;const ph=result.P?.patka_vyska||0,ov=(a,c)=>a[0]<c[1]-0.3&&c[0]<a[1]-0.3;
  const beds=kbBeds().filter(b=>!b.noColl)/* KROK 80: „Bez kolize“ nekoliduje s ničím */.map(b=>{const gm=kbBedGeom(b);if(!gm)return null;const z=kbBedZ(b);return {b,polys:kbBedShapes(b,gm),z:[z,z+(gm.part.height||5)]};}).filter(Boolean);
  for(const c of result.columns){if(!c.post)continue;const lo=c.shortened?c.low:(c.box?c.box.top:0),hi=c.top??Math.max(...c.items.map(q=>q.zTop||0));
    for(const B of beds){const postHit=ov([lo,hi],B.z)&&B.polys.some(P=>T.overlap2D(c.post,P,0.5));const footHit=!postHit&&!c.shortened&&c.box&&c.foot&&ov([c.box.top,c.box.top+Math.max(ph,0.5)],B.z)&&B.polys.some(P=>T.overlap2D(c.foot,P,0.5));
      if(postHit||footHit){const segs=[...new Set(c.items.map(q=>q.seg).filter(v=>v!=null))];out.push({ids:[B.b.id],col:c,seg:segs[0],foot:!postHit});}}}
  return out;}
function kbBedColls(){if(!kbBeds().length)return [];const out=[],G=new Map(),Z=new Map();/* KROK 62: kolize jen ve stejné výšce */
  const S=new Map();for(const b of kbBeds()){const gm=kbBedGeom(b);if(!gm)continue;G.set(b.id,gm);S.set(b.id,kbBedShapes(b,gm));const z=kbBedZ(b);Z.set(b.id,[z,z+(gm.part.height||5)]);}
  const ov=(a,c)=>a[0]<c[1]-0.5&&c[0]<a[1]-0.5;const segs=[];if(result)for(const gm of result.pose.values()){let o;try{o=T.outline(gm);}catch(e){continue;}segs.push({id:gm.s.id,poly:o.poly,z:[Math.min(gm.zs,gm.ze)-(gm.part.height||0),Math.max(gm.zs,gm.ze)]});}
  const list=kbBeds().filter(b=>G.has(b.id));
  for(let i=0;i<list.length;i++){const a=list[i],Pa=G.get(a.id).poly,Sa=S.get(a.id),Za=Z.get(a.id);
    if(!a.noColl&&!kbBedOnBoardAt(Pa,Za[0]))out.push({ids:[a.id],board:true});
    for(let j=i+1;j<list.length;j++){const b=list[j];if(a.noColl||b.noColl)continue;if(!ov(Za,Z.get(b.id)))continue;if(Sa.some(A=>kbOvA(S.get(b.id),A,1)))out.push({ids:[a.id,b.id]});}
    if(!a.noColl)for(const sg of segs){if(!ov(Za,sg.z))continue;if(kbOvA(Sa,sg.poly,1))out.push({ids:[a.id],seg:sg.id});}
    if(!a.noColl&&MAIN()?.hiddenStation)for(const bb of MAIN().boards){const hs=MAIN().hiddenStation(bb);if(!hs||!ov(Za,[hs.lower,hs.ceil]))continue;for(const sp of hs.supports)if(kbOvA(Sa,sp,0.5)){out.push({ids:[a.id],post:MAIN().boardName?MAIN().boardName(bb):String(bb.id)});break;}}}
  for(const h of kbBedPostHits())out.push(h);
  return out;}
function kbBedOnBoardAt(poly,z){const M=MAIN();if(!M?.boards?.length)return false;const inside=(q,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if((yi>q[1])!==(yj>q[1])&&q[0]<(xj-xi)*(q[1]-yi)/(yj-yi)+xi)c=!c;}return c;};
  for(const b of M.boards){const top=(b.z??0)+(b.t||0),hs=M.hiddenStation?.(b);if(Math.abs(top-z)>3&&!(hs&&Math.abs(hs.lower-z)<=3))continue;let P;try{P=M.boardPolygon(b).map(q=>[q[0],q[1]]);}catch(e){continue;}if(poly.some(q=>inside(q,P))||P.some(q=>inside(q,poly))||T.overlap2D(poly,P,1))return true;}return false;}
function kbBedOnTop(b,P,cx,cy){const o=b.on,M=MAIN();if(!o||!M?.boards)return null;const bb=M.boards.find(x=>x.id===o.bid);if(!bb)return null;let Q;try{Q=M.boardPolygon(bb).map(q=>[+q[0],+q[1]]);}catch(e){return null;}
  if(!(kbOLInside([cx,cy],Q)||P.some(q=>kbOLInside(q,Q))||Q.some(q=>kbOLInside(q,P))))return null;const top=(bb.z??0)+(bb.t||0),hs=M.hiddenStation?.(bb);
  if(hs&&Number.isFinite(o.dz)&&Math.abs(top+o.dz-hs.lower)<=3)return hs.lower;return top;}
/* KROK 61: vrstva a výška podloží – vrstva jako u dílů dráhy (viditelnost, zámek, průhlednost), Z = spodní plocha (automaticky horní plocha desky pod kusem, po ručním zadání / Položit na pevná) */
function kbBedLayer(b){return segLayer({layer:b.layer??defaultTrackLayer()});}
function kbBedZ(b){if(b.zFix&&Number.isFinite(b.z))return b.z;const gm=kbBedGeom(b);if(!gm)return b.z??0;const P=gm.poly,cx=P.reduce((s,q)=>s+q[0],0)/P.length,cy=P.reduce((s,q)=>s+q[1],0)/P.length;
  /* KROK 100: kus leží na desce, ke které je připojený (b.on.bid), dokud ji překrývá – deska postavená později nad ním (skrytá stanice, deska na SA) ho nezvedne */
  {const zo=kbBedOnTop(b,P,cx,cy);if(zo!=null)return zo;}
  let t=kbBoardTopAt(cx,cy);if(t==null)for(const q of P){const v=kbBoardTopAt(q[0],q[1]);if(v!=null&&(t==null||v>t))t=v;}/* KROK 89: přesahující kus leží na desce, i když má těžiště mimo ni */return t??(b.z??0);}
/* KROK 89: podloží na deskách se ořízne na vnějším obrysu všech desek (mezi sousedními deskami se neřeže). Obrys se počítá jen při změně desek (cache),
   ořez kusu jen při změně jeho polohy (cache). Při přesunu se ukáže celý kus (přesah poloprůhledně) + zelená čára řezu. Výkaz počítá celé kusy. */
const kbOL={sig:null,bp:[],by:new Map(),clip:new Map()};
function kbOLPolys(){const M=MAIN(),out=[];if(!M?.boards)return out;for(const b of M.boards){let P;try{P=M.boardPolygon(b);}catch(e){continue;}if(!P||P.length<3)continue;out.push({P:P.map(q=>[+q[0],+q[1]]),top:(b.z??0)+(b.t||0)});}return out;}
function kbOLInside(q,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const xi=P[i][0],yi=P[i][1],xj=P[j][0],yj=P[j][1];if((yi>q[1])!==(yj>q[1])&&q[0]<(xj-xi)*(q[1]-yi)/(yj-yi)+xi)c=!c;}return c;}
function kbOLOnEdge(q,P,tol){for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[j],b=P[i],dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy;let t=L2?((q[0]-a[0])*dx+(q[1]-a[1])*dy)/L2:0;t=Math.max(0,Math.min(1,t));const ex=a[0]+t*dx-q[0],ey=a[1]+t*dy-q[1];if(ex*ex+ey*ey<=tol*tol)return true;}return false;}
function kbOLBB(P){let a=1e18,b=1e18,c=-1e18,d=-1e18;for(const q of P){if(q[0]<a)a=q[0];if(q[1]<b)b=q[1];if(q[0]>c)c=q[0];if(q[1]>d)d=q[1];}return [a,b,c,d];}
/* parametry t na úsečce a→b, kde ji protínají úsečky z listu (včetně překryvu na společné přímce) */
function kbOLSplit(a,b,list){const ts=[],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<1e-9)return ts;
  for(const s of list){const c=s[0],d=s[1],ex=d[0]-c[0],ey=d[1]-c[1],den=dx*ey-dy*ex,fx=c[0]-a[0],fy=c[1]-a[1];
    if(Math.abs(den)>1e-9*L*Math.hypot(ex,ey)){const t=(fx*ey-fy*ex)/den,u=(fx*dy-fy*dx)/den;if(t>-1e-9&&t<1+1e-9&&u>-1e-9&&u<1+1e-9)ts.push(t);}
    else if(Math.abs(fx*dy-fy*dx)/L<0.01){for(const q of [c,d]){const t=((q[0]-a[0])*dx+(q[1]-a[1])*dy)/(L*L);if(t>0&&t<1)ts.push(t);}}}
  return ts;}
function kbOLPieces(a,b,ts){const all=[0,1,...ts.filter(t=>t>1e-6&&t<1-1e-6)].sort((x,y)=>x-y),out=[];
  for(let i=0;i<all.length-1;i++){if(all[i+1]-all[i]<1e-6)continue;const p=[a[0]+(b[0]-a[0])*all[i],a[1]+(b[1]-a[1])*all[i]],q=[a[0]+(b[0]-a[0])*all[i+1],a[1]+(b[1]-a[1])*all[i+1]];out.push([p,q]);}return out;}
/* vnější obrys desek v dané výšce horní plochy: úseky hran, které nesousedí s jinou deskou */
function kbOutline(top){const bp=kbOLPolys(),sig=JSON.stringify(bp);if(sig!==kbOL.sig){kbOL.sig=sig;kbOL.bp=bp;kbOL.by.clear();kbOL.clip.clear();}
  const k=Math.round(top);let o=kbOL.by.get(k);if(o)return o;
  const polys=kbOL.bp.filter(q=>Math.abs(q.top-top)<=1).map(q=>q.P),bbs=polys.map(kbOLBB),segs=[];
  polys.forEach((P,i)=>{let ar=0;for(let a=0,b=P.length-1;a<P.length;b=a++)ar+=(P[b][0]-P[a][0])*(P[b][1]+P[a][1]);const sg=ar>0?1:-1;
    const others=polys.map((Q,j)=>j).filter(j=>j!==i&&bbs[j][0]<=bbs[i][2]+1&&bbs[i][0]<=bbs[j][2]+1&&bbs[j][1]<=bbs[i][3]+1&&bbs[i][1]<=bbs[j][3]+1);
    const oe=[];for(const j of others){const Q=polys[j];for(let a=0;a<Q.length;a++)oe.push([Q[a],Q[(a+1)%Q.length]]);}
    for(let e=0;e<P.length;e++){const a=P[e],b=P[(e+1)%P.length],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<1e-6)continue;const nx=sg*dy/L,ny=-sg*dx/L;
      for(const [p,q] of kbOLPieces(a,b,kbOLSplit(a,b,oe))){const m=[(p[0]+q[0])/2,(p[1]+q[1])/2],out=[m[0]+nx*0.5,m[1]+ny*0.5];
        if(others.some(j=>kbOLInside(out,polys[j])||kbOLOnEdge(out,polys[j],0.01)))continue;if(others.some(j=>kbOLInside(m,polys[j])&&!kbOLOnEdge(m,polys[j],0.01)))continue;segs.push([p,q]);}}});
  o={polys,segs,bbs:segs.map(s=>kbOLBB(s))};kbOL.by.set(k,o);return o;}
/* ořez kusu podloží: {loops,cuts} nebo null (celý uvnitř, celý mimo desky, bez desek) */
function kbBedClip(b,gm){gm=gm||kbBedGeom(b);if(!gm)return null;let z=kbBedZ(b);kbOutline(z);/* výška podle desek, na kterých kus leží (těžiště může být mimo desky) */
  const tops=kbOL.bp.filter(q=>gm.poly.some(v=>kbOLInside(v,q.P))).map(q=>q.top);if(tops.length&&!tops.some(t=>Math.abs(t-z)<=1)){const lo=tops.filter(t=>t<=z+1);/* KROK 100: jen desky pod kusem, ne nad ním */if(lo.length)z=Math.max(...lo);}const o=kbOutline(z);if(!o.segs.length)return null;
  const key=[b.code,b.x,b.y,b.h||0,b.fl?1:0,Math.round(z)].join(',');if(kbOL.clip.has(key))return kbOL.clip.get(key);
  const res=kbBedClipCalc(gm.poly,o);if(kbOL.clip.size>3000)kbOL.clip.clear();kbOL.clip.set(key,res);return res;}
function kbBedClipCalc(P,o){const bb=kbOLBB(P),near=o.segs.filter((s,i)=>{const q=o.bbs[i];return q[0]<=bb[2]&&bb[0]<=q[2]&&q[1]<=bb[3]&&bb[1]<=q[3];});if(!near.length)return null;
  const inU=q=>o.polys.some(Q=>kbOLInside(q,Q)||kbOLOnEdge(q,Q,0.05)),pe=[];for(let i=0;i<P.length;i++)pe.push([P[i],P[(i+1)%P.length]]);
  const edges=[];let lost=false;for(const [a,b] of pe)for(const [p,q] of kbOLPieces(a,b,kbOLSplit(a,b,near))){if(inU([(p[0]+q[0])/2,(p[1]+q[1])/2]))edges.push([p,q]);else lost=true;}
  if(!lost||!edges.length)return null;
  const cuts=[],seen=new Set(),R=v=>Math.round(v*100);for(const [a,b] of near)for(const [p,q] of kbOLPieces(a,b,kbOLSplit(a,b,pe))){const m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(!kbOLInside(m,P)||kbOLOnEdge(m,P,0.05))continue;const k1=R(p[0])+','+R(p[1])+';'+R(q[0])+','+R(q[1]),k2=R(q[0])+','+R(q[1])+';'+R(p[0])+','+R(p[1]);if(seen.has(k1)||seen.has(k2))continue;seen.add(k1);cuts.push([p,q]);}
  if(!cuts.length)return null;
  /* řetězení úseků do uzavřených smyček (konce shodné na 0,05 mm) */
  const all=edges.concat(cuts).filter(s=>Math.hypot(s[1][0]-s[0][0],s[1][1]-s[0][1])>1e-4),K=q=>Math.round(q[0]*20)+','+Math.round(q[1]*20),at=new Map();
  all.forEach((s,i)=>{for(const e of [0,1]){const k=K(s[e]);if(!at.has(k))at.set(k,[]);at.get(k).push([i,e]);}});
  const used=new Array(all.length).fill(false),loops=[];
  for(let s0=0;s0<all.length;s0++){if(used[s0])continue;used[s0]=true;const loop=[all[s0][0]];let cur=all[s0][1];const start=K(all[s0][0]);let guard=0;
    while(K(cur)!==start){if(++guard>all.length+2)return null;loop.push(cur);const c=(at.get(K(cur))||[]).find(([i])=>!used[i]);if(!c)return null;used[c[0]]=true;cur=all[c[0]][1-c[1]];}
    if(loop.length>=3)loops.push(loop);}
  const area=L=>{let a=0;for(let i=0,j=L.length-1;i<L.length;j=i++)a+=(L[j][0]+L[i][0])*(L[j][1]-L[i][1]);return Math.abs(a)/2;},A=area(P),Al=loops.reduce((s,L)=>s+area(L),0);
  if(!loops.length||Al<=0.01||Al>A*1.001+1)return null;
  return {loops,cuts};}
function kbBedShapes(b,gm){const cl=kbBedClip(b,gm);return cl?cl.loops:[gm.poly];}/* KROK 90: kolize jen viditelné (neoříznuté) části */
const kbOvA=(A,Q,t)=>A.some(P=>T.overlap2D(P,Q,t));
function kbBedMoving(b){return !!(drag&&drag.moved!==false&&(drag.b===b||(drag.beds||[]).some(q=>q.b===b)));}
/* trojúhelníky pro 3D (ořezaný kus nemusí být konvexní) – ořezávání uší */
function kbEar(P){const n=P.length,idx=[...Array(n).keys()],out=[];let ar=0;for(let i=0,j=n-1;i<n;j=i++)ar+=(P[j][0]-P[i][0])*(P[j][1]+P[i][1]);const s=ar>0?1:-1;
  const cr=(a,b,c)=>((P[b][0]-P[a][0])*(P[c][1]-P[a][1])-(P[b][1]-P[a][1])*(P[c][0]-P[a][0]))*s;
  const inT=(p,a,b,c)=>{const d1=(P[b][0]-P[a][0])*(P[p][1]-P[a][1])-(P[b][1]-P[a][1])*(P[p][0]-P[a][0]),d2=(P[c][0]-P[b][0])*(P[p][1]-P[b][1])-(P[c][1]-P[b][1])*(P[p][0]-P[b][0]),d3=(P[a][0]-P[c][0])*(P[p][1]-P[c][1])-(P[a][1]-P[c][1])*(P[p][0]-P[c][0]);return !((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0));};
  let g=0;while(idx.length>3&&g++<n*n){let cut=false;for(let i=0;i<idx.length;i++){const a=idx[(i+idx.length-1)%idx.length],b=idx[i],c=idx[(i+1)%idx.length];if(cr(a,b,c)<=1e-9)continue;if(idx.some(p=>p!==a&&p!==b&&p!==c&&inT(p,a,b,c)))continue;out.push([a,b,c]);idx.splice(i,1);cut=true;break;}if(!cut)break;}
  if(idx.length===3)out.push([idx[0],idx[1],idx[2]]);else for(let i=1;i<idx.length-1;i++)out.push([idx[0],idx[i],idx[i+1]]);return out;}
/* KROK 93: ikony sady B1 – Osy konců / Spojit volné konce / značka Bez kolize */
const KB_AR_L='M0 9h5.5V6l5 6-5 6v-3H0z',KB_AR_R='M24 9h-5.5V6l-5 6 5 6v-3H24z';
const KB_IC_SVG=b=>'<svg class="kb-ic" viewBox="0 0 24 24" aria-hidden="true" style="width:1.25em;height:1.25em;vertical-align:-.28em;fill:currentColor;stroke:currentColor">'+b+'</svg>';
const KB_IC_AX=KB_IC_SVG('<path d="'+KB_AR_L+'" stroke="none"/><path d="'+KB_AR_R+'" stroke="none"/><rect x="11.2" y="3" width="1.6" height="18" rx=".8" stroke="none"/>');
const KB_IC_JOIN=KB_IC_SVG('<path d="'+KB_AR_L+'" stroke="none"/><path d="'+KB_AR_R+'" stroke="none"/><path d="M12 2v3M12 19v3M8.5 3.5l1.2 2M15.5 3.5l-1.2 2M8.5 20.5l1.2-2M15.5 20.5l-1.2-2" fill="none" stroke-width="1.6" stroke-linecap="round"/>');
const KB_NC_BODY='<path d="M4 9h6V6l5 6-5 6v-3H4z"/><path d="M20 9h-6V6l-5 6 5 6v-3h6z" opacity=".5"/>';
const KB_IC_NC=KB_IC_SVG(KB_NC_BODY);
function kbDrawBeds(g0){kbBedReattach();/* KROK 62 */let gh=null;const cs=kbBedColls(),bad=new Set(cs.flatMap(c=>c.ids));
  for(const b of kbBeds()){const gm=kbBedGeom(b);if(!gm)continue;const on=bedSel.has(b.id);const l=kbBedLayer(b);if(l.visible===false)continue;const cz=kbBedCovered(b);const g=kbTrkG(g0,cz!=null?Math.min(kbBedZ(b)+(gm.part.height||5),cz-1):kbBedZ(b)+(gm.part.height||5),'kb-lyr'+(l.hideLabels?' kb-nolbl':'')+(l.locked?' kb-locked':''));if(cz!=null)g.dataset.under=String(cz);if(l.transparency)g.style.opacity=String(1-l.transparency/100);
    const cls='bedp'+(gm.sheet?' sheet':'')+(on?' sel':'')+(bad.has(b.id)?' coll':'')+(b.noColl?' nocoll':''),cl=kbBedClip(b,gm),mv=cl&&kbBedMoving(b);/* KROK 89 */
    if(mv){const fo=el('polygon',{points:gm.poly.map(p=>p.join(',')).join(' '),class:cls+' kb-ovh'},g);fo.dataset.bed=b.id;}
    const pg=cl?el('path',{d:cl.loops.map(L=>'M'+L.map(p=>p[0]+','+p[1]).join('L')+'Z').join(''),class:cls},g):el('polygon',{points:gm.poly.map(p=>p.join(',')).join(' '),class:cls},g);pg.dataset.bed=b.id;
    if(cl)el('path',{d:cl.cuts.map(([p,q])=>'M'+p[0]+','+p[1]+'L'+q[0]+','+q[1]).join(''),class:'bedp-cut'},g);
    let cx=gm.poly.reduce((a,q)=>a+q[0],0)/gm.poly.length,cy=gm.poly.reduce((a,q)=>a+q[1],0)/gm.poly.length;if(cl&&!mv&&!cl.loops.some(L=>kbOLInside([cx,cy],L))){const L=cl.loops.reduce((m,x)=>x.length>m.length?x:m);cx=L.reduce((a,q)=>a+q[0],0)/L.length;cy=L.reduce((a,q)=>a+q[1],0)/L.length;}
    const cov=cz!=null;if(cov){if(!gh)gh=kbTrkG(g0,1e7,'kb-lyr');const hc='bedp-hid'+(on?' sel':'')+(bad.has(b.id)?' coll':''),ph=cl&&!mv?el('path',{d:cl.loops.map(L=>'M'+L.map(p=>p[0]+','+p[1]).join('L')+'Z').join(''),class:hc},gh):el('polygon',{points:gm.poly.map(p=>p.join(',')).join(' '),class:hc},gh);ph.dataset.bed=b.id;}/* KROK 64: kus pod deskou (uvnitř skrytého nádraží) – čárkovaný obrys nad deskou, lze ho vybrat */
    const t=el('text',{x:cx,y:cy,class:'bedp-lbl'+(cov?' hid':'')},cov?gh:g);t.textContent='P'+b.id;if(b.noColl){/* KROK 93: značka Bez kolize jako ikona vlevo od popisku */const S=32,gap=2;let w=0;try{w=t.getComputedTextLength();}catch(e){}if(!w)w=String(t.textContent).length*13;const x0=cx-(S+gap+w)/2;t.setAttribute('x',x0+S+gap+w/2);const ic=el('svg',{x:x0,y:cy-S/2,width:S,height:S,viewBox:'0 0 24 24',class:'bedp-nc'+(cov?' hid':'')},cov?gh:g);ic.innerHTML=KB_NC_BODY;}/* KROK 91: ✂ zůstává pro zkrácené díly dráhy */}}
/* KROK 60: přichytávání podloží – jen se zapnutým přichytáváním (horní lišta), malá vzdálenost (10 px na obrazovce, nejvýše 15 mm);
   cíle: konce jiného podloží na deskách i konce dílů dráhy s podložím ležících na desce; kus desky: roh k vrcholu nebo hrana k hraně */
function kbBedSnapR(){const r=$('plan2d')?.getBoundingClientRect?.()||document.querySelector('svg')?.getBoundingClientRect();const k=r&&r.width?view.w/r.width:1;return Math.min(15,10*k);}
function kbBoardTopAt(x,y){const M=MAIN();if(!M?.boards)return null;let best=null;const inside=(q,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if((yi>q[1])!==(yj>q[1])&&q[0]<(xj-xi)*(q[1]-yi)/(yj-yi)+xi)c=!c;}return c;};
  for(const b of M.boards){let P;try{P=M.boardPolygon(b);}catch(e){continue;}if(!inside([x,y],P))continue;const t=(b.z??0)+(b.t||0);if(best==null||t>best)best=t;}return best;}
function kbTrackBedPorts(){const out=[];if(!result)return out;for(const gm of result.pose.values()){if(gm.s.noBed)continue;for(const p of [gm.ps,gm.pe,gm.pf].filter(Boolean)){const top=kbBoardTopAt(p.x,p.y);if(top!=null&&Math.abs((p.z??0)-top)<=20)out.push({x:p.x,y:p.y,out:p.out});}}return out;}
/* KROK 63: cíle přichytávání podloží – konce a obrysy ostatních kusů podloží, konce dílů dráhy s podložím, rohy a hrany základních desek */
function kbBedSnapTargets(exB,exBoards,pts,R,noTrack,zs){const t={ports:[],verts:[],edges:[]};if(!pts.length)return t;
  const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),bb={x0:Math.min(...xs)-R,x1:Math.max(...xs)+R,y0:Math.min(...ys)-R,y1:Math.max(...ys)+R};
  const near=P=>{let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity;for(const q of P){if(q[0]<a)a=q[0];if(q[0]>b)b=q[0];if(q[1]<c)c=q[1];if(q[1]>d)d=q[1];}return !(b<bb.x0||a>bb.x1||d<bb.y0||c>bb.y1);};
  const addP=P=>{t.verts.push(...P);for(let i=0;i<P.length;i++)t.edges.push([P[i],P[(i+1)%P.length]]);};
  for(const o of kbBeds()){if(exB.has(o.id)||!kbBedPickable(o))continue;const g=kbBedGeom(o);if(!g||!near(g.poly))continue;t.ports.push(...g.ports);addP(g.poly);}
  if(!noTrack)t.ports.push(...kbTrackBedPorts());
  const M=MAIN();for(const b of M?.boards||[]){if(exBoards.has(b.id))continue;if(M.visibleBoard&&!M.visibleBoard(b))continue;let P;try{P=M.boardPolygon(b);}catch(e){continue;}if(!P?.length)continue;P=P.map(q=>[q[0],q[1]]);if(near(P))addP(P);const hs=M.hiddenStation?.(b);if(hs&&(zs||[]).some(z=>Math.abs(z-hs.lower)<=3))for(const sp of hs.supports)if(near(sp))addP(sp);}/* sloupky nádraží jen pro kusy na jeho dně */
  return t;}
function kbSnapDelta(mine,t,R){let best=null;const take=(d,dx,dy,pr)=>{if(d<R&&(!best||pr<best.pr||(pr===best.pr&&d<best.d)))best={d,dx,dy,pr};};
  const prj=(q,a,c)=>{const vx=c[0]-a[0],vy=c[1]-a[1],L2=vx*vx+vy*vy;if(!L2)return null;const u=Math.max(0,Math.min(1,((q[0]-a[0])*vx+(q[1]-a[1])*vy)/L2));return [a[0]+vx*u,a[1]+vy*u];};
  for(const mp of mine.ports)for(const op of t.ports){if(Math.abs(T.norm(op.out+180-mp.out))>2)continue;take(Math.hypot(op.x-mp.x,op.y-mp.y),op.x-mp.x,op.y-mp.y,0);}
  for(const P of mine.polys)for(const q of P)for(const v of t.verts)take(Math.hypot(v[0]-q[0],v[1]-q[1]),v[0]-q[0],v[1]-q[1],1);
  if(!best){for(const P of mine.polys){for(const q of P)for(const [a,c] of t.edges){const p=prj(q,a,c);if(p)take(Math.hypot(p[0]-q[0],p[1]-q[1]),p[0]-q[0],p[1]-q[1],2);}
    for(const v of t.verts)for(let i=0;i<P.length;i++){const p=prj(v,P[i],P[(i+1)%P.length]);if(p)take(Math.hypot(v[0]-p[0],v[1]-p[1]),v[0]-p[0],v[1]-p[1],2);}}}
  return best;}
function kbBedSnap(b,R){const me=kbBedGeom(b);if(!me)return false;R=R??kbBedSnapR();const t=kbBedSnapTargets(new Set([b.id]),new Set(),me.poly,R,false,[kbBedZ(b)]);
  if(!me.sheet){let best=null;for(let i=0;i<me.ports.length;i++)for(const op of t.ports){const d=Math.hypot(op.x-me.ports[i].x,op.y-me.ports[i].y);if(d<R&&(!best||d<best.d))best={d,i,op};}
    if(best){b.h=T.norm((b.h||0)+T.norm(best.op.out+180-me.ports[best.i].out));const g0=kbBedGeom({...b,x:0,y:0}),m=g0.ports[best.i];b.x=best.op.x-m.x;b.y=best.op.y-m.y;return true;}}
  const d=kbSnapDelta({polys:[me.poly],ports:[]},t,R);if(d){b.x+=d.dx;b.y+=d.dy;return true;}return false;}
// tažení více objektů najednou: vybrané kusy podloží se přichytí rohem / koncem / hranou k ostatnímu podloží a k deskám (posun celého výběru)
function kbMselBedSnap(drag,dx,dy){if(!(drag.beds||[]).length||document.getElementById('edgeSnap')?.checked===false)return [0,0];const R=kbBedSnapR();
  const exB=new Set(drag.beds.map(o=>o.b.id)),exBo=new Set((drag.boards||[]).map(o=>o.b.id)),mine={polys:[],ports:[]};
  for(const o of drag.beds){const g=kbBedGeom({...o.b,x:o.x+dx,y:o.y+dy});if(g){mine.polys.push(g.poly);mine.ports.push(...g.ports);}}
  const t=kbBedSnapTargets(exB,exBo,mine.polys.flat(),R,(drag.roots||[]).length>0,drag.beds.map(o=>kbBedZ(o.b)));const d=kbSnapDelta(mine,t,R);return d?[d.dx,d.dy]:[0,0];}
function kbGridQ(v){const on=document.getElementById('gridSnap')?.checked;if(!on)return v;const st=Math.max(.1,Number(document.getElementById('gridStep')?.value)||5)*10;return Math.round(v/st)*st;}
function kbBedAdd(){const p=data.byCode.get(kbBedUI.code);if(!p){toast(__kbL("Vyberte díl podloží."),true);return;}const M=MAIN();
  /* KROK 68: kus se vkládá klepnutím do výkresu; víc ploch v místě → volba plochy (horní plocha, dno skrytého nádraží…) */
  if(M?.clickMode&&!M.main3D){M.clickMode({hint:__kbL("Klepněte do výkresu, kam položit podloží (Esc = zrušit)."),onMove(layer,q,k){const L=M.surfacesAt(q.x,q.y,{});M.cursorLabel(layer,q.x,q.y,L.length?L.map(s=>s.label+' '+(Math.round(s.top)/10).toLocaleString()+' cm').slice(0,3).join(' / '):__kbL("mimo základní desku"),k,L.length?null:'#b42318');},onClick(q){const L=M.surfacesAt(q.x,q.y,{});M.pickSurfaceAt(q.x,q.y,{},s=>kbBedPlace(p,q,s,L));}});return;}
  kbBedPlace(p,{x:view.x+view.w/2,y:view.y+view.h/2},null,[]);}
function kbBedPlace(p,q,s,L){pushUndo();
  const b={id:scene.nextId++,code:p.code,x:0,y:0,h:0,layer:defaultTrackLayer()};
  if(p.typ==='bed_deska'){const [Lc,W]=kbBedCutSize(kbBedUI.cut,kbSheetSize(p));b.L=Math.round(Lc*10)/10;b.W=Math.round(W*10)/10;}
  {const c=kbBedPolyC(b);if(c){b.x=Math.round(q.x-c.cx);b.y=Math.round(q.y-c.cy);}else{b.x=Math.round(q.x);b.y=Math.round(q.y);}}
  if(s&&L&&L.length&&Math.abs(s.top-L[0].top)>0.5){b.z=s.top;b.zFix=true;}/* jiná než nejvyšší plocha → pevná výška */
  kbBeds().push(b);sel={kind:'bed',id:b.id};multi.clear();refresh();}
function kbBedSel(){const ids=kbSelBedIds();if(ids.length!==1||selSegIds().length)return null;return kbBedById(ids[0]);}/* KROK 62 */
/* KROK 72: vložení podloží malým tlačítkem ＋ u výběru dílu (u desky 60 × 40 u výběru „Část desky“) */
function kbBedBoardsHtml(){const bp=data.parts.filter(p=>p.scale===scene.scale&&/^bed_/.test(p.typ));if(!bp.length)return '';
  const grp=[[__kbL("Rovné podloží"),p=>p.typ==='bed_rov'&&p.shape!=='dxf'],[__kbL("Obloukové podloží"),p=>p.typ==='bed_obl'&&p.shape!=='dxf'],[__kbL("Odbočky"),p=>p.shape==='dxf'],[__kbL("Deska 60 × 40"),p=>p.typ==='bed_deska']];
  if(!bp.some(p=>p.code===kbBedUI.code))kbBedUI.code=(bp.find(p=>p.typ==='bed_rov')||bp[0]).code;const cur=data.byCode.get(kbBedUI.code),esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const opts=grp.map(([n,f])=>{const l=bp.filter(f);return l.length?`<optgroup label="${esc(n)}">${l.map(p=>`<option value="${esc(p.code)}"${p.code===kbBedUI.code?' selected':''}>${esc(p.code)} – ${esc(p.names.loc)}</option>`).join('')}</optgroup>`:'';}).join('');
  const sheet=cur?.typ==='bed_deska',S=kbSheetSize(cur);
  return `<h4>${__kbL("Podloží na základní desky")}</h4><div class="lp-stack"><label for="dr-bedPart">${__kbL("Díl podloží")}</label><div class="inline"><select id="dr-bedPart">${opts}</select>${sheet?'':`<button type="button" id="dr-bedAdd" class="${bedMode?'is-on':''}" aria-pressed="${bedMode?'true':'false'}" title="${esc(bedMode?__kbL("Ukončit vkládání (Esc)"):__kbL("Vložit na základní desku"))}" aria-label="${esc(bedMode?__kbL("Ukončit vkládání (Esc)"):__kbL("Vložit na základní desku"))}">＋</button>`}</div></div>
   ${sheet?`<div class="lp-stack" style="margin-top:6px"><label for="dr-bedCut">${__kbL("Část desky")}</label><div class="inline"><select id="dr-bedCut">${KB_BED_CUTS.map(c=>`<option value="${c[0]}"${c[0]===kbBedUI.cut?' selected':''}>${esc(kbBedCutName(c[0],S))}</option>`).join('')}</select><button type="button" id="dr-bedAdd" class="${bedMode?'is-on':''}" aria-pressed="${bedMode?'true':'false'}" title="${esc(bedMode?__kbL("Ukončit vkládání (Esc)"):__kbL("Vložit na základní desku"))}" aria-label="${esc(bedMode?__kbL("Ukončit vkládání (Esc)"):__kbL("Vložit na základní desku"))}">＋</button></div></div>
     ${kbBedUI.cut==='custom'?`<div class="lp-g2"><div class="lp-stack"><label for="dr-bedL">${__kbL("Délka [cm]")}</label><input id="dr-bedL" type="number" min="1" max="${S[0]/10}" step="0.5" value="${kbBedUI.L}"></div><div class="lp-stack"><label for="dr-bedW">${__kbL("Šířka [cm]")}</label><input id="dr-bedW" type="number" min="1" max="${S[1]/10}" step="0.5" value="${kbBedUI.W}"></div></div><p class="hint keep">${__kbLT("Nejvýše {0} × {1} cm.",[fmt(S[0]/10,0),fmt(S[1]/10,0)])}</p>`:''}
     <p class="hint keep">${__kbL("Kus se ve výkazu nepočítá zvlášť – program kusy poskládá do celých desek 60 × 40 a připíše plán řezu.")}</p>`:''}
   <p class="hint keep">${sheet?__kbL("Kus desky se přichytí rohem k jinému kusu podloží."):__kbL("Zelený bod = volný konec podloží se stejnou šířkou: klepnutím se nový kus přesně naváže. Enter = další kus na konec posledního, F = oblouk na druhou stranu, Esc = konec.")}</p>`;}
function kbBedSelHtml(){const b=kbBedSel();if(!b)return '';const gm=kbBedGeom(b),p=gm?.part,esc=t=>String(t).replace(/</g,'&lt;');if(!p)return '';
  return `<h4>${__kbL("Vybrané podloží")} P${b.id}</h4><p class="hint keep">${esc(p.code)} – ${esc(p.names.loc)}${gm.sheet?' · '+fmt(gm.L/10,1)+' × '+fmt(gm.W/10,1)+' cm':''} · Z ${fmt(kbBedZ(b)/10,1)} cm${b.zFix?'':' ('+__kbL("na desce")+')'}</p>
   ${gm.sheet?`<div class="lp-g2"><div class="lp-stack"><label for="dr-bedSL">${__kbL("Délka [cm]")}</label><input id="dr-bedSL" type="number" min="1" step="0.5" value="${fmt(gm.L/10,1).replace(',','.')}"></div><div class="lp-stack"><label for="dr-bedSW">${__kbL("Šířka [cm]")}</label><input id="dr-bedSW" type="number" min="1" step="0.5" value="${fmt(gm.W/10,1).replace(',','.')}"></div></div>`:''}
      <label class="lp-chk" style="margin-top:6px"><input id="dr-bedNoColl" type="checkbox"${b.noColl?' checked':''}> ${__kbL("Bez kolize")}</label>
   <p class="hint keep">${__kbL("Překrytí s jiným podložím se nehlásí – takto se skládají vlastní tvary (přebytek se odřízne nožem). Takový kus má ve výkresu značku ▶◀.").replace("▶◀",KB_IC_NC)}</p>`;}
function kbBedWire(){{const m=$('bedNoCollM');if(m){m.indeterminate=m.dataset.ind==='1';m.onchange=e=>{pushUndo();const L=kbSelBeds(),on=!L.every(b=>b.noColl);/* KROK 91: všem stejně podle dat (některý vypnutý → všem zapnout, všechny zapnuté → všem vypnout) */for(const b of L){if(on)b.noColl=true;else delete b.noColl;}refresh();if(kbSWOn())kbSWRender(true);};}}/* KROK 62 */const ps=$('bedPart');if(ps)ps.onchange=e=>{kbBedUI.code=e.target.value;if(bedMode){const np=data.byCode.get(kbBedUI.code);if(np?.typ==='bed_deska')kbBedModeEnd();else{bedMode.code=kbBedUI.code;refresh();}}kbBedRender();};/* KROK 69: změna dílu během vkládání */
  const cs=$('bedCut');if(cs)cs.onchange=e=>{kbBedUI.cut=e.target.value;kbBedRender();};
  for(const [id,k] of [['bedL','L'],['bedW','W']]){const i=$(id);if(i)i.onchange=e=>{kbBedUI[k]=Math.max(1,+e.target.value||1);};}
  if($('bedAdd'))$('bedAdd').onclick=()=>bedMode?kbBedModeEnd():kbBedModeStart();
  
  const b=kbBedSel();if(!b)return;const re=()=>{refresh();};
  if($('bedRotL'))$('bedRotL').onclick=()=>{pushUndo();b.h=T.norm((b.h||0)-15);re();};
  if($('bedRotR'))$('bedRotR').onclick=()=>{pushUndo();b.h=T.norm((b.h||0)+15);re();};
  if($('bedFlip'))$('bedFlip').onclick=()=>{pushUndo();b.fl=!b.fl;re();};
  if($('bedDup'))$('bedDup').onclick=()=>{pushUndo();const c={...b,id:scene.nextId++,x:b.x+60,y:b.y+60};kbBeds().push(c);sel={kind:'bed',id:c.id};re();};
  if($('bedDel'))$('bedDel').onclick=()=>{pushUndo();scene.beds=kbBeds().filter(x=>x!==b);sel=null;re();};
  if($('bedNoColl'))$('bedNoColl').onchange=e=>{pushUndo();if(!b.noColl)b.noColl=true;else delete b.noColl;re();if(kbSWOn())kbSWRender(true);};
  const S=kbSheetSize(data.byCode.get(b.code));for(const [id,k,mx] of [['bedSL','L',S[0]],['bedSW','W',S[1]]]){const i=$(id);if(i)i.onchange=e=>{pushUndo();b[k]=Math.max(10,Math.min(mx,Math.round((+e.target.value||1)*10)));re();};}}
/* ===== KROK 62: podloží jako plnohodnotný objekt – výběr (Shift, okno, Vybrat vše), plovoucí paletka, přesun / otočení / zrcadlení / duplikace celého výběru,
   skupiny, sledování desky, horní lišta, 3D, tisk; v celém mostu ITrackBridge má kus podloží záporné id (−id) ===== */
function kbBedPickable(b){const l=kbBedLayer(b);return l.visible!==false&&!l.locked;}
function kbSelBedIds(){const ok=new Set(kbBeds().filter(kbBedPickable).map(b=>b.id));for(const id of [...bedSel])if(!ok.has(id))bedSel.delete(id);if(sel?.kind==='bed'&&!bedSel.has(sel.id))sel=bedSel.size&&!selSegIds().length?{kind:'bed',id:[...bedSel][0]}:null;return [...bedSel];}
function kbBedById(id){return kbBeds().find(b=>b.id===id)||null;}
function kbSelBeds(){return kbSelBedIds().map(kbBedById).filter(Boolean);}
function kbBedSelOnly(id){bedSel=new Set(id!=null?[id]:[]);sel=id!=null?{kind:'bed',id}:null;multi.clear();kbGroupSel=null;}
function kbBedClearSel(){bedSel.clear();if(sel?.kind==='bed')sel=null;}
function kbBedPolyC(b){const gm=kbBedGeom(b);if(!gm)return null;const P=gm.poly;return {gm,P,cx:P.reduce((s,q)=>s+q[0],0)/P.length,cy:P.reduce((s,q)=>s+q[1],0)/P.length};}
// kusy, se kterými operace pohne: vybrané + kusy ve skupinách vybraných desek
function kbOpBeds(){const M=MAIN(),set=new Set(kbSelBedIds());for(const b of (M?.selBoardsAll?.()||[]))if(b.groupId)for(const x of kbBeds())if(x.groupId===b.groupId)set.add(x.id);return [...set].map(kbBedById).filter(Boolean);}
function kbMselBeds(gids){const set=new Set(kbSelBedIds());for(const g of gids||[])for(const x of kbBeds())if(x.groupId===g)set.add(x.id);return [...set].map(kbBedById).filter(Boolean).map(b=>({b,x:b.x,y:b.y}));}
function kbMselDragBed(bedId,pt,e,noClickSel){const M=MAIN(),gids=new Set(),boardsSel=(M?.selectedBoards||[]);boardsSel.forEach(b=>{if(b.groupId)gids.add(b.groupId);});
  const roots=new Set(kbSelRoots());for(const g of gids)groupRoots(g).forEach(r=>roots.add(r));if(boardsSel.length)kbMarqueeSel=true;
  return {kind:'msel',hit:null,bedHit:bedId,noClickSel:!!noClickSel,mm:false,added:false,start:pt,moved:false,cx:e.clientX,cy:e.clientY,roots:[...roots].map(r=>({r,x:r.x,y:r.y})),boards:boardsSel.map(b=>({b,x:b.x,y:b.y})),beds:kbMselBeds(gids)};}
// klepnutí na kus podloží ve výkresu
function kbBedPointer(b,pt,e){const M=MAIN();const sec=document.getElementById('dr-kbAccBed');
  if(e.shiftKey){if(bedSel.has(b.id))bedSel.delete(b.id);else bedSel.add(b.id);if(!selSegIds().length)sel=bedSel.size?{kind:'bed',id:bedSel.has(b.id)?b.id:[...bedSel][0]}:null;kbMarqueeSel=true;kbShiftAt=Date.now();refresh();return;}
  const inMulti=bedSel.has(b.id)&&(bedSel.size>1||selSegIds().length>0||!!M?.selectedCount);
  if(inMulti){drag=kbMselDragBed(b.id,pt,e);return;}
  if(b.groupId&&!(kbGroupSel===b.groupId&&kbLastClickBed===b.id)){const g=b.groupId,segs=groupSegIds(g),beds=kbBeds().filter(x=>x.groupId===g).map(x=>x.id);
    sel=segs.length?{kind:'seg',id:segs[0]}:{kind:'bed',id:b.id};multi=new Set(segs.slice(1));bedSel=new Set(beds);kbGroupSel=g;kbLastClickBed=b.id;
    const ids=(M?.boards||[]).filter(x=>x.groupId===g).map(x=>x.id);if(M)M.selectIds(ids);kbMarqueeSel=true;refresh();drag=kbMselDragBed(b.id,pt,e,true);return;}
  if(b.groupId&&kbGroupSel===b.groupId&&kbLastClickBed===b.id)toast(__kbL("Vybrán jen tento kus podloží ze skupiny."),false,3000);
  kbLastClickBed=b.id;kbBedSelOnly(b.id);if(M?.selectedCount)M.clearSelection();kbMarqueeSel=false;
  drag={kind:'bed',b,start:pt,orig:{x:b.x,y:b.y},moved:false,cx:e.clientX,cy:e.clientY};refresh();}
// okno (výběr obdélníkem) – stejná pravidla jako u dílů drah
function kbMarqueeBeds(rect,crossing){const out=[];for(const b of kbBeds()){if(!kbBedPickable(b))continue;const gm=kbBedGeom(b);if(!gm)continue;const poly=gm.poly;
  if(crossing?kbPolyTouchesRect(poly,rect):poly.every(p=>p[0]>=rect.x&&p[0]<=rect.x+rect.w&&p[1]>=rect.y&&p[1]<=rect.y+rect.h))out.push(b.id);}return out;}
// otočení / zrcadlení / posun kusů podloží kolem středu výběru
function kbBedRot(list,cx,cy,deg){for(const b of list){const [dx,dy]=T.rot(b.x-cx,b.y-cy,deg);b.x=cx+dx;b.y=cy+dy;b.h=T.norm((b.h||0)+deg);}}
function kbBedMir(list,axis,c){for(const b of list){const p=data.byCode.get(b.code);if(p&&p.typ!=='bed_deska')b.fl=!b.fl;if(axis==='v'){b.y=2*c.cy-b.y;b.h=T.norm(-(b.h||0));}else{b.x=2*c.cx-b.x;b.h=T.norm(180-(b.h||0));}}}
// sledování desky: kus podloží si pamatuje polohu vůči desce, na které leží; posune / otočí se s ní (i výška u ručně zadané výšky)
function kbBedFrame(bid){const M=MAIN();const b=M?.boards?.find(x=>x.id===bid);if(!b)return null;let P;try{P=M.boardPolygon(b);}catch(e){return null;}if(!P||P.length<2)return null;
  const c=centroid(P.map(q=>[q[0],q[1]]));return {p0:c,ang:(b.rot||0)*Math.PI/180,top:(b.z??0)+(b.t||0),gid:b.groupId||null};}/* střed desky + její otočení (stejně jako groupFollow) */
function kbBedAttach(b){const c=kbBedPolyC(b);if(!c)return;const M=MAIN(),z=kbBedZ(b);let best=null;
  const inside=(q,P)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if((yi>q[1])!==(yj>q[1])&&q[0]<(xj-xi)*(q[1]-yi)/(yj-yi)+xi)r=!r;}return r;};
  for(const bb of M?.boards||[]){let P;try{P=M.boardPolygon(bb);}catch(e){continue;}if(!inside([c.cx,c.cy],P))continue;const top=(bb.z??0)+(bb.t||0),hs=M.hiddenStation?.(bb),d=Math.min(Math.abs(top-z),hs?Math.abs(hs.lower-z):Infinity);if(!best||d<best.d-0.01||(Math.abs(d-best.d)<0.01&&top>best.top))best={id:bb.id,d,top};}
  if(!best){delete b.on;return;}const F=kbBedFrame(best.id);if(!F){delete b.on;return;}
  const dx=b.x-F.p0[0],dy=b.y-F.p0[1],co=Math.cos(-F.ang),si=Math.sin(-F.ang);
  b.on={bid:best.id,p0:F.p0,ang:F.ang,lx:dx*co-dy*si,ly:dx*si+dy*co,lh:(b.h||0)-F.ang*180/Math.PI,dz:z-F.top,wx:b.x,wy:b.y,wh:b.h||0};}
function kbBedReattach(){for(const b of kbBeds()){const o=b.on;if(o&&Math.abs(o.wx-b.x)<0.01&&Math.abs(o.wy-b.y)<0.01&&Math.abs((o.wh||0)-(b.h||0))<1e-6)continue;kbBedAttach(b);}}
function kbBedFollow(){let moved=false;for(const b of kbBeds()){const o=b.on;if(!o||!o.p0)continue;if(drag&&(drag.b===b||(drag.beds||[]).some(q=>q.b===b)))continue;
  const F=kbBedFrame(o.bid);if(!F)continue;if(Math.abs(F.p0[0]-o.p0[0])<0.01&&Math.abs(F.p0[1]-o.p0[1])<0.01&&Math.abs(F.ang-o.ang)<1e-7)continue;
  if(b.groupId&&F.gid===b.groupId){kbBedAttach(b);continue;}
  const co=Math.cos(F.ang),si=Math.sin(F.ang);b.x=F.p0[0]+o.lx*co-o.ly*si;b.y=F.p0[1]+o.lx*si+o.ly*co;b.h=T.norm(o.lh+F.ang*180/Math.PI);if(b.zFix)b.z=F.top+o.dz;
  o.p0=F.p0;o.ang=F.ang;o.wx=b.x;o.wy=b.y;o.wh=b.h;moved=true;}return moved;}
// 3D: kusy podloží a podloží pod sestavami
function kbBed3D(push,line,shade,mix,setAlpha,setSeg){const top=(P,z)=>P.map(q=>[q[0],q[1],z]);
  /* KROK 65: horní a spodní plocha z trojúhelníků – oblouk (pás levá/pravá hrana) nebo triangulace DXF; jedna nekonvexní plocha se ve 3D vyplnila až k tětivě */
  const stripTris=n=>{const k=n/2-1,o=[];for(let i=0;i<k;i++){const L0=i,L1=i+1,R0=n-1-i,R1=n-2-i;o.push([L0,L1,R1],[L0,R1,R0]);}return o;};
  const slab=(P,zl,zh,col,t,tris)=>{const T3=P.map((q,i)=>[q[0],q[1],zh[i]]),B3=P.map((q,i)=>[q[0],q[1],zl[i]]);const tint=c=>t?mix(c,t[0],t[1]):c;
    const TR=tris&&tris.length?tris:(P.length%2===0&&P.length>=4?stripTris(P.length):P.slice(1,-1).map((_,i)=>[0,i+1,i+2]));
    P.forEach((_,i)=>{const j=(i+1)%P.length;line(T3[i],T3[j]);line(B3[i],B3[j]);push([T3[i],T3[j],B3[j],B3[i]],tint(shade(col,-30)));});
    for(const [a,b,c] of TR){push([B3[a],B3[b],B3[c]],tint(shade(col,-60)));}for(const [a,b,c] of TR){push([T3[a],T3[b],T3[c]],tint(shade(col,0)));}};
  for(const b of kbBeds()){const l=kbBedLayer(b);if(l.visible===false)continue;const gm=kbBedGeom(b);if(!gm)continue;setAlpha(1-(l.transparency||0)/100);setSeg(-b.id);const z=kbBedZ(b),t=gm.part.height||5;
    const cl=kbBedClip(b,gm),sc=bedSel.has(b.id)?[[200,20,20],0.6]:null;/* KROK 89 */if(cl){for(const L of cl.loops)slab(L,L.map(()=>z),L.map(()=>z+t),'#2e3134',sc,kbEar(L));continue;}
    slab(gm.poly,gm.poly.map(()=>z),gm.poly.map(()=>z+t),'#2e3134',sc,gm.part.shape==='dxf'?gm.part.dxf?.tris:null);}
  if(!result||!kbBedOn())return;
  for(const gm of result.pose.values()){if(gm.s.noBed||segHidden(gm.s))continue;const l=segLayer(gm.s);setAlpha(1-(l.transparency||0)/100);setSeg(gm.s.id);let o;try{o=T.outline(gm);}catch(e){continue;}const bp=kbBedPoly(gm,o);if(!bp)continue;
    const t=(T.SETTINGS.track.underlayH||{})[gm.part.scale]??5;let zs;
    const bpd=gm.part.shape==='dxf'?T.bedFor(gm.part,data.parts)?.items[0]?.part?.dxf:null;/* KROK 66: podloží odbočky – výška každého bodu podle hlavní trasy (jako deska odbočky), ne vodorovně */
    if(bpd&&bpd.sPar?.length===bp.length)zs=bpd.sPar.map(v=>T.zAt(gm,v));else if(gm.part.shape==='dxf'||!o.left)zs=bp.map(()=>Math.max(gm.zs,gm.ze));else{const m=o.left.length-1,zl=i=>T.zAt(gm,gm.g.L*i/Math.max(1,m));zs=[...o.left.map((_,i)=>zl(i)),...o.left.map((_,i)=>zl(m-i))];}
    const dt=gm.part.shape==='dxf'?T.bedFor(gm.part,data.parts)?.items[0]?.part?.dxf?.tris:null;slab(bp,zs.map(v=>v+0.3),zs.map(v=>v+t),'#2e3134',null,dt);}
  setAlpha(1);setSeg(null);}
// výběr více kusů: hlavička v sekci Podloží
function kbBedMultiHtml(){const L=kbSelBeds();if(L.length<2||selSegIds().length)return '';/* KROK 91: i když jsou vybrané také desky (výběr obdélníkem) */const all=L.every(b=>b.noColl),some=L.some(b=>b.noColl);
  return `<h4>${__kbLT("Vybráno podloží: {0} ks",[L.length])}</h4><label class="lp-chk"><input id="dr-bedNoCollM" type="checkbox"${all?' checked':''} data-ind="${some&&!all?1:0}"> ${__kbL("Bez kolize")}</label><p class="hint keep">${__kbL("Přesun, otočení, zrcadlení, duplikace a mazání celého výběru: plovoucí paletka nebo horní lišta.")}</p>`;}
/* KROK 64: deska se skrytým nádražím – podloží může ležet nahoře nebo uvnitř na dně (Z + 60 mm); uvnitř nesmí zasahovat do sloupků (geometrie z hlavního programu) */
function kbStationAt(x,y){const M=MAIN();if(!M?.hiddenStation)return null;for(const b of M.boards){if(M.visibleBoard&&!M.visibleBoard(b))continue;const hs=M.hiddenStation(b);if(!hs)continue;let P;try{P=M.boardPolygon(b);}catch(e){continue;}if(inPoly(x,y,P.map(q=>[q[0],q[1]])))return {b,...hs};}return null;}
function kbBedStation(b){const c=kbBedPolyC(b);return c?kbStationAt(c.cx,c.cy):null;}
function kbBedIsLow(b){const st=kbBedStation(b);return !!st&&Math.abs(kbBedZ(b)-st.lower)<=3;}
function kbBedCovered(b){const c=kbBedPolyC(b);if(!c)return null;const M=MAIN(),top=kbBedZ(b)+(c.gm.part.height||5);let low=null;for(const bb of M?.boards||[]){if(M.visibleBoard&&!M.visibleBoard(bb))continue;if((bb.z??0)+(bb.t||0)<=top+1||(bb.z??0)>=top+400)continue;let P;try{P=M.boardPolygon(bb);}catch(e){continue;}P=P.map(q=>[q[0],q[1]]);if(inPoly(c.cx,c.cy,P)||c.P.some(q=>inPoly(q[0],q[1],P))){const z0=bb.z??0;if(low==null||z0<low)low=z0;}}return low;}/* KROK 67: spodní plocha nejnižší desky, která kus zakrývá (deska nad ním) */
function kbBedLevelHtml(list){const st=list.map(b=>[b,kbBedStation(b)]).filter(x=>x[1]);if(!st.length)return '';const low=st.every(([b])=>kbBedIsLow(b)),top=st.every(([b])=>!kbBedIsLow(b));
  return `<div class="lp-g2" style="margin-top:6px"><button type="button" id="dr-bedLvlTop" class="${top?'is-on':''}">${__kbL("Na horní ploše")}</button><button type="button" id="dr-bedLvlLow" class="${low?'is-on':''}">${__kbL("Na dně nádraží")}</button></div><p class="hint keep">${__kbL("Kus leží nad deskou se skrytým nádražím: nahoře, nebo uvnitř na dně (Z + 6 cm). Uvnitř nesmí zasahovat do sloupků.")}</p>`;}
function kbBedLevelWire(list){const set=low=>{pushUndo();for(const b of list){const st=kbBedStation(b);if(!st)continue;if(low){b.z=st.lower;b.zFix=true;}else{delete b.zFix;delete b.z;}}refresh();};
  const t=$('bedLvlTop'),l=$('bedLvlLow');if(t)t.onclick=()=>set(false);if(l)l.onclick=()=>set(true);}
/* ===== KROK 69: přidávání podloží jako u dílů drah – zelené / červené body na volných koncích, klepnutí = navázání, Enter = další kus, F = oblouk na druhou stranu, Esc = konec ===== */
function kbBedPortsFree(code){const np=data.byCode.get(code);if(!np||np.typ==='bed_deska')return [];const W=np.width||0,out=[];
  const all=[];for(const b of kbBeds()){if(!kbBedPickable(b))continue;const gm=kbBedGeom(b);if(!gm||gm.sheet)continue;gm.ports.forEach((p,i)=>all.push({...p,bed:b,idx:i,w:gm.part.width||0}));}
  for(const p of all){if(all.some(q=>q!==p&&q.bed!==p.bed&&Math.hypot(q.x-p.x,q.y-p.y)<1&&Math.abs(T.norm(q.out-p.out-180))<2))continue;out.push(p);}
  if(result){const fr=new Set((result.conn.free||[]).map(f=>f.seg+':'+f.port));for(const gm of result.pose.values()){if(gm.s.noBed)continue;const bd=T.bedFor(gm.part,data.parts),bw=bd?.items[0]?.part?.width||((gm.part.width||0)-10);
    for(const p of [gm.ps,gm.pe]){if(!fr.has(p.seg+':'+p.port))continue;const top=kbBoardTopAt(p.x,p.y);if(top==null||Math.abs((p.z??0)-top)>20)continue;
      if(all.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<1))continue;out.push({x:p.x,y:p.y,out:p.out,track:gm.s.id,w:bw,z:top});}}}
  for(const p of out)p.ok=Math.abs((p.w||0)-W)<0.6;return out;}
function kbBedModeStart(){const p=data.byCode.get(kbBedUI.code);if(!p){toast(__kbL("Vyberte díl podloží."),true);return;}
  if(p.typ==='bed_deska'){bedMode=null;kbBedAdd();return;}
  bedMode={code:p.code,last:null};sel=null;multi.clear();bedSel.clear();MAIN()?.clearSelection?.();
  banner(__kbL("Podloží: klepněte na zelený bod (navázat na konec) nebo do volné plochy (volně). Enter = další kus na konec posledního, F = oblouk na druhou stranu, Esc = konec."));refresh();}
function kbBedModeEnd(){if(!bedMode)return;bedMode=null;banner('');kbBedGhost(null);refresh();}
function kbBedAttachAt(port){const p=data.byCode.get(bedMode?.code);if(!p||!port)return;pushUndo();
  const b={id:scene.nextId++,code:p.code,x:port.x,y:port.y,h:T.norm(port.out),layer:port.bed?.layer??defaultTrackLayer()};if(kbBedUI.fl)b.fl=true;
  if(port.bed&&port.bed.zFix){b.z=kbBedZ(port.bed);b.zFix=true;}else if(port.bed?.on){b.on={bid:port.bed.on.bid,dz:port.bed.on.dz||0};}/* KROK 100: navazující kus zůstane na ploše předchozího (ne na desce postavené nad ním) *//* navazuje na kus s pevnou výškou (např. dno nádraží) → stejná výška; jinak plocha desky */
  kbBeds().push(b);bedMode.last=b.id;refresh();}
function kbBedFreePlace(pt){const p=data.byCode.get(bedMode?.code);if(!p)return;const M=MAIN(),L=M?.surfacesAt?M.surfacesAt(pt.x,pt.y,{}):[];
  const go=s=>{kbBedPlace(p,pt,s,L);const b=kbBeds().at(-1);if(b&&kbBedUI.fl){b.fl=true;}if(bedMode)bedMode.last=b?.id??null;sel=null;bedSel.clear();refresh();};
  if(L.length>1&&M?.pickSurfaceAt)M.pickSurfaceAt(pt.x,pt.y,{},s=>{if(s)go(s);});else go(L[0]||null);}
function kbBedNext(){if(!bedMode?.last)return;const b=kbBedById(bedMode.last);const gm=b&&kbBedGeom(b);if(!gm)return;const e=gm.ports[1];kbBedAttachAt({...e,bed:b});}
function kbBedGhost(port){if(kbBedGhostEl){kbBedGhostEl.remove();kbBedGhostEl=null;}if(!port||!bedMode)return;const p=data.byCode.get(bedMode.code);if(!p)return;
  const gm=kbBedGeom({id:-1,code:p.code,x:port.x,y:port.y,h:T.norm(port.out),fl:!!kbBedUI.fl});if(!gm)return;const g=$('layer');if(!g)return;
  kbBedGhostEl=el('polygon',{points:gm.poly.map(q=>q.join(',')).join(' '),class:'bedp-ghost'},g);}
function kbDrawBedPorts(g0){if(!bedMode)return;const ports=kbBedPortsFree(bedMode.code);if(!ports.length)return;const g=kbTrkG(g0,1e7+1,'kb-bedports');const r=Math.max(9,view.w/170);
  const last=bedMode.last&&kbBedById(bedMode.last),lg=last&&kbBedGeom(last),lp=lg?.ports[1];
  ports.forEach((p,i)=>{const pref=lp&&Math.hypot(lp.x-p.x,lp.y-p.y)<1;const c=el('circle',{cx:p.x,cy:p.y,r:pref?r*1.4:r,class:'bedport '+(p.ok?'ok':'bad')+(pref?' pref':'')},g);c.dataset.bedport=i;});
  kbDrawBedPorts.list=ports;}
/* KROK 58: sekce Podloží v pravém panelu – podloží na dráze (sestavy), rezerva rovného podloží, souhrn */
function kbBedDesc(code){const b=T.bedFor(data.byCode.get(code),data.parts),f1=v=>fmt(v,1);if(!b){const r=T.bedCutRect(data.byCode.get(code)||{});return r?__kbLT("bez katalogového podloží – vyříznout z desky 40×60 ({0} × {1} cm)",[f1(r[0]/10),f1(r[1]/10)]):__kbL("bez katalogového podloží – vyříznout z desky 40×60");}
  const it=b.items[0];if(it.part.typ==='bed_rov'&&it.part.shape==='rect')return __kbLT("rovné podloží {0} – počítá se podle délky dráhy",[it.code]);
  return b.items.map(it=>it.frac?(it.unit==='°'?__kbLT("1× {0} zkrátit na {1}°",[it.code,f1(it.cut)]):__kbLT("1× {0} zkrátit na {1} cm",[it.code,f1(it.cut/10)])):it.n+'× '+it.code).join(' + ');}
function kbBedSection(){let d=document.getElementById('dr-kbAccBed');if(d)return d;const ref=document.getElementById('dr-kbAccSel');if(!ref)return null;
  d=document.createElement('details');d.className='itrack-accordion kb-acc';d.id='dr-kbAccBed';d.innerHTML='<summary><span id="dr-bedTitle"></span></summary><div class="itrack-accordion-content lp-sec" id="dr-secBed"><div class="info" id="dr-bedInfo"></div></div>';ref.before(d);return d;}/* KROK 67: pořadí Dráhy → Podloží → Vybraný díl */
function kbBedRender(){const d=kbBedSection();if(!d)return;$('bedTitle').textContent=__kbL("Podloží");const box=$('bedInfo');
  if(!kbBedOn()){box.innerHTML=`<p class="hint keep">${__kbL("V načtené databázi nejsou díly podloží – načtěte aktuální itrack_data.csv.")}</p>`;return;}
  if(!d.open&&!kbSWOn())return;/* KROK 73: obsah se vykreslí i pro plovoucí panel */
  const s=selSeg(),sec=s?sectionOf(s.id):null,ids=sec?sec.ids:s?[s.id]:[],segs=ids.map(id=>scene.segs.find(q=>q.id===id)).filter(Boolean),on=segs.filter(x=>!x.noBed).length;
  const bb=result?T.bedBill(scene,data.parts,data.byCode):{rows:[],noBed:[],sheets:[]},trk=bb.rows.reduce((a,r)=>a+r.used,0),sh=bb.sheets.reduce((a,g)=>a+g.sheets.length,0);
  box.innerHTML=`<p class="hint keep">${__kbL("Podloží na dráze se generuje automaticky, lze ho jen zapnout / vypnout u každé sestavy ve Vybraném dílu.")}</p>
   ${kbBedBoardsHtml()}<div id="dr-bedSelBox">${kbBedSelHtml()}${kbBedMultiHtml()}</div>
   <h4>${__kbL("Souhrn")}</h4>
   <p class="hint keep">${__kbLT("Na dráze {0} ks podloží",[trk])}${kbBeds().length?' · '+__kbLT("na deskách {0} ks",[kbBeds().length]):''}${sh?' · '+__kbLT("{0}× deska 60×40 (kusy desky a díly bez katalogového podloží)",[sh]):''}</p>`;kbBedWire();
}
{const ri0=renderInfo;renderInfo=function(){ri0.apply(this,arguments);try{kbBedRender();}catch(e){console.error(e);}};}
{const d=kbBedSection();if(d)d.addEventListener('toggle',()=>{try{kbBedRender();}catch(e){console.error(e);}});}
(function kbMoveLeft(){const side=document.querySelector('aside.side');if(!side)return;
  const ron=$('ronAdd')?.closest('details'),boardsAcc=side.querySelector('.add-part-section>details.itrack-accordion');
  if(ron&&boardsAcc&&!ron.closest('.kb-left')){const w=document.createElement('div');w.className='dr kb-left';w.append(ron);boardsAcc.after(w);}
  const chk=$('kbAccChk');
  if(chk&&!chk.closest('.kb-left')){const sec=$('secChecks');if(sec&&!document.getElementById('kbMainWarn')){const mw=document.createElement('div');mw.id='kbMainWarn';mw.className='lp-sum kb-mainwarn';mw.hidden=true;sec.insertBefore(mw,sec.children[1]||null);}
    const sum=chk.querySelector('summary');if(sum&&!document.getElementById('kbMainCnt')){const c=document.createElement('span');c.id='kbMainCnt';c.className='kb-cnt kb-maincnt';c.hidden=true;sum.append(c);}
    const w=document.createElement('div');w.className='section dr kb-left kb-left-chk';w.append(chk);side.append(w);}
  MAIN()?.render?.();})();


/* KROK 73: PLOVOUCÍ PANEL „Vybraný díl“ – ukazuje a ovládá totéž co sekce v pravém panelu (u podloží „Vybrané podloží“, u desky „Vybraný objekt“).
   Je zcela statický: otevírá, zavírá, posouvá, mění výšku a sbaluje skupiny jen uživatel; program ho sám nikdy neotevře ani nepřesune.
   Obsah je živá kopie původní sekce – klepnutí a změny se předávají původním ovládacím prvkům, takže platí všechna stávající pravidla. */

function kbSWOn(){return !!(kbSW&&!kbSW.el.hidden);}
function kbSWSave(){if(kbSW)try{localStorage.setItem(KB_SW_KEY,JSON.stringify(kbSW.st));}catch(e){}}
function kbSWSoon(){if(!kbSWOn()||kbSWQueued)return;kbSWQueued=true;requestAnimationFrame(()=>{kbSWQueued=false;kbSWRender(false);});}
function kbSWSource(){const M=MAIN();
  if(sel&&(sel.kind==='seg'||sel.kind==='box')||selSegIds().length)return {el:$('secSel'),title:__kbL("Vybraný díl")};
  if(kbSelBedIds().length){kbBedRender();return {el:document.getElementById('dr-bedSelBox'),title:__kbL("Vybrané podloží")};}
  if(M?.selectedCount){const oi=document.getElementById('objectInfo');return {el:oi?.closest('.itrack-accordion-content')||oi?.parentElement||null,title:__kbL("Vybraná deska"),board:true};}
  return {el:null,title:__kbL("Vybraný díl")};}
function kbSWSig(el){if(!el)return '';let s=el.innerHTML;for(const c of el.querySelectorAll('input,select,textarea'))s+='|'+(c.type==='checkbox'||c.type==='radio'?(c.checked?1:0)+(c.indeterminate?'i':''):c.value)+(c.disabled?'d':'');return s;}
function kbSWOrig(c){const p=c?.dataset?.mp;if(p==null||!kbSW?.src)return null;let o=kbSW.src;if(!o.isConnected&&o.id)o=document.getElementById(o.id);if(!o)return null;/* KROK 91: zdroj se mezitím překreslil (nový prvek se stejným id) – klepnutí jde do aktuálního ovládacího prvku, ne do zahozeného */for(const i of p.split('.').slice(1)){o=o?.children[+i];if(!o)return null;}return o;}
function kbSWClone(src){const root=src.cloneNode(true);
  const walk=(o,c,path)=>{c.dataset.mp=path;
    if(o.matches('input,select,textarea')){if(o.type==='checkbox'||o.type==='radio'){c.checked=o.checked;c.indeterminate=o.indeterminate;}else c.value=o.value;}
    if(path&&getComputedStyle(o).display==='none')c.style.display='none';/* co je v původní sekci skryté, je skryté i v panelu */
    for(let i=0;i<o.children.length&&i<c.children.length;i++)walk(o.children[i],c.children[i],path+'.'+i);};
  walk(src,root,'');
  for(const x of [root,...root.querySelectorAll('[id]')]){if(x.id){x.dataset.mid=x.id;x.removeAttribute('id');}}
  for(const l of root.querySelectorAll('label[for]')){l.dataset.hadFor='1';l.removeAttribute('for');}
  root.classList.add('kb-sw-content');root.removeAttribute('hidden');
  /* skupiny podle nadpisů h4 – sbalují se jednotlivě; stav si panel pamatuje podle textu nadpisu */
  const h4=root.querySelector('h4');if(h4){const par=h4.parentElement,nodes=[...par.childNodes];let box=null;
    for(const n of nodes){if(n.nodeType===1&&n.tagName==='H4'&&n.parentElement===par){const name=n.textContent.trim(),g=document.createElement('div');g.className='kb-sw-g'+(kbSW.st.fold?.[name]?' c':'');g.dataset.name=name;
        const hd=document.createElement('button');hd.type='button';hd.className='kb-sw-gh';hd.innerHTML='<span class="kb-sw-chev" aria-hidden="true">▾</span>';const tx=document.createElement('span');tx.textContent=name;hd.append(tx);
        box=document.createElement('div');box.className='kb-sw-gb';g.append(hd,box);par.insertBefore(g,n);n.remove();continue;}
      if(box)box.append(n);}}
  return root;}
function kbSWRender(force){if(!kbSWOn())return;const s=kbSWSource(),sig=s.el?kbSWSig(s.el):'',body=kbSW.body;
  kbSW.title.textContent=s.title;
  const empty=!s.el||!s.el.textContent.trim();
  const same=s.el===kbSW.src||(s.el&&kbSW.src&&s.el.id&&s.el.id===kbSW.src.id);if(!force&&same&&sig===kbSW.sig&&empty===kbSW.empty){kbSW.src=s.el;return;}/* KROK 91: stejný obsah v nově vykresleném zdroji = bez přestavby panelu */
  if(!force&&kbSW.press){kbSW.pend=true;return;}/* KROK 87: během stisku tlačítka myši se obsah nepřekresluje – jinak se tlačítko mezi stiskem a puštěním vymění a klepnutí se ztratí */
  const ae=document.activeElement;if(!force&&ae&&body.contains(ae)&&ae.matches('input:not([type=checkbox]):not([type=radio]),textarea,select')){kbSW.pend=true;return;}/* během psaní se obsah nepřekresluje */
  kbSW.src=s.el;kbSW.sig=sig;kbSW.empty=empty;kbSW.pend=false;const top=body.scrollTop;
  kbSW.el.classList.toggle('kb-sw-board',!!s.board);
  if(empty){body.innerHTML='';const p=document.createElement('p');p.className='hint keep kb-sw-empty';p.textContent=__kbL("Nic není vybráno.");body.append(p);}
  else{const cl=kbSWClone(s.el);if(s.board)for(const l of cl.querySelectorAll('label'))if(!l.querySelector('input,select,textarea')&&!l.dataset.hadFor)l.remove();/* popisky polí přesunutých do horní lišty */body.replaceChildren(cl);}
  body.scrollTop=top;}
function kbSWLang(){if(!kbSW)return;const t=(k,v)=>{k.title=v;k.setAttribute('aria-label',v);};t(kbSW.fold,__kbL("Sbalit nebo rozbalit všechny skupiny"));t(kbSW.x,__kbL("Zavřít"));t(kbSW.grip,__kbL("Přesunout panel"));
  const b=document.getElementById('kbSelWinBtn');if(b)t(b,__kbL("Plovoucí panel „Vybraný díl“ – otevřít nebo zavřít"));}
function kbSWClamp(){const r=kbSW.el.getBoundingClientRect(),W=innerWidth,H=innerHeight;let x=kbSW.st.x,y=kbSW.st.y;x=Math.max(40-r.width,Math.min(x,W-40));y=Math.max(0,Math.min(y,H-36));kbSW.el.style.left=x+'px';kbSW.el.style.top=y+'px';kbSW.body.style.maxHeight=Math.max(120,H-y-kbSW.head.offsetHeight-12)+'px';}/* tělo nikdy nepřesáhne okno */
/* stejný vzhled obsahu jako v pravém panelu: pravidla pro #dr-panel se zkopírují pro #kb-selwin */
function kbSWCss(){if(document.getElementById('kb-sw-css'))return;const out=[];
  const conv=(r,wrap)=>{if(r.selectorText&&r.selectorText.includes('#dr-panel')){const sel=r.selectorText.split(',').filter(x=>x.includes('#dr-panel')).map(x=>x.replace(/#dr-panel/g,'#kb-selwin .kb-sw-body')).join(',');if(sel)out.push(wrap(sel+'{'+r.style.cssText+'}'));}
    else if(r.cssRules&&r.conditionText){for(const q of r.cssRules)conv(q,x=>wrap('@media '+r.conditionText+'{'+x+'}'));}};
  for(const sh of document.styleSheets){let rs;try{rs=sh.cssRules;}catch(e){continue;}for(const r of rs)conv(r,x=>x);}
  out.push('#kb-selwin .kb-sw-body{flex:0 1 auto!important;resize:vertical!important;min-height:60px!important}');/* KROK 100: kopie pravidel #dr-panel dávala tělu flex:1 – výška z rohu ⇲ se ignorovala */
  const st=document.createElement('style');st.id='kb-sw-css';st.textContent=out.join('\n');document.head.append(st);}
function kbSWEl(){if(kbSW)return kbSW;kbSWCss();let st={};try{st=JSON.parse(localStorage.getItem(KB_SW_KEY)||'{}')||{};}catch(e){}
  if(!Number.isFinite(st.x))st.x=Math.max(10,innerWidth-640);if(!Number.isFinite(st.y))st.y=120;st.fold=st.fold||{};
  const el=document.createElement('div');el.id='kb-selwin';el.className='kb-selwin dr';el.hidden=true;el.setAttribute('role','dialog');
  el.innerHTML='<div class="kb-sw-head"><span class="kb-sw-grip" aria-hidden="true">⠿</span><strong class="kb-sw-title"></strong><span class="kb-sw-sp"></span><button type="button" class="kb-sw-fold">⌃</button><button type="button" class="kb-sw-x">×</button></div><div class="kb-sw-body"></div>';
  document.body.append(el);
  kbSW={el,st,head:el.querySelector('.kb-sw-head'),title:el.querySelector('.kb-sw-title'),body:el.querySelector('.kb-sw-body'),fold:el.querySelector('.kb-sw-fold'),x:el.querySelector('.kb-sw-x'),grip:el.querySelector('.kb-sw-grip'),src:null,sig:null};
  if(Number.isFinite(st.h))kbSW.body.style.height=st.h+'px';
  for(const ev of ['pointerdown','mousedown','click','dblclick','wheel','contextmenu'])el.addEventListener(ev,e=>e.stopPropagation());
  el.addEventListener('keydown',e=>{if(e.target.matches?.('input,select,textarea'))e.stopPropagation();});
  /* posun za záhlaví */
  let dr=null;kbSW.head.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;e.preventDefault();dr={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:kbSW.st.x,y:kbSW.st.y};kbSW.head.setPointerCapture(e.pointerId);});
  kbSW.head.addEventListener('pointermove',e=>{if(!dr||dr.id!==e.pointerId)return;kbSW.st.x=dr.x+e.clientX-dr.sx;kbSW.st.y=dr.y+e.clientY-dr.sy;kbSWClamp();});
  const end=e=>{if(!dr||dr.id!==e.pointerId)return;dr=null;try{kbSW.head.releasePointerCapture(e.pointerId);}catch(_){}const r=kbSW.el.getBoundingClientRect();kbSW.st.x=r.left;kbSW.st.y=r.top;kbSWSave();};
  kbSW.head.addEventListener('pointerup',end);kbSW.head.addEventListener('pointercancel',end);
  addEventListener('resize',()=>{if(kbSWOn())kbSWClamp();});
  /* výška těla (táhlo vpravo dole) se pamatuje */
  try{new ResizeObserver(()=>{if(!kbSWOn())return;const h=kbSW.body.style.height;if(h){const v=parseFloat(h);if(v&&v!==kbSW.st.h){kbSW.st.h=v;kbSWSave();}}}).observe(kbSW.body);}catch(e){}
  kbSW.x.onclick=()=>kbSWToggle(false);
  kbSW.fold.onclick=()=>{const gs=[...kbSW.body.querySelectorAll('.kb-sw-g')];const anyOpen=gs.some(g=>!g.classList.contains('c'));for(const g of gs){g.classList.toggle('c',anyOpen);kbSW.st.fold[g.dataset.name]=anyOpen;}kbSWSave();};
  /* skupiny */
  kbSW.body.addEventListener('click',e=>{const gh=e.target.closest('.kb-sw-gh');if(gh){const g=gh.parentElement,c=!g.classList.contains('c');g.classList.toggle('c',c);if(c)kbSW.st.fold[g.dataset.name]=true;else delete kbSW.st.fold[g.dataset.name];kbSWSave();return;}
    const c=e.target.closest('[data-mp]');if(!c)return;if(c.matches('select,option,textarea,input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit])'))return;
    e.preventDefault();const o=kbSWOrig(c);if(o)o.click();kbSWSoon();});
  for(const ty of ['input','change'])kbSW.body.addEventListener(ty,e=>{const c=e.target;if(!c.matches?.('input,select,textarea')||c.type==='checkbox'||c.type==='radio')return;const o=kbSWOrig(c);if(!o)return;o.value=c.value;o.dispatchEvent(new Event(ty,{bubbles:true}));});
  kbSW.body.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!=='Escape')return;const c=e.target;if(!c.matches?.('input,select,textarea'))return;const o=kbSWOrig(c);if(!o)return;o.value=c.value;o.dispatchEvent(new KeyboardEvent('keydown',{key:e.key,code:e.code,bubbles:true,cancelable:true}));o.dispatchEvent(new KeyboardEvent('keyup',{key:e.key,code:e.code,bubbles:true}));});
  kbSW.body.addEventListener('pointerdown',()=>{kbSW.press=true;},true);
  const rel=()=>{if(!kbSW.press)return;setTimeout(()=>{kbSW.press=false;if(kbSW.pend)kbSWSoon();},0);};document.addEventListener('pointerup',rel,true);document.addEventListener('pointercancel',rel,true);
  kbSW.body.addEventListener('focusout',()=>setTimeout(()=>{if(kbSW.pend&&!kbSW.body.contains(document.activeElement))kbSWRender(false);},0));
  kbSWLang();return kbSW;}
function kbSWToggle(on){const w=kbSWEl();on=on==null?w.el.hidden:on;w.el.hidden=!on;w.st.open=on;kbSWSave();
  const b=document.getElementById('kbSelWinBtn');if(b)b.setAttribute('aria-pressed',on?'true':'false');
  clearInterval(kbSWTimer);kbSWTimer=null;if(on){kbSWClamp();kbBedRender();kbSWRender(true);kbSWTimer=setInterval(()=>kbSWRender(false),300);}}
(()=>{if(document.getElementById('kbSelWinBtn'))return;const ref=document.getElementById('measureXYBtn')||document.getElementById('kbZqBtn');const b=document.createElement('button');b.id='kbSelWinBtn';b.type='button';b.setAttribute('aria-pressed','false');
  b.innerHTML='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM4 8.5h16M7 12h6M7 15.5h10"/></svg>';b.onclick=()=>kbSWToggle();
  if(ref)ref.after(b);else document.querySelector('.toolbar-left')?.append(b);kbSWEl();kbSWLang();
  let st={};try{st=JSON.parse(localStorage.getItem(KB_SW_KEY)||'{}')||{};}catch(e){}if(st.open)setTimeout(()=>kbSWToggle(true),0);})();
window.kbSWLang=kbSWLang;

})();
