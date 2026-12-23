/* I-Track Configurator – js/trackcore.js (krok 105). Soubor patří k index.html stejné verze. */
(window.ITRACK_PARTS=window.ITRACK_PARTS||{})["js/trackcore.js"]=105;
/* ==========================================================================
   I-Track – LOGIKA VYVÝŠENÝCH DRAH (testovací verze)
   Samostatný blok bez vazby na zobrazení: data, geometrie, zámky, výšky,
   sloupky, kolize a výkaz. Po ověření se přenese do hlavního konfigurátoru.
   Jednotky: mm a stupně. Půdorys v souřadnicích SVG (x vpravo, y dolů),
   Z nahoru. Směr 0° = +x, kladný úhel = po směru hodinových ručiček na obrazovce.
   ========================================================================== */
const TrackCore=(()=>{
'use strict';
const D2R=Math.PI/180;
const SETTINGS={
  heightTolerance:0.3,
  spacerTolerance:0.5,      // přesnost výšky sloupku s podložkami [mm] (režim Expert)      // přesnost výšky sloupku proti hladině mřížky [mm]
  closureTolerance:3.0,     // uzavření okruhu – poloha [mm]
  closureAngle:0.5,         // uzavření okruhu – úhel [°]
  shareTolerance:3.0,       // společný sloupek pater [mm]
  defaultGrade:3,           // výchozí sklon [%] (etapa 3)
  maxGrade:5,               // limit sklonu [%]
  crossingMargin:{N:8,default:10}, // výška výztužných žeber segmentu [mm] – při křížení snižuje průjezdný profil
  ribInset:5,               // odsazení žebra od delší hrany segmentu [mm]
  // NEM 102 (MOROP, 2019): výška průjezdného profilu nad temenem kolejnice [mm]; HL4 bez troleje, HL5 s trolejí
  clearance:{H0:{HL4:57,HL5:65},'Märklin':{HL4:57,HL5:65},TT:{HL4:41,HL5:48},N:{HL4:31,HL5:37}},
  catenary:false,           // počítat s trolejovým vedením (HL5)
  expert:false,             // režim Expert (přesný výpočet průjezdné výšky, vlastní limit zlomu)
  // kolejivo a tlumicí podložka I-Track (výchozí hodnoty – horní okraj běžných kolejí; uživatel je v režimu Expert upraví)
  track:{underlay:true,underlayH:{H0:5,'Märklin':5,TT:5,N:3},type:'bed',nobed:{H0:5,'Märklin':5,TT:4,N:3.5},bed:{H0:10,'Märklin':10,TT:7,N:6}},
  saShims:[3,5],            // podložky pod SA sloupky desky [mm] (materiály systému I-Track)
  saShimMax:10,             // největší skladba podložek [mm]; víc → jiný SA sloupek
  zEndOverlap:2,            // přesah sloupku s koncovkou Z nad horní plochu dráhy [mm] (standardně sl_presah – pro zábradlí)
  kinkLimit:1,              // největší zlom stoupání – konvexní (a v základním režimu i konkávní) [%] (Expert 0,5–2)
  kinkLimitConcave:2,kinkTol:0.1, // KROK 21: základní režim konkávní 2 %, tolerance 0,1 % (konvexní 1,1 %, konkávní 2,1 %) · KROK 13: největší konkávní (vydutý) zlom [%] – v režimu Expert zvlášť (0,5–5), jinak = kinkLimit
  exitEndShare:{'Märklin':'H0'}, // společné výjezdové sloupky → stejný sklon na konci výjezdu
  maxSpacingFromScale:{'Märklin':'H0'}, // měřítka přebírající vzdálenost sloupků
  spanUser:{}               // KROK 29: vlastní max. vzdálenost sloupků v režimu Expert [mm]
};

/* ---------- CSV ---------- */
function parseCSV(text){
  text=String(text).replace(/^﻿/,'');
  const rows=[];let row=[],cell='',q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(c==='"'){if(q&&text[i+1]==='"'){cell+='"';i++;}else q=!q;}
    else if(!q&&c===';'){row.push(cell);cell='';}
    else if(!q&&(c==='\n'||c==='\r')){row.push(cell);cell='';if(row.some(v=>v.trim()))rows.push(row);row=[];if(c==='\r'&&text[i+1]==='\n')i++;}
    else cell+=c;}
  if(q)throw Error(__kbL("Neuzavřené uvozovky v CSV."));
  row.push(cell);if(row.some(v=>v.trim()))rows.push(row);
  const head=rows.shift().map(h=>h.trim());
  return rows.map(r=>Object.fromEntries(head.map((h,i)=>[h,(r[i]??'').trim()])));
}
// Prázdná buňka = hodnota se neuplatní (null). 0 je skutečná hodnota.
const num=v=>{if(v==null||String(v).trim()==='')return null;const n=Number(String(v).replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:NaN;};
const cmToMm=v=>{const n=num(v);return n==null?null:n*10;};
const TYPE_ALIASES={ostatnisloupek:'sloupek_desky',ostatninapojovaci:'segment_napoj',ostatnispoj:'segment_spoj'};
const SEGMENT_TYPES=['segment_rov','segment_obl','segment_naj','segment_vyj','segment_spoj','segment_napoj'];

function readParts(text){
  const rows=parseCSV(text),parts=[],warnings=[];
  if(!rows.length||!('katalogove_cislo' in rows[0]))throw Error(__kbL("Soubor není databáze dílů (chybí katalogove_cislo)."));
  for(const r of rows){
    if(r.zobrazit!==undefined&&r.zobrazit!=='1')continue;   // sloupec zobrazit: jen řádky s 1
    const typ=TYPE_ALIASES[r.typ]||r.typ;
    const p={code:r.katalogove_cislo,typ,scale:r.sortiment||'',
      names:{cs:r.nazev_CZ,de:r.nazev_DE,en:r.nazev_EN,fr:r.nazev_FR,get loc(){return this[window.__kbLang?__kbLang():'cs']||this.cs;}},
      length:cmToMm(r.delka_cm),width:cmToMm(r.sirka_cm),height:cmToMm(r.vyska_cm),
      pack:num(r.kusu_v_baleni)??1,shape:r.tvar||'',lock:normLock(r.zakonceni),
      Rin:cmToMm(r.Rin),Rout:cmToMm(r.Rout),angle:num(r.uhel)};
    if(SEGMENT_TYPES.includes(typ)){
      if(!/^(U|A){1,2}$/.test(p.lock)&&!/^(U|A)-$/.test(p.lock)){warnings.push(__kbLT("{0}: chybí nebo je neplatné zakonceni",[p.code]));continue;}
      if(typ==='segment_obl'){
        if(!(p.Rin>0&&p.Rout>p.Rin&&p.angle>0)){warnings.push(__kbLT("{0}: oblouk bez platných Rin/Rout/uhel",[p.code]));continue;}
        if(p.width!=null&&Math.abs(p.width-(p.Rout-p.Rin))>0.5)warnings.push(__kbLT("{0}: šířka neodpovídá Rout − Rin",[p.code]));
        p.width=p.Rout-p.Rin;
        const tr=trackRadii(p.names.loc);
        p.tracks=tr&&checkTrackRadii(tr,p.Rin,p.Rout)?tr:[(p.Rin+p.Rout)/2];
        if(!tr||!checkTrackRadii(tr,p.Rin,p.Rout))warnings.push(__kbLT("{0}: poloměry kolejí z názvu nesouhlasí s Rin/Rout – použit střed segmentu",[p.code]));
      }else if(!(p.length>0&&p.width>0)){warnings.push(__kbLT("{0}: chybí délka nebo šířka",[p.code]));continue;}
      if(!(p.height>0)){warnings.push(__kbLT("{0}: chybí tloušťka",[p.code]));continue;}
    }
    // sortiment může být seznam měřítek (např. „H0, Märklin, TT“) – díl platí pro všechna; segment má jen jedno měřítko
    const scs=String(p.scale).split(/\s*[,;]\s*/).filter(Boolean);
    if(scs.length>1){if(SEGMENT_TYPES.includes(typ)){warnings.push(__kbLT("{0}: segment smí mít jen jedno měřítko ({1}) – použito {2}",[p.code,p.scale,scs[0]]));p.scale=scs[0];}
      else{if(parts.some(q=>q.code===p.code)){warnings.push(__kbLT("{0}: duplicitní katalogové číslo – řádek se ignoruje",[p.code]));continue;}
        for(const sc of scs)parts.push({...p,scale:sc});continue;}}
    // stejné katalogové číslo smí mít jen tentýž výrobek sdílený více měřítky (např. sloupky H0 a Märklin)
    const dup=parts.find(q=>q.code===p.code);
    if(dup){const same=['typ','length','width','height','Rin','Rout','angle','pack'].every(k=>dup[k]===p[k])&&dup.scale!==p.scale;
      if(!same)warnings.push(__kbLT("{0}: duplicitní katalogové číslo ({1} {2} / {3} {4}) s jinými údaji – řádek se ignoruje",[p.code,dup.typ,dup.scale||'–',p.typ,p.scale||'–']));
      if(!same)continue;}
    parts.push(p);
  }
  return {parts,warnings};
}
function trackRadii(name){
  const m=String(name||'').match(/R\s*=\s*(\d+(?:[.,]\d+)?)(?:\s*\/\s*(\d+(?:[.,]\d+)?))?/);
  return m?[m[1],m[2]].filter(Boolean).map(v=>Number(v.replace(',','.'))):null;
}
function checkTrackRadii(tr,rin,rout){
  if(tr.some(r=>r<=rin||r>=rout))return false;
  const c=tr.reduce((a,b)=>a+b,0)/tr.length;
  return Math.abs(c-(rin+rout)/2)<=0.1||tr.length===1&&Math.abs(c-(rin+rout)/2)<=0.1;
}
// Technické parametry měřítek z databáze Rondel (musí být shodné pro celé měřítko).
function readScaleParams(text){
  const rows=parseCSV(text),out={},warnings=[];
  if(!rows.length||!('h1' in rows[0]))throw Error(__kbL("Soubor není databáze Rondel (chybí h1)."));
  const keys=['h','h1','h2','Lnaj','Lvyj','Ts','Tn','sl_radial','sl_tecny','patka_tecna','patka_radial','patka_vyska','sl_presah','sl_krok_deg'];
  for(const r of rows){
    const s=r.sortiment;if(!s)continue;
    const p=Object.fromEntries(keys.map(k=>[k,num(r[k])]));
    const tr=trackRadii(r.nazev_CZ);if(tr){p.Rmin=Math.min(...tr);p.Rmax=Math.max(...tr);}
    if(out[s]&&tr){out[s].Rmin=Math.min(out[s].Rmin??Infinity,p.Rmin);out[s].Rmax=Math.max(out[s].Rmax??0,p.Rmax);}
    if(!out[s])out[s]=p;
    else for(const k of keys)if(out[s][k]!==p[k]){warnings.push(__kbLT("{0}: {1} se liší mezi Rondelami ({2} / {3})",[s,k,out[s][k],p[k]]));}
  }
  for(const p of Object.values(out)){p.step=p.h/12;p.exitStartGrade=2*p.h2/p.Lvyj*100;
    p.gmax=p.Rmin?p.h/(2*Math.PI*p.Rmin)*100:p.exitStartGrade;
    // výjezd: začíná nejvýš stoupáním nejstrmější koleje, zbytek převýšení dořeší sklon na konci (zlom do 1 %)
    p.exitE=Math.max(0,Math.min(SETTINGS.kinkLimit,p.exitStartGrade-p.gmax));p.exitS=p.exitStartGrade-p.exitE;
    p.najGrade=(p.h1-p.Tn)/p.Lnaj*100;}
  for(const [s,src] of Object.entries(SETTINGS.exitEndShare)){const p=out[s],q=out[src];if(p&&q){p.exitE=q.exitE;p.exitS=p.exitStartGrade-p.exitE;}}
  // katalog hotových Rondel (pro doporučení výrobku): základní kruh 1 / 1,5 otáčky, nástavbový kruh 1 otáčka
  const catalog=rows.filter(r=>r.sortiment&&r.katalogove_cislo).map(r=>{const n=String(r.nazev_CZ||''),m=/Rondela\s*([\d.,]+)\s*-/.exec(n);
    return {code:r.katalogove_cislo,scale:r.sortiment,name:n,Rin:num(r.Rin),Rout:num(r.Rout),tracks:/2-kolej/i.test(n)?2:1,turns:m?Number(m[1].replace(',','.')):null,ext:/nástavb/i.test(n)};}).filter(c=>c.turns&&c.Rin>0&&c.Rout>c.Rin);
  return {params:out,warnings,catalog};
}
function readPrices(text){
  const rows=parseCSV(text),map=new Map();
  if(!rows.length||!('cena_CZK' in rows[0]))throw Error(__kbL("Soubor není ceník (chybí cena_CZK)."));
  for(const r of rows){if(!r.katalogove_cislo)continue;map.set(r.katalogove_cislo.toUpperCase(),{CZK:num(r.cena_CZK),EUR:num(r.cena_EUR)});}
  return map;
}

/* ---------- vektory ---------- */
const rot=(x,y,a)=>{const c=Math.cos(a*D2R),s=Math.sin(a*D2R);return [x*c-y*s,x*s+y*c];};
const norm=a=>((a%360)+540)%360-180;
const leftNormal=h=>[Math.sin(h*D2R),-Math.cos(h*D2R)];

/* ---------- geometrie segmentu v lokálních souřadnicích ----------
   Začátek v (0,0), směr 0°. Oblouk bez převrácení zatáčí vlevo (na obrazovce
   proti směru hodinových ručiček); převrácení dílu obrací směr zatáčení. */
function localGeom(part,flipped,cut){
  if(cut){const L=(cut.l+cut.r)/2;return {L,at:x=>({x,y:0,h:0}),end:{x:L,y:0,h:0},turn:0,cut};}
  if(part.typ==='segment_obl'||part.typ==='bed_obl'){/* KROK 59: i obloukové podloží */
    const Rc=(part.Rin+part.Rout)/2,t=(flipped?1:-1)*part.angle;
    const L=Rc*part.angle*D2R;
    const at=s=>{const a=t*s/L,sign=Math.sign(t);const cy=sign*Rc;const [vx,vy]=rot(0,-cy,a);return {x:vx,y:cy+vy,h:a};};
    return {L,at,end:at(L),Rc,turn:t};
  }
  const L=part.length;
  return {L,at:s=>({x:s,y:0,h:0}),end:{x:L,y:0,h:0},turn:0};
}
/* zakonceni (end locks), krok 95: written without '-' (Excel-friendly): UA = start U, end A; U / A = only the end has a lock (start plain);
   AA, UU = same lock on both ends. The old notation with '-' (U-A, -U, A-A …) is still accepted when reading. */
function normLock(v){v=String(v??'').trim().toUpperCase();let a,b;
  if(v.includes('-')){[a,b]=v.split('-');a=a||'-';b=b||'-';}else if(v.length===1){a='-';b=v;}else if(v.length===2){a=v[0];b=v[1];}else return v;
  return a==='-'?(b==='-'?'':b):(b==='-'?a+'-':a+b);}
function locks(part){const v=part.lock||'';if(v.includes('-')){const [a,b]=v.split('-');return {s:a||'-',e:b||'-'};}
  return v.length===1?{s:'-',e:v}:{s:v[0]||'-',e:v[1]||'-'};}
const compatible=(a,b)=>(a==='A'&&b==='U')||(a==='U'&&b==='A');

/* ---------- scéna ----------
   seg = {id, code, flipped, att|null, x,y,h (jen kořen), z (kořen: horní plocha
          na začátku; u nájezdu horní plocha podkladu), grade, posts, glued,
          jointPosts (sloupky do spojů), jpGrade (stoupání nastavené sloupky do spojů),
          vt (náklon výjezdu), cut, board, sname (název sestavy), ownRondela}
   att = {to, toPort:'s'|'e', my:'s'|'e', side:-1|0|1}
   box = {id, x, y, w, d, top, thick, shim}
   breaks = [[a,b], …] místa rozdělení sestav (spoj dílů a–b) */
function createScene(){return {boxes:[],segs:[],nextId:1,scale:'H0'};}

// Automatický náklon výjezdu vt [%] pro stoupání sousedů na začátku (nbS) a na konci (nbE), obojí ve směru výjezdu:
// co nejmenší tak, aby zlom na obou koncích byl do limitu; přednostně náklon, při kterém výjezd stoupá přesně
// o celé hladiny sloupků (dráha za ním pak leží na hladině).
function exitAutoTilt(P,L,nbS,nbE){const lim=SETTINGS.kinkLimit;
  const lo=Math.max(nbS-lim-P.exitS,nbE-lim-P.exitE),hi=Math.min(nbS+lim-P.exitS,nbE+lim-P.exitE,SETTINGS.maxGrade-P.exitS);
  const lv=[1,2,0].map(k=>100*(k*P.step-P.h2)/L).filter(d=>d>=lo-1e-9&&d<=hi+1e-9).sort((a,b)=>Math.abs(a)-Math.abs(b));
  return lv.length?lv[0]:lo<=hi?Math.max(lo,Math.min(hi,0)):(lo+hi)/2;}
function layout(scene,partsByCode,params){
  const byId=new Map(scene.segs.map(s=>[s.id,s])),pose=new Map(),busy=new Set();
  const P0=params[scene.scale]||{};
  function portPose(s,port){const g=pose.get(s.id);if(!g)return null;return port==='s'?g.ps:g.pe;}
  function compute(s){
    if(pose.has(s.id))return pose.get(s.id);
    if(busy.has(s.id))return null;busy.add(s.id);
    // PATRO: propojená kopie dílu spodní sestavy – leží přesně nad ním o dz (celý počet SR), sleduje jeho polohu i sklon
    if(s.link){const src=byId.get(s.link.src),gp=src&&compute(src);if(!gp){busy.delete(s.id);return null;}const dz=s.link.dz||0;
      const res={...gp,s,zs:gp.zs+dz,ze:gp.ze+dz,prof:gp.prof?(x0=>gp.prof(x0)+dz):null,rondela:null,link:{src:src.id,dz,n:s.link.n},
        ps:{...gp.ps,seg:s.id,z:gp.ps.z+dz},pe:{...gp.pe,seg:s.id,z:gp.pe.z+dz},
        plate:gp.plate?{...gp.plate,z:gp.plate.z.map(v=>v+dz)}:null,pf:gp.pf?{...gp.pf,seg:s.id,z:gp.pf.z+dz}:null};
      pose.set(s.id,res);busy.delete(s.id);return res;}
    const part=partsByCode.get(s.code);if(!part){busy.delete(s.id);return null;}
    const P=params[part.scale]||P0;  // parametry měřítka dílu (scéna může mít díly více měřítek)
    const g=localGeom(part,s.flipped,s.cut);let x,y,h,zs,ze;
    const naj=part.typ==='segment_naj',vyj=part.typ==='segment_vyj';
    // T = stoupání ve směru od pevného bodu (kořene) [%]; fwd = díl procházíme od začátku ke konci
    let T,fwd=true;
    if(!s.att||!byId.get(s.att.to)){T=s.grade??0;}
    else{const gp=compute(byId.get(s.att.to));fwd=s.att.my==='s';T=s.grade??(gp?inherit(gp,s.att.toPort):0);}
    const G=fwd?T:-T;  // stoupání od začátku ke konci dílu
    // výjezd: pevný díl (stálý poloměr zakřivení) – lze jen naklonit o vt [%]: stoupání na začátku i na konci se změní o stejnou hodnotu.
    // Bez zadání se náklon volí sám: co nejmenší tak, aby zlom na začátku i na konci výjezdu byl do 1 % (konvexní i konkávní).
    let vt=0,vAuto=false,rondela=null;
    if(vyj){if(s.vt!=null)vt=s.vt;else if(s.vs!=null)vt=s.vs-(P.exitS??0);
      else{vAuto=true;const xp=fwd?'e':'s',nx=scene.segs.find(q=>q.att&&q.att.to===s.id&&q.att.toPort===xp);
        // stoupání sousedů v lokálním směru dílu (začátek → konec); díl za výjezdem bez zadání: vodorovně nahoře, výchozí klesání dole
        const gN=nx&&nx.grade!=null?nx.grade:(nx?(fwd?0:-SETTINGS.defaultGrade):(fwd?0:-T));
        vt=exitAutoTilt(P,g.L,fwd?T:-gN,fwd?gN:-T);
        // hotová Rondela: výjezd zůstává na místě z výrobku (bez náklonu), pokud to zlomy s díly kolem dovolí – nesou ho výjezdové sloupky
        if(s.ron&&fwd&&nx){const nbS=T,nbE=gN,lim=SETTINGS.kinkLimit,lo=Math.max(nbS-lim-P.exitS,nbE-lim-P.exitE),hi=Math.min(nbS+lim-P.exitS,nbE+lim-P.exitE,SETTINGS.maxGrade-P.exitS);
          if(lo<=1e-9&&hi>=-1e-9){const r=rondelaExit(s);if(r&&!r.bad){rondela=r;vt=0;}}}
        // výjezd rondely: za výjezdem nic, před ním oblouky stejného poloměru a směru celkem 360°, 540°, 720° …
        // a začátek výjezdu ve výšce nájezd + celé půlotáčky nad deskou → výjezd se nenaklání, nesou ho výjezdové sloupky
        if(fwd&&!nx){const r=rondelaExit(s);if(r){rondela=r;if(!r.bad)vt=0;}}}}
    const vS=vyj?(P.exitS??0)+vt:0,vE=vyj?(P.exitE??0)+vt:0,vMod=vyj&&Math.abs(vt)>1e-9;
    const rise=naj?(P.h1??0)-part.height:vyj?g.L*(vS+vE)/200:G*g.L/100;
    if(!s.att||!byId.get(s.att.to)){
      x=s.x;y=s.y;h=s.h;
      zs=naj?s.z+part.height:s.z;ze=zs+rise;
    }else{
      const tgt=byId.get(s.att.to);const tp=portPose(tgt,s.att.toPort);
      if(!tp){busy.delete(s.id);return null;}
      const tpart=partsByCode.get(tgt.code);
      const off=(s.att.side||0)*((tpart?.width||0)-part.width)/2;const [nx,ny]=leftNormal(tp.out);
      const px=tp.x+nx*off,py=tp.y+ny*off;
      if(s.att.my==='s'){h=tp.out;x=px;y=py;zs=tp.z;ze=zs+rise;}
      else{h=tp.out+180-g.end.h;const [ex,ey]=rot(g.end.x,g.end.y,h);x=px-ex;y=py-ey;ze=tp.z;zs=ze-rise;}
    }
    // podélný profil a stoupání na koncích (ve směru začátek → konec dílu)
    let prof=null,gS=G,gE=G;
    if(naj){gS=gE=rise/g.L*100;}
    else if(vyj){const e=vE/100,sg=2*rise/g.L-e,L=g.L;prof=x0=>{const t=Math.max(0,Math.min(1,x0/L));return zs+L*(sg*t-(sg-e)*t*t/2);};gS=sg*100;gE=e*100;}
    const toW=(lx,ly)=>{const [a,b]=rot(lx,ly,h);return [x+a,y+b];};
    const [exw,eyw]=toW(g.end.x,g.end.y);
    const lk=locks(part);if(s.cut&&s.cut.edge){if(s.cut.fwd)lk.e='-';else lk.s='-';}
    const res={s,part,g,x,y,h,zs,ze,toW,T,fwd,G,gS,gE,prof,rise,vMod,vt,vAuto,rondela,
      ps:{seg:s.id,port:'s',x,y,out:norm(h+180),dir:h,z:zs,lock:lk.s,width:part.width,scale:part.scale},
      pe:{seg:s.id,port:'e',x:exw,y:eyw,out:norm(h+g.end.h),dir:norm(h+g.end.h),z:ze,lock:lk.e,width:part.width,scale:part.scale}};
    // KROK 31: díl s tvarem z DXF – deska (obrys + výška bodů podle hlavní trasy) a odbočka (volný konec, vždy vodorovná hrana)
    if(part.dxf&&!s.cut){const D=part.dxf,fl=s.flipped?-1:1;
      res.plate={poly:D.poly.map(([px,py])=>toW(px,fl*py)),z:D.sPar.map(t=>zAt(res,t)),tris:D.tris};
      if(D.free){const F=D.free,[fx,fy]=toW(F.x,fl*F.y),o=norm(h+fl*F.h);res.pf={seg:s.id,port:'f',x:fx,y:fy,out:o,dir:o,z:zAt(res,F.s),lock:F.lock,width:F.w,scale:part.scale};}}
    pose.set(s.id,res);busy.delete(s.id);return res;
  }
  function rondelaExit(s){
    const P=params[partsByCode.get(s.code)?.scale]||P0;if(!P.h||!s.att)return null;
    const tgt=byId.get(s.att.to),tp=tgt&&portPose(tgt,s.att.toPort);if(!tp)return null;
    let sum=0,Rc=null,cur=tgt,n=0;
    while(cur){const g=pose.get(cur.id);if(!g||g.part.typ!=='segment_obl')break;
      const t=g.g.turn*(g.fwd?1:-1);if(sum&&Math.sign(t)!==Math.sign(sum))break;if(Rc!=null&&Math.abs(g.g.Rc-Rc)>1)break;
      Rc=g.g.Rc;sum+=t;n++;if(Math.abs(sum)>=360*20)break;cur=cur.att?byId.get(cur.att.to):null;}
    const A=Math.abs(sum),k=Math.round(A/180);if(!n||k<2||Math.abs(A-k*180)>1)return null;
    const b=boxUnder(scene,[[tp.x,tp.y]],tp.z);if(!b)return {turns:k/2,bad:__kbL("pod začátkem výjezdu není základní deska")};
    const H=tp.z-b.top,m=Math.round((H-P.h1)/(P.h/2));
    if(m<2||Math.abs(H-P.h1-m*P.h/2)>SETTINGS.heightTolerance)return {turns:k/2,bad:__kbLT("začátek výjezdu je {0} cm nad základní deskou, výjezdové sloupky potřebují nájezd + celé půlotáčky ({1} cm)",[(H/10).toFixed(2).replace('.',__kbDec()),((P.h1+Math.max(2,m)*P.h/2)/10).toFixed(2).replace('.',__kbDec())])};
    return {turns:k/2,m,box:b};
  }
  // stoupání předávané dalšímu dílu přes port p dílu gp (ve směru od kořene)
  function inherit(gp,p){
    const exitPort=gp.fwd?'e':'s',typ=gp.part.typ;
    if(typ==='segment_naj')return 0;                       // za nájezdem vodorovně (pokud není zadáno jinak)
    if(typ==='segment_vyj')return p===exitPort&&gp.fwd?0:-SETTINGS.defaultGrade; // za výjezdem vodorovně; dolů výchozí klesání
    return p===exitPort?gp.T:-gp.T;
  }
  scene.segs.forEach(compute);
  return pose;
}
// Obrys segmentu (půdorys) jako konvexní díly + celý obrys pro kreslení.
function outline(gm,steps){
  if(gm.g.cut){const {toW,part}=gm,W=part.width/2,c=gm.g.cut;
    // napojovací segment zkrácený / zkosený: levá hrana délky l, pravá r (od začátku u desky)
    // napojovací díl: začátek (s) u desky, konec (e) ve spoji s dráhou – spoj je kolmý, šikmá je hrana u desky
    const L=(c.l+c.r)/2,left=c.fwd?[toW(0,-W),toW(c.l,-W)]:[toW(L-c.l,-W),toW(L,-W)],right=c.fwd?[toW(0,W),toW(c.r,W)]:[toW(L-c.r,W),toW(L,W)];
    const poly=[left[0],left[1],right[1],right[0]];return {poly,pieces:[poly],left,right};}
  const {g,part,toW}=gm,W=part.width/2,n=Math.max(1,steps??(part.typ==='segment_obl'?Math.ceil(part.angle/5):part.typ==='segment_vyj'?12:1));
  const left=[],right=[];
  for(let i=0;i<=n;i++){const p=g.at(g.L*i/n);const [nx,ny]=leftNormal(p.h);left.push(toW(p.x+nx*W,p.y+ny*W));right.push(toW(p.x-nx*W,p.y-ny*W));}
  const pieces=[];for(let i=0;i<n;i++)pieces.push([left[i],left[i+1],right[i+1],right[i]]);
  if(gm.plate)return {poly:gm.plate.poly,pieces,left,right:right.reverse(),plate:gm.plate}; // KROK 31: obrys z DXF
  return {poly:[...left,...right.reverse()],pieces,left,right:right.reverse()};
}
/* ---------- KROK 31: tvar dílu z DXF (data/shapes/<katalogové číslo>.dxf) ----------
   Obrys = největší uzavřený obrys v souboru (vše ostatní – texty, písmena v křivkách, šipky – se ignoruje).
   Konce = rovné hrany obrysu s délkou šířky 1- nebo 2kolejného dílu daného měřítka.
   Hlavní díl dole: levý konec výstupky (A), pravý otvory (U); třetí (nejvýše položený) konec = odbočka, volný konec s výstupky.
   Díl se chová jako rovný / obloukový segment podle katalogu (délka, Rin/Rout/úhel); DXF dává obrys a odbočku. */
const fmt1=v=>(+v).toFixed(1).replace('.',__kbDec());
function dxfBulgePts(a,b,bu){const s=(1/bu-bu)/2,cx=(a[0]+b[0])/2-s*(b[1]-a[1])/2,cy=(a[1]+b[1])/2+s*(b[0]-a[0])/2,r=Math.hypot(a[0]-cx,a[1]-cy),a0=Math.atan2(a[1]-cy,a[0]-cx),sw=4*Math.atan(bu),n=Math.max(4,Math.ceil(Math.abs(sw)/(3*D2R))),out=[];
  for(let k=0;k<=n;k++){const t=a0+sw*k/n;out.push([cx+r*Math.cos(t),cy+r*Math.sin(t)]);}out[0]=[a[0],a[1]];out[n]=[b[0],b[1]];return out;}
function dxfSpline(deg,knots,ctrl,wts){const n=ctrl.length-1,p=deg;if(n<p||knots.length!==n+p+2)return ctrl.slice();
  const t0=knots[p],t1=knots[n+1],N=Math.max(8,ctrl.length*6),out=[];
  const pt=t=>{let k=p;while(k<n&&t>=knots[k+1])k++;const d=[];for(let j=0;j<=p;j++){const c=ctrl[k-p+j],w=wts?wts[k-p+j]:1;d.push([c[0]*w,c[1]*w,w]);}
    for(let r=1;r<=p;r++)for(let j=p;j>=r;j--){const i=k-p+j,den=knots[i+p-r+1]-knots[i],a=den?(t-knots[i])/den:0;d[j]=[(1-a)*d[j-1][0]+a*d[j][0],(1-a)*d[j-1][1]+a*d[j][1],(1-a)*d[j-1][2]+a*d[j][2]];}
    return [d[p][0]/d[p][2],d[p][1]/d[p][2]];};
  for(let i=0;i<=N;i++)out.push(pt(t0+(t1-t0)*i/N));out[0]=ctrl[0].slice();out[N]=ctrl[n].slice();return out;}
function dxfShape(text){
  const L=String(text).replace(/^﻿/,'').split(/\r\n|\r|\n/),P=[];
  for(let i=0;i+1<L.length;i+=2)P.push([parseInt(L[i].trim(),10),L[i+1].trim()]);
  let i=P.findIndex(([c,v],k)=>c===2&&v==='ENTITIES'&&k>0&&P[k-1][0]===0&&P[k-1][1]==='SECTION');
  if(i<0)throw Error(__kbL("DXF bez sekce ENTITIES"));
  const ents=[];let cur=null;
  for(i++;i<P.length;i++){const [c,v]=P[i];if(c===0){if(cur)ents.push(cur);if(v==='ENDSEC')break;cur={t:v,g:[]};}else if(cur)cur.g.push([c,v]);}
  const curves=[],f=v=>parseFloat(v);
  const straightOf=pts=>{const a=pts[0],b=pts[pts.length-1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)return false;
    return pts.every(q=>Math.abs((q[0]-a[0])*(b[1]-a[1])-(q[1]-a[1])*(b[0]-a[0]))/L<0.05);};
  for(const e of ents){const g=e.g,get=c=>{const q=g.find(x=>x[0]===c);return q?f(q[1]):null;};
    if(e.t==='LINE')curves.push({pts:[[get(10),get(20)],[get(11),get(21)]],straight:true});
    else if(e.t==='ARC'||e.t==='CIRCLE'){const cx=get(10),cy=get(20),r=get(40);let a0=e.t==='ARC'?get(50):0,a1=e.t==='ARC'?get(51):360;if(a1<=a0)a1+=360;
      const n=Math.max(8,Math.ceil((a1-a0)/3)),pts=[];for(let k=0;k<=n;k++){const a=(a0+(a1-a0)*k/n)*D2R;pts.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);}
      curves.push({pts,closed:e.t==='CIRCLE'});}
    else if(e.t==='LWPOLYLINE'){const v=[];for(const [c,val] of g){if(c===10)v.push([f(val),0,0]);else if(c===20&&v.length)v[v.length-1][1]=f(val);else if(c===42&&v.length)v[v.length-1][2]=f(val);}
      const closed=(get(70)|0)&1,n=v.length;for(let k=0;k<(closed?n:n-1);k++){const a=v[k],b=v[(k+1)%n];
        if(Math.abs(a[2])<1e-9)curves.push({pts:[[a[0],a[1]],[b[0],b[1]]],straight:true});else curves.push({pts:dxfBulgePts(a,b,a[2])});}}
    else if(e.t==='SPLINE'){const deg=get(71)|0,knots=g.filter(x=>x[0]===40).map(x=>f(x[1])),wt=g.filter(x=>x[0]===41).map(x=>f(x[1])),ctrl=[],fit=[];
      for(const [c,val] of g){if(c===10)ctrl.push([f(val),0]);else if(c===20&&ctrl.length)ctrl[ctrl.length-1][1]=f(val);else if(c===11)fit.push([f(val),0]);else if(c===21&&fit.length)fit[fit.length-1][1]=f(val);}
      const base=ctrl.length?ctrl:fit;if(base.length<2)continue;
      const st=straightOf(base),pts=st?[base[0],base[base.length-1]]:(ctrl.length?dxfSpline(deg,knots,ctrl,wt.length===ctrl.length?wt:null):fit);
      curves.push({pts,straight:st,closed:!!((get(70)|0)&1)});}
  }
  // spojení křivek do uzavřených obrysů (tolerance 0,5 mm)
  const TOL=0.5,d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),loops=[],used=new Array(curves.length).fill(false);
  // volně visící kusy (např. zdvojená krátká čára) se před spojováním odstraní
  for(let changed=true;changed;){changed=false;const open=curves.map((c,k)=>k).filter(k=>!used[k]&&!curves[k].closed);
    const deg=q=>open.reduce((n,k)=>n+(d(curves[k].pts[0],q)<=TOL)+(d(curves[k].pts.at(-1),q)<=TOL),0);
    for(const k of open){const c=curves[k];if(deg(c.pts[0])<2||deg(c.pts.at(-1))<2){used[k]=true;changed=true;}}}
  curves.forEach((c,k)=>{if(c.closed){used[k]=true;loops.push([{...c}]);}});
  for(let k=0;k<curves.length;k++){if(used[k])continue;used[k]=true;const loop=[{...curves[k]}];
    for(let guard=0;guard<curves.length;guard++){const end=loop[loop.length-1].pts.at(-1);if(d(end,loop[0].pts[0])<=TOL&&loop.length>1)break;
      let found=-1,rev=false;for(let j=0;j<curves.length;j++){if(used[j])continue;if(d(curves[j].pts[0],end)<=TOL){found=j;break;}if(d(curves[j].pts.at(-1),end)<=TOL){found=j;rev=true;break;}}
      if(found<0)break;used[found]=true;const c=curves[found];loop.push({...c,pts:rev?c.pts.slice().reverse():c.pts});}
    const end=loop[loop.length-1].pts.at(-1);if(d(end,loop[0].pts[0])<=TOL)loops.push(loop);}
  const polyOf=loop=>{const out=[];for(const c of loop)for(const q of c.pts){if(!out.length||d(out[out.length-1],q)>1e-6)out.push(q);}if(out.length>1&&d(out[0],out[out.length-1])<=TOL)out.pop();return out;};
  const area=pl=>{let s=0;for(let k=0;k<pl.length;k++){const a=pl[k],b=pl[(k+1)%pl.length];s+=a[0]*b[1]-b[0]*a[1];}return s/2;};
  let best=null;for(const lp of loops){const pl=polyOf(lp),A=Math.abs(area(pl));if(pl.length>=3&&(!best||A>best.A))best={lp,pl,A};}
  if(!best)throw Error(__kbL("DXF neobsahuje uzavřený obrys"));
  // rovné hrany obrysu (navazující rovné úseky ve stejném směru se slučují)
  const edges=[];for(const c of best.lp){if(!c.straight)continue;const a=c.pts[0],b=c.pts.at(-1),last=edges[edges.length-1];
    if(last&&d(last.b,a)<=TOL){const u1=Math.atan2(last.b[1]-last.a[1],last.b[0]-last.a[0]),u2=Math.atan2(b[1]-a[1],b[0]-a[0]);if(Math.abs(norm((u1-u2)/D2R))<0.2){last.b=b;continue;}}
    edges.push({a,b});}
  edges.forEach(e=>{e.len=d(e.a,e.b);e.m=[(e.a[0]+e.b[0])/2,(e.a[1]+e.b[1])/2];});
  return {poly:best.pl,edges};
}
function pointInPoly(pt,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>pt[1])!==(yj>pt[1])&&pt[0]<(xj-xi)*(pt[1]-yi)/(yj-yi)+xi)c=!c;}return c;}
// trojúhelníky mnohoúhelníku (ořezávání uší) – pro 3D a kolize desky dílu
function triangulate(poly){const n=poly.length,idx=[...Array(n).keys()],out=[];let A=0;for(let k=0;k<n;k++){const a=poly[k],b=poly[(k+1)%n];A+=a[0]*b[1]-b[0]*a[1];}const ccw=A>0;
  const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const inTri=(p,a,b,c)=>{const d1=cross(a,b,p),d2=cross(b,c,p),d3=cross(c,a,p);return ccw?d1>=-1e-9&&d2>=-1e-9&&d3>=-1e-9:d1<=1e-9&&d2<=1e-9&&d3<=1e-9;};
  let guard=0;while(idx.length>3&&guard++<n*n){let cut=false;
    for(let k=0;k<idx.length;k++){const i0=idx[(k+idx.length-1)%idx.length],i1=idx[k],i2=idx[(k+1)%idx.length],a=poly[i0],b=poly[i1],c=poly[i2],cr=cross(a,b,c);
      if(ccw?cr<=1e-9:cr>=-1e-9)continue;if(idx.some(j=>j!==i0&&j!==i1&&j!==i2&&inTri(poly[j],a,b,c)))continue;out.push([i0,i1,i2]);idx.splice(k,1);cut=true;break;}
    if(!cut)break;}
  if(idx.length===3)out.push([idx[0],idx[1],idx[2]]);return out;}
// napasování DXF na geometrii dílu z katalogu (lokální souřadnice: začátek s v [0,0] směrem +x, konec e v g.end)
function attachDxf(part,shape,widths,ref){/* KROK 56: ref = segment odbočky s připojeným tvarem – podloží se natočí stejně (konce i strana odbočky) */
  const W=[...new Set(widths)].filter(w=>w>0),ends=shape.edges.filter(e=>W.some(w=>Math.abs(e.len-w)<=0.6));
  if(ends.length<2||ends.length>3)return {error:__kbLT("v obrysu nalezeno {0} konců (rovné hrany šířky dílu), očekávány 2 nebo 3",[ends.length])};
  const byY=ends.slice().sort((a,b)=>a.m[1]-b.m[1]),free=ends.length===3?byY[2]:null,main=byY.slice(0,2).sort((a,b)=>a.m[0]-b.m[0]);
  const typeOf=new Map([[main[0],'A'],[main[1],'U']]);
  // KROK 32: konce vlevo ve výkresu mají výstupky, vpravo otvory – platí i pro odbočku (zrcadlový díl má odbočku vpravo s otvory)
  if(free)typeOf.set(free,free.m[0]<(main[0].m[0]+main[1].m[0])/2?'A':'U');
  const lk=locks(part),sEnd=main.find(e=>typeOf.get(e)===lk.s)||main[1],eEnd=main.find(e=>e!==sEnd);
  const inward=e=>{const dx=(e.b[0]-e.a[0])/e.len,dy=(e.b[1]-e.a[1])/e.len;let n=[-dy,dx];if(!pointInPoly([e.m[0]+n[0]*2,e.m[1]+n[1]*2],shape.poly))n=[dy,-dx];return n;};
  const g=localGeom(part,false,null);
  const mk=(mir,sE)=>{const nS=inward(sE),M=q=>mir?[q[0],-q[1]]:q,ms=M(sE.m),ns=M(nS),th=-Math.atan2(ns[1],ns[0]),c=Math.cos(th),s=Math.sin(th);
    return q=>{const p=M(q),x=p[0]-ms[0],y=p[1]-ms[1];return [x*c-y*s,x*s+y*c];};};
  const rf=ref?.dxf?.free;let best=null;
  for(const [sE,eE] of ref?[[main[0],main[1]],[main[1],main[0]]]:[[sEnd,eEnd]])for(const mir of [false,true]){const T=mk(mir,sE),pe=T(eE.m);let err=Math.hypot(pe[0]-g.end.x,pe[1]-g.end.y);const fitErr=err;
    if(ref){if(free&&rf){const fm=T(free.m);err+=Math.hypot(fm[0]-rf.x,fm[1]-rf.y);}else if(!free!==!rf)err+=1e6;}
    if(!best||err<best.err-1e-6)best={T,err,mir,fitErr};}
  if(ref)best.err=best.fitErr;
  const T=best.T,poly=shape.poly.map(T);
  // parametr hlavní trasy pro bod (nejbližší místo na trase) – výška bodu desky
  const N=240,smp=[];for(let k=0;k<=N;k++){const q=g.at(g.L*k/N);smp.push([q.x,q.y,g.L*k/N]);}
  const par=q=>{let bi=0,bd=Infinity;for(let k=0;k<=N;k++){const dd=Math.hypot(smp[k][0]-q[0],smp[k][1]-q[1]);if(dd<bd){bd=dd;bi=k;}}return smp[bi][2];};
  let F=null;if(free){const m=T(free.m),n0=inward(free),tip=T([free.m[0]-n0[0],free.m[1]-n0[1]]),h=Math.atan2(tip[1]-m[1],tip[0]-m[0])/D2R;F={x:m[0],y:m[1],h,w:free.len,lock:typeOf.get(free),s:par(m)};}
  part.dxf={poly,sPar:poly.map(par),tris:triangulate(poly),free:F,err:best.err};
  return {ok:true,err:best.err};
}
function zAt(gm,s){return gm.prof?gm.prof(s):gm.zs+(gm.ze-gm.zs)*(gm.g.L?s/gm.g.L:0);}

// Spojení a volné konce. Port je obsazený připojením (att) nebo geometrickou shodou.
function connections(scene,pose){
  const ports=[];for(const gm of pose.values())ports.push(gm.ps,gm.pe);
  const used=new Map();
  for(const s of scene.segs)if(s.att&&pose.has(s.att.to)){used.set(s.att.to+':'+s.att.toPort,s.id+':'+s.att.my);used.set(s.id+':'+s.att.my,s.att.to+':'+s.att.toPort);}
  for(let i=0;i<ports.length;i++)for(let j=i+1;j<ports.length;j++){const a=ports[i],b=ports[j];
    if(a.seg===b.seg||a.scale!==b.scale)continue;const ka=a.seg+':'+a.port,kb=b.seg+':'+b.port;if(used.has(ka)||used.has(kb))continue;
    if(Math.abs(norm(a.out-b.out-180))>SETTINGS.closureAngle)continue;
    const dx=b.x-a.x,dy=b.y-a.y,[nx,ny]=leftNormal(a.out),along=Math.abs(dx*Math.cos(a.out*D2R)+dy*Math.sin(a.out*D2R)),lat=Math.abs(dx*nx+dy*ny);
    if(along<=SETTINGS.closureTolerance&&lat<=Math.abs(a.width-b.width)/2+SETTINGS.closureTolerance&&Math.abs(a.z-b.z)<=SETTINGS.closureTolerance&&compatible(a.lock,b.lock)){used.set(ka,kb);used.set(kb,ka);}
  }
  // KROK 31: odbočka dílu z DXF – volný konec mimo řetězec sestavy; díl na ní položený se nespojuje, jen se kontroluje navázání
  const freeF=[],onF=new Set();
  for(const gm of pose.values()){const f=gm.pf;if(!f)continue;f.joined=null;
    for(const b of ports){if(b.seg===f.seg||b.scale!==f.scale)continue;if(Math.abs(norm(f.out-b.out-180))>SETTINGS.closureAngle)continue;
      const dx=b.x-f.x,dy=b.y-f.y,[nx,ny]=leftNormal(f.out),along=Math.abs(dx*Math.cos(f.out*D2R)+dy*Math.sin(f.out*D2R)),lat=Math.abs(dx*nx+dy*ny);
      if(along<=SETTINGS.closureTolerance&&lat<=Math.abs(f.width-b.width)/2+SETTINGS.closureTolerance&&Math.abs(f.z-b.z)<=SETTINGS.closureTolerance&&compatible(f.lock,b.lock)){f.joined=b.seg;onF.add(b.seg+':'+b.port);break;}}
    if(!f.joined)freeF.push(f);}
  const free=ports.filter(p=>!used.has(p.seg+':'+p.port)&&!onF.has(p.seg+':'+p.port)&&p.lock!=='-');
  return {used,free,ports,freeF};
}
// Úseky = souvislé řetězce segmentů; vrací seřazené řetězce.
function sections(scene,pose,conn){
  const adj=new Map(scene.segs.map(s=>[s.id,[]]));
  // rozdělení sestavy ve spoji (scene.breaks): díly zůstávají spojené (výška, stoupání), ale sloupky se počítají zvlášť
  const brk=new Set((scene.breaks||[]).flatMap(([a,b])=>[a+'-'+b,b+'-'+a]));
  for(const [ka,kb] of conn.used){const [a,pa]=ka.split(':'),[b,pb]=kb.split(':');if(brk.has(a+'-'+b))continue;adj.get(+a)?.push({id:+b,myPort:pa,otherPort:pb});}
  const seen=new Set(),out=[];
  for(const s of scene.segs){if(seen.has(s.id)||!pose.has(s.id))continue;
    const comp=[];const st=[s.id];while(st.length){const id=st.pop();if(seen.has(id))continue;seen.add(id);comp.push(id);for(const n of adj.get(id)||[])st.push(n.id);}
    const cs=new Set(comp),byId=id=>scene.segs.find(x=>x.id===id);
    // kořen: díl bez připojení, u oddělené části díl připojený k jiné sestavě (navazuje na místo rozdělení)
    const root=comp.map(byId).find(x=>!x.att)?.id??comp.map(byId).find(x=>x.att&&!cs.has(x.att.to))?.id??comp[0];
    const split=comp.some(id=>brk.size&&[...brk].some(k=>k.startsWith(id+'-')));
    let start=(split&&(adj.get(root)||[]).length<2?root:null)??comp.find(id=>(adj.get(id)||[]).length<2)??comp[0];
    const loop=comp.every(id=>(adj.get(id)||[]).length===2);
    // průchod řetězcem: pro každý segment zjistíme, kterým portem do něj vstupujeme
    const chain=[];let prev=null,cur=start,entry=null;const vis=new Set();
    if((adj.get(start)||[]).length===1)entry=(adj.get(start)[0].myPort==='s')?'e':'s';else entry='s';
    while(cur!=null&&!vis.has(cur)){vis.add(cur);chain.push({id:cur,entry});
      const nexts=(adj.get(cur)||[]).filter(n=>n.id!==prev&&!vis.has(n.id)&&n.myPort!==entry);
      const nx=nexts[0];if(!nx)break;prev=cur;cur=nx.id;entry=nx.otherPort;}
    out.push({ids:comp,chain,loop,root,split});
  }
  return out;
}

/* ---------- doporučení hotové Rondely ---------- */
// Sestava začínající nájezdem, za nímž oblouky jednoho poloměru a směru uzavřou aspoň celý kruh, odpovídá hotové Rondele.
// Vrací odpovídající katalogová čísla (základní kruh + nástavby) nebo null.
function rondelaMatch(sec,pose,catalog){
  if(!catalog?.length||sec.loop||sec.chain.length<3)return null;
  // řetězec od nájezdu (pořadí řetězce jinak závisí na pořadí stavby)
  let chain=sec.chain;if(pose.get(chain[chain.length-1].id)?.part.typ==='segment_naj')chain=[...chain].reverse().map(c=>({...c,entry:c.entry==='s'?'e':'s'}));
  if(pose.get(chain[0].id)?.part.typ!=='segment_naj')return null;
  let sum=0,first=null,n=0;
  for(let i=1;i<chain.length;i++){const c=chain[i],g=pose.get(c.id);if(g?.part.typ!=='segment_obl')break;
    if(first&&(Math.abs(g.g.Rc-first.g.Rc)>1||g.part.width!==first.part.width))break;const t=g.g.turn*(c.entry==='s'?1:-1);if(sum&&Math.sign(t)!==Math.sign(sum))break;first=first||g;sum+=t;n++;}
  const A=Math.abs(sum);if(!first||A<359)return null;
  const rin=first.part.Rin,rout=first.part.Rout,tr=trackCount(first.part);
  const fit=catalog.filter(c=>c.scale===first.part.scale&&c.tracks===tr&&Math.abs(c.Rin-rin)<=1.5&&Math.abs(c.Rout-rout)<=1.5);if(!fit.length)return null;
  const turns=Math.floor(A/180+0.01)/2,half=turns%1>0.25,base=fit.find(c=>!c.ext&&c.turns===(half?1.5:1)),ext=fit.find(c=>c.ext);
  const nExt=Math.round(turns-(half?1.5:1));if(!base||(nExt>0&&!ext))return null;
  // co následuje za kruhem: nic, výjezd, nebo jiný díl (pak lze sestavu za kruhem rozdělit)
  const lastArc=chain[n].id,nextC=chain[n+1],nextTyp=nextC?pose.get(nextC.id)?.part.typ:null;
  return {turns,base,ext:nExt>0?ext:null,nExt,arcs:n,hand:sum>0?1:-1,radii:first.part.tracks,tracks:tr,scale:first.part.scale,lastArc,next:nextC?.id??null,nextTyp};
}

// KÓD RONDELY pro konfigurátor Rondel: RON1-<základ>-N<nástavby>-<P|L>-<kontrolní znak>
// P = stoupá po směru hodinových ručiček (↻, v konfigurátoru hand 1), L = proti směru (↺, hand −1).
// Kontrolní znak: Σ (pořadí · kód znaku) mod 36 nad textem před ním (velká písmena, bez mezer).
const RON_ALPHA='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function rondelaCheck(body){let t=0;for(let i=0;i<body.length;i++)t+=(i+1)*body.charCodeAt(i);return RON_ALPHA[t%36];}
function rondelaCode(baseCode,nExt,hand){const body=`RON1-${String(baseCode).toUpperCase()}-N${nExt}-${hand>0?'P':'L'}`;return body+'-'+rondelaCheck(body);}

/* ---------- sloupky ---------- */
function maxSpacingDefault(parts,scale){
  const sc=SETTINGS.maxSpacingFromScale[scale]||scale;
  const L=(parts||[]).filter(p=>p.typ==='segment_rov'&&p.scale===sc).map(p=>p.length);
  return L.length?Math.max(...L)/2:460; }
// KROK 29: v režimu Expert vlastní max. vzdálenost sloupků (SETTINGS.spanUser [mm], 100 mm … výchozí hodnota)
function maxSpacing(scene,parts,scale){
  const sc0=scale||scene.scale,d=maxSpacingDefault(parts,sc0),u=SETTINGS.expert?+(SETTINGS.spanUser||{})[sc0]:0;
  return u>0?Math.min(d,Math.max(100,u)):d; }
let FLOOR_BOX=null;
function boxUnder(scene,pts,zMax){
  let best=null;
  for(const b of scene.boxes){
    if(b.top>zMax+0.01)continue;
    if(pts.every(([x,y])=>x>=b.x-0.01&&x<=b.x+b.w+0.01&&y>=b.y-0.01&&y<=b.y+b.d+0.01)&&(!best||b.top>best.top))best=b;
  }
  // KROK 27: patka sloupku na spoji desek – podepřená, když ji desky se stejnou výškou horní plochy (bez tolerance) pokryjí celou
  if(pts.length>=3){const inB=(b,x,y)=>x>=b.x-0.01&&x<=b.x+b.w+0.01&&y>=b.y-0.01&&y<=b.y+b.d+0.01;
    const N=8,samples=pts.length===4?(()=>{const out=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const u=i/N,v=j/N,a=pts[0],b=pts[1],c=pts[2],d=pts[3];
        out.push([(1-u)*(1-v)*a[0]+u*(1-v)*b[0]+u*v*c[0]+(1-u)*v*d[0],(1-u)*(1-v)*a[1]+u*(1-v)*b[1]+u*v*c[1]+(1-u)*v*d[1]]);}return out;})()
      :[...pts,[pts.reduce((s,p)=>s+p[0],0)/pts.length,pts.reduce((s,p)=>s+p[1],0)/pts.length]];
    const levels=[...new Set(scene.boxes.filter(b=>b.top<=zMax+0.01&&(!best||b.top>best.top+0.01)).map(b=>b.top))].sort((a,b)=>b-a);
    for(const L of levels){const lv=scene.boxes.filter(b=>Math.abs(b.top-L)<0.01);
      if(samples.every(([x,y])=>lv.some(b=>inB(b,x,y)))){const c=samples[Math.floor(samples.length/2)];return lv.find(b=>inB(b,c[0],c[1]))||lv[0];}}}
  if(best)return best;
  // KROK 29: podlaha (Z = 0) je podklad jako základní deska – jen když patka nezasahuje do žádné desky pod ní
  if(zMax<-0.01)return null;
  {const inB=(b,x,y)=>x>=b.x-0.01&&x<=b.x+b.w+0.01&&y>=b.y-0.01&&y<=b.y+b.d+0.01;
    const N=8,smp=pts.length===4?(()=>{const out=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const u=i/N,v=j/N,a=pts[0],b=pts[1],c=pts[2],d=pts[3];
        out.push([(1-u)*(1-v)*a[0]+u*(1-v)*b[0]+u*v*c[0]+(1-u)*v*d[0],(1-u)*(1-v)*a[1]+u*(1-v)*b[1]+u*v*c[1]+(1-u)*v*d[1]]);}return out;})()
      :pts.length>1?[...pts,[pts.reduce((s,p)=>s+p[0],0)/pts.length,pts.reduce((s,p)=>s+p[1],0)/pts.length]]:pts;
    if(scene.boxes.some(b=>b.top<=zMax+0.01&&smp.some(([x,y])=>inB(b,x,y))))return null;}
  return FLOOR_BOX||(FLOOR_BOX={id:'floor',floor:true,name:__kbL("podlaha"),x:-1e7,y:-1e7,w:2e7,d:2e7,top:0,thick:0}); // KROK 32: jeden objekt (sdílené sloupky pater)
}
// Úroveň mřížky pro nosnou výšku H (od desky ke spodní ploše segmentu).
function levelFor(H,P){
  const m=(H-(P.h1-P.Ts))/P.step,mi=Math.round(m),dev=(m-mi)*P.step;
  return {m:mi,dev,ok:mi>=0&&Math.abs(dev)<=SETTINGS.heightTolerance};
}
function nearestLevels(H,P){const m=(H-(P.h1-P.Ts))/P.step;return [Math.floor(m),Math.ceil(m)].filter((v,i,a)=>v>=0&&a.indexOf(v)===i).map(k=>({m:k,H:P.h1-P.Ts+k*P.step}));}
// SORTIMENT SLOUPKŮ: S1–S12 (hladiny mřížky, S0 se nepoužívá – dráhu u nájezdu nese nájezdový segment) a výjezdové
// sloupky SE (SE360A/B, SE540A/B …) se svou výškou; obojí lze nastavit nástavbovými sloupky SR (Δh = výška SR).
function strutSet(parts,P,scale){
  const sr=(parts||[]).find(q=>q.typ==='sloupek_nast'&&q.scale===scale),srH=sr?.height||P.h;
  const se=(parts||[]).filter(q=>q.typ==='sloupek_vyj'&&q.scale===scale&&q.height>0).map(q=>{const m=/SE\d{3}[AB]?/i.exec(q.names?.loc||'')||/SE\d{3}[AB]?/i.exec(q.code);return {name:m?m[0].toUpperCase():q.code,code:q.code,H:q.height};}).sort((a,b)=>a.H-b.H);
  const spOf=mm=>(parts||[]).find(q=>q.typ==='podlozka_sloupku'&&q.scale===scale&&Math.abs((q.height||0)-mm)<0.05)||null;
  return {P,srH,se,minS:P.h1-P.Ts+P.step,sp1:spOf(1),sp2:spOf(2)};}
// sloupek pro nosnou výšku H: typový S (hladina ≥ 1) nebo SE + n× SR; jinak nejbližší typ a odchylka dráhy od něj
function strutFor0(H,S){const P=S.P,tol=SETTINGS.heightTolerance,lv=levelFor(H,P);
  if(lv.ok&&lv.m>=1)return {ok:true,kind:'S',level:lv.m,name:columnComposition([lv.m]).base,sr:columnComposition([lv.m]).sr,dev:lv.dev};
  let near=lv.m>=1?{name:columnComposition([lv.m]).base,dev:lv.dev}:{name:'S1',dev:H-S.minS};
  for(const e of S.se){const n=Math.round((H-e.H)/S.srH),dev=H-e.H-n*S.srH;if(n<0)continue;
    if(Math.abs(dev)<=tol)return {ok:true,kind:'SE',se:e,n,name:e.name,sr:n,dev};if(Math.abs(dev)<Math.abs(near.dev))near={name:e.name,dev};}
  return {ok:false,low:H<S.minS-tol,near};}
// výšky horní plochy dráhy nad deskou, ve kterých stojí některý sloupek (pro průsečíky šikmé části)
function strutTops(S,lo,hi){const P=S.P,out=[];for(let m=Math.max(1,Math.ceil((lo-P.h1)/P.step));P.h1+m*P.step<hi;m++)out.push(P.h1+m*P.step);
  for(const e of S.se)for(let n=0;;n++){const z=P.Ts+e.H+n*S.srH;if(z>=hi)break;if(z>lo)out.push(z);}return out.sort((a,b)=>a-b);}
// sloupek nesoucí patra nad sebou: všechna patra stejným typem (S nebo stejný SE), mezi patry celý počet SR
function stackComposition0(sts){if(!sts.length)return {error:__kbL("Bez sloupku.")};
  if(sts.every(t=>t.kind==='S'))return {...columnComposition(sts.map(t=>t.level)),kind:'S'};
  if(sts.every(t=>t.kind==='SE'&&t.se.code===sts[0].se.code))return {base:sts[0].se.name,sr:Math.max(...sts.map(t=>t.n)),kind:'SE',code:sts[0].se.code};
  return {error:__kbL("Patra nad sebou nelze podepřít jedním sloupkem (různé typy sloupků).")};}
// PODLOŽKY (režim Expert): pod patku sloupku S1–S12 / SE (i s nástavci SR) lze podložit 1 mm a 2 mm podložky,
// součet podložek je vždy menší než krok k dalšímu sloupku; přesnost ±spacerTolerance. Pod sloupky z balení Rondely ne.
function spacerMix(n,S){const a=S.sp2?Math.floor(n/2):0,b=n-2*a;if(b&&!S.sp1)return null;return {n,a2:a,a1:b};}
function strutFor(H,S){const r=strutFor0(H,S);if(r.ok||!(S.sp1||S.sp2))return r;
  const P=S.P,tol=SETTINGS.spacerTolerance;let best=null;
  const better=(c)=>!best||c.spacerN<best.spacerN||(c.spacerN===best.spacerN&&Math.abs(c.dev)<Math.abs(best.dev));
  const tryRem=(rem,mk)=>{for(let n=0;n<P.step-1e-9;n++){const dev=rem-n;if(Math.abs(dev)>tol)continue;const mix=n?spacerMix(n,S):null;if(n&&!mix)continue;const c={...mk(),dev,spacerN:n};if(mix)c.spacer=mix;if(better(c))best=c;}};
  const k=Math.floor((H-(P.h1-P.Ts))/P.step+1e-9);
  for(const kk of [k,k+1])if(kk>=1){const rem=H-(P.h1-P.Ts+kk*P.step),cc=columnComposition([kk]);tryRem(rem,()=>({ok:true,kind:'S',level:kk,name:cc.base,sr:cc.sr}));}
  for(const e of S.se){const n0=Math.floor((H-e.H)/S.srH+1e-9);for(const n of [n0,n0+1]){if(n<0)continue;tryRem(H-e.H-n*S.srH,()=>({ok:true,kind:'SE',se:e,n,name:e.name,sr:n}));}}
  if(!best)return r;
  if(!SETTINGS.expert){r.spacerHint=true;return r;}   // základní režim: jen nápověda, že v režimu Expert to jde
  return best;}
function stackComposition(sts){const r=stackComposition0(sts);if(r.error)return r;const ns=sts.map(t=>t.spacer?.n||0);
  if(ns.some(v=>v!==ns[0]))return {error:__kbL("Patra nad sebou potřebují pod společným sloupkem různé podložky – upravte výšku pater.")};
  if(ns[0])r.spacer=sts[0].spacer;return r;}
function spacerText(sp){if(!sp)return '';const a=[];if(sp.a2)a.push(sp.a2+'× 2 mm');if(sp.a1)a.push(sp.a1+'× 1 mm');return a.join(' + ');}
function columnComposition(levels){
  // levels: seřazené úrovně nesené jedním sloupkem (patra nad sebou)
  const L=[...new Set(levels)].sort((a,b)=>a-b),k0=L[0];
  if(L.some(v=>(v-k0)%12!==0))return {error:__kbL("Patra nad sebou nejsou o celý počet nástaveb (12 hladin).")};
  const top=L[L.length-1];
  if(k0%12===0){
    return {base:'S12',sr:Math.max(0,top/12-1)};
  }
  return {base:'S'+(k0%12),sr:Math.floor(top/12)};
}
function postRects(P,pos,dirH,width,side){
  const [nx,ny]=leftNormal(dirH),tx=Math.cos(dirH*D2R),ty=Math.sin(dirH*D2R);
  const ex=pos[0]+side*nx*width/2,ey=pos[1]+side*ny*width/2;
  const rect=(depth,w)=>[[0,-w/2],[depth,-w/2],[depth,w/2],[0,w/2]].map(([r,t])=>[ex+side*nx*r+tx*t,ey+side*ny*r+ty*t]);
  return {post:rect(P.sl_radial,P.sl_tecny),foot:rect(P.patka_radial,P.patka_tecna)};
}
function supports(scene,parts,partsByCode,params){
  const pose=layout(scene,partsByCode,params);const conn=connections(scene,pose);
  const secs=sections(scene,pose,conn);const max=maxSpacing(scene,parts);const posts=[];const notes=[];
  if(!Object.keys(params||{}).length)return {posts,notes:[__kbL("Chybí parametry Rondel")],pose,conn,secs,max};
  const segById=new Map(scene.segs.map(x=>[x.id,x]));
  const sloped=gm=>gm.part.typ==='segment_vyj'||(gm.part.typ!=='segment_naj'&&Math.abs(gm.G)>1e-6);
  const exitJointIssues=[],exitOmitted=[],floorEnds=[],turnoutWarn=[],spacingIssues=[];
  // KROK 32: díl s odbočkou v patrech (nad ním / pod ním je propojené patro) – sloupky ve spojích, které by zasáhly desku, se posunou na navazující díl
  const plateHit=(rect,poly)=>{const [a,b,c,d]=rect,U=[0.15,0.5,0.85];for(const u of U)for(const v of U){const q=[(1-u)*(1-v)*a[0]+u*(1-v)*b[0]+u*v*c[0]+(1-u)*v*d[0],(1-u)*(1-v)*a[1]+u*(1-v)*b[1]+u*v*c[1]+(1-u)*v*d[1]];if(pointInPoly(q,poly))return true;}return false;};
  const inStack=x=>!!(x&&(x.link||scene.segs.some(q=>q.link?.src===x.id)));
  // patra až po sestavách pod nimi (sloupky patra se odvozují od sloupků sestavy pod ním)
  const secOfSeg=new Map();secs.forEach(sc=>sc.ids.forEach(id=>secOfSeg.set(id,sc)));
  const depth=(sc,seen=new Set())=>{if(seen.has(sc))return 0;seen.add(sc);const f=sc.ids.map(id=>segById.get(id)).find(q=>q?.link);const b=f&&secOfSeg.get(f.link.src);return b?1+depth(b,seen):0;};
  const secsOrd=[...secs].map(sc=>[sc,depth(sc)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  for(const sec of secsOrd){
    // měřítko úseku: parametry Rondel a max. vzdálenost sloupků podle dílů úseku
    const secScale=partsByCode.get(segById.get(sec.ids[0])?.code)?.scale||scene.scale;sec.scale=secScale;
    const P=params[secScale];if(!P){notes.push(__kbL("Chybí parametry měřítka ")+secScale);continue;}
    const max=maxSpacing(scene,parts,secScale);sec.max=max;
    // hladina pro nosnou výšku H (pod typové sloupky S0–S12 se nic nepodkládá – dráha musí ležet přesně na hladině)
    const heightLevel=H=>levelFor(H,P),SS=strutSet(parts,P,secScale);
    // bod na řetězci ve vzdálenosti d: díl, lokální poloha (od začátku dílu), půdorys a výška
    const at=d=>{let acc=0;for(const ch of sec.chain){const g=pose.get(ch.id);if(d<=acc+g.g.L+1e-6){const local=Math.max(0,Math.min(g.g.L,ch.entry==='s'?d-acc:g.g.L-(d-acc)));const lp=g.g.at(local);return {gm:g,local,pos:g.toW(lp.x,lp.y),dirH:g.h+lp.h,zTop:zAt(g,local)};}acc+=g.g.L;}return null;};
    const onGrid=d=>{const a=at(d);if(!a)return false;const b=boxUnder(scene,[a.pos],a.zTop-P.Ts);return !!b&&strutFor(a.zTop-P.Ts-b.top,SS).ok;};
    // úsek je osazený, pokud má sloupky alespoň jeden jeho segment (příznak posts)
    sec.placed=true;   // sloupky se rozmísťují vždy (volba Osadit / Odebrat zrušena)
    sec.jointPosts=sec.ids.some(id=>segById.get(id)?.jointPosts);
    // kandidáti: konce řetězce a spoje; d = vzdálenost podél řetězce
    const cand=[];let d=0;
    sec.chain.forEach((c,i)=>{
      const gm=pose.get(c.id),exitPort=c.entry==='s'?'e':'s';const ep=c.entry==='s'?gm.ps:gm.pe,xp=c.entry==='s'?gm.pe:gm.ps;
      const spl=q=>conn.used.has(q.seg+':'+q.port);
      if(i===0)cand.push({d,port:ep,gm,end:true,board:ep.lock==='-',split:!sec.loop&&spl(ep)});
      d+=gm.g.L;
      const last=i===sec.chain.length-1;
      cand.push({d,port:xp,gm,end:last&&!sec.loop,board:last&&xp.lock==='-',joint:!last||sec.loop,split:last&&!sec.loop&&spl(xp)});
    });
    const total=d;
    // patro (propojená kopie): hladiny na šikmé části se berou ze sestavy pod ním (o dzF níž), aby sloupky patra
    // stály přesně nad sloupky spodní dráhy (jinak by se na patře nabízely i hladiny výjezdových sloupků SE)
    const dzF=(()=>{let x=sec.ids.map(id=>segById.get(id)).find(q=>q?.link),t=0;const seen=new Set();while(x?.link&&!seen.has(x.id)){seen.add(x.id);t+=x.link.dz||0;x=segById.get(x.link.src);}return t;})();sec.floorDz=dzF;
    // šikmé díly (slepená sestava): sloupky jen tam, kde výška dráhy protíná hladinu mřížky
    {let acc=0;for(const ch of sec.chain){const g=pose.get(ch.id),L=g.g.L;
      if(sloped(g)){const mid=at(acc+L/2),b=mid&&boxUnder(scene,[mid.pos],Math.min(g.zs,g.ze)-P.Ts);
        if(b){const zA=at(acc).zTop,zB=at(acc+L).zTop,lo=Math.min(zA,zB),hi=Math.max(zA,zB);
          for(const h of strutTops(SS,lo+0.05-b.top-dzF,hi-0.05-b.top-dzF)){const zt=b.top+h+dzF;let a0=acc,a1=acc+L;
            for(let k=0;k<50;k++){const md=(a0+a1)/2;const zm=at(md).zTop;if((zm<zt)===(zA<zB))a0=md;else a1=md;}
            cand.push({d:(a0+a1)/2,level:true});}}}
      acc+=L;}
     // hladiny a pásma těsně u hrany desky vynech (patka sloupku by přesahovala na desku)
     {const mg=(P.patka_tecna||0)/2+5,bS=cand.some(c=>c.board&&c.d<1e-6),bE=cand.some(c=>c.board&&c.d>total-1e-6);
      for(let k=cand.length-1;k>=0;k--){const c=cand[k];if(c.level&&((bE&&c.d>total-mg)||(bS&&c.d<mg)))cand.splice(k,1);}}
     cand.sort((p,q)=>p.d-q.d);
     // spoj sousedící se šikmým dílem je kandidátem jen na hladině
     for(const c of cand){if(!c.joint&&!c.end)continue;const a=at(c.d-0.5),b=at(Math.min(total,c.d+0.5));if((a&&sloped(a.gm))||(b&&sloped(b.gm)))c.slopeAdj=!onGrid(c.d);
       // spoj výjezdu se standardním segmentem: sloupek je povinný, pokud to výška dovolí
       if(c.joint&&a&&b&&a.gm!==b.gm){const t=[a.gm.part.typ,b.gm.part.typ];if(t.includes('segment_vyj')&&!t.includes('segment_naj')&&t.filter(x=>x==='segment_vyj').length===1){c.exitJoint=true;if(c.slopeAdj){const v=a.gm.part.typ==='segment_vyj'?a.gm:b.gm;exitJointIssues.push({a:a.gm.s.id,b:b.gm.s.id,pos:a.pos,section:sec.root,start:Math.abs(at(c.d).zTop-Math.min(v.zs,v.ze))<0.05});}}}}}
    // vybrané body podepření: nájezd a hrana k desce se nepodpírají (nese je deska)
    // vzdálenost sloupků se měří na vnější straně oblouků (tam jsou sloupky od sebe nejdál)
    const segsM=[];{let acc=0,accM=0;for(const ch of sec.chain){const g=pose.get(ch.id),L=g.g.L;let f=1;
      if(g.part.typ==='segment_obl'){const off=g.part.width/2+P.sl_radial/2;f=(g.g.Rc+off)/g.g.Rc;}segsM.push({d0:acc,d1:acc+L,m0:accM,f});acc+=L;accM+=L*f;}}
    const M=d=>{for(const e of segsM)if(d<=e.d1+1e-9)return e.m0+Math.max(0,d-e.d0)*e.f;const e=segsM[segsM.length-1];return e?e.m0+(e.d1-e.d0)*e.f:d;};
    const Dm=m=>{for(const e of segsM){if(m<=e.m0+(e.d1-e.d0)*e.f+1e-9)return e.d0+(m-e.m0)/e.f;}return segsM.length?segsM[segsM.length-1].d1:m;};
    const factorAt=d=>{for(const e of segsM)if(d<=e.d1+1e-9)return e.f;return 1;};
    const first=cand[0],lastC=cand[cand.length-1];const pts=[];const jc=cand.filter(c=>!c.level);const n=jc.length-1;
    let lastD=0;
    const pick=c=>{if(!pts.includes(c))pts.push(c);lastD=c.d;};
    const isNaj=k=>pose.get(sec.chain[k].id)?.part.typ==='segment_naj';
    // Nájezd leží na desce a nese i spoj s prvním dílem stoupání – tam sloupek není (S0 se nepoužívá).
    let startC=first,endC=lastC;
    if(isNaj(0)){if(n<2&&!sec.loop)continue;startC=jc[1];lastD=startC.d;}
    else if(!first.board)pick(first);else lastD=first.d;
    if(n>=2&&!sec.loop&&isNaj(n-1))endC=jc[n-1];
    const inner=cand.filter(c=>c.d>startC.d+1e-6&&c.d<endC.d-1e-6&&!c.slopeAdj);
    // Rozmístění: přednostně spoje (konce dílů), mezi nimi rovnoměrně. Když není v dosahu žádný spoj, mezilehlé sloupky
    // dělí úsek k dalšímu spoji na stejné díly; na šikmé části se sloupek posune na hladinu nejbližší ideální poloze.
    // (Dříve se bral nejvzdálenější průsečík s hladinou v dosahu – sloupky pak vycházely nepravidelně a mimo spoje.)
    const TOL=1;   // tolerance vzdálenosti [mm]: spoje vzdálené přesně max (např. polovina nejdelšího dílu) se nevynechají
    const anchors=inner.filter(c=>!c.level&&!c.mid);
    let i=0;
    while(true){
      if(++i>500)break;
      const reach=M(lastD)+max+TOL;
      // režim „sloupky do spojů“: sloupek v každém dalším spoji (patra nad sebou pak stojí na sobě)
      if(sec.jointPosts){const nj=anchors.find(c=>c.d>lastD+1e-6);if(nj&&M(nj.d)<=reach){pick(nj);continue;}}
      if(M(endC.d)<=reach)break;
      // spoj výjezdu se standardním segmentem má sloupek vždy, když je v dosahu
      const req=inner.find(c=>c.exitJoint&&c.d>lastD+1e-6);if(req&&M(req.d)<=reach){pick(req);continue;}
      // nejvzdálenější spoj v dosahu
      let best=null;for(const c of anchors)if(c.d>lastD+1e-6&&M(c.d)<=reach)best=c;
      if(best){pick(best);continue;}
      // žádný spoj v dosahu → úsek k dalšímu spoji (nebo konci) rozdělit rovnoměrně
      const nx=anchors.find(c=>c.d>lastD+1e-6)||endC,gapM=M(nx.d)-M(lastD),k=Math.max(2,Math.ceil(gapM/max-1e-9));
      const md=Dm(M(lastD)+gapM/k),A0=at(md);
      if(A0&&sloped(A0.gm)){
        // šikmá část: hladina v dosahu nejbližší ideální poloze
        const lv=inner.filter(c=>c.level&&c.d>lastD+1e-6&&M(c.d)<=reach);
        if(lv.length){pick(lv.reduce((a,b)=>Math.abs(b.d-md)<Math.abs(a.d-md)?b:a));continue;}
      }
      pick({d:md,mid:true,slopeMid:!!(A0&&sloped(A0.gm))});
    }
    if(endC!==lastC){/* spoj před nájezdem na konci nese nájezd */}else if(!lastC.board&&(lastC.split||!(lastC.slopeAdj&&pts.length&&M(lastC.d)-M(lastD)<=max)))pick(lastC);
    /* KROK 75: dva sloupky blíž než velikost patky (např. spoj rozdělené sestavy těsně nad hladinou + táž hladina o pár mm dál na šikmé části)
       – ponechá se spoj / konec, hladina nebo mezilehlý sloupek se vynechá */
    {const gap=Math.max(20,P.patka_tecna||0),keep=c=>!!(c.end||c.joint||c.split||c.exitJoint||c===startC||c===endC);pts.sort((a,b)=>a.d-b.d);
      for(let k=pts.length-1;k>0;k--){const a=pts[k-1],b=pts[k];if(b.d-a.d>=gap)continue;if(!keep(b))pts.splice(k,1);else if(!keep(a))pts.splice(k-1,1);}}
    /* KROK 102: RUČNÍ ÚPRAVY SLOUPKŮ – na dílu s.postDel=[t] (odebraný automatický sloupek), s.postAdd=[t] (vlastní poloha);
       t = vzdálenost od začátku dílu (port s) v mm. Ostatní sloupky zůstávají, kde jsou; mezera nad max. vzdálenost = chyba. */
    {const offs=new Map();let acc=0;for(const ch of sec.chain){const L=pose.get(ch.id).g.L;offs.set(ch.id,{acc,entry:ch.entry,L});acc+=L;}
      const dOf=(id,t)=>{const o=offs.get(id);if(!o||!Number.isFinite(t))return null;const tt=Math.max(0,Math.min(o.L,t));return o.acc+(o.entry==='s'?tt:o.L-tt);};
      const dels=[],adds=[],ent=e=>typeof e==='number'?{t:e,side:0}:{t:+e?.t,side:e?.side===1||e?.side===-1?e.side:0}; // položka: číslo = pár sloupků, {t,side} = jeden sloupek (side −1 / 1)
      for(const id of sec.ids){const x=segById.get(id);if(!x||x.ron||x.link)continue;for(const e of x.postDel||[]){const q=ent(e),dd=dOf(id,q.t);if(dd!=null)dels.push({d:dd,side:q.side});}for(const e of x.postAdd||[]){const q=ent(e),dd=dOf(id,q.t);if(dd!=null)adds.push({d:dd,side:q.side});}}
      const dropSide=(k,side)=>{const c=pts[k];if(!side){pts.splice(k,1);return;}c.sides=new Set(c.sides||[-1,1]);c.sides.delete(side);if(!c.sides.size)pts.splice(k,1);};
      const fixedC=c=>!!(c.end||c.split||c.exitJoint||c===startC||c===endC||(sec.jointPosts&&c.joint));
      for(const c of pts)if(fixedC(c))c.fixed=true;
      if(dels.length||adds.length){sec.postEdit=true;
        for(const q of dels)for(let k=pts.length-1;k>=0;k--)if(!pts[k].fixed&&!pts[k].manual&&Math.abs(pts[k].d-q.d)<=3)dropSide(k,q.side);
        const gap=Math.max(20,P.patka_tecna||0),has=(c,side)=>!c.sides||c.sides.has(side);
        for(const q of adds){const sides=q.side?[q.side]:[-1,1];
          if(pts.some(c=>c.manual&&Math.abs(c.d-q.d)<1&&sides.every(sd=>has(c,sd))))continue;
          for(const sd of sides)for(let k=pts.length-1;k>=0;k--)if(!pts[k].fixed&&!pts[k].manual&&has(pts[k],sd)&&Math.abs(pts[k].d-q.d)<gap)dropSide(k,sd);   // patky by se překrývaly – vlastní poloha má přednost
          pts.push(q.side?{d:q.d,manual:true,sides:new Set([q.side])}:{d:q.d,manual:true});}
        pts.sort((a,b)=>a.d-b.d);}
      // podpory úseku (pro kontrolu mezer a pro odebrání sloupku v editoru)
      // každá strana dráhy zvlášť (jednotlivě upravený sloupek nese jen svou stranu)
      const supOf=side=>{const sup=pts.filter(q=>!q.sides||q.sides.has(side)).map(q=>q.d);if(isNaj(0)||first.board)sup.push(startC.d);if(endC!==lastC||lastC.board)sup.push(endC.d);
        return [...new Set(sup.map(v=>Math.round(v*100)/100))].sort((a,b)=>a-b);};
      const supSide={'-1':supOf(-1),'1':supOf(1)},supS=[...new Set([...supSide['-1'],...supSide['1']])].sort((a,b)=>a-b);
      sec.geo={total,max,M,at,sup:supS,supSide,levels:cand.filter(c=>c.level).map(c=>c.d),sloped:dd=>{const a=at(dd);return !!(a&&sloped(a.gm));}};
      if(sec.postEdit)for(const side of [-1,1]){const S=supSide[side];for(let k=1;k<S.length;k++){const g=M(S[k])-M(S[k-1]);if(g>max+TOL){if(spacingIssues.some(x=>x.section===sec.root&&Math.abs(x.d0-S[k-1])<1&&Math.abs(x.d1-S[k])<1))continue;const a=at((S[k]+S[k-1])/2);spacingIssues.push({section:sec.root,d0:S[k-1],d1:S[k],gap:g,max,side,pos:a?a.pos:null,seg:a?a.gm.s.id:null});}}}}
    // HOTOVÁ RONDELA (díly s příznakem ron): sloupky kruhu přesně podle výrobku – po sl_krok_deg (30°) od začátku kruhu
    // (za nájezdem), patra nad sebou na společných sloupcích; nájezd nese spoj za sebou. Výjezd se řeší dál (výjezdové
    // sloupky, nebo při naklonění běžná pravidla).
    {const accD=[];let acc=0;for(const ch of sec.chain){accD.push(acc);acc+=pose.get(ch.id).g.L;}
      const rIdx=sec.chain.map((c,i)=>i).filter(i=>(segById.get(sec.chain[i].id)?.ron||segById.get(sec.chain[i].id)?.ronPat?.on)&&pose.get(sec.chain[i].id)?.part.typ==='segment_obl');
      if(rIdx.length){const i0=rIdx[0],i1=rIdx[rIdx.length-1],dA0=accD[i0],dA1=accD[i1]+pose.get(sec.chain[i1].id).g.L;
        const nI=sec.chain.findIndex(c=>pose.get(c.id)?.part.typ==='segment_naj'&&segById.get(c.id)?.ron),najFirst=nI<0||nI<i0;
        const g0=pose.get(sec.chain[i0].id),stepLen=g0.g.L*(P.sl_krok_deg||30)/Math.abs(g0.g.turn),K=Math.round((dA1-dA0)/stepLen);
        for(let k=pts.length-1;k>=0;k--)if(pts[k].d>=dA0-1e-6&&pts[k].d<=dA1+1e-6)pts.splice(k,1);
        const isKit=!!segById.get(sec.chain[i0].id).ron;for(let k=1;k<=K;k++)pts.push({d:najFirst?dA0+k*stepLen:dA1-k*stepLen,kit:isKit});
        pts.sort((a,b)=>a.d-b.d);if(isKit)sec.ron=segById.get(sec.chain[i0].id).ron;
        // KROK 33: segment s odbočkou v Rondele – sloupek ve spoji, který by zasáhl desku odbočky, se posune po navazujícím dílu
        // na nejbližší volné místo, a to celý sloupek kruhu (stejné místo ve všech otáčkách). Posun je vždy výš → podložky 1 mm.
        {const turnLen=stepLen*Math.round(360/(P.sl_krok_deg||30));
          for(const i of rIdx){const tg=pose.get(sec.chain[i].id);if(!tg?.plate)continue;const w=tg.part.width;
            for(const away of [-1,1]){const dJ=away>0?accD[i]+tg.g.L:accD[i];const A=at(dJ);if(!A)continue;
              if(!pts.some(q=>!q.ronShift&&Math.abs(q.d-dJ)<1))continue;
              for(const side of [-1,1]){if(!plateHit(postRects(P,A.pos,A.dirH,w,side).post,tg.plate.poly))continue;let shift=null;
                for(let k=1;k<=60&&shift==null;k++){const dd=dJ+away*5*k;if(dd<-1e-6||dd>total+1e-6)break;const B=at(dd);if(!B||B.gm===tg)break;
                  if(!plateHit(postRects(P,B.pos,B.dirH,w,side).post,tg.plate.poly))shift=away*5*k;}
                if(shift==null){if(!turnoutWarn.some(x=>x.seg===tg.s.id))turnoutWarn.push({seg:tg.s.id,section:sec.root});continue;}
                for(const q of [...pts]){if(q.ronShift)continue;const m=Math.round((q.d-dJ)/turnLen);if(Math.abs(q.d-dJ-m*turnLen)>1)continue;
                  const nd=q.d+shift;if(nd<-1e-6||nd>total+1e-6)continue;q.sides=q.sides||new Set([-1,1]);q.sides.delete(side);
                  pts.push({d:nd,kit:q.kit,sides:new Set([side]),ronShift:{d0:q.d}});}}}}
          for(let k=pts.length-1;k>=0;k--)if(pts[k].sides&&!pts[k].sides.size)pts.splice(k,1);pts.sort((a,b)=>a.d-b.d);}}}
    // výjezd rondely na konci úseku: standardní sloupky na výjezdu nahradí výjezdové sloupky (SE360 / SE540 + SR)
    // výjezd na konci úseku, u hotové Rondely i s napojeným dílem za ním (výjezd pak zůstává na místě z výrobku)
    let eI=sec.chain.length-1;{const k=sec.chain.findIndex(c=>{const g=pose.get(c.id);return g?.part.typ==='segment_vyj'&&g.rondela&&segById.get(c.id)?.ron;});if(k>=0)eI=k;}
    const lastG=pose.get(sec.chain[eI]?.id),eEntry=sec.chain[eI]?.entry;
    let dS=0;for(let k=0;k<eI;k++)dS+=pose.get(sec.chain[k].id).g.L;
    if(!sec.loop&&lastG?.part.typ==='segment_vyj'&&lastG.rondela){const R=lastG.rondela;sec.rondela={turns:R.turns,exit:lastG.s.id,bad:R.bad};
      if(!R.bad){const d0=dS,dE=dS+lastG.g.L,fwdE=eEntry!=='e';for(let k=pts.length-1;k>=0;k--)if(!pts[k].ronShift&&pts[k].d>d0+1e-6&&pts[k].d<=dE+1e-6)pts.splice(k,1); // KROK 33: posunutý sloupek u odbočky zůstane
        const fr=['H0','Märklin'].includes(secScale)?[0.5,1]:[1];
        const lower=[];for(const g2 of pose.values()){if(g2===lastG)continue;const o=outline(g2);o.pieces.forEach(pc=>lower.push({id:g2.s.id,pts:pc,top:Math.max(g2.zs,g2.ze)}));}
        for(const f of fr){const dd=fwdE?d0+f*lastG.g.L:dE-f*lastG.g.L;const A=at(dd);if(!A)continue;
          for(const side of [-1,1]){const r=postRects(P,A.pos,A.dirH,lastG.part.width,side),box=boxUnder(scene,r.foot,A.zTop-P.Ts);
            const hit=lower.find(q=>q.top<A.zTop-1&&overlap2D(q.pts,r.post,0.5));
            const item={scale:secScale,placed:sec.placed,section:sec.root,d:dd,pos:A.pos,dirH:A.dirH,side,width:lastG.part.width,zTop:A.zTop,post:r.post,foot:r.foot,box,
              exitPost:{pos:f<1?'A':'B',omit:hit?hit.id:null},seg:lastG.s.id,carry:[lastG.s.id],zEnd:!!segById.get(lastG.s.id)?.zEnd,kit:!!segById.get(lastG.s.id)?.ron};
            if(!box)item.error=__kbL("Sloupek nemá pod sebou základní desku.");else{item.H=A.zTop-P.Ts-box.top;item.strut=strutFor(item.H,SS);
              if(!item.strut.ok)item.error=__kbLT("Výjezdový sloupek: nosná výška {0} mm neodpovídá žádnému sloupku sortimentu (nejblíž {1}, odchylka {2} mm).",[item.H.toFixed(1).replace('.',__kbDec()),item.strut.near.name,item.strut.near.dev.toFixed(1).replace('.',__kbDec())]);}
            if(hit){exitOmitted.push({section:sec.root,exit:lastG.s.id,lower:hit.id,pos:item.pos,which:item.exitPost.pos});continue;}
            posts.push(item);}}}}
    // PATRO: sloupky na propojených dílech přesně tam, kde stojí sloupky dílů pod nimi (stejná konstrukce jako dole);
    // vlastní rozmístění jen na připojených vlastních dílech a na koncích patra, kde dole sloupek není (spoj za nájezdem,
    // konec nad napojovacím dílem). Takový koncový sloupek se vynechá, pokud ho nelze postavit (pak upozornění).
    if(dzF){const copyOf=new Map(sec.ids.map(id=>segById.get(id)).filter(x=>x?.link).map(x=>[x.link.src,x.id]));
      const off=new Map();{let acc=0;for(const ch of sec.chain){const L=pose.get(ch.id).g.L;off.set(ch.id,{acc,entry:ch.entry,L});acc+=L;}}
      const onLinked=dd=>{const a=at(dd);return !!(a&&segById.get(a.gm.s.id)?.link);};
      const mapped=[],seen=new Set();
      for(const q of posts){if(q.exitPost||q.seg==null)continue;const cid=copyOf.get(q.seg),o=cid!=null&&off.get(cid);if(!o)continue;
        const dd=o.acc+(o.entry==='s'?q.local:o.L-q.local),k=dd.toFixed(1);if(seen.has(k)){mapped.find(m=>m.k===k)?.sides.add(q.side);continue;}seen.add(k);mapped.push({d:dd,mapped:true,width:q.width,k,sides:new Set([q.side])});} // KROK 32: každá strana zvlášť (posunutý sloupek u odbočky)
      const keep=pts.filter(c=>{if(!onLinked(c.d)&&!(c.d>1e-6&&onLinked(c.d-1)))return true;if(c!==first&&c!==lastC)return false;
        if(mapped.some(m=>Math.abs(m.d-c.d)<20))return false;c.floorEnd=true;return true;});
      pts.length=0;pts.push(...keep,...mapped);pts.sort((a,b)=>a.d-b.d);}
    for(const c of pts){
      // poloha a směr v bodě d
      const A=at(c.ronShift?c.ronShift.d0:c.d);if(!A)continue;const {gm,pos,dirH,zTop}=A;const made=[]; // KROK 33: posunutý sloupek Rondely – výška ze spoje
      // koncovka Z: sloupek nese aspoň jeden díl s vlastností zEnd (ve spoji stačí jeden z obou dílů)
      const nb=[at(Math.max(0,c.d-0.5)),at(Math.min(total,c.d+0.5)),A].filter(Boolean),carry=[...new Set(nb.map(a=>a.gm.s.id))];
      const zE=carry.some(id=>segById.get(id)?.zEnd);
      // šířka: v místě spoje rozhoduje širší díl
      let width=c.width||gm.part.width;if(c.port){const other=conn.used.get(c.port.seg+':'+c.port.port);if(other){const og=pose.get(+other.split(':')[0]);if(og)width=Math.max(width,og.part.width);}}
      for(const side of [-1,1]){if(c.sides&&!c.sides.has(side))continue;
        let r=postRects(P,pos,dirH,width,side),mv=null;
        if(c.ronShift){const B=at(c.d);if(B){mv={B,dd:c.d,r:postRects(P,B.pos,B.dirH,width,side)};r=mv.r;}} // KROK 33
        // KROK 32: konec dílu s odbočkou v patrech – sloupek, který by zasáhl desku, se posune po navazujícím dílu na nejbližší volné místo
        {const tg=carry.map(id=>pose.get(id)).find(g=>g?.plate&&inStack(g.s));
          if(tg&&!c.mid&&(carry.length>1||A.local<1||A.local>gm.g.L-1)&&plateHit(r.post,tg.plate.poly)){const away=at(Math.min(total,c.d+3))?.gm.s.id===tg.s.id?-1:1;
            for(let k=1;k<=60&&!mv;k++){const dd=c.d+away*5*k;if(dd<-1e-6||dd>total+1e-6)break;const B=at(dd);if(!B||B.gm.s.id===tg.s.id)break;const r2=postRects(P,B.pos,B.dirH,width,side);if(!plateHit(r2.post,tg.plate.poly))mv={B,dd,r:r2};}
            if(mv)r=mv.r;else if(!turnoutWarn.some(w=>w.seg===tg.s.id))turnoutWarn.push({seg:tg.s.id,section:sec.root});}}
        const box=boxUnder(scene,r.foot,(mv?mv.B.zTop:zTop)-P.Ts);
        const item={scale:secScale,placed:sec.placed,section:sec.root,d:mv?mv.dd:c.d,pos:mv?mv.B.pos:pos,dirH:mv?mv.B.dirH:dirH,side,width,zTop:mv?mv.B.zTop:zTop,post:r.post,foot:r.foot,box,mid:!!c.mid,seg:mv?mv.B.gm.s.id:gm.s.id,carry,local:mv?mv.B.local:A.local,zEnd:zE,kit:!!c.kit,moved:!!mv,manual:!!c.manual,fixed:!!(c.fixed||c.kit||c.mapped||c.floorEnd||c.ronShift||mv)};
        if(!box){item.error=__kbL("Sloupek nemá pod sebou základní desku.");}
        else if(mv){// výška sloupku ze spoje; rozdíl výšky dráhy v novém místě: do 1 mm bez úpravy, výš podložky 1 mm, níž chyba
          item.H=zTop-P.Ts-box.top;const st=strutFor(item.H,SS),dz=mv.B.zTop-zTop;item.strut=st;item.level=st.kind==='S'?st.level:null;item.dev=st.ok?st.dev:st.near.dev;
          if(!st.ok)item.error=__kbLT("Výška {0} mm neodpovídá žádnému sloupku (nejblíž {1}, odchylka {2} mm).",[item.H.toFixed(1).replace('.',__kbDec()),st.near.name,st.near.dev.toFixed(1).replace('.',__kbDec())]);
          else if(dz>1){const n=Math.round(dz),sp=spacerMix(n,SS);if(sp)item.strut={...st,spacer:sp};else item.error=__kbL("Posunutý sloupek u odbočky potřebuje podložky, v databázi chybí podložka 1 mm.");}
          else if(dz<-1)item.error=__kbLT("Posunutý sloupek u odbočky je o {0} mm výš než dráha.",[fmt1(-dz)]);}
        else{item.H=zTop-P.Ts-box.top;const lv=heightLevel(item.H),st=strutFor(item.H,SS);item.strut=st;item.level=st.kind==='S'?st.level:null;
          lv.ok=st.ok;item.dev=st.ok?st.dev:st.near.dev;
          if(!lv.ok&&c.slopeMid&&P.step/((Math.abs(gm.part.typ==='segment_vyj'?gm.gS:gm.G)||0.001)/100)*factorAt(c.d)>max){const gg=Math.abs(gm.part.typ==='segment_vyj'?gm.gS:gm.G)||0.001,f=factorAt(c.d),gap=P.step/(gg/100)*f,need=P.step*f/max*100;
            item.error=__kbLT("Šikmá část: hladiny sloupků jsou od sebe {0} cm{1}, max. vzdálenost sloupků je {2} cm. Žádný standardní sloupek nevyhovuje – zvyšte stoupání nejméně na {3} %.",[(gap/10).toFixed(1).replace('.',__kbDec()),f>1.001?__kbL(" (vnější strana oblouku)"):'',(max/10).toFixed(1).replace('.',__kbDec()),need.toFixed(2).replace('.',__kbDec())]);item.needUniversal=true;}
          else if(!lv.ok&&c.split){const o=conn.used.get(c.port.seg+':'+c.port.port);item.error=__kbLT("Místo rozdělení sestavy (spoj #{0}–#{1}) neleží na hladině sloupků (odchylka {2} mm). Rozdělte sestavu v jiném spoji nebo upravte stoupání (Dorovnat na hladinu).",[c.port.seg,o?.split(':')[0],item.dev.toFixed(1).replace('.',__kbDec())]);}
          else if(!lv.ok)item.error=st.low?__kbLT("Dráha je příliš nízko (nosná výška {0} mm, nejnižší sloupek S1 = {1} mm). U nájezdu nese dráhu nájezdový segment.",[item.H.toFixed(1).replace('.',__kbDec()),SS.minS.toFixed(1).replace('.',__kbDec())]):__kbLT("Výška {0} mm neodpovídá žádnému sloupku (nejblíž {1}, odchylka {2} mm).",[item.H.toFixed(1).replace('.',__kbDec()),st.near.name,st.near.dev.toFixed(1).replace('.',__kbDec())]);}
        made.push(item);
      }
      if(c.floorEnd&&made.some(q=>q.error)){floorEnds.push({section:sec.root,seg:gm.s.id,pos,error:made.find(q=>q.error).error});continue;}
      posts.push(...made);
    }
  }
  // KROK 29: sestava, která aspoň zčásti stojí na základní desce, musí celá stát na deskách – sloupky z podlahy jen u sestavy celé na podlaze
  {const par=new Map(scene.segs.map(x=>[x.id,x.id])),f=a=>{while(par.has(a)&&par.get(a)!==a)a=par.get(a);return a;};
    for(const [ka,kb] of conn.used){const a=f(+ka.split(':')[0]),b=f(+kb.split(':')[0]);if(a!==b)par.set(a,b);}
    for(const x of scene.segs)if(x.link&&par.has(x.link.src)){const a=f(x.id),b=f(x.link.src);if(a!==b)par.set(a,b);}
    const onBoard=new Set();for(const p of posts)if(p.box&&!p.box.floor)onBoard.add(f(p.seg));
    for(const x of scene.segs){const g=pose.get(x.id);if(!g||g.part.typ!=='segment_naj')continue;const e=g.ps.z<=g.pe.z?g.ps:g.pe,b=boxUnder(scene,[[e.x,e.y]],e.z+0.5);if(b&&!b.floor)onBoard.add(f(x.id));}
    const KEEP=['scale','placed','section','d','pos','dirH','side','width','zTop','post','foot','mid','seg','carry','local','zEnd','kit','exitPost','manual','fixed'];
    for(let i=0;i<posts.length;i++){const p=posts[i];if(!p.box?.floor||!onBoard.has(f(p.seg)))continue;
      const q={box:null,error:__kbL("Sloupek nemá pod sebou základní desku.")};for(const k of KEEP)if(k in p)q[k]=p[k];posts[i]=q;}}
  // KROK 32: díl položený na odbočku – jeho sloupek ve spoji, který by zasáhl sloupek dílu s odbočkou nebo jeho desku, se vynechá
  for(const g of pose.values()){const f=g.pf;if(!f||!f.joined)continue;const own=posts.filter(q=>q.seg===g.s.id||(q.carry||[]).includes(g.s.id));
    for(let i=posts.length-1;i>=0;i--){const q=posts[i];if(q.seg!==f.joined||!q.foot||Math.hypot(q.pos[0]-f.x,q.pos[1]-f.y)>2)continue;
      if(own.some(o=>o.foot&&overlap2D(o.foot,q.foot,0.5))||plateHit(q.post,g.plate.poly))posts.splice(i,1);}}
  // KROK 31: sloupek pod deskou dílu s odbočkou (obdélník sloupku vedle trasy zasahuje do desky) končí pod deskou – bez koncovky Z a bez pokračování k patru
  {const plates=[...pose.values()].filter(g=>g.plate);if(plates.length)for(const p of posts){if(!p.post||p.post.length!==4)continue;const ids=new Set(p.carry||[p.seg]);
    const [a,b,c,d]=p.post,smp=[];for(let u=1;u<=5;u++)for(let v=1;v<=5;v++){const U=u/6,V=v/6;smp.push([(1-U)*(1-V)*a[0]+U*(1-V)*b[0]+U*V*c[0]+(1-U)*V*d[0],(1-U)*(1-V)*a[1]+U*(1-V)*b[1]+U*V*c[1]+(1-U)*V*d[1]]);}
    if(plates.some(g=>ids.has(g.s.id)&&smp.some(q=>pointInPoly(q,g.plate.poly)))){p.plate=true;p.zEnd=false;}}}
  // společné sloupky pater (stejné místo, stejný podklad)
  const columns=[];
  for(const p of posts){
    if(!p.placed)continue;
    if(p.exitPost){columns.push({scale:p.scale,pos:p.pos,dirH:p.dirH,side:p.side,box:p.box,items:[p],exitPost:p.exitPost});continue;}
    const c=columns.find(c=>!c.exitPost&&c.scale===p.scale&&c.box===p.box&&Math.hypot(c.pos[0]-p.pos[0],c.pos[1]-p.pos[1])<=SETTINGS.shareTolerance&&c.side===p.side&&Math.abs(norm(c.dirH-p.dirH))<1);
    if(c)c.items.push(p);else columns.push({scale:p.scale,pos:p.pos,dirH:p.dirH,side:p.side,box:p.box,items:[p]});
  }
  for(const c of columns){
    {const pls=c.items.filter(q=>q.plate);if(pls.length){const lo=pls.reduce((a,b)=>b.zTop<a.zTop?b:a),up=c.items.filter(q=>q.zTop>lo.zTop+0.5); // KROK 32
      if(up.length){c.items=c.items.filter(q=>!up.includes(q));for(const q of up){const k=posts.indexOf(q);if(k>=0)posts.splice(k,1);}}}}
    const ok=c.items.filter(p=>!p.error);c.error=c.items.find(p=>p.error)?.error;
    if(!c.error&&ok.length){const comp=stackComposition(ok.map(p=>p.strut));if(comp.error)c.error=comp.error;else Object.assign(c,comp);}
    if(c.spacer&&c.items.every(p=>p.kit)&&!c.items.some(p=>p.moved))c.error=__kbL("Pod sloupek z balení Rondely se podložky nedávají.");
    if(c.error&&!SETTINGS.expert&&c.items.some(p=>p.strut?.spacerHint))c.error+=' '+__kbL("V režimu Expert lze výšku vyrovnat podložkami pod sloupek.");
    // zakončení podle nejvyšší dráhy na sloupku: standardní přesah (zábradlí), nebo koncovka Z (2 mm)
    const topIt=c.items.reduce((a,b)=>b.zTop>a.zTop?b:a);c.zEnd=!!topIt.zEnd;
    c.top=topIt.zTop+(c.zEnd?SETTINGS.zEndOverlap:((params[c.scale]||P||{}).sl_presah||0));
    {const pl=c.items.find(q=>q.plate);if(pl){c.plate=true;c.zEnd=false;c.top=pl.zTop-((params[c.scale]||P||{}).Ts||5);}} // KROK 31
    c.post=c.items[0].post;c.foot=c.items[0].foot;
    c.manual=c.items.some(q=>q.manual);c.fixed=c.items.some(q=>q.fixed||q.exitPost);/* KROK 102 */
  }
  // HOTOVÁ RONDELA – sloupek kruhu nad nájezdem (jako v konfigurátoru Rondel): nese-li jen jedno patro, vynechá se;
  // nese-li víc pater, je zkrácený – začíná 5 mm pod spodní plochou nejnižšího neseného patra (nestojí na desce)
  const ronOmitted=[];
  for(const g of pose.values()){if(g.part.typ!=='segment_naj'||!g.s.ron)continue;const pcs=outline(g).pieces,Pn=params[g.part.scale]||{};
    for(let i=columns.length-1;i>=0;i--){const c=columns[i];if(!c.items.every(p=>p.kit))continue;if(!pcs.some(pc=>overlap2D(pc,c.post,0.5)&&overlap2D(pc,c.foot||c.post,0.5)||overlap2D(pc,c.post,0.5)))continue;
      const lv=[...new Set(c.items.map(p=>Math.round(p.zTop)))];
      if(lv.length<2){columns.splice(i,1);for(const p of c.items){const k=posts.indexOf(p);if(k>=0)posts.splice(k,1);}ronOmitted.push({naj:g.s.id,pos:c.pos});continue;}
      c.shortened=true;c.low=Math.min(...c.items.map(p=>p.zTop))-(Pn.Ts||5)-5;}}
  return {posts,columns,pose,conn,secs,max,P:params[scene.scale],exitJointIssues,exitOmitted,floorEnds,ronOmitted,notes,turnoutWarn,spacingIssues};
}

/* ---------- stoupání a zlomy ---------- */
// KROK 14: počet kolejí z názvu ve všech jazycích (dřív jen v jazyce rozhraní – v EN/DE/FR vycházelo vždy 1)
function trackCount(part){const n=part?.names||{};const t=[n.cs,n.de,n.en,n.fr].filter(Boolean).join(' | ');return /2-kolej|dvoukolej|2-gleis|zweigleis|double[- ]track|double voie|deux voies/i.test(t)?2:1;}
// stoupání kolejí na konci dílu (port) ve směru začátek → konec; off = odsazení vlevo od osy
function trackGrades(gm,port){
  const base=port==='s'?gm.gS:gm.gE,part=gm.part,W=part.width;
  if(part.typ==='segment_obl'){const Rc=gm.g.Rc,left=gm.g.turn<0;return (part.tracks||[Rc]).map(R=>({off:left?Rc-R:R-Rc,g:base*Rc/R,R}));}
  return trackCount(part)===2?[{off:W/4,g:base},{off:-W/4,g:base}]:[{off:0,g:base}];
}
// všechny spoje: hrb = stoupání před zlomem − za zlomem (kladné = konvexní/vypouklý, záporné = konkávní/vydutý)
/* KROK 96: S-oblouk (doporučení) – protisměrné oblouky musí mít mezi sebou rovnou kolej aspoň na délku jednoho vozu.
   Počítá se po kolejích: jednokolejný segment = 1 osa, dvoukolejný = 2 koleje (poloměry z názvu R=a/b, u rovných podle rozteče měřítka).
   Délka vozu 240 mm v H0 (přepočet rozchodem: TT 175, N 131); široké oblouky (od 600 mm v H0) se nehlásí. */
const SCURVE_GAUGE={H0:16.5,'Märklin':16.5,TT:12,N:9};
function railLanes(result){
  const spacing={},out=[];
  for(const gm of result.pose.values()){const p=gm.part;if(p&&p.typ==='segment_obl'&&p.tracks&&p.tracks.length===2)spacing[p.scale]=p.tracks[1]-p.tracks[0];}
  for(const gm of result.pose.values()){const part=gm.part;if(!part||!/^segment_/.test(part.typ)||!gm.g||!gm.toW)continue;
    const g=gm.g,curve=!!g.turn,sg=Math.sign(g.turn||0);let offs;
    if(curve)offs=(part.tracks&&part.tracks.length?part.tracks:[g.Rc]).map(r=>({d:(g.Rc-r)*sg,r}));
    else{const two=trackCount(part)===2&&spacing[part.scale];offs=two?[{d:spacing[part.scale]/2},{d:-spacing[part.scale]/2}]:[{d:0}];}
    offs.forEach((o,k)=>{const len=curve?o.r*Math.abs(g.turn)*D2R:g.L;
      const at=u=>{const sA=curve?u*g.L/len:u,q=g.at(sA),h=q.h*D2R,[x,y]=gm.toW(q.x-Math.sin(h)*o.d,q.y+Math.cos(h)*o.d);return {x,y,dir:norm(gm.h+q.h)};};
      out.push({seg:gm.s.id,lane:k,curve,turn:sg,R:curve?o.r:Infinity,len,at,scale:part.scale,width:part.width});});}
  return out;}
function sCurves(result){
  const L=railLanes(result),ends=[];if(!L.length)return [];
  L.forEach((ln,i)=>{const a=ln.at(0),b=ln.at(ln.len);ends.push({i,e:0,x:a.x,y:a.y,out:norm(a.dir+180)},{i,e:1,x:b.x,y:b.y,out:b.dir});});
  const tol=Math.max(1,SETTINGS.closureTolerance||3),mate=new Map();
  for(let p=0;p<ends.length;p++)for(let q=p+1;q<ends.length;q++){const A=ends[p],B=ends[q];
    if(A.i===B.i||L[A.i].seg===L[B.i].seg||Math.hypot(A.x-B.x,A.y-B.y)>tol||Math.abs(norm(A.out-B.out-180))>2)continue;
    if(!mate.has(A.i+':'+A.e)&&!mate.has(B.i+':'+B.e)){mate.set(A.i+':'+A.e,B);mate.set(B.i+':'+B.e,A);}}
  const used=new Set(),chains=[];
  const walk=(i,e)=>{const ch=[];let cur={i,fwd:e===0};while(cur&&!used.has(cur.i)){used.add(cur.i);ch.push(cur);const m=mate.get(cur.i+':'+(cur.fwd?1:0));cur=m?{i:m.i,fwd:m.e===0}:null;}return ch;};
  L.forEach((ln,i)=>{if(used.has(i))return;const f=[0,1].find(e=>!mate.has(i+':'+e));if(f!=null)chains.push(walk(i,f));});
  L.forEach((ln,i)=>{if(!used.has(i)){const c=walk(i,0);c.loop=true;chains.push(c);}});
  const res=[],seen=new Set();
  for(let ch of chains){if(ch.loop){const k=ch.findIndex(it=>L[it.i].curve);if(k<0)continue;ch=[...ch.slice(k),...ch.slice(0,k),ch[k]];}
    let last=null,straight=0,startPt=null;
    for(const it of ch){const ln=L[it.i],turn=ln.turn*(it.fwd?1:-1);
      if(!ln.curve){if(last){if(!startPt)startPt=it.fwd?ln.at(0):ln.at(ln.len);straight+=ln.len;}continue;}
      if(last&&turn!==last.turn){const k=(SCURVE_GAUGE[ln.scale]||16.5)/16.5,need=Math.round(240*k),wide=600*k,rmin=Math.min(last.R,ln.R);
        if(straight<need-0.5&&rmin<wide){const key=[last.seg,ln.seg].sort((a,b)=>a-b).join('-');
          const pt=startPt||(it.fwd?ln.at(0):ln.at(ln.len));
          if(!seen.has(key)){seen.add(key);res.push({a:last.seg,b:ln.seg,len:Math.round(straight),need,R:Math.round(rmin),pos:[pt.x,pt.y],dir:pt.dir,width:ln.width,lanes:1});}
          else{const r=res.find(x=>[x.a,x.b].sort((a,b)=>a-b).join('-')===key);if(r){r.lanes++;r.len=Math.min(r.len,Math.round(straight));}}}}
      last={turn,R:ln.R,seg:ln.seg};straight=0;startPt=null;}}
  return res;}
function kinks(result){
  const out=[],seen=new Set(),{pose,conn}=result;
  for(const [ka,kb] of conn.used){const key=[ka,kb].sort().join('|');if(seen.has(key))continue;seen.add(key);
    const [ia,pa]=ka.split(':'),[ib,pb]=kb.split(':');const A=pose.get(+ia),B=pose.get(+ib);if(!A||!B)continue;
    const ta=trackGrades(A,pa).map(t=>pa==='e'?t:{...t,g:-t.g,off:-t.off}),tb=trackGrades(B,pb).map(t=>pb==='s'?t:{...t,g:-t.g,off:-t.off});
    let hrb=-Infinity,udoli=-Infinity,worst=null,worstU=null;
    for(const a of ta){const b=tb.reduce((p,q)=>Math.abs(q.off-a.off)<Math.abs(p.off-a.off)?q:p);const k=a.g-b.g;if(k>hrb){hrb=k;worst={ga:a.g,gb:b.g};}if(-k>udoli){udoli=-k;worstU={ua:a.g,ub:b.g};}}
    const port=pa==='e'?A.pe:A.ps;out.push({a:+ia,b:+ib,pos:[port.x,port.y],dir:port.out,width:Math.max(A.part.width,B.part.width),hrb,udoli,...worst,...worstU});}
  // KROK 35: zlom na odbočce – sklon desky dílu s odbočkou ve směru odbočky (hlavní trasa × cos úhlu) proti dílu položenému na odbočku
  for(const A of pose.values()){const f=A.pf,F=A.part.dxf?.free;if(!f||!f.joined||!F)continue;const B=pose.get(f.joined);if(!B)continue;
    const ga=branchGrade(A),pb=Math.hypot(B.ps.x-f.x,B.ps.y-f.y)<=Math.hypot(B.pe.x-f.x,B.pe.y-f.y)?'s':'e';
    const tb=trackGrades(B,pb).map(t=>pb==='s'?t:{...t,g:-t.g,off:-t.off}),gb=tb.length?tb.reduce((p,q)=>Math.abs(q.off)<Math.abs(p.off)?q:p).g:0,k=ga-gb;
    out.push({a:A.s.id,b:B.s.id,pos:[f.x,f.y],dir:f.out,width:Math.max(f.width||0,B.part.width),hrb:k,udoli:-k,ga,gb,ua:ga,ub:gb,branch:true});}
  return out;
}
// KROK 35: sklon na odbočce ve směru ven z dílu [%]
function branchGrade(A){const f=A.pf,F=A.part.dxf?.free;if(!f||!F)return 0;const L=A.g.L,a0=Math.max(0,F.s-5),a1=Math.min(L,F.s+5);if(a1-a0<1e-6)return 0;
  const G=(zAt(A,a1)-zAt(A,a0))/(a1-a0)*100,dm=A.h+A.g.at(F.s).h;return G*Math.cos((f.out-dm)*D2R);}
// největší stoupání kolejí dílu [%]
function maxTrackGrade(gm){return Math.max(...['s','e'].flatMap(p=>trackGrades(gm,p).map(t=>Math.abs(t.g))));}

/* ---------- kolize (konvexní mnohoúhelníky v půdorysu + rozsah Z) ---------- */
function overlap2D(a,b,tol=0.1){ // KROK 43: bez pomocných polí (stejný výsledek, rychlejší)
  for(let k=0;k<2;k++){const poly=k?b:a;for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length],nx=-(q[1]-p[1]),ny=q[0]-p[0],L=Math.hypot(nx,ny);if(L<1e-9)continue;
    let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity;
    for(const v of a){const d=(v[0]*nx+v[1]*ny)/L;if(d<a0)a0=d;if(d>a1)a1=d;}
    for(const v of b){const d=(v[0]*nx+v[1]*ny)/L;if(d<b0)b0=d;if(d>b1)b1=d;}
    if(Math.min(a1,b1)-Math.max(a0,b0)<=tol)return false;}}
  return true;
}
// KROK 43: obdélníková obálka – kousky, jejichž obálky se nepřekrývají, se nemohou překrývat (rychlé vyřazení před SAT)
const bboxOf=pts=>{let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const p of pts){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}return [x0,y0,x1,y1];};
const bbHit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
function collisions(scene,result,parts,params){
  const out=[];const {pose,columns,secs,P}=result;
  const secOf=new Map();secs.forEach(s=>s.ids.forEach(id=>secOf.set(id,s.root)));
  const solids=[];
  for(const gm of pose.values()){const st=gm.g.cut?null:Math.max(gm.part.typ==='segment_obl'?Math.ceil(gm.part.angle/5):gm.part.typ==='segment_vyj'?12:1,Math.ceil(gm.g.L/100));const o=outline(gm,st);o.pieces.forEach((pc,i)=>{const n=o.pieces.length;const z1=zAt(gm,gm.g.L*i/n),z2=zAt(gm,gm.g.L*(i+1)/n);solids.push({kind:'seg',id:gm.s.id,sec:secOf.get(gm.s.id),pts:pc,ang:gm.h+gm.g.at(gm.g.L*(i+0.5)/n).h,w:gm.part.width,dz:Math.abs(z2-z1),lo:Math.min(z1,z2)-gm.part.height,hi:Math.max(z1,z2)});});
    if(gm.plate)for(const tr of gm.plate.tris){const pts=tr.map(k=>gm.plate.poly[k]),zz=tr.map(k=>gm.plate.z[k]);solids.push({kind:'seg',id:gm.s.id,sec:secOf.get(gm.s.id),pts,ang:gm.h,w:gm.part.width,dz:Math.max(...zz)-Math.min(...zz),lo:Math.min(...zz)-gm.part.height,hi:Math.max(...zz)});}} // KROK 31: deska z DXF
  // segment × segment: i v rámci jedné sestavy (mimo díly spojené spojem); křížení musí mít výškový rozdíl
  // horních ploch nejméně Δh nástavbového sloupku SR + bezpečnostní rezerva (N 8 mm, ostatní 10 mm)
  const joined=new Set();for(const [ka,kb] of result.conn.used){const a=+ka.split(':')[0],b=+kb.split(':')[0];joined.add(a+'-'+b);joined.add(b+'-'+a);}
  const srH=sc=>{const p=(parts||[]).find(q=>q.typ==='sloupek_nast'&&q.scale===sc);return p?p.height:null;};
  const needOf=sc=>{const h=srH(sc);return h==null?null:h+(SETTINGS.crossingMargin[sc]??SETTINGS.crossingMargin.default);};
  const pairs=new Map();
  // KROK 43: kousky seřazené podle levého okraje obálky; dvojice s nepřekrytou obálkou se přeskočí
  for(const q of solids)q.bb=bboxOf(q.pts);const ord=solids.map((q,i)=>i).sort((i,j)=>solids[i].bb[0]-solids[j].bb[0]);
  for(let ii=0;ii<ord.length;ii++){const a=solids[ord[ii]];for(let jj=ii+1;jj<ord.length;jj++){const b=solids[ord[jj]];if(b.bb[0]>=a.bb[2])break;
    if(!bbHit(a.bb,b.bb))continue;
    if(a.id===b.id||joined.has(a.id+'-'+b.id))continue;
    if(!overlap2D(a.pts,b.pts,0.5))continue;
    const k=[a.id,b.id].sort((x,y)=>x-y).join('-');const e=pairs.get(k)||{ids:[a.id,b.id].sort((x,y)=>x-y),hit:false,d:Infinity};
    if(Math.min(a.hi,b.hi)-Math.max(a.lo,b.lo)>0.1)e.hit=true;else{
      // výškový rozdíl v místě křížení: dvojice kousků s nejbližšími středy, rozdíl výšek jejich středů
      const ctr=q=>[q.pts.reduce((t,p)=>t+p[0],0)/q.pts.length,q.pts.reduce((t,p)=>t+p[1],0)/q.pts.length],ca=ctr(a),cb=ctr(b),dc=Math.hypot(ca[0]-cb[0],ca[1]-cb[1]);
      const za=a.hi-a.dz/2,zb=b.hi-b.dz/2;if(dc<(e.dc??Infinity)){e.dc=dc;e.d=Math.abs(za-zb);e.up=za>zb?a:b;e.lo=za>zb?b:a;e.cu=za>zb?ca:cb;e.cl=za>zb?cb:ca;}}
    pairs.set(k,e);}}
  // posuzují se jen dvě nejbližší úrovně: leží-li v místě křížení mezi nimi jiný díl, dvojice se přeskočí
  const between=e=>{if(!e.cu||!e.cl)return false;const zu=e.up.hi-e.up.dz/2,zl=e.lo.hi-e.lo.dz/2,m=[(e.cu[0]+e.cl[0])/2,(e.cu[1]+e.cl[1])/2],r=2,
    sq=[[m[0]-r,m[1]-r],[m[0]+r,m[1]-r],[m[0]+r,m[1]+r],[m[0]-r,m[1]+r]];
    const sb=[m[0]-r,m[1]-r,m[0]+r,m[1]+r];return solids.some(s=>s.id!==e.up.id&&s.id!==e.lo.id&&s.hi-s.dz/2>zl+1&&s.hi-s.dz/2<zu-1&&bbHit(s.bb,sb)&&overlap2D(s.pts,sq,0));};
  for(const [k,e] of pairs){const [x,y]=e.ids;
    if(!e.hit&&between(e))continue;
    if(e.hit){out.push({key:k,text:__kbLT("Segmenty #{0} a #{1} se prostorově překrývají.",[x,y]),ids:e.ids});continue;}
    // Průjezdná výška. Konstrukce: světlá výška = rozdíl horních ploch − tloušťka segmentu − žebro horního dílu
    // (žebro jen při křížení; u pater přesně nad sebou leží mimo průjezdný profil spodní dráhy).
    // Základní režim: jen upozornění s orientačním požadavkem (NEM 102 + podložka + kolej). Expert: přesný výpočet
    // nad temenem kolejnice podle zvoleného kolejiva a podložky; nedostatek = chyba.
    const scL=pose.get(e.lo?.id??x)?.part.scale,Pl=(params||{})[scL]||{},cl=SETTINGS.clearance[scL]||SETTINGS.clearance.H0;
    let reduced=true;if(e.up&&e.lo){const da=Math.abs(norm(e.up.ang-e.lo.ang));const par=Math.min(da,Math.abs(180-da))<=3;
      if(par){const t=[Math.cos(e.lo.ang*D2R),Math.sin(e.lo.ang*D2R)],off=(e.cu[0]-e.cl[0])*(-t[1])+(e.cu[1]-e.cl[1])*t[0],ins=SETTINGS.ribInset,
        lo0=-(e.lo.w/2-ins),lo1=e.lo.w/2-ins,ribs=[off-(e.up.w/2-ins),off+(e.up.w/2-ins)];reduced=ribs.some(r=>r>lo0+0.5&&r<lo1-0.5);}}
    const rib=SETTINGS.crossingMargin[scL]??SETTINGS.crossingMargin.default,Ts=Pl.Ts??5,cs=e.d-Ts-(reduced?rib:0);
    const f=v=>(Math.round(v*10)/10).toString().replace('.',__kbDec()),X=SETTINGS.track,ul=(e.lo?!scene.segs.find(q=>q.id===e.lo.id)?.noBed:X.underlay)?(X.underlayH[scL]??5):0;/* KROK 56: podložka jen u sestavy s podložím */
    const pos=e.cu&&e.cl?[(e.cu[0]+e.cl[0])/2,(e.cu[1]+e.cl[1])/2]:null,base={key:k,ids:e.ids,pos,cross:true,structural:cs,reduced};
    if(SETTINGS.expert){const th=(X.type==='bed'?X.bed:X.nobed)[scL]??5,prof=SETTINGS.catenary?cl.HL5:cl.HL4,clear=cs-ul-th;
      base.clear=clear;base.need=prof;
      if(clear<prof-0.05)out.push({...base,text:__kbLT("{0} #{1} a #{2}: průjezdná výška nad kolejnicí {3} mm, profil NEM 102 {4} vyžaduje {5} mm – konstrukce {6} mm{7} − kolej {8} mm. Potřebný rozdíl horních ploch nejméně {9} mm.",[reduced?__kbL("Křížení"):__kbL("Patra nad sebou"),x,y,f(clear),SETTINGS.catenary?__kbL("s trolejí (HL5)"):'(HL4)',prof,f(cs),ul?__kbLT(" − podložka {0} mm",[f(ul)]):'',f(th),f(prof+ul+th+Ts+(reduced?rib:0))])});
      else if(reduced)out.push({...base,level:'info',text:__kbLT("Křížení #{0} a #{1}: průjezdná výška nad kolejnicí {2} mm (profil NEM 102 {3} mm) – vyhovuje.",[x,y,f(clear),prof])});}
    else{const lo=cl.HL4+ul+(X.nobed[scL]??4),hi=cl.HL4+ul+(X.bed[scL]??9);
      if(reduced||cs<lo)out.push({...base,level:'warn',text:__kbLT("Pozor, {0} (#{1} a #{2}) – zkontrolujte průjezdnou výšku: konstrukce {3} mm (rozdíl horních ploch {4} mm − segment {5} mm{6}). Orientačně potřeba {7}–{8} mm (profil NEM 102 {9} mm{10} + kolej bez / s podložím). Přesný výpočet: režim Expert.",[reduced?__kbL("dráha se kříží"):__kbL("patra nad sebou"),x,y,f(cs),f(e.d),f(Ts),reduced?__kbLT(" − žebro {0} mm",[rib]):'',f(lo),f(hi),cl.HL4,ul?__kbLT(" + podložka {0} mm",[f(ul)]):''])});}}
  // segment × deska
  for(const s of solids)for(const b of scene.boxes){const bp=[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.d],[b.x,b.y+b.d]];
    if(Math.min(s.hi,b.top)-Math.max(s.lo,b.top-b.thick)<=0.1)continue;
    if(overlap2D(s.pts,bp)){const k='b'+b.id+'-'+s.id;if(!out.some(o=>o.key===k))out.push({key:k,text:__kbLT("Segment #{0} zasahuje do základní desky {1}.",[s.id,b.name||'#'+b.id]),ids:[s.id],boxIds:[b.id]});}}
  // KROK 11: sloupek × sloupek – patky nebo sloupky sousedních drah se překrývají
  if(P){const cs=columns.filter(c=>c.post);const ph=P.patka_vyska||0;
    for(let i=0;i<cs.length;i++)for(let j=i+1;j<cs.length;j++){const a=cs[i],b=cs[j];
      const fa=!a.shortened&&a.box&&a.foot,fb=!b.shortened&&b.box&&b.foot;
      const footHit=fa&&fb&&Math.abs(a.box.top-b.box.top)<ph+0.1&&overlap2D(a.foot,b.foot,0.5);
      const loA=a.shortened?a.low:(a.box?a.box.top:a.top),loB=b.shortened?b.low:(b.box?b.box.top:b.top);
      const postHit=Math.min(a.top,b.top)-Math.max(loA,loB)>0.1&&overlap2D(a.post,b.post,0.5);
      // patka jednoho sloupku pod sloupkem druhého (různé výšky desek se neposuzují)
      const mixHit=!footHit&&!postHit&&((fa&&Math.abs(a.box.top-loB)<ph+0.1&&overlap2D(a.foot,b.post,0.5))||(fb&&Math.abs(b.box.top-loA)<ph+0.1&&overlap2D(b.foot,a.post,0.5)));
      if(!footHit&&!postHit&&!mixHit)continue;
      const sa=a.items.map(p=>p.seg).filter(v=>v!=null),sb=b.items.map(p=>p.seg).filter(v=>v!=null),ids=[...new Set([...sa,...sb])];
      out.push({key:'pp'+i+'-'+j,text:postHit?__kbLT("Sloupky dráhy se překrývají (u dílů #{0} a #{1}) – nelze je postavit vedle sebe.",[sa[0]??'?',sb[0]??'?']):__kbLT("Patky sloupků dráhy se překrývají (u dílů #{0} a #{1}) – sloupky nelze postavit vedle sebe. Odsuňte dráhy od sebe nebo posuňte sloupky.",[sa[0]??'?',sb[0]??'?']),ids,column:a,column2:b,clash:true});}}
  // sloupek × segment (sloupek nesmí procházet jinou dráhou)
  if(P)for(const c of columns){if(!c.box)continue;const lo=c.shortened?c.low:c.box.top,hi=c.top;
    for(const s of solids){if(c.items.some(p=>secOf.get(s.id)===p.section&&p.zTop>=s.hi-s.dz-0.5&&p.zTop<=s.hi+0.5))continue;
      if(Math.min(hi,s.hi)-Math.max(lo,s.lo)<=0.1)continue;
      if(overlap2D(c.post,s.pts,0.5)){out.push({key:'p'+out.length,text:__kbLT("Sloupek koliduje se segmentem #{0}.",[s.id]),ids:[s.id],column:c});break;}}}
  // KROK 47: sloupek nebo jeho patka × základní deska (deska, na které sloupek stojí, se neposuzuje)
  if(P){const ph=P.patka_vyska||0;
    columns.forEach((c,ci)=>{const post=c.post||c.foot;if(!post)return;const lo=c.shortened?c.low:(c.box?c.box.top:0),hi=c.top??Math.max(...c.items.map(q=>q.zTop||0));
      for(const b of scene.boxes){if(c.box&&c.box.id===b.id)continue;const bp=[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.d],[b.x,b.y+b.d]],b0=b.top-(b.thick||0),b1=b.top;
        const postHit=Math.min(hi,b1)-Math.max(lo,b0)>0.1&&overlap2D(post,bp,0.5);
        const footHit=!postHit&&!c.shortened&&!!c.box&&!!c.foot&&Math.min(c.box.top+ph,b1)-Math.max(c.box.top,b0)>0.1&&overlap2D(c.foot,bp,0.5);
        if(!postHit&&!footHit)continue;const ids=[...new Set(c.items.map(q=>q.seg).filter(v=>v!=null))];
        out.push({key:'cb'+b.id+'-'+ci,text:__kbLT(postHit?"Sloupek u dílu #{0} zasahuje do základní desky {1}.":"Patka sloupku u dílu #{0} zasahuje do základní desky {1}.",[ids[0]??'?',b.name||'#'+b.id]),ids,boxIds:[b.id],column:c});}});}
  return out;
}

/* ---------- výkaz ---------- */

/* KROK 56: podloží (bed) – automatické párování segmentu s díly podloží z databáze
   oblouk: stejná osa (Rin+Rout)/2 ±1,5 mm, užší a uvnitř segmentu, úhel = n× úhel podloží, jinak větší úhel rozdělený (½, ⅓…);
   rovný: stejná šířková třída (užší o ≤ 16 mm), stejná délka, jinak zkrácený / n× + zbytek; odbočka (dxf): kód s „b“ před koncovým „y“ */
const _bedCache=new WeakMap();
function bedFor(part,parts){if(!part||!parts)return null;let m=_bedCache.get(parts);if(!m){m=new Map();_bedCache.set(parts,m);}
  const key=part.code+'|'+part.scale;if(m.has(key))return m.get(key);const r=bedFor0(part,parts);m.set(key,r);return r;}
function bedFor0(p,parts){const bs=parts.filter(b=>(b.typ==='bed_rov'||b.typ==='bed_obl')&&b.scale===p.scale);if(!bs.length)return null;
  if(p.shape==='dxf'){const c=String(p.code),bc=/y$/i.test(c)?c.replace(/y$/i,m=>'b'+m):null,b=bc&&bs.find(q=>q.code.toLowerCase()===bc.toLowerCase());return b?{items:[{code:b.code,part:b,n:1}]}:null;}
  if(p.typ==='segment_obl'||p.shape==='arc'){if(!(p.Rin>0&&p.Rout>p.Rin&&p.angle>0))return null;const ax=(p.Rin+p.Rout)/2,w=p.Rout-p.Rin;
    const c=bs.filter(b=>b.shape==='arc'&&b.Rin>0&&b.Rout>b.Rin&&b.angle>0&&Math.abs((b.Rin+b.Rout)/2-ax)<=1.5&&(b.Rout-b.Rin)<w-0.5&&b.Rin>=p.Rin-0.1&&b.Rout<=p.Rout+0.1).sort((a,b)=>b.angle-a.angle);
    for(const b of c){const k=p.angle/b.angle;if(Math.abs(k-Math.round(k))<0.01&&Math.round(k)>=1)return {items:[{code:b.code,part:b,n:Math.round(k)}]};}
    const big=c.filter(b=>b.angle>p.angle).sort((a,b)=>a.angle-b.angle)[0];if(big)return {items:[{code:big.code,part:big,n:0,frac:p.angle/big.angle,cut:p.angle,unit:'°'}]};return null;}
  const L=p.length,w=p.width;if(!(L>0&&w>0))return null;
  const c=bs.filter(b=>b.shape==='rect'&&b.length>0&&b.width>0&&b.width<w-0.5&&w-b.width<=16).sort((a,b)=>b.width-a.width||b.length-a.length);if(!c.length)return null;
  const ex=c.find(b=>Math.abs(b.length-L)<0.5);if(ex)return {items:[{code:ex.code,part:ex,n:1}]};
  const b=c[0],D=b.length;if(L<D)return {items:[{code:b.code,part:b,n:0,frac:L/D,cut:L,unit:'mm'}]};
  const n=Math.floor(L/D+1e-6),rest=L-n*D;return {items:[{code:b.code,part:b,n},...(rest>0.5?[{code:b.code,part:b,n:0,frac:rest/D,cut:rest,unit:'mm'}]:[])]};}
/* podloží celé dráhy: kusy na kódy, zkrácené díly se skládají do celých kusů (first-fit) */
/* KROK 56b: díl bez katalogového podloží – obdélník, který se vyřízne z desky podloží 40×60 (okraj 5 mm od kraje segmentu) */
function bedCutRect(p){const m=5;if(p.shape==='dxf'||!(p.typ==='segment_obl'||p.shape==='arc')){const L=p.length,w=p.width;return L>0&&w>2*m?[L,w-2*m]:null;}
  const ri=p.Rin+m,ro=p.Rout-m,t=p.angle*Math.PI/180;if(!(ro>ri&&t>0))return null;const h=Math.min(t,Math.PI)/2;return [2*ro*Math.sin(h),ro-ri*Math.cos(h)];}
function bedSheets(rects,S=[600,400]){const sheets=[];const fits=(r,W,H)=>(r[0]<=W&&r[1]<=H)?[r[0],r[1]]:(r[1]<=W&&r[0]<=H)?[r[1],r[0]]:null;
  for(const it of [...rects].sort((a,b)=>Math.max(...b.r)*Math.min(...b.r)-Math.max(...a.r)*Math.min(...a.r))){let ok=false;
    if(!fits(it.r,S[0],S[1])){sheets.push({list:[it],over:true});continue;}
    for(const sh of sheets){if(sh.over)continue;for(const row of sh.rows){const o=fits(it.r,S[0]-row.x,row.h);if(o){row.x+=o[0];sh.list.push(it);ok=true;break;}}if(ok)break;
      const free=S[1]-sh.rows.reduce((a,r)=>a+r.h,0),o=fits(it.r,S[0],free);if(o){sh.rows.push({h:o[1],x:o[0]});sh.list.push(it);ok=true;break;}}
    if(!ok){const o=fits(it.r,S[0],S[1]);sheets.push({rows:[{h:o[1],x:o[0]}],list:[it]});}}
  return sheets;}
function bedBill(scene,parts,partsByCode){const per=new Map(),noBed=[],res=Math.max(0,+(scene.bedRes??10)||0);/* KROK 58: rovné podloží podle délky + rezerva [%] */
  for(const s of scene.segs){if(s.noBed)continue;const p=partsByCode.get(s.code);if(!p||!SEGMENT_TYPES.includes(p.typ))continue;const b=bedFor(p,parts);if(!b){noBed.push(s.id);continue;}
    const straight=b.items[0].part.typ==='bed_rov'&&b.items[0].part.shape==='rect';
    if(straight){const it=b.items[0],e=per.get(it.code)||{part:it.part,whole:0,pieces:[],len:0};e.len=(e.len||0)+(s.cut&&s.cut.l!=null?(s.cut.l+(s.cut.r??s.cut.l))/2:p.length);per.set(it.code,e);continue;}
    for(const it of b.items){const e=per.get(it.code)||{part:it.part,whole:0,pieces:[]};e.whole+=it.n;if(it.frac)e.pieces.push({f:it.frac,cut:it.cut,unit:it.unit});per.set(it.code,e);}}
  /* KROK 59: katalogové kusy podloží na základních deskách – celé kusy */for(const b of scene.beds||[]){const p=partsByCode.get(b.code);if(!p||!(p.typ==='bed_rov'||p.typ==='bed_obl'))continue;const e=per.get(p.code)||{part:p,whole:0,pieces:[]};e.whole+=1;per.set(p.code,e);}
  const out=[];for(const [code,e] of per){const bins=[];for(const pc of [...e.pieces].sort((a,b)=>b.f-a.f)){const bin=bins.find(x=>x.used+pc.f<=1+1e-6);if(bin){bin.used+=pc.f;bin.list.push(pc);}else bins.push({used:pc.f,list:[pc]});}
    const byLen=e.len?Math.ceil(e.len*(1+res/100)/e.part.length-1e-9):0;
    out.push({code,part:e.part,used:e.whole+bins.length+byLen,whole:e.whole,bins,len:e.len||0,res,byLen});}
  /* KROK 56b: díly bez podloží → desky 40×60 podle měřítka */const cut=new Map();for(const id of noBed){const s=scene.segs.find(q=>q.id===id),p=partsByCode.get(s.code),r=p&&bedCutRect(p);if(!r)continue;const l=cut.get(p.scale)||[];l.push({id,r});cut.set(p.scale,l);}
  /* KROK 59: kusy desky podloží na základních deskách */for(const b of scene.beds||[]){const p=partsByCode.get(b.code);if(!p||p.typ!=='bed_deska')continue;const S=[Math.max(p.length,p.width),Math.min(p.length,p.width)],r=[b.L||S[0],b.W||S[1]];const l=cut.get(p.scale)||[];l.push({id:'P'+b.id,r});cut.set(p.scale,l);}
  const sheets=[];for(const [sc,l] of cut){const d=parts.find(q=>q.typ==='bed_deska'&&q.scale===sc);const S=d&&d.length>0&&d.width>0?[Math.max(d.length,d.width),Math.min(d.length,d.width)]:[600,400];sheets.push({scale:sc,part:d||null,size:S,sheets:bedSheets(l,S)});}
  return {rows:out,noBed,sheets};}
function bill(scene,parts,partsByCode,result,prices,currency='CZK'){
  const counts=new Map();const add=(code,n=1)=>counts.set(code,(counts.get(code)||0)+n);
  // hotová Rondela: celé balení (segmenty, nájezd, výjezd, sloupky) jako výrobky – základní kruh + n× nástavbový kruh
  const rons=new Map();for(const s of scene.segs){if(s.ron){if(!rons.has(s.ron.id))rons.set(s.ron.id,s.ron);if(s.ronSw)add(s.code);continue;}add(s.code);} // KROK 33: segment s odbočkou v Rondele navíc
  const missing=[];let bestSetsAll=0;const zNeed=new Map();

  const price=code=>prices?.get(String(code).toUpperCase())?.[currency]??null;
  const rows=[];
  // standardní díly zkrácené na míru (režim Expert): v poznámce délky, na které se zkrátí
  const cutsBy=new Map();for(const s of scene.segs)if(s.cut?.piece&&!s.ron){const l=cutsBy.get(s.code)||[];const f=v=>(Math.round(v*10)/10).toString().replace('.',__kbDec());l.push(s.cut.edge?f(s.cut.l)+' / '+f(s.cut.r)+' mm ∠'+f(s.cut.ang)+'°':f(s.cut.l)+' mm');cutsBy.set(s.code,l);}
  for(const [code,used] of counts){const p=partsByCode.get(code),r=row(p,code,used),cl=cutsBy.get(code);if(cl){r.note=__kbLT("Upravený díl: {0}× zkrátit na {1} – provedeno v Expert módu",[cl.length,cl.join(', ')]);r.adjusted=true;}rows.push(r);}
  {const rc=new Map();const put=(code,name,n)=>{const e=rc.get(code)||{name,n:0};e.n+=n;rc.set(code,e);};
    for(const r of rons.values()){put(r.base,r.baseName,1);if(r.n&&r.ext)put(r.ext,r.extName,r.n);}
    for(const [code,e] of rc)rows.push({...row({names:{cs:e.name,get loc(){return this[window.__kbLang?__kbLang():'cs']||this.cs;}},pack:1},code,e.n),note:__kbL("hotová Rondela – kompletní balení")});}
  // sloupky z balení Rondely se nepočítají (sloupek nesoucí díl mimo balení ano)
  const cols=result.columns.filter(c=>!c.items.every(p=>p.kit));
  function row(p,code,used,packsOverride){const pack=p?.pack||1;const packs=packsOverride??Math.ceil(used/pack);const pr=price(code);return {code,name:p?.names.loc||code,used,pack,packs,spare:packs*pack-used,price:pr,total:pr==null?null:pr*packs};}
  const scales=[...new Set(cols.map(c=>c.scale||scene.scale))];
  for(const sc of scales){const find=(typ,pred=()=>true)=>parts.find(p=>p.typ===typ&&p.scale===sc&&pred(p));
  const sNeed={},seNeed=new Map();let srNeed=0;
  for(const c of cols){if((c.scale||scene.scale)!==sc||c.error||!c.base)continue;if(c.kind==='SE')seNeed.set(c.code,(seNeed.get(c.code)||0)+1);else sNeed[c.base]=(sNeed[c.base]||0)+1;srNeed+=c.sr;}
  // sloupky S1–S12 a sada S1–S12 podle ceny
  const sPart=k=>find('sloupek_zakl',p=>new RegExp('S'+k+'(?!\\d)').test(p.code)||new RegExp('\\bS'+k+'\\b').test(p.names.cs||p.names.loc));
  const setPart=find('sloupek_sada');
  const needK=k=>sNeed['S'+k]||0;
  let bestSets=0,bestCost=Infinity;
  const maxSets=setPart?Math.ceil(Math.max(0,...Array.from({length:12},(_,i)=>needK(i+1)))/2):0;
  for(let n=0;n<=maxSets;n++){
    const setPrice=n?price(setPart.code):0;
    let cost=n?(setPrice==null?Infinity:n*setPrice):0;
    for(let k=1;k<=12;k++){const rest=Math.max(0,needK(k)-2*n);if(!rest)continue;const p=sPart(k);const pr=p?price(p.code):null;cost+=pr==null?(n?Infinity:0):Math.ceil(rest/(p.pack||12))*pr;}
    if(cost<bestCost-1e-9){bestCost=cost;bestSets=n;}
  }
  if(bestSets)rows.push({...row(setPart,setPart.code,bestSets*24,bestSets),note:__kbL("výhodnější než jednotlivá balení")});
  for(let k=1;k<=12;k++){const need=Math.max(0,needK(k)-2*bestSets);if(!need)continue;const p=sPart(k);if(!p){missing.push(sc+' S'+k);continue;}rows.push(row(p,p.code,need));}
  // výjezdové sloupky SE: běžné sloupky v baleních po 12 (SE540 obsahuje vše potřebné, nástavec se nevykazuje)
  for(const [code,need] of seNeed){const p=partsByCode.get(code);rows.push(row(p,code,need));}
  if(srNeed){const p=find('sloupek_nast');if(p)rows.push(row(p,p.code,srNeed));else missing.push(sc+' SR');}
  {let n1=0,n2=0,ns=0;for(const c of cols){if((c.scale||scene.scale)!==sc||c.error||!c.spacer)continue;n1+=c.spacer.a1;n2+=c.spacer.a2;ns+=2;}
   for(const [mm,n] of [[1,n1],[2,n2]])if(n){const p=find('podlozka_sloupku',q=>Math.abs((q.height||0)-mm)<0.05);if(p)rows.push(row(p,p.code,n));else missing.push(sc+__kbLT(" podložka {0} mm",[mm]));}
   if(ns){const p=find('sroub_dlouhy');if(p)rows.push(row(p,p.code,ns));else missing.push(sc+__kbL(" delší šroub"));}}
  bestSetsAll+=bestSets;}
  for(const sc of new Set(result.columns.filter(c=>c.zEnd&&!c.error).map(c=>c.scale||scene.scale))){const zN=result.columns.filter(c=>(c.scale||scene.scale)===sc&&c.zEnd&&!c.error).length;
    if(zN){const p=parts.find(q=>q.typ==='koncovka_z'&&q.scale===sc);if(p)zNeed.set(p.code,{p,n:(zNeed.get(p.code)?.n||0)+zN});else missing.push(sc+__kbL(" koncovka Z"));}}
  for(const {p,n} of zNeed.values())rows.push(row(p,p.code,n));
  {const bb=bedBill(scene,parts,partsByCode),f=v=>(Math.round(v*10)/10).toString().replace('.',__kbDec());/* KROK 56: podloží */
   for(const g of bb.sheets){const n=g.sheets.length,list=g.sheets.map((sh,i)=>(i+1)+': '+sh.list.map(it=>'#'+it.id+' '+f(it.r[0]/10)+'×'+f(it.r[1]/10)+' cm').join(', ')+(sh.over?' ⚠':'')).join('; ');if(g.part){const r=row(g.part,g.part.code,n);r.bed=true;r.note=__kbLT("plán řezu desek podloží: deska {0}",[list]);rows.push(r);}else missing.push(g.scale+__kbL(" deska podloží 40×60"));}
   for(const e of bb.rows){const r=row(e.part,e.code,e.used);r.bed=true;const cuts=e.bins.filter(x=>x.list.length);if(e.len)r.note=__kbLT("rovné podloží: dráha celkem {0} m + {1} % rezerva = {2} m",[f(e.len/1000).replace(/(\d)$/,'$1'),e.res,f(e.len*(1+e.res/100)/1000)]);else if(cuts.length)r.note=__kbLT("podloží – {0}× rozříznout: {1}",[cuts.length,cuts.map(x=>x.list.map(pc=>pc.unit==='°'?f(pc.cut)+'°':f(pc.cut/10)+' cm').join(' + ')).join('; ')]);rows.push(r);}}
  const total=rows.reduce((a,r)=>a+(r.total??0),0);const incomplete=rows.some(r=>r.price==null);
  return {rows,total,incomplete,missing,sets:bestSetsAll};
}

return {normLock,railLanes,sCurves,bedFor,bedBill,bedCutRect,kinks,branchGrade,trackGrades,maxTrackGrade,trackCount,SETTINGS,parseCSV,readParts,readScaleParams,readPrices,localGeom,locks,compatible,createScene,layout,outline,zAt,connections,sections,supports,collisions,bill,strutSet,strutFor,spacerText,rondelaMatch,rondelaCode,boxUnder,exitAutoTilt,levelFor,nearestLevels,columnComposition,maxSpacing,maxSpacingDefault,dxfShape,attachDxf,pointInPoly,overlap2D,leftNormal,norm,rot,trackRadii};
})();

