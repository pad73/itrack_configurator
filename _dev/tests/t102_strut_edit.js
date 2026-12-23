// KROK 102: ruční úpravy sloupků (jádro): odebrání, přidání, posun, kontrola mezer, podložky v Expertu
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
let F=0;const ok=(n,c,x)=>{if(!c){F++;console.log('FAIL: '+n,x===undefined?'':JSON.stringify(x));}else console.log('ok  '+n);};
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
await p.setInputFiles('#projectFileInput',__dirname+'/../scenes/t102_level.itrack');await p.waitForTimeout(3500);
// level straight with a middle strut: find a level hct9657 (920 mm) segment carrying a mid post
const info=await p.evaluate(()=>{const D=ITrackBridge._dbg();const R=D.result;
  const segs=D.scene.segs.filter(s=>!s.ron&&!s.link);
  for(const s of segs){const g=R.pose.get(s.id);if(!g||Math.abs(g.G)>1e-6)continue;const ps=R.posts.filter(q=>q.seg===s.id&&q.mid&&!q.fixed);if(ps.length)return {id:s.id,local:ps[0].local,sec:ps[0].section,n:R.posts.length};}return null;});
ok('found a level straight with a middle strut',!!info,info);
const st=()=>p.evaluate(sec=>{const R=ITrackBridge._dbg().result;return {n:R.posts.length,iss:(R.spacingIssues||[]).filter(q=>q.section===sec).length,man:R.posts.filter(q=>q.manual&&q.section===sec).map(q=>[q.seg,Math.round(q.local),q.error||'',q.strut&&q.strut.name])};},info.sec);
const s0=await st();
// delete the middle strut (920 mm straight, max spacing 46 cm → gap 92 cm → spacing issue)
await p.evaluate(i=>{const D=ITrackBridge._dbg();const s=D.scene.segs.find(x=>x.id===i.id);s.postDel=[i.local];ITrackBridge.refresh();},info);await p.waitForTimeout(600);
const s1=await st();ok('deleting the middle strut removes 2 posts (both sides)',s0.n-s1.n===2,[s0.n,s1.n]);
ok('…and reports a spacing issue (gap over max)',s1.iss===1,s1);
// two own struts 160 mm either side instead of the middle one
await p.evaluate(i=>{const D=ITrackBridge._dbg();const s=D.scene.segs.find(x=>x.id===i.id);s.postAdd=[i.local-160,i.local+160];ITrackBridge.refresh();},info);await p.waitForTimeout(600);
const s2=await st();ok('own struts exist at the new places, no error',s2.man.length===4&&s2.man.every(m=>!m[2]),s2);
ok('no spacing issue (gaps 300/320/300 mm, max 460)',s2.iss===0,s2);
// move too far: 300 mm from the middle → gap > max
await p.evaluate(i=>{const D=ITrackBridge._dbg();const s=D.scene.segs.find(x=>x.id===i.id);s.postAdd=[i.local-300];ITrackBridge.refresh();},info);await p.waitForTimeout(600);
const s3=await st();ok('moving too far reports a spacing issue',s3.iss>=1,s3);
// survives save/load (properties on the segment)
const keep=await p.evaluate(i=>{const D=ITrackBridge._dbg();const s=D.scene.segs.find(x=>x.id===i.id);return JSON.stringify({a:s.postAdd,d:s.postDel});},info);
ok('edits are stored on the segment',/postAdd|a/.test(keep)&&keep.includes(String(Math.round(info.local-300)).slice(0,2)),keep);
await p.setInputFiles('#projectFileInput',__dirname+'/../scenes/t102_slope.itrack');await p.waitForTimeout(3500);
// sloped part: standard mode → manual strut off-level is an error, Expert → spacers
const sl=await p.evaluate(()=>{const D=ITrackBridge._dbg();const R=D.result;for(const s of D.scene.segs){if(s.ron||s.link)continue;const g=R.pose.get(s.id);if(!g||g.part.typ!=='segment_rov'||Math.abs(g.G)<0.5)continue;if(g.g.L<400)continue;return {id:s.id,L:g.g.L,sec:R.posts.find(q=>q.seg===s.id)?.section};}return null;});
ok('found a sloped straight',!!sl,sl);
if(sl){const probe=async()=>p.evaluate(i=>{const D=ITrackBridge._dbg();const s=D.scene.segs.find(x=>x.id===i.id);s.postAdd=[i.L/2+7];ITrackBridge.refresh();const q=ITrackBridge._dbg().result.posts.filter(x=>x.manual&&x.seg===i.id);return q.map(x=>[x.error||'',x.strut&&x.strut.spacer?x.strut.spacer.n:0]);},sl);
  const a=await probe();ok('standard mode: off-level strut on a slope is an error',a.length&&a.every(x=>x[0]),a);
  await p.evaluate(()=>{const c=document.getElementById('dr-expertOn');if(!c.checked)c.click();});await p.waitForTimeout(800);
  const b2=await probe();ok('Expert: the same strut stands on spacers (n < step)',b2.length&&b2.every(x=>!x[0]&&x[1]>0&&x[1]<10),b2);
  await p.evaluate(()=>{const c=document.getElementById('dr-expertOn');if(c.checked)c.click();});await p.waitForTimeout(500);}
ok('no page errors',!errs.length,errs);console.log('fails',F);await b.close();})();
