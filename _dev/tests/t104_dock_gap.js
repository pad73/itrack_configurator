// KROK 104: Spojit volné konce – dosednutí s rovnou mezerou (celé rovné díly 1–2 ks, bez krácení)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(n,c,x)=>console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+JSON.stringify(x):''));const D=(process.env.ITRACK_T||__dirname+'/..')+'/scenes/';
const run=async(scene,lang)=>{await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3000);
  if(lang)await p.evaluate(l=>{const s=document.getElementById('langSelect')||document.querySelector('select[id*=lang]');if(s){s.value=l;s.dispatchEvent(new Event('change',{bubbles:true}));}},lang);
  await p.setInputFiles('#projectFileInput',D+scene);await p.waitForTimeout(3500);
  await p.evaluate(()=>ITrackBridge.setSelIds(ITrackBridge._dbg().scene.segs.map(s=>s.id)));await p.waitForTimeout(300);await p.evaluate(()=>{document.getElementById('dr-kbAccSel').open=true});await p.waitForTimeout(300);
  await p.click('#dr-joinAll');await p.waitForTimeout(300);await p.selectOption('#kbj-move','sel');await p.click('#kbj-run');
  await p.waitForFunction(()=>document.querySelector('#kb-joinwin .kbj-list')||[...document.querySelectorAll('#kb-joinwin .hint')].length>1,null,{timeout:90000});
  return p.evaluate(()=>[...document.querySelectorAll('#kb-joinwin .kbj-var')].map(l=>l.innerText.replace(/\s+/g,' ')));};
// 1) dvě rovné sestavy v ose, mezera 240 mm: dosednutí s mezerou 23 cm (hct9653) má přednost před posunem o 24 cm
let v=await run('t104_gap.itrack');console.log(v.join('\n'));
ok('gap variant offered',v.some(t=>/s rovnou mezerou 23,0 cm/.test(t)),v.length);
ok('gap variant is first (1 cm move instead of 24 cm)',/s rovnou mezerou 23,0 cm/.test(v[0]||''),v[0]);
ok('exact dock still offered',v.some(t=>/posun 24,0 cm/.test(t)&&!/mezerou/.test(t)));
const okBtn=await p.evaluate(()=>{const r=document.getElementById('kbj-ok').getBoundingClientRect();return r.bottom<=innerHeight;});ok('Použít visible',okBtn);
await p.click('#kbj-ok');await p.waitForTimeout(1200);
let st=await p.evaluate(()=>{const d=ITrackBridge._dbg();return {segs:d.scene.segs.map(s=>s.code+(s.cut?'✂':'')),free:d.result.conn.free.length,errs:[...document.querySelectorAll('#dr-checks li.err')].map(l=>l.textContent).filter(t=>!/DXF/.test(t))};});
ok('one uncut hct9653 in the gap',st.segs.filter(c=>c==='hct9653').length===1&&!st.segs.some(c=>/✂/.test(c)),st.segs);
ok('ends joined (2 free ends left)',st.free===2,st.free);ok('no errors in Kontroly',!st.errs.length,st.errs);
await p.keyboard.press('Control+z');await p.waitForTimeout(800);ok('undo',(await p.evaluate(()=>ITrackBridge._dbg().scene.segs.length))===2);
// 2) sc02: varianta s mezerou z celého rovného dílu (bez ✂ v mezeře)
v=await run('sc02.itrack');ok('sc02: gap variant listed',v.some(t=>/s rovnou mezerou/.test(t)),v[0]);
// 3) překlad (EN)
v=await run('t104_gap.itrack','en');ok('EN text',v.some(t=>/with a straight gap/.test(t)),v[0]);
ok('no page errors',!errs.length,errs);await b.close();})();
