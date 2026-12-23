const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const L=process.argv[2]||'en';
const files=fs.readdirSync((process.env.MDIR||'manual')+'/'+L).filter(f=>f.endsWith('.html'));let bad=0;
for(const w of [1400,700,390]){const p=await b.newPage({viewport:{width:w,height:900}});
 for(const f of files){await p.goto('http://localhost:'+(process.env.MPORT||8790)+'/'+L+'/'+f);await p.waitForLoadState('networkidle');
  const r=await p.evaluate(()=>{const o=[];const imgs=[...document.querySelectorAll('main img')];
   for(const i of imgs){if(!i.complete||!i.naturalWidth)o.push('IMG broken '+i.getAttribute('src'));}
   const blocks=[...document.querySelectorAll('main p,main li,main td,main th,main h1,main h2,main figcaption,main .note')];
   for(const i of imgs){if(i.classList.contains('ic'))continue;const a=i.getBoundingClientRect();
     for(const t of blocks){if(t.contains(i)||i.closest('figure')?.contains(t))continue;const c=t.getBoundingClientRect();if(!c.width)continue;
       if(c.left<a.right-1&&c.right>a.left+1&&c.top<a.bottom-1&&c.bottom>a.top+1)o.push('OVERLAP '+i.getAttribute('src')+' × '+t.textContent.slice(0,40));}}
   if(document.documentElement.scrollWidth>innerWidth+1)o.push('HSCROLL '+document.documentElement.scrollWidth);
   for(const a of document.querySelectorAll('a[href]')){const h=a.getAttribute('href');if(/^(https?:|#)/.test(h))continue;o.push('LINK '+h);}
   return o;});
  for(const x of r){if(x.startsWith('LINK')){const h=x.slice(5).split('#')[0];const pth=require('path').resolve((process.env.MDIR||'manual')+'/'+L,h);if(!fs.existsSync(pth)){bad++;console.log(w,f,'dead link',h);}continue;}bad++;console.log(w,f,x);}
  if(w===1400&&['m02-window.html','m07-selected.html','m10-rondela.html','t03-vertical.html'].includes(f))await p.screenshot({path:'pg_'+f+'.png',fullPage:true});
  if(w===390&&f==='m02-window.html')await p.screenshot({path:'pg_mob.png',fullPage:false});}
 await p.close();}
console.log('problems:',bad);await b.close();})();
