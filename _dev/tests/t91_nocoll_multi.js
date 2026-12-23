const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
let F=0;const ok=(n,c,x)=>{if(!c){F++;console.log('FAIL: '+n,x===undefined?'':JSON.stringify(x));}else console.log('ok  '+n);};
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
await p.setInputFiles('#projectFileInput',''+(process.env.ITRACK_T||__dirname+'/..')+'/scenes/sc02v.itrack');await p.waitForTimeout(4500);
/* výběr obdélníkem z prázdné plochy – vybere i desky */
await p.mouse.move(1265,715);await p.mouse.down();for(let k=1;k<=10;k++){await p.mouse.move(1265-k*16,715-k*12);await p.waitForTimeout(30);}await p.mouse.up();await p.waitForTimeout(600);
const ids=await p.evaluate(()=>[...document.querySelectorAll('.bedp.sel')].map(e=>+e.dataset.bed));const nb=await p.evaluate(()=>window.ITrackMain.selectedCount);ok('marquee selected several beds + boards',ids.length>=2&&nb>0,[ids,nb]);
await p.evaluate(ids=>{const s=ITrackBridge._dbg().scene;for(const b of s.beds)if(ids.includes(b.id))delete b.noColl;s.beds.find(x=>x.id===ids[1]).noColl=true;ITrackBridge.refresh();},ids);await p.waitForTimeout(400);
const st=()=>p.evaluate(ids=>ids.map(id=>ITrackBridge._dbg().scene.beds.find(x=>x.id===id).noColl?1:0).join(''),ids);
if(await p.evaluate(()=>document.getElementById('kb-selwin')?.hidden!==false))await p.click('#kbSelWinBtn');await p.waitForTimeout(800);
const cb='#kb-selwin [data-mid="dr-bedNoCollM"]';ok('floating panel shows multi block',await p.evaluate(cb=>!!document.querySelector(cb),cb));
const all1='1'.repeat(ids.length),all0='0'.repeat(ids.length);
await p.click(cb);await p.waitForTimeout(150);ok('mixed → all on',await st()===all1,await st());
ok('panel updated at once',await p.evaluate(cb=>document.querySelector(cb).checked&&!document.querySelector(cb).indeterminate,cb));
await p.click(cb);await p.waitForTimeout(150);ok('all on → all off',await st()===all0,await st());
await p.click(cb);await p.waitForTimeout(120);await p.click(cb);await p.waitForTimeout(120);await p.click(cb);await p.waitForTimeout(300);ok('3 quick clicks → all on (no lost click)',await st()===all1,await st());
ok('plan mark icon (B1) for no-collision pieces',await p.evaluate(id=>{const t=[...document.querySelectorAll('.bedp-lbl')].find(t=>t.textContent==='P'+id);return !!t&&!!t.parentElement.querySelector('svg.bedp-nc');},ids[0]));
ok('no ✂ on track bed labels',await p.evaluate(()=>![...document.querySelectorAll('.bedp-lbl')].some(t=>t.textContent.includes('✂'))));
await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.waitForTimeout(300);
await p.click('#dr-bedNoCollM');await p.waitForTimeout(300);ok('right panel: all on → all off',await st()===all0,await st());
await p.keyboard.press('Control+z');await p.waitForTimeout(500);ok('undo → all on again',await st()===all1,await st());
/* KROK 92: jeden kus, plovoucí panel, 30 klepnutí s náhodnými mezerami 50–400 ms, CPU 4× zpomalené – žádné ztracené */
await p.keyboard.press('Escape');await p.waitForTimeout(300);
{const q=await p.evaluate(()=>{const e=document.querySelector('.bedp[data-bed="339"]:not(.kb-ovh)');const bb=e.getBoundingClientRect();for(const [fx,fy] of [[.5,.5],[.4,.5],[.6,.5],[.5,.4],[.5,.6],[.3,.5],[.7,.5]]){const x=bb.x+bb.width*fx,y=bb.y+bb.height*fy;if(document.elementFromPoint(x,y)===e)return {x,y};}return null;});
 await p.mouse.click(q.x,q.y);await p.waitForTimeout(600);ok('B1 icon in single-piece hint (floating panel)',await p.evaluate(()=>!!document.querySelector('#kb-selwin .hint .kb-ic')));const cdp=await p.context().newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 const one=()=>p.evaluate(()=>ITrackBridge._dbg().scene.beds.find(x=>x.id===339).noColl?1:0);let lost=0,seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 for(let i=0;i<30;i++){const before=await one();const r=await p.evaluate(lbl=>{const c=document.querySelector('#kb-selwin [data-mid="dr-bedNoColl"]');if(!c)return null;const e=lbl?c.closest('label'):c;const bb=e.getBoundingClientRect();return {x:bb.x+Math.min(bb.width/2,20),y:bb.y+bb.height/2};},i%3===2);
  if(!r){lost=99;break;}await p.mouse.move(r.x,r.y);await p.mouse.down();await p.waitForTimeout(40+rnd()*60);await p.mouse.up();await p.waitForTimeout(50+rnd()*350);if(await one()===before)lost++;}
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});ok('single piece, floating panel: 30 clicks, none lost',lost===0,lost);}
ok('no page errors',errs.length===0,errs);console.log('total failures',F);await b.close();})();
