const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
let F=0;const ok=(n,c,x)=>{if(!c){F++;console.log('FAIL: '+n,x===undefined?'':JSON.stringify(x));}else console.log('ok  '+n);};
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
await p.selectOption('#langSelect','en').catch(()=>{});await p.waitForTimeout(500);
await p.setInputFiles('#projectFileInput',__dirname+'/../scenes/demo_scene_v2.itrack');await p.waitForTimeout(4500);
// 2 file name
ok('project name = file name',await p.evaluate(()=>document.getElementById('projectNameInput').value)==='demo_scene_v2');
// 4 Rondela: next turnout from a swapped segment
await p.evaluate(()=>ITrackBridge.setSelIds([132]));await p.waitForTimeout(700);
const bt=await p.evaluate(()=>{const n=document.getElementById('dr-ronSwNext');return n?[!n.disabled,!!document.getElementById('dr-ronSwBack')]:null;});
ok('swapped segment offers Restore and Next turnout',bt&&bt[0]&&bt[1],bt);
await p.evaluate(()=>document.getElementById('dr-ronSwNext').click());await p.waitForTimeout(800);
const sw=await p.evaluate(()=>ITrackBridge._dbg().scene.segs.filter(s=>s.ronSw).map(s=>s.id));ok('Next turnout swaps the following curved segment',sw.length===2&&sw.includes(132),sw);
await p.evaluate(()=>document.getElementById('dr-ronSwNext').click());await p.waitForTimeout(800);
const sw2=await p.evaluate(()=>ITrackBridge._dbg().scene.segs.filter(s=>s.ronSw).length);ok('…and again (3 turnouts)',sw2===3,sw2);
// 5 floating panel resize
await p.evaluate(()=>ITrackBridge.setSelIds([140]));await p.waitForTimeout(500);await p.click('#kbSelWinBtn');await p.waitForTimeout(800);
const r0=await p.evaluate(()=>document.querySelector('#kb-selwin .kb-sw-body').getBoundingClientRect().toJSON());
await p.mouse.move(r0.right-4,r0.bottom-4);await p.mouse.down();await p.mouse.move(r0.right-4,r0.bottom-204,{steps:8});await p.mouse.up();await p.waitForTimeout(400);
const r1=await p.evaluate(()=>document.querySelector('#kb-selwin .kb-sw-body').getBoundingClientRect().height);ok('corner resizes the floating panel',Math.abs(r0.height-200-r1)<15,[r0.height,r1]);
await p.click('#kbSelWinBtn');await p.waitForTimeout(300);
// 6 struts follow the layer of their segments
const st=()=>p.evaluate(()=>{const D=ITrackBridge._dbg();return document.querySelectorAll('.kb-col polygon.post').length;});
const n0=await st();
const n6=await p.evaluate(()=>{const D=ITrackBridge._dbg(),ids=new Set(D.scene.segs.filter(s=>(s.layer??6)===6).map(s=>s.id));return D.result.columns.filter(c=>c.items.every(q=>(q.carry&&q.carry.length?q.carry:[q.seg]).every(id=>ids.has(id)))).length;});
await p.evaluate(()=>{const M=ITrackMain;const L=M.layers.find(l=>l.id===6);L.visible=false;ITrackBridge.refresh();});await p.waitForTimeout(800);
const n1=await st();ok('hiding the track layer hides the struts of its segments',n0-n1>=n6&&n6>0,[n0,n1,n6]);
await p.evaluate(()=>{const M=ITrackMain;M.layers.find(l=>l.id===6).visible=true;ITrackBridge.refresh();});await p.waitForTimeout(500);
// 1 note on a track bed piece
const tg=await p.evaluate(()=>{const i=ITrackBridge.bedInfo(450);const t=ITrackBridge.bedAt(i.x,i.y);return [t&&t.id,i.code];});ok('track bed piece can be a note target',tg[0]===450,tg);
// Expert line in English
await p.evaluate(()=>{const c=document.getElementById('dr-expertOn');if(!c.checked)c.click();});await p.waitForTimeout(800);
const li=await p.evaluate(()=>[...document.querySelectorAll('ul.checks li.info')].map(l=>l.textContent).join(' | '));ok('Expert line translated',/kink limit/.test(li)&&!/zlomu/.test(li),li);
ok('no page errors',!errs.length,errs);console.log('fails',F);await b.close();})();
