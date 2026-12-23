/* KROK 90: kontrola jazyků – v EN/DE/FR nesmí být v pravém panelu, plovoucím panelu a okně Spojit volné konce český text */
const {chromium}=require('playwright');(async()=>{let F=0;const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
await p.setInputFiles('#projectFileInput',''+(process.env.ITRACK_T||__dirname+'/..')+'/scenes/sc03.itrack');await p.waitForTimeout(4000);
await p.evaluate(()=>ITrackBridge.setSelIds([344]));await p.waitForTimeout(500);
if(await p.evaluate(()=>document.getElementById('kb-selwin')?.hidden!==false))await p.click('#kbSelWinBtn');
for(const L of ['en','de','fr']){
 await p.selectOption('#langSelect',L);await p.waitForTimeout(1500);
 await p.evaluate(()=>{document.querySelectorAll('details').forEach(d=>d.open=true);ITrackBridge.setSelIds([344]);try{document.getElementById('dr-joinAll').click()}catch(e){}});await p.waitForTimeout(2500);
 const r=await p.evaluate((L)=>{const D=window.__KB_DICT[L]||{};const re0=L==='en'?/[áéíóúůýěščřžňťďÁÉÍÚŮÝĚŠČŘŽ]/:/[ěščřžůňťďýĚŠČŘŽŮŇŤĎÝ]/;const re={test:t=>{if(re0.test(t))return true;const c=t.replace(/^[^A-Za-zÀ-ž]+/,'').trim();return D[c]!==undefined&&D[c]!==c;}};const out=new Map();
  const roots=['#rightPanel','.right-panel','#kb-selwin','#kb-pmenu','#kb-joinwin','aside'].map(s=>[...document.querySelectorAll(s)]).flat();
  const R=roots.length?roots:[document.body];
  for(const root of R){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.nodeValue.trim();if(!t||!re.test(t))continue;const el=n.parentElement;if(!el||!el.offsetParent)continue;const k=(el.closest('[id]')?.id||'?')+' | '+t.slice(0,90);out.set(k,1);}
   root.querySelectorAll('[title],[placeholder],option').forEach(e=>{for(const a of ['title','placeholder']){const v=e.getAttribute(a);if(v&&re.test(v))out.set((e.id||e.closest('[id]')?.id||'?')+' @'+a+' | '+v.slice(0,90),1);}if(e.tagName==='OPTION'&&re.test(e.textContent))out.set((e.parentElement.id||'?')+' opt | '+e.textContent.slice(0,90),1);});}
  return [...out.keys()];},L);
 const bad=r.filter(x=>!x.startsWith('layerControls'));/* názvy vrstev = data uživatele */
 if(bad.length){F+=bad.length;bad.forEach(x=>console.log('FAIL: '+L+' Czech text: '+x));}else console.log('ok  '+L+' no Czech text');}
console.log('total failures',F);await b.close();})();