/* I-Track Configurator – js/ui-windows.js (krok 105). Soubor patří k index.html stejné verze. */
(window.ITRACK_PARTS=window.ITRACK_PARTS||{})["js/ui-windows.js"]=105;
/* Independent module windows: focus an existing window without navigating it. */
(function(){
  const isRondela=!!document.querySelector('#itrackNavRondela.active');
  const mainName='ITrackMainConfigurator';
  const rondelaName='ITrackRondelaConfigurator';
  window.name=isRondela?rondelaName:mainName;
  function openModule(file,name){
    if(window.name===name){window.focus();return;}
    let other=null;
    try{other=window.open('',name);}catch(e){}
    if(!other){const lang=(document.documentElement.lang||'cs').slice(0,2);alert(({cs:'Prohlížeč zablokoval nové okno. Povolte vyskakovací okna pro I-Track.',en:'The browser blocked a new window. Please allow pop-up windows for I-Track.',de:'Der Browser hat ein neues Fenster blockiert. Bitte erlauben Sie Pop-up-Fenster für I-Track.',fr:'Le navigateur a bloqué une nouvelle fenêtre. Autorisez les fenêtres pop-up pour I-Track.'})[lang]||'Pop-up blocked.');return;}
    try{
      // A newly created named window starts blank. Never navigate an existing module.
      if(other.location.href==='about:blank')other.location.replace(new URL(file,document.baseURI).href);
      other.focus();
    }catch(e){
      // For ordinary same-origin deployments this branch is not expected.
      try{other.focus();}catch(_){}
    }
  }
  window.itrackOpenModule=openModule;
  [['itrackNavLayout','index.html',mainName],['itrackNavRondela','itrack_rondela_configurator.html',rondelaName]].forEach(([id,file,name])=>{
    const a=document.getElementById(id);
    if(!a)return;
    a.addEventListener('click',e=>{e.preventDefault();openModule(file,name);});
    a.setAttribute('target',name);
  });
})();
