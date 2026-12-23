const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
const ok=(n,c,x)=>console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+JSON.stringify(x):''));
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);await p.setInputFiles('#projectFileInput',(process.env.ITRACK_T||__dirname+'/..')+'/scenes/'+(process.argv[2]||'sc02.itrack'));await p.waitForTimeout(4000);
const mode=(process.argv[3]==='all'?'sel':process.argv[3])||'sel';
const fixedPos=await p.evaluate(()=>{const d=ITrackBridge._dbg();const t=d.result.pose.get(354);return [t.ps.x,t.ps.y];});
const n0=await p.evaluate(()=>ITrackBridge._dbg().scene.segs.length);
await p.evaluate(()=>ITrackBridge.setSelIds(ITrackBridge._dbg().scene.segs.map(s=>s.id)));await p.waitForTimeout(300);await p.evaluate(()=>{document.getElementById('dr-kbAccSel').open=true});await p.waitForTimeout(400);await p.click('#dr-joinAll');await p.waitForTimeout(300);await p.selectOption('#kbj-move',mode);
const t0=Date.now();await p.click('#kbj-run');await p.waitForFunction(()=>document.querySelector('#kb-joinwin .kbj-list')||[...document.querySelectorAll('#kb-joinwin .hint')].length>1,null,{timeout:90000});console.log('search ms',Date.now()-t0);
console.log((await p.evaluate(()=>[...document.querySelectorAll('#kb-joinwin .kbj-var')].map(l=>l.innerText.replace(/\s+/g,' ')))).join('\n'));
console.log((await p.evaluate(()=>[...document.querySelectorAll('#kb-joinwin p.hint')].map(l=>l.innerText))).slice(1).join(' / '));
const w=await p.$('#kb-joinwin');if(w){const bb=await w.boundingBox();await p.screenshot({path:'/tmp/k80a.png',clip:{x:bb.x-5,y:bb.y-5,width:bb.width+10,height:Math.min(bb.height+10,1000)}});}
const has=await p.$('#kb-joinwin input[name=kbj-v][value="0"]');
if(has){await p.evaluate(()=>{window.__kbV1=document.querySelector('#kb-joinwin .kbj-var')?.innerText||'';});await p.click('#kbj-ok');await p.waitForTimeout(1500);
  const st=await p.evaluate(()=>{const R=ITrackBridge._dbg().result,t=R.pose.get(354);return {free:R.conn.free.map(q=>q.seg+':'+q.port),freeF:R.conn.freeF.map(q=>q.seg),turn:[t.ps.x,t.ps.y],secs:R.secs.length,checks:[...document.querySelectorAll('#dr-checks li.err')].map(l=>l.textContent).filter(t=>!/DXF/.test(t)).slice(0,8),warn:[...document.querySelectorAll('#dr-checks li.warn')].map(l=>l.textContent.slice(0,90))};});console.log(JSON.stringify(st));
  /* KROK 104: Sestava 8 (s výhybkou #354) se smí posunout, když ji varianta 1 posouvá (dosednutí s rovnou mezerou) – pak jen o málo */
  const v1=await p.evaluate(()=>window.__kbV1||'');const sh=Math.hypot(st.turn[0]-fixedPos[0],st.turn[1]-fixedPos[1]);
  if(/Sestava 8:/.test(v1))ok('turnout moves only with its assembly, < 2 cm',sh<20,[sh,v1.slice(0,120)]);else ok('turnout (not movable) stays',sh<0.01,[fixedPos,st.turn]);
  await p.evaluate(()=>ITrackMain.fitAll());await p.waitForTimeout(400);await p.screenshot({path:'/tmp/k80b.png',clip:{x:380,y:240,width:830,height:520}});
  await p.keyboard.press('Control+z');await p.waitForTimeout(800);const n2=await p.evaluate(()=>ITrackBridge._dbg().scene.segs.length);ok('undo',n2===n0,[n0,n2]);}
ok('no errors',!errs.length,errs);await b.close();})();
