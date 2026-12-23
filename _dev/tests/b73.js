const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1600,height:1100}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))errs.push(m.text())});
const ok=(n,c,x)=>console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+JSON.stringify(x):''));
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
await p.setInputFiles('#projectFileInput',''+(process.env.ITRACK_T||__dirname+'/..')+'/scenes/scene01.itrack');await p.waitForFunction(()=>ITrackMain.boards.length>20,null,{timeout:20000});await p.waitForTimeout(1500);
const H=await p.evaluate(()=>{const P=ITrackMain.boardPolygon(ITrackMain.boards.find(x=>x.id===165));const xs=P.map(q=>q[0]),ys=P.map(q=>q[1]);return {x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}});
await p.evaluate(H=>{const sc=JSON.parse(JSON.stringify(ITrackBridge.getScene()));sc.segs=sc.segs.filter(x=>[242,243,244,245].includes(x.id));let id=sc.nextId;sc.beds=[{id:id++,code:'hct9662b',x:H.x0+520,y:H.y1-200,h:0,layer:6},{id:id++,code:'hct9655b',x:H.x0+540,y:H.y1-200,h:0,layer:6,noColl:true}];sc.nextId=id;ITrackBridge.setScene(sc);},H);
await p.evaluate(()=>ITrackMain.fitAll());await p.waitForTimeout(300);
const toScr=(x,y)=>p.evaluate(([x,y])=>{const s=document.getElementById('gridRect').ownerSVGElement;const pt=s.createSVGPoint();pt.x=x;pt.y=y;const q=pt.matrixTransform(s.getScreenCTM());return [q.x,q.y]},[x,y]);
let c=await toScr(H.x0+600,H.y1-200);await p.mouse.move(c[0],c[1]);for(let i=0;i<4;i++){await p.mouse.wheel(0,-300);await p.waitForTimeout(120);}await p.waitForTimeout(400);
const accOpen=()=>p.evaluate(()=>({sel:document.getElementById('dr-kbAccSel').open,bed:document.getElementById('dr-kbAccBed').open}));
const acc0=await accOpen();
const rect=sel=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||e.hidden||e.offsetParent===null&&getComputedStyle(e).position!=='fixed')return null;const r=e.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)};},sel);
// --- A: track part palette
const segBox=id=>p.evaluate(id=>{const e=document.querySelector(`polygon.seg[data-seg="${id}"]`);const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2};},id);
let s=await segBox(244);await p.mouse.click(s.cx,s.cy);await p.waitForTimeout(400);
let pa=await rect('#dr-palette');ok('track palette shown above the part (not over it)',pa&&pa.y+pa.h<=s.y+1,{pa,s:{y:Math.round(s.y)}});
await p.click('#dr-tbRotR');await p.waitForTimeout(400);let pa2=await rect('#dr-palette');ok('track palette stays after rotate',pa2&&pa2.x===pa.x&&pa2.y===pa.y,[pa,pa2]);
await p.click('#dr-tbRotL');await p.waitForTimeout(300);
s=await segBox(242);await p.mouse.click(s.cx,s.cy);await p.waitForTimeout(400);let pa3=await rect('#dr-palette');ok('track palette moves to newly selected part',pa3&&(pa3.x!==pa.x),[pa,pa3]);
ok('right-panel sections not auto-opened',JSON.stringify(await accOpen())===JSON.stringify(acc0),[acc0,await accOpen()]);
// --- B: board palette
await p.mouse.click(20,20);
let bp=await toScr(H.x0+60,H.y0+60);await p.mouse.click(bp[0],bp[1]);await p.waitForTimeout(400);
const swap=()=>p.evaluate(()=>{const e=[...document.querySelectorAll('.workspace-wrap > .it-palette')].find(x=>!x.hidden&&x.id!=='kb-msel'&&x.id!=='dr-palette');if(!e)return null;const r=e.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y)};});
let sw1=await swap();ok('board palette shown',!!sw1,{sel:await p.evaluate(()=>ITrackMain.selectedCount)});
await p.evaluate(()=>{ITrackMain.saveForUndo();const b=ITrackMain.boards.find(x=>x.id===165);b.rot=((b.rot||0)+90)%360;ITrackMain.render();});await p.waitForTimeout(300);
let sw2=await swap();ok('board palette stays after board rotates',sw1&&sw2&&sw1.x===sw2.x&&sw1.y===sw2.y,[sw1,sw2]);
await p.keyboard.press('Control+z');await p.waitForTimeout(300);await p.mouse.click(20,20);await p.waitForTimeout(200);
// --- C: bed palette, flip, cycling
const bedIds=await p.evaluate(()=>ITrackBridge.getScene().beds.map(b=>b.id));
const bedPt=await p.evaluate(ids=>{const e=document.querySelector(`[data-bed="${ids[1]}"]`);const r=e.getBoundingClientRect();for(let fy=0.1;fy<0.95;fy+=0.05)for(let fx=0.05;fx<0.95;fx+=0.03){const x=r.x+r.width*fx,y=r.y+r.height*fy;const st=document.elementsFromPoint(x,y).map(q=>q.dataset?.bed).filter(Boolean);if(st.includes(String(ids[0]))&&st.includes(String(ids[1])))return [x,y];}return null;},bedIds);console.log('overlap point',bedPt);
await p.mouse.click(bedPt[0],bedPt[1]);await p.waitForTimeout(400);
const selState=()=>p.evaluate(()=>({beds:ITrackBridge.selIds().filter(i=>i<0).map(i=>-i),segs:ITrackBridge.selIds().filter(i=>i>0),boards:ITrackMain.selectedBoards.map(b=>b.id)}));
let s1=await selState();
await p.mouse.click(bedPt[0],bedPt[1]);await p.waitForTimeout(400);let s2=await selState();
await p.mouse.click(bedPt[0],bedPt[1]);await p.waitForTimeout(400);let s3=await selState();
await p.mouse.click(bedPt[0],bedPt[1]);await p.waitForTimeout(400);let s4=await selState();
await p.mouse.click(bedPt[0],bedPt[1]);await p.waitForTimeout(400);let s5=await selState();ok('repeated click cycles: bed → bed below → baseboards → back to first',s1.beds.length===1&&s2.beds.length===1&&s2.beds[0]!==s1.beds[0]&&s3.boards.length===1&&!s3.beds.length&&s4.boards.length===1&&s4.boards[0]!==s3.boards[0]&&JSON.stringify(s5)===JSON.stringify(s1),[s1,s2,s3,s4,s5]);
// select arc bed only
await p.mouse.click(20,20);await p.waitForTimeout(200);
await p.evaluate(id=>ITrackBridge.setSelIds([-id]),bedIds[0]);await p.waitForTimeout(400);
let km=await rect('#kb-msel');const flipVis=await p.evaluate(()=>{const b=document.querySelector('#kb-msel [data-k=flip]');return b&&!b.hidden;});
ok('bed palette has ⇋ for arc piece',flipVis);
const fl0=await p.evaluate(id=>!!ITrackBridge.getScene().beds.find(b=>b.id===id).fl,bedIds[0]);
await p.click('#kb-msel [data-k=flip]');await p.waitForTimeout(300);
const fl1=await p.evaluate(id=>!!ITrackBridge.getScene().beds.find(b=>b.id===id).fl,bedIds[0]);ok('⇋ flips the arc',fl1!==fl0,[fl0,fl1]);
await p.keyboard.press('f');await p.waitForTimeout(300);const fl2=await p.evaluate(id=>!!ITrackBridge.getScene().beds.find(b=>b.id===id).fl,bedIds[0]);ok('F flips selected bed arc',fl2===fl0);
let km2=await rect('#kb-msel');ok('bed palette stays after flip',km&&km2&&km.x===km2.x&&km.y===km2.y,[km,km2]);
await p.click('#kb-msel [data-k=rotR]');await p.waitForTimeout(300);let km3=await rect('#kb-msel');ok('bed palette stays after rotate',km3&&km3.x===km.x&&km3.y===km.y,[km,km3]);
await p.evaluate(id=>ITrackBridge.setSelIds([-id]),bedIds[1]);await p.waitForTimeout(300);
ok('⇋ hidden for straight bed',await p.evaluate(()=>document.querySelector('#kb-msel [data-k=flip]').hidden));
await p.evaluate(()=>{document.getElementById('dr-kbAccBed').open=true;});await p.waitForTimeout(300);
await p.selectOption('#dr-bedPart','hct9662b');await p.waitForTimeout(300);
ok('left/right buttons removed from Podloží section',await p.evaluate(()=>!document.getElementById('dr-bedFlL')&&!document.getElementById('dr-bedFlR')));
await p.evaluate(()=>{document.getElementById('dr-kbAccBed').open=false;});
// --- D: floating panel
ok('toolbar button exists',await p.evaluate(()=>!!document.getElementById('kbSelWinBtn')));
await p.mouse.click(20,20);await p.evaluate(()=>{ITrackBridge.setSelIds([]);ITrackMain.clearSelection();});await p.waitForTimeout(300);
await p.click('#kbSelWinBtn');await p.waitForTimeout(500);
ok('panel opens, empty text',await p.evaluate(()=>{const w=document.getElementById('kb-selwin');return !w.hidden&&/Nic není vybráno/.test(w.textContent);}));
s=await segBox(244);await p.mouse.click(s.cx,s.cy);await p.waitForTimeout(800);
const pw=await p.evaluate(()=>{const w=document.getElementById('kb-selwin');return {t:w.querySelector('.kb-sw-title').textContent,txt:w.querySelector('.kb-sw-body').innerText.slice(0,80),groups:[...w.querySelectorAll('.kb-sw-g')].map(g=>g.dataset.name),ids:w.querySelectorAll('[id]').length};});
ok('panel mirrors Vybraný díl for the track part',/#244/.test(pw.txt)&&pw.groups.length>0&&pw.ids===0,pw);
const pos0=await rect('#kb-selwin');
// fold a group
await p.click('#kb-selwin .kb-sw-gh');await p.waitForTimeout(200);ok('group folds',await p.evaluate(()=>document.querySelector('#kb-selwin .kb-sw-g').classList.contains('c')));
await p.click('#kb-selwin .kb-sw-gh');await p.waitForTimeout(200);
// lock checkbox through panel
const lk0=await p.evaluate(()=>document.getElementById('dr-segZLock').checked);
await p.click('#kb-selwin [data-mid="dr-segZLock"]');await p.waitForTimeout(700);
const lk1=await p.evaluate(()=>document.getElementById('dr-segZLock').checked);const lkc=await p.evaluate(()=>document.querySelector('#kb-selwin [data-mid="dr-segZLock"]').checked);
ok('checkbox in panel controls the part (Zamknout výšku)',lk1!==lk0&&lkc===lk1,[lk0,lk1,lkc]);
await p.click('#kb-selwin [data-mid="dr-segZLock"]');await p.waitForTimeout(700);
// rename assembly via panel
const nm=await p.$('#kb-selwin [data-mid="dr-secName"]');await nm.fill('Test73');await nm.press('Enter');await p.evaluate(()=>document.activeElement.blur());await p.waitForTimeout(800);
const secName=await p.evaluate(()=>ITrackBridge.getScene().sections?.find?.(x=>x.name==='Test73')?'ok':document.getElementById('dr-secName').value);
ok('text field in panel renames the assembly',secName==='ok'||secName==='Test73',secName);
// panel does not move on rotate / selection
await p.click('#dr-tbRotR');await p.waitForTimeout(400);await p.click('#dr-tbRotL');await p.waitForTimeout(400);
s=await segBox(242);await p.mouse.click(s.cx,s.cy);await p.waitForTimeout(600);
const pos1=await rect('#kb-selwin');ok('panel never moves by itself',pos0.x===pos1.x&&pos0.y===pos1.y,[pos0,pos1]);
// drag panel
await p.mouse.move(pos1.x+120,pos1.y+12);await p.mouse.down();await p.mouse.move(pos1.x-200,pos1.y+150,{steps:6});await p.mouse.up();await p.waitForTimeout(200);
const pos2=await rect('#kb-selwin');ok('panel moved by dragging its header',Math.abs(pos2.x-(pos1.x-320))<3&&Math.abs(pos2.y-(pos1.y+138))<3,[pos1,pos2]);
// bed in panel
await p.evaluate(id=>ITrackBridge.setSelIds([-id]),bedIds[0]);await p.waitForTimeout(800);
const pb=await p.evaluate(()=>{const w=document.getElementById('kb-selwin');return {t:w.querySelector('.kb-sw-title').textContent,txt:w.querySelector('.kb-sw-body').innerText.slice(0,60),nc:!!w.querySelector('[data-mid="dr-bedNoColl"]')};});
ok('panel shows Vybrané podloží for a bed piece',pb.nc&&/P\d+/.test(pb.txt),pb);
const nc0=await p.evaluate(id=>!!ITrackBridge.getScene().beds.find(b=>b.id===id).noColl,bedIds[0]);
await p.click('#kb-selwin [data-mid="dr-bedNoColl"]');await p.waitForTimeout(700);
const nc1=await p.evaluate(id=>!!ITrackBridge.getScene().beds.find(b=>b.id===id).noColl,bedIds[0]);ok('Bez kolize toggled from panel',nc1!==nc0,[nc0,nc1]);
ok('Podloží section still closed',!(await accOpen()).bed);
// board
await p.evaluate(()=>{ITrackBridge.setSelIds([]);ITrackMain.selectIds([165]);});await p.waitForTimeout(800);
const pbd=await p.evaluate(()=>{const w=document.getElementById('kb-selwin');return {t:w.querySelector('.kb-sw-title').textContent,txt:w.querySelector('.kb-sw-body').innerText.slice(0,120)};});ok('panel shows baseboard info',/deska/i.test(pbd.t)&&pbd.txt.length>3,pbd);
await p.screenshot({path:'/tmp/k73b.png',clip:{x:pos2.x-10,y:pos2.y-10,width:330,height:400}});
await p.evaluate(()=>ITrackMain.clearSelection());
s=await segBox(244);await p.mouse.click(s.cx,s.cy);await p.waitForTimeout(800);
const pos3=await rect('#kb-selwin');await p.screenshot({path:'/tmp/k73a.png',clip:{x:pos3.x-10,y:pos3.y-10,width:330,height:Math.min(pos3.h+20,900)}});
// reload keeps open + position
await p.reload();await p.waitForTimeout(3500);
const pos4=await rect('#kb-selwin');ok('panel fits in window',pos3.y+pos3.h<=1100,pos3);ok('after reload panel open at same place',pos4&&pos4.x===pos2.x&&pos4.y===pos2.y,[pos2,pos4]);
await p.click('#kb-selwin .kb-sw-x');await p.waitForTimeout(200);ok('× closes',await p.evaluate(()=>document.getElementById('kb-selwin').hidden&&document.getElementById('kbSelWinBtn').getAttribute('aria-pressed')==='false'));
ok('no errors',errs.length===0,errs);await b.close();})();
