/* KROK 96: S-oblouk – doporučení po kolejích (1 osa / 2 koleje) */
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path');(async()=>{let F=0;const ok=(n,c,x)=>{if(!c){F++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x))}else console.log('ok  ',n)};
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
const mk=(codes,flips)=>({format:'I-Track Layout',drahy:{scale:'TT',nextId:50,segs:codes.map((c,k)=>Object.assign({id:k+1,code:c,flipped:flips[k],grade:0},k?{att:{to:k,toPort:'e',my:'s',side:0}}:{att:null,x:1500,y:1500,h:0,z:100}))}});
const sc=async S=>p.evaluate(async S=>{const txt=await (await fetch('data/itrack_data.csv')).text(),P=TrackCore.readParts(txt).parts,by=new Map(P.map(q=>[q.code,q]));
  const pose=TrackCore.layout({segs:S.drahy.segs,boxes:[],scale:S.drahy.scale},by,{});return TrackCore.sCurves({pose});},S);
let r=await sc(mk(['hct9733','hct9733'],[true,false]));ok('R310 left + R310 right directly = 1 recommendation (0 mm, needs 175)',r.length===1&&r[0].len===0&&r[0].need===175,r);
r=await sc(mk(['hct9733','hct9718','hct9733'],[true,true,false]));ok('166 mm straight between = still recommended (needs 175)',r.length===1&&r[0].len===166,r);
r=await sc(mk(['hct9733','hct9718','hct9718','hct9733'],[true,true,true,false]));ok('332 mm straight between = no recommendation',r.length===0,r);
r=await sc(mk(['hct9733','hct9733'],[true,true]));ok('same direction curves = no recommendation',r.length===0,r);
r=await sc(mk(['hct9735d','hct9735d'],[true,false]));ok('2-track S-curve: checked on both tracks',r.length===1&&r[0].lanes===2,r);
r=await sc(mk(['hct9712','hct9712','hct9733','hct9733','hct9733','hct9712','hct9712','hct9733','hct9733','hct9733'],Array(10).fill(true)));ok('oval = no recommendation',r.length===0,r);
const lanes=await p.evaluate(async()=>{const txt=await (await fetch('data/itrack_data.csv')).text(),P=TrackCore.readParts(txt).parts,by=new Map(P.map(q=>[q.code,q]));
  const S={segs:[{id:1,code:'hct9735d',flipped:true,att:null,x:0,y:0,h:0,z:0,grade:0},{id:2,code:'hct9733',flipped:true,att:null,x:2000,y:0,h:0,z:0,grade:0}],boxes:[],scale:'TT'};
  return TrackCore.railLanes({pose:TrackCore.layout(S,by,{})}).map(l=>[l.seg,Math.round(l.R)]);});
ok('rail lines: 2-track segment = 2 lines (R310, R353), 1-track = 1 axis',JSON.stringify(lanes)==='[[1,310],[1,353],[2,310]]',lanes);
// in the app: plan label + item in the checks
await p.setInputFiles('#projectFileInput',''+(process.env.ITRACK_T||__dirname+'/..')+'/scenes/sc02.itrack');await p.waitForTimeout(4000);
const ui=await p.evaluate(()=>({lbl:[...document.querySelectorAll('#dr-layer text.lbl-kink.scurve')].map(e=>e.firstChild.textContent),li:[...document.querySelectorAll('li.warn')].map(e=>e.textContent).filter(t=>t.includes('S-oblouk'))}));
ok('plan shows the S label (sc02: R358 → R358 without straight)',ui.lbl.length===1&&ui.lbl[0]==='S 0 mm',ui.lbl);
const blue=await p.evaluate(()=>{const e=document.querySelector('#dr-layer text.lbl-kink.scurve');return e?getComputedStyle(e).fill:''});ok('S label is blue like other warnings',/24, 73, 169|1849a9/.test(blue),blue);
const noInfo=await p.evaluate(()=>[...document.querySelectorAll('li.info')].filter(e=>e.textContent.includes('S-oblouk')).length);ok('not listed as info any more',noInfo===0,noInfo);
ok('checks list the S-curve as a blue warning (li.warn)',ui.li.length===1&&ui.li[0].includes('#345 a #344')&&ui.li[0].includes('aspoň 240 mm'),ui.li);
await p.selectOption('#langSelect','en');await p.waitForTimeout(1500);
const en=await p.evaluate(()=>[...document.querySelectorAll('li.warn')].map(e=>e.textContent).filter(t=>/S-curve/.test(t)));ok('English text',en.length===1&&en[0].includes('one car length'),en);
console.log('failures:',F);await b.close();})();
