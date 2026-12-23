const {segs}=require('./gen2.js');const fs=require('fs');
const S1=JSON.parse(fs.readFileSync('/root/w/kit/scenes/scene01.itrack','utf8'));
const tb=S1.state.boards.find(b=>b.id===155),tf=S1.state.boards.find(b=>b.id===159);
const boards=[];let bid=1;
for(const [x,y] of [[300,200],[1500,200],[2700,200],[300,1200],[1500,1200],[2700,1200]]){
  boards.push(Object.assign(JSON.parse(JSON.stringify(tf)),{id:bid++,x,y}));
  boards.push(Object.assign(JSON.parse(JSON.stringify(tb)),{id:bid++,x,y}));}
const st=JSON.parse(JSON.stringify(S1.state));st.boards=boards;st.layers.forEach(l=>{if(l.id===3){l.name='úroveň 3';delete l.customName;}if(l.id===7){delete l.customName;l.name='dráhy – patro 2';}});st.activeLayer=6;st.nextId=bid;st.notes='';st.area={shape:'rect',x:0,y:0,w:4200,h:2400,active:true,points:null};
const nextId=Math.max(...segs.map(g=>g.id))+1;
const out={format:S1.format,drahy:{segs,nextId,scale:'H0',expert:S1.drahy.expert,breaks:[]},drahySel:[],version:S1.version,units:'mm',name:'I-Track demo layout',savedAt:new Date().toISOString(),state:st,settings:S1.settings,view:{x:-200,y:-150,w:4600,h:2700}};
out.drahy.expert.on=false;
for(const g of out.drahy.segs)if(g.sname!=='Main line')g.noBed=true; /* track bed only on the Main line: both variants visible */
fs.writeFileSync('demo.itrack',JSON.stringify(out));console.log('ok',segs.length,boards.length,Object.keys(S1));
