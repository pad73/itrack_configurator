const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
let F=0;const ok=(n,c,x)=>{if(!c){F++;console.log('FAIL: '+n,x===undefined?'':JSON.stringify(x));}else console.log('ok  '+n);};
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
await p.setInputFiles('#projectFileInput',''+(process.env.ITRACK_T||__dirname+'/..')+'/scenes/sc02v.itrack');await p.waitForTimeout(4500);
const W=()=>p.evaluate(()=>[...document.querySelectorAll('li.warn')].map(l=>l.textContent));
const add=async(dx,id)=>{await p.evaluate(([dx,id])=>{const D=ITrackBridge._dbg(),s=D.scene,a=s.beds.find(x=>x.id===316),c=JSON.parse(JSON.stringify(a));delete c.on;delete c.groupId;c.id=id;c.x=a.x+dx;const M=window.ITrackMain,bd=M.boards.find(q=>q.id===207);c.zFix=true;c.z=(bd.z??0)+(bd.t||0);s.beds.push(c);ITrackBridge.refresh();},[dx,id]);await p.waitForTimeout(600);};
/* P316 přesahuje levý okraj desek (x 3896,2); kus vlevo, který se dotýká jen skryté části P316 */
const g=await p.evaluate(()=>{const e=document.querySelector('[data-bed="316"]'),d=e.getAttribute('d')||'';const xs=[...d.matchAll(/([\d.]+),([\d.]+)/g)].map(m=>+m[1]);return {minVis:Math.min(...xs),maxVis:Math.max(...xs),tag:e.tagName};});
ok('P316 is clipped at left edge',g.tag==='path'&&Math.abs(g.minVis-3896.21)<0.5,g);
await add(-(g.maxVis-g.minVis)-5,9001);
let w=await W();ok('overlap only with hidden part → no bed×bed warning',!w.some(t=>/P316/.test(t)&&/P9001/.test(t)),w.filter(t=>/P9001|P316/.test(t)));
await p.evaluate(()=>{const s=ITrackBridge._dbg().scene;s.beds=s.beds.filter(x=>x.id!==9001);ITrackBridge.refresh();});await p.waitForTimeout(400);
await add(60,9002);w=await W();ok('overlap in visible part → warning stays',w.some(t=>/P316/.test(t)&&/P9002/.test(t)),w.filter(t=>/P9002/.test(t)));
ok('no page errors',errs.length===0,errs);console.log('total failures',F);await b.close();})();
