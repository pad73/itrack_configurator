// small scenes for the manual: node scenes.js  -> sc/*.itrack
const fs=require('fs');
const S1=JSON.parse(fs.readFileSync('/root/w/kit/scenes/scene01.itrack','utf8'));
const TB=S1.state.boards.find(b=>b.id===155),TF=S1.state.boards.find(b=>b.id===159);
const LV=n=>725+n; // track top z for strut height n (board top 720 + 5 mm segment)
const S1H=27.1666,SR=110;
function scene(name,{boards=[],segs=[],area=[3000,1600],view=null,name2,active=6}={}){
  const st=JSON.parse(JSON.stringify(S1.state));st.boards=boards;st.nextId=1000;st.notes='';
  st.area={shape:'rect',x:-300,y:-300,w:area[0],h:area[1],active:true,points:null};
  st.layers.forEach(l=>{if(l.id===3){l.name='úroveň 3';delete l.customName;}if(l.id===7){delete l.customName;l.name='dráhy – patro 2';}});st.activeLayer=active;
  for(const g of segs)g.noBed=true;
  const out={format:S1.format,drahy:{segs,nextId:(Math.max(0,...segs.map(g=>g.id))+1),scale:'H0',expert:Object.assign({},S1.drahy.expert,{on:false}),breaks:[]},drahySel:[],version:S1.version,units:'mm',name:name2||name,savedAt:new Date().toISOString(),state:st,settings:S1.settings,view:view||{x:-300,y:-300,w:area[0],h:area[1]}};
  fs.writeFileSync('sc/'+name+'.itrack',JSON.stringify(out));return out;}
let bid=1;
const frame=(x,y)=>Object.assign(JSON.parse(JSON.stringify(TF)),{id:bid++,x,y});
const board=(x,y,extra={})=>Object.assign(JSON.parse(JSON.stringify(TB)),{id:bid++,x,y},extra);
let sid=1;
function chain(name,root,list){let prev=null;const out=[];for(const it of list){const [code,o]=Array.isArray(it)?it:[it,{}];
  const g=Object.assign({id:sid++,code,flipped:false,layer:6,sname:name},o);
  if(prev===null)Object.assign(g,{att:null},root);else g.att={to:prev,toPort:'e',my:'s',side:0};out.push(g);prev=g.id;}return out;}
module.exports={scene,frame,board,chain,LV,S1H,SR,reset:()=>{bid=1;sid=1;}};
if(require.main===module){
  // A: two baseboards on frames, a lower track and an upper track crossing above it
  bid=1;sid=1;
  const B=[frame(0,0),board(0,0),frame(1200,0),board(1200,0)];
  const low=chain('Lower track',{x:50,y:320,h:0,z:LV(S1H)},['hct9657','hct9657','hct9655']);
  const up=chain('Upper track',{x:1650,y:60,h:90,z:LV(S1H+2*SR)},['hct9657']);
  scene('basic',{boards:B,segs:[...low,...up],area:[3000,1600],name2:'Basic scene'});
  console.log('ok');
}
if(require.main===module){
  module.exports.reset();
  // placeon: a frame and a baseboard lying on the floor over it
  const {frame,board,scene}=module.exports;
  scene('placeon',{active:1,boards:[frame(0,0),board(150,120,{z:0})],segs:[],area:[2000,1500],name2:'Place on top'});
  console.log('ok2');
}
if(require.main===module){
  const M=module.exports;M.reset();
  M.scene('empty',{active:1,boards:[],segs:[],area:[3000,1600],name2:'New project'});
  M.reset();M.scene('twoframes',{active:1,boards:[M.frame(0,0),M.frame(1200,0)],segs:[],area:[3000,1600],name2:'Two frames'});
  M.reset();M.scene('oneboard',{active:1,boards:[M.frame(0,0),M.board(0,0)],segs:[],area:[2000,1500],name2:'One baseboard'});
  // join: a small 40 x 40 board at the same height next to a supported board, outside the frame
  M.reset();const sb=M.board(1200,300,{type:'hct9820x',catalogCode:'hct9820x',w:400,h:400});sb.portableProduct=Object.assign({},sb.portableProduct,{code:'hct9820x',w:400,h:400});
  M.scene('join',{active:1,boards:[M.frame(0,0),M.board(0,0),sb],segs:[],area:[2200,1500],name2:'Join baseboard'});
  console.log('ok3');
}
if(require.main===module){
  const M=module.exports;M.reset();
  M.scene('trackboards',{boards:[M.frame(0,0),M.board(0,0),M.frame(1200,0),M.board(1200,0)],segs:[],area:[3000,1600],name2:'Track scene'});
  console.log('ok4');
}
if(require.main===module){
  const M=module.exports;M.reset();
  const B=[M.frame(0,0),M.board(0,0),M.frame(1200,0),M.board(1200,0)];
  const a=M.chain('Assembly 1',{x:60,y:350,h:0,z:M.LV(M.S1H)},['hct9657','hct9657',['hct9672',{flipped:true}]]);
  M.scene('asm',{boards:B,segs:a,area:[3000,1600],name2:'Assembly'});
  console.log('ok5');
}
if(require.main===module){
  const M=module.exports;
  for(const [nm,ze] of [['strutF',false],['strutZ',true]]){M.reset();
    const sb=M.board(0,0,{type:'hct9820x',catalogCode:'hct9820x',w:400,h:400,z:0});sb.portableProduct=Object.assign({},sb.portableProduct,{code:'hct9820x',w:400,h:400});
    const s=M.chain('Assembly 1',{x:85,y:200,h:0,z:60+5+73},[['hct9653',{zEnd:ze}]]);
    M.scene(nm,{boards:[sb],segs:s,area:[1000,1000],name2:'Strut end'});}
  console.log('ok6');
}
if(require.main===module){
  const M=module.exports;M.reset();
  const B=[M.frame(0,0),M.board(0,0),M.frame(1200,0),M.board(1200,0)];
  const a=M.chain('Ramp',{x:100,y:400,h:0,z:720},['hct9654','hct9657','hct9653']);
  M.scene('slope',{boards:B,segs:a,area:[3000,1600],name2:'Gradient'});
  console.log('ok7');
}
if(require.main===module){
  const M=module.exports;M.reset();
  const B=[M.frame(0,0),M.board(0,0),M.frame(1200,0),M.board(1200,0)];
  const a=M.chain('Assembly 1',{x:100,y:500,h:0,z:M.LV(M.S1H+M.SR)},['hct9657']);
  M.scene('edge',{active:1,boards:B,segs:a,area:[3000,1600],name2:'Edge connection'});
  console.log('ok8');
}
if(require.main===module){
  const M=module.exports;M.reset();
  const B=[M.frame(0,0),M.board(0,0),M.frame(1200,0),M.board(1200,0)];
  const a=M.chain('Assembly 1',{x:100,y:300,h:0,z:M.LV(M.S1H)},['hct9657']);
  const b=M.chain('Assembly 2',{x:1480,y:430,h:8,z:M.LV(M.S1H)},['hct9655']);
  M.scene('conn',{boards:B,segs:[...a,...b],area:[3000,1600],name2:'Connect assemblies'});
  M.reset();const a2=M.chain('Assembly 1',{x:100,y:150,h:0,z:M.LV(M.S1H)},['hct9657']);
  const b2=M.chain('Assembly 2',{x:1900,y:750,h:90,z:M.LV(M.S1H)},['hct9653']);
  M.scene('conn2',{boards:[M.frame(0,0),M.board(0,0),M.frame(1200,0),M.board(1200,0)],segs:[...a2,...b2],area:[3000,1600],name2:'Connect free ends'});
  console.log('ok9');
}
