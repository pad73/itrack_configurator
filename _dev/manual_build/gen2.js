const G=require('./gen.js');const {TC,lay}=require('./tc.js');const fs=require('fs');
const {segs,chain,ronExit}=G;
// 3) upper line from the Rondela exit: down 2.5 %, flat, curve south over the main line
const up=chain('Upper line',{},[['hct9657',{grade:2.2}],'hct9655','hct9653',['hct9673',{flipped:false}],['hct9663',{flipped:false}],['hct9655',{zEnd:true}]]);
up[0].att={to:ronExit,toPort:'e',my:'s',side:0};
// 4) ramp from the baseboard: entry wedge, 3 %, exit to level
const ramp=chain('Ramp',{x:350,y:500,h:0,z:720},['hct9654',['hct9657',{grade:2.952}],'hct9655','hct9651','hct9650',['hct9652',{zEnd:true}]]);
const P=lay(segs);
for(const g of [...up,...ramp]){const m=P.get(g.id);console.log(g.sname,g.id,g.code,'s',Math.round(m.ps.x),Math.round(m.ps.y),Math.round(m.ps.z),'e',Math.round(m.pe.x),Math.round(m.pe.y),Math.round(m.pe.z),m.pe.dir)}
// rail checks available in node
console.log('sCurves',TC.sCurves({pose:P}).length, Object.keys(TC).join(' '));
module.exports={segs,up,ramp};
