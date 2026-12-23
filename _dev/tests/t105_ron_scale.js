// KROK 105: okno Vložit Rondelu – výběr měřítka (předvoleno hlavní měřítko, při „Vše“ naposledy použité; u úpravy pevné)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(n,c,x)=>console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?' → '+JSON.stringify(x):''));const D=__dirname+'/../scenes/';
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3000);
await p.setInputFiles('#projectFileInput',D+'demo_scene_v2.itrack');await p.waitForTimeout(4000);
const setMain=async v=>{await p.selectOption('#catalogScaleFilter',v);await p.waitForTimeout(400);};
const open=async()=>{await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.getElementById('dr-ronAdd').click()});await p.waitForTimeout(600);
  return p.evaluate(()=>{const s=document.getElementById('dr-ronScale');return {open:document.getElementById('dr-ronDlg').open,tag:s.tagName,val:s.value,opts:[...s.options].map(o=>o.value),dis:s.disabled,R:[...document.getElementById('dr-ronR').options].map(o=>o.text),parts:document.getElementById('dr-ronPrev').innerText.match(/hct\d+\w*|mc\d+\w*/g)};});};
await setMain('TT');let r=await open();console.log(JSON.stringify(r));
ok('drop-down with scales',r.tag==='SELECT'&&r.opts.length>=3&&r.opts.includes('H0')&&r.opts.includes('TT'),r.opts);
ok('preset = main scale TT',r.val==='TT'&&!r.dis,r.val);
await p.selectOption('#dr-ronScale','H0');await p.waitForTimeout(400);
let r2=await p.evaluate(()=>({R:[...document.getElementById('dr-ronR').options].map(o=>o.text),parts:document.getElementById('dr-ronPrev').innerText.match(/hct\d+\w*|mc\d+\w*/g),ok:!document.getElementById('dr-ronOk').disabled}));
ok('H0 radii and parts after change',JSON.stringify(r2.R)!==JSON.stringify(r.R)&&r2.ok&&!(r2.parts||[]).some(c=>/^hct97[34]/.test(c)),r2);
await p.evaluate(()=>document.getElementById('dr-ronDlg').close());
await setMain('');r=await open();ok('Vše: preset = last used scale',r.val==='TT',r.val);
await p.selectOption('#dr-ronScale','H0');await p.waitForTimeout(300);await p.click('#dr-ronOk');await p.waitForTimeout(400);
let st=await p.evaluate(()=>({banner:document.body.innerText.includes('RONDELA')}));ok('H0 Rondela goes to placing mode',st.banner,st);
await p.keyboard.press('Escape');await p.waitForTimeout(300);r=await open();ok('Vše: next open preset = scale of part chosen in Díly (TT)',r.val==='TT',r.val);
await p.evaluate(()=>document.getElementById('dr-ronDlg').close());
// úprava existující Rondely: měřítko pevné
const rid=await p.evaluate(()=>ITrackBridge._dbg().scene.segs.find(s=>s.ron)?.id);
if(rid!=null){await p.evaluate(id=>{ITrackBridge.setSelIds([id]);},rid);await p.waitForTimeout(500);
  const has=await p.evaluate(()=>!!document.getElementById('dr-ronEdit'));
  if(has){await p.evaluate(()=>document.getElementById('dr-ronEdit').click());await p.waitForTimeout(600);
    const e=await p.evaluate(()=>{const s=document.getElementById('dr-ronScale');return {val:s.value,dis:s.disabled,sc:ITrackBridge._dbg().scene.segs.find(x=>x.ron)?.ron.scale};});ok('edit: scale fixed to the Rondela',e.dis&&e.val===e.sc,e);
    await p.evaluate(()=>document.getElementById('dr-ronDlg').close());}else ok('edit button found',false);}else ok('scene has a Rondela',false);
// EN
await setMain('N');r=await open();ok('main N → preset N (or first with Rondelas)',r.val==='N'||!r.opts.includes('N'),[r.val,r.opts]);
ok('no page errors',!errs.length,errs);await b.close();})();
