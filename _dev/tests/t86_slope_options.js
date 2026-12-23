const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);await p.selectOption('#langSelect','en');await p.waitForTimeout(800);
await p.setInputFiles('#projectFileInput',''+(process.env.ITRACK_T||__dirname+'/..')+'/scenes/sc03.itrack');await p.waitForTimeout(4000);
const chainOrder=await p.evaluate(()=>ITrackBridge._dbg().result.secs.find(s=>s.name==='Assembly 1').chain.map(c=>c.id+c.entry).join(' '));console.log('chain',chainOrder);
// slope in chain direction (toward last chain end): G*(entry s?1:-1)
const G=()=>p.evaluate(()=>{const R=ITrackBridge._dbg().result,sec=R.secs.find(s=>s.name==='Assembly 1');return sec.chain.map(c=>{const g=R.pose.get(c.id);return c.id+':'+(g.G*(c.entry==='s'?1:-1)).toFixed(2);}).join(' ')+' | z '+sec.chain.map(c=>{const g=R.pose.get(c.id);return (c.entry==='s'?g.zs:g.ze).toFixed(1)+'>'+(c.entry==='s'?g.ze:g.zs).toFixed(1);}).join(' ');});
const toast=()=>p.evaluate(()=>[...document.querySelectorAll('[class*=toast]')].map(e=>e.textContent.trim()).filter(t=>t&&!/DXF|loaded/.test(t)).join('|'));
const ui=()=>p.evaluate(()=>[...document.querySelectorAll('#dr-gradeScope option')].map(o=>(o.selected?'*':'')+o.value+'='+o.textContent).join(' ; ')+' || '+document.querySelector('label[for=dr-segGrade]').textContent+' val='+document.getElementById('dr-segGrade').value);
const run=async(id,sc,v)=>{await p.evaluate(id=>ITrackBridge.setSelIds([id]),id);await p.waitForTimeout(500);await p.evaluate(()=>document.getElementById('dr-kbAccSel').open=true);
 if(sc){await p.selectOption('#dr-gradeScope',sc);await p.fill('#dr-segGrade',v);await p.click('#dr-gradeSet');await p.waitForTimeout(800);console.log(id,sc,v,'→',await G(),'|',await toast());}};
console.log('start',await G());
for(const id of [364,343,344,345]){await run(id);console.log(id,await ui());}
await run(343,'one','1');await run(344,'toB','2');await run(343,'toA','1.5');await run(345,'one','-1');await run(344,'run','2.5');await run(344,'all','1');
await run(344);await p.click('#dr-gradeRef');await p.waitForTimeout(500);console.log('after ⇄',await ui());
await run(344,'one','2');
await p.keyboard.press('Control+z');await p.waitForTimeout(600);console.log('undo',await G());
console.log(errs);await b.close();})();
