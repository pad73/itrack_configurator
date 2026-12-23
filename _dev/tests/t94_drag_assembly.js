const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
let F=0;const ok=(n,c,x)=>{if(!c){F++;console.log('FAIL: '+n,x===undefined?'':JSON.stringify(x));}else console.log('ok  '+n);};
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
await p.setInputFiles('#projectFileInput',''+(process.env.ITRACK_T||__dirname+'/..')+'/scenes/sc03u.itrack');await p.waitForTimeout(4500);
/* sestava „Assembly 1“ = 3 řetězy (kořeny 345, 353, 354) spojené konci */
const R=()=>p.evaluate(()=>{const S=ITrackBridge._dbg().scene;const g=id=>{const x=S.segs.find(q=>q.id===id);return [Math.round(x.x),Math.round(x.y)];};return {a:g(345),b:g(353),c:g(354),free:ITrackBridge._dbg().result.conn.free.length};});
const pt=id=>p.evaluate(id=>{const e=document.querySelector('[data-seg="'+id+'"]');const bb=e.getBoundingClientRect();for(const [fx,fy] of [[.5,.5],[.4,.5],[.6,.5],[.5,.4],[.5,.6]]){const x=bb.x+bb.width*fx,y=bb.y+bb.height*fy;const t=document.elementFromPoint(x,y);if(t&&(t===e||e.contains(t)))return {x,y};}return null;},id);
const drag=async(id,alt)=>{const q=await pt(id);if(alt)await p.keyboard.down('Alt');await p.mouse.move(q.x,q.y);await p.mouse.down();for(let i=1;i<=10;i++){await p.mouse.move(q.x+i*8,q.y+i*5);await p.waitForTimeout(30);}await p.mouse.up();if(alt)await p.keyboard.up('Alt');await p.waitForTimeout(600);};
const d=(a,b)=>[b[0]-a[0],b[1]-a[1]];const same=(u,v)=>Math.abs(u[0]-v[0])<=1&&Math.abs(u[1]-v[1])<=1;
const r0=await R();ok('scene: 3 chains in one assembly',await p.evaluate(()=>ITrackBridge._dbg().result.secs.length)===1,r0);
await drag(414,false);const r1=await R();const da=d(r0.a,r1.a),db=d(r0.b,r1.b),dc=d(r0.c,r1.c);
ok('drag one part → all 3 chains moved the same',Math.hypot(da[0],da[1])>50&&same(da,db)&&same(da,dc),[da,db,dc]);
ok('no new free ends (assembly stays joined)',r1.free===r0.free,[r0.free,r1.free]);
await p.keyboard.press('Control+z');await p.waitForTimeout(600);const r2=await R();ok('undo → back',JSON.stringify(r2)===JSON.stringify(r0),r2);
await drag(414,true);const r3=await R();const ea=d(r0.a,r3.a),eb=d(r0.b,r3.b);ok('Alt+drag → only own chain',Math.hypot(ea[0],ea[1])>20&&eb[0]===0&&eb[1]===0,[ea,eb]);
await p.keyboard.press('Control+z');await p.waitForTimeout(600);
await drag(422,false);const r4=await R();ok('drag part of another chain → all moved too',same(d(r0.a,r4.a),d(r0.c,r4.c))&&Math.hypot(...d(r0.c,r4.c))>50,[d(r0.a,r4.a),d(r0.c,r4.c)]);
ok('no page errors',errs.length===0,errs);console.log('total failures',F);await b.close();})();
