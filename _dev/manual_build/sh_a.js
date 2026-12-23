// Part A: basics of the program
module.exports=({setPB,p,W,load,scr,sel,shot,plan,box,elShot,region})=>{const S={};
const B=[1200,500,2700];const PBB=[-150,-170,2550,1120];
S.a_window=async()=>{setPB(null);await load('basic',B);await shot('a_window');
  const r=await p.evaluate(()=>{const o={};for(const id of ['undoBtn','redoBtn','newProjectBtn','loadProjectBtn','saveProjectBtn','importAssemblyBtn','exportAssemblyBtn','fitBtn','fitAreaBtn','measureZBtn','kbZqBtn','measureXYBtn','kbSelWinBtn','toggle3D','kbAlignZBtn','perf175Button','objectLayer','gridStep','scaleSelect','projectName'])
   {const e=document.getElementById(id);if(e){const b=e.getBoundingClientRect();o[id]=[Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]}}
   o.row2=[...document.querySelectorAll('button')].filter(b=>{const q=b.getBoundingClientRect();return q.width&&q.y>95&&q.y<115&&q.x>280&&q.x<620}).sort((a,b)=>a.getBoundingClientRect().x-b.getBoundingClientRect().x).map(e=>{const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]});
   o.pins=[...document.querySelectorAll('.itrack-pin')].map(e=>{const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]});return o;});
  require('fs').writeFileSync('raw2/'+require('path').basename(process.argv[2]||'en')+'/a_window.json',JSON.stringify(r));};
S.a_panels=async()=>{await load('basic',B);const pins=await p.$$('.itrack-pin');await region('a_pin',1520,50,80,40);
  for(const b of pins){await b.click();await W(400);}await p.mouse.move(800,500);await W(900);await shot('a_unpinned');
  await p.mouse.move(4,500);await W(150);await p.mouse.move(6,520);await W(900);await shot('a_reveal');};
S.a_select=async()=>{setPB(PBB);await load('basic',B);let [x,y]=scr(500,320);await p.mouse.click(x,y);await W(700);await plan('a_sel1');
  [x,y]=scr(1650,800);await p.keyboard.down('Shift');await p.mouse.click(x,y);await p.keyboard.up('Shift');await W(700);await plan('a_sel2');
  await p.evaluate(()=>{ITrackBridge.setSelIds([]);ITrackBridge.refresh()});await W(300);
  const [ax,ay]=scr(-200,150),[bx,by]=scr(1250,650);await p.mouse.move(ax,ay);await p.mouse.down();await p.mouse.move((ax+bx)/2,(ay+by)/2,{steps:5});await p.mouse.move(bx,by,{steps:8});await W(300);await plan('a_marq1');
  await p.mouse.up();await W(700);await plan('a_marq2');};
S.a_cycle=async()=>{setPB(PBB);await load('basic',B);const [x,y]=scr(300,800);await p.mouse.click(x,y);await W(700);await plan('a_cyc1');await p.mouse.click(x,y);await W(700);await plan('a_cyc2');};
S.a_move=async()=>{setPB(PBB);await load('basic',B);let [x,y]=scr(1650,850);await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-60,y,{steps:6});await p.mouse.move(x-160,y+10,{steps:10});await W(400);await plan('a_drag');await p.mouse.up();await W(600);
  await load('basic',B);[x,y]=scr(1650,850);await p.mouse.click(x,y);await W(500);await p.keyboard.press('r');await W(800);await plan('a_rot');};
S.a_placeon=async()=>{setPB([-150,-200,1500,1250]);await load('placeon',[675,560,1900]);let [x,y]=scr(1290,1070);await p.mouse.click(x,y);await W(700);await plan('a_po1');
  await p.click('#kbAlignZBtn');await W(500);[x,y]=scr(70,560);await p.mouse.move(x,y);await W(400);await plan('a_po2');await p.mouse.click(x,y);await W(900);await plan('a_po3');};
S.a_3d=async()=>{setPB(null);await load('basic',B);await p.click('#toggle3D');await W(4000);await shot('a_3d_full');
  const bs=await p.$$eval('button',bs=>bs.map((b,i)=>{const r=b.getBoundingClientRect();return {i,x:r.x,y:r.y,w:r.width,t:b.textContent.trim()}}).filter(o=>o.w&&o.y>130&&o.y<200&&o.x>280&&o.x<1330));
  console.log(JSON.stringify(bs));const all=await p.$$('button');
  for(const [k,n] of [[1,'a_3d_top'],[2,'a_3d_side']]){if(bs[k]){await all[bs[k].i].click();await W(2500);await shot(n,{x:300,y:140,width:990,height:820});}}};
S.a_mz=async()=>{setPB(null);await load('basic',B);await p.click('#measureZBtn');await W(400);let [x,y]=scr(1300,320);await p.mouse.click(x,y);await W(600);await plan('a_mz1');[x,y]=scr(1650,800);await p.mouse.click(x,y);await W(1000);await plan('a_mz2');await shot('a_mz_full');};
S.a_zq=async()=>{setPB(PBB);await load('basic',B);await p.click('#kbZqBtn');await W(400);const [x,y]=scr(1650,333);await p.mouse.click(x,y);await W(1000);await plan('a_zq');await shot('a_zq_full');};
S.a_mxy=async()=>{setPB(null);await load('basic',B);await p.click('#measureXYBtn');await W(400);let [x,y]=scr(0,0);await p.mouse.click(x,y);await W(400);[x,y]=scr(1200,1000);await p.mouse.move(x,y,{steps:5});await p.mouse.click(x,y);await W(900);await plan('a_mxy');};
return S;};
