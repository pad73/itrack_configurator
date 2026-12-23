/* I-Track Configurator – js/boards-dxf.js (krok 105). Soubor patří k index.html stejné verze. */
(window.ITRACK_PARTS=window.ITRACK_PARTS||{})["js/boards-dxf.js"]=105;
/* ===== KROK 7: výkresy spodní strany základních desek (DXF) =====
   Čte SPLINE, LWPOLYLINE, LINE, ARC (+ CIRCLE). Jednotky mm, pohled shora.
   Mezery do 1 mm (můstky laserového řezu) se uzavřou. Výsledek: uzavřené obrysy
   v lokálních souřadnicích desky (u vpravo, v dolů, počátek v levém horním rohu
   vnějšího obrysu). Plná plocha = sudo-liché pravidlo (vnější obrys, otvory, ostrůvky). */
const SaDxf=(()=>{
  const GAP=1.0;
  function pairs(text){
    const L=String(text).replace(/^﻿/,'').split(/\r\n|\r|\n/),out=[];
    for(let i=0;i+1<L.length;i+=2)out.push([parseInt(L[i].trim(),10),L[i+1].trim()]);
    return out;
  }
  function entities(text){
    const P=pairs(text),ents=[];let i=0,inEnt=false,cur=null;
    for(;i<P.length;i++){const [c,v]=P[i];
      if(c===0&&v==='SECTION'&&P[i+1]&&P[i+1][0]===2){inEnt=P[i+1][1]==='ENTITIES'||P[i+1][1]==='BLOCKS';i++;continue;}
      if(!inEnt)continue;
      if(c===0){if(cur)ents.push(cur);cur=null;if(v==='ENDSEC'){inEnt=false;continue;}cur={type:v,g:[]};continue;}
      if(cur)cur.g.push([c,v]);}
    if(cur)ents.push(cur);
    // bloky se kreslí jen přes INSERT – ty nečteme; entity uvnitř bloků vynecháme
    return ents;
  }
  function entitiesOnly(text){
    const P=pairs(text),ents=[];let sec=null,cur=null;
    for(let i=0;i<P.length;i++){const [c,v]=P[i];
      if(c===0&&v==='SECTION'&&P[i+1]&&P[i+1][0]===2){sec=P[i+1][1];i++;continue;}
      if(c===0&&v==='ENDSEC'){if(cur&&sec==='ENTITIES')ents.push(cur);cur=null;sec=null;continue;}
      if(sec!=='ENTITIES')continue;
      if(c===0){if(cur)ents.push(cur);cur={type:v,g:[]};continue;}
      if(cur)cur.g.push([c,v]);}
    return ents;
  }
  const f=v=>Number(v);
  function arcPts(cx,cy,r,a0,a1){ // stupně, proti směru hodinových ručiček (DXF)
    let sweep=a1-a0;while(sweep<=0)sweep+=360;
    const n=Math.max(2,Math.ceil(sweep/4)),out=[];
    for(let k=0;k<=n;k++){const a=(a0+sweep*k/n)*Math.PI/180;out.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);}
    return out;
  }
  function bulgeArc(p,q,b){ // úsek LWPOLYLINE s vydutím b
    const th=4*Math.atan(b),dx=q[0]-p[0],dy=q[1]-p[1],c=Math.hypot(dx,dy);if(!c||!th)return [q];
    const r=c/(2*Math.sin(th/2)),mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,h=r*Math.cos(th/2);
    const cx=mx-dy/c*h,cy=my+dx/c*h;const a0=Math.atan2(p[1]-cy,p[0]-cx);
    const n=Math.max(2,Math.ceil(Math.abs(th)*180/Math.PI/4)),out=[];
    for(let k=1;k<=n;k++){const a=a0+th*k/n;out.push([cx+Math.abs(r)*Math.cos(a),cy+Math.abs(r)*Math.sin(a)]);}
    out[out.length-1]=[q[0],q[1]];return out;
  }
  // NURBS – de Boor
  function nurbs(deg,U,P,W,samplesPerSpan=12){
    const n=P.length;if(n<2)return P.slice();const p=Math.min(deg,n-1);
    if(!U||U.length!==n+p+1){U=[];for(let i=0;i<=n+p;i++)U.push(i<=p?0:i>=n?n-p:i-p);}
    const w=W&&W.length===n?W:P.map(()=>1);
    const a=U[p],b=U[n],out=[];
    const spans=[];for(let i=p;i<n;i++)if(U[i+1]>U[i])spans.push([U[i],U[i+1],i]);
    const ev=(t,k)=>{const d=[];for(let j=0;j<=p;j++){const i=k-p+j,ww=w[i];d.push([P[i][0]*ww,P[i][1]*ww,ww]);}
      for(let r=1;r<=p;r++)for(let j=p;j>=r;j--){const i=k-p+j,den=U[i+p-r+1]-U[i];const al=den?(t-U[i])/den:0;
        d[j]=[(1-al)*d[j-1][0]+al*d[j][0],(1-al)*d[j-1][1]+al*d[j][1],(1-al)*d[j-1][2]+al*d[j][2]];}
      return [d[p][0]/d[p][2],d[p][1]/d[p][2]];};
    spans.forEach(([u0,u1,k],si)=>{for(let s=si?1:0;s<=samplesPerSpan;s++){const t=u0+(u1-u0)*s/samplesPerSpan;out.push(ev(Math.min(t,b-1e-12*(b-a)),k));}});
    if(!out.length)return P.slice();
    return out;
  }
  function pieces(ents){
    const out=[],skipped=new Map();
    for(const e of ents){const g=e.g,get=c=>{const x=g.find(q=>q[0]===c);return x?x[1]:undefined;};
      if(e.type==='LINE'){out.push({pts:[[f(get(10)),f(get(20))],[f(get(11)),f(get(21))]],closed:false});}
      else if(e.type==='ARC'){const ex=f(get(230)??1);let a0=f(get(50)),a1=f(get(51));let pts=arcPts(f(get(10)),f(get(20)),f(get(40)),a0,a1);if(ex<0)pts=pts.map(p=>[-p[0],p[1]]);out.push({pts,closed:false});}
      else if(e.type==='CIRCLE'){const ex=f(get(230)??1);let pts=arcPts(f(get(10)),f(get(20)),f(get(40)),0,360);pts.pop();if(ex<0)pts=pts.map(p=>[-p[0],p[1]]);out.push({pts,closed:true});}
      else if(e.type==='LWPOLYLINE'){const flags=+(get(70)||0),V=[];let last=null;
        for(const [c,v] of g){if(c===10){last={x:f(v),y:0,b:0};V.push(last);}else if(c===20&&last)last.y=f(v);else if(c===42&&last)last.b=f(v);}
        if(V.length<2)continue;const closed=!!(flags&1);const pts=[[V[0].x,V[0].y]];
        const segN=closed?V.length:V.length-1;
        for(let i=0;i<segN;i++){const A=V[i],B=V[(i+1)%V.length];if(A.b)pts.push(...bulgeArc([A.x,A.y],[B.x,B.y],A.b));else pts.push([B.x,B.y]);}
        if(closed)pts.pop();out.push({pts,closed});}
      else if(e.type==='SPLINE'){const flags=+(get(70)||0),deg=+(get(71)||3),U=[],W=[],C=[],F=[];let lastC=null,lastF=null;
        for(const [c,v] of g){if(c===40)U.push(f(v));else if(c===41)W.push(f(v));else if(c===10){lastC=[f(v),0];C.push(lastC);}else if(c===20&&lastC)lastC[1]=f(v);
          else if(c===11){lastF=[f(v),0];F.push(lastF);}else if(c===21&&lastF)lastF[1]=f(v);}
        let pts;
        if(C.length>=2){let P=C,Wt=W.length===C.length?W:null,UU=U;
          // periodická uzavřená křivka bez zopakovaných řídicích bodů: doplnit p bodů
          if((flags&2)&&UU.length!==P.length+deg+1){P=[...C,...C.slice(0,deg)];if(Wt)Wt=[...Wt,...Wt.slice(0,deg)];UU=null;}
          pts=nurbs(deg,UU,P,Wt);}
        else if(F.length>=2)pts=F.slice();else continue;
        out.push({pts,closed:!!(flags&1)});}
      else skipped.set(e.type,(skipped.get(e.type)||0)+1);}
    return {list:out,skipped};
  }
  const d2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function chain(list){
    const loops=[],open=[];let unclosed=0;
    for(const p of list){if(p.pts.length<2)continue;
      if(p.closed||(p.pts.length>2&&d2(p.pts[0],p.pts.at(-1))<=GAP)){const q=p.pts.slice();if(d2(q[0],q.at(-1))<1e-9)q.pop();if(q.length>=3)loops.push(q);}
      else open.push(p.pts.slice());}
    while(open.length){let cur=open.shift();let grew=true;
      while(grew){grew=false;if(d2(cur[0],cur.at(-1))<=GAP&&cur.length>2)break;
        let best=null;
        for(let i=0;i<open.length;i++){const o=open[i];
          const c=[[d2(cur.at(-1),o[0]),i,'ef'],[d2(cur.at(-1),o.at(-1)),i,'er'],[d2(cur[0],o.at(-1)),i,'sf'],[d2(cur[0],o[0]),i,'sr']];
          for(const x of c)if(x[0]<=GAP&&(!best||x[0]<best[0]))best=x;}
        if(best){const o=open.splice(best[1],1)[0];
          if(best[2]==='ef')cur=cur.concat(o.slice(d2(cur.at(-1),o[0])<1e-9?1:0));
          else if(best[2]==='er'){const r=o.slice().reverse();cur=cur.concat(r.slice(d2(cur.at(-1),r[0])<1e-9?1:0));}
          else if(best[2]==='sf')cur=o.slice(0,d2(o.at(-1),cur[0])<1e-9?-1:undefined).concat(cur);
          else{const r=o.slice().reverse();cur=r.slice(0,d2(r.at(-1),cur[0])<1e-9?-1:undefined).concat(cur);}
          grew=true;}}
      if(cur.length>2&&d2(cur[0],cur.at(-1))<=GAP){if(d2(cur[0],cur.at(-1))<1e-9)cur.pop();loops.push(cur);}
      else unclosed++;}
    return {loops,unclosed};
  }
  const area=pts=>{let s=0;for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];s+=p[0]*q[1]-q[0]*p[1];}return s/2;};
  const bboxOf=pts=>{let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;for(const [x,y] of pts){if(x<a)a=x;if(y<b)b=y;if(x>c)c=x;if(y>d)d=y;}return {minX:a,minY:b,maxX:c,maxY:d};};
  /* Rozbor souboru. W0, H0 = rozměr desky z databáze [mm] (délka × šířka).
     Vrací {loops (lokální u,v), w, h, sizeWarn, swapped, unclosed, skipped} nebo vyhodí chybu. */
  function read(text,W0,H0){
    const ents=entitiesOnly(text);if(!ents.length)throw Error('no-entities');
    const {list,skipped}=pieces(ents);const {loops,unclosed}=chain(list);
    if(!loops.length)throw Error('no-loops');
    loops.sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)));
    const ob=bboxOf(loops[0]),bw=ob.maxX-ob.minX,bh=ob.maxY-ob.minY;
    const fits=(a,b)=>Math.abs(a-W0)<=1&&Math.abs(b-H0)<=1;
    const swapped=!fits(bw,bh)&&fits(bh,bw);
    const dw=swapped?bh:bw,dh=swapped?bw:bh;
    const sizeWarn=Math.abs(dw-W0)>1||Math.abs(dh-H0)>1?{w:dw,h:dh}:null;
    // pohled shora: DXF y nahoru → v dolů; vnější obrys vystředit na desku
    const cx=(ob.minX+ob.maxX)/2,cy=(ob.minY+ob.maxY)/2;
    const map=swapped?([x,y])=>[(y-cy)+W0/2,(x-cx)+H0/2]:([x,y])=>[(x-cx)+W0/2,(cy-y)+H0/2];
    const L=loops.map(l=>l.map(map));
    return {loops:L,boxes:L.map(bboxOf),w:dw,h:dh,sizeWarn,swapped,unclosed,skipped:[...skipped].map(([k,n])=>k+(n>1?' ×'+n:''))};
  }
  /* plný materiál: sudo-liché pravidlo */
  function inside(x,y,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;}
  function solidAt(g,x,y){let n=0;g.loops.forEach((l,i)=>{const b=g.boxes[i];if(x<b.minX||x>b.maxX||y<b.minY||y>b.maxY)return;if(inside(x,y,l))n++;});return n%2===1;}
  // úsečka protíná vnitřek obdélníku r={u0,v0,u1,v1}? (Liang–Barsky)
  function segHitsRect(a,b,r){let t0=0,t1=1;const dx=b[0]-a[0],dy=b[1]-a[1];
    const P=[-dx,dx,-dy,dy],Q=[a[0]-r.u0,r.u1-a[0],a[1]-r.v0,r.v1-a[1]];
    for(let i=0;i<4;i++){if(P[i]===0){if(Q[i]<0)return false;}else{const t=Q[i]/P[i];if(P[i]<0){if(t>t1)return false;if(t>t0)t0=t;}else{if(t<t0)return false;if(t<t1)t1=t;}}}
    return t0<t1;}
  /* celý obdélník leží na plném materiálu (hrana obrysu se smí dotýkat) */
  function rectSolid(g,r){const e=0.05,s={u0:r.u0+e,v0:r.v0+e,u1:r.u1-e,v1:r.v1-e};
    for(let i=0;i<g.loops.length;i++){const b=g.boxes[i];if(b.maxX<s.u0||b.minX>s.u1||b.maxY<s.v0||b.minY>s.v1)continue;const l=g.loops[i];
      for(let k=0,j=l.length-1;k<l.length;j=k++)if(segHitsRect(l[j],l[k],s))return false;}
    return solidAt(g,(s.u0+s.u1)/2,(s.v0+s.v1)/2);}
  return {read,solidAt,rectSolid,area,bboxOf};
})();
