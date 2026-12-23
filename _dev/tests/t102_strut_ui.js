// KROK 102: režim Upravit sloupky (UI): tažení, odebrání s kontrolou mezer, přidání dvojklikem, automatické rozmístění
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
let F=0;const ok=(n,c,x)=>{if(!c){F++;console.log('FAIL: '+n,x===undefined?'':JSON.stringify(x));}else console.log('ok  '+n);};
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
await p.setInputFiles('#projectFileInput',__dirname+'/../scenes/t102_level.itrack');await p.waitForTimeout(3500);
await p.evaluate(()=>ITrackBridge.setSelIds([1]));await p.waitForTimeout(500);
ok('panel offers Edit struts',await p.evaluate(()=>!!document.getElementById('dr-postEdit')));
await p.evaluate(()=>document.getElementById('dr-postEdit').click());await p.waitForTimeout(700);
const hs=()=>p.evaluate(()=>[...document.querySelectorAll('circle.kb-pe:not(.ghost)')].map(c=>{const r=c.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,cls:c.getAttribute('class')};}));
let H=await hs();ok('handles shown for the assembly struts (3: two ends fixed + middle)',H.length===3&&H.filter(h=>/fix/.test(h.cls)).length===2,H);
const mid=H.find(h=>!/fix/.test(h.cls));
// Delete middle → refused (gap 92 cm > 46 cm)
await p.mouse.click(mid.x,mid.y);await p.waitForTimeout(300);await p.keyboard.press('Delete');await p.waitForTimeout(500);
const t1=await p.evaluate(()=>[...document.querySelectorAll('.toast,#dr-toast,[class*=toast]')].map(t=>t.textContent).join(' | '));
ok('deleting the middle strut is refused with a message',/nelze odebrat|cannot be removed/i.test(t1)&&!await p.evaluate(()=>ITrackBridge._dbg().scene.segs[0].postDel),t1.slice(0,200));
// add a strut by double-click at 1/4 of the straight
const ends=H.filter(h=>/fix/.test(h.cls)).sort((a,b)=>a.x-b.x);const qx=ends[0].x+(mid.x-ends[0].x)*0.5,qy=ends[0].y+(mid.y-ends[0].y)*0.5;
await p.mouse.dblclick(qx,qy);await p.waitForTimeout(700);
const a1=await p.evaluate(()=>ITrackBridge._dbg().scene.segs.find(s=>s.id===1).postAdd);ok('double-click adds an own strut',Array.isArray(a1)&&a1.length===1&&Math.abs(a1[0]-230)<15,a1);
// add another at 3/4, then delete the middle → allowed
const qx2=mid.x+(ends[1].x-mid.x)*0.5,qy2=mid.y+(ends[1].y-mid.y)*0.5;await p.mouse.dblclick(qx2,qy2);await p.waitForTimeout(700);
H=await hs();const mid2=H.filter(h=>!/fix|man/.test(h.cls))[0];await p.mouse.click(mid2.x,mid2.y);await p.waitForTimeout(300);await p.keyboard.press('Delete');await p.waitForTimeout(600);
const s2=await p.evaluate(()=>{const x=ITrackBridge._dbg().scene.segs.find(s=>s.id===1);return {a:x.postAdd,d:x.postDel,iss:ITrackBridge._dbg().result.spacingIssues.length};});
ok('with struts at 1/4 and 3/4 the middle one can be removed',Array.isArray(s2.d)&&s2.d.length===1&&s2.iss===0,s2);
// drag the 1/4 strut by ~+60 mm
H=await hs();const m1=H.filter(h=>/man/.test(h.cls)).sort((a,b)=>a.x-b.x)[0];const k=await p.evaluate(()=>{const v=document.querySelector('#stage svg')||document.querySelector('svg');return 1;});
const pxPerMm=(ends[1].x-ends[0].x)/920;await p.mouse.move(m1.x,m1.y);await p.mouse.down();await p.mouse.move(m1.x+pxPerMm*60,m1.y,{steps:8});await p.mouse.up();await p.waitForTimeout(700);
const s3=await p.evaluate(()=>ITrackBridge._dbg().scene.segs.find(s=>s.id===1).postAdd.slice().sort((a,b)=>a-b));ok('dragging moves the own strut along the track (~+60 mm)',Math.abs(s3[0]-290)<12,s3);
// undo restores
await p.keyboard.press('Control+z');await p.waitForTimeout(600);const s4=await p.evaluate(()=>ITrackBridge._dbg().scene.segs.find(s=>s.id===1).postAdd.slice().sort((a,b)=>a-b));ok('Ctrl+Z undoes the move',Math.abs(s4[0]-230)<15,s4);
// automatic placement
await p.evaluate(()=>document.getElementById('dr-postReset').click());await p.waitForTimeout(700);
const s5=await p.evaluate(()=>{const x=ITrackBridge._dbg().scene.segs.find(s=>s.id===1);return [x.postAdd,x.postDel,ITrackBridge._dbg().result.posts.filter(q=>q.seg===1).length];});ok('Automatic placement clears the edits',!s5[0]&&!s5[1],s5);
await p.keyboard.press('Escape');await p.waitForTimeout(300);ok('Esc ends the mode',await p.evaluate(()=>!document.querySelector('circle.kb-pe')));
ok('no page errors',!errs.length,errs);console.log('fails',F);await b.close();})();
