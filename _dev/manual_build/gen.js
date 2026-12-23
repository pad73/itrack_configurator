const {TC,lay}=require('./tc.js');const fs=require('fs');
const S1=JSON.parse(fs.readFileSync('/root/w/kit/scenes/scene01.itrack','utf8'));
let id=1;const segs=[];
const chain=(name,root,list)=>{let prev=null;const out=[];for(const it of list){const [code,o]=Array.isArray(it)?it:[it,{}];
  const g=Object.assign({id:id++,code,flipped:false,layer:6,sname:name},o);
  if(prev===null)Object.assign(g,{att:null},root);else g.att={to:prev,toPort:'e',my:'s',side:0};
  segs.push(g);out.push(g);prev=g.id;}return out;};
// 1) main line: double-track oval on the front boards (board level)
const F=true;
const oval=chain('Main line',{x:820,y:1700-389,h:0,z:752.1666},['hct9657d','hct9655dy','hct9657d','hct9653d',
  ['hct9672d',{flipped:F}],['hct9672d',{flipped:F}],['hct9672d',{flipped:F}],
  'hct9657d','hct9655d','hct9657d','hct9653d',
  ['hct9672d',{flipped:F}],['hct9672d',{flipped:F}],['hct9672d',{flipped:F}]]);
// 2) Rondela (copied from scene01 group of #94), root heading east
const src=S1.drahy.segs.filter(g=>g.ron&&g.ron.id===S1.drahy.segs.find(q=>q.id===94).ron.id);
const map=new Map();src.forEach(g=>map.set(g.id,id++));const rid='r-demo-1';
for(const g of src){const n=JSON.parse(JSON.stringify(g));n.id=map.get(g.id);n.ron.id=rid;n.sname='Rondela';n.layer=6;
  if(n.att)n.att.to=map.get(n.att.to);else Object.assign(n,{x:2850,y:300,h:0,z:720});delete n.zEnd;segs.push(n);}
const ronExit=map.get(104);
module.exports={segs,oval,ronExit,chain,idRef:()=>id,setId:v=>id=v};
if(require.main===module){const P=lay(segs);const a=P.get(oval[0].id).ps,b=P.get(oval[oval.length-1].id).pe;
 console.log('oval close',a.x-b.x,a.y-b.y,a.dir,b.dir);const e=P.get(ronExit).pe;console.log('ron exit',e);}
