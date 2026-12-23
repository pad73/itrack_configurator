const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(n,c,x)=>console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+JSON.stringify(x):''));
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
await p.setInputFiles('#projectFileInput',''+(process.env.ITRACK_T||__dirname+'/..')+'/scenes/scene01.itrack');await p.waitForFunction(()=>ITrackMain.boards.length>20,null,{timeout:20000});await p.waitForTimeout(1200);
// column positions of assembly 242-245
const col=await p.evaluate(()=>{const r=ITrackBridge.debugResult?ITrackBridge.debugResult():null;return r?null:null;});
// place bed under a post: find post foot polygons in DOM (class foot)
const foot=await p.evaluate(()=>{const f=[...document.querySelectorAll('polygon.foot')];const pts=f.map(e=>e.getAttribute('points').split(' ').map(q=>q.split(',').map(Number)));
  const c=pts.map(P=>[P.reduce((a,q)=>a+q[0],0)/P.length,P.reduce((a,q)=>a+q[1],0)/P.length]);return {n:f.length,c:c.slice(0,40)};});
// choose a foot on board 165 region: just take first foot whose centre is on a board top (not shortened)
const target=foot.c[5];
await p.evaluate(t=>{const sc=JSON.parse(JSON.stringify(ITrackBridge.getScene()));let id=sc.nextId;sc.beds=[{id:id++,code:'hct9655b',x:t[0]-100,y:t[1],h:0}];sc.nextId=id;ITrackBridge.setScene(sc);},target);await p.waitForTimeout(800);
const chk=await p.evaluate(()=>[...document.querySelectorAll('#dr-checks li')].map(l=>l.textContent).filter(t=>/podloží P/.test(t)));
console.log(chk);
ok('post × bed collision reported',chk.some(t=>/Sloupek u dílu|Patka sloupku u dílu/.test(t)),chk);
ok('foot not red (bed collision = blue warning since step 74)',await p.evaluate(()=>document.querySelectorAll('polygon.foot.clash').length===0));
ok('bed marked red',await p.evaluate(()=>{const e=document.querySelector('[data-bed]');return e&&(e.closest('.bad,.coll')||e.classList.contains('bad')||e.classList.contains('coll')||/bad|coll/.test(e.parentElement.className.baseVal||e.parentElement.className||''));}));
// inheritance: switch bed off for assembly of seg 245, then add a straight at its free end
await p.evaluate(()=>{const sc=JSON.parse(JSON.stringify(ITrackBridge.getScene()));sc.beds=[];for(const x of sc.segs)if([242,243,244,245].includes(x.id))x.noBed=true;ITrackBridge.setScene(sc);});await p.waitForTimeout(600);
const before=await p.evaluate(()=>ITrackBridge.getScene().segs.map(s=>s.id));
// select seg 245 then add same part via palette "palSame"? use segAdd + port click
const s245=await p.evaluate(()=>{const e=document.querySelector('polygon.seg[data-seg="245"]');const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];});
await p.mouse.click(s245[0],s245[1]);await p.waitForTimeout(400);
await p.click('#dr-palSame');await p.waitForTimeout(600);
let after=await p.evaluate(()=>ITrackBridge.getScene().segs);let nw=after.filter(s=>!before.includes(s.id));
if(!nw.length){const port=await p.evaluate(()=>{const e=document.querySelector('[data-port]');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];});if(port){await p.mouse.click(port[0],port[1]);await p.waitForTimeout(600);}after=await p.evaluate(()=>ITrackBridge.getScene().segs);nw=after.filter(s=>!before.includes(s.id));}
ok('new attached segment inherits switched-off bed',nw.length>0&&nw.every(s=>s.noBed),nw.map(s=>({id:s.id,att:s.att?.to,noBed:s.noBed})));
// assembly with bed on: new piece keeps bed on
await p.keyboard.press('Control+z');await p.waitForTimeout(400);
await p.evaluate(()=>{const sc=JSON.parse(JSON.stringify(ITrackBridge.getScene()));for(const x of sc.segs)delete x.noBed;ITrackBridge.setScene(sc);});await p.waitForTimeout(500);
const before2=await p.evaluate(()=>ITrackBridge.getScene().segs.map(s=>s.id));await p.mouse.click(s245[0],s245[1]);await p.waitForTimeout(400);await p.click('#dr-palSame');await p.waitForTimeout(600);
let nw2=(await p.evaluate(()=>ITrackBridge.getScene().segs)).filter(s=>!before2.includes(s.id));ok('bed stays on when assembly has bed',nw2.length>0&&nw2.every(s=>!s.noBed),nw2.map(s=>s.noBed));
// undo/load does not change data
ok('no errors',!errs.length,errs);await b.close();})();
