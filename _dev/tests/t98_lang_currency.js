/* KROK 98: měna podle jazyka (CZK jen čeština), překlad "na"/"Ne", odkazy na nový návod */
const {chromium}=require('playwright');(async()=>{let F=0;const ok=(n,c,x)=>{if(!c){F++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x))}};
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
await p.setInputFiles('#projectFileInput',''+(process.env.ITRACK_T||__dirname+'/..')+'/scenes/demo.itrack');await p.waitForTimeout(4000);
const ron=async()=>{await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.getElementById('dr-ronAdd').click()});await p.waitForTimeout(800);
  return p.evaluate(()=>{const dt=[...document.querySelectorAll('dialog[open] dt')].find(d=>/Cena|Price|Preis|Prix/.test(d.textContent));return dt?dt.nextElementSibling.textContent:''});};
const links=()=>p.evaluate(()=>[...document.querySelectorAll('a[data-manual]')].map(a=>a.getAttribute('href')));
let r=await ron();ok('cs: Rondela price in Kč',/Kč/.test(r)&&!/€/.test(r),r);
ok('cs: manual links go to the Czech manual',JSON.stringify(await links())==='["manual/cs/index.html","manual/cs/c1-placing.html"]',await links());
for(const L of ['en','de','fr']){await p.selectOption('#langSelect',L);await p.waitForTimeout(1200);r=await ron();ok(L+': Rondela price in €',/€/.test(r)&&!/Kč|CZK/.test(r),r);
  ok(L+': manual link',(await links())[0]===(L==='fr'?'manual/en/index.html':'manual/'+L+'/index.html'),await links());}
await p.selectOption('#langSelect','en');await p.waitForTimeout(1200);
const g=await p.evaluate(()=>[...document.querySelectorAll('li.warn')].map(e=>e.textContent).find(t=>/Gradient over/.test(t))||'');
ok('en: gradient warning without Czech "na"',/ on \d+ parts/.test(g)&&!/ na /.test(g),g);
await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());ITrackBridge.setSelIds([38]);ITrackBridge.refresh&&ITrackBridge.refresh()});await p.waitForTimeout(600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.getBoundingClientRect().width&&/Finds connections of free track ends/.test(b.title));b&&b.click()});await p.waitForTimeout(2500);
const mv=await p.evaluate(()=>{const s=document.getElementById('kbj-move');return s?[...s.options].map(o=>o.textContent):null});ok('en: join window move option "No"',mv&&mv[0]==='No',mv);
console.log('failures:',F);await b.close();})();
