/* KROK 95: zakončení segmentů bez pomlčky (U, A, UA, AA, UU); stará zápis s pomlčkou se stále přečte */
const {chromium}=require('playwright');(async()=>{let F=0;const ok=(n,c,x)=>{if(!c){F++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x))}else console.log('ok  ',n)};
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});
await p.goto('http://localhost:'+(process.env.ITRACK_PORT||8772)+'/index.html');await p.waitForTimeout(3500);
const r=await p.evaluate(async()=>{const T=TrackCore,txt=await (await fetch('data/itrack_data.csv')).text(),parts=T.readParts(txt).parts,raw=T.parseCSV?T.parseCSV(txt):null;
  const rows=txt.split(/\r?\n/),h=rows[0].replace(/^﻿/,'').split(';'),k=h.indexOf('zakonceni'),vals=rows.slice(1).map(l=>l.split(';')[k]).filter(v=>v);
  const by=c=>parts.find(p=>p.code===c);
  return {dash:vals.filter(v=>v.includes('-')).length,vals:[...new Set(vals)].sort(),n:parts.length,
    rov:T.locks(by('hct9712')||parts.find(p=>p.typ==='segment_rov')),napoj:T.locks(parts.find(p=>p.typ==='segment_napoj')),xa:T.locks(parts.find(p=>/xa$/.test(p.code))),xu:T.locks(parts.find(p=>/xu$/.test(p.code))),
    old:['U-A','-U','-A','A-A','U-U','UA','U','A','AA','UU'].map(v=>T.normLock(v)),
    oldParts:T.readParts(txt.replace(/;UA;/g,';U-A;').replace(/;U;/g,';-U;')).parts.length};});
ok('data: no "-" in zakonceni',r.dash===0,r.vals);
ok('data: only U, A, UA, AA, UU',JSON.stringify(r.vals)===JSON.stringify(['A','AA','U','UA','UU']),r.vals);
ok('straight segment UA → start U, end A',r.rov.s==='U'&&r.rov.e==='A',r.rov);
ok('connecting segment U → start plain, end U',r.napoj.s==='-'&&r.napoj.e==='U',r.napoj);
ok('XA = AA, XU = UU',r.xa.s==='A'&&r.xa.e==='A'&&r.xu.s==='U'&&r.xu.e==='U',[r.xa,r.xu]);
ok('old notation with "-" still read the same',JSON.stringify(r.old)===JSON.stringify(['UA','U','A','AA','UU','UA','U','A','AA','UU']),r.old);
ok('old-notation CSV gives the same parts',r.oldParts===r.n,[r.oldParts,r.n]);
// joining still works: scene with segments joined and a free end auto-fill
await p.setInputFiles('#projectFileInput',''+(process.env.ITRACK_T||__dirname+'/..')+'/scenes/sc03.itrack');await p.waitForTimeout(4000);
const c=await p.evaluate(()=>{const S=ITrackBridge.getScene?ITrackBridge.getScene():null;return S?S.segs.length:document.querySelectorAll('[data-seg]').length});
ok('scene loads',c>0,c);
console.log('failures:',F);await b.close();})();
