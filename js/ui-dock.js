/* I-Track Configurator – js/ui-dock.js (krok 105). Soubor patří k index.html stejné verze. */
(window.ITRACK_PARTS=window.ITRACK_PARTS||{})["js/ui-dock.js"]=105;
/* Dock controls v185: edge detection without overlay sensors or CSS hover locks. */
(function(){
 const wrap=document.querySelector('.wrap'),left=wrap?.querySelector(':scope > .side'),right=document.getElementById('axonStrip');
 if(!wrap||!left||!right)return;
 wrap.classList.add('itrack-dock');
 function syncTop(){const h=document.querySelector('body>header')?.getBoundingClientRect().bottom||54;document.documentElement.style.setProperty('--itrack-dock-top',Math.round(h+9)+'px')}
 syncTop();window.addEventListener('resize',syncTop);
 const translations={cs:['Připnout panel','Uvolnit panel'],en:['Pin panel','Unpin panel'],de:['Bereich anheften','Bereich lösen'],fr:['Épingler le panneau','Détacher le panneau']};
 const stored=side=>{try{return localStorage.getItem('itrack-panel-pin-'+side)!=='false'}catch(e){return true}};
 const pinned={left:stored('left'),right:stored('right')};
 const revealed={left:false,right:false};
 const waitingExit={left:false,right:false};
 const panels={left,right};
 function label(side){const lang=document.getElementById('langSelect')?.value||'cs';return (translations[lang]||translations.cs)[pinned[side]?1:0]}
 const buttons={};
 function show(side,visible){revealed[side]=!pinned[side]&&visible;wrap.classList.toggle(side+'-revealed',revealed[side])}
 function update(){
  wrap.classList.toggle('left-floating',!pinned.left);wrap.classList.toggle('right-floating',!pinned.right);
  for(const side of ['left','right']){
   if(pinned[side])show(side,false);
   buttons[side].setAttribute('aria-pressed',String(pinned[side]));buttons[side].title=label(side);buttons[side].setAttribute('aria-label',label(side));
  }
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
 }
 for(const side of ['left','right']){
  const bar=document.createElement('div');bar.className='itrack-pinbar';
  const b=document.createElement('button');b.type='button';b.className='itrack-pin';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8l-1 6 3 4v2H6v-2l3-4zM12 15v7"/></svg>';
  b.addEventListener('click',()=>{
   pinned[side]=!pinned[side];
   show(side,false);
   waitingExit[side]=!pinned[side];
   b.blur();
   try{localStorage.setItem('itrack-panel-pin-'+side,String(pinned[side]))}catch(e){}
   update();
  });
  bar.appendChild(b);panels[side].prepend(bar);buttons[side]=b;
  if(side==='right'){
   const heading=document.getElementById('lbl3D');
   if(heading)bar.prepend(heading);
  }else{
   const status=document.getElementById('catalogStatus');
   const priceStatus=document.getElementById('priceStatus');
   const statusGroup=document.createElement('div');
   statusGroup.className='itrack-data-statuses';
   if(status)statusGroup.appendChild(status);
   if(priceStatus){
     priceStatus.hidden=false;
     priceStatus.setAttribute('role','button');
     priceStatus.tabIndex=0;
     /* Titulek se nastavuje podle jazyka v localizeStaticLabels(). */
     priceStatus.addEventListener('click',()=>document.getElementById('priceFile').click());
     priceStatus.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();priceStatus.click();}});
     statusGroup.appendChild(priceStatus);
   }
   bar.prepend(statusGroup);
  }
 }
 // All hover detection uses viewport coordinates, independent of layout or focus.
 document.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||window.innerWidth<=850)return;
  const top=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--itrack-dock-top'))||54;
  for(const side of ['left','right']){
   if(pinned[side])continue;
   const x=e.clientX,y=e.clientY;
   const onEdge=y>=top&&y<=window.innerHeight-2&&(side==='left'?x<=18:x>=window.innerWidth-18);
   const rect=panels[side].getBoundingClientRect();
   const insidePanel=revealed[side]&&x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom;
   if(waitingExit[side]){
    if(!onEdge&&!insidePanel)waitingExit[side]=false;
    continue;
   }
   show(side,onEdge||insidePanel);
  }
 },{passive:true});
 window.addEventListener('blur',()=>{for(const side of ['left','right'])if(!pinned[side])show(side,false)});
 document.getElementById('langSelect')?.addEventListener('change',()=>queueMicrotask(update));
 document.addEventListener('itrack-language',()=>queueMicrotask(update));
 update();
})();
