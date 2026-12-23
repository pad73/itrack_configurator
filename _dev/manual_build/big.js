// node big.js LANG  → raw2/LANG/big_plan.png, big_3d.png (user's example layout)
const {chromium}=require('playwright'),fs=require('fs');const LANG=process.argv[2]||'en';
const NM={en:{'sestava1':'Assembly 3','Sestava 2':'Assembly 2','Sestava 4':'Assembly 4','Assembly 1':'Assembly 1'},de:{'sestava1':'Baugruppe 3','Sestava 2':'Baugruppe 2','Sestava 4':'Baugruppe 4','Assembly 1':'Baugruppe 1'},cs:{'sestava1':'Sestava 3','Sestava 2':'Sestava 2','Sestava 4':'Sestava 4','Assembly 1':'Sestava 1'}};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:2800,height:1500}});const W=t=>p.waitForTimeout(t);
await p.goto('http://localhost:'+(process.env.PORT||8773)+'/index.html');await p.evaluate(()=>{try{localStorage.clear()}catch(e){}});await p.reload();await W(2500);
await p.selectOption('#langSelect',LANG);await W(400);
const svgBox=()=>p.evaluate(()=>{let best=null;for(const s of document.querySelectorAll('svg')){const r=s.getBoundingClientRect();if(!best||r.width*r.height>best.width*best.height)best=r.toJSON();}return best;});
const cb=await svgBox();
const sc=JSON.parse(fs.readFileSync('sc/demo_scene_v2.itrack','utf8'));const m=NM[LANG]||NM.en;for(const g of sc.drahy.segs)if(m[g.sname])g.sname=m[g.sname];sc.state.notes=[];if(sc.state.area)sc.state.area.active=false;
const X0=200,Y0=-150,X1=6950,Y1=3250;let w=X1-X0,h=Y1-Y0;if(w/h<cb.width/cb.height)w=h*cb.width/cb.height;else h=w*cb.height/cb.width;sc.view={x:(X0+X1)/2-w/2,y:(Y0+Y1)/2-h/2,w,h};
fs.writeFileSync('/tmp/bigs/demo_scene_v2.itrack',JSON.stringify(sc));
await p.setInputFiles('#projectFileInput','/tmp/bigs/demo_scene_v2.itrack');await W(5000);
await p.selectOption('#catalogScaleFilter','H0').catch(()=>{});await W(600);await p.evaluate(()=>{ITrackBridge.setSelIds([]);document.getElementById('clearSelectionBtn')?.click();});await p.mouse.move(2,1490);await W(800);
fs.mkdirSync('raw2/'+LANG,{recursive:true});
await p.screenshot({path:'raw2/'+LANG+'/big_plan.png',clip:{x:cb.x,y:cb.y,width:cb.width,height:cb.height}});
await p.click('#toggle3D');await W(5000);const c3=await svgBox();await p.mouse.move(cb.x+cb.width/2,cb.y+cb.height/2);await p.mouse.move(2,1490);await W(1500);
await p.screenshot({path:'raw2/'+LANG+'/big_3d.png',clip:{x:cb.x,y:cb.y,width:cb.width,height:cb.height-40}});
await b.close();})();
