const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
let F=0;const ok=(n,c,x)=>{if(!c){F++;console.log('FAIL: '+n,x===undefined?'':JSON.stringify(x));}else console.log('ok  '+n);};
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
await p.setInputFiles('#projectFileInput',__dirname+'/../scenes/demo_scene_v2.itrack');await p.waitForTimeout(4500);
const st=ids=>p.evaluate(ids=>{const D=ITrackBridge._dbg();return ids.map(id=>{const b=D.scene.beds.find(x=>x.id===id);const c=D.bedClip(b);return [id,Math.round(D.bedZ(b)),!!c];});},ids);
const r=await st([450,451,452,448]);
ok('bed under the hidden station stays on its baseboard (72 cm)',r.every(q=>q[1]===720),r);
ok('no cut by the edge of the hidden station above it',r.every(q=>!q[2]),r);
const r2=await st([297,305,316]);ok('other pieces unchanged (fixed 115 cm / on board)',r2[0][1]===1150&&r2[1][1]===1150&&r2[2][1]===720,r2);
// chained piece under the station keeps the lower surface
const z=await p.evaluate(()=>{const D=ITrackBridge._dbg(),b=D.scene.beds.find(x=>x.id===448);const nb={id:9999,code:'hct9655b',x:b.x+460,y:b.y,h:0,layer:7,on:{bid:b.on.bid,dz:0}};D.scene.beds.push(nb);ITrackBridge.refresh();const q=D.scene.beds.find(x=>x.id===9999);return [Math.round(D.bedZ(q)),q.on&&q.on.bid,Number.isFinite(q.x)];});
ok('new chained piece stays on the lower baseboard',z[0]===720&&z[2],z);
ok('no page errors',!errs.length,errs);console.log('fails',F);await b.close();})();
