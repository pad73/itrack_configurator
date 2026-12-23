/* I-Track Configurator – js/ui-nav.js (krok 105). Soubor patří k index.html stejné verze. */
(window.ITRACK_PARTS=window.ITRACK_PARTS||{})["js/ui-nav.js"]=105;
/* v194 module navigation. Use exactly the same Rondela action as the existing toolbar. */
(function(){
 const captions={cs:['Plánovač kolejiště','Kolejiště','Rondela'],en:['Layout planner','Layout','Rondela'],de:['Gleisplaner','Gleisanlage','Rondela'],fr:['Planificateur de réseau','Réseau','Rondela']};
 const select=document.getElementById('langSelect');
 function update(){const a=captions[select?.value]||captions.cs;['itrackNavContext','itrackNavLayout','itrackNavRondela'].forEach((id,i)=>{const el=document.getElementById(id);if(el)el.textContent=a[i]});}
 select?.addEventListener('change',update);update();


})();
