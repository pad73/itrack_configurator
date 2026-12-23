// screenshots for the manual; usage: node shots.js LANG [names…]
const {chromium}=require('playwright');const LANG=process.argv[2]||'en',ONLY=process.argv.slice(3);
const OUT='raw/'+LANG+'/';require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1600,height:1000},deviceScaleFactor:1});p.on('pageerror',e=>console.log('PAGEERR',e.message));
const W=t=>p.waitForTimeout(t);
const fs=require('fs');const load=async(view,mod)=>{await p.goto('http://localhost:'+(process.env.PORT||8772)+'/index.html');await p.evaluate(()=>{try{localStorage.clear();sessionStorage.clear()}catch(e){}});await p.reload();await W(2500);await p.selectOption('#langSelect',LANG);await W(500);
  const sc=JSON.parse(fs.readFileSync('demo.itrack','utf8'));if(view){const [cx,cy,w]=view;const h=w*817/1008;sc.view={x:cx-w/2,y:cy-h/2,w,h};}const NM=NAMES[LANG]||{};for(const g of sc.drahy.segs)if(NM[g.sname])g.sname=NM[g.sname];sc.name=NM._name||sc.name;if(mod)mod(sc);fs.writeFileSync('/tmp/shot.itrack',JSON.stringify(sc));
  await p.setInputFiles('#projectFileInput','/tmp/shot.itrack');await W(3500);};
const open=async(sel,on=true)=>p.evaluate(([s,on])=>{const d=document.querySelector(s);if(d&&d.tagName==='DETAILS')d.open=on;},[sel,on]);
const openByText=async(txt,on=true)=>p.evaluate(([t,on])=>{for(const d of document.querySelectorAll('details')){const s=d.querySelector('summary');if(s&&s.textContent.trim().startsWith(t))d.open=on;}},[txt,on]);
const sel=async ids=>{await p.evaluate(ids=>{ITrackBridge.setSelIds(ids);ITrackBridge.refresh&&ITrackBridge.refresh();},ids);await W(600);};
const shot=async(name,clip)=>{await p.screenshot({path:OUT+name+'.png',clip});console.log('shot',name);};
const el=async(name,css,pad=4)=>{const r=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height}},css);
  if(!r){console.log('MISSING',css);return;}await shot(name,{x:Math.max(0,r.x-pad),y:Math.max(0,r.y-pad),width:r.width+2*pad,height:Math.min(1000-r.y,r.height+2*pad)});};
const box=async css=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height]},css);
const NAMES={cs:{'Main line':'Hlavní trať','Upper line':'Horní trať','Ramp':'Rampa',_name:'I-Track ukázkové kolejiště'},de:{'Main line':'Hauptstrecke','Upper line':'Obere Strecke','Ramp':'Rampe',_name:'I-Track Beispielanlage'}};
const S={};
S.window=async()=>{await load();await p.click('#fitBtn');await W(500);await shot('window');
  const B=await p.evaluate(()=>{const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]};const o={};
    for(const id of ['undoBtn','redoBtn','newProjectBtn','loadProjectBtn','saveProjectBtn','importAssemblyBtn','exportAssemblyBtn','fitBtn','fitAreaBtn','measureZBtn','kbZqBtn','measureXYBtn','kbSelWinBtn','toggle3D','kbAlignZBtn','perf175Button','objectLayer','gridStep'])o[id]=r(document.getElementById(id));
    const row2=[...document.querySelectorAll('button')].filter(b=>{const q=b.getBoundingClientRect();return q.width&&q.y>95&&q.y<115&&q.x>280&&q.x<620}).sort((a,b)=>a.getBoundingClientRect().x-b.getBoundingClientRect().x);o.row2=row2.map(r);
    const leg=[...document.querySelectorAll('body *')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&q.height<30&&q.y>940&&q.y<990&&q.x>285&&q.right<1325&&!e.children.length&&e.textContent.trim()});o.legRight=Math.max(...leg.map(e=>e.getBoundingClientRect().right));return o;});
  require('fs').writeFileSync(OUT+'window.json',JSON.stringify(B));};
S.plan=async()=>{await load();await p.click('#fitBtn');await W(500);const r=await box('svg#workspace')||await box('#workspace');console.log('ws',r);};

S.selpart=async()=>{await load();await p.click('#fitBtn');await W(400);await sel([45]);await open('#dr-kbAccSel');await W(500);
  await shot('sel_full');const r=await box('#dr-kbAccSel');console.log('sel',r);};

S.probe=async()=>{await load();await p.click('#fitBtn');await W(400);await sel([45]);await open('#dr-kbAccSel');await W(500);
  const r=await p.evaluate(()=>{const o=[];const pal=[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return r.y>330&&r.y<370&&r.x>420&&r.x<800});
   pal.forEach(b=>o.push('PAL '+(b.title||b.getAttribute('aria-label')||b.textContent).slice(0,90)));
   const sp=document.querySelector('#dr-kbAccSel');sp.querySelectorAll('button,select,input,h4,h5,.kb-sub,label').forEach(e=>{const t=(e.title||e.textContent||e.value||'').replace(/\s+/g,' ').trim().slice(0,70);if(t)o.push(e.tagName+' '+t)});return o});
  console.log(r.join('\n'));};

S.probe2=async()=>{await load();await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await W(800);
  const r=await p.evaluate(()=>{const o=[];const seen=new Set();
   document.querySelectorAll('details').forEach(d=>{const sm=d.querySelector('summary');o.push('### '+(sm?sm.textContent.replace(/\s+/g,' ').trim().slice(0,40):d.id));
    d.querySelectorAll('button,label,h4,select').forEach(e=>{if(e.closest('details')!==d)return;const t=(e.title||e.textContent||'').replace(/\s+/g,' ').trim().slice(0,110);if(t&&!seen.has(t)){seen.add(t);o.push(' '+e.tagName[0]+' '+t)}})});
   o.push('### TOPBAR');document.querySelectorAll('.toolbar button, .topbar button, [class*=toolbar] button').forEach(e=>{const t=(e.title||e.textContent).replace(/\s+/g,' ').trim().slice(0,110);if(t&&!seen.has(t)){seen.add(t);o.push(' '+t)}});return o});
  console.log(r.join('\n'));};

S.probe3=async()=>{await load();const r=await p.evaluate(()=>[...document.querySelectorAll('button,input,select,a,label')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.y<135&&r.x>280}).map(b=>{const r=b.getBoundingClientRect();return Math.round(r.x)+','+Math.round(r.y)+' '+b.tagName+'#'+b.id+' '+(b.title||b.getAttribute('aria-label')||b.textContent).replace(/\s+/g,' ').trim().slice(0,100)}));console.log(r.join('\n'));};

const tall=async(h)=>{await p.setViewportSize({width:1600,height:h});await W(400);};
const wheel=async(x,y,n)=>{await p.mouse.move(x,y);for(let i=0;i<Math.abs(n);i++){await p.mouse.wheel(0,n<0?-100:100);await W(60);}await W(400);};
const DIDX={'Layers':0,'Baseboards':1,'Rondela':2,'Base frames':3,'Summary':8,'💬 Notes':9,'Checks':10,'Tracks':12,'Track bed':13,'Selected part':14,'Expert mode':15};
const DSEL={'💬 Notes':'#kbNotesPanel','Checks':'#dr-kbAccChk','Track bed':'#dr-kbAccBed','Selected part':'#dr-kbAccSel','Expert mode':'#dr-kbAccEx'};
const detailsOf=async(t)=>p.evaluate(([t,i,q])=>{const d=q?document.querySelector(q):t==='Tracks'?document.getElementById('dr-segKind')?.closest('details'):document.querySelectorAll('details')[i];if(!d)return false;d.open=true;d.setAttribute('data-shot',t);return true},[t,DIDX[t],DSEL[t]]);
const elShot=async(name,css,pad=3)=>{const e=await p.$(css);if(!e){console.log('MISSING',css);return}await e.screenshot({path:OUT+name+'.png'});console.log('shot',name);};
S.ws=async()=>{await load();await p.click('#fitBtn');await W(500);await shot('plan_demo',{x:300,y:160,width:978,height:760});};
S.d3=async()=>{await load();await p.click('#toggle3D');await W(4000);await shot('3d_iso',{x:420,y:290,width:780,height:540});};
S.left=async()=>{await load();await tall(1800);await p.evaluate(()=>{const b=document.querySelector('#dr-checksToggle');b&&b.click()});for(const t of ['Layers','Baseboards','Rondela','Base frames','Summary','💬 Notes','Checks'])await detailsOf(t);await W(600);
  for(const [n,t] of [['layers','Layers'],['baseboards','Baseboards'],['frames','Base frames'],['summary','Summary'],['notes','💬 Notes'],['checks','Checks']])await elShot('left_'+n,`details[data-shot="${t}"]`);await tall(1000);};
S.right=async()=>{await load();await tall(2200);await sel([45]);for(const t of ['Tracks','Track bed','Selected part','Expert mode'])await detailsOf(t);await W(800);
  fs.writeFileSync(OUT+'sel_h4.json',JSON.stringify(await p.evaluate(()=>{const d=document.querySelector('details[data-shot="Selected part"]');const t=d.getBoundingClientRect().top;return [...d.querySelectorAll('h4')].filter(h=>h.getBoundingClientRect().width).map(h=>[h.textContent.trim(),Math.round(h.getBoundingClientRect().top-t)])})));
  for(const [n,t] of [['tracks','Tracks'],['bed','Track bed'],['sel','Selected part']])await elShot('right_'+n,`details[data-shot="${t}"]`);await p.check('#dr-expertOn');await W(800);await elShot('right_expert','details[data-shot="Expert mode"]');await tall(1000);};
S.palette=async()=>{await load();await p.click('#fitBtn');await W(400);await sel([45]);const r=await p.evaluate(()=>{const b0=[...document.querySelectorAll('button')].find(b=>b.getBoundingClientRect().width&&/(Ctrl|Strg)\+D\)/.test(b.title));if(!b0)return null;const c=b0.parentElement.getBoundingClientRect();return [c.x-4,c.y-4,c.width+8,c.height+8]});
  console.log('pal',r);if(r)await shot('palette',{x:r[0],y:r[1],width:r[2],height:r[3]});};
S.addmode=async()=>{await load([1400,1150,2900]);await p.click('#dr-segAdd');await W(800);await shot('addmode',{x:300,y:160,width:978,height:760});await p.keyboard.press('Escape');};
S.zoomramp=async()=>{await load([1650,620,2700]);await shot('zoom_ramp',{x:300,y:160,width:978,height:760});};

S.ron=async()=>{await load([3300,650,1500]);await shot('ron_plan',{x:300,y:160,width:978,height:760});await detailsOf('Rondela');await W(300);
  await p.click('#dr-ronAdd');await W(1200);await shot('ron_dialog_full');
  const r=await p.evaluate(()=>{const c=[...document.querySelectorAll('div,dialog,section')].filter(e=>{const s=getComputedStyle(e);const b=e.getBoundingClientRect();return (s.position==='fixed'||s.position==='absolute')&&b.width>250&&b.height>150&&b.width<1200&&/Rondel/.test(e.innerText)});c.sort((a,b)=>a.getBoundingClientRect().width*a.getBoundingClientRect().height-b.getBoundingClientRect().width*b.getBoundingClientRect().height);
    return c.slice(0,3).map(e=>{const b=e.getBoundingClientRect();return [e.id,e.className,Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height),e.innerText.replace(/\s+/g,' ').slice(0,400)]})});console.log(JSON.stringify(r,null,0));if(r[0])fs.writeFileSync(OUT+'ron.json',JSON.stringify(r[0].slice(2,6)));};

const dlg=async(name,re)=>{const r=await p.evaluate(re=>{const R=new RegExp(re);const c=[...document.querySelectorAll('div,dialog,section,aside')].filter(e=>{const s=getComputedStyle(e);const b=e.getBoundingClientRect();return (s.position==='fixed'||s.position==='absolute')&&s.display!=='none'&&s.visibility!=='hidden'&&b.width>200&&b.height>100&&b.width<1500&&R.test(e.innerText)});
  c.sort((a,b)=>{const A=a.getBoundingClientRect(),B=b.getBoundingClientRect();return A.width*A.height-B.width*B.height});const e=c[0];if(!e)return null;const b=e.getBoundingClientRect();return {x:Math.max(0,b.x-2),y:Math.max(0,b.y-2),width:Math.min(b.width+4,1600-b.x),height:Math.min(b.height+4,(window.innerHeight)-Math.max(0,b.y-2)),id:e.id,cls:e.className,t:e.innerText.replace(/\s+/g,' ').slice(0,300)}},re);
  console.log(name,JSON.stringify(r));if(r)await shot(name,{x:r.x,y:r.y,width:r.width,height:r.height});};
const clickBtn=async re=>p.evaluate(re=>{const R=new RegExp(re);const b=[...document.querySelectorAll('button')].find(b=>{const r=b.getBoundingClientRect();return r.width&&R.test((b.title||'')+' '+b.textContent)});if(b){b.click();return true}return false},re);
S.bill=async()=>{await load();await p.click('#exportParts');await W(1500);await dlg('bill','Parts bill|Výkaz dílů|Stückliste|Teileliste');};
S.print=async()=>{await load();await p.evaluate(()=>{window.print=()=>{}});await p.click('#kbPrintBtn');await W(1500);await dlg('print','Print|Tisk|Drucken');};
S.selwin=async()=>{await load([1650,620,2700]);await sel([45]);await p.click('#kbSelWinBtn');await W(1200);await dlg('selwin','Slope|Sklon|Neigung');};
S.joinwin=async()=>{await load();await sel([38]);await open('#dr-kbAccSel');await W(300);console.log('btn',await clickBtn('Finds connections of free track ends|Najde spojení volných konců|Sucht Verbindungen freier'));await W(2500);await dlg('joinwin','free ends|volné konce|reie Enden');};
S.bedon=async()=>{await load([1500,1700,2400]);await sel([1]);await open('#dr-kbAccSel');await W(300);
  const ok=await p.evaluate(()=>{const l=[...document.querySelectorAll('label')].find(l=>/Track bed under assembly/.test(l.textContent)&&l.getBoundingClientRect().width);if(!l)return false;const i=l.querySelector('input')||document.getElementById(l.htmlFor);i.click();return true});console.log('bed',ok);await W(1500);
  await sel([]);await W(500);await shot('bed_plan',{x:300,y:160,width:978,height:760});await p.click('#toggle3D');await W(4000);await shot('bed_3d',{x:420,y:290,width:780,height:540});};

S.bedprobe=async()=>{await load([1500,1700,2400]);await sel([1]);await open('#dr-kbAccSel');await W(300);
  await p.evaluate(()=>{const l=[...document.querySelectorAll('label')].find(l=>/Track bed under assembly/.test(l.textContent)&&l.getBoundingClientRect().width);(l.querySelector('input')||document.getElementById(l.htmlFor)).click()});await W(1500);
  console.log(await p.evaluate(()=>{const sc=ITrackBridge.getScene();const g=sc.drahy?sc.drahy.segs[0]:sc.segs[0];return JSON.stringify(Object.keys(g))+' '+JSON.stringify(g.bed)+' layers '+JSON.stringify((ITrackMain.state?ITrackMain.state.layers:[]).map(l=>l.name))+' bedels '+document.querySelectorAll('[class*=bed]').length}));};

const scr=(view,wx,wy)=>{const [cx,cy,w]=view,h=w*817/1008,k=1008/w;return [285+(wx-(cx-w/2))*k,144+(wy-(cy-h/2))*k];};
S.bed3d=async()=>{await load();await p.click('#toggle3D');await W(4000);await wheel(700,560,-4);await shot('bed_3d',{x:300,y:160,width:978,height:760});};
S.mz=async()=>{const V=[1100,1500,1600];await load(V);await p.click('#measureZBtn');await W(400);let [x,y]=scr(V,1400,1311);await p.mouse.click(x,y);await W(500);[x,y]=scr(V,880,1650);await p.mouse.click(x,y);await W(1200);
  await shot('measurez',{x:300,y:160,width:978,height:760});await dlg('measurez_box','learance|průjezd|Durchfahrt|Abstand|mezera');};
S.kink=async()=>{const V=[1650,620,2700];await load(V,sc=>{for(const g of sc.drahy.segs)if(g.id===45)g.grade=1.5;});await shot('kink_plan',{x:300,y:160,width:978,height:760});
  await tall(1600);await p.evaluate(()=>{const d=document.querySelector('#dr-kbAccChk');d.open=true;const b=document.querySelector('#dr-checksToggle');b&&/Expand|Rozbalit|Aufklappen/.test(b.textContent)&&b.click()});await W(600);await elShot('kink_checks','#dr-kbAccChk');await tall(1000);};

S.bedcmp=async()=>{const V=[1250,1650,1500];await load(V);await shot('bed_on',{x:300,y:160,width:978,height:760});
  await load(V,sc=>{for(const g of sc.drahy.segs)g.noBed=true;});await shot('bed_off',{x:300,y:160,width:978,height:760});
  await p.click('#toggle3D');await W(4000);await shot('3d_nobed',{x:420,y:290,width:780,height:540});};

S.probe4=async()=>{await load();console.log(JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('details')].map((d,i)=>[i,d.id,d.className,(d.querySelector('summary')||{}).textContent?.trim().slice(0,25)]))));};

S.probe5=async()=>{await load();await tall(2200);await sel([45]);for(const t of ['Tracks','Track bed','Selected part','Expert mode'])console.log(t,await detailsOf(t));await W(800);
 console.log(await p.evaluate(()=>[...document.querySelectorAll('details[data-shot]')].map(d=>d.dataset.shot+':'+d.open+':'+(d.querySelector('summary')||{}).textContent.trim().slice(0,20)+':'+d.getBoundingClientRect().height).join(' | ')));
 console.log(await p.evaluate(()=>{const e=document.getElementById('dr-expertOn');let x=e,o=[];while(x){const s=getComputedStyle(x);if(s.display==='none'||s.visibility==='hidden'||x.hidden)o.push(x.tagName+'#'+x.id+'.'+x.className);x=x.parentElement}return o.join(' < ')}));};

S.probe6=async()=>{await load();await sel([45]);await open('#dr-kbAccSel');await W(500);
 const txt=sel=>p.evaluate(sel=>{const r=document.querySelector(sel);if(!r)return'-';return [...r.querySelectorAll('button,label,option,h4,summary')].filter(e=>e.getBoundingClientRect().width||e.tagName==='OPTION').map(e=>e.textContent.replace(/\s+/g,' ').trim()).filter(t=>t&&t.length<70).join(' ¦ ')},sel);
 console.log('SEL:',await txt('#dr-kbAccSel'));
 console.log('PAL:',await p.evaluate(()=>{const b0=[...document.querySelectorAll('button')].find(b=>b.getBoundingClientRect().width&&/(Ctrl|Strg)\+D\)/.test(b.title));return [...b0.parentElement.querySelectorAll('button')].map(b=>b.title.slice(0,60)).join(' ¦ ')}));
 await p.evaluate(()=>{window.print=()=>{}});await p.click('#kbPrintBtn');await W(800);console.log('PRINT:',await txt('#kbPrintDialog'));await p.keyboard.press('Escape');
 await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
 await p.click('#exportParts');await W(1000);console.log('BILL:',(await p.evaluate(()=>document.getElementById('partsDialog').innerText.replace(/\s+/g,' ').slice(0,700))));
 await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
 await p.click('#toggle3D');await W(2500);console.log('3D:',await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.y>130&&r.y<200&&r.x>280&&r.x<1330}).map(b=>b.textContent.trim()||b.title).join(' ¦ ')));
 console.log('EXP:',await p.evaluate(()=>[...document.querySelectorAll('#dr-kbAccEx button')].map(b=>b.textContent.trim()).filter(Boolean).join(' ¦ ')));
 console.log('BB:',await p.evaluate(()=>[...document.querySelectorAll('details')].slice(0,4).map(d=>[...d.querySelectorAll('button')].map(b=>b.textContent.trim()).filter(Boolean).join(' ¦ ')).join(' || ')));};
for(const k of Object.keys(S))if(!ONLY.length||ONLY.includes(k))await S[k]();
await b.close();})();
