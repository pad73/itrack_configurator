const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(n,c,x)=>console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+JSON.stringify(x):''));
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);await p.setInputFiles('#projectFileInput',''+(process.env.ITRACK_T||__dirname+'/..')+'/scenes/sc02b.itrack');await p.waitForTimeout(4000);
const prof=()=>p.evaluate(()=>{const R=ITrackBridge._dbg().result;const G=id=>+R.pose.get(id).G;const asm={S8:[343,344,345,346,347,348,349,350],A2:[351,352,353]};const o={};for(const [k,ids] of Object.entries(asm)){const g=ids.map(G);o[k]=g.slice(1).map((x,i)=>+(x-g[i]).toFixed(3));}return o;});
const p0=await prof();
const run=async(sel,mode)=>{await p.evaluate(s=>ITrackBridge.setSelIds(s),sel);await p.waitForTimeout(300);if(!await p.$('#kb-joinwin'))await p.evaluate(()=>{document.getElementById('dr-kbAccSel').open=true});await p.waitForTimeout(400);await p.click('#dr-joinAll');await p.waitForTimeout(300);await p.selectOption('#kbj-move',mode);await p.click('#kbj-run');
  await p.waitForFunction(()=>document.querySelector('#kb-joinwin .kbj-list')||[...document.querySelectorAll('#kb-joinwin .hint')].length>1,null,{timeout:90000});await p.waitForTimeout(300);
  return p.evaluate(()=>({vars:[...document.querySelectorAll('#kb-joinwin .kbj-var')].map(l=>l.innerText.replace(/\s+/g,' ')),hints:[...document.querySelectorAll('#kb-joinwin p.hint')].map(l=>l.innerText)}));};
for(const mode of ['no','sel']){const r=await run([343,351,354],mode);console.log('==',mode);console.log(r.vars.slice(0,3).join('\n'));
  const n=r.vars.length;let okp=true;for(let i=0;i<n;i++){await p.click(`#kb-joinwin input[name=kbj-v][value="${i}"]`);await p.waitForTimeout(700);const pr=await prof();if(JSON.stringify(pr)!==JSON.stringify(p0)){okp=false;console.log('  var',i,JSON.stringify(pr));}}
  ok(mode+': internal slope breaks of existing assemblies unchanged in all variants',okp);
  await p.click('#kb-joinwin input[name=kbj-v][value="0"]');await p.waitForTimeout(700);
  const st=await p.evaluate(()=>{const R=ITrackBridge._dbg().result;return {free:R.conn.free.map(q=>q.seg+':'+q.port),branch:R.pose.get(354).pf.joined,errs:[...document.querySelectorAll('#dr-checks li.err')].map(l=>l.textContent).slice(0,3)};});console.log('  V1 state',JSON.stringify(st));
  await p.click('#kbj-cancel');await p.waitForTimeout(500);}
await p.evaluate(()=>ITrackBridge.setSelIds([]));await p.waitForTimeout(400);ok('no selection → join button not offered (KROK 88: only in Selected part)',!(await p.$('#dr-joinAll')));let r;
r=await run([351,354],'no');console.log(r.vars.slice(0,2).join('\n'));ok('only selected assemblies joined (A2 + turnout)',r.vars.length&&r.vars.every(v=>!/#350|#364/.test(v)),r.vars.length);await p.click('#kbj-cancel');
ok('no errors',!errs.length,errs);await b.close();})();
