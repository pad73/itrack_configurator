const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(n,c,x)=>console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+JSON.stringify(x):''));
const load=async()=>{await p.setInputFiles('#projectFileInput',''+(process.env.ITRACK_T||__dirname+'/..')+'/scenes/sc02.itrack');await p.waitForTimeout(3500);};
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);await load();
const st=()=>p.evaluate(()=>{const d=ITrackBridge._dbg(),R=d.result,f=R.pose.get(354).pf,s=R.pose.get(364).ps,t=R.pose.get(354).ps;return {joined:f.joined,dist:+Math.hypot(f.x-s.x,f.y-s.y).toFixed(3),ang:+(((f.out-s.out-180)%360+540)%360-180).toFixed(3),dz:+(s.z-f.z).toFixed(3),turn:[+t.x.toFixed(3),+t.y.toFixed(3)]};});
const toScr=(x,y)=>p.evaluate(([x,y])=>{const s=document.getElementById('gridRect').ownerSVGElement;const pt=s.createSVGPoint();pt.x=x;pt.y=y;const q=pt.matrixTransform(s.getScreenCTM());return [q.x,q.y]},[x,y]);
let s0=await st();ok('initially not on branch',!s0.joined,s0);
// drag Sestava 6 by grabbing seg 345 centre
const c=await p.evaluate(()=>{const e=document.querySelector('polygon.seg[data-seg="345"]');const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];});
const a=await toScr(0,0),bb=await toScr(-103.36+8,29.52-4);const ddx=bb[0]-a[0],ddy=bb[1]-a[1];
await p.mouse.move(c[0],c[1]);await p.mouse.down();await p.mouse.move(c[0]+ddx/2,c[1]+ddy/2,{steps:5});await p.mouse.move(c[0]+ddx,c[1]+ddy,{steps:5});await p.mouse.up();await p.waitForTimeout(800);
let s1=await st();ok('drag near branch end → assembly placed exactly on the branch',s1.joined===364&&s1.dist<0.01&&Math.abs(s1.ang)<0.01&&Math.abs(s1.dz)<0.01,s1);
ok('turnout did not move',s1.turn[0]===4179.338&&s1.turn[1]===1945.667,s1.turn);
await p.keyboard.press('Control+z');await p.waitForTimeout(600);let s2=await st();ok('undo returns it',!s2.joined,s2);
// attach mode
await p.evaluate(()=>ITrackBridge.setSelIds([343]));await p.waitForTimeout(300);await p.click('#dr-tbAttach');await p.waitForTimeout(400);
const fp=await p.evaluate(()=>{const e=document.querySelector('circle.port[data-port="354:f"]');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,e.getAttribute('class')];});
ok('branch end offered (green) in Připojit k…',fp&&/ok/.test(fp[2]),fp);
if(fp){await p.mouse.click(fp[0],fp[1]);await p.waitForTimeout(800);}
let s3=await st();ok('Připojit k… on branch → placed exactly',s3.joined===364&&s3.dist<0.01,s3);
ok('no errors',!errs.length,errs);await b.close();})();
