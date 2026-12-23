const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1300}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))errs.push(m.text())});
const ok=(name,cond,extra)=>console.log((cond?'PASS ':'FAIL ')+name+(extra!==undefined?' → '+JSON.stringify(extra):''));
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
await p.setInputFiles('#projectFileInput',''+(process.env.ITRACK_T||__dirname+'/..')+'/scenes/scene01.itrack');await p.waitForFunction(()=>ITrackMain.boards.length>20,null,{timeout:20000});await p.waitForTimeout(1500);
// board with top 720 not covered by tracks: pick board hct9819d (60x40) id? choose boards with z+t==720 and small
const bd=await p.evaluate(()=>{const M=ITrackMain;const L=M.boards.filter(b=>(b.z||0)+(b.t||0)===720).map(b=>{const P=M.boardPolygon(b);const xs=P.map(q=>q[0]),ys=P.map(q=>q[1]);return {id:b.id,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys),gid:b.groupId||null}});return L;});
// pick board hosting the pink 9840n lower? choose board with most empty: use the one containing point near (3327,2600)
const host=bd.find(q=>q.x0<3400&&q.x1>3400&&q.y0<2600&&q.y1>2600)||bd[0];console.log('host',host);
const cx=(host.x0+host.x1)/2,cy=host.y0+120;
await p.evaluate(([cx,cy])=>{const sc=JSON.parse(JSON.stringify(ITrackBridge.getScene()));let id=sc.nextId;sc.segs=sc.segs.filter(x=>[242,243,244,245].includes(x.id));sc.beds=[{id:id++,code:'hct9655b',x:cx-500,y:cy,h:0,layer:6},{id:id++,code:'hct9655b',x:cx-500,y:cy+150,h:0,layer:6},{id:id++,code:'hct9635',x:cx+100,y:cy+100,h:0,L:300,W:200,layer:6}];sc.nextId=id;ITrackBridge.setScene(sc);},[cx,cy]);
await p.waitForTimeout(800);
// zoom to beds
await p.evaluate(()=>ITrackMain.fitAll());await p.waitForTimeout(300);
const toScr=(x,y)=>p.evaluate(([x,y])=>{const s=document.querySelector('.bedp').ownerSVGElement;const pt=s.createSVGPoint();pt.x=x;pt.y=y;const q=pt.matrixTransform(s.getScreenCTM());return [q.x,q.y]},[x,y]);
let c0=await toScr(cx-200,cy+100);await p.mouse.move(c0[0],c0[1]);for(let i=0;i<5;i++){await p.mouse.wheel(0,-300);await p.waitForTimeout(120);}await p.waitForTimeout(500);
const beds=()=>p.evaluate(()=>ITrackBridge.getScene().beds.map(b=>({id:b.id,x:Math.round(b.x),y:Math.round(b.y),h:Math.round(b.h||0),fl:!!b.fl,g:b.groupId||null,z:b.z,on:b.on?b.on.bid:null})));
const B0=await beds();const [A,Bb,S]=B0.map(q=>q.id);
const center=async id=>{const c=await p.evaluate(id=>{const e=document.querySelector('.bedp[data-bed="'+id+'"]:not(.kb-ovh)');/* KROK 89: oříznutý kus je path */const P=e.tagName==='polygon'?e.getAttribute('points').split(' ').map(s=>s.split(',').map(Number)):[...(e.getAttribute('d').split('Z')[0]).matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(m=>[+m[1],+m[2]]);const i=Math.floor(P.length/4),j=P.length-1-i;return [(P[i][0]+P[j][0])/2,(P[i][1]+P[j][1])/2]},id);return toScr(c[0],c[1]);};
const selIds=()=>p.evaluate(()=>ITrackBridge.selIds());
const palVis=()=>p.evaluate(()=>{const e=document.getElementById('kb-msel');return !!e&&!e.hidden&&getComputedStyle(e).display!=='none';});
// 1 click
let pt=await center(A);await p.mouse.click(pt[0],pt[1]);await p.waitForTimeout(400);
ok('click selects one bed',JSON.stringify(await selIds())===JSON.stringify([-A]),await selIds());
ok('floating palette for single bed',await palVis());
ok('toolbar Z for single bed',await p.evaluate(()=>!document.getElementById('objectZ').disabled&&document.getElementById('objectZ').value),await p.evaluate(()=>document.getElementById('objectZ').value));
// 2 shift click
pt=await center(Bb);await p.keyboard.down('Shift');await p.mouse.click(pt[0],pt[1]);await p.keyboard.up('Shift');await p.waitForTimeout(400);
ok('shift+click adds bed',(await selIds()).length===2,await selIds());
ok('palette for 2 beds',await palVis());
// 3 shift click segment (#221 near?) pick any visible seg polygon center
const sp=await p.evaluate(()=>{const e=[...document.querySelectorAll('polygon.seg')].find(x=>{const r=x.getBoundingClientRect();return r.width>40&&r.x>100&&r.y>100&&r.x<1200&&r.y<1200;});const r=e.getBoundingClientRect();return {id:+e.dataset.seg,x:r.x+r.width/2,y:r.y+r.height/2}});
await p.keyboard.down('Shift');await p.mouse.click(sp.x,sp.y);await p.keyboard.up('Shift');await p.waitForTimeout(400);
ok('shift+click segment keeps beds',(await selIds()).length===3&&(await selIds()).includes(sp.id),await selIds());
// 4 drag a selected bed moves all
const before=await beds();const segBefore=await p.evaluate(id=>{const s=ITrackBridge.getScene();return JSON.stringify(s.segs.map(x=>[x.id,x.x,x.y]))},sp.id);
pt=await center(A);await p.mouse.move(pt[0],pt[1]);await p.mouse.down();await p.mouse.move(pt[0]+60,pt[1]+30,{steps:8});await p.mouse.up();await p.waitForTimeout(500);
const after=await beds();const segAfter=await p.evaluate(()=>JSON.stringify(ITrackBridge.getScene().segs.map(x=>[x.id,x.x,x.y])));
ok('drag moves both beds',after[0].x!==before[0].x&&after[1].x-before[1].x===after[0].x-before[0].x,[before[0].x,after[0].x,before[1].x,after[1].x]);
ok('drag moves selected track too',segAfter!==segBefore);
ok('selection kept after drag',(await selIds()).length===3,await selIds());
await p.keyboard.press('Control+z');await p.waitForTimeout(600);
// 5 click empty clears
const empty=await toScr(cx+420,cy+500);await p.mouse.click(empty[0],empty[1]);await p.waitForTimeout(400);
ok('click empty clears',(await selIds()).length===0,await selIds());
// 6 marquee window L->R around beds A,B
const a1=await toScr(cx-560,cy-60),a2=await toScr(cx+20,cy+220);
await p.evaluate(([x0,y0,x1,y1])=>ITrackBridge.marquee({x:x0,y:y0,w:x1-x0,h:y1-y0},false,[]),[cx-560,cy-60,cx+20,cy+220]);await p.waitForTimeout(400);
let si=await selIds();ok('window selection selects beds A,B',si.includes(-A)&&si.includes(-Bb)&&!si.includes(-S),si);
// crossing R->L touching sheet only partly
await p.mouse.click(empty[0],empty[1]);await p.waitForTimeout(300);
const c1=await toScr(cx+250,cy+60),c2=await toScr(cx+150,cy+140);
await p.evaluate(([x0,y0,x1,y1])=>ITrackBridge.marquee({x:x0,y:y0,w:x1-x0,h:y1-y0},true,[]),[cx+150,cy+60,cx+250,cy+140]);await p.waitForTimeout(400);
si=await selIds();ok('crossing selection selects sheet piece',si.includes(-S),si);
// 7 select all
await p.mouse.click(empty[0],empty[1]);await p.waitForTimeout(300);
await p.evaluate(()=>ITrackBridge.selectAllTracks());await p.waitForTimeout(400);si=await selIds();ok('select all includes beds',[A,Bb,S].every(id=>si.includes(-id)),si.filter(x=>x<0));
// 8 palette ops on beds A,B
await p.evaluate(()=>ITrackBridge.clearSel());pt=await center(A);await p.mouse.click(pt[0],pt[1]);pt=await center(Bb);await p.keyboard.down('Shift');await p.mouse.click(pt[0],pt[1]);await p.keyboard.up('Shift');await p.waitForTimeout(300);
console.log('sel before rotate',await selIds());let r0=await beds();await p.click('#kb-msel [data-k=rotR]');await p.waitForTimeout(400);let r1=await beds();ok('palette rotate',r1[0].h!==r0[0].h&&r1[1].h===r1[0].h,[r0[0].h,r1[0].h]);
await p.click('#kb-msel [data-k=mirH]');await p.waitForTimeout(400);let r2=await beds();ok('palette mirror',r2[0].fl!==r1[0].fl,[r1[0].fl,r2[0].fl]);
const nb0=(await beds()).length;await p.click('#kb-msel [data-k=dup]');await p.waitForTimeout(500);const nb1=(await beds()).length;si=await selIds();ok('palette duplicate',nb1===nb0+2&&si.length===2&&si.every(x=>x<0&&-x>S),[nb0,nb1,si]);
await p.click('#kb-msel [data-k=del]');await p.waitForTimeout(500);ok('palette delete',(await beds()).length===nb0,(await beds()).length);
await p.keyboard.press('Control+z');await p.waitForTimeout(600);ok('undo restores',(await beds()).length===nb0+2,(await beds()).length);
await p.keyboard.press('Control+z');await p.waitForTimeout(600);
// 9 keyboard
await p.evaluate(()=>ITrackBridge.clearSel());pt=await center(A);await p.mouse.click(pt[0],pt[1]);await p.waitForTimeout(300);
await p.keyboard.press('Control+d');await p.waitForTimeout(500);const nk=(await beds()).length;ok('Ctrl+D duplicates bed',nk===nb0+1,nk);
await p.keyboard.press('Delete');await p.waitForTimeout(500);ok('Delete key deletes bed',(await beds()).length===nb0,(await beds()).length);
// 10 numeric move via bridge (as move panel does)
await p.evaluate(()=>ITrackBridge.clearSel());pt=await center(A);await p.mouse.click(pt[0],pt[1]);await p.waitForTimeout(300);
let m0=(await beds())[0];await p.evaluate(()=>ITrackBridge.moveSelBy(100,0,0,[]));await p.waitForTimeout(300);let m1=(await beds())[0];ok('numeric move',m1.x===m0.x+100,[m0.x,m1.x]);
await p.evaluate(()=>ITrackBridge.rotateSelBy(30));await p.waitForTimeout(300);ok('numeric rotate',(await beds())[0].h===T_norm(m1.h+30),[(await beds())[0].h]);
function T_norm(a){a=((a+180)%360+360)%360-180;return Math.round(a);}
// 11 follow board: bed A lies on host board; move host board by mouse drag on empty board spot
await p.evaluate(()=>ITrackBridge.clearSel());await p.waitForTimeout(200);
const fb=(await beds())[0];const hb0=await p.evaluate(id=>{const b=ITrackMain.boards.find(x=>x.id===id);return [b.x,b.y]},host.id);ok('bed attached to board',fb.on===host.id,fb);
const bp=await toScr(host.x1-80,host.y1-80);
const bsel=await p.evaluate(()=>ITrackMain.selectedBoards.map(b=>b.id));
console.log('at bp',await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e.tagName+'.'+(e.getAttribute('class')||'')+'#'+(e.id||'')+' '+(e.closest('[id]')?.id||'')},bp));await p.mouse.move(bp[0],bp[1]);await p.mouse.down();await p.mouse.move(bp[0]+80,bp[1],{steps:10});await p.mouse.up();await p.waitForTimeout(800);
const fa=(await beds())[0];console.log('board moved',hb0,await p.evaluate(id=>{const b=ITrackMain.boards.find(x=>x.id===id);return [b.x,b.y]},host.id),await p.evaluate(()=>JSON.stringify(ITrackBridge.getScene().beds[0].on)));ok('bed follows moved board',fa.x>fb.x+50,[bsel,fb.x,fa.x]);
await p.keyboard.press('Control+z');await p.waitForTimeout(800);
// 12 group bed+board
await p.evaluate(()=>ITrackBridge.clearSel());pt=await center(Bb);await p.mouse.click(pt[0],pt[1]);await p.waitForTimeout(300);
await p.keyboard.down('Shift');await p.mouse.click(bp[0],bp[1]);await p.keyboard.up('Shift');await p.waitForTimeout(400);
ok('mixed bed+board selection',(await selIds()).includes(-Bb)&&(await p.evaluate(()=>ITrackMain.selectedCount))>0,[await selIds(),await p.evaluate(()=>ITrackMain.selectedCount)]);
ok('palette for bed+board',await palVis());
const gbtn=await p.evaluate(()=>!document.getElementById('groupObjects').disabled);ok('group button enabled',gbtn);
await p.evaluate(()=>document.getElementById('groupObjects').click());await p.waitForTimeout(500);
const gB=(await beds()).find(q=>q.id===Bb);ok('bed got group id',!!gB.g,gB);
await p.evaluate(()=>ITrackBridge.clearSel());await p.mouse.click(empty[0],empty[1]);await p.waitForTimeout(300);
pt=await center(Bb);await p.mouse.click(pt[0],pt[1]);await p.waitForTimeout(400);ok('click grouped bed selects group board',(await p.evaluate(()=>ITrackMain.selectedCount))>0,await p.evaluate(()=>ITrackMain.selectedCount));
// 13 collisions Z
const coll=()=>p.evaluate(()=>[...document.querySelectorAll('li.err,li.warn')].map(l=>l.textContent).filter(t=>/Podloží P/.test(t)));
await p.keyboard.press('Control+z');await p.waitForTimeout(500);
console.log('colls now',await coll());
// put bed over a track segment at same level vs different level
await p.evaluate(()=>{ITrackBridge.setSelIds([243]);window.__sb=ITrackBridge.selBottom();ITrackBridge.clearSel();});const segInfo=await p.evaluate(()=>{const e=document.querySelector('polygon.seg[data-seg="243"]');const P=e.getAttribute('points').split(' ').map(s=>s.split(',').map(Number));return [P.reduce((a,q)=>a+q[0],0)/P.length,P.reduce((a,q)=>a+q[1],0)/P.length]});
await p.evaluate(([x,y])=>{const sc=JSON.parse(JSON.stringify(ITrackBridge.getScene()));sc.beds.push({id:sc.nextId++,code:'hct9655b',x:x-200,y:y,h:0,layer:6,z:window.__sb,zFix:true},{id:sc.nextId++,code:'hct9655b',x:x-200,y:y+5,h:0,layer:6,z:window.__sb+200,zFix:true});ITrackBridge.setScene(sc);},segInfo);await p.waitForTimeout(800);
let cl=await coll();const ids2=await p.evaluate(()=>ITrackBridge.getScene().beds.slice(-2).map(b=>b.id));ok('collision with track at same height',cl.some(t=>t.includes('P'+ids2[0]+' zasahuje')),cl);ok('no collision with track 20 cm higher/lower',!cl.some(t=>t.includes('P'+ids2[1]+' zasahuje')),cl);
// 14 3D & print & pickable
const f3=await p.evaluate(()=>{const faces=[];ITrackBridge.faces3DBuild((x,y,z)=>({x,y,d:z}),faces,[]);return faces.filter(f=>f.drSeg<0).length;});ok('3D faces for bed pieces',f3>0,f3);
const ps=await p.evaluate(()=>ITrackBridge.printSegs().filter(s=>s.id<0).length);ok('print includes bed pieces',ps>=3,ps);
ok('pickable negative id',await p.evaluate(id=>ITrackBridge.pickable(-id),A));
await p.evaluate(id=>ITrackBridge.click3D(-id,false),A);await p.waitForTimeout(300);ok('3D click selects bed',JSON.stringify(await selIds())===JSON.stringify([-A]),await selIds());
// 15 layer hide
await p.evaluate(()=>{const L=ITrackMain.layers;const l=L.find(x=>x.id===6);l.visible=false;ITrackMain.renderLayerControls&&ITrackMain.renderLayerControls();ITrackBridge.refresh();});await p.waitForTimeout(500);
ok('hidden layer hides bed',await p.evaluate(()=>document.querySelectorAll('polygon.bedp').length)===0,await p.evaluate(()=>document.querySelectorAll('polygon.bedp').length));
await p.evaluate(()=>{const l=ITrackMain.layers.find(x=>x.id===6);l.visible=true;ITrackBridge.refresh();});await p.waitForTimeout(300);
console.log('errs',errs);await b.close();})();
