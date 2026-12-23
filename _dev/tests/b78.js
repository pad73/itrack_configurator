const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(n,c,x)=>console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+JSON.stringify(x):''));
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);await p.setInputFiles('#projectFileInput',''+(process.env.ITRACK_T||__dirname+'/..')+'/scenes/sc02.itrack');await p.waitForTimeout(3500);
const st=()=>p.evaluate(()=>{const R=ITrackBridge._dbg().result,f=R.pose.get(354).pf,t=R.pose.get(354).ps;return {joined:f.joined,turn:[+t.x.toFixed(3),+t.y.toFixed(3)]};});
// Sestava 7 (351-353, free, turned 90° away from branch direction) → Připojit k… → branch
await p.evaluate(()=>ITrackBridge.setSelIds([352]));await p.waitForTimeout(300);await p.click('#dr-tbAttach');await p.waitForTimeout(400);
const fp=await p.evaluate(()=>{const e=document.querySelector('circle.port[data-port="354:f"]');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,e.getAttribute('class')];});
ok('branch end offered for Sestava 7',fp&&/ok/.test(fp[2]),fp);await p.mouse.click(fp[0],fp[1]);await p.waitForTimeout(800);
let s=await st();ok('Sestava 7 (rotated ~105°) placed on branch',s.joined===351||s.joined===353,s);ok('turnout unchanged',s.turn[0]===4179.338&&s.turn[1]===1945.667,s.turn);
const g=await p.evaluate(()=>{const R=ITrackBridge._dbg().result,f=R.pose.get(354).pf,q=R.pose.get(351).ps;return {d:Math.hypot(f.x-q.x,f.y-q.y),dz:q.z-f.z};});ok('exact position and height',g.d<0.01&&Math.abs(g.dz)<0.01,g);
ok('no errors',!errs.length,errs);await b.close();})();
