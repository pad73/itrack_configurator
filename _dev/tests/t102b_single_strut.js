// KROK 102b: úprava jednoho sloupku (ne páru) – odebrání, přidání, posun jedné strany
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
let F=0;const ok=(n,c,x)=>{if(!c){F++;console.log('FAIL: '+n,x===undefined?'':JSON.stringify(x));}else console.log('ok  '+n);};
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
await p.setInputFiles('#projectFileInput',__dirname+'/../scenes/t102_level.itrack');await p.waitForTimeout(3500);
const seg1=()=>p.evaluate(()=>{const d=ITrackBridge._dbg(),x=d.scene.segs.find(s=>s.id===1);return {add:x.postAdd||null,del:x.postDel||null,posts:d.result.posts.filter(q=>q.seg===1).map(q=>[Math.round(q.local),q.side]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),iss:d.result.spacingIssues.length};});
// jádro: jeden sloupek
const base=await seg1();ok('start: 3 pairs = 6 struts',base.posts.length===6,base);
await p.evaluate(()=>{const x=ITrackBridge._dbg().scene.segs.find(s=>s.id===1);x.postAdd=[{t:230,side:1},{t:690,side:1}];x.postDel=[{t:460,side:1}];ITrackBridge.refresh();});
let r=await seg1();ok('core: one side moved, other side keeps its middle strut',r.posts.length===7&&r.posts.filter(q=>q[0]===460).length===1&&r.posts.filter(q=>q[1]===1).length===4&&r.iss===0,r);
await p.evaluate(()=>{const x=ITrackBridge._dbg().scene.segs.find(s=>s.id===1);x.postAdd=[230,{t:690,side:-1}];x.postDel=[460];ITrackBridge.refresh();});
r=await seg1();ok('core: gap checked per side (side 1 has 690→920 ok, but 230→920 = 69 cm > 46 cm)',r.iss>=1,r);
await p.evaluate(()=>{const x=ITrackBridge._dbg().scene.segs.find(s=>s.id===1);delete x.postAdd;delete x.postDel;ITrackBridge.refresh();ITrackBridge.setSelIds([1]);});await p.waitForTimeout(500);
// UI
ok('panel offers Pair / One strut',await p.evaluate(()=>document.querySelectorAll('#dr-peWhat [data-pe1]').length===2));
await p.evaluate(()=>document.querySelector('#dr-peWhat [data-pe1="1"]').click());await p.waitForTimeout(300);
await p.evaluate(()=>document.getElementById('dr-postEdit').click());await p.waitForTimeout(700);
const hs=()=>p.evaluate(()=>[...document.querySelectorAll('circle.kb-pe:not(.ghost)')].map(c=>{const r=c.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,cls:c.getAttribute('class')};}));
let H=await hs();ok('single mode: a handle for every strut (6)',H.length===6,H.length);
const free=H.filter(h=>!/fix/.test(h.cls));ok('two free handles (middle pair, one each side)',free.length===2,free);
// dvojklik u jedné strany na 1/4 a 3/4
const ends=H.filter(h=>/fix/.test(h.cls));const A=free[0];const sameSide=ends.filter(h=>Math.abs(h.y-A.y)<3).sort((a,b)=>a.x-b.x);
ok('ends found on the same side',sameSide.length===2,sameSide);
await p.mouse.dblclick((sameSide[0].x+A.x)/2,A.y);await p.waitForTimeout(600);await p.mouse.dblclick((sameSide[1].x+A.x)/2,A.y);await p.waitForTimeout(600);
r=await seg1();ok('double-click adds one strut, only on the clicked side',Array.isArray(r.add)&&r.add.length===2&&r.add.every(e=>typeof e==='object'&&e.side===r.add[0].side)&&r.posts.length===8,r);
// odebrat prostřední sloupek té strany
H=await hs();const mid=H.find(h=>!/fix|man/.test(h.cls)&&Math.abs(h.y-A.y)<3);await p.mouse.click(mid.x,mid.y);await p.waitForTimeout(200);await p.keyboard.press('Delete');await p.waitForTimeout(600);
r=await seg1();ok('Delete removes only one strut; the other side keeps its middle strut',r.posts.length===7&&r.posts.filter(q=>Math.abs(q[0]-460)<2).length===1&&r.iss===0,r);
// druhá strana: prostřední nejde odebrat
H=await hs();const mid2=H.find(h=>!/fix|man/.test(h.cls));await p.mouse.click(mid2.x,mid2.y);await p.waitForTimeout(200);await p.keyboard.press('Delete');await p.waitForTimeout(500);
r=await seg1();ok('the other side middle strut is refused (gap 92 cm)',r.posts.length===7,r);
// posun jednoho vlastního sloupku
H=await hs();const m1=H.filter(h=>/man/.test(h.cls)).sort((a,b)=>a.x-b.x)[0];const pxmm=(sameSide[1].x-sameSide[0].x)/920;
await p.mouse.move(m1.x,m1.y);await p.mouse.down();await p.mouse.move(m1.x+pxmm*50,m1.y,{steps:8});await p.mouse.up();await p.waitForTimeout(600);
r=await seg1();const ts=r.add.map(e=>e.t).sort((a,b)=>a-b);ok('dragging moves one strut (~+50 mm), still single',Math.abs(ts[0]-280)<12&&r.add.every(e=>typeof e==='object')&&r.posts.length===7,r);
// pár: tlačítko přepne, úchytů zase méně
await p.evaluate(()=>document.querySelector('#dr-peWhat [data-pe1="0"]').click());await p.waitForTimeout(500);H=await hs();ok('pair mode again: fewer handles',H.length<7,H.length);
ok('no page errors',!errs.length,errs);console.log('fails',F);await b.close();})();
