const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
await p.setInputFiles('#projectFileInput',''+(process.env.ITRACK_T||__dirname+'/..')+'/scenes/sc03.itrack');await p.waitForTimeout(4000);
const G=()=>p.evaluate(()=>{const R=ITrackBridge._dbg().result;return [364,343,344,345].map(id=>id+':'+(+R.pose.get(id).G).toFixed(2)).join(' ');});
await p.evaluate(()=>ITrackBridge.setSelIds([344]));await p.waitForTimeout(500);
if(await p.evaluate(()=>document.getElementById('kb-selwin')?.hidden!==false))await p.click('#kbSelWinBtn');await p.waitForTimeout(800);
const W='#kb-selwin ';
for(const v of ['1.5','2.5','0.5']){
 await p.click(W+'[data-mid="dr-segGrade"]',{clickCount:3});await p.keyboard.type(v);await p.waitForTimeout(100);
 const bb=await (await p.$(W+'[data-mid="dr-gradeSet"]')).boundingBox();
 await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.waitForTimeout(400);await p.mouse.up();await p.waitForTimeout(900);
 console.log('typed',v,'one click →',await G());}
// right panel too
await p.evaluate(()=>document.getElementById('dr-kbAccSel').open=true);
await p.click('#dr-segGrade',{clickCount:3});await p.keyboard.type('1');await p.waitForTimeout(100);
{const bb=await (await p.$('#dr-gradeSet')).boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.waitForTimeout(400);await p.mouse.up();await p.waitForTimeout(900);}
console.log('right panel 1 →',await G());
console.log(errs);await b.close();})();
