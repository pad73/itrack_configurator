/* I-Track Configurator – js/main.js (krok 105). Soubor patří k index.html stejné verze. */
(window.ITRACK_PARTS=window.ITRACK_PARTS||{})["js/main.js"]=105;
(() => {
  /* ================================================================
     I-TRACK – UŽIVATELSKÁ NASTAVENÍ (TRVALÁ ÚPRAVA HTML SOUBORU)
     Změňte pouze hodnoty napravo od dvojtečky. Soubor uložte a
     znovu otevřete / obnovte v prohlížeči. Uvedené jednotky dodržte.
     Nejde o nastavení uložené do projektu ani do IndexedDB.
     ================================================================ */
  const NASTAVENI = Object.freeze({
    tolerancePrichytavaniMm: 35,      // Přichytávání rohů a hran [mm]
    minimalniKratsiHranaMm: 17,      // Výrobní upozornění napojení [mm], neblokuje
    maxUhelAutomatickehoNapojeni: 60,// Úhel automatického napojení [stupně]
    toleranceCyklickehoVyberuPx: 7,  // Opakovaný výběr v jednom místě [px]
    prahZahajeniPresunuPx: 4,       // Pohyb potřebný pro zahájení přesunu [px]
    prahOtaceniKameryPx: 5,         // Pohyb pro rozlišení tažení kamery [px]
    toleranceSmeruStenyStupne: 7,   // Přichycení směru kreslené stěny [stupně]
    dobaVarovaniMs: 3000,           // Doba zobrazení výstrah [ms]
    dobaBeznehZpravyMs: 2200,       // Doba běžné informační zprávy [ms]
    maximalniPocetKrokuHistorie: 30,// Počet kroků Zpět / Znovu
    minimalniSirkaPohleduMm: 900,   // Dolní mez šířky 2D pohledu [mm]
    maximalniSirkaPohleduMm: 80000  // Horní mez šířky 2D pohledu [mm]
  });

  const EDGE_SNAP = NASTAVENI.tolerancePrichytavaniMm;
  const DEFAULT_COLOR = "#f3d56b";
  const DEFAULT_VIEW = {x:-3000,y:-2200,w:6000,h:4400};
  const MIN_VIEW_W = NASTAVENI.minimalniSirkaPohleduMm;
  const MAX_VIEW_W = NASTAVENI.maximalniSirkaPohleduMm;
  const HISTORY_LIMIT = NASTAVENI.maximalniPocetKrokuHistorie;

  let defs = {};

  let area={shape:"rect",x:0,y:0,w:3000,h:2000,active:true,points:null};

  const defaultLayers=()=>["ram","úroveň 1","úroveň 2","úroveň 3","plán","místnost"].map((name,id)=>({id,name,locked:id===5,color:["#aac4db","#f3d56b","#a9d6a5","#d7b4dd","#999999","#b0b0b0"][id],visible:true,hideLabels:false,transparency:0})).concat(kbTrackLayers());
  let layers=defaultLayers();
  let plan=null;
  let room=null,tracingRoom=false;
  let activeLayer=1;
  let budget={amount:null,currency:"CZK"};
  let catalogNotice=null;
  const cm=v=>Number((v/10).toFixed(2));
  const layerOf=b=>layers[b.layer??1];
  const editableBoard=b=>visibleBoard(b)&&!layerOf(b).locked;
  const boardFill=b=>saErrIds.has(b.id)?"#dc2626":b.atyp?"#aeb4bb":b.customColor?b.color:layerOf(b).color;
  const visibleBoard=b=>layerOf(b).visible && layerOf(b).transparency<100;
  let projectName="";
  let rtiMode=false; // Commercial BOM-only option; geometry is unchanged.
  let boards=[];
  let partCollIds=new Set(); // KROK 44: díly v kolizi (červený přerušovaný obrys)
  let selectedIds=new Set();
  let zMeasureMode=false, zMeasureIds=[];
  let xyMeasureMode=false,xyMeasurePoints=[],xyMeasureCursor=null;
  let supportType=null, supportInsertLayer=null;
  let saEdit=null;const saStatus=new Map(),saDxfCache=new Map(),saErrIds=new Set();var saReady=false;
  let main3D=false;
  const orbit={yaw:-.65,pitch:.60,zoom:1,panX:0,panY:0};
  let orbitDrag=null,orbitFrame=null;
  let orbitPickFaces=[],orbitPickCycle=null;
  let primaryId=null;
  let nextId=1;

  let drag=null;
  let marquee=null;
  let scrolling=false;
  let view={...DEFAULT_VIEW};

  let undoStack=[];
  let redoStack=[];

  let areaEditOriginal=null;

  let drawingArea=false;
  let draftPoints=[];
  let areaBeforeDraw=null;
  let pendingDirection=null;

  const svg=document.getElementById("workspace");
  const scrollX=document.getElementById("scrollX"),scrollY=document.getElementById("scrollY");
  const gridRect=document.getElementById("gridRect");
  const boardsG=document.getElementById("boards");
  const bboxG=document.getElementById("bbox");

  const productSelect=document.getElementById("productSelect");
  const addProductBtn=document.getElementById("addProduct");

  const edgeSnap=document.getElementById("edgeSnap");
  const gridSnap=document.getElementById("gridSnap");
  const gridStepInput=document.getElementById("gridStep");
  const multiMode=document.getElementById("multiMode");
  const multiActions=document.getElementById("multiActions");
  const selectAllBtn=document.getElementById("selectAllBtn");
  const clearSelectionBtn=document.getElementById("clearSelectionBtn");

  const areaLayer=document.getElementById("areaLayer");
  const userArea=document.getElementById("userArea");
  const areaHit=document.getElementById("areaHit");
  const userAreaPoly=document.getElementById("userAreaPoly");
  const areaHitPoly=document.getElementById("areaHitPoly");
  const areaDimensions=document.getElementById("areaDimensions");
  const draftLayer=document.getElementById("draftLayer");
  const userAreaLabel=document.getElementById("userAreaLabel");

  const warningBanner=document.getElementById("warningBanner");

  const boardColor=document.getElementById("boardColor");
  const resetColorBtn=document.getElementById("resetColor");

  const overall=document.getElementById("overall");
  const totalPriceCzk=document.getElementById("totalPriceCzk");
  const totalPriceEur=document.getElementById("totalPriceEur");
  const count=document.getElementById("count");

  const undoBtn=document.getElementById("undoBtn");
  const redoBtn=document.getElementById("redoBtn");
  const saveProjectBtn=document.getElementById("saveProjectBtn");
  const loadProjectBtn=document.getElementById("loadProjectBtn");
  const projectFileInput=document.getElementById("projectFileInput");
  const toast=document.getElementById("toast");
  const fitBtn=document.getElementById("fitBtn");
  const fitAreaBtn=document.getElementById("fitAreaBtn");
  const zoomReadout=document.getElementById("zoomReadout");
  const selectionReadout=document.getElementById("selectionReadout");
  const langSelect=document.getElementById("langSelect");
  const drawPanel=document.getElementById("drawPanel");
  const drawHelp=document.getElementById("drawHelp");
  const drawOrthogonal=document.getElementById("drawOrthogonal");
  const drawUndoBtn=document.getElementById("drawUndoBtn");
  const drawCloseBtn=document.getElementById("drawCloseBtn");
  const drawCancelBtn=document.getElementById("drawCancelBtn");

  const areaModal=document.getElementById("areaModal");
  const modalAreaW=document.getElementById("modalAreaW");
  const modalAreaH=document.getElementById("modalAreaH");
  const modalAreaActive=document.getElementById("modalAreaActive");
  const areaConfirm=document.getElementById("areaConfirm");
  const areaTypeInfo=document.getElementById("areaTypeInfo");
  const areaDrawFromModal=document.getElementById("areaDrawFromModal");
  const areaCancel=document.getElementById("areaCancel");

  const segmentModal=document.getElementById("segmentModal");
  const segmentDirection=document.getElementById("segmentDirection");
  const segmentLength=document.getElementById("segmentLength");
  const segmentConfirm=document.getElementById("segmentConfirm");
  const segmentCancel=document.getElementById("segmentCancel");

  const canvas=document.getElementById("preview");
  const ctx=canvas.getContext("2d");

  function cloneData(obj){ return JSON.parse(JSON.stringify(obj)); }

  function snapshot(){
    return {
      drahy:window.ITrackBridge?ITrackBridge.getScene():null,
      drahySel:window.ITrackBridge?ITrackBridge.selIds():[],
      projectName,
      rtiMode,
      room:cloneData(room),
      plan:cloneData(plan),
      boards:cloneData(boards),
      catalog:cloneData(defs),
      layers:cloneData(layers),
      activeLayer,
      budget:cloneData(budget),
      catalogNotice:cloneData(catalogNotice),
      area:cloneData(area),
      selectedIds:[...selectedIds],
      primaryId,
      nextId,
      notes:cloneData(kbNotes||[]) // KROK 24
    };
  }

  function restoreSnapshot(s){
    if(saReady&&saEdit)saEditEnd(false,true);
    projectName=typeof s.projectName==="string"?s.projectName:"";syncProjectName();
    rtiMode=!!s.rtiMode;
    if(s.catalog)defs=Object.fromEntries(Object.entries(cloneData(s.catalog)).filter(([,d])=>d.zobrazit!==false));
    budget=cloneData(s.budget||{amount:null,currency:"CZK"});catalogNotice=cloneData(s.catalogNotice||null);syncBudgetControls();
    room=cloneData(s.room||null);
    plan=cloneData(s.plan||null);
    boards=cloneData(s.boards);
    layers=kbMergeLayers(s.layers);
    activeLayer=Number.isInteger(s.activeLayer)&&s.activeLayer>=0&&s.activeLayer<layers.length&&s.activeLayer!==5&&!layers[s.activeLayer]?.deleted?s.activeLayer:kbFallbackLayer("obj");
    area=cloneData(s.area);
    selectedIds=new Set(s.selectedIds || []);
    primaryId=s.primaryId;
    nextId=s.nextId;
    if(window.ITrackBridge)ITrackBridge.setScene(s.drahy||null,s.drahySel);
    kbNotes=cloneData(s.notes||[]); // KROK 24
    renderArea();
    render();if(typeof kbNotesList==='function'){kbNotesList();kbNotesSchedule();}
  }

  function pushUndoSnapshot(s){
    undoStack.push(cloneData(s));
    if(undoStack.length>HISTORY_LIMIT)undoStack.shift();
    redoStack=[];
    updateHistoryButtons();
  }

  function saveForUndo(){ pushUndoSnapshot(snapshot()); }

  function undo(){
    if(saReady&&saEdit){saEditUndo();return;}
    if(!undoStack.length)return;
    redoStack.push(snapshot());
    const s=undoStack.pop();
    restoreSnapshot(s);
    updateHistoryButtons();
  }

  function redo(){
    if(saReady&&saEdit){saEditRedo();return;}
    if(!redoStack.length)return;
    undoStack.push(snapshot());
    if(undoStack.length>HISTORY_LIMIT)undoStack.shift();
    const s=redoStack.pop();
    restoreSnapshot(s);
    updateHistoryButtons();
  }

  function updateHistoryButtons(){
    if(saReady&&saEdit){undoBtn.disabled=!saEdit.undo.length;redoBtn.disabled=!saEdit.redo.length;return;}
    undoBtn.disabled=undoStack.length===0;
    redoBtn.disabled=redoStack.length===0;
  }

  let toastTimer=null;

  let toastSource=null;
  // message: text, or a function returning text in the current language (re-rendered on language change).
  function showToast(message,ms=NASTAVENI.dobaBeznehZpravyMs){
    toastSource=typeof message==="function"?message:null;
    toast.textContent=toastSource?toastSource():message;
    toast.classList.remove("connection-alert");
    toast.classList.add("visible");
    if(toastTimer)clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>toast.classList.remove("visible"),ms);
  }


  // Compact, lossless Rondela geometry in .itrack projects (v7).
  // Shared vertex and color tables preserve full floating-point coordinates.
  function packRondelaGeometry(mesh){
    if(!mesh||!Array.isArray(mesh.faces))return mesh;
    const vertices=[],palette=[],vertexIds=new Map(),colorIds=new Map();
    const vId=p=>{const key=JSON.stringify(p);let i=vertexIds.get(key);if(i===undefined){i=vertices.length;vertices.push(p);vertexIds.set(key,i);}return i;};
    const cId=c=>{const key=JSON.stringify(c);let i=colorIds.get(key);if(i===undefined){i=palette.length;palette.push(c);colorIds.set(key,i);}return i;};
    const encode=arr=>arr.map(f=>[f.p.map(vId),cId(f.color),...Object.keys(f).filter(k=>k!=='p'&&k!=='color').map(k=>[k,f[k]])]);
    const {faces,tops,...rest}=mesh;
    return {...rest,geometryPacked:{version:1,vertices,palette,faces:encode(faces),tops:encode(Array.isArray(tops)?tops:[])}};
  }
  function unpackRondelaGeometry(mesh){
    // Rondela meshes in imported projects must use the compact v7 format.
    // Legacy uncompressed Rondela mesh payloads are no longer supported.
    const data=mesh?.geometryPacked;
    if(!data)throw Error('Unsupported legacy Rondela geometry');
    if(data.version!==1||!Array.isArray(data.vertices)||!Array.isArray(data.palette)||!Array.isArray(data.faces)||!Array.isArray(data.tops))throw Error('Invalid Rondela geometry');
    const decode=arr=>arr.map(row=>{const f={p:row[0].map(i=>{if(!data.vertices[i])throw Error('Invalid Rondela vertex');return data.vertices[i];}),color:data.palette[row[1]]};for(const entry of row.slice(2))f[entry[0]]=entry[1];return f;});
    const {geometryPacked,...rest}=mesh;
    return {...rest,faces:decode(data.faces),tops:decode(data.tops)};
  }

  function projectData(){
    return {
      format:"I-Track Layout",
      drahy:window.ITrackBridge?ITrackBridge.getScene():null,
      drahySel:window.ITrackBridge?ITrackBridge.selIds():[],
      version:7,
      units:"mm",
      name:projectName.trim()||tr("untitledProject"),
      savedAt:new Date().toISOString(),
      state:{
        room:cloneData(room),
        plan:cloneData(plan),
        boards:boards.map(b=>({...cloneData(b),rondela:b.rondela?packRondelaGeometry(b.rondela):b.rondela,catalogCode:boardCode(b),category:b.category||productFor(b)?.category||"deska"})),
      layers:cloneData(layers),
      activeLayer,
      budget:cloneData(budget),
        area:cloneData(area),
        nextId,
        notes:cloneData(kbNotes||[]) // KROK 24: poznámky ve scéně
      },
      settings:{
        show3D:document.getElementById("show3D").checked,
        edgeSnap:edgeSnap.checked,
        gridSnap:gridSnap.checked,
        gridStep:gridStep(),
        manipulateSelection:multiMode.checked
      },
      view:{...view}
    };
  }

  async function saveProject(){
    const data=projectData();
    const json=JSON.stringify(data);
    const blob=new Blob([json],{type:"application/json;charset=utf-8"});


    const fileName=(data.name.replace(/[<>:"/\\|?*\x00-\x1F]/g,"_").replace(/[. ]+$/g,"").slice(0,120)||"I-Track")+".itrack";

    if(typeof window.showSaveFilePicker==="function"){
      let handle;
      try{
        handle=await window.showSaveFilePicker({suggestedName:fileName,types:[{description:"I-Track project",accept:{"application/json":[".itrack"]}}]});
      }catch(error){
        if(error.name==="AbortError")return false;
        if(error.name!=="SecurityError"&&error.name!=="NotSupportedError"){showToast(tr("saveFailed"),6000);return false;}
      }
      if(handle){
        try{
          const writable=await handle.createWritable();
          try{await writable.write(blob);await writable.close();}
          catch(error){try{await writable.abort();}catch(ignore){}throw error;}
          if(handle.name){const nm=handle.name.replace(/\.itrack$/i,"").slice(0,120);if(nm&&nm!==projectName){projectName=nm;syncProjectName();}}/* KROK 100: jiný název v dialogu → název projektu */
          showToast(tr("projectSaved"));return true;
        }catch(error){showToast(tr("saveFailed"),6000);return false;}
      }
    }
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url;
    a.download=fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(()=>URL.revokeObjectURL(url),1000);
    showToast(tr("projectSaved"));
    return true;
  }

  function syncProjectName(){document.getElementById("projectNameInput").value=projectName;}
  function startNewProject(){
    if(saReady&&saEdit)saEditEnd(false,true);
    connectionSource=null;room=null;tracingRoom=false;plan=null;boards=[];selectedIds.clear();primaryId=null;nextId=1;supportType=null;zMeasureIds=[];
    drag=null;marquee=null;scrolling=false;
    drawingArea=false;draftPoints=[];pendingDirection=null;areaBeforeDraw=null;areaEditOriginal=null;
    drawPanel.classList.remove("visible");segmentModal.classList.remove("visible");areaModal.classList.remove("visible");
    svg.style.cursor="default";
    area={shape:"rect",x:0,y:0,w:3000,h:2000,active:true,points:null};
    layers=defaultLayers();activeLayer=1;budget={amount:null,currency:"CZK"};syncBudgetControls();
    projectName="";syncProjectName();rtiMode=false;kbNotes=[];if(typeof kbNotesList==='function')kbNotesList(); // KROK 24
    undoStack=[];redoStack=[];view={...DEFAULT_VIEW};if(window.ITrackBridge)ITrackBridge.setScene(null);
    projectFileInput.value="";
    renderArea();renderDraft();applyView();render();updateHistoryButtons();fitArea();
    document.getElementById("projectNameInput").focus();
  }
  function validateProject(data){
    if(!data || data.format!=="I-Track Layout" || ![1,2,3,4,5,6,7].includes(data.version))return false;
    if(!data.state || !Array.isArray(data.state.boards) || !data.state.area)return false;

    for(const b of data.state.boards){
      if(b?.segmentPoints&&!validSegment(b))return false;
      if(b?.rondela){let mesh;try{mesh=unpackRondelaGeometry(b.rondela);}catch(e){return false;}if(!validMesh(mesh)||![mesh.width,mesh.depth,mesh.thickness].every(n=>Number.isFinite(n)&&n>0))return false;}
      if(b?.portableProduct&&!validPortableProduct(b.portableProduct))return false;
      if(!b || typeof (b.catalogCode||b.type)!=="string" || !["rect","triangle"].includes(b.shape))return false;
      if(!Number.isFinite(Number(b.t))||Number(b.t)<=0||Number(b.w)<=0||Number(b.h)<=0)return false;
      if(!Number.isFinite(Number(b.x)) || !Number.isFinite(Number(b.y)))return false;
      if(!Number.isFinite(Number(b.w)) || !Number.isFinite(Number(b.h)))return false;
    }

    if(data.state.room&&!validPlan(data.state.room))return false;
    if(data.state.plan&&!validPlan(data.state.plan))return false;
    const a=data.state.area;
    if(!Number.isFinite(Number(a.w)) || !Number.isFinite(Number(a.h)))return false;
    if(a.shape==="polygon"){
      if(!Array.isArray(a.points) || a.points.length<3)return false;
      for(const p of a.points){
        if(!Array.isArray(p) || p.length<2 || !Number.isFinite(Number(p[0])) || !Number.isFinite(Number(p[1])))return false;
      }
    }
    return true;
  }

  function loadProjectData(data,fileName){
    if(!validateProject(data)){
      showToast(tr("invalidProject"),3500);
      return;
    }

    
    // Načtení projektu je možné jedním krokem vrátit přes Zpět.
    saveForUndo();
    if(window.ITrackBridge)ITrackBridge.setScene(data.drahy||null);

    projectName=(typeof fileName==="string"&&fileName?fileName.replace(/\.itrack$/i,""):(typeof data.name==="string"?data.name:"")).slice(0,120);syncProjectName();/* KROK 100: název projektu = název souboru */
    rtiMode=!!data.state.rtiMode;

    // Legacy catalogs supply identity only; never replace the currently loaded database.
    const incomingBudget=data.state.budget;budget={amount:incomingBudget&&Number.isFinite(incomingBudget.amount)&&incomingBudget.amount>=0?incomingBudget.amount:null,currency:incomingBudget?.currency==="EUR"?"EUR":"CZK",amounts:incomingBudget?.amounts?Object.fromEntries(Object.entries(incomingBudget.amounts).filter(([key,value])=>["CZK","EUR"].includes(key)&&(value===null||(Number.isFinite(value)&&value>=0)))):undefined};syncBudgetControls();
    room=cloneData(data.state.room||null);
    plan=cloneData(data.state.plan||null);
    layers=defaultLayers();
    activeLayer=Number.isInteger(data.state.activeLayer)&&data.state.activeLayer>=0&&data.state.activeLayer!==5?data.state.activeLayer:1;
    if(data.version>=2 && Array.isArray(data.state.layers) && data.state.layers.length>=4)layers=kbMergeLayers(data.state.layers);
    if(!kbObjLayer(layers[activeLayer]))activeLayer=kbFallbackLayer("obj");
    if(room&&!data.state.layers?.[5]){layers[5].visible=room.visible!==false;layers[5].transparency=Math.max(0,Math.min(100,Number(room.transparency)||0));}
    boards=cloneData(data.state.boards).map(b=>({...b,rondela:b.rondela?unpackRondelaGeometry(b.rondela):b.rondela,catalogCode:b.catalogCode||data.state.catalog?.[b.type]?.code||b.type,category:b.category||data.state.catalog?.[b.type]?.category||defs[b.type]?.category||"deska",boardVariant:b.boardVariant||geometryVariant(data.state.catalog?.[b.type]||defs[b.type]),layer:Number.isInteger(b.layer)&&kbObjLayer(layers[b.layer])?b.layer:kbFallbackLayer("obj"),z:Number.isFinite(b.z)?b.z:0}));
    area={
      shape:data.state.area.shape==="polygon"?"polygon":"rect",
      x:Number(data.state.area.x)||0,
      y:Number(data.state.area.y)||0,
      w:Math.max(100,Number(data.state.area.w)||3000),
      h:Math.max(100,Number(data.state.area.h)||2000),
      active:data.state.area.active!==false,
      points:Array.isArray(data.state.area.points)
        ? data.state.area.points.map(p=>[Number(p[0]),Number(p[1])])
        : null
    };
    if(area.shape==="polygon" && (!area.points || area.points.length<3)){
      area.shape="rect";
      area.points=null;
    }

    const maxId=boards.reduce((m,b)=>Math.max(m,Number(b.id)||0),0);
    nextId=Math.max(Number(data.state.nextId)||1,maxId+1);

    selectedIds.clear();
    primaryId=null;

    if(data.settings){
      document.getElementById("show3D").checked=data.settings.show3D!==false;
      set3DVisibility();
      edgeSnap.checked=data.settings.edgeSnap!==false;
      gridSnap.checked=!!data.settings.gridSnap;
      gridStepInput.value=cm(Math.max(1,Number(data.settings.gridStep)||50));
      multiMode.checked=!!data.settings.manipulateSelection;
    }

    if(data.view && Number.isFinite(Number(data.view.w))){
      view={
        x:Number(data.view.x)||0,
        y:Number(data.view.y)||0,
        w:Math.max(MIN_VIEW_W,Math.min(MAX_VIEW_W,Number(data.view.w)||DEFAULT_VIEW.w)),
        h:Number(data.view.h)||DEFAULT_VIEW.h
      };
    }

    kbNotes=Array.isArray(data.state.notes)?cloneData(data.state.notes).filter(n=>n&&typeof n.text==='string'):[]; // KROK 24
    renderArea();
    applyView();
    render();if(typeof kbNotesList==='function'){kbNotesList();kbNotesSchedule();}
    updateCatalogMismatch();showToast(tr("projectLoaded"));
  }

  function loadProjectFile(file){
    if(!file)return;
    const reader=new FileReader();

    reader.onload=()=>{
      try{
        const data=JSON.parse(String(reader.result||""));
        loadProjectData(data,file.name);
      }catch(err){
        showToast(tr("invalidProject"),3500);
      }finally{
        projectFileInput.value="";
      }
    };

    reader.onerror=()=>{
      showToast(tr("loadError"),3500);
      projectFileInput.value="";
    };

    reader.readAsText(file,"utf-8");
  }

  function aspect(){
    const r=svg.getBoundingClientRect();
    return Math.max(.2,r.width/Math.max(1,r.height));
  }

  function applyView(){
    view.h=view.w/aspect();
    syncScrollbars();
    svg.setAttribute("viewBox",`${view.x} ${view.y} ${view.w} ${view.h}`);
    const pct=Math.round(DEFAULT_VIEW.w/view.w*100);
    zoomReadout.textContent=`Zoom ${pct} %`;
    if(zMeasureMode)updateVerticalMeasure();
    if(xyMeasureMode)updateXYMeasure();
    renderWithoutLayerControls();
  }

  function point(evt){
    const p=svg.createSVGPoint();
    p.x=evt.clientX;
    p.y=evt.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }

  function gridStep(){ return Math.max(.1,Number(gridStepInput.value)||5)*10; }
  function quantize(v){ const s=gridStep(); return Math.round(v/s)*s; }

  function selectedBoards(){ return boards.filter(b=>selectedIds.has(b.id)&&!layerOf(b).locked); }

  function primaryBoard(){
    return boards.find(b=>b.id===primaryId) || selectedBoards()[0] || null;
  }

  function groupMembers(id){
    const b=boards.find(x=>x.id===id);
    const base=b?.groupId?boards.filter(x=>x.groupId===b.groupId&&!layerOf(x).locked).map(x=>x.id):[id];
    // KROK 40: připojené desky patří k nadřazené desce (výběr, posun, otočení)
    const kids=boards.filter(x=>x.joinParentId!=null&&base.includes(x.joinParentId)).map(x=>x.id);return kids.length?[...base,...kids]:base;
  }
  function expandGroups(ids){return [...new Set(ids.flatMap(groupMembers))];}
  function selectOnly(id){selectedIds=new Set(id==null?[]:groupMembers(id));primaryId=id;}
  function toggleSelection(id){
    const members=groupMembers(id);
    if(selectedIds.has(id)){members.forEach(x=>selectedIds.delete(x));primaryId=[...selectedIds].at(-1)??null;}
    else{members.forEach(x=>selectedIds.add(x));primaryId=id;}
  }
  function groupObjects(){
    const ids=expandGroups([...selectedIds]);const kbT=window.ITrackBridge?ITrackBridge.selectedSections():[];if(ids.length+kbT.length<2)return;
    saveForUndo();const groupId="g"+Math.max(0,...boards.map(b=>b.id))+"-"+Date.now();
    boards.filter(b=>ids.includes(b.id)).forEach(b=>b.groupId=groupId);if(kbT.length)ITrackBridge.setGroup(kbT,groupId);selectedIds=new Set(ids);render();
  }
  function ungroupObjects(){
    const groups=new Set(selectedBoards().map(b=>b.groupId).filter(Boolean));if(window.ITrackBridge)ITrackBridge.selectedGroups().forEach(g=>groups.add(g));if(!groups.size)return;
    saveForUndo();boards.forEach(b=>{if(groups.has(b.groupId))delete b.groupId;});if(window.ITrackBridge)ITrackBridge.clearGroups([...groups]);render();
  }
  document.getElementById("groupObjects").onclick=groupObjects;
  document.getElementById("ungroupObjects").onclick=ungroupObjects;

  function clearSelection(){
    selectedIds.clear();
    primaryId=null;
    render();
  }

  function selectAll(){
    selectedIds=new Set(expandGroups(boards.filter(b=>editableBoard(b)&&!isSaCol(b)).map(b=>b.id)));
    primaryId=[...selectedIds].at(-1)??null;
    window.ITrackBridge?.selectAllTracks?.();   // KROK 11: i díly drah (viditelné, nezamčené vrstvy)
    render();
  }

  function boundsOf(arr){
    if(!arr.length)return null;
    const minX=Math.min(...arr.map(b=>b.x));
    const minY=Math.min(...arr.map(b=>b.y));
    const maxX=Math.max(...arr.map(b=>b.x+b.w));
    const maxY=Math.max(...arr.map(b=>b.y+b.h));
    return {minX,minY,maxX,maxY,w:maxX-minX,h:maxY-minY};
  }

  function totalBBox(){ return boundsOf(boards); }

  function viewCenter(){ return {x:view.x+view.w/2,y:view.y+view.h/2}; }

  function boardPolygonPoints(b){
    if(b.rondela?.circle){
      const ci=b.rondela.circle,q=rondelaPoint(b,[ci.x,ci.y,0]),r=ci.r;
      return [[q[0]-r,q[1]-r],[q[0]+r,q[1]-r],[q[0]+r,q[1]+r],[q[0]-r,q[1]+r]];
    }
    if(b.segmentPoints)return segmentPolygon(b);
    if(b.snapPoints)return b.snapPoints;
    if(b.shape==="rect"){
      return [[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]];
    }

    const r=((b.rot%360)+360)%360;
    if(r===0) return [[b.x,b.y],[b.x+b.w,b.y],[b.x,b.y+b.h]];
    if(r===90) return [[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h]];
    if(r===180) return [[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]];
    return [[b.x,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]];
  }

  // Display coordinates use the lower-left corner of the workspace bounds.
  // SVG storage coordinates remain unchanged so existing projects retain their placement.
  function coordinateOrigin(){const bounds=polygonBounds(areaPolygonPoints());return {x:bounds.minX,y:bounds.maxY};}
  function userPoint(x,y){const origin=coordinateOrigin();return {x:(x-origin.x)/10,y:(origin.y-y)/10};}
  const axesIndicator=document.createElement("div");axesIndicator.id="axesIndicator";axesIndicator.style.cssText="position:absolute;left:22px;bottom:30px;z-index:6;pointer-events:none;background:#ffffffb3;border-radius:4px";
  axesIndicator.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="100" height="95" viewBox="0 0 100 95"><g fill="none" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 70H78m-7-5 7 5-7 5M20 70V15m-5 7 5-7 5 7"/></g><g fill="#333" font-family="Arial,sans-serif" font-size="13"><text x="80" y="74">+x</text><text x="12" y="12">+y</text></g></svg>';
  document.querySelector(".workspace-wrap").append(axesIndicator);
  function areaPolygonPoints(){
    if(area.shape==="polygon" && Array.isArray(area.points) && area.points.length>=3){
      return area.points;
    }
    return [
      [area.x,area.y],
      [area.x+area.w,area.y],
      [area.x+area.w,area.y+area.h],
      [area.x,area.y+area.h]
    ];
  }

  function polygonBounds(pts){
    const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]);
    const minX=Math.min(...xs), minY=Math.min(...ys);
    const maxX=Math.max(...xs), maxY=Math.max(...ys);
    return {minX,minY,maxX,maxY,w:maxX-minX,h:maxY-minY};
  }

  function pointOnSegment(px,py,a,b,eps=.5){
    const [x1,y1]=a,[x2,y2]=b;
    const cross=(px-x1)*(y2-y1)-(py-y1)*(x2-x1);
    if(Math.abs(cross)>eps*Math.max(1,Math.hypot(x2-x1,y2-y1)))return false;
    const dot=(px-x1)*(px-x2)+(py-y1)*(py-y2);
    return dot<=eps;
  }

  function pointInPolygon(x,y,poly){
    for(let i=0;i<poly.length;i++){
      if(pointOnSegment(x,y,poly[i],poly[(i+1)%poly.length]))return true;
    }

    let inside=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const xi=poly[i][0], yi=poly[i][1];
      const xj=poly[j][0], yj=poly[j][1];
      const intersect=((yi>y)!==(yj>y)) &&
        (x < (xj-xi)*(y-yi)/(yj-yi)+xi);
      if(intersect)inside=!inside;
    }
    return inside;
  }

  function pointInArea(x,y){
    return pointInPolygon(x,y,areaPolygonPoints());
  }

  function boardFitsArea(b){
    if(!area.active)return true;
    const poly=areaPolygonPoints();
    return boardPolygonPoints(b).every(([x,y])=>pointInPolygon(x,y,poly));
  }

  // New catalog parts are placed near the selected part, with 50 mm clear space.
  // Geometry is checked against the actual plan outlines, not only bounding boxes.
  const NEW_PART_GAP=50;
  function outlineSegmentDistanceSq(a,b,c,d){
    const cross=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]);
    const on=(u,v,w)=>Math.min(u[0],v[0])-1e-7<=w[0]&&w[0]<=Math.max(u[0],v[0])+1e-7&&Math.min(u[1],v[1])-1e-7<=w[1]&&w[1]<=Math.max(u[1],v[1])+1e-7;
    const ab1=cross(a,b,c),ab2=cross(a,b,d),cd1=cross(c,d,a),cd2=cross(c,d,b);
    if((ab1*ab2<0&&cd1*cd2<0)||(Math.abs(ab1)<1e-7&&on(a,b,c))||(Math.abs(ab2)<1e-7&&on(a,b,d))||(Math.abs(cd1)<1e-7&&on(c,d,a))||(Math.abs(cd2)<1e-7&&on(c,d,b)))return 0;
    const pointSeg=(p,u,v)=>{const dx=v[0]-u[0],dy=v[1]-u[1],den=dx*dx+dy*dy,t=den?Math.max(0,Math.min(1,((p[0]-u[0])*dx+(p[1]-u[1])*dy)/den)):0;return (p[0]-u[0]-t*dx)**2+(p[1]-u[1]-t*dy)**2;};
    return Math.min(pointSeg(a,c,d),pointSeg(b,c,d),pointSeg(c,a,b),pointSeg(d,a,b));
  }
  function outlinesHaveClearance(poly,other,gap){
    const a=polygonBounds(poly),b=polygonBounds(other);
    if(a.minX-b.maxX>=gap||b.minX-a.maxX>=gap||a.minY-b.maxY>=gap||b.minY-a.maxY>=gap)return true;
    if(pointInPolygon(poly[0][0],poly[0][1],other)||pointInPolygon(other[0][0],other[0][1],poly))return false;
    const minSq=(gap-1e-5)**2;
    for(let i=0;i<poly.length;i++)for(let j=0;j<other.length;j++)
      if(outlineSegmentDistanceSq(poly[i],poly[(i+1)%poly.length],other[j],other[(j+1)%other.length])<minSq)return false;
    return true;
  }
  function positionNewCatalogPart(part,reference){
    if(!boards.length)return;
    const occupied=boards.map(b=>({poly:boardPolygonPoints(b)}));
    const fresh=boardPolygonPoints(part),own=polygonBounds(fresh);
    const anchor=reference||boards[boards.length-1];
    const anchorBounds=polygonBounds(boardPolygonPoints(anchor));
    const center={x:(anchorBounds.minX+anchorBounds.maxX)/2,y:(anchorBounds.minY+anchorBounds.maxY)/2};
    const span=Math.max(own.w,own.h,anchorBounds.w,anchorBounds.h)+NEW_PART_GAP;
    // Try the four adjacent positions first, then expand to nearby free locations.
    const candidateCenters=[];
    candidateCenters.push(
      [anchorBounds.maxX+NEW_PART_GAP+own.w/2,center.y],
      [center.x,anchorBounds.maxY+NEW_PART_GAP+own.h/2],
      [anchorBounds.minX-NEW_PART_GAP-own.w/2,center.y],
      [center.x,anchorBounds.minY-NEW_PART_GAP-own.h/2]
    );
    for(let ring=1;ring<=Math.max(10,Math.ceil(Math.sqrt(boards.length))*3);ring++){
      for(let dx=-ring;dx<=ring;dx++)for(let dy=-ring;dy<=ring;dy++){
        if(Math.max(Math.abs(dx),Math.abs(dy))!==ring)continue;
        candidateCenters.push([center.x+dx*span,center.y+dy*span]);
      }
    }
    for(const [cx,cy] of candidateCenters){
      const x=gridSnap.checked?quantize(cx-(own.minX+own.maxX)/2+part.x):cx-(own.minX+own.maxX)/2+part.x;
      const y=gridSnap.checked?quantize(cy-(own.minY+own.maxY)/2+part.y):cy-(own.minY+own.maxY)/2+part.y;
      const dx=x-part.x,dy=y-part.y;
      const poly=fresh.map(([px,py])=>[px+dx,py+dy]);
      if(occupied.every(item=>outlinesHaveClearance(poly,item.poly,NEW_PART_GAP))){part.x=x;part.y=y;return;}
    }
    // Extremely crowded scenes retain a deterministic, distant fallback.
    const far=polygonBounds(boards.flatMap(boardPolygonPoints));
    part.x+=far.maxX-own.minX+NEW_PART_GAP;
    part.y+=far.minY-own.minY;
    if(gridSnap.checked){part.x=quantize(part.x);part.y=quantize(part.y);}
  }

  function addBoard(type,source=null){
    if(!source && activeLayer===4){openPlanDialog();return;}
    if(!source && layers[kbBoardLayer()].locked){showToast(tr("lockedActive"),4000);return;}
    const d=defs[type];
    if(!d){showToast(tr("loadDatabase"));return;}
    const placementReference=boards.find(b=>b.id===primaryId)||boards.find(b=>selectedIds.has(b.id))||boards[boards.length-1]||null;
    saveForUndo();
    const c=viewCenter();

    let x=source?source.x+80:c.x-d.w/2;
    let y=source?source.y+80:c.y-d.h/2;

    if(gridSnap.checked){
      x=quantize(x); y=quantize(y);
    }

    const b={
      id:nextId++,type,catalogCode:d.code||type,category:d.category,boardVariant:source?source.boardVariant:geometryVariant(d),shape:d.shape,tocnaprumer:d.category==="deska"?(d.tocnaprumer||0):0,x,y,w:d.w,h:d.h,t:(source?source.boardVariant:geometryVariant(d))==="26"?260:d.t,
      layer:source?source.layer:kbBoardLayer(),
      z:source?source.z:0,
      rot:source?source.rot:0,
      color:source?source.color:d.productColor,
      customColor:source?source.customColor:false
    };

    if(!source)positionNewCatalogPart(b,placementReference);
    boards.push(b);
    selectOnly(b.id);
    render();
  }

  function duplicateBoard(b){
    if(isSaCol(b))b=saParent(b)||b;const members=boards.filter(x=>groupMembers(b.id).includes(x.id)&&!isSaCol(x));saveForUndo();
    const groupId=members.length>1?"g-copy-"+nextId:null;
    const copies=members.map(x=>({...cloneData(x),id:nextId++,x:x.x+80,y:x.y+80,groupId}));
    // KROK 7: sloupky SA patří ke své desce – kopie desky je nepřebírá
    boards.push(...copies);selectedIds=new Set(copies.map(x=>x.id));primaryId=copies[0].id;render();
  }

  function deleteBoard(b){
    saveForUndo();
    const ids=groupMembers(b.id);
    boards=boards.filter(x=>!ids.includes(x.id));
    ids.forEach(id=>selectedIds.delete(id));
    if(primaryId===b.id)primaryId=[...selectedIds].at(-1) ?? null;
    render();
  }

  function polygonEdges(b){
    const pts=boardPolygonPoints(b);
    return pts.map((p,i)=>[p,pts[(i+1)%pts.length]]);
  }

  function shiftBoards(ids,dx,dy){
    const idSet=new Set(ids);
    boards.forEach(b=>{
      if(idSet.has(b.id)){
        b.x+=dx;
        b.y+=dy;
      }
    });
  }

  // Rastr: podpora pro rohy i hrany skutečného obrysu objektu.
  // Výpočty v mm, krok určuje uživatel v cm. Přichycení objekt-objekt má přednost.
  function snapOutlineToGrid(movingBoards, shift){
    if(!gridSnap.checked)return;
    const step=gridStep(), maxDist=EDGE_SNAP;
    const diff=v=>Math.round(v/step)*step-v;
    let corner=null, bestX=null, bestY=null;
    const updateX=dx=>{if(Math.abs(dx)<=maxDist&&(!bestX||Math.abs(dx)<bestX.score))bestX={dx,score:Math.abs(dx)};};
    const updateY=dy=>{if(Math.abs(dy)<=maxDist&&(!bestY||Math.abs(dy)<bestY.score))bestY={dy,score:Math.abs(dy)};};
    for(const board of movingBoards){
      const pts=boardPolygonPoints(board);
      for(const p of pts){
        const dx=diff(p[0]),dy=diff(p[1]);
        if(Math.abs(dx)<=maxDist&&Math.abs(dy)<=maxDist){
          const score=Math.hypot(dx,dy);
          if(!corner||score<corner.score)corner={dx,dy,score};
        }
        updateX(dx);updateY(dy);
      }
      // Hrany vodorovné/svislé: přichycení jejich nosné přímky k čáře rastru.
      for(let i=0;i<pts.length;i++){
        const a=pts[i],b=pts[(i+1)%pts.length];
        if(Math.abs(a[0]-b[0])<.01)updateX(diff(a[0]));
        if(Math.abs(a[1]-b[1])<.01)updateY(diff(a[1]));
      }
    }
    if(corner){shift(corner.dx,corner.dy);return;}
    if(bestX||bestY)shift(bestX?.dx||0,bestY?.dy||0);
  }

  function maybeSnapMovingSet(movingIds,providedBoards=null,providedShift=null,referenceId=null){
    if(!movingIds.length)return;

    const movingSet=new Set(movingIds);
    const allMovingBoards=providedBoards||boards.filter(b=>movingSet.has(b.id));
    // Při hromadném přesunu určuje přichycení výhradně díl uchopený myší.
    // Všechny ostatní vybrané díly převezmou přesně stejný posun.
    const referenceBoard=referenceId==null?null:allMovingBoards.find(b=>b.id===referenceId);
    const movingBoards=referenceBoard?[referenceBoard]:allMovingBoards;
    const shift=providedShift||((dx,dy)=>shiftBoards(movingIds,dx,dy));
    const fixedBoards=boards.filter(b=>!movingSet.has(b.id)&&!isSaCol(b)&&visibleBoard(b));
    if(!edgeSnap.checked || !fixedBoards.length){snapOutlineToGrid(movingBoards,shift);return;}

    // 1) ROH NA ROH – má nejvyšší prioritu.
    let bestCorner=null;

    for(const m of movingBoards){
      const movingPts=boardPolygonPoints(m);
      for(const f of fixedBoards){
        const fixedPts=boardPolygonPoints(f);
        for(const mp of movingPts){
          for(const fp of fixedPts){
            const dx=fp[0]-mp[0];
            const dy=fp[1]-mp[1];
            if(Math.abs(dx)<=EDGE_SNAP && Math.abs(dy)<=EDGE_SNAP){
              const score=Math.hypot(dx,dy);
              if(!bestCorner || score<bestCorner.score){
                bestCorner={dx,dy,score};
              }
            }
          }
        }
      }
    }

    if(bestCorner){
      shift(bestCorner.dx,bestCorner.dy);
      return;
    }

    // Rondela: connectable snap anchors are centers of the outer entrance/exit edges.
    // Reuse the same transform as 2D, 3D and connection geometry.
    let bestRondelaAnchor=null;
    const snapTargets=b=>{const v=boardPolygonPoints(b);return [...v,...v.map((p,i)=>{const q=v[(i+1)%v.length];return [(p[0]+q[0])/2,(p[1]+q[1])/2];})];};
    const considerAnchor=(a,t)=>{const dx=t[0]-a[0],dy=t[1]-a[1];if(Math.abs(dx)>EDGE_SNAP||Math.abs(dy)>EDGE_SNAP)return;const score=Math.hypot(dx,dy);if(!bestRondelaAnchor||score<bestRondelaAnchor.score)bestRondelaAnchor={dx,dy,score};};
    const exitAnchors=b=>{if(!b.rondela)return [];const m=b.rondela,edges=[];
      if(Array.isArray(m.exit)&&m.exit.length===2)edges.push(m.exit);
      if(Array.isArray(m.entrance)&&m.entrance.length===2)edges.push(m.entrance);
      return edges.map(edge=>{const a=rondelaPoint(b,edge[0]),z=rondelaPoint(b,edge[1]);return [(a[0]+z[0])/2,(a[1]+z[1])/2];});};
    for(const m of movingBoards){
      for(const f of fixedBoards){
        for(const anchor of exitAnchors(m))for(const target of snapTargets(f))considerAnchor(anchor,target);
        for(const target of exitAnchors(f))for(const anchor of snapTargets(m))considerAnchor(anchor,target);
      }
    }
    if(bestRondelaAnchor){shift(bestRondelaAnchor.dx,bestRondelaAnchor.dy);return;}

    // 2) HRANA NA HRANU – obecně pro vodorovné, svislé i šikmé hrany.
    let bestEdge=null;
    const EPS=0.015;

    for(const m of movingBoards){
      for(const me of polygonEdges(m)){
        const [ma,mb]=me;
        const mvx=mb[0]-ma[0], mvy=mb[1]-ma[1];
        const mlen=Math.hypot(mvx,mvy);
        if(mlen<0.001)continue;
        const tx=mvx/mlen, ty=mvy/mlen;

        for(const f of fixedBoards){
          for(const fe of polygonEdges(f)){
            const [fa,fb]=fe;
            const fvx=fb[0]-fa[0], fvy=fb[1]-fa[1];
            const flen=Math.hypot(fvx,fvy);
            if(flen<0.001)continue;
            const ftx=fvx/flen, fty=fvy/flen;

            // Hrany musejí být rovnoběžné (směr může být opačný).
            const cross=Math.abs(tx*fty-ty*ftx);
            if(cross>EPS)continue;

            // Normála k pevné hraně a kolmá vzdálenost pohyblivé hrany.
            const nx=-fty, ny=ftx;
            const signedDist=(ma[0]-fa[0])*nx+(ma[1]-fa[1])*ny;
            const dist=Math.abs(signedDist);
            if(dist>EDGE_SNAP)continue;

            // Korekce, která položí obě přímky na sebe.
            const dx=-signedDist*nx;
            const dy=-signedDist*ny;

            // Ověření překryvu úseček po směru hrany po aplikaci korekce.
            const proj=p=>p[0]*ftx+p[1]*fty;
            const m1=proj([ma[0]+dx,ma[1]+dy]);
            const m2=proj([mb[0]+dx,mb[1]+dy]);
            const f1=proj(fa), f2=proj(fb);
            const mMin=Math.min(m1,m2),mMax=Math.max(m1,m2);
            const fMin=Math.min(f1,f2),fMax=Math.max(f1,f2);
            const overlap=Math.min(mMax,fMax)-Math.max(mMin,fMin);

            // Umožníme i těsné setkání konců hran.
            if(overlap < -EDGE_SNAP)continue;

            if(!bestEdge || dist<bestEdge.score){
              bestEdge={dx,dy,score:dist};
            }
          }
        }
      }
    }

    if(bestEdge){shift(bestEdge.dx,bestEdge.dy);return;}
    snapOutlineToGrid(movingBoards,shift);
  }

  // Pick all selectable objects at the cursor independently of SVG paint order.
  // Repeated pointerdowns cycle immediately; dragging retains the chosen part.
  let selectionCycle=null;
  function hitBoardsAt(p){
    const hits=[...new Set(boards.filter(b=>{
      if(!editableBoard(b))return false;
      if(!pointInPolygon(p.x,p.y,boardPolygonPoints(b)))return false;
      const r=boardHoleRadius(b);
      if(r>0&&Math.hypot(p.x-b.x-b.w/2,p.y-b.y-b.h/2)<r)return false;
      return true;
    }).map(b=>isSaCol(b)?saParent(b):b))].filter(b=>b&&editableBoard(b));
    // Highest top face first; for coincident heights respect drawing (layer) order.
    return hits.sort((a,b)=>((b.z||0)+b.t)-((a.z||0)+a.t)||
      kbLayerRank(b.layer)-kbLayerRank(a.layer)||boards.indexOf(b)-boards.indexOf(a));
  }
  function cycleAtSamePoint(e,hits){
    return selectionCycle&&Math.hypot(e.clientX-selectionCycle.x,e.clientY-selectionCycle.y)<=NASTAVENI.toleranceCyklickehoVyberuPx&&
      hits.length===selectionCycle.ids.length&&hits.every((b,i)=>b.id===selectionCycle.ids[i]);
  }
  function beginBoardPointer(b,e){
    if(saEdit)return;
    if(xyMeasureMode&&e.button===0)return;
    if(isSaCol(b)&&!supportType&&!zMeasureMode){const p=saParent(b);if(!p)return;b=p;}
    if(connectionSource&&e.button===0){e.preventDefault();e.stopPropagation();if(b.category==='deska')chooseConnectionTarget(b,e);return;}
    if(supportType&&e.button===0){e.preventDefault();e.stopPropagation();previewSupports(b);return;}
    if(joinMode&&e.button===0){e.preventDefault();e.stopPropagation();joinPick(b);return;} // KROK 40
    if(b.joinParentId!=null&&!zMeasureMode){const p=boards.find(q=>q.id===b.joinParentId);if(p)b=p;} // KROK 40: připojená deska se posouvá jen s nadřazenou
    if(zMeasureMode){
      if(e.button!==0)return;
      e.preventDefault();e.stopPropagation();
      if(zMeasureIds.includes(b.id))zMeasureIds=zMeasureIds.filter(id=>id!==b.id);
      else {if(zMeasureIds.length===2)zMeasureIds=[];zMeasureIds.push(b.id);}
      render();return;
    }
    if(e.button!==0||!editableBoard(b))return;
    e.preventDefault();
    e.stopPropagation();

    const pHit=point(e);
    const manipulateWholeSelection=multiMode.checked;
    // Shift explicitly adds to selection. The manipulate-selection option must
    // not disable hit testing/cycling of overlapping boards.
    const hits=e.shiftKey?[]:hitBoardsAt(pHit);
    const candidateRepeat=!e.shiftKey&&hits.length>1&&cycleAtSamePoint(e,hits);
    const additive=e.shiftKey || (manipulateWholeSelection && !candidateRepeat);
    // KROK 10: tah za desku, která je součástí většího výběru (víc desek nebo desky + dráhy), posune celý výběr;
    // klepnutí bez tažení pak vybere jen tuto desku
    const trkSel=window.ITrackBridge?.selIds?.().length||0;
    if(e.shiftKey&&trkSel)window.ITrackBridge.holdSel();
    const keepSel=!e.shiftKey&&!candidateRepeat&&!additive&&selectedIds.has((hits[0]||b).id)&&(selectedIds.size>1||trkSel>0);
    // Cycle immediately on pointerdown. Waiting until pointerup was unreliable
    // after render() replaced SVG hit targets in the same pointer sequence.
    const repeat=candidateRepeat;
    const cycleIndex=repeat ? (selectionCycle.index+1)%hits.length : 0;
    const active=!additive&&hits.length ? hits[cycleIndex] : b;
    const wasSelected=selectedIds.has(active.id);
    if(!e.shiftKey){
      selectionCycle=hits.length>1?{
        x:e.clientX,y:e.clientY,ids:hits.map(x=>x.id),index:cycleIndex
      }:null;
    }

    if(keepSel){primaryId=active.id;}
    else if(additive){
      if(e.shiftKey)selectionCycle=null;
      if(!wasSelected) groupMembers(active.id).forEach(id=>selectedIds.add(id));
      primaryId=active.id;
    }else{
      // Keep the previously cycled (possibly covered) part as the drag target.
      selectOnly(active.id);
    }

    const moveIds=(manipulateWholeSelection||keepSel)?expandGroups([...selectedIds]):groupMembers(active.id);
    const moveTracks=(keepSel||manipulateWholeSelection&&!e.shiftKey)&&trkSel>0;
    if(moveTracks)window.ITrackBridge.holdSel();

    const p=point(e);
    drag={
      boardId:active.id,
      cycleHits:hits.map(x=>x.id),
      cycleRepeat:repeat,
      startPoint:p,
      startClientX:e.clientX,
      startClientY:e.clientY,
      additive,
      wasSelected,
      keepSel,
      moveTracks,
      dragging:false,
      historySaved:false,
      moveIds,
      starts:boards
        .filter(x=>moveIds.includes(x.id))
        .map(x=>({id:x.id,x:x.x,y:x.y}))
    };

    // Capture is owned by the stable SVG root; replacing a hit face during
    // render can otherwise cancel the pointer sequence in Chromium/Edge.
    try { svg.setPointerCapture(e.pointerId); } catch (_) {}
    render();
  }

  function moveBoardPointer(e){
    if(!drag)return;

    const pixelDist=Math.hypot(e.clientX-drag.startClientX,e.clientY-drag.startClientY);
    if(!drag.dragging && pixelDist<NASTAVENI.prahZahajeniPresunuPx)return;

    if(!drag.dragging){
      drag.dragging=true;
      selectionCycle=null;
      if(!drag.historySaved){
        saveForUndo();
        drag.historySaved=true;
      }
    }

    const p=point(e);
    let dx=p.x-drag.startPoint.x;
    let dy=p.y-drag.startPoint.y;

    if(gridSnap.checked){
      dx=quantize(dx); dy=quantize(dy);
    }

    const moving=drag.starts;

    for(const s of moving){
      const b=boards.find(x=>x.id===s.id);
      if(!b)continue;
      b.x=s.x+dx; b.y=s.y+dy;
    }

    if(moving.length===1){
      const b=boards.find(x=>x.id===moving[0].id);
      if(b && gridSnap.checked){ b.x=quantize(b.x); b.y=quantize(b.y); }
    }

    // Přichytávání funguje stejně pro jedinou desku i pro celý právě manipulovaný výběr.
    maybeSnapMovingSet(moving.map(x=>x.id),null,null,drag.boardId);
    // vybrané dráhy jdou se stejným posunem jako tažená deska (i po přichycení)
    if(drag.moveTracks){const s0=drag.starts.find(x=>x.id===drag.boardId),bb=boards.find(x=>x.id===drag.boardId);if(s0&&bb)window.ITrackBridge.moveSel(bb.x-s0.x,bb.y-s0.y,moving.map(x=>x.id));}

    render();
  }

  function endBoardPointer(){
    if(!drag)return;
    if(drag.dragging)setTimeout(()=>render(),0); // KROK 43: po tažení plný přepočet drah (kolize, pořadí kreslení)

    if(!drag.dragging && drag.additive && drag.wasSelected){
      toggleSelection(drag.boardId);
      render();
    }
    if(drag.moveTracks)window.ITrackBridge.moveSelEnd(drag.dragging);
    if(!drag.dragging && drag.keepSel){window.ITrackBridge?.setSelIds([]);selectOnly(drag.boardId);render();}

    drag=null;
  }

  function rotateSelectedSet(){
    const sel=multiMode.checked ? selectedBoards() : (primaryBoard() ? boards.filter(b=>groupMembers(primaryBoard().id).includes(b.id)) : []);
    if(!sel.length)return;

    saveForUndo();

    if(sel.length===1){
      const b=sel[0];
      const cx=b.x+b.w/2, cy=b.y+b.h/2;
      b.rot=(b.rot+90)%360;

      if(b.shape==="rect"){
        [b.w,b.h]=[b.h,b.w];
        b.x=cx-b.w/2; b.y=cy-b.h/2;
      }

      if(gridSnap.checked){ b.x=quantize(b.x); b.y=quantize(b.y); }
    }else{
      const bb=boundsOf(sel);
      const gcx=(bb.minX+bb.maxX)/2;
      const gcy=(bb.minY+bb.maxY)/2;

      for(const b of sel){
        const cx=b.x+b.w/2, cy=b.y+b.h/2;
        const dx=cx-gcx, dy=cy-gcy;
        const newCx=gcx-dy, newCy=gcy+dx;

        b.rot=(b.rot+90)%360;
        if(b.shape==="rect")[b.w,b.h]=[b.h,b.w];

        b.x=newCx-b.w/2;
        b.y=newCy-b.h/2;
      }

      if(gridSnap.checked){
        const after=boundsOf(sel);
        const tx=quantize(after.minX)-after.minX;
        const ty=quantize(after.minY)-after.minY;
        sel.forEach(b=>{b.x+=tx;b.y+=ty});
      }
    }

    render();
  }

  function setSelectedColor(hex){
    const sel=selectedBoards();
    if(!sel.length)return;
    if(sel.every(b=>b.color===hex))return;

    saveForUndo();
    sel.forEach(b=>{b.color=hex;b.customColor=true});
    render();
  }

  function resetSelectedColor(){
    const sel=selectedBoards();
    if(!sel.length)return;

    saveForUndo();
    sel.forEach(b=>{
      b.color=productFor(b)?.productColor||DEFAULT_COLOR;
      b.customColor=false;
    });
    render();
  }

  function make(tag,attrs={}){
    const el=document.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
    return el;
  }

  function addRotateHandle(g,b,cx,cy){
    const circle=make("circle",{cx,cy,r:60,class:"rotate-handle"});
    const symbol=make("text",{x:cx,y:cy+1,class:"rotate-symbol"});
    symbol.textContent="↻";
    const tip=make("title");tip.textContent=tr("rotate");circle.append(tip);

    circle.addEventListener("pointerdown",e=>{
      e.preventDefault(); e.stopPropagation();
      if(!selectedIds.has(b.id))selectOnly(b.id);
      primaryId=b.id;
      rotateSelectedSet();
    });

    
    g.append(circle,symbol);
  }

  function addActionButton(g,b,cx,cy,kind){
    const circle=make("circle",{
      cx,cy,r:60,
      class:kind==="delete"?"action-btn delete":"action-btn"
    });
    const symbol=make("text",{
      x:cx,y:cy+1,
      class:kind==="delete"?"action-symbol delete":"action-symbol"
    });
    symbol.textContent=kind==="delete"?"×":"⧉";

    circle.addEventListener("pointerdown",e=>{
      e.preventDefault();e.stopPropagation();
      if(kind==="delete")deleteBoard(b);
      else duplicateBoard(b);
    });

    const tip=make("title");tip.textContent=tr(kind==="delete"?"delete":"copy");circle.append(tip);
    g.append(circle,symbol);
  }

  let swapTarget=null;
  let paletteManualPosition=null,paletteAuto=null;/* KROK 73: poloha zvolená při výběru desky – pak se nemění */
  const swapPanel=document.createElement("div");swapPanel.hidden=true;
  swapPanel.className="it-palette";
  const swapButton=document.createElement("button"),swapSelect=document.createElement("select");
  
  swapSelect.hidden=true;
  const paletteGrip=document.createElement("span");
  paletteGrip.textContent="⠿";
  paletteGrip.className="it-palette-grip";
  const gripLabels={cs:"Přesunout paletku",en:"Move toolbar",de:"Werkzeugleiste verschieben",fr:"Déplacer la palette"};
  paletteGrip.title="Přesunout paletku";paletteGrip.setAttribute("aria-label","Přesunout paletku");
  swapPanel.append(paletteGrip,swapButton,swapSelect);document.querySelector(".workspace-wrap").append(swapPanel);
  let paletteDrag=null;
  paletteGrip.addEventListener("pointerdown",e=>{
    if(e.button!==0)return;
    e.preventDefault();e.stopPropagation();
    const wrap=document.querySelector(".workspace-wrap").getBoundingClientRect();
    const rect=swapPanel.getBoundingClientRect();
    paletteDrag={pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,left:rect.left-wrap.left,top:rect.top-wrap.top};
    paletteGrip.setPointerCapture(e.pointerId);
  });
  paletteGrip.addEventListener("pointermove",e=>{
    if(!paletteDrag||paletteDrag.pointerId!==e.pointerId)return;
    e.preventDefault();e.stopPropagation();
    const wrap=document.querySelector(".workspace-wrap").getBoundingClientRect();
    const rect=swapPanel.getBoundingClientRect();
    const width=rect.width,height=rect.height;
    paletteManualPosition={
      left:Math.max(0,Math.min(paletteDrag.left+e.clientX-paletteDrag.startX,Math.max(0,wrap.width-width))),
      top:Math.max(0,Math.min(paletteDrag.top+e.clientY-paletteDrag.startY,Math.max(0,wrap.height-height)))
    };
    swapPanel.style.right="auto";swapPanel.style.bottom="auto";
    swapPanel.style.left=paletteManualPosition.left+"px";swapPanel.style.top=paletteManualPosition.top+"px";
  });
  const endPaletteDrag=e=>{if(!paletteDrag||paletteDrag.pointerId!==e.pointerId)return;paletteDrag=null;if(paletteGrip.hasPointerCapture(e.pointerId))paletteGrip.releasePointerCapture(e.pointerId);};
  paletteGrip.addEventListener("pointerup",endPaletteDrag);
  paletteGrip.addEventListener("pointercancel",endPaletteDrag);
  function positionDraggedPalette(){
    if(!paletteManualPosition)return false;
    const wrap=document.querySelector(".workspace-wrap").getBoundingClientRect();
    const rect=swapPanel.getBoundingClientRect();
    swapPanel.style.right="auto";swapPanel.style.bottom="auto";
    swapPanel.style.left=Math.max(0,Math.min(paletteManualPosition.left,Math.max(0,wrap.width-rect.width)))+"px";
    swapPanel.style.top=Math.max(0,Math.min(paletteManualPosition.top,Math.max(0,wrap.height-rect.height)))+"px";
    return true;
  }
  ["pointerdown","click","dblclick","wheel"].forEach(event=>swapPanel.addEventListener(event,e=>e.stopPropagation()));
  const objectActions=[];
  [["copy","⧉"],["delete","×"],["rotate","↻"]].forEach(([kind,symbol])=>{
    const button=document.createElement("button");button.textContent=symbol;
    button.onclick=()=>{const b=primaryBoard();if(!b||layerOf(b).locked)return;if(kind==="copy")duplicateBoard(b);else if(kind==="delete")deleteBoard(b);else rotateSelectedSet();};
    objectActions.push({button,kind});swapPanel.insertBefore(button,swapButton);
  });
  function manipulationIcon(kind){
    const icon=make("svg",{viewBox:"0 0 24 24",width:22,height:22,fill:"none",stroke:"currentColor","stroke-width":1.6,"stroke-linecap":"round","stroke-linejoin":"round","aria-hidden":"true",style:"vertical-align:middle"});
    icon.append(make("path",{d:kind==="move"?"M4 20V4M4 20h16M2.5 5.5 4 4l1.5 1.5M18.5 18.5 20 20l-1.5 1.5M4 20 14 10M10.5 20a6.5 6.5 0 0 0-1.9-4.6":"M4 8h16m-4-4 4 4-4 4M20 16H4m4-4-4 4 4 4"}));return icon;
  }
  const iconButtonStyle="";
  swapButton.style.cssText=iconButtonStyle;swapButton.replaceChildren(manipulationIcon("swap"));
  function moveWords(){return {cs:["Posun [cm]","Použít","Zavřít","Přesné hodnoty výběru","Vyberte díl ve 2D.","Otočení kolem středu výběru [°]","Otočit o","kladně po směru hodin; s deskami jen po 90°","Úhel začátku sestavy [°]","Výběr obsahuje základní desky – otočit lze jen o násobky 90°.","Přesné hodnoty – posun a otočení výběru"],
    en:["Move [cm]","Apply","Close","Exact values of the selection","Select a part in 2D.","Rotation around the selection centre [°]","Rotate by","positive clockwise; with boards only in 90° steps","Start angle of the assembly [°]","The selection contains baseboards – it can only be rotated by multiples of 90°.","Exact values – move and rotate the selection"],
    de:["Verschieben [cm]","Anwenden","Schließen","Exakte Werte der Auswahl","Wählen Sie ein Teil in 2D.","Drehung um die Auswahlmitte [°]","Drehen um","positiv im Uhrzeigersinn; mit Platten nur in 90°-Schritten","Anfangswinkel der Baugruppe [°]","Die Auswahl enthält Basisplatten – sie lässt sich nur um Vielfache von 90° drehen.","Exakte Werte – Auswahl verschieben und drehen"],
    fr:["Déplacement [cm]","Appliquer","Fermer","Valeurs exactes de la sélection","Sélectionnez une pièce en 2D.","Rotation autour du centre de la sélection [°]","Tourner de","positif dans le sens horaire ; avec des modules de base seulement par 90°","Angle de départ de l’ensemble [°]","La sélection contient des modules de base – elle ne peut tourner que par multiples de 90°.","Valeurs exactes – déplacer et tourner la sélection"]}[currentLang];}
  // KROK 12: víc desek, nebo desky + dráhy → jedna společná paletka výběru (kreslí ji modul drah)
  function multiSelActive(){const n=numericMoveSelection().filter(b=>!isSaCol(b)).length,trk=window.ITrackBridge?.selIds?.().length||0;return n>1||(n>0&&trk>0);}
  function numericMoveSelection(){
    const selected=selectedBoards(),ids=new Set(selected.flatMap(b=>groupMembers(b.id)));
    return boards.filter(b=>ids.has(b.id)&&!layerOf(b).locked);
  }
  function moveSelectedBy(dx,dy,dz,noUndo){
    const items=numericMoveSelection(),trk=window.ITrackBridge?.selIds?.().length||0;if((!items.length&&!trk)||![dx,dy,dz].every(Number.isFinite)||!(dx||dy||dz))return false;
    if(!noUndo)saveForUndo();items.forEach(b=>{b.x+=dx;b.y-=dy;b.z=(b.z??0)+dz;if(b.snapPoints)b.snapPoints=b.snapPoints.map(([x,y])=>[x+dx,y-dy]);});
    if(trk)window.ITrackBridge.moveSelBy(dx,dy,dz,items.map(b=>b.id));render();if(items.some(b=>(b.category||productFor(b)?.category)==="deska"))showSwapWarning("move");return true;
  }
  const moveButton=document.createElement("button");moveButton.style.cssText=iconButtonStyle;moveButton.append(manipulationIcon("move"));swapPanel.insertBefore(moveButton,swapButton);
  let movePanel=null;
  function openMovePanel(){
    if(movePanel){movePanel.remove();movePanel=null;return;}
    const words=moveWords();movePanel=document.createElement("div");
    movePanel.className="it-floating-panel";
    const title=document.createElement("strong");title.textContent=words[3];movePanel.append(title);
    const hint=document.createElement("span");hint.className="it-hint";
    hint.textContent={cs:"Funguje i ve 3D",en:"Also works in 3D",de:"Funktioniert auch in 3D",fr:"Fonctionne aussi en 3D"}[currentLang];movePanel.append(hint);
    const info=document.createElement("div");info.style.cssText="margin:6px 0 10px";const items=numericMoveSelection(),nAll=items.length+(window.ITrackBridge?.selIds?.().length||0);info.textContent=nAll?tr("selected")+": "+nAll:words[4];movePanel.append(info);
    // KROK 16: posun + otočení kolem středu výběru (+ úhel začátku u jediné sestavy) – jedno Použít = jeden krok Zpět
    const sub=t=>{const d=document.createElement("div");d.className="it-hint";d.style.cssText="display:block;margin:8px 0 2px";d.textContent=t;return d;};
    const num=(val,step)=>{const i=document.createElement("input");i.type="number";i.className="move-number";i.step=step;i.value=val;return i;};
    movePanel.append(sub(words[0]));
    const fields=document.createElement("div");fields.className="it-row";const inputs=[];
    ["ΔX","ΔY","ΔZ"].forEach(axis=>{const label=document.createElement("label");label.textContent=axis;const input=num("0","0.1");label.append(input);fields.append(label);inputs.push(input);});movePanel.append(fields);
    movePanel.append(sub(words[5]));
    const rotRow=document.createElement("div");rotRow.className="it-row";const rotLabel=document.createElement("label");rotLabel.textContent=words[6];const rotInput=num("0","1");rotInput.classList.add("rot-number");rotLabel.append(rotInput);rotRow.append(rotLabel);
    const rotHint=document.createElement("span");rotHint.className="it-hint";rotHint.style.cssText="align-self:end;max-width:190px";rotHint.textContent=words[7];rotRow.append(rotHint);movePanel.append(rotRow);
    const one=window.ITrackBridge?.singleAssembly?.();let absInput=null,absInit=null;
    if(one){movePanel.append(sub(words[8]));const r=document.createElement("div");r.className="it-row";absInput=num(String(one.h),"0.01");absInput.classList.add("abs-number");absInit=absInput.value;r.append(absInput);movePanel.append(r);}
    const actions=document.createElement("div");actions.style.cssText="display:flex;gap:8px;margin-top:10px";
    const apply=document.createElement("button"),close=document.createElement("button");apply.textContent=words[1];close.textContent=words[2];
    apply.className="it-primary";
    apply.onclick=()=>{const all=[...inputs,rotInput,...(absInput?[absInput]:[])];if(!all.every(input=>input.value.trim()!==""&&input.checkValidity()))return;
      const [dx,dy,dz]=inputs.map(input=>Number(input.value)*10),rot=Number(rotInput.value),doAbs=!!absInput&&absInput.value!==absInit;
      const nB=numericMoveSelection().filter(b=>!isSaCol(b)).length,trk=window.ITrackBridge?.selIds?.().length||0;
      if(!nB&&!trk){info.textContent=words[4];return;}
      if(rot&&nB&&Math.abs(rot/90-Math.round(rot/90))>1e-9){showToast(words[9],5000);rotInput.focus();return;}
      if(!(dx||dy||dz)&&!rot&&!doAbs)return;
      saveForUndo();
      if(dx||dy||dz)moveSelectedBy(dx,dy,dz,true);
      if(rot)window.ITrackBridge?.rotateSelBy?.(rot);
      if(doAbs)window.ITrackBridge?.setAssemblyAngle?.(Number(absInput.value));
      render();inputs.forEach(input=>input.value="0");rotInput.value="0";
      if(absInput){const o=window.ITrackBridge?.singleAssembly?.();if(o){absInput.value=String(o.h);absInit=absInput.value;}}};
    close.onclick=()=>{movePanel.remove();movePanel=null;};actions.append(apply,close);movePanel.append(actions);
    ["pointerdown","click","dblclick","wheel"].forEach(event=>movePanel.addEventListener(event,e=>e.stopPropagation()));
    movePanel.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape")close.click();if(e.key==="Enter")apply.click();});
    document.querySelector(".workspace-wrap").append(movePanel);inputs[0].focus();
  }
  moveButton.onclick=openMovePanel;
  function swapWords(){return {cs:["Zaměnit","Vyberte jiný rozměr"],en:["Replace","Choose another size"],de:["Ersetzen","Andere Größe wählen"],fr:["Remplacer","Choisir une autre dimension"]}[currentLang];}
  function replacementOptions(b){const d=productFor(b);return d&&d.category==="deska"?Object.entries(defs).filter(([,p])=>p.category==="deska"&&p.shape===d.shape&&geometryVariant(p)===geometryVariant(d)):[];}
  function renderSwapControl(){
    const b=primaryBoard(),options=b?replacementOptions(b):[];
    const allowed=b&&!drawingArea&&!supportType&&!zMeasureMode&&!layerOf(b).locked&&visibleBoard(b)&&!(saReady&&saEdit)&&!multiSelActive();
    if(saReady)saSyncEditBtn(b);
    swapPanel.hidden=!allowed;if(!allowed){swapTarget=null;swapSelect.hidden=true;swapButton.hidden=false;return;}
    if(swapTarget!==b.id){swapTarget=b.id;paletteManualPosition=null;paletteAuto=null;swapSelect.hidden=true;swapButton.hidden=false;}
    rondelaHandButton.hidden=!b.rondela;rondelaHandButton.title=rondelaHandLabels[currentLang];rondelaHandButton.setAttribute('aria-label',rondelaHandLabels[currentLang]);
    rondelaAngle.hidden=!b.rondela;if(b.rondela&&document.activeElement!==rondelaAngle)rondelaAngle.value=String(((((b.rot||0)+(b.rondela.importAngle||0))%360)+360)%360);connectButton.hidden=!b.rondela;connectButton.title=connectionWords()[0];connectButton.setAttribute("aria-label",connectionWords()[0]);
    objectActions.forEach(({button,kind})=>{button.title=tr(kind);button.setAttribute("aria-label",tr(kind));});
    const canReplace=options.length>1;if(!canReplace)swapSelect.hidden=true;swapButton.hidden=!canReplace||!swapSelect.hidden;
    paletteGrip.title=gripLabels[currentLang];paletteGrip.setAttribute("aria-label",gripLabels[currentLang]);
    moveButton.title=moveWords()[10];moveButton.setAttribute("aria-label",moveWords()[10]);
    const words=swapWords();swapButton.title=words[0];swapButton.setAttribute("aria-label",words[0]);swapSelect.title=words[1];swapSelect.setAttribute("aria-label",words[1]);
    const old=swapSelect.value;swapSelect.replaceChildren();
    options.forEach(([key,d])=>{const option=document.createElement("option");option.value=key;option.textContent=`${d.code} · ${cm(d.w)} × ${cm(d.h)} × ${cm(d.t)} cm`;swapSelect.append(option);});
    swapSelect.value=options.some(([key])=>key===b.type)?b.type:old;
    // Keep the toolbar as wide as its visible controls; no fixed, guessed width.
    swapPanel.style.width="max-content";
    swapPanel.style.boxSizing="border-box";
    if(positionDraggedPalette())return;
    if(main3D){swapPanel.style.left="auto";swapPanel.style.right="12px";swapPanel.style.top="auto";swapPanel.style.bottom="12px";return;}
    swapPanel.style.right="auto";swapPanel.style.bottom="auto";
    const matrix=svg.getScreenCTM(),wrap=document.querySelector(".workspace-wrap").getBoundingClientRect();if(!matrix)return;
    const width=swapPanel.getBoundingClientRect().width,height=swapPanel.getBoundingClientRect().height;
    /* KROK 73: paletka nad deskou (není-li místo, pod ní); po výběru se už neposouvá (otáčení, posun…) */
    if(!paletteAuto){let pts;try{pts=boardPolygonPoints(b);}catch(e){pts=null;}if(!pts?.length)pts=[[b.x,b.y],[b.x+b.w,b.y+b.h]];
      const sp=pts.map(([x,y])=>{const q=svg.createSVGPoint();q.x=x;q.y=y;const r=q.matrixTransform(matrix);return [r.x-wrap.left,r.y-wrap.top];});
      const xs=sp.map(p=>p[0]),ys=sp.map(p=>p[1]),top=Math.min(...ys)-height-14;paletteAuto={left:(Math.min(...xs)+Math.max(...xs))/2-width/2,top:top>=8?top:Math.max(...ys)+14};}
    swapPanel.style.left=Math.max(8,Math.min(paletteAuto.left,wrap.width-width-8))+"px";
    swapPanel.style.top=Math.max(8,Math.min(paletteAuto.top,wrap.height-height-8))+"px";
  }
  swapButton.onclick=()=>{swapButton.hidden=true;swapSelect.hidden=false;renderSwapControl();swapSelect.focus();};
  function replaceSelectedBoard(key){
    const b=primaryBoard(),d=defs[key];if(!b||layerOf(b).locked||!replacementOptions(b).some(([id])=>id===key)||b.type===key)return;
    saveForUndo();const rotated=((Math.round((b.rot||0)/90)%2)+2)%2;
    b.type=key;b.catalogCode=d.code||key;b.category=d.category;b.boardVariant=geometryVariant(d);b.shape=d.shape;b.tocnaprumer=d.category==="deska"?(d.tocnaprumer||0):0;
    b.w=rotated?d.h:d.w;b.h=rotated?d.w:d.h;b.t=d.t;delete b.snapPoints;
    swapSelect.hidden=true;swapButton.hidden=false;render();showSwapWarning();
  }
  swapSelect.onchange=()=>replaceSelectedBoard(swapSelect.value);
  swapSelect.onkeydown=e=>{if(e.key==="Escape"){swapSelect.hidden=true;swapButton.hidden=false;renderSwapControl();}};
  function renderSmallPartControls(){
    document.getElementById("smallPartControls").replaceChildren();renderSwapControl();
  }

  // Circular through-hole of a rectangular baseboard. Internal distances are mm,
  // while the optional CSV field tocnaprumer is entered in cm.
  function boardHoleRadius(b){
    if(b.category!=="deska"||b.shape!=="rect"||b.rondela||b.segmentPoints)return 0;
    const diameter=b.tocnaprumer??productFor(b)?.tocnaprumer??0;
    return Number.isFinite(diameter)&&diameter>0?diameter/2:0;
  }
  function holeOutlinePath(b,r){
    const x=b.x,y=b.y,w=b.w,h=b.h,cx=x+w/2,cy=y+h/2;
    return `M ${x} ${y} h ${w} v ${h} h ${-w} Z M ${cx+r} ${cy} A ${r} ${r} 0 1 0 ${cx-r} ${cy} A ${r} ${r} 0 1 0 ${cx+r} ${cy} Z`;
  }
  function drawBoard(b){
    if(b.rondela)return drawRondelaBoard(b);
    const classes=["board"];
    if(selectedIds.has(b.id))classes.push("selected");
    if(primaryId===b.id)classes.push("primary");
    if(layerOf(b).locked)classes.push("locked");
    if(area.active && !boardFitsArea(b))classes.push("outside");
    if((b.connection||b.atyp&&boards.some(x=>x.groupId===b.groupId&&x.connection))&&invalidConnectionGroup(b.groupId))classes.push("invalid-connection");
    if(partCollIds.has(b.id))classes.push("coll"); // KROK 44

    const g=make("g",{"pointer-events":layerOf(b).locked&&!zMeasureMode&&!supportType&&!connectionSource?"none":"auto",class:classes.join(" "),opacity:1-layerOf(b).transparency/100});

    let face;
    if(b.shape==="rect"&&!b.segmentPoints){
      const hole=boardHoleRadius(b);
      face=hole?make("path",{d:holeOutlinePath(b,hole),"fill-rule":"evenodd",fill:boardFill(b),class:"face"}):make("rect",{x:b.x,y:b.y,width:b.w,height:b.h,fill:boardFill(b),class:"face"});
    }else{
      const pts=boardPolygonPoints(b).map(p=>p.join(",")).join(" ");
      face=make("polygon",{points:pts,fill:boardFill(b),class:"face"});
    }

    const cx=b.x+b.w/2, cy=b.y+b.h/2;

    const t1=make("text",{x:cx,y:cy-36,class:"name"});
    t1.textContent=b.atyp?"atyp":boardCode(b);
    const pack=productFor(b)?.packSize||1;
    if(pack>1){const fraction=make("tspan",{"font-size":28});fraction.textContent=" · 1/"+pack;t1.append(fraction);}


    const t2=make("text",{x:cx,y:cy+32,class:"dim"});
    // Společný formát obou typů napojovacích dílů: červeně jen upravená délka.
    const catalogLength=b.connection?.catalog??b.straightConnection?.catalog;
    const cut=Number.isFinite(catalogLength)&&catalogLength-(b.segmentLength||0)>1;
    const angled=!!(b.connection?.angled&&[3,4].includes(b.connection.schema));
    const lengthValue=cm(b.segmentLength||b.w),widthValue=cm(b.segmentTrackWidth||b.h);
    if(cut||angled){
      const number=make("tspan",{fill:"#c62828"});number.textContent=lengthValue;t2.append(number);
      if(Number.isFinite(catalogLength))t2.append(document.createTextNode(` (${cm(catalogLength)})`));
      t2.append(document.createTextNode(` × ${widthValue} × ${cm(b.t)} cm`));
    }else t2.textContent=`${lengthValue} × ${widthValue} × ${cm(b.t)} cm`;
    const holeDiameter=boardHoleRadius(b)>0 ? (b.tocnaprumer??productFor(b)?.tocnaprumer??0) : 0;
    if(holeDiameter>0)t2.append(document.createTextNode(` · Ø ${cm(holeDiameter)} cm`));



    const zLabel=make("text",{x:cx,y:cy+73,class:"dim"});zLabel.textContent="Z = "+cm(b.z??0)+" / "+cm((b.z??0)+b.t)+" cm";
    const labels=make("g",{"data-part-label":b.id,"pointer-events":"none"});
    if(b.atyp){t1.setAttribute("fill","#111");t2.setAttribute("fill","#111");zLabel.setAttribute("fill","#111");}
    if(b.freeRondelaSegment){for(const el of [t1,t2,zLabel])el.setAttribute('fill','#c62828');t1.textContent=boardCode(b);zLabel.textContent='';face.setAttribute('fill','#f3b7b7');face.setAttribute('stroke','#c62828');face.setAttribute('stroke-width','5');}
    labels.append(t1,t2,zLabel);
    // KROK 48: připojená deska – samostatný řádek pod základními údaji (místo symbolu řetězu v řádku Z)
    // KROK 51: kreslená ikona řetězu (místo emoji, které se v popisku vykreslí zdeformovaně) + kód a číslo nadřazené desky
    if(b.joinParentId!=null){const jp=boards.find(q=>q.id===b.joinParentId);if(jp){const txt=boardCode(jp)+" #"+jp.id,fs=36,iw=46,gap=10,W=iw+gap+txt.length*fs*0.56,x0=cx-W/2,yy=cy+114;
      const ic=make("g",{class:"join-ico",transform:`translate(${x0+iw/2} ${yy}) rotate(-45)`});
      for(const dx of [-9,9])ic.append(make("rect",{x:dx-14,y:-8,width:28,height:16,rx:8,ry:8,fill:"none",stroke:"currentColor","stroke-width":4.5}));
      const t5=make("text",{x:x0+iw+gap,y:yy,class:"dim",style:"text-anchor:start"});t5.textContent=txt;
      const tt=make("title",{});tt.textContent=joinWords().lbl+" "+txt;ic.append(tt);labels.append(ic,t5);}}
    // KROK 8: sloupky SA bez vlastního popisku – deska ukáže jejich počet
    if(saReady&&b.supportParentId==null){const cols=saColsOf(b);if(cols.length){const d=saDef(cols[0]),t4=make("text",{x:cx,y:cy+114,class:"dim"});t4.textContent=`${cols.length}× SA ${d?cm(d.t):""} cm`;labels.append(t4);}}
    g.append(face);
    if(!layerOf(b).hideLabels&&b.supportParentId==null)g.append(labels);

    face.addEventListener("pointerdown",e=>beginBoardPointer(b,e));
    if(connectionSource&&connectionTargetId===b.id){
      const vertices=boardPolygonPoints(b);
      vertices.forEach((p,i)=>{
        const q=vertices[(i+1)%vertices.length];
        const edge=make('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:'#059669','stroke-width':12,'vector-effect':'non-scaling-stroke','stroke-opacity':'.75','pointer-events':'stroke',cursor:'pointer'});
        edge.addEventListener('pointerenter',()=>{edge.setAttribute('stroke','#f59e0b');edge.setAttribute('stroke-width','16');});
        edge.addEventListener('pointerleave',()=>{edge.setAttribute('stroke','#059669');edge.setAttribute('stroke-width','12');});
        edge.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();if(connectionMode==='free')previewFreeConnection(b,i,connectionLevelTop);else previewConnection(b,i,connectionLevelTop);});
        g.append(edge);
      });
    }
    return g;
  }

  function renderArea(){
    const poly=areaPolygonPoints();
    const bb=polygonBounds(poly);
    area.x=bb.minX; area.y=bb.minY; area.w=bb.w; area.h=bb.h;

    const isPoly=area.shape==="polygon" && area.points && area.points.length>=3;

    userArea.style.display=isPoly?"none":"";
    areaHit.style.display=isPoly?"none":"";
    userAreaPoly.style.display=isPoly?"":"none";
    areaHitPoly.style.display=isPoly?"":"none";

    if(isPoly){
      const pts=poly.map(p=>`${p[0]},${p[1]}`).join(" ");
      userAreaPoly.setAttribute("points",pts);
      areaHitPoly.setAttribute("points",pts);
    }else{
      userArea.setAttribute("x",area.x);
      userArea.setAttribute("y",area.y);
      userArea.setAttribute("width",area.w);
      userArea.setAttribute("height",area.h);

      areaHit.setAttribute("x",area.x);
      areaHit.setAttribute("y",area.y);
      areaHit.setAttribute("width",area.w);
      areaHit.setAttribute("height",area.h);
    }

    const visualTargets=[userArea,userAreaPoly];
    visualTargets.forEach(el=>{
      el.classList.remove("area-active","area-inactive");
      el.classList.add(area.active?"area-active":"area-inactive");

      if(area.active){
        el.setAttribute("fill","#9fd3ff");
        el.setAttribute("fill-opacity","0.18");
        el.setAttribute("stroke","#2b78b8");
        el.setAttribute("stroke-opacity","1");
      }else{
        el.setAttribute("fill","#cfd5da");
        el.setAttribute("fill-opacity","0.018");
        el.setAttribute("stroke","#b8bec5");
        el.setAttribute("stroke-opacity","0.16");
      }
    });

    userAreaLabel.setAttribute("x",bb.minX+30);
    userAreaLabel.setAttribute("y",bb.minY+70);
    userAreaLabel.setAttribute("fill",area.active?"#1f5f91":"#8e959d");
    userAreaLabel.setAttribute("fill-opacity",area.active?"1":"0.18");

    if(isPoly){
      userAreaLabel.textContent=
        `${tr("areaLabel")} · ${tr("customPlan")} · ${area.active?tr("active"):tr("inactive")}`;
    }else{
      userAreaLabel.textContent=
        `${tr("areaLabel")} ${cm(area.w)} × ${cm(area.h)} cm · ${area.active?tr("active"):tr("inactive")}`;
    }

    // U vlastního půdorysu zobrazujeme délky jednotlivých stěn.
    areaDimensions.innerHTML="";
    if(isPoly){
      poly.forEach((a,i)=>{
        const b=poly[(i+1)%poly.length];
        const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
        const mx=(a[0]+b[0])/2;
        const my=(a[1]+b[1])/2;

        const t=make("text",{
          x:mx,y:my-12,
          class:`area-segment-label${area.active?"":" inactive"}`,
          "text-anchor":"middle"
        });
        t.textContent=`${cm(len)} cm`;
        areaDimensions.appendChild(t);
      });
    }
  }

  function openAreaModal(){
    areaEditOriginal=snapshot();
    modalAreaW.value=cm(area.w);
    modalAreaH.value=cm(area.h);
    modalAreaActive.checked=area.active;

    /* KROK 74: šířku a hloubku lze zadat vždy – u vlastního půdorysu se zadáním rozměru plocha změní na obdélník (Zrušit vrátí původní tvar) */
    modalAreaW.disabled=false;
    modalAreaH.disabled=false;
    areaTypeText();

    document.getElementById("roomFromModal").textContent=roomWords()[1];
    const removeRoom=document.getElementById("removeRoomFromModal");removeRoom.hidden=!room;removeRoom.textContent={cs:"Odstranit obrázek místnosti",en:"Remove room image",de:"Raumvorlage entfernen",fr:"Retirer l’image de la pièce"}[currentLang];
    areaModal.classList.add("visible");
  }

  function areaTypeText(){const isPoly=area.shape==="polygon";
    areaTypeInfo.textContent=isPoly
      ? `${tr("areaType")}: ${tr("customPlan")} · ${area.points?.length||0} ${tr("corners")}`
      : `${tr("areaType")}: ${tr("rectangle")}`;
    if(isPoly){const h=document.createElement("div");h.style.cssText="margin-top:3px";
      h.textContent={cs:"Zadáním šířky nebo hloubky se z vlastního půdorysu stane obdélník (Zrušit vrátí původní tvar).",en:"Entering a width or depth turns the custom floor plan into a rectangle (Cancel restores the original shape).",de:"Durch Eingabe von Breite oder Tiefe wird der eigene Grundriss zu einem Rechteck (Abbrechen stellt die ursprüngliche Form wieder her).",fr:"Saisir une largeur ou une profondeur transforme le plan personnalisé en rectangle (Annuler rétablit la forme d’origine)."}[currentLang];areaTypeInfo.append(h);}}
  function liveAreaEdit(e){
    if(area.shape==="polygon"&&(e?.target===modalAreaW||e?.target===modalAreaH)){area.shape="rect";area.points=null;areaTypeText();}/* KROK 74 */
    if(area.shape!=="polygon"){
      area.w=Math.max(100,Number(modalAreaW.value)*10||100);
      area.h=Math.max(100,Number(modalAreaH.value)*10||100);
    }
    area.active=modalAreaActive.checked;
    renderArea();
    render();
  }

  function confirmAreaModal(){
    if(!areaEditOriginal)return;

    const before=areaEditOriginal;
    const changed=JSON.stringify(before.area)!==JSON.stringify(area);

    if(changed)pushUndoSnapshot(before);

    areaEditOriginal=null;
    areaModal.classList.remove("visible");
    render();
  }

  function cancelAreaModal(){
    if(areaEditOriginal)restoreSnapshot(areaEditOriginal);
    areaEditOriginal=null;
    areaModal.classList.remove("visible");
  }


  function snappedDirectionAngle(angle){
    const twoPi=Math.PI*2;
    let a=((angle%twoPi)+twoPi)%twoPi;

    const snapCandidates=[];
    for(let deg=0;deg<360;deg+=45)snapCandidates.push(deg*Math.PI/180);

    let best=a,bestDiff=Infinity;
    for(const c of snapCandidates){
      let d=Math.abs(a-c);
      d=Math.min(d,twoPi-d);
      if(d<bestDiff){bestDiff=d;best=c;}
    }

    // V toleranci z NASTAVENI srovnat na osový / 45° směr.
    return bestDiff<=NASTAVENI.toleranceSmeruStenyStupne*Math.PI/180 ? best : a;
  }

  function angleDeg(a){
    let d=a*180/Math.PI;
    if(d<0)d+=360;
    return Math.round(d*10)/10;
  }

  function directionArrow(deg){
    const d=((deg%360)+360)%360;
    if(d>=337.5 || d<22.5)return "→";
    if(d<67.5)return "↘";
    if(d<112.5)return "↓";
    if(d<157.5)return "↙";
    if(d<202.5)return "←";
    if(d<247.5)return "↖";
    if(d<292.5)return "↑";
    return "↗";
  }

  function renderDraft(){
    draftLayer.innerHTML="";
    if(!drawingArea || !draftPoints.length)return;

    const line=make("polyline",{
      points:draftPoints.map(p=>`${p[0]},${p[1]}`).join(" "),
      class:"draft-line",
      "pointer-events":"none"
    });
    draftLayer.appendChild(line);

    draftPoints.forEach((p,i)=>{
      const c=make("circle",{cx:p[0],cy:p[1],r:15,class:"draft-point","pointer-events":"none"});
      draftLayer.appendChild(c);

      if(i>0){
        const a=draftPoints[i-1],b=p;
        const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
        const t=make("text",{
          x:(a[0]+b[0])/2,
          y:(a[1]+b[1])/2-15,
          class:"draft-label",
          "text-anchor":"middle"
        });
        t.textContent=`${cm(len)} cm`;
        draftLayer.appendChild(t);
      }
    });

    if(tracingRoom){drawHelp.textContent=roomWords()[3];drawCloseBtn.disabled=draftPoints.length<3;drawUndoBtn.disabled=draftPoints.length===0;return;}
    drawCloseBtn.disabled=draftPoints.length<3;
    drawUndoBtn.disabled=draftPoints.length===0;

    if(draftPoints.length===0){
      drawHelp.textContent=tr("drawStartHelp");
    }else{
      drawHelp.textContent=tr("drawDirectionHelp");
    }
  }

  function startAreaDrawing(){
    if(drawingArea)return;

    if(areaModal.classList.contains("visible")){
      areaEditOriginal=null;
      areaModal.classList.remove("visible");
    }

    areaBeforeDraw=snapshot();
    drawingArea=true;
    draftPoints=[];
    pendingDirection=null;

    selectedIds.clear();
    primaryId=null;
    drawPanel.classList.add("visible");
    svg.style.cursor="crosshair";

    renderDraft();
    render();
  }

  function cancelAreaDrawing(){
    const rollback=tracingRoom?areaBeforeDraw:null;tracingRoom=false;
    drawingArea=false;
    draftPoints=[];
    pendingDirection=null;
    areaBeforeDraw=null;
    drawPanel.classList.remove("visible");
    segmentModal.classList.remove("visible");
    svg.style.cursor="grab";
    renderDraft();
    if(rollback)restoreSnapshot(rollback);else render();
  }

  function undoDraftPoint(){
    if(!draftPoints.length)return;
    draftPoints.pop();
    renderDraft();
  }

  function orthogonalClosure(points){
    const pts=points.map(p=>[...p]);if(pts.length<3)return null;
    const first=pts[0],last=pts[pts.length-1],previous=pts[pts.length-2],aligned=(a,b)=>Math.abs(a[0]-b[0])<1e-6||Math.abs(a[1]-b[1])<1e-6;
    if(aligned(first,last))return validRoomOutline(pts)?pts:null;
    const candidates=[[first[0],last[1]],[last[0],first[1]]].filter(p=>!aligned(previous,last)||aligned(previous,p)).sort((a,b)=>Math.hypot(a[0]-last[0],a[1]-last[1])-Math.hypot(b[0]-last[0],b[1]-last[1]));
    for(const p of candidates){const result=pts.slice(0,-1).concat([p]);if(Math.hypot(p[0]-previous[0],p[1]-previous[1])>1e-6&&validRoomOutline(result))return result;}
    // If shifting would collapse the final edge, finish with an orthogonal corner.
    for(const p of [[first[0],last[1]],[last[0],first[1]]]){const result=pts.concat([p]);if(validRoomOutline(result))return result;}
    return null;
  }

  function closeAreaDrawing(){
    if(draftPoints.length<3)return;
    const closed=drawOrthogonal.checked?orthogonalClosure(draftPoints):cloneData(draftPoints);
    if(!closed){showToast(roomWords()[4],5000);return;}
    if(tracingRoom&&!validRoomOutline(closed)){showToast(roomWords()[4],5000);return;}
    tracingRoom=false;
    const before=areaBeforeDraw;
    const pts=closed;
    const bb=polygonBounds(pts);

    area={
      shape:"polygon",
      x:bb.minX,y:bb.minY,w:bb.w,h:bb.h,
      active:area.active,
      points:pts
    };

    if(before)pushUndoSnapshot(before);

    drawingArea=false;
    draftPoints=[];
    pendingDirection=null;
    areaBeforeDraw=null;
    drawPanel.classList.remove("visible");
    segmentModal.classList.remove("visible");
    svg.style.cursor="grab";

    renderDraft();
    renderArea();
    render();
    fitArea();
  }

  function handleAreaDrawPointer(e){
    if(zMeasureMode||xyMeasureMode||supportType)return;
    if(!drawingArea)return;

    e.preventDefault();
    e.stopPropagation();
    if(e.stopImmediatePropagation)e.stopImmediatePropagation();

    const p=point(e);
    if(drawOrthogonal.checked&&draftPoints.length){const last=draftPoints[draftPoints.length-1];if(Math.abs(p.x-last[0])>=Math.abs(p.y-last[1]))p.y=last[1];else p.x=last[0];}
    if(tracingRoom){if(e.button!==0)return;const last=draftPoints[draftPoints.length-1];if(!last||Math.hypot(p.x-last[0],p.y-last[1])>1)draftPoints.push([p.x,p.y]);renderDraft();return;}

    if(draftPoints.length===0){
      draftPoints.push([p.x,p.y]);
      renderDraft();
      return;
    }

    const last=draftPoints[draftPoints.length-1];
    const dx=p.x-last[0],dy=p.y-last[1];
    const approx=Math.hypot(dx,dy);
    if(approx<5)return;

    const angle=drawOrthogonal.checked?Math.round(Math.atan2(dy,dx)/(Math.PI/2))*(Math.PI/2):snappedDirectionAngle(Math.atan2(dy,dx));
    pendingDirection={angle};

    const deg=angleDeg(angle);
    segmentDirection.textContent=`${tr("direction")}: ${directionArrow(deg)} ${deg}°`;
    segmentLength.value=Math.max(1,cm(Math.round(approx/10)*10));
    segmentModal.classList.add("visible");

    setTimeout(()=>{
      segmentLength.focus();
      segmentLength.select();
    },0);
  }

  function confirmSegment(){
    if(!pendingDirection || !draftPoints.length)return;

    const len=Math.max(1,Number(segmentLength.value)*10||1);
    const last=draftPoints[draftPoints.length-1];

    const x=last[0]+Math.cos(pendingDirection.angle)*len;
    const y=last[1]+Math.sin(pendingDirection.angle)*len;

    draftPoints.push([drawOrthogonal.checked&&Math.abs(Math.cos(pendingDirection.angle))<1e-8?last[0]:x,drawOrthogonal.checked&&Math.abs(Math.sin(pendingDirection.angle))<1e-8?last[1]:y]);
    pendingDirection=null;
    segmentModal.classList.remove("visible");
    renderDraft();
  }

  function cancelSegment(){
    pendingDirection=null;
    segmentModal.classList.remove("visible");
  }

  const I18N={
    cs:{
      headerSubtitle:"Konfigurátor základní konstrukce modelového kolejiště I-Track.",
      addPart:"Přidat díl",selectionMove:"Výběr a pohyb",snap:"Přichytávat k rohům a hranám",
      gridUse:"Použít krok rastru",gridStep:"Krok [cm]",manipSelection:"Manipulovat s celým výběrem",
      selectAll:"Vybrat vše",clearSelection:"Zrušit výběr",
      selectionHelp:"Zapnuto: klepnutím přidáváte/ubíráte díly do výběru a tažením nebo otočením manipulujete s celým výběrem. Na PC lze více dílů vybírat také pomocí Shift.<br>Při zapnutém přichytávání se díly i celý výběr chytají nejprve <b>roh na roh</b>, potom hrana na hranu.",
      colorSelection:"Barva výběru",selectedColor:"Barva vybraných dílů",defaultColor:"Výchozí barva",
      summary:"Souhrn",dimensions:"Rozměr",price:"Cena",partCount:"Počet dílů",
      undo:"Zpět",redo:"Dopředu",saveProject:"Uložit",loadProject:"Načíst",fitAll:"Celá sestava",fitArea:"Pracovní plocha",drawArea:"Kreslit půdorys",selected:"Vybráno",
      customPlan:"vlastní půdorys",areaType:"Typ",rectangle:"obdélník",corners:"rohů",
      drawStartHelp:"Klikněte na počáteční bod půdorysu.",drawDirectionHelp:"Klikněte směrem další stěny. Potom zadejte její přesnou délku.",
      drawUndo:"Poslední bod",drawClose:"Uzavřít půdorys",drawCancel:"Zrušit kreslení",direction:"Směr",
      segmentTitle:"Nová stěna",segmentLength:"Délka stěny [cm]",segmentHelp:"Směr určuje místo, na které jste klikli. Vodorovné, svislé a 45° směry se při blízkém kliknutí automaticky srovnají.",segmentCancel:"Zrušit směr",segmentConfirm:"Přidat stěnu",
      projectSaved:"Projekt byl uložen do souboru.",projectLoaded:"Projekt byl načten.",invalidProject:"Tento soubor není platný projekt I-Track.",loadError:"Soubor se nepodařilo načíst.",
      areaTitle:"Uživatelská pracovní plocha",areaWidth:"Šířka [cm]",areaDepth:"Hloubka [cm]",
      areaActive:"<b>Aktivní plocha</b> – kontrolovat přesah dílů",
      areaHelp:"Změny rozměru se ve výkresu zobrazují okamžitě. Aktivní plocha kontroluje přesah dílů. Po deaktivaci zůstane její obrys ve výkresu pouze velmi světlý a kontrola přesahu se vypne.",
      cancel:"Zrušit",confirm:"Potvrdit",active:"AKTIVNÍ",inactive:"NEAKTIVNÍ",areaLabel:"Pracovní plocha",
      warning:"dílů přesahuje vymezenou pracovní plochu",warningOne:"díl přesahuje vymezenou pracovní plochu",
      view3d:"3D náhled",thickness:"výška podle objektu",lang:"Jazyk"
    },
    en:{
      headerSubtitle:"Configurator for the supporting structure of an I-Track model railway layout.",
      addPart:"Add part",selectionMove:"Selection & movement",snap:"Snap to corners and edges",
      gridUse:"Use movement grid",gridStep:"Step [cm]",manipSelection:"Manipulate entire selection",
      selectAll:"Select all",clearSelection:"Clear selection",
      selectionHelp:"Enabled: tap parts to add/remove them from the selection, then drag or rotate the entire selection. On PC you can also use Shift.<br>With snapping enabled, parts and whole selections snap <b>corner to corner</b> first, then edge to edge.",
      colorSelection:"Selection color",selectedColor:"Selected parts color",defaultColor:"Default color",
      summary:"Summary",dimensions:"Size",price:"Price",partCount:"Parts",
      undo:"Undo",redo:"Redo",saveProject:"Save",loadProject:"Load",fitAll:"Whole layout",fitArea:"Work area",drawArea:"Draw floor plan",selected:"Selected",
      customPlan:"custom floor plan",areaType:"Type",rectangle:"rectangle",corners:"corners",
      drawStartHelp:"Click the starting point of the floor plan.",drawDirectionHelp:"Click in the direction of the next wall, then enter its exact length.",
      drawUndo:"Last point",drawClose:"Close floor plan",drawCancel:"Cancel drawing",direction:"Direction",
      segmentTitle:"New wall",segmentLength:"Wall length [cm]",segmentHelp:"The direction is defined by where you clicked. Horizontal, vertical and 45° directions snap precisely when clicked nearby.",segmentCancel:"Cancel direction",segmentConfirm:"Add wall",
      projectSaved:"Project saved to file.",projectLoaded:"Project loaded.",invalidProject:"This file is not a valid I-Track project.",loadError:"The file could not be loaded.",
      areaTitle:"User work area",areaWidth:"Width [cm]",areaDepth:"Depth [cm]",
      areaActive:"<b>Active area</b> – check parts outside the boundary",
      areaHelp:"Dimension changes are shown immediately. An active area checks for overhang. When inactive, its outline remains only very faint and overhang checking is disabled.",
      cancel:"Cancel",confirm:"Confirm",active:"ACTIVE",inactive:"INACTIVE",areaLabel:"Work area",
      warning:"parts extend beyond the work area",warningOne:"part extends beyond the work area",
      view3d:"3D preview",thickness:"height per object",lang:"Language"
    },
    de:{
      headerSubtitle:"Konfigurator für die Grundkonstruktion einer I-Track-Modellbahnanlage.",
      addPart:"Teil hinzufügen",selectionMove:"Auswahl & Bewegung",snap:"An Ecken und Kanten einrasten",
      gridUse:"Bewegungsraster verwenden",gridStep:"Schritt [cm]",manipSelection:"Gesamte Auswahl bewegen",
      selectAll:"Alles auswählen",clearSelection:"Auswahl aufheben",
      selectionHelp:"Aktiv: Teile antippen, um sie zur Auswahl hinzuzufügen oder daraus zu entfernen; anschließend die gesamte Auswahl verschieben oder drehen. Am PC funktioniert zusätzlich Shift.<br>Beim Einrasten werden Teile und die gesamte Auswahl zuerst <b>Ecke an Ecke</b>, danach Kante an Kante ausgerichtet.",
      colorSelection:"Farbe der Auswahl",selectedColor:"Farbe ausgewählter Teile",defaultColor:"Standardfarbe",
      summary:"Übersicht",dimensions:"Abmessung",price:"Preis",partCount:"Teile",
      undo:"Rückgängig",redo:"Wiederholen",saveProject:"Speichern",loadProject:"Laden",fitAll:"Gesamte Anlage",fitArea:"Arbeitsfläche",drawArea:"Grundriss zeichnen",selected:"Ausgewählt",
      customPlan:"eigener Grundriss",areaType:"Typ",rectangle:"Rechteck",corners:"Ecken",
      drawStartHelp:"Klicken Sie auf den Startpunkt des Grundrisses.",drawDirectionHelp:"Klicken Sie in Richtung der nächsten Wand und geben Sie anschließend ihre genaue Länge ein.",
      drawUndo:"Letzter Punkt",drawClose:"Grundriss schließen",drawCancel:"Zeichnen abbrechen",direction:"Richtung",
      segmentTitle:"Neue Wand",segmentLength:"Wandlänge [cm]",segmentHelp:"Die Richtung wird durch den Klick bestimmt. Horizontale, vertikale und 45°-Richtungen werden bei nahem Klick exakt ausgerichtet.",segmentCancel:"Richtung abbrechen",segmentConfirm:"Wand hinzufügen",
      projectSaved:"Projekt wurde als Datei gespeichert.",projectLoaded:"Projekt wurde geladen.",invalidProject:"Diese Datei ist kein gültiges I-Track-Projekt.",loadError:"Die Datei konnte nicht geladen werden.",
      areaTitle:"Benutzer-Arbeitsfläche",areaWidth:"Breite [cm]",areaDepth:"Tiefe [cm]",
      areaActive:"<b>Aktive Fläche</b> – Überstand der Teile prüfen",
      areaHelp:"Änderungen der Abmessungen werden sofort angezeigt. Eine aktive Fläche prüft Überstände. Bei deaktivierter Fläche bleibt der Umriss nur sehr schwach sichtbar und die Überstandsprüfung ist ausgeschaltet.",
      cancel:"Abbrechen",confirm:"Bestätigen",active:"AKTIV",inactive:"INAKTIV",areaLabel:"Arbeitsfläche",
      warning:"Teile überschreiten die Arbeitsfläche",warningOne:"Teil überschreitet die Arbeitsfläche",
      view3d:"3D-Vorschau",thickness:"Höhe je Objekt",lang:"Sprache"
    },
    fr:{
      headerSubtitle:"Configurateur de la structure de base d’un réseau ferroviaire miniature I-Track.",
      addPart:"Ajouter une pièce",selectionMove:"Sélection & déplacement",snap:"Accrocher aux coins et aux bords",
      gridUse:"Utiliser le pas de déplacement",gridStep:"Pas [cm]",manipSelection:"Manipuler toute la sélection",
      selectAll:"Tout sélectionner",clearSelection:"Effacer la sélection",
      selectionHelp:"Activé : touchez les pièces pour les ajouter ou les retirer de la sélection, puis déplacez ou faites pivoter toute la sélection. Sur PC, Shift fonctionne également.<br>Avec l’accrochage activé, les pièces et la sélection entière s’alignent d’abord <b>coin à coin</b>, puis bord à bord.",
      colorSelection:"Couleur de la sélection",selectedColor:"Couleur des pièces sélectionnées",defaultColor:"Couleur par défaut",
      summary:"Résumé",dimensions:"Dimensions",price:"Prix",partCount:"Pièces",
      undo:"Annuler",redo:"Rétablir",saveProject:"Enregistrer",loadProject:"Charger",fitAll:"Ensemble complet",fitArea:"Zone de travail",drawArea:"Dessiner le plan",selected:"Sélectionnés",
      customPlan:"plan personnalisé",areaType:"Type",rectangle:"rectangle",corners:"angles",
      drawStartHelp:"Cliquez sur le point de départ du plan.",drawDirectionHelp:"Cliquez dans la direction du mur suivant, puis saisissez sa longueur exacte.",
      drawUndo:"Dernier point",drawClose:"Fermer le plan",drawCancel:"Annuler le dessin",direction:"Direction",
      segmentTitle:"Nouveau mur",segmentLength:"Longueur du mur [cm]",segmentHelp:"La direction est définie par le clic. Les directions horizontales, verticales et à 45° sont alignées automatiquement si le clic est proche.",segmentCancel:"Annuler la direction",segmentConfirm:"Ajouter le mur",
      projectSaved:"Le projet a été enregistré dans un fichier.",projectLoaded:"Projet chargé.",invalidProject:"Ce fichier n’est pas un projet I-Track valide.",loadError:"Impossible de charger le fichier.",
      areaTitle:"Zone de travail utilisateur",areaWidth:"Largeur [cm]",areaDepth:"Profondeur [cm]",
      areaActive:"<b>Zone active</b> – contrôler les pièces hors limites",
      areaHelp:"Les changements de dimensions sont affichés immédiatement. Une zone active contrôle les dépassements. Lorsqu’elle est inactive, son contour reste très discret et le contrôle des dépassements est désactivé.",
      cancel:"Annuler",confirm:"Confirmer",active:"ACTIVE",inactive:"INACTIVE",areaLabel:"Zone de travail",
      warning:"pièces dépassent la zone de travail",warningOne:"pièce dépasse la zone de travail",
      view3d:"Aperçu 3D",thickness:"hauteur par objet",lang:"Langue"
    }
  };

  const EXTRA_I18N={"cs": {"boardsLabel": "Základní desky", "basesLabel": "Rámy", "otherLabel": "Ostatní díly", "layersLabel": "Vrstvy", "selectedObject": "Vybraný objekt", "layerLabel": "Vrstva", "baseZLabel": "Výška spodní plochy Z [cm]", "group": "Seskupit", "ungroup": "Rozdělit skupinu", "importDb": "Načíst databázi I-Track", "exportList": "Export seznamu dílů I-Track", "ne": "Severovýchod", "se": "Jihovýchod", "sw": "Jihozápad", "nw": "Severozápad", "baseLayer": "rámy", "level1": "úroveň 1", "level2": "úroveň 2", "level3": "úroveň 3", "activeShort": "Akt.", "visibleShort": "Zob.", "lockedShort": "Zám.", "opacityShort": "Průh. %", "activeTitle": "Aktivní hladina pro nové objekty", "visibleTitle": "Zobrazit hladinu", "lockedTitle": "Zamknout hladinu", "opacityTitle": "Průhlednost 0–100 %", "groupHint": "Více objektů vyberte tažením na prázdné ploše nebo pomocí Shift + kliknutí.", "groupDetails": "Vybráno {n} objektů · skupina se přesouvá a otáčí společně (včetně skrytých členů; zamčené členy se nepohybují).", "objectHeight": "Výška objektu", "topSurface": "Horní plocha", "selectObject": "Vyberte objekt ve výkresu.", "total": "Celkem", "unknownPrices": " + některé ceny neuvedeny", "defaultCatalog": "Výchozí testovací katalog · rozměry v cm", "catalogLoaded": "Katalog načten: {n} dílů", "catalogReplaced": " · původní katalog a sestava odstraněny.", "duplicateWarning": " Pozor: opakovaná katalogová čísla: {codes}. Zkontrolujte CSV; export sčítá kusy podle katalogového čísla.", "duplicateToast": "Načteno. Zkontrolujte duplicitní čísla: {codes}", "loadedToast": "Nový katalog načten, sestava vyprázdněna.", "invalidCatalog": "Neplatný katalog v projektu.", "lockedActive": "Aktivní hladina je zamčená. Odemkněte ji nebo vyberte jinou.", "csvQuotes": "Neuzavřené uvozovky v CSV.", "csvColumns": "Řádek {n}: očekáváno 9 nebo 10 údajů.", "csvIdentity": "Chybějící katalogové číslo / název na řádku {n}.", "csvValues": "Neplatný typ, tvar, rozměr nebo cena na řádku {n}.", "csvEmpty": "Katalog je prázdný.", "show3D": "Zobrazit 3D", "scrollX": "Vodorovný posun pracovní plochy", "scrollY": "Svislý posun pracovní plochy", "copy": "Kopírovat", "delete": "Smazat", "rotate": "Otočit", "budgetLabel": "Vlastní rozpočet", "budgetNone": "Bez limitu", "budgetOver": "Rozpočet překročen o {amount}.", "budgetRemaining": "Zbývá {amount}.", "budgetUnknown": "Některé ceny chybí; porovnává se pouze známá část ceny."}, "en": {"boardsLabel": "Baseboards", "basesLabel": "Base frames", "otherLabel": "Other parts", "layersLabel": "Layers", "selectedObject": "Selected object", "layerLabel": "Layer", "baseZLabel": "Base elevation Z [cm]", "group": "Group", "ungroup": "Ungroup", "importDb": "Load I-Track database", "exportList": "Export I-Track parts list", "ne": "Northeast", "se": "Southeast", "sw": "Southwest", "nw": "Northwest", "baseLayer": "base frames", "level1": "level 1", "level2": "level 2", "level3": "level 3", "activeShort": "Act.", "visibleShort": "Show", "lockedShort": "Lock", "opacityShort": "Trans. %", "activeTitle": "Active layer for new objects", "visibleTitle": "Show layer", "lockedTitle": "Lock layer", "opacityTitle": "Transparency 0–100%", "groupHint": "Select multiple objects by dragging on empty space or using Shift + click.", "groupDetails": "{n} objects selected · groups move and rotate together (including hidden members; locked members stay fixed).", "objectHeight": "Object height", "topSurface": "Top surface", "selectObject": "Select an object in the workspace.", "total": "Total", "unknownPrices": " + some prices missing", "defaultCatalog": "Default test catalog · dimensions in cm", "catalogLoaded": "Catalog loaded: {n} parts", "catalogReplaced": " · previous catalog and layout cleared.", "duplicateWarning": " Warning: duplicate catalog numbers: {codes}. Check the CSV; export combines quantities by catalog number.", "duplicateToast": "Loaded. Check duplicate numbers: {codes}", "loadedToast": "New catalog loaded; layout cleared.", "invalidCatalog": "Invalid catalog in project.", "lockedActive": "The active layer is locked. Unlock it or select another layer.", "csvQuotes": "Unclosed quotation marks in CSV.", "csvColumns": "Row {n}: expected 9 or 10 fields.", "csvIdentity": "Missing catalog number / name in row {n}.", "csvValues": "Invalid category, shape, dimension or price in row {n}.", "csvEmpty": "The catalog is empty.", "show3D": "Show 3D", "scrollX": "Horizontal workspace scroll", "scrollY": "Vertical workspace scroll", "copy": "Copy", "delete": "Delete", "rotate": "Rotate", "budgetLabel": "Your budget", "budgetNone": "No limit", "budgetOver": "Budget exceeded by {amount}.", "budgetRemaining": "Remaining: {amount}.", "budgetUnknown": "Some prices are missing; only the known subtotal is compared."}, "de": {"boardsLabel": "Basisplatten", "basesLabel": "Unterbauten", "otherLabel": "Sonstige Teile", "layersLabel": "Ebenen", "selectedObject": "Ausgewähltes Objekt", "layerLabel": "Ebene", "baseZLabel": "Unterkante Z [cm]", "group": "Gruppieren", "ungroup": "Gruppe auflösen", "importDb": "I-Track-Datenbank laden", "exportList": "I-Track-Teileliste exportieren", "ne": "Nordost", "se": "Südost", "sw": "Südwest", "nw": "Nordwest", "baseLayer": "Unterbauten", "level1": "Ebene 1", "level2": "Ebene 2", "level3": "Ebene 3", "activeShort": "Akt.", "visibleShort": "Sicht.", "lockedShort": "Sperr.", "opacityShort": "Trans. %", "activeTitle": "Aktive Ebene für neue Objekte", "visibleTitle": "Ebene anzeigen", "lockedTitle": "Ebene sperren", "opacityTitle": "Transparenz 0–100 %", "groupHint": "Mehrere Objekte durch Ziehen auf einer freien Fläche oder mit Shift + Klick auswählen.", "groupDetails": "{n} Objekte ausgewählt · Gruppen werden gemeinsam verschoben und gedreht (auch ausgeblendete Teile; gesperrte Teile bleiben unverändert).", "objectHeight": "Objekthöhe", "topSurface": "Oberkante", "selectObject": "Wählen Sie ein Objekt auf der Arbeitsfläche.", "total": "Gesamt", "unknownPrices": " + einige Preise fehlen", "defaultCatalog": "Standard-Testkatalog · Maße in cm", "catalogLoaded": "Katalog geladen: {n} Teile", "catalogReplaced": " · bisheriger Katalog und Aufbau gelöscht.", "duplicateWarning": " Achtung: doppelte Artikelnummern: {codes}. Prüfen Sie die CSV-Datei; der Export summiert Mengen je Artikelnummer.", "duplicateToast": "Geladen. Doppelte Artikelnummern prüfen: {codes}", "loadedToast": "Neuer Katalog geladen; Aufbau gelöscht.", "invalidCatalog": "Ungültiger Katalog im Projekt.", "lockedActive": "Die aktive Ebene ist gesperrt. Entsperren Sie sie oder wählen Sie eine andere.", "csvQuotes": "Nicht geschlossene Anführungszeichen in CSV.", "csvColumns": "Zeile {n}: 9 oder 10 Felder erwartet.", "csvIdentity": "Artikelnummer / Name fehlt in Zeile {n}.", "csvValues": "Ungültiger Typ, Form, Abmessung oder Preis in Zeile {n}.", "csvEmpty": "Der Katalog ist leer.", "show3D": "3D anzeigen", "scrollX": "Arbeitsfläche horizontal verschieben", "scrollY": "Arbeitsfläche vertikal verschieben", "copy": "Kopieren", "delete": "Löschen", "rotate": "Drehen", "budgetLabel": "Eigenes Budget", "budgetNone": "Kein Limit", "budgetOver": "Budget um {amount} überschritten.", "budgetRemaining": "Verbleibend: {amount}.", "budgetUnknown": "Einige Preise fehlen; nur die bekannte Zwischensumme wird verglichen."}, "fr": {"boardsLabel": "Modules de base", "basesLabel": "Piètements en bois", "otherLabel": "Autres pièces", "layersLabel": "Calques", "selectedObject": "Objet sélectionné", "layerLabel": "Calque", "baseZLabel": "Altitude de la base Z [cm]", "group": "Grouper", "ungroup": "Dissocier", "importDb": "Charger la base I-Track", "exportList": "Exporter la liste des pièces I-Track", "ne": "Nord-est", "se": "Sud-est", "sw": "Sud-ouest", "nw": "Nord-ouest", "baseLayer": "piètements en bois", "level1": "niveau 1", "level2": "niveau 2", "level3": "niveau 3", "activeShort": "Act.", "visibleShort": "Vis.", "lockedShort": "Verr.", "opacityShort": "Trans. %", "activeTitle": "Calque actif pour les nouveaux objets", "visibleTitle": "Afficher le calque", "lockedTitle": "Verrouiller le calque", "opacityTitle": "Transparence 0–100 %", "groupHint": "Sélectionnez plusieurs objets en faisant glisser sur une zone vide ou avec Maj + clic.", "groupDetails": "{n} objets sélectionnés · les groupes se déplacent et pivotent ensemble (y compris les éléments masqués ; les éléments verrouillés restent fixes).", "objectHeight": "Hauteur de l’objet", "topSurface": "Surface supérieure", "selectObject": "Sélectionnez un objet dans la zone de travail.", "total": "Total", "unknownPrices": " + certains prix manquent", "defaultCatalog": "Catalogue de test par défaut · dimensions en cm", "catalogLoaded": "Catalogue chargé : {n} pièces", "catalogReplaced": " · ancien catalogue et assemblage supprimés.", "duplicateWarning": " Attention : références en double : {codes}. Vérifiez le CSV ; l’export additionne les quantités par référence.", "duplicateToast": "Chargé. Vérifiez les références en double : {codes}", "loadedToast": "Nouveau catalogue chargé ; assemblage effacé.", "invalidCatalog": "Catalogue invalide dans le projet.", "lockedActive": "Le calque actif est verrouillé. Déverrouillez-le ou sélectionnez-en un autre.", "csvQuotes": "Guillemets non fermés dans le CSV.", "csvColumns": "Ligne {n} : 9 ou 10 champs attendus.", "csvIdentity": "Référence / nom manquant à la ligne {n}.", "csvValues": "Type, forme, dimension ou prix invalide à la ligne {n}.", "csvEmpty": "Le catalogue est vide.", "show3D": "Afficher la 3D", "scrollX": "Défilement horizontal de la zone de travail", "scrollY": "Défilement vertical de la zone de travail", "copy": "Copier", "delete": "Supprimer", "rotate": "Pivoter", "budgetLabel": "Votre budget", "budgetNone": "Sans limite", "budgetOver": "Budget dépassé de {amount}.", "budgetRemaining": "Reste : {amount}.", "budgetUnknown": "Certains prix manquent ; seul le sous-total connu est comparé."}};
  Object.keys(EXTRA_I18N).forEach(lang=>Object.assign(I18N[lang],EXTRA_I18N[lang]));
  const layerName=l=>l.customName?l.name:l.kind==="track"||l.id>7?kbT(l.name):kbLayerNameStd(l);
  const kbLayerNameStd=l=>l.id===5?({cs:"místnost",en:"room",de:"Raum",fr:"pièce"}[currentLang]):l.id===4?({cs:"plán",en:"plan",de:"Gleisplan",fr:"plan"}[currentLang]):tr(["baseLayer","level1","level2","level3"][l.id]);
  const msg=(key,values={})=>tr(key).replace(/\{(\w+)\}/g,(match,k)=>String(values[k]??match));
  const CSV_I18N={"cs": {"csvColumns": "Řádek {n}: počet údajů neodpovídá hlavičce nebo formátu (9–10 / 12–13 sloupců).", "csvHeader": "Neplatná hlavička CSV: chybějící nebo opakované názvy povinných sloupců."}, "en": {"csvColumns": "Row {n}: field count does not match the header or format (9–10 / 12–13 columns).", "csvHeader": "Invalid CSV header: missing or duplicate required column names."}, "de": {"csvColumns": "Zeile {n}: Feldanzahl passt nicht zur Kopfzeile oder zum Format (9–10 / 12–13 Spalten).", "csvHeader": "Ungültige CSV-Kopfzeile: Pflichtspalten fehlen oder Spaltennamen sind doppelt."}, "fr": {"csvColumns": "Ligne {n} : le nombre de champs ne correspond pas à l’en-tête ou au format (9–10 / 12–13 colonnes).", "csvHeader": "En-tête CSV invalide : colonnes obligatoires manquantes ou noms de colonnes en double."}};Object.entries(CSV_I18N).forEach(([lang,values])=>Object.assign(I18N[lang],values));
  const PROJECT_I18N={"cs": {"catalogReplaced": " · databáze nahrazena, sestava zachována.", "loadedToast": "Nová databáze načtena; sestava zachována.", "dbmissing": "V databázi chybí díly: {codes}. Jejich pozice a rozměry zůstávají v projektu; ceny nejsou dostupné.", "dbchanged": "Změněné rozměry nebo typ dílů: {codes}. Projekt zachovává původní geometrii.", "dbambiguous": "Nejednoznačné katalogové číslo: {codes}. Zkontrolujte duplicitní záznamy databáze."}, "en": {"catalogReplaced": " · database replaced; layout preserved.", "loadedToast": "New database loaded; layout preserved.", "dbmissing": "Parts missing from the database: {codes}. Their positions and dimensions remain in the project; prices are unavailable.", "dbchanged": "Changed dimensions or categories: {codes}. Original project geometry is preserved.", "dbambiguous": "Ambiguous catalog numbers: {codes}. Check duplicate database entries."}, "de": {"catalogReplaced": " · Datenbank ersetzt; Aufbau bleibt erhalten.", "loadedToast": "Neue Datenbank geladen; Aufbau bleibt erhalten.", "dbmissing": "Teile fehlen in der Datenbank: {codes}. Positionen und Maße bleiben im Projekt erhalten; Preise sind nicht verfügbar.", "dbchanged": "Geänderte Maße oder Typen: {codes}. Die ursprüngliche Projektgeometrie bleibt erhalten.", "dbambiguous": "Mehrdeutige Artikelnummern: {codes}. Doppelte Datenbankeinträge prüfen."}, "fr": {"catalogReplaced": " · base remplacée ; assemblage conservé.", "loadedToast": "Nouvelle base chargée ; assemblage conservé.", "dbmissing": "Pièces absentes de la base : {codes}. Leurs positions et dimensions restent dans le projet ; prix indisponibles.", "dbchanged": "Dimensions ou types modifiés : {codes}. La géométrie initiale du projet est conservée.", "dbambiguous": "Références ambiguës : {codes}. Vérifiez les doublons dans la base."}};Object.entries(PROJECT_I18N).forEach(([lang,values])=>Object.assign(I18N[lang],values));
  const NEW_PROJECT_I18N={
    cs:{newProject:"Nový projekt",projectNameLabel:"Název projektu",untitledProject:"Nový projekt",saveBeforeNew:"Chcete aktuální projekt uložit?",newProjectDetail:"Nový projekt vymaže sestavu a půdorys. Načtená databáze dílů zůstane k dispozici.",newYes:"Ano",newNo:"Ne",newCancel:"Zrušit",saveFailed:"Uložení se nezdařilo. Aktuální projekt zůstal zachován."},
    en:{newProject:"New project",projectNameLabel:"Project name",untitledProject:"New project",saveBeforeNew:"Would you like to save the current project?",newProjectDetail:"The new project clears the layout and floor plan. The loaded parts database remains available.",newYes:"Yes",newNo:"No",newCancel:"Cancel",saveFailed:"Saving failed. The current project has been preserved."},
    de:{newProject:"Neues Projekt",projectNameLabel:"Projektname",untitledProject:"Neues Projekt",saveBeforeNew:"Möchten Sie das aktuelle Projekt speichern?",newProjectDetail:"Das neue Projekt löscht die Anlage und den Grundriss. Die geladene Teiledatenbank bleibt verfügbar.",newYes:"Ja",newNo:"Nein",newCancel:"Abbrechen",saveFailed:"Speichern fehlgeschlagen. Das aktuelle Projekt bleibt erhalten."},
    fr:{newProject:"Nouveau projet",projectNameLabel:"Nom du projet",untitledProject:"Nouveau projet",saveBeforeNew:"Voulez-vous enregistrer le projet actuel ?",newProjectDetail:"Le nouveau projet efface l’assemblage et le plan. La base de données de pièces chargée reste disponible.",newYes:"Oui",newNo:"Non",newCancel:"Annuler",saveFailed:"Échec de l’enregistrement. Le projet actuel a été conservé."}
  };
  Object.entries(NEW_PROJECT_I18N).forEach(([lang,dict])=>Object.assign(I18N[lang],dict));
  const LOAD_DB_I18N={"cs": "Načti databázi dílů I-Track", "de": "I-Track-Teiledatenbank laden", "en": "Load the I-Track parts database", "fr": "Chargez la base de données des pièces I-Track"};Object.entries(LOAD_DB_I18N).forEach(([lang,text])=>I18N[lang].loadDatabase=text);
  function loadLanguage(){
    try{return localStorage.getItem("itrack_lang") || "cs";}catch(e){return "cs";}
  }
  function saveLanguage(lang){
    try{localStorage.setItem("itrack_lang",lang);}catch(e){}
  }
  let currentLang=loadLanguage();
  if(!I18N[currentLang])currentLang="cs";

  function tr(k){ return I18N[currentLang][k] ?? I18N.cs[k] ?? k; }
  function setText(id,key,htmlMode=false){
    const el=document.getElementById(id);
    if(!el)return;
    if(htmlMode)el.innerHTML=tr(key); else el.textContent=tr(key);
  }

  function languageCurrency(){return currentLang==="cs"?"CZK":"EUR";}
  const STATIC_LABELS={
    cs:{price:"Kliknutím načíst ceník CSV",orbit:"Otočný 3D pohled sestavy",axon:"3D náhled",view:"Axonometrický pohled",angle:"Absolutní natočení Rondely [°]",angleAria:"Absolutní natočení Rondely ve stupních",lang:"Jazyk",modules:"Moduly I-Track",perf:"Výkon"},
    en:{price:"Click to load a price list (CSV)",orbit:"Rotatable 3D view of the layout",axon:"3D preview",view:"Axonometric view",angle:"Absolute Rondela rotation [°]",angleAria:"Absolute Rondela rotation in degrees",lang:"Language",modules:"I-Track modules",perf:"Performance"},
    de:{price:"Klicken, um eine Preisliste (CSV) zu laden",orbit:"Drehbare 3D-Ansicht der Anlage",axon:"3D-Vorschau",view:"Axonometrische Ansicht",angle:"Absolute Drehung der Rondela [°]",angleAria:"Absolute Drehung der Rondela in Grad",lang:"Sprache",modules:"I-Track-Module",perf:"Leistung"},
    fr:{price:"Cliquer pour charger un tarif (CSV)",orbit:"Vue 3D orientable de l’ensemble",axon:"Aperçu 3D",view:"Vue axonométrique",angle:"Rotation absolue de la Rondela [°]",angleAria:"Rotation absolue de la Rondela en degrés",lang:"Langue",modules:"Modules I-Track",perf:"Performances"}
  };
  function staticLabel(key){return (STATIC_LABELS[currentLang]||STATIC_LABELS.cs)[key];}
  function localizeStaticLabels(){
    const set=(el,attrs)=>{if(el)for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);};
    set(document.getElementById("priceStatus"),{title:staticLabel("price")});
    set(document.getElementById("orbitCanvas"),{"aria-label":staticLabel("orbit")});
    set(document.getElementById("axonStrip"),{"aria-label":staticLabel("axon")});
    ["preview","preview1","preview2","preview3"].forEach((id,i)=>set(document.getElementById(id),{"aria-label":staticLabel("view")+" "+(i+1)}));
    set(langSelect,{"aria-label":staticLabel("lang")});
    set(paletteGrip,{title:gripLabels[currentLang],"aria-label":gripLabels[currentLang]});
    set(document.querySelector(".itrack-module-nav"),{"aria-label":staticLabel("modules")});
    if(typeof rondelaAngle!=="undefined")set(rondelaAngle,{title:staticLabel("angle"),"aria-label":staticLabel("angleAria")});
    if(typeof enableCatalogManualFallback==="function")enableCatalogManualFallback();
    document.dispatchEvent(new CustomEvent("itrack-language",{detail:currentLang}));
  }
  function applyLanguage(){
    if(toast.classList.contains("visible")){if(toastSource)toast.textContent=toastSource();else toast.classList.remove("visible");}
    connectionWarningUntil=0;
    syncTransferLanguage();
    localizeStaticLabels();
    syncBudgetControls();
    document.documentElement.lang=currentLang;
    axesIndicator.hidden=main3D;
    updateOrbitLabels();
    renderSwapControl();
    renderUnsupportedHighlight();
    document.getElementById("exportParts").textContent=billWords()[0];if(typeof kbPrintLang==="function")kbPrintLang(); // KROK 21
    if(typeof kbAlignZLang==="function")kbAlignZLang(); // KROK 23
    if(typeof kbNotesLang==="function")kbNotesLang(); // KROK 24
    if(window.kbZqLang)window.kbZqLang(); // KROK 26
    if(window.kbAxLang)window.kbAxLang(); // KROK 34
    document.getElementById("projectNameInput").placeholder=tr("untitledProject");{const np=document.getElementById("newProjectBtn");np.title=tr("newProject");np.setAttribute("aria-label",tr("newProject"));}
    document.getElementById("projectNameInput").setAttribute("aria-label",tr("projectNameLabel"));
    document.querySelectorAll("[data-i18n]").forEach(el=>el.textContent=tr(el.dataset.i18n));
    [["toggle3D","show3D"],["scrollX","scrollX"],["scrollY","scrollY"],["addBase","addPart"]].forEach(([id,key])=>{const el=document.getElementById(id);el.title=tr(key);el.setAttribute("aria-label",tr(key));});
    document.getElementById("budgetAmount").placeholder=tr("budgetNone");
    arrangePartLabels();
    renderUnsupportedHighlight();
    updateWarning();
    const supportButton=document.getElementById("supportBoardBtn");supportButton.textContent=supportWords()[0];supportButton.style.background=supportType?"#000":"#fff";supportButton.style.color=supportType?"#fff":"#000";joinBtnSync();
    updateCatalogStatus();
    updateCatalogMismatch();
    setText("headerSubtitle","headerSubtitle");
    setText("lblAddPart","addPart");
    setText("lblSelectionMove","selectionMove");
    setText("lblSnap","snap");
    setText("lblGridUse","gridUse");
    setText("lblGridStep","gridStep");
    setText("lblManipSelection","manipSelection");
    setText("lblSelectAll","selectAll");
    setText("lblClearSelection","clearSelection");
    document.getElementById("lblManipSelection").title=tr("selectionHelp").replace(/<br\s*\/?\s*>/gi,"\n").replace(/<[^>]*>/g,"");
    setText("lblColorSelection","colorSelection");
    setText("lblSelectedColor","selectedColor");
    setText("lblDefaultColor","defaultColor");
    setText("lblSummary","summary");
    setText("lblDimensions","dimensions");
    setText("lblPrice","price");
    setText("lblPartCount","partCount");
    setText("lblSaveProject","saveProject");
    setText("lblLoadProject","loadProject");
    setText("lblFitAll","fitAll");
    setText("lblFitArea","fitArea");
    setText("lblAreaTitle","areaTitle");
    setText("lblAreaWidth","areaWidth");
    setText("lblAreaDepth","areaDepth");
    setText("lblAreaActive","areaActive",true);
    setText("areaHelp","areaHelp");
    setText("lblCancel","cancel");
    setText("lblConfirm","confirm");
    areaDrawFromModal.textContent="✎ "+tr("drawArea");
    document.getElementById("drawOrthogonalLabel").textContent={cs:"Kreslit pravoúhle",en:"Draw orthogonally",de:"Rechtwinklig zeichnen",fr:"Tracer à angle droit"}[currentLang];
    drawUndoBtn.textContent="↶ "+tr("drawUndo");
    drawCloseBtn.textContent=tr("drawClose");
    drawCancelBtn.textContent=tr("drawCancel");
    document.getElementById("lblSegmentTitle").textContent=tr("segmentTitle");
    document.getElementById("lblSegmentLength").textContent=tr("segmentLength");
    document.getElementById("segmentHelp").textContent=tr("segmentHelp");
    document.getElementById("lblSegmentCancel").textContent=tr("segmentCancel");
    document.getElementById("lblSegmentConfirm").textContent=tr("segmentConfirm");
    if(drawingArea)renderDraft();
    setText("lbl3D","view3d");
    setText("lblThickness","thickness");

    undoBtn.title=tr("undo");undoBtn.setAttribute("aria-label",tr("undo"));
    redoBtn.title=tr("redo");redoBtn.setAttribute("aria-label",tr("redo"));
    saveProjectBtn.title=tr("saveProject");saveProjectBtn.setAttribute("aria-label",tr("saveProject"));
    loadProjectBtn.title=tr("loadProject");loadProjectBtn.setAttribute("aria-label",tr("loadProject"));
    fitBtn.title=tr("fitAll");fitBtn.setAttribute("aria-label",tr("fitAll"));
    fitAreaBtn.title=tr("fitArea");fitAreaBtn.setAttribute("aria-label",tr("fitArea"));
    addProductBtn.title=tr("addPart");addProductBtn.setAttribute("aria-label",tr("addPart"));
    langSelect.parentElement.title=tr("lang");
    langSelect.value=currentLang;
    renderArea();
    render();
  }

  function formatCZK(v){ return new Intl.NumberFormat({cs:"cs-CZ",en:"en-GB",de:"de-DE",fr:"fr-FR"}[currentLang]).format(v)+" Kč"; }
  function formatEUR(v){ return new Intl.NumberFormat({cs:"cs-CZ",en:"en-GB",de:"de-DE",fr:"fr-FR"}[currentLang]).format(v)+" €"; }

  function updateSummary(){
    syncPriceControls();
    document.getElementById("exportAssemblyBtn").disabled=!selectedIds.size;
    if(typeof toolsBindings!=="undefined")syncEditTools();
    const bb=totalBBox();
    overall.textContent=bb?`${cm(bb.w)} × ${cm(bb.h)} cm`:"0 × 0 cm";
    count.textContent=boards.length;

    const bill=buildPartsBill(),czk=bill.totalCZK,eur=bill.totalEUR;
    totalPriceCzk.hidden=currentLang!=="cs";totalPriceEur.hidden=currentLang==="cs";
    totalPriceCzk.textContent=formatCZK(czk)+(bill.missingCZK?tr("unknownPrices"):"");
    totalPriceEur.textContent=formatEUR(eur)+(bill.missingEUR?tr("unknownPrices"):"");
    updateBudgetStatus(czk,eur);

    selectionReadout.textContent=`${tr("selected")}: ${selectedIds.size+(window.ITrackBridge?ITrackBridge.selCount():0)}`;
  }

  let workspaceCollisionCount=0,swapWarningUntil=0,swapWarningTimer,swapWarningKind="swap";
  function showSwapWarning(kind="swap"){
    swapWarningKind=kind;
    clearTimeout(swapWarningTimer);swapWarningUntil=Date.now()+NASTAVENI.dobaVarovaniMs;updateWarning();
    swapWarningTimer=setTimeout(()=>{swapWarningUntil=0;updateWarning();},NASTAVENI.dobaVarovaniMs);
  }
  function swapWarningText(){if(swapWarningKind==="move")return {
    cs:"Při změně pozice základní desky není kontrolována správnost rozmístění sloupků, pokud jsou k podepření základní desky použity.",
    en:"When changing a baseboard’s position, the positioning of any struts used to support it is not checked.",
    de:"Beim Ändern der Position einer Basisplatte wird die korrekte Anordnung der Stützen, sofern sie die Basisplatte unterstützen, nicht geprüft.",
    fr:"Lors du changement de position d’un module de base, la disposition des colonnes utilisées pour la soutenir n’est pas vérifiée."
  }[currentLang];return {
    cs:"Při záměně základní desky není kontrolována správnost rozmístění sloupků, pokud jsou k podepření základní desky použity.",
    en:"When replacing a baseboard, the positioning of any struts used to support it is not checked.",
    de:"Beim Ersetzen einer Basisplatte wird die korrekte Anordnung der Stützen, sofern sie die Basisplatte unterstützen, nicht geprüft.",
    fr:"Lors du remplacement d’un module de base, la disposition des colonnes utilisées pour la soutenir n’est pas vérifiée."
  }[currentLang];}

  function updateWarning(){
    const outside=area.active?boards.filter(b=>!boardFitsArea(b)):[],lines=[];
    if(outside.length)lines.push(`⚠ ${outside.length} ${outside.length===1?tr("warningOne"):tr("warning")}`);
    // KROK 45: kolize jsou vyznačené červeným přerušovaným obrysem – řádek v upozornění se už nezobrazuje
    if(connectionWarningUntil>Date.now())lines.push("⚠ "+connectionWarningMessage);
    const shortSegments=boards.filter(b=>[3,4].includes(b.connection?.schema)&&Number.isFinite(b.connection.shortLength)&&b.connection.shortLength<MIN_CONNECTION_LENGTH-0.1);
    if(shortSegments.length)lines.push("⚠ "+shortEdgeWarning(Math.min(...shortSegments.map(b=>b.connection.shortLength))));
    const broken=boards.filter(b=>b.connection&&invalidConnectionGroup(b.groupId));
    if(broken.length)lines.push("⚠ "+({cs:"Neplatné napojení Rondely ("+broken.length+"). Po přesunu nebo otočení základní desky či Rondely odstraňte původní napojovací díly a vytvořte propojení znovu.",en:"Invalid Rondela connection ("+broken.length+"). Remove the old connecting parts and recreate the connection after moving or rotating a baseboard or Rondela.",de:"Ungültige Rondela-Verbindung ("+broken.length+"). Alte Anschlussteile entfernen und Verbindung nach dem Verschieben oder Drehen neu erstellen.",fr:"Raccordement de Rondela invalide ("+broken.length+"). Supprimez les anciens raccords et recréez la liaison après déplacement ou rotation."}[currentLang]));
    if(swapWarningUntil>Date.now())lines.push("⚠ "+swapWarningText());
    // Show any new / changed warning for three seconds, not indefinitely.
    const signature=lines.join('\n');
    if(updateWarning.lastSignature!==signature){
      updateWarning.lastSignature=signature;
      clearTimeout(updateWarning.dismissTimer);
      updateWarning.dismissed=false;
      if(signature){
        updateWarning.dismissTimer=setTimeout(()=>{
          updateWarning.dismissed=true;
          warningBanner.classList.remove('visible');
        },NASTAVENI.dobaVarovaniMs);
      }
    }
    warningBanner.replaceChildren();
    // KROK 52: upozornění hlavního programu jsou v sekci Kontroly (levý panel, úplně dole); plovoucí rámeček vlevo nahoře se nezobrazuje
    const mw=document.getElementById("kbMainWarn"),mc=document.getElementById("kbMainCnt");
    if(mw){mw.replaceChildren();lines.forEach(text=>{const row=document.createElement("div");row.className="warn";row.textContent=text;mw.append(row);});mw.hidden=!lines.length;}
    if(mc){mc.textContent=lines.length?String(lines.length):"";mc.hidden=!lines.length;}
    warningBanner.classList.remove("visible");
    positionClearUnsupported();
  }

  // v180: uniform label rules for every part. Labels keep their original X
  // coordinate; collisions are resolved vertically, upward or downward.
  // Layer label visibility is the only automatic label suppression mechanism.
  function arrangePartLabels(){
    const overlay=make("g",{"pointer-events":"none"});
    const placed=[];
    const labels=[...boardsG.querySelectorAll("[data-part-label]")];
    for(const label of labels){
      const parent=label.parentNode;
      const box=label.getBBox();
      if(!(box.width>0&&box.height>0))continue;
      const gap=16;
      const collision=(dy)=>placed.some(r=>
        box.x<r.x+r.width+gap && box.x+box.width+gap>r.x &&
        box.y+dy<r.y+r.height+gap && box.y+dy+box.height+gap>r.y);
      let dy=0;
      if(collision(0)){
        // The closest free position is always located on the vertical axis.
        // Examine each occupied label's upper and lower boundary to avoid
        // unnecessarily large shifts in dense projects.
        const candidates=new Set([0]);
        for(const r of placed){
          if(box.x>=r.x+r.width+gap || box.x+box.width+gap<=r.x)continue;
          candidates.add(r.y+r.height+gap-box.y);
          candidates.add(r.y-gap-(box.y+box.height));
        }
        const ordered=[...candidates].sort((a,b)=>Math.abs(a)-Math.abs(b)||a-b);
        const free=ordered.find(value=>!collision(value));
        if(free!==undefined)dy=free;
        else{
          const step=Math.max(50,box.height+gap);
          for(let i=1;i<=placed.length+1;i++){
            if(!collision(-i*step)){dy=-i*step;break;}
            if(!collision(i*step)){dy=i*step;break;}
          }
        }
      }
      const wrapper=make("g",{class:"board",opacity:parent.getAttribute("opacity"),"pointer-events":"none"});
      if(dy){
        const cx=box.x+box.width/2;
        wrapper.append(make("line",{x1:cx,y1:box.y+box.height/2,x2:cx,y2:box.y+box.height/2+dy,
          stroke:"#526477","stroke-width":1,"vector-effect":"non-scaling-stroke"}));
        label.setAttribute("transform",`translate(0 ${dy})`);
      }
      wrapper.append(label);overlay.append(wrapper);
      placed.push({x:box.x,y:box.y+dy,width:box.width,height:box.height});
    }
    boardsG.append(overlay);
    renderSmallPartControls();
  }
  function supportWords(){return {
    cs:["Podepřít základní desku","V databázi chybí sloupky SA (typ sloupek_desky).","Klikněte na obdélníkovou základní desku. Opětovným kliknutím na tlačítko režim zrušíte.","Podpěry lze navrhnout pro odemčenou obdélníkovou základní desku do 120 × 120 cm.","Navržené sloupky","Výška sloupku","Spodní výška Z","Nepodepřené pozice","Vložit / nahradit podpěry","Zrušit"],
    en:["Support baseboard","The database has no struts SA (type sloupek_desky).","Click a rectangular baseboard. Click the button again to cancel.","Select an unlocked rectangular baseboard up to 120 × 120 cm.","Proposed struts","Strut height","Bottom elevation Z","Unsupported positions","Insert / replace supports","Cancel"],
    de:["Basisplatte abstützen","In der Datenbank fehlen Stützen SA (Typ sloupek_desky).","Rechteckige Basisplatte anklicken. Erneuter Tastenklick beendet den Modus.","Eine entsperrte rechteckige Basisplatte bis 120 × 120 cm auswählen.","Vorgeschlagene Stützen","Stützenhöhe","Unterkante Z","Nicht abgestützte Positionen","Stützen einsetzen / ersetzen","Abbrechen"],
    fr:["Soutenir le module de base","La base ne contient aucune colonne SA (type sloupek_desky).","Cliquez sur un module de base rectangulaire. Recliquez sur le bouton pour annuler.","Choisissez un module de base rectangulaire déverrouillé jusqu’à 120 × 120 cm.","Colonnes proposées","Hauteur de la colonne","Altitude inférieure Z","Positions sans appui","Insérer / remplacer les supports","Annuler"]
  }[currentLang];}
  /* ===== KROK 7: sloupky SA svázané se základní deskou =====
     Sloupek = položka boards s supportParentId (deska) a supportLocal {u,v,r}:
     střed v lokálních souřadnicích desky (mm, u vpravo, v dolů od levého horního rohu
     neotočené desky) a natočení sloupku vůči desce (0 / 90°). Poloha ve výkresu,
     výška Z a rozměry se z desky dopočítají při každém překreslení (syncSupports). */
  const SA_R60=600,SA_GRID=10,SA_EDGE=10,SA_EDGE_GAP=20;
  const SA_WORDS={
    cs:{auto:"Automaticky",manual:"Ručně",done:"Hotovo",cancel:"Zrušit",edit:"Upravit podpěry",title:"Podpěry základní desky",type:"Sloupek",count:"Počet sloupků",

      dxfOk:"Spodní strana: výkres {0}.dxf",dxfNone:"Spodní strana desky není definována (chybí data/boards/{0}.dxf) – povolena celá plocha.",dxfLoading:"Načítám výkres spodní strany…",dxfError:"Výkres {0}.dxf nelze přečíst – povolena celá plocha.",dxfHttp:"Server na {1} odpověděl: {0}.",dxfHttpHint:"Pokud soubor na serveru je, server nemá povoleno vydávat soubory .dxf (IIS: typ MIME .dxf – použijte přiložený data/boards/web.config). Náhradně lze soubor přejmenovat na {0}.dxf.txt.",dxfNet:"chyba spojení",
      dxfSize:"Výkres má rozměr {0} × {1} mm, databáze {2} × {3} mm (rozdíl přes 1 mm).",dxfLoad:"Načíst výkres…",dxfOpen:"{0} neuzavřených obrysů vynecháno.",
      noBase:"nestojí na základní desce ani rámu ve správné výšce (spodní plocha Z {0} cm)",outside:"nemá celou základnu na desce",notSolid:"nestojí celou základnou na plném materiálu spodní strany",overlap:"překrývá jiný sloupek",lonely:"nemá do 60 cm (osově) jiný sloupek stejné desky",
      colOf:"Sloupek SA {0} desky {1} (ID {2})",noIssues:"Bez upozornění.",placedN:"Pod desku {1} vloženy sloupky SA: {0}.",failedN:"{0} pozic nelze podepřít – v okolí není plný materiál. Doplňte sloupky ručně (Upravit podpěry).",
      cannot:"Sem sloupek umístit nelze – základna musí ležet celá na desce, na plném materiálu a mimo jiné sloupky.",moved:"Sloupek posunut na nejbližší vhodné místo.",tooSmall:"Deska je pro sloupky SA příliš malá.",
      noDxfInfo:"Spodní strana základní desky {0} není definována – pro sloupky je povolena celá plocha.",sizeCheck:"Výkres spodní strany {0}.dxf má rozměr {1} × {2} mm, databáze {3} × {4} mm (rozdíl přes 1 mm).",
      dlgAuto:"Automaticky – sloupky se rozmístí samy (nahradí stávající).",dlgManual:"Ručně – pozice určíte klepnutím do desky.",existing:"Deska už má {0} sloupků – budou nahrazeny.",lockedBoard:"Deska je na zamčené vrstvě.",sameLayer:"sloupky se vkládají do vrstvy desky",orient:"Orientace sloupků",or_long:"podél delší strany desky",or_short:"podél kratší strany desky",or_best:"nejlepší podle spodní strany",rotSel:"↻ Otočit vybrané o 90°",rotAll:"↻ Otočit všechny",delSel:"🗑 Smazat vybrané",delAll:"🗑 Smazat všechny",delAllDone:"Smazáno sloupků: {0}. Vrátí Ctrl+Z nebo Zrušit.",rotFail:"{0} sloupků nelze otočit – po otočení by nestály na plném materiálu nebo by se překrývaly.",hint:"Táhněte sloupek (rastr 1 cm, přichytí se k hranám) · Shift + klepnutí vybere více sloupků · klepnutí do volného místa desky přidá sloupek · R otočí vybrané o 90° · Delete smaže · Ctrl+Z zpět · Enter = Hotovo · Esc = Zrušit"},
    en:{auto:"Automatic",manual:"Manual",done:"Done",cancel:"Cancel",edit:"Edit supports",title:"Supports of baseboard",type:"Strut",count:"Number of struts",

      dxfOk:"Underside: drawing {0}.dxf",dxfNone:"The underside of this board is not defined (data/boards/{0}.dxf missing) – the whole area is allowed.",dxfLoading:"Loading the underside drawing…",dxfError:"Drawing {0}.dxf cannot be read – the whole area is allowed.",dxfHttp:"The server answered {0} for {1}.",dxfHttpHint:"If the file is on the server, the server is not allowed to serve .dxf files (IIS: MIME type .dxf – use the included data/boards/web.config). As a workaround, rename the file to {0}.dxf.txt.",dxfNet:"connection error",
      dxfSize:"The drawing measures {0} × {1} mm, the database {2} × {3} mm (difference over 1 mm).",dxfLoad:"Load drawing…",dxfOpen:"{0} open outlines skipped.",
      noBase:"does not stand on a baseboard or base frame at the right height (bottom Z {0} cm)",outside:"its base is not entirely on the board",notSolid:"its base is not entirely on solid material of the underside",overlap:"overlaps another strut",lonely:"has no other strut of the same board within 60 cm (centre to centre)",
      colOf:"Strut SA {0} of board {1} (ID {2})",noIssues:"No warnings.",placedN:"{0} struts SA placed under board {1}.",failedN:"{0} positions cannot be supported – no solid material nearby. Add struts manually (Edit supports).",
      cannot:"A strut cannot go here – its base must lie entirely on the board, on solid material and clear of other struts.",moved:"Strut moved to the nearest valid spot.",tooSmall:"The board is too small for struts SA.",
      noDxfInfo:"The underside of baseboard {0} is not defined – the whole area is allowed for struts.",sizeCheck:"Underside drawing {0}.dxf measures {1} × {2} mm, the database {3} × {4} mm (difference over 1 mm).",
      dlgAuto:"Automatic – struts are placed for you (replacing existing ones).",dlgManual:"Manual – click positions inside the board.",existing:"The board already has {0} struts – they will be replaced.",lockedBoard:"The board is on a locked layer.",sameLayer:"struts are placed on the board's layer",orient:"Strut orientation",or_long:"along the longer board side",or_short:"along the shorter board side",or_best:"best fit to the underside",rotSel:"↻ Rotate selected by 90°",rotAll:"↻ Rotate all",delSel:"🗑 Delete selected",delAll:"🗑 Delete all",delAllDone:"Struts deleted: {0}. Ctrl+Z or Cancel restores them.",rotFail:"{0} struts cannot be rotated – after rotating they would not stand on solid material or would overlap.",hint:"Drag a strut (1 cm grid, snaps to edges) · Shift + click selects more struts · click an empty spot of the board to add a strut · R rotates the selected struts by 90° · Delete removes them · Ctrl+Z undo · Enter = Done · Esc = Cancel"},
    de:{auto:"Automatisch",manual:"Manuell",done:"Fertig",cancel:"Abbrechen",edit:"Stützen bearbeiten",title:"Stützen der Basisplatte",type:"Stütze",count:"Anzahl Stützen",

      dxfOk:"Unterseite: Zeichnung {0}.dxf",dxfNone:"Die Unterseite dieser Platte ist nicht definiert (data/boards/{0}.dxf fehlt) – die ganze Fläche ist erlaubt.",dxfLoading:"Zeichnung der Unterseite wird geladen…",dxfError:"Zeichnung {0}.dxf ist nicht lesbar – die ganze Fläche ist erlaubt.",dxfHttp:"Der Server antwortete auf {1}: {0}.",dxfHttpHint:"Liegt die Datei auf dem Server, darf der Server keine .dxf-Dateien ausliefern (IIS: MIME-Typ .dxf – beigefügte data/boards/web.config verwenden). Ersatzweise die Datei in {0}.dxf.txt umbenennen.",dxfNet:"Verbindungsfehler",
      dxfSize:"Die Zeichnung misst {0} × {1} mm, die Datenbank {2} × {3} mm (Abweichung über 1 mm).",dxfLoad:"Zeichnung laden…",dxfOpen:"{0} offene Konturen übersprungen.",
      noBase:"steht nicht auf einer Basisplatte oder einem Unterbau in richtiger Höhe (Unterkante Z {0} cm)",outside:"Grundfläche liegt nicht ganz auf der Platte",notSolid:"Grundfläche liegt nicht ganz auf vollem Material der Unterseite",overlap:"überlappt eine andere Stütze",lonely:"hat keine andere Stütze derselben Platte innerhalb 60 cm (Achsabstand)",
      colOf:"Stütze SA {0} der Platte {1} (ID {2})",noIssues:"Keine Hinweise.",placedN:"{0} Stützen SA unter Platte {1} eingesetzt.",failedN:"{0} Positionen können nicht gestützt werden – kein volles Material in der Nähe. Stützen manuell ergänzen (Stützen bearbeiten).",
      cannot:"Hier kann keine Stütze stehen – die Grundfläche muss ganz auf der Platte, auf vollem Material und frei von anderen Stützen liegen.",moved:"Stütze an die nächste geeignete Stelle verschoben.",tooSmall:"Die Platte ist für Stützen SA zu klein.",
      noDxfInfo:"Die Unterseite der Basisplatte {0} ist nicht definiert – für Stützen ist die ganze Fläche erlaubt.",sizeCheck:"Zeichnung der Unterseite {0}.dxf misst {1} × {2} mm, die Datenbank {3} × {4} mm (Abweichung über 1 mm).",
      dlgAuto:"Automatisch – Stützen werden selbst verteilt (ersetzt vorhandene).",dlgManual:"Manuell – Positionen per Klick in die Platte.",existing:"Die Platte hat bereits {0} Stützen – sie werden ersetzt.",lockedBoard:"Die Platte liegt auf einer gesperrten Ebene.",sameLayer:"Stützen kommen in die Ebene der Platte",orient:"Ausrichtung der Stützen",or_long:"entlang der längeren Plattenseite",or_short:"entlang der kürzeren Plattenseite",or_best:"beste nach der Unterseite",rotSel:"↻ Gewählte um 90° drehen",rotAll:"↻ Alle drehen",delSel:"🗑 Ausgewählte löschen",delAll:"🗑 Alle löschen",delAllDone:"Gelöschte Stützen: {0}. Strg+Z oder Abbrechen stellt sie wieder her.",rotFail:"{0} Stützen lassen sich nicht drehen – danach stünden sie nicht auf vollem Material oder würden sich überlappen.",hint:"Stütze ziehen (Raster 1 cm, rastet an Kanten ein) · Umschalt + Klick wählt mehrere Stützen · Klick auf eine freie Stelle der Platte fügt eine Stütze hinzu · R dreht die gewählten um 90° · Entf löscht · Strg+Z zurück · Enter = Fertig · Esc = Abbrechen"},
    fr:{auto:"Automatique",manual:"Manuel",done:"Terminé",cancel:"Annuler",edit:"Modifier les supports",title:"Supports du module de base",type:"Colonne",count:"Nombre de colonnes",

      dxfOk:"Face inférieure : dessin {0}.dxf",dxfNone:"La face inférieure de ce module de base n’est pas définie (data/boards/{0}.dxf absent) – toute la surface est autorisée.",dxfLoading:"Chargement du dessin de la face inférieure…",dxfError:"Le dessin {0}.dxf est illisible – toute la surface est autorisée.",dxfHttp:"Le serveur a répondu {0} pour {1}.",dxfHttpHint:"Si le fichier est bien sur le serveur, celui-ci n’est pas autorisé à servir les fichiers .dxf (IIS : type MIME .dxf – utilisez le fichier data/boards/web.config fourni). À défaut, renommez le fichier en {0}.dxf.txt.",dxfNet:"erreur de connexion",
      dxfSize:"Le dessin mesure {0} × {1} mm, la base {2} × {3} mm (écart supérieur à 1 mm).",dxfLoad:"Charger le dessin…",dxfOpen:"{0} contours ouverts ignorés.",
      noBase:"ne repose pas sur un module de base ou un piètement en bois à la bonne hauteur (dessous Z {0} cm)",outside:"sa base n’est pas entièrement sur le module de base",notSolid:"sa base n’est pas entièrement sur la matière pleine de la face inférieure",overlap:"chevauche une autre colonne",lonely:"n’a aucune autre colonne du même module de base à moins de 60 cm (entre axes)",
      colOf:"Colonne SA {0} du module de base {1} (ID {2})",noIssues:"Aucun avertissement.",placedN:"{0} colonnes SA placées sous le module de base {1}.",failedN:"{0} positions ne peuvent pas être soutenues – pas de matière pleine à proximité. Ajoutez les colonnes à la main (Modifier les supports).",
      cannot:"Impossible de placer une colonne ici – sa base doit être entièrement sur le module de base, sur la matière pleine et à l’écart des autres colonnes.",moved:"Colonne déplacée vers l’emplacement valide le plus proche.",tooSmall:"Le module de base est trop petit pour des colonnes SA.",
      noDxfInfo:"La face inférieure du module de base {0} n’est pas définie – toute la surface est autorisée pour les colonnes.",sizeCheck:"Le dessin de la face inférieure {0}.dxf mesure {1} × {2} mm, la base {3} × {4} mm (écart supérieur à 1 mm).",
      dlgAuto:"Automatique – les colonnes sont placées pour vous (remplace les existants).",dlgManual:"Manuel – cliquez les positions dans le module de base.",existing:"Le module de base a déjà {0} colonnes – elles seront remplacées.",lockedBoard:"Le module de base est sur un calque verrouillé.",sameLayer:"les colonnes sont placées sur le calque du module de base",orient:"Orientation des colonnes",or_long:"le long du grand côté du module de base",or_short:"le long du petit côté du module de base",or_best:"meilleure selon la face inférieure",rotSel:"↻ Tourner la sélection de 90°",rotAll:"↻ Tout tourner",delSel:"🗑 Supprimer la sélection",delAll:"🗑 Tout supprimer",delAllDone:"Colonnes supprimées : {0}. Ctrl+Z ou Annuler les restaure.",rotFail:"{0} colonnes ne peuvent pas être tournées – elles ne reposeraient plus sur la matière pleine ou se chevaucheraient.",hint:"Faites glisser une colonne (grille 1 cm, accroche aux bords) · Maj + clic sélectionne plusieurs colonnes · un clic sur un endroit libre du module de base ajoute une colonne · R tourne les colonnes choisies de 90° · Suppr les supprime · Ctrl+Z annuler · Entrée = Terminé · Échap = Annuler"}};
  function saW(k,args){const t=(SA_WORDS[currentLang]||SA_WORDS.cs)[k]??SA_WORDS.cs[k]??k;return args?t.replace(/\{(\d+)\}/g,(m,i)=>String(args[+i])):t;}
  const saNum=v=>String(Math.round(v*10)/10).replace(".",currentLang==="en"?".":",");
  const isSaCol=b=>!!b&&b.supportParentId!=null;
  const saCat=b=>b.category||productFor(b)?.category;
  function saParent(c){return boards.find(b=>b.id===c.supportParentId)||null;}
  function saColsOf(p){return boards.filter(b=>b.supportParentId===p.id);}
  function saDims(p){const q=((Math.round((p.rot||0)/90)%2)+2)%2;return q?{W:p.h,H:p.w}:{W:p.w,H:p.h};}
  function saToWorld(p,u,v){const {W,H}=saDims(p),a=(p.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),du=u-W/2,dv=v-H/2;return [p.x+p.w/2+du*c-dv*s,p.y+p.h/2+du*s+dv*c];}
  function saToLocal(p,X,Y){const {W,H}=saDims(p),a=(p.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),dx=X-p.x-p.w/2,dy=Y-p.y-p.h/2;return [dx*c+dy*s+W/2,-dx*s+dy*c+H/2];}
  function saDef(c){return defs[c.type]||Object.values(defs).find(d=>d.subtype==="sloupek"&&d.code===c.catalogCode)||null;}
  function saFoot(d,r){return (r||0)%180?{a:d.h,b:d.w}:{a:d.w,b:d.h};}
  function saRect(L,d){const f=saFoot(d,L.r);return {u0:L.u-f.a/2,v0:L.v-f.b/2,u1:L.u+f.a/2,v1:L.v+f.b/2};}
  const saOverlap=(a,b)=>Math.min(a.u1,b.u1)-Math.max(a.u0,b.u0)>.05&&Math.min(a.v1,b.v1)-Math.max(a.v0,b.v0)>.05;
  function saPlace(c,p,d){const L=c.supportLocal,[X,Y]=saToWorld(p,L.u,L.v),rot=(((p.rot||0)+(L.r||0))%360+360)%360,q=((Math.round(rot/90)%2)+2)%2;
    const w=q?d.h:d.w,h=q?d.w:d.h;c.w=w;c.h=h;c.x=X-w/2;c.y=Y-h/2;c.rot=rot;c.t=d.t;c.z=(p.z??0)-d.t;c.shape="rect";}
  function saNewCol(p,d,type,layer,L){const c={id:nextId++,type,catalogCode:d.code,category:"ostatní",subtype:"sloupek",layer,color:d.productColor,customColor:false,shape:"rect",supportParentId:p.id,supportLocal:{u:L.u,v:L.v,r:L.r||0}};saPlace(c,p,d);return c;}
  // --- výkresy spodní strany (data/boards/<katalogové číslo>.dxf) ---
  function saBoardDef(p){const d=productFor(p);if(d&&d.w&&d.h)return {W:d.w,H:d.h};return saDims(p);}
  // retry=true: výkres, který při minulém pokusu chyběl, se zkusí načíst znovu (soubor mohl být mezitím nahrán)
  function saDxfEntry(p,retry){const code=String(boardCode(p)||"").trim();if(!code)return null;const key=code.toLowerCase();let e=saDxfCache.get(key);
    if(e&&retry&&e.state==="none"&&!e.manual){e.state="loading";e.promise=saLoadDxf(e,p);}
    if(!e){e={key,code,state:"loading"};saDxfCache.set(key,e);e.promise=saLoadDxf(e,p);}return e;}
  async function saLoadDxf(e,p){
    let text=null;
    if(location.protocol!=="file:"){
      // KROK 9: zaznamená se odpověď serveru (např. IIS vrací 404 pro neznámou příponu .dxf); náhradně i <kód>.dxf.txt
      const names=[...new Set([e.key,e.code,e.key.toUpperCase()])];e.http=null;
      outer:for(const ext of [".dxf",".DXF",".dxf.txt"])for(const n of names){const url="data/boards/"+encodeURIComponent(n)+ext;
        try{const r=await fetch(url,{cache:"no-store"});if(r.ok){text=await r.text();e.url=url;break outer;}if(!e.http)e.http={status:"HTTP "+r.status,url};}
        catch(err){if(!e.http)e.http={status:"net",url};}}
    }
    saApplyDxfText(e,text,saBoardDef(p));render();
  }
  function saApplyDxfText(e,text,dims){
    if(text==null){e.state="none";e.geom=null;return;}
    try{e.geom=SaDxf.read(text,dims.W,dims.H);e.state="ok";}catch(err){e.state="error";e.geom=null;}
  }
  function saPickDxfFile(p,done){const input=document.createElement("input");input.type="file";input.accept=".dxf,.DXF,.txt";
    input.onchange=async()=>{const f=input.files?.[0];if(!f)return;const e=saDxfEntry(p);saApplyDxfText(e,await f.text(),saBoardDef(p));e.manual=f.name;render();done?.();};input.click();}
  // proč se výkres nenačetl: odpověď serveru a rada (jen když server soubor nevydal)
  function saDxfWhy(e){if(!e?.http||e.state!=="none")return "";const st=e.http.status==="net"?saW("dxfNet"):e.http.status;
    return " "+saW("dxfHttp",[st,e.http.url])+(e.http.status==="net"?"":" "+saW("dxfHttpHint",[e.code]));}
  // geometrie pro kontrolu plného materiálu; null = celá plocha desky povolena
  function saGeom(p){const e=saDxfEntry(p);if(e?.state==="ok")return e.geom;
    const r=boardHoleRadius(p);if(r>0){const {W,H}=saDims(p),circle=[];for(let k=0;k<72;k++){const a=k*5*Math.PI/180;circle.push([W/2+r*Math.cos(a),H/2+r*Math.sin(a)]);}
      const loops=[[[0,0],[W,0],[W,H],[0,H]],circle];return {loops,boxes:loops.map(SaDxf.bboxOf)};}
    return null;}
  function saValid(p,d,L,others,g){const {W,H}=saDims(p),r=saRect(L,d);
    if(r.u0<-.05||r.v0<-.05||r.u1>W+.05||r.v1>H+.05)return false;
    if(others.some(o=>saOverlap(r,saRect(o,d))))return false;
    return !g||SaDxf.rectSolid(g,r);}
  // nejbližší vhodné místo (rastr 1 cm, přednostně stejné natočení)
  function saNearest(p,d,L,others,g,maxR=250){
    if(saValid(p,d,L,others,g))return {...L};
    const {W,H}=saDims(p),cand=[];
    for(const r of [L.r||0,((L.r||0)+90)%180]){const f=saFoot(d,r),pen=r===(L.r||0)?0:15;
      const u0=Math.max(f.a/2,L.u-maxR),u1=Math.min(W-f.a/2,L.u+maxR),v0=Math.max(f.b/2,L.v-maxR),v1=Math.min(H-f.b/2,L.v+maxR);
      const us=[],vs=[];for(let u=Math.ceil(u0/SA_GRID)*SA_GRID;u<=u1+1e-9;u+=SA_GRID)us.push(u);for(let v=Math.ceil(v0/SA_GRID)*SA_GRID;v<=v1+1e-9;v+=SA_GRID)vs.push(v);
      // krajní polohy u hran desky (sloupek zarovnaný s hranou)
      if(L.u-maxR<=f.a/2)us.push(f.a/2);if(L.u+maxR>=W-f.a/2)us.push(W-f.a/2);if(L.v-maxR<=f.b/2)vs.push(f.b/2);if(L.v+maxR>=H-f.b/2)vs.push(H-f.b/2);
      for(const u of us)for(const v of vs){const dd=Math.hypot(u-L.u,v-L.v);if(dd<=maxR)cand.push({u,v,r,s:dd+pen});}}
    cand.sort((a,b)=>a.s-b.s);
    for(const c of cand){const M={u:c.u,v:c.v,r:c.r};if(saValid(p,d,M,others,g))return M;}
    return null;}
  // orient: "long" = podél delší strany desky, "short" = podél kratší, "best" = u každého sloupku natočení s nejmenším posunem
  function saAutoLayout(p,d,orient="long"){
    const {W,H}=saDims(p),g=saGeom(p),rl=W>=H?0:90,rs=(rl+90)%180,r=orient==="short"?rs:rl,f=saFoot(d,r),fb=saFoot(d,(r+90)%180),nx=W<=800?2:3,ny=H<=800?2:3;
    const iu=SA_EDGE_GAP+(orient==="best"?Math.max(f.a,fb.a):f.a)/2,iv=SA_EDGE_GAP+(orient==="best"?Math.max(f.b,fb.b):f.b)/2;
    if(W<2*iu||H<2*iv)return {cols:[],failed:0,tooSmall:true};
    const cols=[];let failed=0;
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const u=iu+(W-2*iu)*i/(nx-1),v=iv+(H-2*iv)*j/(ny-1);let M;
      if(orient==="best"){const tryR=rr=>{const fr=saFoot(d,rr),L={u:Math.max(SA_EDGE_GAP+fr.a/2,Math.min(W-SA_EDGE_GAP-fr.a/2,u)),v:Math.max(SA_EDGE_GAP+fr.b/2,Math.min(H-SA_EDGE_GAP-fr.b/2,v)),r:rr},m=saNearest(p,d,L,cols,g);return m&&m.r===rr?{m,dist:Math.hypot(m.u-u,m.v-v)}:null;};
        const a=tryR(rl),b=tryR(rs);M=a&&(!b||a.dist<=b.dist+1e-6)?a.m:b?b.m:saNearest(p,d,{u,v,r:rl},cols,g);}
      else M=saNearest(p,d,{u,v,r},cols,g);
      if(M)cols.push(M);else failed++;}
    return {cols,failed};}
  function saOrientSelect(val){const s=document.createElement("select");s.className="sa-orient";for(const k of ["long","short","best"]){const o=document.createElement("option");o.value=k;o.textContent=saW("or_"+k);s.append(o);}s.value=val;return s;}
  // opora pod sloupkem: základní deska nebo rám, horní plocha ve výšce spodku sloupku (±1 mm)
  function saHasBase(c,p){
    if(Math.abs(c.z??0)<=1)return true; // KROK 48: sloupek SA může stát na podlaze (Z = 0), stejně jako desky a sloupky drah (KROK 26/29)
    const sup=boards.filter(b=>b.id!==p.id&&!isSaCol(b)&&!b.rondela&&["deska","ram"].includes(saCat(b))&&Math.abs((b.z??0)+b.t-c.z)<=1);
    if(!sup.length)return false;const polys=sup.map(boardPolygonPoints),cx=c.x+c.w/2,cy=c.y+c.h/2,k=.995;
    return boardPolygonPoints(c).every(([x,y])=>{const px=cx+(x-cx)*k,py=cy+(y-cy)*k;return polys.some(poly=>pointInPolygon(px,py,poly));});}
  function saEvaluate(){
    saStatus.clear();saErrIds.clear();const byParent=new Map();
    for(const c of boards)if(isSaCol(c)){if(!byParent.has(c.supportParentId))byParent.set(c.supportParentId,[]);byParent.get(c.supportParentId).push(c);}
    for(const [pid,cols] of byParent){const p=boards.find(b=>b.id===pid);if(!p)continue;const {W,H}=saDims(p),g=saGeom(p);
      cols.forEach((c,i)=>{const d=saDef(c);if(!d)return;const r=saRect(c.supportLocal,d),st={index:i+1};
        st.outside=r.u0<-.05||r.v0<-.05||r.u1>W+.05||r.v1>H+.05;
        st.notSolid=!st.outside&&!!g&&!SaDxf.rectSolid(g,r);
        st.overlap=cols.some(o=>o!==c&&saDef(o)&&saOverlap(r,saRect(o.supportLocal,saDef(o))));
        st.noBase=!saHasBase(c,p);
        st.lonely=!cols.some(o=>o!==c&&Math.hypot(o.supportLocal.u-c.supportLocal.u,o.supportLocal.v-c.supportLocal.v)<=SA_R60+.01);
        saStatus.set(c.id,st);if(st.noBase||st.outside||st.notSolid||st.overlap)saErrIds.add(c.id);});}
  }
  // KROK 40: PŘIPOJENÉ DESKY – joinParentId + joinLocal {u,v,r,dz}: střed v souřadnicích nadřazené desky (jako sloupky SA),
  // natočení a výška vůči ní. Poloha se dopočítá při každém překreslení, takže deska jde vždy s nadřazenou deskou.
  function joinPlace(c,p){const L=c.joinLocal;if(!L)return;const [X,Y]=saToWorld(p,L.u,L.v),tr=((((p.rot||0)+(L.r||0))%360)+360)%360,cr=(((c.rot||0)%360)+360)%360,d=((tr-cr)%360+360)%360;
    const ocx=c.x+c.w/2,ocy=c.y+c.h/2;if(d){if(c.shape==="rect"&&d%180)[c.w,c.h]=[c.h,c.w];c.rot=tr;}
    c.x=X-c.w/2;c.y=Y-c.h/2;c.z=(p.z??0)+(L.dz||0);
    if(c.snapPoints&&(d||Math.abs(ocx-X)>1e-9||Math.abs(ocy-Y)>1e-9)){const a=d*Math.PI/180,co=Math.cos(a),si=Math.sin(a);c.snapPoints=c.snapPoints.map(([x,y])=>{const dx=x-ocx,dy=y-ocy;return [X+dx*co-dy*si,Y+dx*si+dy*co];});}}
  function joinSync(){const ids=new Map(boards.map(b=>[b.id,b]));
    for(const c of boards){if(c.joinParentId==null)continue;const p=ids.get(c.joinParentId);if(!p||p.joinParentId!=null||p===c){delete c.joinParentId;delete c.joinLocal;continue;}joinPlace(c,p);}}
  function syncSupports(){joinSync();
    const ids=new Map(boards.map(b=>[b.id,b]));
    if(boards.some(b=>isSaCol(b)&&(!ids.has(b.supportParentId)||isSaCol(ids.get(b.supportParentId)))))
      boards=boards.filter(b=>!isSaCol(b)||(ids.has(b.supportParentId)&&!isSaCol(ids.get(b.supportParentId))));
    for(const c of boards){if(!isSaCol(c))continue;const p=ids.get(c.supportParentId),d=saDef(c);if(!d)continue;
      if(!c.supportLocal){const [u,v]=saToLocal(p,c.x+c.w/2,c.y+c.h/2);c.supportLocal={u,v,r:0};}
      delete c.groupId;delete c.supportAnchor;c.layer=p.layer??1;saPlace(c,p,d);}
    for(const id of [...selectedIds]){const b=ids.get(id);if(isSaCol(b)){selectedIds.delete(id);const p=saParent(b);if(p&&!selectedIds.size)selectedIds.add(p.id);}}
    if(primaryId!=null&&isSaCol(ids.get(primaryId)))primaryId=ids.get(primaryId).supportParentId;
    // výkresy desek se sloupky se načtou na pozadí
    for(const p of new Set(boards.filter(isSaCol).map(c=>c.supportParentId)))saDxfEntry(ids.get(p));
    saEvaluate();
  }
  function saIssueTexts(st,c){const out=[];if(st.noBase)out.push(saW("noBase",[saNum((c.z??0)/10)]));if(st.outside)out.push(saW("outside"));if(st.notSolid)out.push(saW("notSolid"));if(st.overlap)out.push(saW("overlap"));return out;}
  // hlášení do Kontrol (panel Vyvýšené dráhy)
  function saChecks(){const out=[],seen=new Set();
    for(const c of boards){if(!isSaCol(c))continue;const st=saStatus.get(c.id),p=saParent(c);if(!st||!p)continue;const who=saW("colOf",[st.index,boardCode(p),p.id]);
      const err=saIssueTexts(st,c);if(err.length)out.push({level:"err",col:c.id,text:who+": "+err.join("; ")+"."});
      if(st.lonely)out.push({level:"warn",col:c.id,text:who+": "+saW("lonely")+"."});
      if(!seen.has(p.id)){seen.add(p.id);const e=saDxfEntry(p),dims=saBoardDef(p);
        if(e?.state==="ok"&&e.geom.sizeWarn)out.push({level:"warn",col:c.id,text:saW("sizeCheck",[e.code,saNum(e.geom.sizeWarn.w),saNum(e.geom.sizeWarn.h),saNum(dims.W),saNum(dims.H)])});
        else if(e&&(e.state==="none"||e.state==="error"))out.push({level:"info",col:c.id,text:saW("noDxfInfo",[boardCode(p)+" (ID "+p.id+")"])});}}
    return out;}
  function saSig(){return JSON.stringify([[...saStatus].map(([id,s])=>[id,s.noBase,s.outside,s.notSolid,s.overlap,s.lonely]),[...saDxfCache.values()].map(e=>e.state),currentLang]);}
  // --- vykreslení: stav sloupků v běžném režimu a režim úprav ---
  const SA_NS="http://www.w3.org/2000/svg";
  const saLayer=make("g",{id:"saLayer","pointer-events":"none"});
  function saEnsureDefs(){if(document.getElementById("saHatch"))return;const defsEl=svg.querySelector("defs");
    const pat=make("pattern",{id:"saHatch",width:16,height:16,patternUnits:"userSpaceOnUse",patternTransform:"rotate(45)"});
    pat.append(make("rect",{width:16,height:16,fill:"#4b5563"}),make("line",{x1:0,y1:0,x2:0,y2:16,stroke:"#9ca3af","stroke-width":5}));defsEl.append(pat);}
  function saColPoly(p,L,d){const f=saFoot(d,L.r);return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>saToWorld(p,L.u+a*f.a/2,L.v+b*f.b/2));}
  const saPts=pts=>pts.map(q=>q[0]+","+q[1]).join(" ");
  function saRenderLayer(){
    saEnsureDefs();saLayer.replaceChildren();
    const after=document.getElementById("dr-layer")||boardsG;if(saLayer.previousSibling!==after)after.after(saLayer);
    if(saEdit){saRenderEdit();return;}
    if(main3D)return;
    const pb=primaryBoard(),k=view.w/Math.max(1,svg.getBoundingClientRect().width);
    for(const c of boards){if(!isSaCol(c))continue;const p=saParent(c),d=saDef(c);if(!p||!d||!visibleBoard(p))continue;
      const err=saErrIds.has(c.id),mine=pb&&pb.id===p.id;if(!err&&!mine)continue;
      const pts=saColPoly(p,c.supportLocal,d);
      saLayer.append(make("polygon",{points:saPts(pts),fill:err?"#dc2626":"none","fill-opacity":err?.55:0,stroke:err?"#b91c1c":"#1f2937","stroke-width":err?2.5:1.5,"stroke-dasharray":err?"none":"5 3","vector-effect":"non-scaling-stroke"}));
      if(err){const [x,y]=saToWorld(p,c.supportLocal.u,c.supportLocal.v),t=make("text",{x,y:y+5*k,"text-anchor":"middle","font-size":15*k,"font-weight":"bold",fill:"#fff"});t.textContent="!";saLayer.append(t);}}
  }
  function saRenderEdit(){
    const p=boards.find(b=>b.id===saEdit.boardId);if(!p){saEditEnd(false,true);return;}
    const k=view.w/Math.max(1,svg.getBoundingClientRect().width),{W,H}=saDims(p),g=saEdit.geomCache=saGeom(p),d=defs[saEdit.type];
    saLayer.setAttribute("pointer-events","auto");
    const catcher=make("rect",{x:-1e6,y:-1e6,width:2e6,height:2e6,fill:"transparent",class:"sa-catch"});saLayer.append(catcher);
    const poly=boardPolygonPoints(p);
    saLayer.append(make("polygon",{points:saPts(poly),fill:"url(#saHatch)",stroke:"none"}));
    const e=saDxfEntry(p);
    if(e?.state==="ok"){const dpath=e.geom.loops.map(l=>"M"+l.map(([u,v])=>saToWorld(p,u,v).map(n=>n.toFixed(2)).join(" ")).join("L")+"Z").join(" ");
      saLayer.append(make("path",{d:dpath,"fill-rule":"evenodd",fill:"#fff7d6",stroke:"#7c5e10","stroke-width":1,"vector-effect":"non-scaling-stroke"}));}
    else if(g){const dpath=g.loops.map(l=>"M"+l.map(([u,v])=>saToWorld(p,u,v).join(" ")).join("L")+"Z").join(" ");saLayer.append(make("path",{d:dpath,"fill-rule":"evenodd",fill:"#fff7d6"}));}
    else saLayer.append(make("polygon",{points:saPts(poly),fill:"#fff7d6"}));
    saLayer.append(make("polygon",{points:saPts(poly),fill:"none",stroke:"#2563eb","stroke-width":3,"vector-effect":"non-scaling-stroke"}));
    if(!d)return;
    const cols=saColsOf(p),selC=cols.find(c=>c.id===saEdit.sel);
    if(selC){const [x,y]=saToWorld(p,selC.supportLocal.u,selC.supportLocal.v);saLayer.append(make("circle",{cx:x,cy:y,r:SA_R60,fill:"none",stroke:"#2563eb","stroke-width":1.2,"stroke-dasharray":"8 6","vector-effect":"non-scaling-stroke","pointer-events":"none"}));}
    cols.forEach((c,i)=>{const st=saStatus.get(c.id)||{},cd=saDef(c)||d,bad=st.noBase||st.outside||st.notSolid||st.overlap,isSel=c.id===saEdit.sel||saEdit.multi.has(c.id),drag=saEdit.drag&&saEdit.drag.id===c.id;
      const L=drag?saEdit.drag.cur:c.supportLocal,dragBad=drag&&!saEdit.drag.ok;
      const el=make("polygon",{points:saPts(saColPoly(p,L,cd)),fill:bad||dragBad?"#dc2626":"#334155",stroke:isSel?"#2563eb":st.lonely?"#f59e0b":"#0f172a","stroke-width":isSel?3:st.lonely?2.5:1,"vector-effect":"non-scaling-stroke",class:"sa-col",style:"cursor:move"});
      el.dataset.sacol=c.id;saLayer.append(el);
      const [x,y]=saToWorld(p,L.u,L.v),t=make("text",{x,y:y-Math.max(cd.w,cd.h)/2-6*k,"text-anchor":"middle","font-size":12*k,fill:"#0f172a","pointer-events":"none",stroke:"#fff","stroke-width":3*k,"paint-order":"stroke"});t.textContent=String(i+1);saLayer.append(t);});
  }
  // --- režim úprav podpěr ---
  const saPanel=document.createElement("div");saPanel.className="it-floating-panel sa-panel";saPanel.hidden=true;
  ["pointerdown","click","dblclick","wheel"].forEach(ev=>saPanel.addEventListener(ev,e=>e.stopPropagation()));
  document.querySelector(".workspace-wrap").append(saPanel);
  function saColsState(p){return cloneData(saColsOf(p));}
  function saSetCols(p,arr){boards=boards.filter(b=>b.supportParentId!==p.id).concat(cloneData(arr));}
  function saEditStart(p,opts={}){
    if(!p||saEdit)return;if(layerOf(p).locked){showToast(saW("lockedBoard"),4000);return;}
    const existing=saColsOf(p),type=opts.type||existing[0]?.type||Object.keys(defs).find(k=>defs[k].subtype==="sloupek");
    if(!defs[type]){showToast(supportWords()[1],5000);return;}
    if(main3D){main3D=false;set3DVisibility();applyView();}
    supportType=null;zMeasureMode=false;xyMeasureMode=false;
    if(window.ITrackBridge)ITrackBridge.clearSel();
    selectOnly(p.id);
    saEdit={boardId:p.id,S0:opts.S0||snapshot(),entry:saColsState(p),type,layer:p.layer??1,sel:opts.selectCol??null,multi:new Set(),orient:opts.orient||"long",undo:[],redo:[],drag:null,changed:false};
    // změna typu z úvodního dialogu (Ručně u desky, která už sloupky má)
    if(existing.some(c=>c.type!==type)){const d=defs[type];existing.forEach(c=>{c.type=type;c.catalogCode=d.code;c.color=d.productColor;});saEdit.changed=true;}
    saDxfEntry(p);toast.classList.remove("visible");
    document.querySelector(".workspace-wrap").classList.add("sa-editing");
    const pts=boardPolygonPoints(p),xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]);
    fitBounds({minX:Math.min(...xs),minY:Math.min(...ys),maxX:Math.max(...xs),maxY:Math.max(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)},.35,250);
    render();
    // panel vpravo nahoře nesmí zakrýt desku: pohled se posune o polovinu šířky panelu
    {const px=svg.getBoundingClientRect().width,pw=saPanel.getBoundingClientRect().width;if(px>pw*2){view.x+=(pw+24)/2*view.w/px;applyView();}}
  }
  function saEditEnd(save,silent){
    if(!saEdit)return;const p=boards.find(b=>b.id===saEdit.boardId);
    if(p){if(save){const now=JSON.stringify(saColsState(p));if(saEdit.changed||now!==JSON.stringify(saEdit.entry))pushUndoSnapshot(saEdit.S0);}
      else saSetCols(p,saEdit.entry);}
    saEdit=null;saPanel.hidden=true;saLayer.setAttribute("pointer-events","none");
    document.querySelector(".workspace-wrap").classList.remove("sa-editing");
    if(!silent)render();
  }
  function saEditStep(fn){const p=boards.find(b=>b.id===saEdit?.boardId);if(!p)return;saEdit.undo.push(saColsState(p));if(saEdit.undo.length>60)saEdit.undo.shift();saEdit.redo=[];fn(p);render();}
  function saEditUndo(){const p=boards.find(b=>b.id===saEdit?.boardId);if(!p||!saEdit.undo.length)return;saEdit.redo.push(saColsState(p));saSetCols(p,saEdit.undo.pop());if(!saColsOf(p).some(c=>c.id===saEdit.sel))saEdit.sel=null;saEdit.multi=new Set([...saEdit.multi].filter(id=>saColsOf(p).some(c=>c.id===id)));render();}
  function saEditRedo(){const p=boards.find(b=>b.id===saEdit?.boardId);if(!p||!saEdit.redo.length)return;saEdit.undo.push(saColsState(p));saSetCols(p,saEdit.redo.pop());render();}
  const saOthers=(p,exceptId)=>saColsOf(p).filter(c=>c.id!==exceptId).map(c=>c.supportLocal);
  function saSnapLocal(p,d,L){const {W,H}=saDims(p),f=saFoot(d,L.r);let u=Math.round(L.u/SA_GRID)*SA_GRID,v=Math.round(L.v/SA_GRID)*SA_GRID;
    // přichycení k hranám desky (vnější líc sloupku na hraně)
    if(Math.abs(L.u-f.a/2)<SA_EDGE)u=f.a/2;if(Math.abs(W-f.a/2-L.u)<SA_EDGE)u=W-f.a/2;if(Math.abs(L.v-f.b/2)<SA_EDGE)v=f.b/2;if(Math.abs(H-f.b/2-L.v)<SA_EDGE)v=H-f.b/2;
    u=Math.max(f.a/2,Math.min(W-f.a/2,u));v=Math.max(f.b/2,Math.min(H-f.b/2,v));return {u,v,r:L.r||0};}
  function saEditAddAt(p,X,Y){const d=defs[saEdit.type],[u,v]=saToLocal(p,X,Y),{W,H}=saDims(p);if(u<0||v<0||u>W||v>H)return;
    const cols=saColsOf(p),r=cols[cols.length-1]?.supportLocal.r??(W>=H?0:90),Ls=saSnapLocal(p,d,{u,v,r});
    const M=saNearest(p,d,Ls,saOthers(p,null),saGeom(p),120);
    if(!M){showToast(saW("cannot"),4500);return;}
    saEditStep(pp=>{const c=saNewCol(pp,d,saEdit.type,saEdit.layer,M);boards.push(c);saEdit.sel=c.id;saEdit.multi.clear();});
    if(M.u!==Ls.u||M.v!==Ls.v||M.r!==Ls.r)showToast(saW("moved"),2500);}
  const saSelIds=()=>saEdit?[saEdit.sel,...saEdit.multi].filter(id=>id!=null):[];
  // otočení sloupků o 90° kolem vlastního středu; když po otočení nevyhoví, posune se na nejbližší vhodné místo, jinak zůstane
  function saRotateIds(ids){const p=boards.find(b=>b.id===saEdit?.boardId);if(!p)return;const cols=saColsOf(p).filter(c=>ids.includes(c.id));if(!cols.length)return;
    const g=saGeom(p),plan=new Map(cols.map(c=>[c.id,c.supportLocal]));let fail=0,moved=0;
    for(const c of cols){const d=saDef(c),L=saSnapLocal(p,d,{...c.supportLocal,r:((c.supportLocal.r||0)+90)%180});
      const others=saColsOf(p).filter(o=>o.id!==c.id).map(o=>plan.get(o.id)||o.supportLocal),M=saNearest(p,d,L,others,g,120);
      if(!M||M.r!==L.r){fail++;continue;}if(M.u!==L.u||M.v!==L.v)moved++;plan.set(c.id,M);}
    if(fail===cols.length){showToast(cols.length===1?saW("cannot"):saW("rotFail",[fail]),5000);return;}
    saEditStep(()=>{for(const c of cols)c.supportLocal=plan.get(c.id);});
    if(fail)showToast(saW("rotFail",[fail]),5000);else if(moved)showToast(saW("moved"),2500);}
  function saEditRotate(){saRotateIds(saSelIds());}
  function saEditRotateAll(){const p=boards.find(b=>b.id===saEdit?.boardId);if(p)saRotateIds(saColsOf(p).map(c=>c.id));}
  function saEditDelete(){const p=boards.find(b=>b.id===saEdit?.boardId);const ids=saSelIds();if(!p||!ids.length)return;saEditStep(()=>{boards=boards.filter(b=>!ids.includes(b.id));saEdit.sel=null;saEdit.multi.clear();});}
  // KROK 10: smazat všechny sloupky desky (v úpravě – Ctrl+Z i Zrušit je vrátí)
  function saEditDeleteAll(){const p=boards.find(b=>b.id===saEdit?.boardId);if(!p)return;const ids=saColsOf(p).map(c=>c.id);if(!ids.length)return;
    saEditStep(()=>{boards=boards.filter(b=>!ids.includes(b.id));saEdit.sel=null;saEdit.multi.clear();});showToast(saW("delAllDone",[ids.length]),4000);}
  function saEditAuto(){const p=boards.find(b=>b.id===saEdit?.boardId);if(!p)return;const d=defs[saEdit.type],e=saDxfEntry(p);
    const run=()=>{const res=saAutoLayout(p,d,saEdit.orient);if(res.tooSmall){showToast(saW("tooSmall"),4000);return;}
      saEditStep(pp=>{boards=boards.filter(b=>b.supportParentId!==pp.id);res.cols.forEach(L=>boards.push(saNewCol(pp,d,saEdit.type,saEdit.layer,L)));saEdit.sel=null;});
      if(res.failed)showToast(saW("failedN",[res.failed]),6000);};
    if(e?.state==="loading")e.promise.then(()=>{if(saEdit)run();});else run();}
  function saRenderPanel(){
    if(!saEdit){saPanel.hidden=true;return;}const p=boards.find(b=>b.id===saEdit.boardId);if(!p)return;
    const d=defs[saEdit.type],cols=saColsOf(p),e=saDxfEntry(p),dims=saBoardDef(p);
    const esc=s=>String(s).replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));
    let dx;if(e?.state==="ok"){dx=esc(saW("dxfOk",[e.manual?e.manual.replace(/\.dxf$/i,""):e.code]));if(e.geom.sizeWarn)dx+=`<br><span class="sa-warn">⚠ ${esc(saW("dxfSize",[saNum(e.geom.sizeWarn.w),saNum(e.geom.sizeWarn.h),saNum(dims.W),saNum(dims.H)]))}</span>`;if(e.geom.unclosed)dx+=`<br><span class="sa-warn">${esc(saW("dxfOpen",[e.geom.unclosed]))}</span>`;}
    else if(e?.state==="loading")dx=esc(saW("dxfLoading"));
    else dx=`<span class="sa-info">${esc(saW(e?.state==="error"?"dxfError":"dxfNone",[e?.code||boardCode(p)])+saDxfWhy(e))}</span> <button type="button" class="sa-load lp-link">${esc(saW("dxfLoad"))}</button>`;
    const issues=[];cols.forEach(c=>{const st=saStatus.get(c.id);if(!st)return;const t=saIssueTexts(st,c);if(t.length)issues.push(`<li class="sa-err" data-c="${c.id}">${st.index}: ${esc(t.join("; "))}</li>`);if(st.lonely)issues.push(`<li class="sa-warnli" data-c="${c.id}">${st.index}: ${esc(saW("lonely"))}</li>`);});
    saPanel.innerHTML=`<strong>${esc(saW("title"))} ${esc(boardCode(p))}</strong>
      <div class="sa-row">${esc(saW("type"))}: <b>${esc(d?d.code+" · "+partName(d)+" · "+cm(d.t)+" cm":saEdit.type)}</b> · ${esc(saW("count"))}: <b>${cols.length}</b></div>
      <div class="sa-row sa-dxf">${dx}</div>
      ${issues.length?`<ul class="sa-issues">${issues.join("")}</ul>`:`<div class="sa-row sa-ok">${esc(saW("noIssues"))}</div>`}
      <div class="sa-actions sa-rot"><button type="button" class="sa-rotsel"${saSelIds().length?'':' disabled'}>${esc(saW("rotSel"))}</button><button type="button" class="sa-rotall"${cols.length?'':' disabled'}>${esc(saW("rotAll"))}</button></div>
      <div class="sa-actions sa-rot"><button type="button" class="sa-delsel"${saSelIds().length?'':' disabled'}>${esc(saW("delSel"))}</button><button type="button" class="sa-delall kb-danger"${cols.length?'':' disabled'}>${esc(saW("delAll"))}</button></div>
      <label class="sa-row sa-orient-row">${esc(saW("orient"))} (${esc(saW("auto"))}): </label>
      <div class="sa-hint">${esc(saW("hint"))}</div>
      <div class="sa-actions"><button type="button" class="sa-auto">${esc(saW("auto"))}</button><span style="flex:1"></span><button type="button" class="sa-cancel">${esc(saW("cancel"))}</button><button type="button" class="sa-done it-primary">${esc(saW("done"))}</button></div>`;
    saPanel.querySelector(".sa-auto").onclick=saEditAuto;saPanel.querySelector(".sa-rotsel").onclick=saEditRotate;saPanel.querySelector(".sa-rotall").onclick=saEditRotateAll;saPanel.querySelector(".sa-delsel").onclick=saEditDelete;saPanel.querySelector(".sa-delall").onclick=saEditDeleteAll;
    {const os=saOrientSelect(saEdit.orient);os.onchange=()=>{saEdit.orient=os.value;};saPanel.querySelector(".sa-orient-row").append(os);}saPanel.querySelector(".sa-cancel").onclick=()=>saEditEnd(false);saPanel.querySelector(".sa-done").onclick=()=>saEditEnd(true);
    saPanel.querySelector(".sa-load")?.addEventListener("click",()=>saPickDxfFile(p));
    saPanel.querySelectorAll(".sa-issues li").forEach(li=>li.onclick=()=>{saEdit.sel=+li.dataset.c;saEdit.multi.clear();render();});
    saPanel.hidden=false;
  }
  // ukazatel: tažení sloupku, klepnutí do prázdna přidá sloupek
  saLayer.addEventListener("pointerdown",e=>{
    if(!saEdit||e.button!==0)return;e.preventDefault();e.stopPropagation();
    const p=boards.find(b=>b.id===saEdit.boardId);if(!p)return;const pt=point(e),t=e.target.closest?.("[data-sacol]");
    if(t&&e.shiftKey){const id=+t.dataset.sacol;if(saEdit.sel===id){const rest=[...saEdit.multi];saEdit.sel=rest.shift()??null;saEdit.multi=new Set(rest);}
      else if(saEdit.multi.has(id))saEdit.multi.delete(id);else if(saEdit.sel==null)saEdit.sel=id;else saEdit.multi.add(id);render();return;}
    if(t){const c=saColsOf(p).find(x=>x.id===+t.dataset.sacol);if(!c)return;if(saEdit.sel!==c.id&&!saEdit.multi.has(c.id))saEdit.multi.clear();saEdit.sel=c.id;const [u,v]=saToLocal(p,pt.x,pt.y);
      saEdit.drag={id:c.id,pointerId:e.pointerId,su:u,sv:v,start:{...c.supportLocal},cur:{...c.supportLocal},ok:true,moved:false,cx:e.clientX,cy:e.clientY};}
    else saEdit.drag={empty:true,pointerId:e.pointerId,cx:e.clientX,cy:e.clientY,x:pt.x,y:pt.y};
    try{svg.setPointerCapture(e.pointerId);}catch(err){}
    render();
  });
  svg.addEventListener("pointermove",e=>{
    const D=saEdit?.drag;if(!D||D.pointerId!==e.pointerId)return;e.stopImmediatePropagation();if(D.empty)return;
    if(!D.moved&&Math.hypot(e.clientX-D.cx,e.clientY-D.cy)<NASTAVENI.prahZahajeniPresunuPx)return;D.moved=true;
    const p=boards.find(b=>b.id===saEdit.boardId),c=p&&saColsOf(p).find(x=>x.id===D.id);if(!c)return;const d=saDef(c),pt=point(e),[u,v]=saToLocal(p,pt.x,pt.y);
    D.cur=saSnapLocal(p,d,{u:D.start.u+u-D.su,v:D.start.v+v-D.sv,r:D.start.r});D.ok=saValid(p,d,D.cur,saOthers(p,c.id),saGeom(p));
    saLayer.replaceChildren();saRenderEdit();
  },true);
  const saPointerEnd=e=>{
    const D=saEdit?.drag;if(!D||D.pointerId!==e.pointerId)return;e.stopImmediatePropagation();saEdit.drag=null;
    try{if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);}catch(err){}
    const p=boards.find(b=>b.id===saEdit.boardId);if(!p)return;
    if(D.empty){if(e.type==="pointerup"&&Math.hypot(e.clientX-D.cx,e.clientY-D.cy)<NASTAVENI.prahZahajeniPresunuPx)saEditAddAt(p,D.x,D.y);else render();return;}
    const c=saColsOf(p).find(x=>x.id===D.id);if(!c||!D.moved||e.type!=="pointerup"){render();return;}
    const d=saDef(c);let M=D.ok?D.cur:saNearest(p,d,D.cur,saOthers(p,c.id),saGeom(p),150);
    if(!M){showToast(saW("cannot"),4500);render();return;}
    if(M.u===D.start.u&&M.v===D.start.v&&M.r===D.start.r){render();return;}
    saEditStep(()=>{c.supportLocal=M;});if(!D.ok)showToast(saW("moved"),2500);
  };
  svg.addEventListener("pointerup",saPointerEnd,true);svg.addEventListener("pointercancel",saPointerEnd,true);
  // klávesy v režimu úprav mají přednost před ostatními zkratkami
  window.addEventListener("keydown",e=>{
    if(!saEdit)return;const tag=(e.target?.tagName||"").toLowerCase();if(tag==="input"||tag==="select"||tag==="textarea"||document.querySelector("dialog[open]"))return;
    const k=e.key,ctrl=e.ctrlKey||e.metaKey;let used=true;
    if(k==="Escape")saEditEnd(false);else if(k==="Enter")saEditEnd(true);
    else if(k==="Delete"||k==="Backspace")saEditDelete();
    else if(!ctrl&&k.toLowerCase()==="r")saEditRotate();
    else if(ctrl&&!e.shiftKey&&k.toLowerCase()==="z")saEditUndo();
    else if(ctrl&&(k.toLowerCase()==="y"||(e.shiftKey&&k.toLowerCase()==="z")))saEditRedo();
    else if(["+","-","=","_","Tab","Shift","Control","Alt","Meta"].includes(k)||/^F\d+$/.test(k))used=false;
    if(used){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  // dvojklik na sloupek (obrys je vidět u vybrané desky) otevře úpravy podpěr.
  // Vlastní rozpoznání: první klepnutí překreslí výkres a prohlížeč pak událost dblclick nevyšle.
  let saLastDown=null;
  svg.addEventListener("pointerdown",e=>{
    if(e.button!==0||e.shiftKey||saEdit||main3D||supportType||zMeasureMode||xyMeasureMode||drawingArea||connectionSource){saLastDown=null;return;}
    const now=performance.now(),last=saLastDown;saLastDown={t:now,x:e.clientX,y:e.clientY};
    if(!last||now-last.t>450||Math.hypot(e.clientX-last.x,e.clientY-last.y)>6)return;
    const pt=point(e),pb=primaryBoard();
    const hits=boards.filter(c=>{if(!isSaCol(c))return false;const p=saParent(c);return p&&editableBoard(p)&&pointInPolygon(pt.x,pt.y,boardPolygonPoints(c));});
    if(!hits.length)return;hits.sort((a,b)=>(b.supportParentId===pb?.id)-(a.supportParentId===pb?.id));
    saLastDown=null;e.preventDefault();e.stopImmediatePropagation();drag=null;const c=hits[0];saEditStart(saParent(c),{selectCol:c.id});
  },true);
  // ukázat sloupek z Kontrol: vybere jeho desku a posune na něj pohled
  function saShow(id){if(saEdit)return;const c=boards.find(b=>b.id===id);if(!c)return;const p=saParent(c);if(!p)return;
    if(main3D){main3D=false;set3DVisibility();applyView();}if(window.ITrackBridge)ITrackBridge.clearSel();selectOnly(p.id);render();
    const pts=boardPolygonPoints(p),xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]);fitBounds({minX:Math.min(...xs),minY:Math.min(...ys),maxX:Math.max(...xs),maxY:Math.max(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)},.3,250);
    const d=saDef(c);if(d){const cp=saColPoly(p,c.supportLocal,d);setTimeout(()=>kbFlash(cp),60);}}
  // --- úvodní dialog „Podepřít základní desku“ ---
  function supportGap(parent){
    const below=boards.filter(b=>b.id!==parent.id&&!isSaCol(b)&&b.category!=="ostatní"&&(b.z??0)+b.t<=(parent.z??0)+.01&&footprintsOverlap(parent,b));
    if(!below.length)return null;
    return (parent.z??0)-Math.max(...below.map(b=>(b.z??0)+b.t));
  }
  function previewSupports(parent){
    const words=supportWords(),posts=Object.entries(defs).filter(([key,d])=>d.subtype==="sloupek");
    if(isSaCol(parent))parent=saParent(parent)||parent;
    if(!posts.length||saCat(parent)!=="deska"||parent.shape!=="rect"||parent.rondela||parent.w>1200||parent.h>1200||layerOf(parent).locked){showToast(words[3],5000);return;}
    const gap=supportGap(parent),entry=saDxfEntry(parent,true),existing=saColsOf(parent);
    const dialog=document.createElement("dialog"),body=document.createElement("div");dialog.className="support-dialog";body.style.cssText="padding:16px;max-width:540px;line-height:1.5";
    const head=document.createElement("strong");head.textContent=words[0]+" · "+boardCode(parent);head.style.display="block";head.style.marginBottom="8px";
    const choice=document.createElement("select");choice.style.width="100%";
    posts.forEach(([key,d])=>{const o=document.createElement("option");o.value=key;o.textContent=`${d.code} · ${partName(d)} · ${cm(d.t)} cm`;choice.append(o);});
    const auto=document.createElement("button");auto.type="button";auto.textContent={cs:"Vybrat podle odstupu základních desek",en:"Choose by baseboard clearance",de:"Nach Basisplattenabstand wählen",fr:"Choisir selon l’écart des modules de base"}[currentLang];
    choice.value=existing[0]?.type&&posts.some(([k])=>k===existing[0].type)?existing[0].type:posts[0][0];
    const orientSelect=saOrientSelect("long");
    const details=document.createElement("div"),dxfInfo=document.createElement("div");dxfInfo.className="small";dxfInfo.style.marginTop="6px";
    const bAuto=document.createElement("button"),bManual=document.createElement("button"),no=document.createElement("button");
    bAuto.type=bManual.type=no.type="button";bAuto.textContent=saW("auto");bAuto.title=saW("dlgAuto");bManual.textContent=saW("manual");bManual.title=saW("dlgManual");bAuto.className="it-primary";no.textContent=words[9];
    let d;
    function refreshDxf(){const e=entry;dxfInfo.replaceChildren();if(!e)return;
      if(e.state==="ok"){dxfInfo.textContent=saW("dxfOk",[e.code])+(e.geom.sizeWarn?" ⚠ "+saW("dxfSize",[saNum(e.geom.sizeWarn.w),saNum(e.geom.sizeWarn.h),saNum(saBoardDef(parent).W),saNum(saBoardDef(parent).H)]):"");}
      else if(e.state==="loading")dxfInfo.textContent=saW("dxfLoading");
      else{dxfInfo.textContent=saW(e.state==="error"?"dxfError":"dxfNone",[e.code])+saDxfWhy(e)+" ";const l=document.createElement("button");l.type="button";l.className="lp-link";l.textContent=saW("dxfLoad");l.style.margin="0";l.onclick=()=>saPickDxfFile(parent,()=>{if(dialog.isConnected)refreshDxf();});dxfInfo.append(l);}}
    function refresh(){d=defs[choice.value];
      details.textContent=`${words[5]}: ${cm(d.t)} cm. ${words[6]}: ${cm((parent.z??0)-d.t)} cm.`+(existing.length?" "+saW("existing",[existing.length]):"");
      if(gap!==null){
        const gapInfo=document.createElement("div");
        gapInfo.textContent=`${{cs:"Volná mezera mezi základními deskami",en:"Clear gap between baseboards",de:"Freier Basisplattenabstand",fr:"Espace libre entre modules de base"}[currentLang]}: ${cm(gap)} cm. Δ = ${cm(d.t-gap)} cm.`;
        if(Math.abs(d.t-gap)>.1)gapInfo.style.cssText="color:#c62828;font-weight:600";
        details.append(gapInfo);
      }
      refreshDxf();
    }
    auto.onclick=()=>{if(gap===null){showToast(words[7],4000);return;}
      const sorted=[...posts].sort((a,b)=>Math.abs(a[1].t-gap)-Math.abs(b[1].t-gap)||a[1].t-b[1].t);
      choice.value=sorted[0][0];refresh();};
    choice.onchange=refresh;
    const modes=document.createElement("div");modes.className="small";modes.style.marginTop="8px";modes.textContent=saW("dlgAuto")+" "+saW("dlgManual");
    const layerInfo=document.createElement("div");layerInfo.className="small";layerInfo.textContent=tr("layerLabel")+": "+layerName(layerOf(parent))+" – "+saW("sameLayer");
    const orientRow=document.createElement("label");orientRow.className="small";orientRow.style.cssText="display:block;margin-top:6px";orientRow.append(document.createTextNode(saW("orient")+": "),orientSelect);
    body.append(head,choice,auto,layerInfo,orientRow,details,dxfInfo,modes,bAuto,bManual,no);dialog.append(body);document.body.append(dialog);
    const close=()=>{dialog.close();dialog.remove();};no.onclick=close;dialog.oncancel=()=>dialog.remove();
    if(entry?.state==="loading")entry.promise.then(()=>{if(dialog.isConnected)refreshDxf();});
    bAuto.onclick=async()=>{const insertLayer=parent.layer??1;
      if(entry?.state==="loading"){bAuto.disabled=true;await entry.promise;}
      const res=saAutoLayout(parent,d,orientSelect.value);close();supportType=null;
      if(res.tooSmall){showToast(saW("tooSmall"),4000);render();return;}
      saveForUndo();boards=boards.filter(b=>b.supportParentId!==parent.id);
      res.cols.forEach(L=>boards.push(saNewCol(parent,d,choice.value,insertLayer,L)));
      selectOnly(parent.id);render();
      showToast(saW("placedN",[res.cols.length,boardCode(parent)])+(res.failed?" "+saW("failedN",[res.failed]):""),res.failed?7000:3500);};
    bManual.onclick=()=>{const S0=snapshot();close();supportType=null;
      saEditStart(parent,{type:choice.value,S0,orient:orientSelect.value});};
    refresh();dialog.showModal();
  }
  // ===== KROK 40: „Připojit základní desku“ – malá deska přišroubovaná k sousední podepřené desce (bez vlastní podpory) =====
  let joinMode=null; // {child:id|null}
  function joinWords(){return {
    cs:{lbl:"připojena k",btn:"Připojit základní desku",start:"Klikněte na desku bez podpory, kterou chcete přišroubovat k sousední podepřené desce. Kliknutím na už připojenou desku ji odpojíte. Opětovným kliknutím na tlačítko režim ukončíte.",
      pickP:"Teď klikněte na podepřenou desku, ke které se deska {0} přišroubuje.",done:"Deska {0} je připojená k desce {1} – posouvá se s ní a počítá se jako podepřená.",undone:"Deska {0} je odpojená.",
      notBoard:"Vyberte základní desku.",locked:"Deska je v zamčené vrstvě.",rondela:"Desku Rondely nelze připojit.",supported:"Deska {0} už má podporu (rám, sloupky SA nebo podlahu) – připojit lze jen desku bez podpory.",
      isParent:"K desce {0} jsou připojené jiné desky – sama se připojit nemůže.",chain:"Deska {0} je sama připojená – připojit lze jen přímo k desce podepřené rámem nebo sloupky SA.",
      unsup:"Deska {0} není podepřená rámem ani sloupky SA.",z:"Horní plochy desek nejsou ve stejné výšce (rozdíl {0} mm).",gap:"Desky se nedotýkají (mezera {0} mm) – posuňte desku těsně k sousední.",overlap:"Desky se překrývají.",same:"Vyberte jinou desku."},
    en:{lbl:"joined to",btn:"Join baseboard",start:"Click a baseboard without support that you want to screw to a neighbouring supported baseboard. Click an already joined baseboard to unjoin it. Click the button again to finish.",
      pickP:"Now click the supported baseboard that {0} will be screwed to.",done:"Baseboard {0} is joined to {1} – it moves with it and counts as supported.",undone:"Baseboard {0} is unjoined.",
      notBoard:"Select a baseboard.",locked:"The baseboard is on a locked layer.",rondela:"A Rondela baseboard cannot be joined.",supported:"Baseboard {0} already has support (frame, SA struts or floor) – only a baseboard without support can be joined.",
      isParent:"Other baseboards are joined to {0} – it cannot be joined itself.",chain:"Baseboard {0} is joined itself – join only directly to a baseboard supported by a frame or SA struts.",
      unsup:"Baseboard {0} is not supported by a frame or SA struts.",z:"The top surfaces are not at the same height (difference {0} mm).",gap:"The baseboards do not touch (gap {0} mm) – move the baseboard right next to its neighbour.",overlap:"The baseboards overlap.",same:"Select another baseboard."},
    de:{lbl:"angeschlossen an",btn:"Basisplatte anschließen",start:"Klicken Sie auf eine Basisplatte ohne Unterstützung, die an eine benachbarte abgestützte Basisplatte geschraubt werden soll. Ein Klick auf eine bereits angeschlossene Basisplatte löst sie. Erneuter Tastenklick beendet den Modus.",
      pickP:"Klicken Sie jetzt auf die abgestützte Basisplatte, an die {0} geschraubt wird.",done:"Basisplatte {0} ist an {1} angeschlossen – sie bewegt sich mit ihr und gilt als abgestützt.",undone:"Basisplatte {0} ist gelöst.",
      notBoard:"Wählen Sie eine Basisplatte.",locked:"Die Basisplatte liegt auf einer gesperrten Ebene.",rondela:"Eine Rondela-Basisplatte kann nicht angeschlossen werden.",supported:"Basisplatte {0} hat bereits eine Unterstützung (Rahmen, Stützen SA oder Boden) – nur eine Basisplatte ohne Unterstützung kann angeschlossen werden.",
      isParent:"An {0} sind andere Basisplatten angeschlossen – sie kann nicht selbst angeschlossen werden.",chain:"Basisplatte {0} ist selbst angeschlossen – nur direkt an eine durch Rahmen oder Stützen SA abgestützte Basisplatte anschließen.",
      unsup:"Basisplatte {0} ist weder durch einen Rahmen noch durch Stützen SA abgestützt.",z:"Die Oberseiten liegen nicht auf gleicher Höhe (Unterschied {0} mm).",gap:"Die Basisplatten berühren sich nicht (Lücke {0} mm) – schieben Sie die Basisplatte direkt an die benachbarte.",overlap:"Die Basisplatten überlappen sich.",same:"Wählen Sie eine andere Basisplatte."},
    fr:{lbl:"raccordé à",btn:"Raccorder le module de base",start:"Cliquez sur un module de base sans support à visser à un module voisin soutenu. Cliquez sur un module déjà raccordé pour le détacher. Recliquez sur le bouton pour terminer.",
      pickP:"Cliquez maintenant sur le module de base soutenu auquel {0} sera vissé.",done:"Le module {0} est raccordé à {1} – il se déplace avec lui et compte comme soutenu.",undone:"Le module {0} est détaché.",
      notBoard:"Sélectionnez un module de base.",locked:"Le module de base est sur un calque verrouillé.",rondela:"Un module de base Rondela ne peut pas être raccordé.",supported:"Le module {0} a déjà un support (cadre, colonnes SA ou sol) – seul un module sans support peut être raccordé.",
      isParent:"D’autres modules sont raccordés à {0} – il ne peut pas être raccordé lui-même.",chain:"Le module {0} est lui-même raccordé – raccordez uniquement directement à un module soutenu par un cadre ou des colonnes SA.",
      unsup:"Le module {0} n’est soutenu ni par un cadre ni par des colonnes SA.",z:"Les surfaces supérieures ne sont pas à la même hauteur (différence {0} mm).",gap:"Les modules ne se touchent pas (écart {0} mm) – placez le module contre son voisin.",overlap:"Les modules se chevauchent.",same:"Sélectionnez un autre module."}
  }[currentLang]||{};}
  const joinT=(k,a=[])=>String(joinWords()[k]||"").replace(/\{(\d)\}/g,(x,i)=>a[+i]);
  const joinName=b=>boardCode(b)+" #"+b.id;
  function joinBtnSync(){const jb=document.getElementById("joinBoardBtn");if(!jb)return;jb.textContent=joinWords().btn;jb.style.background=joinMode?"#000":"#fff";jb.style.color=joinMode?"#fff":"#000";}
  function joinSegDist(a,b,c,d){const ds=(p,q,r)=>{const vx=r[0]-q[0],vy=r[1]-q[1],L=vx*vx+vy*vy;let t=L?((p[0]-q[0])*vx+(p[1]-q[1])*vy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-q[0]-t*vx,p[1]-q[1]-t*vy);};return Math.min(ds(a,c,d),ds(b,c,d),ds(c,a,b),ds(d,a,b));}
  function joinPolyDist(P,Q){let m=Infinity;for(let i=0;i<P.length;i++)for(let j=0;j<Q.length;j++)m=Math.min(m,joinSegDist(P[i],P[(i+1)%P.length],Q[j],Q[(j+1)%Q.length]));return m;}
  function joinPick(b){if(isSaCol(b)){const p=saParent(b);if(p)b=p;}
    const cat=x=>x.category||productFor(x)?.category;if(cat(b)!=="deska"){showToast(joinT("notBoard"),4000);return;}
    if(layerOf(b).locked){showToast(joinT("locked"),4000);return;}
    if(joinMode.child==null){
      if(b.joinParentId!=null){saveForUndo();delete b.joinParentId;delete b.joinLocal;render();showToast(joinT("undone",[joinName(b)]),5000);return;}
      if(b.rondela){showToast(joinT("rondela"),5000);return;}
      if(boards.some(q=>q.joinParentId===b.id)){showToast(joinT("isParent",[joinName(b)]),6000);return;}
      if(saColsOf(b).length||!findUnsupportedBoards0().some(q=>q.id===b.id)){showToast(joinT("supported",[joinName(b)]),7000);return;}
      joinMode.child=b.id;selectedIds.clear();selectedIds.add(b.id);primaryId=b.id;render();showToast(joinT("pickP",[joinName(b)]),8000);return;}
    const c=boards.find(q=>q.id===joinMode.child);if(!c){joinMode.child=null;return;}
    if(b.id===c.id){joinMode.child=null;render();showToast(joinT("start"),8000);return;}
    if(b.joinParentId!=null){showToast(joinT("chain",[joinName(b)]),7000);return;}
    if(b.rondela||findUnsupportedBoards0().some(q=>q.id===b.id)){showToast(joinT("unsup",[joinName(b)]),6000);return;}
    const dz=((c.z??0)+c.t)-((b.z??0)+b.t);if(Math.abs(dz)>1){showToast(joinT("z",[cm(Math.abs(dz)*10)]),7000);return;}
    const P=boardPolygonPoints(c),Q=boardPolygonPoints(b);if(polygonsPenetrate(P,Q)){showToast(joinT("overlap"),6000);return;}
    const g=joinPolyDist(P,Q);if(g>1){showToast(joinT("gap",[cm(g*10)]),7000);return;}
    saveForUndo();const [u,v]=saToLocal(b,c.x+c.w/2,c.y+c.h/2);c.joinParentId=b.id;c.joinLocal={u,v,r:((((c.rot||0)-(b.rot||0))%360)+360)%360,dz:(c.z??0)-(b.z??0)};
    joinMode.child=null;selectedIds.clear();selectedIds.add(b.id);primaryId=b.id;render();showToast(joinT("done",[joinName(c),joinName(b)]),7000);}
  document.getElementById("joinBoardBtn").onclick=()=>{
    if(joinMode){joinMode=null;render();return;}
    if(saReady&&saEdit)return;supportType=null;joinMode={child:null};render();showToast(joinT("start"),8000);};
  document.getElementById("supportBoardBtn").onclick=()=>{joinMode=null;
    if(saEdit)return;
    if(activeLayer===4){openPlanDialog();return;}
    if(supportType){supportType=null;render();return;}
    if(layers[activeLayer].locked){showToast(tr("lockedActive"),4000);return;}
    if(!Object.values(defs).some(d=>d.subtype==="sloupek")){showToast(supportWords()[1],5000);return;}
    supportInsertLayer=kbBoardLayer();supportType=Object.keys(defs).find(key=>defs[key].subtype==="sloupek");zMeasureMode=false;zMeasureIds=[];showToast(supportWords()[2],7000);render();
  };
  // tlačítko „Upravit podpěry“ v plovoucí nabídce vybrané desky
  const saEditBtn=document.createElement("button");saEditBtn.type="button";saEditBtn.className="sa-edit-btn";
  saEditBtn.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:middle"><path d="M3 6h18v3H3z"/><path d="M6 9v10M18 9v10M4.5 19h3M16.5 19h3"/><path d="m14 13 3-3 2 2-3 3h-2z"/></svg>';
  saEditBtn.onclick=()=>{const b=primaryBoard();if(b)saEditStart(b);};
  swapPanel.insertBefore(saEditBtn,swapButton);
  function saSyncEditBtn(b){const show=!!b&&!saEdit&&saColsOf(b).length>0&&!layerOf(b).locked;saEditBtn.hidden=!show;saEditBtn.title=saW("edit");saEditBtn.setAttribute("aria-label",saW("edit"));}
  saReady=true;


  function collisionWords(){return {
    cs:["Možné kolize dílů", "Díly se prostorově překrývají. Můžete pokračovat v práci i exportu.", "Žádné prostorové kolize dílů."],
    en:["Possible part collisions", "Parts overlap in space. You can continue editing and exporting.", "No part collisions."],
    de:["Mögliche Kollisionen", "Teile überschneiden sich räumlich. Bearbeitung und Export bleiben möglich.", "Keine räumlichen Kollisionen."],
    fr:["Collisions possibles", "Des pièces se chevauchent dans l’espace. Vous pouvez continuer et exporter.", "Aucune collision entre les pièces."]}[currentLang];}
  // Positive volume only; touching faces/edges are valid connections. Tolerance: 0.1 mm.
  function polygonsPenetrate(pa,pb){
    for(const poly of [pa,pb])for(let i=0;i<poly.length;i++){
      const q=poly[i],r=poly[(i+1)%poly.length],length=Math.hypot(r[0]-q[0],r[1]-q[1]);if(!length)continue;
      const nx=-(r[1]-q[1])/length,ny=(r[0]-q[0])/length;
      const aa=pa.map(p=>p[0]*nx+p[1]*ny),bb=pb.map(p=>p[0]*nx+p[1]*ny);
      if(Math.min(Math.max(...aa),Math.max(...bb))-Math.max(Math.min(...aa),Math.min(...bb))<=.1)return false;
    }return true;
  }
  function findPartCollisions(){
    const items=boards.filter(b=>!b.freeRondelaSegment).map(b=>{const solids=collisionSolids(b),pts=solids.flatMap(s=>s.pts);return {b,solids,minX:Math.min(...pts.map(p=>p[0])),maxX:Math.max(...pts.map(p=>p[0])),minY:Math.min(...pts.map(p=>p[1])),maxY:Math.max(...pts.map(p=>p[1]))};}).sort((a,b)=>a.minX-b.minX);
    const pairs=[];
    for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
      const a=items[i],b=items[j];if(b.minX>=a.maxX-.1)break;
      if(Math.min(a.maxY,b.maxY)-Math.max(a.minY,b.minY)<=.1)continue;
      if(a.solids.some(x=>b.solids.some(y=>Math.min(x.z+x.height,y.z+y.height)-Math.max(x.z,y.z)>.1&&polygonsPenetrate(x.pts,y.pts))))pairs.push([a.b,b.b]);
    }return pairs;
  }
  let collisionTimer;
  // KROK 44: díly v kolizi dostanou stejný červený přerušovaný obrys jako segmenty drah (třída .coll)
  function scheduleCollisionCheck(){clearTimeout(collisionTimer);collisionTimer=setTimeout(()=>{
    const pairs=findPartCollisions();workspaceCollisionCount=pairs.length;updateWarning();
    const ids=new Set(pairs.flatMap(([a,b])=>[a.id,b.id]));for(const id of (window.ITrackBridge?.collBoardIds?.()||[]))ids.add(id); /* KROK 45: i desky, do kterých zasahuje dráha */const changed=ids.size!==partCollIds.size||[...ids].some(id=>!partCollIds.has(id));
    partCollIds=ids;if(changed)render();
  },120);}
  let unsupportedHighlight=false;
  const unsupportedOutline=make("g",{"pointer-events":"none"});svg.append(unsupportedOutline);
  const clearUnsupported=document.createElement("button");clearUnsupported.hidden=true;
  clearUnsupported.className="it-alert-btn";
  document.querySelector(".workspace-wrap").append(clearUnsupported);
  function positionClearUnsupported(){clearUnsupported.style.top=(warningBanner.classList.contains("visible")?warningBanner.offsetTop+warningBanner.offsetHeight+8:12)+"px";}
  new ResizeObserver(positionClearUnsupported).observe(warningBanner);
  function highlightWords(){return {cs:["Zvýraznit nepodepřené","Vypnout zvýraznění"],en:["Highlight unsupported baseboards","Clear highlighting"],de:["Basisplatten ohne Unterstützung markieren","Markierung ausschalten"],fr:["Repérer les modules de base sans support","Effacer le repérage"]}[currentLang];}
  function offsetSupportOutline(points,distance=10){
    const area=points.reduce((sum,p,i)=>{const q=points[(i+1)%points.length];return sum+p[0]*q[1]-q[0]*p[1];},0),sign=area>=0?1:-1;
    const lines=points.map((p,i)=>{const q=points[(i+1)%points.length],dx=q[0]-p[0],dy=q[1]-p[1],length=Math.hypot(dx,dy);return {p:[p[0]+sign*dy/length*distance,p[1]-sign*dx/length*distance],v:[dx,dy]};});
    return lines.map((line,i)=>{const prev=lines[(i+lines.length-1)%lines.length],cross=prev.v[0]*line.v[1]-prev.v[1]*line.v[0];if(Math.abs(cross)<1e-9)return line.p;const dx=line.p[0]-prev.p[0],dy=line.p[1]-prev.p[1],t=(dx*line.v[1]-dy*line.v[0])/cross;return [prev.p[0]+t*prev.v[0],prev.p[1]+t*prev.v[1]];});
  }
  function renderUnsupportedHighlight(){
    svg.append(unsupportedOutline);unsupportedOutline.replaceChildren();clearUnsupported.hidden=!unsupportedHighlight||main3D;clearUnsupported.textContent=highlightWords()[1];positionClearUnsupported();
    if(!unsupportedHighlight)return;
    findUnsupportedBoards().forEach(b=>unsupportedOutline.append(make("polygon",{points:offsetSupportOutline(boardPolygonPoints(b)).map(p=>p.join(",")).join(" "),fill:"none",stroke:"#c62828","stroke-width":4,"stroke-dasharray":"8 5","vector-effect":"non-scaling-stroke"})));
  }
  clearUnsupported.onclick=()=>{unsupportedHighlight=false;renderUnsupportedHighlight();};
  document.getElementById("partsHighlight").onclick=()=>{
    const missing=findUnsupportedBoards();if(!missing.length)return;
    unsupportedHighlight=true;main3D=false;set3DVisibility();document.getElementById("partsDialog").close();
    const points=missing.flatMap(boardPolygonPoints),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    fitBounds({minX:Math.min(...xs),minY:Math.min(...ys),maxX:Math.max(...xs),maxY:Math.max(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)});
    render();
  };
  function sharedBoardEdge(a,b){
    const pa=boardPolygonPoints(a),pb=boardPolygonPoints(b),tolerance=1;
    for(let i=0;i<pa.length;i++){
      const p=pa[i],q=pa[(i+1)%pa.length],dx=q[0]-p[0],dy=q[1]-p[1],length=Math.hypot(dx,dy);if(!length)continue;
      const ux=dx/length,uy=dy/length;
      for(let j=0;j<pb.length;j++){
        const r=pb[j],t=pb[(j+1)%pb.length];
        if(Math.abs((r[0]-p[0])*uy-(r[1]-p[1])*ux)>tolerance||Math.abs((t[0]-p[0])*uy-(t[1]-p[1])*ux)>tolerance)continue;
        const start=(r[0]-p[0])*ux+(r[1]-p[1])*uy,end=(t[0]-p[0])*ux+(t[1]-p[1])*uy;
        if(Math.min(length,Math.max(start,end))-Math.max(0,Math.min(start,end))>tolerance)return true;
      }
    }return false;
  }
  function triangleAttachedToRectangle(b){
    return b.shape==="triangle"&&boards.some(other=>other.id!==b.id&&other.shape==="rect"&&(other.category||productFor(other)?.category)==="deska"&&Math.abs((b.z??0)+b.t-(other.z??0)-other.t)<=1&&!polygonsPenetrate(boardPolygonPoints(b),boardPolygonPoints(other))&&sharedBoardEdge(b,other));
  }
  // KROK 40: připojená deska (joinParentId) je podepřená, když je podepřená deska, ke které je přišroubovaná (jen přímo, bez řetězení)
  function findUnsupportedBoards(){const raw=findUnsupportedBoards0(),bad=new Set(raw.map(b=>b.id));
    return raw.filter(b=>{if(b.joinParentId==null)return true;const p=boards.find(q=>q.id===b.joinParentId);return !p||bad.has(p.id)||p.joinParentId!=null;});}
  function findUnsupportedBoards0(){
    const category=b=>b.category||productFor(b)?.category;
    const supports=boards.filter(b=>{const d=productFor(b);return category(b)==="ram"||category(b)==="deska"||b.subtype==="sloupek"||d?.subtype==="sloupek";}).map(b=>({b,solids:objectSolids(b)}));
    // A positive footprint intersection and surface contact within 1 mm suffice.
    return boards.filter(b=>category(b)==="deska"&&(b.z??0)>1/* KROK 26: deska na podlaze (Z = 0) je podepřená podlahou */&&!triangleAttachedToRectangle(b)&&!supports.some(({b:s,solids})=>s.id!==b.id&&solids.some(solid=>solid.z<(b.z??0)&&Math.abs(solid.z+solid.height-(b.z??0))<=1&&polygonsPenetrate(boardPolygonPoints(b),solid.pts))));
  }
  function renderSupportReport(){
    const missing=findUnsupportedBoards(),node=document.getElementById("partsSupports");node.hidden=!missing.length;
    const text={cs:"U těchto základních desek nebyla nalezena podpora",en:"No support was found beneath these baseboards",de:"Unter diesen Basisplatten wurde keine Unterstützung gefunden",fr:"Aucun support n’a été trouvé sous ces modules de base"}[currentLang];
    node.textContent=text+": "+missing.map(b=>boardCode(b)+" (#"+b.id+")").join(", ")+".";
  }
  function renderCollisionReport(){
    renderConnectionReport();
    renderSupportReport();
    const highlightButton=document.getElementById("partsHighlight");highlightButton.textContent=highlightWords()[0];highlightButton.disabled=!findUnsupportedBoards().length;
    const pairs=findPartCollisions(),node=document.getElementById("partsCollisions"),words=collisionWords();node.hidden=!pairs.length;
    node.querySelector("summary").textContent=words[0]+": "+pairs.length+" · "+words[1];
    const list=node.querySelector("ul");list.replaceChildren();pairs.forEach(([a,b])=>{const li=document.createElement("li");li.textContent=boardCode(a)+" (#"+a.id+") ↔ "+boardCode(b)+" (#"+b.id+")";list.append(li);});
  }

  function footprintsOverlap(a,b){
    const pa=boardPolygonPoints(a),pb=boardPolygonPoints(b);
    for(const poly of [pa,pb])for(let i=0;i<poly.length;i++){
      const q=poly[i],r=poly[(i+1)%poly.length],nx=-(r[1]-q[1]),ny=r[0]-q[0];
      const aa=pa.map(p=>p[0]*nx+p[1]*ny),bb=pb.map(p=>p[0]*nx+p[1]*ny);
      if(Math.max(...aa)<Math.min(...bb)-1e-7 || Math.max(...bb)<Math.min(...aa)-1e-7)return false;
    }
    return true;
  }
  const zMeasureSurfaces=new Map();
  function hasTwoTrackLevels(b){return (b.category||productFor(b)?.category)==="deska"&&b.shape==="rect"&&Math.abs(b.t-260)<.001;}
  function rondelaMeasuredRise(b){
    const mesh=b?.rondela;
    if(!mesh)return b?.t??0;
    const exitTops=(mesh.tops||[]).filter(f=>f.color?.every((n,i)=>Math.abs(n-[199,221,176][i])<.01));
    if(Number.isFinite(mesh.trackHeight)&&mesh.trackHeight>0)return mesh.trackHeight;
    if(exitTops.length)return exitTops.reduce((max,f)=>Math.max(max,...f.p.map(p=>p[2])),0);
    return b?.t??0;
  }
  function measuredSurfaceZ(b){
    const rise=hasTwoTrackLevels(b)&&zMeasureSurfaces.get(b.id)==="lower"?60:(b?.rondela?rondelaMeasuredRise(b):b.t);
    return (b.z??0)+rise;
  }
  function measuredPartLabel(b){
    const code=boardCode(b),name=partName(productFor(b)||{code});
    return !name||name===code?code:`${code} · ${name}`;
  }
  function trackLevelWords(){return ({cs:["Spodní trať","Horní trať","Měřený povrch"],en:["Lower track","Upper track","Measured surface"],de:["Untere Gleisebene","Obere Gleisebene","Messfläche"],fr:["Voie inférieure","Voie supérieure","Surface mesurée"]})[currentLang];}
  function updateVerticalMeasure(){
    const words={
      cs:["Měření Z","Klikněte na první díl","Klikněte na druhý díl","Rozdíl horních povrchů","Bez půdorysného překrytí — rozdíl výšek","Další kliknutí zahájí nové měření."],
      en:["Measure Z","Click the first part","Click the second part","Top surface difference","No footprint overlap — elevation difference","Next click starts a new measurement."],
      de:["Z messen","Erstes Teil anklicken","Zweites Teil anklicken","Abstand der Oberflächen","Keine Überlappung — Höhendifferenz","Nächster Klick startet eine neue Messung."],
      fr:["Mesure Z","Cliquez sur la première pièce","Cliquez sur la deuxième pièce","Écart des surfaces supérieures","Sans superposition — différence d’altitude","Le clic suivant commence une nouvelle mesure."]
    }[currentLang];
    const button=document.getElementById("measureZBtn"),overlay=document.getElementById("zMeasureOverlay");
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h8M3 20h8M7 5v14m-3-10 3-4 3 4m-6 6 3 4 3-4M15 8h6l-6 8h6"/></svg>';button.setAttribute("aria-label",words[0]);button.setAttribute("aria-pressed",String(zMeasureMode));

    button.title=zMeasureMode?words[zMeasureIds.length===0?1:zMeasureIds.length===1?2:5]:words[0];
    overlay.replaceChildren();if(!zMeasureMode)return;
    zMeasureIds=zMeasureIds.filter(id=>boards.some(b=>b.id===id&&visibleBoard(b)));
    for(const id of zMeasureSurfaces.keys())if(!zMeasureIds.includes(id))zMeasureSurfaces.delete(id);
    const parts=zMeasureIds.map(id=>boards.find(b=>b.id===id));
    parts.forEach(b=>overlay.append(make("polygon",{points:boardPolygonPoints(b).map(p=>p.join(",")).join(" "),fill:"none",stroke:"#0284c7","stroke-width":5,"stroke-dasharray":"8 5","vector-effect":"non-scaling-stroke"})));
    const lines=[];
    if(parts.length<2)lines.push(words[parts.length?2:1]);
    else{
      parts.forEach(b=>lines.push(`${measuredPartLabel(b)} · Z↓ = ${cm(measuredSurfaceZ(b))} cm`));
      lines.push(`${words[3]}: ${cm(Math.abs(measuredSurfaceZ(parts[0])-measuredSurfaceZ(parts[1])))} cm`);
      if(!footprintsOverlap(...parts))lines.push(words[4]);
      lines.push(words[5]);
    }
    // Screen-sized annotation placed beside the measured parts, clamped to the viewport.
    const scale=view.w/Math.max(1,svg.getBoundingClientRect().width);
    /* KROK 71: plovoucí panel ve stejném vzhledu jako dialog výběru plochy (bílý, šedý rámeček, nadpis, ×) */
    const font=13*scale,pad=14*scale,lineHeight=19.5*scale,headH=kbFCardHead*scale;
    const card=make("g",{"aria-label":[words[0],...lines].join(". ")});overlay.append(card);
    const head=kbFCardTitle(card,words[0],pad,scale);
    const texts=lines.map((line,i)=>{const t=make("text",{x:pad,y:pad+headH+font+i*lineHeight,"font-size":font,class:i===2&&parts.length===2?"kb-fcard-b":"kb-fcard-t"});t.textContent=line;card.append(t);return t;});
    const choices=parts.filter(hasTwoTrackLevels),selectorHeight=35*scale;
    const width=Math.max(choices.length?320*scale:0,head.getBBox().width+kbFCardX*scale,...texts.map(t=>t.getBBox().width))+2*pad,height=headH+lines.length*lineHeight+2*pad+choices.length*selectorHeight;
    choices.forEach((b,i)=>{
      const fo=make("foreignObject",{x:pad,y:headH+lines.length*lineHeight+pad+i*selectorHeight,width:width-2*pad,height:selectorHeight,"pointer-events":"all"});
      const row=document.createElementNS("http://www.w3.org/1999/xhtml","div");
      row.style.cssText=`display:flex;align-items:center;gap:${8*scale}px;font:${font}px Arial;color:var(--it-text);height:${selectorHeight}px`;
      const label=document.createElement("label"),select=document.createElement("select"),w=trackLevelWords();
      label.textContent=boardCode(b);label.htmlFor="measureSurface"+b.id;label.style.cssText="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
      select.id=label.htmlFor;select.setAttribute("aria-label",w[2]+" · "+boardCode(b));
      select.style.cssText=`font:${font}px Arial;height:${28*scale}px;max-width:65%;padding:${2*scale}px ${4*scale}px;border:1px solid var(--it-ctl-line);border-radius:${6*scale}px;background:var(--it-panel);color:var(--it-text)`;
      for(const [value,text,offset]of [["upper",w[1],b.t],["lower",w[0],60]]){const option=document.createElement("option");option.value=value;option.style.font="13px Arial,Helvetica,sans-serif";option.textContent=text+" · Z = "+cm((b.z??0)+offset)+" cm";select.append(option);}
      select.value=zMeasureSurfaces.get(b.id)||"upper";
      for(const event of ["pointerdown","click","dblclick","wheel"])row.addEventListener(event,e=>e.stopPropagation());
      select.onchange=e=>{e.stopPropagation();zMeasureSurfaces.set(b.id,select.value);updateVerticalMeasure();};
      row.append(label,select);fo.append(row);card.append(fo);
    });
    kbFCardFrame(card,width,height,scale,()=>document.getElementById("measureZBtn")?.click());
    const anchor=parts.length?{x:Math.max(...parts.map(b=>b.x+b.w)),y:Math.min(...parts.map(b=>b.y))}:{x:view.x+12*scale,y:view.y+12*scale};
    const x=Math.max(view.x+8*scale,Math.min(anchor.x+16*scale,view.x+view.w-width-8*scale));
    const y=Math.max(view.y+8*scale,Math.min(anchor.y,view.y+view.h-height-8*scale));
    card.setAttribute("transform",`translate(${x} ${y})`);
  }
  /* KROK 71: společný vzhled plovoucích panelů ve výkresu = dialog (bílé pozadí, šedý rámeček, zaoblení 10 px, stín, tučný nadpis, ×) */
  const kbFCardHead=24,kbFCardX=34;
  function kbFCardTitle(card,text,pad,k){const t=make("text",{x:pad,y:pad+15*k,"font-size":15*k,class:"kb-fcard-h"});t.textContent=text;card.append(t);return t;}
  function kbFCardFrame(card,w,h,k,onClose){card.classList.add("kb-fcard");
    card.prepend(make("rect",{x:0,y:0,width:w,height:h,rx:10*k,class:"kb-fcard-bg","stroke-width":1,"vector-effect":"non-scaling-stroke"}));
    if(!onClose)return;const s=24*k,fo=make("foreignObject",{x:w-s-8*k,y:8*k,width:s,height:s,"pointer-events":"all"});
    const b=document.createElementNS("http://www.w3.org/1999/xhtml","button");b.type="button";b.className="kb-fcard-x";b.textContent="×";b.title=({cs:"Zavřít",en:"Close",de:"Schließen",fr:"Fermer"})[currentLang]||"Zavřít";b.setAttribute("aria-label",b.title);
    b.style.cssText=`width:${s}px;height:${s}px;font-size:${17*k}px;border-radius:${6*k}px`;
    for(const ev of ["pointerdown","mousedown","pointerup","mouseup","dblclick","wheel"])b.addEventListener(ev,e=>e.stopPropagation());
    b.addEventListener("click",e=>{e.stopPropagation();e.preventDefault();onClose();});fo.append(b);card.append(fo);}
  window.kbFCardFrame=kbFCardFrame;window.kbFCardTitle=kbFCardTitle;window.kbFCardHead=kbFCardHead;window.kbFCardX=kbFCardX;
  document.getElementById("measureZBtn").onclick=()=>{supportType=null;xyMeasureMode=false;xyMeasurePoints=[];zMeasureMode=!zMeasureMode;zMeasureIds=[];zMeasureSurfaces.clear();render();};
  const xyMeasureWords={cs:['2D orientační měření','Klikněte na první bod','Klikněte na druhý bod','Vzdálenost','Další kliknutí zahájí nové měření'],en:['2D approximate measurement','Click first point','Click second point','Distance','Next click starts a new measurement'],de:['2D-Orientierungsmessung','Ersten Punkt anklicken','Zweiten Punkt anklicken','Abstand','Nächster Klick beginnt eine neue Messung'],fr:['Mesure indicative 2D','Cliquez sur le premier point','Cliquez sur le second point','Distance','Le prochain clic démarre une nouvelle mesure']};
  function updateXYMeasure(){
    const overlay=document.getElementById('xyMeasureOverlay'),btn=document.getElementById('measureXYBtn');
    if(!overlay||!btn)return;
    const words=xyMeasureWords[currentLang]||xyMeasureWords.cs;
    btn.setAttribute('aria-pressed',String(xyMeasureMode));btn.setAttribute('aria-label',words[0]);btn.title=xyMeasureMode?words[Math.min(xyMeasurePoints.length+1,4)]:words[0];
    overlay.replaceChildren();if(!xyMeasureMode)return;
    const dot=(p,color)=>{overlay.append(make('circle',{cx:p.x,cy:p.y,r:7,fill:'#fff',stroke:color,'stroke-width':3,'vector-effect':'non-scaling-stroke'}));};
    const a=xyMeasurePoints[0],b=xyMeasurePoints[1]||xyMeasureCursor;
    if(a){dot(a,'#0f766e');if(b){overlay.append(make('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:'#0f766e','stroke-width':2.5,'stroke-dasharray':'7 4','vector-effect':'non-scaling-stroke'}));if(xyMeasurePoints.length===2)dot(b,'#0f766e');}}
    let label=xyMeasurePoints.length===0?words[1]:xyMeasurePoints.length===1?words[2]:words[3]+': '+cm(Math.hypot(a.x-xyMeasurePoints[1].x,a.y-xyMeasurePoints[1].y))+' cm';
    const k=view.w/Math.max(1,svg.getBoundingClientRect().width),font=13*k;
    /* KROK 71: stejný vzhled jako ostatní plovoucí panely (panel jde za kurzorem, proto bez ×) */
    const pad=14*k,headH=kbFCardHead*k,g=make('g',{});overlay.append(g);const head=kbFCardTitle(g,words[0],pad,k);
    const t=make('text',{x:pad,y:pad+headH+font,'font-size':font,class:xyMeasurePoints.length===2?'kb-fcard-b':'kb-fcard-t'});t.textContent=label;g.append(t);
    const w=Math.max(head.getBBox().width,t.getBBox().width)+2*pad,h=headH+19.5*k+2*pad;
    kbFCardFrame(g,w,h,k,null);
    const x=Math.max(view.x+6*k,Math.min((b||a)?.x+15*k||view.x+12*k,view.x+view.w-w-6*k));
    const y=Math.max(view.y+6*k,Math.min((b||a)?.y+15*k||view.y+12*k,view.y+view.h-h-6*k));
    g.setAttribute('transform',`translate(${x} ${y})`);
  }
  document.getElementById('measureXYBtn').onclick=()=>{if(main3D){showToast((xyMeasureWords[currentLang]||xyMeasureWords.cs)[0]+' – 2D',3000);return;}supportType=null;zMeasureMode=false;zMeasureIds=[];xyMeasureMode=!xyMeasureMode;xyMeasurePoints=[];xyMeasureCursor=null;render();};
  svg.addEventListener('pointerdown',e=>{if(!xyMeasureMode||main3D||e.button!==0)return;e.preventDefault();e.stopImmediatePropagation();if(xyMeasurePoints.length>=2)xyMeasurePoints=[];const p=point(e);xyMeasurePoints.push({x:p.x,y:p.y});xyMeasureCursor=null;updateXYMeasure();},true);
  svg.addEventListener('pointermove',e=>{if(!xyMeasureMode||xyMeasurePoints.length!==1||main3D)return;const p=point(e);xyMeasureCursor={x:p.x,y:p.y};updateXYMeasure();});

  // Always rebuild SVG board hit targets. Reusing/detaching prior SVG
  // nodes caused unreliable pointer hit order when clicking overlapping parts.
  // This also makes label repositioning independent of previous render passes.
  function updateBoardNodes177(sortByHeight=true){
    const fragment=document.createDocumentFragment();
    // KROK 15: sloupky SA vždy pod deskami své vrstvy (i při překreslení bez řazení podle výšky) – deska je zakryje,
    // čárkovaně se ukážou jen u vybrané desky, červeně při chybě (vrstva saLayer)
    const saK=b=>b.supportParentId!=null?0:1;
    // KROK 18: pořadí kreslení určuje jen výška Z (spodní plocha); vrstva rozhoduje jen při stejné výšce
    const visible=boards.filter(visibleBoard).sort((a,b)=>(a.z??0)-(b.z??0)||saK(a)-saK(b)||kbLayerRank(a.layer)-kbLayerRank(b.layer));
    for(const b of visible){const kbn=drawBoard(b);kbn.dataset.kbz=String(b.z??0);fragment.appendChild(kbn);}
    boardsG.replaceChildren(fragment);if(window.ITrackBridge)ITrackBridge.interleave();
  }

  function render(){
    if(window.ITrackBridge)ITrackBridge.mainRendered();
    if(saReady)syncSupports();else joinSync();
    renderRoom();
    renderPlan();
    scheduleCollisionCheck();
    updateBoardNodes177(true);
    arrangePartLabels();
    renderUnsupportedHighlight();
    updateWarning();
    const supportButton=document.getElementById("supportBoardBtn");supportButton.textContent=supportWords()[0];supportButton.style.background=supportType?"#000":"#fff";supportButton.style.color=supportType?"#fff":"#000";joinBtnSync();
    updateCatalogStatus();
    updateCatalogMismatch();
    renderLayerControls();
    populateCatalogMenus();

    bboxG.innerHTML="";
    const bb=totalBBox();

    if(bb){
      bboxG.appendChild(make("rect",{
        x:bb.minX,y:bb.minY,width:bb.w,height:bb.h,
        fill:"none",stroke:"#059669","stroke-width":4,
        "stroke-dasharray":"14 10","vector-effect":"non-scaling-stroke",
        "pointer-events":"none"
      }));

      const txt=make("text",{
        x:bb.minX,y:bb.minY-20,fill:"#047857",
        "font-size":34,"font-weight":"bold","pointer-events":"none"
      });
      txt.textContent=`${tr("total")}: ${cm(bb.w)} × ${cm(bb.h)} cm`;
      bboxG.appendChild(txt);
    }

    const pb=primaryBoard();
    boardColor.disabled=selectedIds.size===0;
    resetColorBtn.disabled=selectedIds.size===0;
    syncEditTools();
    if(pb)boardColor.value=boardFill(pb);


    updateSummary();
    updateWarning();
    updateHistoryButtons();
    updateVerticalMeasure();
    updateXYMeasure();
    if(saReady){saRenderLayer();saRenderPanel();}
    draw3D();
  }

  // pohled
  svg.addEventListener("wheel",e=>{
    if(marquee)return;
    e.preventDefault();

    const before=point(e);
    const factor=e.deltaY<0?.88:1.14;

    let newW=view.w*factor;
    newW=Math.max(MIN_VIEW_W,Math.min(MAX_VIEW_W,newW));
    if(Math.abs(newW-view.w)<.001)return;

    const rect=svg.getBoundingClientRect();
    const mx=(e.clientX-rect.left)/rect.width;
    const my=(e.clientY-rect.top)/rect.height;
    const newH=newW/aspect();

    view.x=before.x-mx*newW;
    view.y=before.y-my*newH;
    view.w=newW;
    view.h=newH;
    applyView();
  },{passive:false});

  function polygonTouchesRect(poly,r){
    const inside=p=>p[0]>=r.x&&p[0]<=r.x+r.w&&p[1]>=r.y&&p[1]<=r.y+r.h;
    if(poly.some(inside))return true;
    const corners=[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]];
    if(corners.some(p=>pointInPolygon(p[0],p[1],poly)))return true;
    const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    for(let i=0;i<poly.length;i++)for(let j=0;j<4;j++){
      const a=poly[i],b=poly[(i+1)%poly.length],c=corners[j],d=corners[(j+1)%4];
      if(Math.max(a[0],b[0])<Math.min(c[0],d[0])||Math.max(c[0],d[0])<Math.min(a[0],b[0])||Math.max(a[1],b[1])<Math.min(c[1],d[1])||Math.max(c[1],d[1])<Math.min(a[1],b[1]))continue;
      if(cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0)return true;
    }
    return false;
  }
  function polygonInsideRect(poly,r){
    return poly.length>0&&poly.every(([x,y])=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h);
  }
  function selectMarquee(rect,initial=[],crossing=true){
    const hits=boards.filter(editableBoard).filter(b=>!isSaCol(b)).filter(b=>{
      const poly=boardPolygonPoints(b);
      return crossing?polygonTouchesRect(poly,rect):polygonInsideRect(poly,rect);
    }).map(b=>b.id);
    selectedIds=new Set(expandGroups([...initial,...hits]));primaryId=[...selectedIds].at(-1)??null;
    // KROK 8: okno vybírá i díly drah (stejná pravidla: zleva doprava celé díly, zprava doleva i křížené)
    if(window.ITrackBridge&&marquee)ITrackBridge.marquee(rect,crossing,marquee.kbInitial);
  }
  function finishMarquee(cancel=false){
    if(!marquee)return;
    if(cancel){selectedIds=new Set(marquee.before);primaryId=marquee.primary;if(window.ITrackBridge&&marquee.moved)ITrackBridge.setSelIds(marquee.kbBefore);}
    else if(marquee.moved&&window.ITrackBridge)queueMicrotask(()=>ITrackBridge.marqueeEnd());
    else if(!marquee.moved){selectedIds=new Set(marquee.keepOnClick?marquee.initial:[]);primaryId=[...selectedIds].at(-1)??null;if(!marquee.keepOnClick&&window.ITrackBridge)ITrackBridge.clearSel();/* KROK 63: klepnutí do volné plochy zruší i výběr drah a podloží */}
    const id=marquee.pointerId;marquee=null;document.getElementById("selectionOverlay").replaceChildren();
    if(svg.hasPointerCapture?.(id))svg.releasePointerCapture(id);render();
  }
  // Right-button panning changes only the 2D view, never the selection or objects.
  let viewPan=null;
  svg.addEventListener("contextmenu",e=>e.preventDefault());
  svg.addEventListener("pointerdown",e=>{
    if(e.button!==2||main3D||drag||marquee||viewPan)return;
    const matrix=svg.getScreenCTM();if(!matrix)return;
    e.preventDefault();e.stopImmediatePropagation();
    viewPan={id:e.pointerId,clientX:e.clientX,clientY:e.clientY,x:view.x,y:view.y,inverse:matrix.inverse(),cursor:svg.style.cursor};
    svg.style.cursor="grabbing";svg.setPointerCapture(e.pointerId);
  },true);
  svg.addEventListener("pointermove",e=>{
    if(!viewPan||e.pointerId!==viewPan.id)return;
    e.preventDefault();e.stopImmediatePropagation();
    const dx=e.clientX-viewPan.clientX,dy=e.clientY-viewPan.clientY,m=viewPan.inverse;
    view.x=viewPan.x-(m.a*dx+m.c*dy);view.y=viewPan.y-(m.b*dx+m.d*dy);applyView();
  },true);
  const finishViewPan=e=>{
    if(!viewPan||e.pointerId!==viewPan.id)return;
    e.preventDefault();e.stopImmediatePropagation();
    const {id,cursor}=viewPan;viewPan=null;svg.style.cursor=cursor;
    if(svg.hasPointerCapture(id))svg.releasePointerCapture(id);syncScrollbars();
  };
  ["pointerup","pointercancel","lostpointercapture"].forEach(event=>svg.addEventListener(event,finishViewPan,true));
  gridRect.addEventListener("pointerdown",e=>{
    if(supportType||zMeasureMode||xyMeasureMode||drawingArea||e.button!==0)return;e.preventDefault();
    const kbBefore=window.ITrackBridge?ITrackBridge.selIds():[];
    marquee={start:point(e),clientX:e.clientX,clientY:e.clientY,before:[...selectedIds],primary:primaryId,initial:(e.shiftKey||multiMode.checked)?[...selectedIds]:[],keepOnClick:e.shiftKey,pointerId:e.pointerId,moved:false,kbBefore,kbInitial:(e.shiftKey||multiMode.checked)?kbBefore:[]};
    svg.setPointerCapture?.(e.pointerId);
  });
  svg.addEventListener("pointermove",e=>{
    if(drag){moveBoardPointer(e);return;}
    if(!marquee||e.pointerId!==marquee.pointerId)return;
    const p=point(e),start=marquee.start;
    if(Math.hypot(e.clientX-marquee.clientX,e.clientY-marquee.clientY)<3&&!marquee.moved)return;
    marquee.moved=true;const rect={x:Math.min(start.x,p.x),y:Math.min(start.y,p.y),w:Math.abs(p.x-start.x),h:Math.abs(p.y-start.y)};
    // Left to right = window selection (entire object); right to left = crossing selection.
    const crossing=p.x<start.x;
    selectMarquee(rect,marquee.initial,crossing);render();
    const color=crossing?"#15803d":"#2563eb";
    document.getElementById("selectionOverlay").replaceChildren(make("rect",{...rect,width:rect.w,height:rect.h,fill:color,"fill-opacity":.08,stroke:color,"stroke-width":1,"stroke-dasharray":crossing?"6 4":"none","vector-effect":"non-scaling-stroke"}));
  });
  svg.addEventListener("pointerup",e=>{endBoardPointer();if(marquee&&e.pointerId===marquee.pointerId)finishMarquee();});
  svg.addEventListener("pointercancel",()=>{drag=null;finishMarquee(true);});
  svg.addEventListener("lostpointercapture",()=>{if(marquee)finishMarquee(true);});
  function syncScrollbars(){
    if(!scrolling){
      const boxes=[polygonBounds(areaPolygonPoints()),totalBBox()].filter(Boolean);
      const margin=Math.max(5000,view.w,view.h);
      scrollX.min=Math.min(view.x,...boxes.map(b=>b.minX))-margin;scrollX.max=Math.max(view.x,...boxes.map(b=>b.maxX-view.w))+margin;
      scrollY.min=Math.min(view.y,...boxes.map(b=>b.minY))-margin;scrollY.max=Math.max(view.y,...boxes.map(b=>b.maxY-view.h))+margin;
    }
    scrollX.value=view.x;scrollY.value=view.y;
  }
  [scrollX,scrollY].forEach((control,i)=>{
    control.onpointerdown=()=>scrolling=true;
    control.oninput=()=>{view[i===0?"x":"y"]=Number(control.value);applyView();};
    control.onchange=()=>{scrolling=false;syncScrollbars();};
    control.onpointercancel=()=>{scrolling=false;syncScrollbars();};
  });

  function fitBounds(bb,padFactor=.12,minPad=250){
    if(!bb)return;

    const pad=Math.max(minPad,Math.max(bb.w,bb.h)*padFactor);
    const targetW=Math.max(900,bb.w+2*pad);
    const targetH=Math.max(700,bb.h+2*pad);

    const ar=aspect();
    let w=targetW;
    let h=w/ar;

    if(h<targetH){ h=targetH;w=h*ar; }

    w=Math.min(MAX_VIEW_W,Math.max(MIN_VIEW_W,w));
    h=w/ar;

    view.w=w;view.h=h;
    view.x=(bb.minX+bb.maxX)/2-w/2;
    view.y=(bb.minY+bb.maxY)/2-h/2;
    applyView();
  }

  function fitAll(){ fitBounds(totalBBox()); }

  function fitArea(){
    const bb=polygonBounds(areaPolygonPoints());
    fitBounds(bb,.08,150);
  }

  // 3D
  function proj(x,y,z,s,ox,oy){ return {x:ox+(x-y)*s,y:oy+(x+y)*s*.45-z*s*1.4}; }

  function poly(ps,fill){
    ctx.beginPath();
    ctx.moveTo(ps[0].x,ps[0].y);
    ps.slice(1).forEach(p=>ctx.lineTo(p.x,p.y));
    ctx.closePath();
    ctx.fillStyle=fill;ctx.fill();
    ctx.strokeStyle="#333";ctx.lineWidth=1.1;ctx.stroke();
  }

  function shade(hex,amt){
    const n=parseInt(hex.slice(1),16);
    let r=(n>>16)+amt,g=((n>>8)&255)+amt,b=(n&255)+amt;
    r=Math.max(0,Math.min(255,r));
    g=Math.max(0,Math.min(255,g));
    b=Math.max(0,Math.min(255,b));
    return "#"+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);
  }

  function baseLegPolygons(b){
    const outline=boardPolygonPoints(b),leg=40;
    if(b.shape==="rect")return [[b.x,b.y],[b.x+b.w-leg,b.y],[b.x+b.w-leg,b.y+b.h-leg],[b.x,b.y+b.h-leg]].map(([x,y])=>[[x,y],[x+leg,y],[x+leg,y+leg],[x,y+leg]]);
    // A triangular base has one leg at each of its three actual corners.
    const center=outline.reduce((a,p)=>[a[0]+p[0]/outline.length,a[1]+p[1]/outline.length],[0,0]);
    return outline.map(vertex=>{
      for(let step=0;step<=100;step++){
        const f=step/100,cx=vertex[0]+(center[0]-vertex[0])*f,cy=vertex[1]+(center[1]-vertex[1])*f;
        const square=[[cx-20,cy-20],[cx+20,cy-20],[cx+20,cy+20],[cx-20,cy+20]];
        if(square.every(p=>pointInPolygon(p[0],p[1],outline)))return square;
      }
      return null;
    }).filter(Boolean);
  }
  function clipConvexPolygon(subject,outline){
    const signed=outline.reduce((sum,p,i)=>{const q=outline[(i+1)%outline.length];return sum+p[0]*q[1]-q[0]*p[1];},0);
    const sign=signed>=0?1:-1;let output=subject;
    outline.forEach((a,i)=>{
      const b=outline[(i+1)%outline.length],side=p=>sign*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]));
      const input=output;output=[];if(!input.length)return;
      input.forEach((q,j)=>{const p=input[(j+input.length-1)%input.length],dp=side(p),dq=side(q);
        if((dp>=0)!==(dq>=0)){const f=dp/(dp-dq);output.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]);}
        if(dq>=0)output.push(q);
      });
    });return output;
  }
  function baseRailPolygons(b){
    const outline=boardPolygonPoints(b);
    const signed=outline.reduce((sum,p,i)=>{const q=outline[(i+1)%outline.length];return sum+p[0]*q[1]-q[0]*p[1];},0),sign=signed>=0?1:-1;
    return outline.map((p,i)=>{
      const q=outline[(i+1)%outline.length],dx=q[0]-p[0],dy=q[1]-p[1],length=Math.hypot(dx,dy);
      const nx=-dy/length*40*sign,ny=dx/length*40*sign;
      return clipConvexPolygon([p,q,[q[0]+nx,q[1]+ny],[p[0]+nx,p[1]+ny]],outline);
    }).filter(poly=>poly.length>=3);
  }
  function boardWithHoleSolids(b,r,z){
    const cx=b.x+b.w/2,cy=b.y+b.h/2,halfW=b.w/2,halfH=b.h/2;
    // All corner directions are explicit vertices: the outer outline remains
    // rectangular rather than becoming a rounded approximation.
    const angles=Array.from({length:64},(_,i)=>-Math.PI+i*2*Math.PI/64);
    for(const dx of [-1,1])for(const dy of [-1,1])angles.push(Math.atan2(dy*halfH,dx*halfW));
    angles.sort((a,b)=>a-b);
    const unique=angles.filter((a,i)=>!i||Math.abs(a-angles[i-1])>1e-8);
    const vertex=angle=>{
      const dx=Math.cos(angle),dy=Math.sin(angle),outer=Math.min(halfW/Math.max(Math.abs(dx),1e-12),halfH/Math.max(Math.abs(dy),1e-12));
      return [[cx+dx*r,cy+dy*r],[cx+dx*outer,cy+dy*outer]];
    };
    return unique.map((a,i)=>{
      const [inner,outer]=vertex(a),[nextInner,nextOuter]=vertex(unique[(i+1)%unique.length]+(i===unique.length-1?Math.PI*2:0));
      return {pts:[inner,outer,nextOuter,nextInner],z,height:b.t};
    });
  }
  function objectSolids(b){
    if(b.rondela)return rondelaSolids(b);
    const z=b.z??0;
    const hole=boardHoleRadius(b);
    if(hole)return boardWithHoleSolids(b,hole,z);
    if((b.category||productFor(b)?.category)==="deska"&&Math.abs(b.t-260)<.001&&b.shape==="rect")
      return hiddenStationSolids(b,z);
    if((b.category||productFor(b)?.category)!=="ram")return [{pts:boardPolygonPoints(b),z,height:b.t}];
    const solids=baseLegPolygons(b).map(pts=>({pts,z,height:b.t}));
    const levels=b.t>=140?[100,b.t-40]:[Math.max(0,b.t-40)];
    baseRailPolygons(b).forEach(pts=>levels.forEach(offset=>solids.push({pts,z:z+offset,height:Math.min(40,b.t)})));
    return solids;
  }
  // Only collision checking uses the solid outer envelope of hidden-station boards.
  // Rendering and physical-support checks retain their detailed two-plate geometry.
  function collisionSolids(b){
    if(!b.rondela && (b.category||productFor(b)?.category)==="deska" &&
       Math.abs(b.t-260)<.001 && b.shape==="rect")
      return [{pts:boardPolygonPoints(b),z:b.z??0,height:b.t}];
    return objectSolids(b);
  }
  function objectSolidPolygons(b){return objectSolids(b).map(solid=>solid.pts);}


  // Orthographic rasterizer: depth is tested per pixel, never by face centre.
  function draw3D(){
    if(main3D){requestOrbitRender();return;}
    if(!document.getElementById("show3D").checked)return;
    ["preview","preview1","preview2","preview3"].forEach((id,i)=>drawAxon(document.getElementById(id),i));
  }
  function floorTriangles(points){
    const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const area=points.reduce((sum,p,i)=>{const q=points[(i+1)%points.length];return sum+p[0]*q[1]-q[0]*p[1];},0);
    const indices=points.map((_,i)=>i);if(area<0)indices.reverse();const triangles=[];
    while(indices.length>3){let found=false;for(let i=0;i<indices.length;i++){
      const a=indices[(i+indices.length-1)%indices.length],b=indices[i],c=indices[(i+1)%indices.length];
      if(cross(points[a],points[b],points[c])<=1e-8)continue;
      if(indices.some(j=>j!==a&&j!==b&&j!==c&&cross(points[a],points[b],points[j])>=-1e-8&&cross(points[b],points[c],points[j])>=-1e-8&&cross(points[c],points[a],points[j])>=-1e-8))continue;
      triangles.push([points[a],points[b],points[c]]);indices.splice(i,1);found=true;break;
    }if(!found)break;}
    if(indices.length===3)triangles.push(indices.map(i=>points[i]));return triangles;
  }
  function drawAxon(target,quadrant){
    const context=target.getContext("2d"),r=target.getBoundingClientRect();
    const resolution=quadrant===-1?Math.min(1,900/Math.max(1,r.width),700/Math.max(1,r.height)):1;
    const W=Math.max(1,Math.round(r.width*resolution)),H=Math.max(1,Math.round(r.height*resolution));target.width=W;target.height=H;
    const buffer=context.createImageData(W,H);buffer.data.fill(255);if(document.documentElement.dataset.theme==="dark")for(let i=0;i<buffer.data.length;i+=4){buffer.data[i]=30;buffer.data[i+1]=36;buffer.data[i+2]=44;}
    const depth=new Float64Array(W*H);depth.fill(-Infinity);const translucent=new Map();
    const shown=boards.filter(visibleBoard),floor=areaPolygonPoints(),floorBox=polygonBounds(floor),partsBox=boundsOf(shown);
    const bb=quadrant!==-1&&partsBox?{...partsBox}:partsBox?{minX:Math.min(partsBox.minX,floorBox.minX),maxX:Math.max(partsBox.maxX,floorBox.maxX),minY:Math.min(partsBox.minY,floorBox.minY),maxY:Math.max(partsBox.maxY,floorBox.maxY)}:floorBox;
    bb.w=bb.maxX-bb.minX;bb.h=bb.maxY-bb.minY;
    const zMin=Math.min(0,...shown.map(b=>b.z??0)),zMax=Math.max(0,...shown.map(b=>(b.z??0)+b.t));
    const center={x:(bb.minX+bb.maxX)/2,y:(bb.minY+bb.maxY)/2,z:(zMin+zMax)/2};
    const project=(x,y,z)=>{if(quadrant===-1){x-=center.x;y-=center.y;z-=center.z;const u=Math.cos(orbit.yaw)*x-Math.sin(orbit.yaw)*y,v=Math.sin(orbit.yaw)*x+Math.cos(orbit.yaw)*y;return {x:u,y:v*Math.sin(orbit.pitch)-z*Math.cos(orbit.pitch),d:v*Math.cos(orbit.pitch)+z*Math.sin(orbit.pitch)};}let u=x,v=y;for(let j=0;j<quadrant;j++)[u,v]=[-v,u];return {x:u-v,y:(u+v)*.45-z*1.4,d:u+v+z*(.9/1.4)};};
    const faces=floorTriangles(floor).map(pts=>({pts:pts.map(p=>project(p[0],p[1],0)),color:"#b7bdc4",alpha:.5,boardId:null}));
    // Draw only real structural outlines, never edges of rasterization triangles.
    const outlines=[];
    const outlineLoop=(points,z)=>{for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length];
      outlines.push([project(a[0],a[1],z),project(b[0],b[1],z)]);
    }};
    const outlineVertical=(p,z0,z1)=>outlines.push([project(p[0],p[1],z0),project(p[0],p[1],z1)]);
    function collectRondelaOutlines(b){
      // Count shared edges of the actual top surfaces. Radial tessellation
      // boundaries disappear; only open contours remain.
      const edges=new Map();
      const key=p=>p.map(v=>Math.round(v*1000)).join(',');
      b.rondela.tops.forEach(f=>{
        const pts=f.p.map(p=>rondelaPoint(b,p));
        pts.forEach((a,i)=>{
          const c=pts[(i+1)%pts.length],ka=key(a),kc=key(c),k=ka<kc?ka+'|'+kc:kc+'|'+ka;
          if(edges.has(k))edges.get(k).count++;
          else edges.set(k,{a,c,count:1});
        });
      });
      edges.forEach(e=>{if(e.count===1)outlines.push([project(...e.a),project(...e.c)]);});
    }
    function collectObjectOutlines(b){
      if(b.rondela){collectRondelaOutlines(b);return;}
      const z=b.z??0,h=b.t,poly=boardPolygonPoints(b);
      // Solid boards and frames have real external contours, not mesh seams.
      outlineLoop(poly,z+h);outlineLoop(poly,z);
      poly.forEach(p=>outlineVertical(p,z,z+h));
      const hole=boardHoleRadius(b);
      if(hole){
        const cx=b.x+b.w/2,cy=b.y+b.h/2,n=96;
        const ring=Array.from({length:n},(_,i)=>{const a=i*Math.PI*2/n;return [cx+hole*Math.cos(a),cy+hole*Math.sin(a)];});
        outlineLoop(ring,z+h);outlineLoop(ring,z);
      }
    }
    shown.forEach(collectObjectOutlines);
    const movedIds=new Set(main3D?numericMoveSelection().map(b=>b.id):[]);
    shown.forEach(b=>{
      const highlighted=main3D&&selectedIds.has(b.id);
      const modelColor=highlighted?"#f05bba":movedIds.has(b.id)?"#f05bba":boardFill(b);
      const alpha=1-layerOf(b).transparency/100;
      if(b.rondela){b.rondela.faces.forEach(f=>faces.push({pts:f.p.map(p=>{const q=rondelaPoint(b,p);return project(...q)}),color:highlighted?"#f05bba":movedIds.has(b.id)?"#f05bba":b.customColor?b.color:meshColor(f.color),alpha,boardId:b.id}));return;}
      objectSolids(b).forEach(({pts,z,height})=>{
      const top=pts.map(p=>project(p[0],p[1],z+height)),bottom=pts.map(p=>project(p[0],p[1],z));
      // Back faces may be retained: the depth test correctly resolves them too.
      faces.push({pts:bottom,color:shade(modelColor,-65),alpha,boardId:b.id});
      pts.forEach((p,i)=>{const j=(i+1)%pts.length;faces.push({pts:[top[i],top[j],bottom[j],bottom[i]],color:shade(modelColor,-30),alpha,boardId:b.id});});
      faces.push({pts:top,color:modelColor,alpha,boardId:b.id});
      });
    });
    if(quadrant===-1&&window.ITrackBridge)ITrackBridge.faces3D(project,faces,outlines);
    if(!faces.length){context.putImageData(buffer,0,0);return;}
    const framingFaces=(quadrant!==-1&&shown.length)?faces.filter(f=>f.boardId!==null):faces;
    const points=framingFaces.flatMap(f=>f.pts),xs=points.map(p=>p.x),ys=points.map(p=>p.y);
    const loX=xs.reduce((a,n)=>Math.min(a,n),Infinity),hiX=xs.reduce((a,n)=>Math.max(a,n),-Infinity),loY=ys.reduce((a,n)=>Math.min(a,n),Infinity),hiY=ys.reduce((a,n)=>Math.max(a,n),-Infinity);
    const radius=Math.max(1,Math.hypot(bb.w,bb.h,zMax-zMin)/2);
    const scale=quadrant===-1?Math.max(1,Math.min(W,H)-70)/(2*radius)*orbit.zoom:Math.min((W-24)/Math.max(1,hiX-loX),(H-24)/Math.max(1,hiY-loY));
    const ox=quadrant===-1?W/2+orbit.panX*resolution:W/2-(loX+hiX)/2*scale,oy=quadrant===-1?H/2+orbit.panY*resolution:H/2-(loY+hiY)/2*scale;
    // Cache the same projected polygons as the rasterizer for exact 3D picking.
    // Never use collision solids: holes and the open hidden-station structure
    // must remain selectable according to their *visible* geometry.
    if(quadrant===-1)orbitPickFaces=faces.filter(f=>f.boardId!=null||f.drSeg!=null).map(f=>({
      id:f.boardId??("dr:"+f.drSeg),kbBias:f.drSeg!=null?4:0,pts:f.pts.map(p=>({x:p.x*scale+ox,y:p.y*scale+oy,d:p.d}))
    }));
    const rgb=hex=>[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];
    // Surface triangulation is a rasterization detail; never draw mesh edges.
    // v176: Incremental edge-function rasterization. Barycentric coefficients
    // are evaluated once per triangle and advanced by additions per pixel.
    // Preserve the original pixel-center inclusion and depth conventions.
    const pixels=buffer.data;
    function triangle(a,b,c,color,alpha){
      const abY=b.y-c.y,abX=c.x-b.x;
      const acY=c.y-a.y,acX=a.x-c.x;
      const denominator=abY*(a.x-c.x)+abX*(a.y-c.y);
      if(Math.abs(denominator)<1e-8)return;
      const left=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),right=Math.min(W-1,Math.ceil(Math.max(a.x,b.x,c.x)));
      const top=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y))),bottom=Math.min(H-1,Math.ceil(Math.max(a.y,b.y,c.y)));
      if(right<left||bottom<top)return;
      const uStepX=abY/denominator,uStepY=abX/denominator;
      const vStepX=acY/denominator,vStepY=acX/denominator;
      const x0=left+.5,y0=top+.5;
      let uRow=(abY*(x0-c.x)+abX*(y0-c.y))/denominator;
      let vRow=(acY*(x0-c.x)+acX*(y0-c.y))/denominator;
      const ddU=a.d-c.d,ddV=b.d-c.d;
      for(let y=top;y<=bottom;y++){
        let u=uRow,v=vRow,idx=y*W+left;
        for(let x=left;x<=right;x++,idx++,u+=uStepX,v+=vStepX){
          if(u<0||v<0||u+v>1)continue;
          const d=c.d+u*ddU+v*ddV;
          if(alpha>=1){
            if(d>=depth[idx]-1e-7){
              depth[idx]=d;
              const off=idx*4;
              pixels[off]=color[0];pixels[off+1]=color[1];pixels[off+2]=color[2];pixels[off+3]=255;
            }
          }else{
            let fragments=translucent.get(idx);
            if(!fragments){fragments=[];translucent.set(idx,fragments);}
            fragments.push({d,c:color,alpha});
          }
        }
        uRow+=uStepY;vRow+=vStepY;
      }
    }
    const rgbCache=new Map();
    faces.forEach(f=>{
      const pts=f.pts.map(p=>({...p,x:p.x*scale+ox,y:p.y*scale+oy}));
      let color=rgbCache.get(f.color);
      if(!color){color=rgb(f.color);rgbCache.set(f.color,color);}
      for(let i=1;i<pts.length-1;i++)triangle(pts[0],pts[i],pts[i+1],color,f.alpha);
    });
    translucent.forEach((fragments,idx)=>{
      let previous=-Infinity;
      fragments.filter(f=>f.d>depth[idx]+1e-6).sort((a,b)=>a.d-b.d).forEach(f=>{
        if(Math.abs(f.d-previous)<1e-6)return;previous=f.d;
        for(let k=0;k<3;k++)buffer.data[idx*4+k]=Math.round(f.c[k]*f.alpha+buffer.data[idx*4+k]*(1-f.alpha));
      });
    });
    // Depth-tested edge overlay. A line hidden by a nearer solid is not drawn.
    // The tolerance absorbs fractional-pixel rasterization at silhouette edges.
    const edgeColor=[64,70,74],edgeTolerance=Math.max(1.5,radius*.002);
    function edgePixel(x,y,d){
      if(x<0||y<0||x>=W||y>=H)return;
      const idx=y*W+x;if(d<depth[idx]-edgeTolerance)return;
      const offset=idx*4;
      buffer.data[offset]=edgeColor[0];buffer.data[offset+1]=edgeColor[1];buffer.data[offset+2]=edgeColor[2];buffer.data[offset+3]=255;
    }
    outlines.forEach(([a,b])=>{
      const x0=a.x*scale+ox,y0=a.y*scale+oy,x1=b.x*scale+ox,y1=b.y*scale+oy;
      const steps=Math.ceil(Math.hypot(x1-x0,y1-y0)*1.5);
      if(!steps||steps>20000)return;
      for(let i=0;i<=steps;i++){
        const t=i/steps,x=Math.round(x0+(x1-x0)*t),y=Math.round(y0+(y1-y0)*t),d=a.d+(b.d-a.d)*t;
        edgePixel(x,y,d);
      }
    });
    context.putImageData(buffer,0,0);
  }


  function roomWords(){return {
    cs:["Podklad místnosti","Načíst půdorys místnosti z obrázku","Použít a obkreslit místnost","Klikáním označte rohy vnitřního obvodu místnosti. Uzavřením půdorysu potvrdíte nový obrys. Zrušení zachová původní pracovní plochu i podklad. Obrázek místnosti je samostatný a neovlivní plán kolejiště.","Obrys se kříží nebo má nulovou plochu. Upravte označené rohy."],
    en:["Room image","Load room floor plan image","Apply and trace room","Click the corners of the room’s inner boundary. Close the outline to confirm. Cancel preserves the original work area and image. The room image is separate from the track plan.","The outline crosses itself or has zero area. Adjust the corners."],
    de:["Raumvorlage","Raumgrundriss als Bild laden","Übernehmen und Raum nachzeichnen","Ecken der inneren Raumbegrenzung anklicken. Den Umriss schließen zum Bestätigen. Abbrechen erhält die ursprüngliche Arbeitsfläche und Vorlage. Die Raumvorlage ist vom Gleisplan getrennt.","Der Umriss überschneidet sich oder hat keine Fläche. Ecken korrigieren."],
    fr:["Image de la pièce","Charger l’image du plan de la pièce","Appliquer et tracer la pièce","Cliquez sur les angles du contour intérieur. Fermez le contour pour confirmer. Annuler conserve la zone et l’image précédentes. L’image de la pièce est distincte du plan des voies.","Le contour se croise ou sa surface est nulle. Corrigez les angles."]}[currentLang];}
  function roomBounds(r){const w=r.pw*r.scale,h=r.ph*r.scale,a=r.rot*Math.PI/180,cx=r.x+w/2,cy=r.y+h/2;return polygonBounds([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x,y])=>[cx+x*Math.cos(a)-y*Math.sin(a),cy+x*Math.sin(a)+y*Math.cos(a)]));}
  function renderRoom(){const g=document.getElementById("roomLayer");g.replaceChildren();boardsG.style.display=tracingRoom?"none":"";document.getElementById("bbox").style.display=tracingRoom?"none":"";document.getElementById("areaLayer").style.opacity=tracingRoom?.15:1;
    if(!room||(!tracingRoom&&!layers[5].visible))return;const w=room.pw*room.scale,h=room.ph*room.scale;g.append(make("image",{href:room.src,x:room.x,y:room.y,width:w,height:h,transform:`rotate(${room.rot} ${room.x+w/2} ${room.y+h/2})`,opacity:tracingRoom?1:1-layers[5].transparency/100}));if(!tracingRoom&&!layers[5].hideLabels){const text=make("text",{x:room.x,y:room.y-25,"font-size":40,fill:"#555",opacity:1-layers[5].transparency/100});text.textContent=layerName(layers[5])+" · "+(room.name||"");g.append(text);}
  }
  function validRoomOutline(points){
    const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const on=(a,b,p)=>Math.abs(cross(a,b,p))<1e-6&&p[0]>=Math.min(a[0],b[0])-1e-6&&p[0]<=Math.max(a[0],b[0])+1e-6&&p[1]>=Math.min(a[1],b[1])-1e-6&&p[1]<=Math.max(a[1],b[1])+1e-6;
    if(points.length<3)return false;let area2=0;
    for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];area2+=a[0]*b[1]-b[0]*a[1];for(let j=i+1;j<points.length;j++){if(j===i+1||(i===0&&j===points.length-1))continue;const c=points[j],d=points[(j+1)%points.length];if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b))return false;}}
    return Math.abs(area2)>1;
  }
  document.getElementById("removeRoomFromModal").onclick=()=>{room=null;document.getElementById("removeRoomFromModal").hidden=true;render();};
  document.getElementById("roomFromModal").onclick=()=>{cancelAreaModal();openPlanDialog("room");};

  function planWords(){return {
    cs:["Plán kolejiště","Načíst obrázek","Klikněte na dva body se známou vzdáleností a zadejte jejich skutečný odstup v cm modelového kolejiště. Použijte pohled shora, PNG/JPG/WebP, ideálně alespoň 1 000 px na metr. Kolečkem lze náhled přiblížit; pravým tlačítkem posouvat.","Vzdálenost [cm]","Poloha X [cm]","Poloha Y [cm]","Otočení [°]","Použít","Zrušit","Odstranit podklad","Kalibrace: vyberte dva body.","Neplatný obrázek nebo kalibrace. Vyberte dva různé body a kladnou vzdálenost.","Nízké rozlišení podkladu; tenké čáry mohou být neostré.","Nová kalibrace","Nad díly","Souřadnice X a Y určují polohu levého spodního rohu obrázku před natočením vůči levému spodnímu rohu pracovní plochy. +X směřuje doprava, +Y nahoru. Odemkněte vrstvu plán: tažením obrázku jej posunete a tlačítkem ↻ otočíte o 90°. Vrstva nemusí být aktivní. Přesný úhel lze zadat v tomto okně. Zamčený podklad nereaguje na kliknutí. V 3D se podklad nezobrazuje."],
    en:["Track plan","Load image","Click two points and enter their actual distance in cm of the model layout. Use a top view, PNG/JPG/WebP, ideally at least 1,000 px per metre. Wheel to zoom; right drag to pan.","Distance [cm]","Position X [cm]","Position Y [cm]","Rotation [°]","Apply","Cancel","Remove image","Calibration: select two points.","Invalid image or calibration. Select two distinct points and a positive distance.","Low image resolution; thin lines may appear blurred.","Recalibrate","Above parts","Coordinates X and Y locate the image’s lower-left corner before rotation relative to the workspace’s lower-left corner. +X points right and +Y up. Unlock the plan layer to drag the image or rotate it by 90° with ↻. The layer need not be active. Set a precise angle in this dialog. A locked image ignores clicks. The image is not shown in 3D."],
    de:["Gleisplan","Bild laden","Zwei Punkte anklicken und den tatsächlichen Abstand in cm der Modellanlage eingeben. Draufsicht, PNG/JPG/WebP, möglichst 1.000 px pro Meter. Mausrad: Zoom; rechte Maustaste: Verschieben.","Abstand [cm]","Position X [cm]","Position Y [cm]","Drehung [°]","Übernehmen","Abbrechen","Bild entfernen","Kalibrierung: zwei Punkte wählen.","Ungültiges Bild oder Kalibrierung. Zwei verschiedene Punkte und positiven Abstand wählen.","Geringe Bildauflösung; dünne Linien können unscharf sein.","Neu kalibrieren","Über den Teilen","Die Koordinaten X und Y bestimmen die linke untere Bildecke vor der Drehung relativ zur linken unteren Ecke der Arbeitsfläche. +X zeigt nach rechts, +Y nach oben. Ebene Gleisplan entsperren: Bild ziehen oder mit ↻ um 90° drehen. Die Ebene muss nicht aktiv sein. Ein genauer Winkel kann hier eingegeben werden. Ein gesperrtes Bild reagiert nicht auf Klicks. Kein Bild in 3D."],
    fr:["Plan des voies","Charger l’image","Cliquez sur deux points et indiquez leur distance réelle en cm du réseau miniature. Vue de dessus, PNG/JPG/WebP, idéalement 1 000 px par mètre. Molette : zoom ; bouton droit : déplacer.","Distance [cm]","Position X [cm]","Position Y [cm]","Rotation [°]","Appliquer","Annuler","Retirer l’image","Étalonnage : choisir deux points.","Image ou étalonnage invalide. Choisissez deux points distincts et une distance positive.","Faible résolution ; les lignes fines peuvent être floues.","Réétalonner","Au-dessus des pièces","Les coordonnées X et Y situent le coin inférieur gauche de l’image avant rotation par rapport au coin inférieur gauche de la zone de travail. +X va vers la droite et +Y vers le haut. Déverrouillez le calque plan pour déplacer l’image ou la tourner de 90° avec ↻. Le calque ne doit pas être actif. Saisissez un angle précis ici. Une image verrouillée ignore les clics. Pas d’image en 3D."]}[currentLang];}
  function validPlan(p){return p&&typeof p.src==="string"&&/^data:image\/(png|jpeg|webp);base64,/.test(p.src)&&[p.pw,p.ph,p.scale].every(n=>Number.isFinite(n)&&n>0)&&[p.x,p.y,p.rot].every(Number.isFinite);}
  function planCalibration(points,distance){if(points.length!==2||!Number.isFinite(distance)||distance<=0)return null;const px=Math.hypot(points[1][0]-points[0][0],points[1][1]-points[0][1]);return px>1e-6?distance*10/px:null;}
  function snapPlanToParts(){
    if(!plan||!edgeSnap.checked)return;
    const w=plan.pw*plan.scale,h=plan.ph*plan.scale,cx=plan.x+w/2,cy=plan.y+h/2,a=plan.rot*Math.PI/180;
    const snapPoints=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x,y])=>[cx+x*Math.cos(a)-y*Math.sin(a),cy+x*Math.sin(a)+y*Math.cos(a)]);
    maybeSnapMovingSet(["plan-background"],[{snapPoints}],(dx,dy)=>{plan.x+=dx;plan.y+=dy;});
  }
  function renderPlan(){
    const g=document.getElementById("planLayer"),caption=document.getElementById("planCaption"),controls=document.getElementById("planControls");g.replaceChildren();caption.replaceChildren();controls.replaceChildren();if(tracingRoom||!plan||!layers[4].visible)return;
    const w=plan.pw*plan.scale,h=plan.ph*plan.scale,editable=!layers[4].locked&&!drawingArea&&!zMeasureMode&&!supportType;
    const image=make("image",{href:plan.src,x:plan.x,y:plan.y,width:w,height:h,transform:`rotate(${plan.rot} ${plan.x+w/2} ${plan.y+h/2})`,opacity:1-layers[4].transparency/100,"pointer-events":editable?"all":"none"});g.append(image);
    const anchor=plan.above?document.getElementById("smallPartControls"):document.getElementById("draftLayer");svg.insertBefore(g,anchor);svg.insertBefore(caption,anchor);
    function updateControls(){
      caption.replaceChildren();controls.replaceChildren();
      if(!layers[4].hideLabels){const text=make("text",{x:plan.x,y:plan.y-25,"font-size":40,fill:"#555",opacity:1-layers[4].transparency/100});text.textContent=layerName(layers[4])+" · "+(plan.name||"");caption.append(text);}
      if(!editable)return;
      const transform=`rotate(${plan.rot} ${plan.x+w/2} ${plan.y+h/2})`;
      controls.append(make("rect",{x:plan.x,y:plan.y,width:w,height:h,transform,fill:"none",stroke:"#c62828","stroke-width":1.5,"stroke-dasharray":"6 4","vector-effect":"non-scaling-stroke","pointer-events":"none"}));
      const scale=view.w/Math.max(1,svg.getBoundingClientRect().width),radius=16*scale,angle=plan.rot*Math.PI/180;
      const dx=w/2+26*scale,dy=-h/2,cx=plan.x+w/2+dx*Math.cos(angle)-dy*Math.sin(angle),cy=plan.y+h/2+dx*Math.sin(angle)+dy*Math.cos(angle);
      const button=make("g",{role:"button",tabindex:0,"aria-label":tr("rotate")+" · "+layerName(layers[4]),style:"cursor:pointer"}),circle=make("circle",{cx,cy,r:radius,fill:"#fff",stroke:"#c62828","stroke-width":1.5,"vector-effect":"non-scaling-stroke"}),symbol=make("text",{x:cx,y:cy,"text-anchor":"middle","dominant-baseline":"central","font-size":22*scale,fill:"#c62828","pointer-events":"none"});symbol.textContent="↻";const tip=make("title");tip.textContent=tr("rotate")+" · 90°";button.append(circle,symbol,tip);
      const rotate=()=>{if(!plan||layers[4].locked)return;saveForUndo();plan.rot=(plan.rot+90)%360;render();};button.onpointerdown=e=>{e.preventDefault();e.stopPropagation();rotate();};button.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();rotate();}};controls.append(button);
    }
    updateControls();image.style.cursor=editable?"move":"default";
    image.onpointerdown=e=>{if(!editable||e.button!==0)return;e.preventDefault();e.stopPropagation();saveForUndo();selectedIds.clear();primaryId=null;const start=point(e),x=plan.x,y=plan.y;image.setPointerCapture(e.pointerId);
      const move=ev=>{if(ev.pointerId!==e.pointerId)return;ev.stopPropagation();const q=point(ev);plan.x=x+q.x-start.x;plan.y=y+q.y-start.y;if(gridSnap.checked){plan.x=quantize(plan.x);plan.y=quantize(plan.y);}snapPlanToParts();image.setAttribute("x",plan.x);image.setAttribute("y",plan.y);image.setAttribute("transform",`rotate(${plan.rot} ${plan.x+w/2} ${plan.y+h/2})`);updateControls();};
      const end=ev=>{if(ev.pointerId!==e.pointerId)return;image.removeEventListener("pointermove",move);image.removeEventListener("pointerup",end);image.removeEventListener("pointercancel",end);render();};image.addEventListener("pointermove",move);image.addEventListener("pointerup",end);image.addEventListener("pointercancel",end);
    };
  }
  function openPlanDialog(kind="plan"){
    const isRoom=kind==="room",words=planWords().slice();if(isRoom){words[0]=roomWords()[0];words[7]=roomWords()[2];words[15]=roomWords()[3];}
    const dialog=document.createElement("dialog");dialog.id="planDialog";let draft=cloneData(isRoom?room:plan),points=[],box=null,loadToken=0,busy=false;
    const title=document.createElement("h3");title.textContent=words[0];const note=document.createElement("p");note.id="planNote";note.textContent=words[2];
    const file=document.createElement("input");file.type="file";file.accept="image/png,image/jpeg,image/webp";file.hidden=true;
    const load=document.createElement("button");load.textContent=words[1];load.onclick=()=>file.click();
    const preview=make("svg",{id:"planPreview",preserveAspectRatio:"xMidYMid meet"}),status=document.createElement("p"),error=document.createElement("p");error.id="planError";
    const fields=document.createElement("div");fields.className="plan-fields";
    const field=(index,value)=>{const label=document.createElement("label"),input=document.createElement("input");label.textContent=words[index];input.type="number";input.step="any";input.value=value;label.append(input);fields.append(label);return input;};
    const distance=field(3,""),x=field(4,draft?userPoint(draft.x,draft.y+draft.ph*draft.scale).x:0),y=field(5,draft?userPoint(draft.x,draft.y+draft.ph*draft.scale).y:0),rotation=field(6,draft?.rot||0);distance.min=.001;
    const above=document.createElement("input");above.type="checkbox";above.checked=!!draft?.above;const aboveLabel=document.createElement("label");aboveLabel.append(above,document.createTextNode(" "+words[14]));
    const actions=document.createElement("div");actions.className="plan-actions";const apply=document.createElement("button"),cancel=document.createElement("button"),remove=document.createElement("button"),recal=document.createElement("button");[apply,cancel,remove,recal].forEach((b,i)=>b.textContent=words[[7,8,9,13][i]]);actions.append(recal,remove,apply,cancel);
    function paint(){preview.replaceChildren();if(!draft){status.textContent=words[10];apply.disabled=true;return;}if(!box)box={x:0,y:0,w:draft.pw,h:draft.ph};preview.setAttribute("viewBox",`${box.x} ${box.y} ${box.w} ${box.h}`);preview.append(make("image",{href:draft.src,width:draft.pw,height:draft.ph,"pointer-events":"none"}));
      if(points.length===2)preview.append(make("line",{x1:points[0][0],y1:points[0][1],x2:points[1][0],y2:points[1][1],stroke:"#c62828","stroke-width":2,"vector-effect":"non-scaling-stroke"}));points.forEach(p=>preview.append(make("circle",{cx:p[0],cy:p[1],r:box.w/160,fill:"#c62828",stroke:"#fff","stroke-width":1,"vector-effect":"non-scaling-stroke"})));
      const scale=points.length===2?planCalibration(points,Number(distance.value)):draft.scale;apply.disabled=busy||!scale;status.textContent=scale?`${cm(draft.pw*scale)} × ${cm(draft.ph*scale)} cm · ${draft.pw} × ${draft.ph} px`:words[10];error.textContent=scale&&1000/scale<1000?words[12]:"";
    }
    const local=e=>{const p=preview.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=preview.getScreenCTM();if(!m)return null;const q=p.matrixTransform(m.inverse());return [q.x,q.y];};
    preview.onclick=e=>{if(!draft||e.button!==0)return;const p=local(e);if(!p||p[0]<0||p[1]<0||p[0]>draft.pw||p[1]>draft.ph)return;if(points.length===2)points=[];points.push(p);draft.scale=null;paint();};
    preview.oncontextmenu=e=>e.preventDefault();preview.addEventListener("wheel",e=>{e.preventDefault();if(!box)return;const p=local(e),f=e.deltaY<0?.8:1.25;if(!p)return;const nw=box.w*f,nh=box.h*f;if(nw<1||nw>draft.pw*8)return;box={x:p[0]-(p[0]-box.x)*f,y:p[1]-(p[1]-box.y)*f,w:nw,h:nh};paint();},{passive:false});
    preview.onpointerdown=e=>{if(e.button!==2||!box)return;e.preventDefault();const p=local(e);if(!p)return;preview.setPointerCapture(e.pointerId);const move=ev=>{const q=local(ev);box.x+=p[0]-q[0];box.y+=p[1]-q[1];paint();};const end=()=>{preview.removeEventListener("pointermove",move);preview.removeEventListener("pointerup",end);preview.removeEventListener("pointercancel",end);};preview.addEventListener("pointermove",move);preview.addEventListener("pointerup",end);preview.addEventListener("pointercancel",end);};
    file.onchange=async()=>{const f=file.files[0];if(!f)return;const token=++loadToken;busy=true;apply.disabled=true;try{if(!["image/png","image/jpeg","image/webp"].includes(f.type)||f.size>20*1024*1024)throw Error();const src=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f);});const im=new Image();await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject;im.src=src;});if(token!==loadToken||!dialog.open)return;if(!im.naturalWidth||!im.naturalHeight||im.naturalWidth*im.naturalHeight>40000000)throw Error();draft={src,name:f.name,pw:im.naturalWidth,ph:im.naturalHeight,scale:null,x:coordinateOrigin().x+Number(x.value)*10,y:coordinateOrigin().y-Number(y.value)*10,rot:Number(rotation.value),above:above.checked};points=[];box=null;busy=false;paint();}catch(e){if(token===loadToken){busy=false;paint();error.textContent=words[11]+" (PNG/JPG/WebP, ≤ 20 MB, ≤ 40 MP)";}}file.value="";};
    distance.oninput=paint;recal.onclick=()=>{if(!draft)return;points=[];draft.scale=null;paint();};cancel.onclick=()=>dialog.close();remove.disabled=!(isRoom?room:plan);remove.onclick=()=>{saveForUndo();if(isRoom)room=null;else plan=null;dialog.close();render();};
    apply.onclick=()=>{if(!draft||busy)return;const scale=points.length===2?planCalibration(points,Number(distance.value)):draft.scale;const candidate={...draft,scale,x:coordinateOrigin().x+Number(x.value)*10,y:coordinateOrigin().y-Number(y.value)*10-draft.ph*scale,rot:Number(rotation.value),above:above.checked};if(!validPlan(candidate)){error.textContent=words[11];return;}if(isRoom){const before=snapshot();room=candidate;layers[5].visible=true;dialog.close();zMeasureMode=false;supportType=null;if(main3D){main3D=false;document.getElementById("toggle3D").textContent="3D";document.querySelector(".workspace-wrap").classList.remove("orbit-mode");document.getElementById("orbitView").style.display="none";set3DVisibility();}startAreaDrawing();tracingRoom=true;areaBeforeDraw=before;fitBounds(roomBounds(room));renderDraft();render();}else{saveForUndo();plan=candidate;layers[4].locked=true;layers[4].visible=true;if(activeLayer===4)activeLayer=1;dialog.close();render();}};
    if(isRoom)aboveLabel.hidden=true;
    const help=document.createElement("p");help.textContent=words[15];dialog.append(title,load,file,note,preview,status,error,fields,aboveLabel,help,actions);document.body.append(dialog);dialog.onclose=()=>{loadToken++;dialog.remove();};dialog.showModal();paint();
  }

  function labelVisibilityWords(){return {cs:["Pop.","Zobrazit popisy"],en:["Lbl.","Show labels"],de:["Besch.","Beschriftungen anzeigen"],fr:["Étiq.","Afficher les étiquettes"]}[currentLang];}
  function layerHeaderIcon(kind,title){
    const icon=make("svg",{viewBox:"0 0 24 24",width:17,height:17,fill:"none",stroke:"currentColor","stroke-width":1.7,"stroke-linecap":"round","stroke-linejoin":"round",role:"img","aria-label":title});
    const tip=make("title");tip.textContent=title;icon.append(tip);
    const paths={
      layers:["M12 3 2 8l10 5 10-5-10-5Z","m2 12 10 5 10-5","m2 16 10 5 10-5"],
      bulb:["M9 17v-2c-2-1-3-3-3-5a6 6 0 0 1 12 0c0 2-1 4-3 5v2Z","M9 20h6","M11 23h2","M10 10l2 2 2-2","M12 12v5"],
      eye:["M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"],
      lock:["M7 10V7a5 5 0 0 1 10 0v3","M5 10h14v11H5Z","M12 14v3"],
      text:["M5 5h14","M12 5v15","M9 20h6","M5 5v3","M19 5v3"]
    };
    if(kind==="opacity"){
      icon.append(make("path",{d:"M12 3a9 9 0 0 0 0 18Z",fill:"currentColor",stroke:"none"}),make("circle",{cx:12,cy:12,r:9}));
    }else{(paths[kind]||[]).forEach(d=>icon.append(make("path",{d})));if(kind==="eye")icon.append(make("circle",{cx:12,cy:12,r:3}));}
    return icon;
  }
  function renderLayerControls(){
    const box=document.getElementById("layerControls");box.replaceChildren();
    const head=document.createElement("div");head.className="layer-row layer-head";
    const icons=[null,["layerLabel","layers"],["activeTitle","bulb"],["visibleTitle","eye"],["lockedTitle","lock"],[null,"text"],["opacityTitle","opacity"]];
    icons.forEach(item=>{const span=document.createElement("span");if(item){const title=item[0]?tr(item[0]):labelVisibilityWords()[1];span.title=title;span.setAttribute("aria-label",title);span.tabIndex=0;span.append(layerHeaderIcon(item[1],title));}head.append(span);});head.prepend(document.createElement("span"));head.append(document.createElement("span"));box.append(head);
    kbLayersSorted().forEach(l=>{
      const row=document.createElement("div");row.className="layer-row";
      const swatch=document.createElement("span");swatch.className="layer-swatch";swatch.style.background=l.color;
      const name=document.createElement((l.id===4||l.id===5)?"button":"span");if((l.id===4||l.id===5))name.type="button";name.className="layer-name";name.textContent=layerName(l);name.title=layerName(l);
      if((l.id===4||l.id===5)){name.setAttribute("role","button");name.tabIndex=0;name.style.cssText="cursor:pointer;background:transparent;color:#c62828;border:0;border-radius:0;padding:0;margin:0;font-size:12px;font-weight:700;line-height:inherit;text-decoration:underline;text-align:left;box-shadow:none";const open=()=>openPlanDialog(l.id===5?"room":"plan");name.onclick=open;name.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}};}
      const active=document.createElement("input");active.type="checkbox";active.checked=l.id===activeLayer;active.title=tr("activeTitle");active.setAttribute("aria-label",tr("activeTitle")+": "+layerName(l));
      active.onchange=()=>{if(l.id===activeLayer){active.checked=true;return;}saveForUndo();activeLayer=l.id;render();};
      const visible=document.createElement("input");visible.type="checkbox";visible.checked=l.visible;visible.title=tr("visibleTitle");visible.setAttribute("aria-label",tr("visibleTitle")+": "+layerName(l));
      visible.onchange=()=>{saveForUndo();l.visible=visible.checked;selectedIds=new Set(expandGroups([...selectedIds].filter(id=>visibleBoard(boards.find(b=>b.id===id)))));if(!selectedIds.has(primaryId))primaryId=null;render();};
      const lock=document.createElement("input");lock.type="checkbox";lock.checked=l.locked;lock.title=tr("lockedTitle");lock.setAttribute("aria-label",tr("lockedTitle")+": "+layerName(l));
      lock.onchange=()=>{saveForUndo();l.locked=lock.checked;selectedIds=new Set([...selectedIds].filter(id=>!layerOf(boards.find(b=>b.id===id)).locked));if(!selectedIds.has(primaryId))primaryId=null;render();};
      const opacity=document.createElement("input");opacity.type="number";opacity.min=0;opacity.max=100;opacity.step=1;opacity.value=l.transparency;opacity.title=tr("opacityTitle");opacity.setAttribute("aria-label",tr("opacityTitle")+": "+layerName(l));
      opacity.onchange=()=>{const v=Number(opacity.value);if(!Number.isFinite(v)){opacity.value=l.transparency;return;}const value=Math.max(0,Math.min(100,Math.round(v)));if(value!==l.transparency){saveForUndo();l.transparency=value;}render();};
      const hideLabels=document.createElement("input");hideLabels.type="checkbox";hideLabels.checked=!l.hideLabels;hideLabels.title=labelVisibilityWords()[1];hideLabels.setAttribute("aria-label",labelVisibilityWords()[1]+": "+layerName(l));
      hideLabels.onchange=()=>{saveForUndo();l.hideLabels=!hideLabels.checked;render();};
      if(l.id===5){active.disabled=true;lock.disabled=true;}
      row.append(swatch,name,active,visible,lock,hideLabels,opacity);kbLayerRow(l,row,swatch,name);kbLayerRow17(l,row,box);box.append(row);
    });
    kbLayerAdd(box);
    const grouped=selectedBoards().some(b=>b.groupId)||!!(window.ITrackBridge&&ITrackBridge.selectedGroups().length);
    document.getElementById("groupObjects").disabled=selectedIds.size+(window.ITrackBridge?ITrackBridge.selSectionCount():0)<2;
    document.getElementById("ungroupObjects").disabled=!grouped;
    document.getElementById("groupInfo").textContent=grouped?msg("groupDetails",{n:selectedIds.size}):tr("groupHint");
    const pb=primaryBoard(),select=document.getElementById("objectLayer"),height=document.getElementById("objectZ");
    select.replaceChildren(...kbLayersSorted().filter(l=>kbObjLayer(l)).map(l=>{const o=document.createElement("option");o.value=l.id;o.textContent=layerName(l);return o;}));
    select.disabled=height.disabled=!pb;if(pb){select.value=pb.layer??1;height.value=cm(pb.z??0);}else height.value=0;
    if(window.ITrackBridge)ITrackBridge.toolbarHook();
    document.getElementById("objectInfo").textContent=pb?tr("objectHeight")+": "+cm(pb.t)+" cm · "+tr("topSurface")+": "+cm((pb.z??0)+pb.t)+" cm":tr("selectObject");
  }
  function renderWithoutLayerControls(){syncSupports();renderRoom();renderPlan();scheduleCollisionCheck();updateBoardNodes177(false);arrangePartLabels();renderSwapControl();renderUnsupportedHighlight();updateVerticalMeasure();draw3D();}
  document.getElementById("objectLayer").onchange=e=>{saveForUndo();selectedBoards().forEach(b=>b.layer=Number(e.target.value));render();};
  document.getElementById("objectZ").onchange=e=>{const v=Number(e.target.value);if(!Number.isFinite(v))return;saveForUndo();selectedBoards().forEach(b=>b.z=v*10);render();};

  function downloadText(name,text){const url=URL.createObjectURL(new Blob(["\uFEFF"+text],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  const csvCell=v=>{const text=String(v??"");return /[";\r\n]/.test(text)?'"'+text.replaceAll('"','""')+'"':text;};
  // One shared bill powers the project totals, budget, preview and order export.
  function billPartName(d){
    const name=partName(d);
    // Catalog dimensions are stored in millimetres; CSV uses centimetres.
    return [d.w,d.h,d.t].every(n=>Number.isFinite(n)&&n>0)&&(d.w>1||d.h>1||d.t>1)?`${name} · ${cm(d.w)} × ${cm(d.h)} × ${cm(d.t)} cm`:name;
  }
  // v158: Independent price list. typ and sortiment are informational ONLY.
  const PRICE_CACHE_KEY='itrack_separate_price_list_v1';
  let priceList=new Map(),priceListInfo='';
  const PRICE_TEXT={
    cs:['Načíst ceník','Ceník není načten','Ceník načten: {n} položek','Duplicitní katalogové číslo: ','Ceník neobsahuje položky.','Chybí sloupec ceníku: ','Chybí ceny: '],
    en:['Load price list','No price list loaded','Price list loaded: {n} items','Duplicate catalog number: ','The price list is empty.','Missing price list column: ','Missing prices: '],
    de:['Preisliste laden','Keine Preisliste geladen','Preisliste geladen: {n} Artikel','Doppelte Artikelnummer: ','Die Preisliste ist leer.','Preisliste-Spalte fehlt: ','Fehlende Preise: '],
    fr:['Charger le tarif','Aucun tarif chargé','Tarif chargé : {n} articles','Référence en double : ','Le tarif est vide.','Colonne tarifaire manquante : ','Prix manquants : ']
  };
  function priceText(index){return PRICE_TEXT[currentLang][index];}
  function priceNumber(value){
    let raw=String(value??'').trim().replace(/[\s\u00a0]/g,'');if(!raw)return null;
    if(raw.includes(','))raw=raw.replace(/\./g,'').replace(',','.');
    const v=Number(raw);return Number.isFinite(v)&&v>=0?v:null;
  }
  function parsePriceList(text){
    const csv=parseCSV(text);if(csv.length<2)throw Error(priceText(4));
    const normalize=key=>String(key).trim().toLowerCase().replace(/[^a-z0-9]/g,'');
    const headers=csv[0].map(normalize),cols=['katalogove_cislo','cena_CZK','cena_EUR'].map(k=>headers.indexOf(normalize(k)));
    const missing=cols.findIndex(n=>n<0);if(missing>=0)throw Error(priceText(5)+['katalogove_cislo','cena_CZK','cena_EUR'][missing]);
    const list=new Map();
    for(const row of csv.slice(1)){
      const code=String(row[cols[0]]??'').trim();if(!code)continue;
      const key=code.toUpperCase();if(list.has(key))throw Error(priceText(3)+code);
      list.set(key,{CZK:priceNumber(row[cols[1]]),EUR:priceNumber(row[cols[2]])});
    }
    if(!list.size)throw Error(priceText(4));return list;
  }
  // v159: Prices have one authoritative source: the separately loaded price list.
  // Remove legacy price properties from construction products and portable exports.
  function withoutCatalogPrices(product){
    if(!product||typeof product!=="object")return product;
    const copy={...product};
    delete copy.priceCZK;delete copy.priceEUR;
    delete copy.cena_CZK;delete copy.cena_EUR;delete copy.cena_Kc;
    return copy;
  }
  function priceOf(code,currency){return priceList.get(String(code??'').trim().toUpperCase())?.[currency]??null;}
  function syncPriceControls(){
    document.getElementById('loadPriceSummary').textContent=priceText(0);
    document.getElementById('loadPriceBill').textContent=priceText(0);
    document.getElementById('priceStatus').textContent=priceList.size?priceText(2).replace('{n}',priceList.size):priceText(1);
  }
  function installPriceList(map){
    priceList=map;priceListInfo=String(map.size);
    try{localStorage.setItem(PRICE_CACHE_KEY,JSON.stringify({version:1,rows:[...map]}));}catch(e){showToast(e.message,4500);}
    syncPriceControls();render();
    if(document.getElementById('partsDialog').open)renderPartsBill();
  }
  try{const data=JSON.parse(localStorage.getItem(PRICE_CACHE_KEY)||'null');if(data?.version===1&&Array.isArray(data.rows))priceList=new Map(data.rows);}catch(e){}
  document.getElementById('loadPriceSummary').onclick=()=>document.getElementById('priceFile').click();
  document.getElementById('loadPriceBill').onclick=()=>document.getElementById('priceFile').click();
  document.getElementById('priceFile').onchange=async e=>{
    const file=e.target.files?.[0];if(!file)return;
    try{installPriceList(parsePriceList(await file.text()));showToast(()=>priceText(2).replace('{n}',priceList.size),4500);}
    catch(err){showToast(err.message,6500);}finally{e.target.value='';}
  };

  // Commercial RTI variant is derived from the price-list entry, never added to the geometry catalog.
  const RTI_LABELS={
    cs:"Zobrazit ve výkazu základní desky ve variantě RTI (hotová základní deska).",
    en:'Show baseboards in the RTI variant (Ready assembled) in the parts bill.',
    de:'Basisplatten in der RTI-Ausführung (Fertig montiert) im Teileverzeichnis anzeigen.',
    fr:'Afficher les modules de base en version RTI (Module de base assemblée) dans la liste des pièces.'
  };
  const RTI_MISSING={
    cs:'U některých základních desek není v ceníku varianta RTI. Tyto položky zůstaly jako stavebnice: ',
    en:'Some baseboards have no RTI variant in the price list. They remain kits: ',
    de:'Für einige Basisplatten fehlt die RTI-Variante in der Preisliste. Sie bleiben Bausätze: ',
    fr:'Certains modules de base n’ont pas de variante RTI dans le tarif. Ils restent en kit : '
  };
  function rtiBillCode(code,items){
    if(!rtiMode||!items.length||!items.every(b=>!b.rondela&&!b.connection&&!b.atyp&&(b.category||productFor(b)?.category)==='deska'))return code;
    if(/-RTI$/i.test(code))return code;
    const candidate=code+'-RTI';
    return priceList.has(candidate.toUpperCase())?candidate:code;
  }
  function missingRtiCodes(){
    if(!rtiMode)return [];
    return [...new Set(boards.filter(b=>!b.rondela&&!b.connection&&!b.atyp&&(b.category||productFor(b)?.category)==='deska').map(boardCode).filter(code=>!/-RTI$/i.test(code)&&!priceList.has((code+'-RTI').toUpperCase())))];
  }
  document.getElementById('rtiModeCheckbox').onchange=e=>{
    saveForUndo();rtiMode=e.target.checked;renderPartsBill();render();
  };

  function buildPartsBill(){
    const groups=new Map();
    boards.flatMap(b=>b.rondela?b.rondela.parts.flatMap(part=>Array.from({length:part.quantity},()=>({catalogCode:part.catalogNumber,portableProduct:part.product}))):[b]).forEach(b=>{const code=b.atyp?"@atyp-"+b.id:boardCode(b);if(!groups.has(code))groups.set(code,[]);groups.get(code).push(b);});
    const rows=[...groups].sort((a,b)=>a[0].localeCompare(b[0])).map(([code,items])=>{
      const orderCode=rtiBillCode(code,items);
      const products=items.map(productFor),d=products[0];
      const signature=p=>p?JSON.stringify([p.packSize||1,p.w,p.h,p.t,p.shape]):null;
      const valid=!!d&&products.every(p=>signature(p)===signature(d));
      const packSize=valid?(d.packSize||1):null,used=items.length,packs=packSize?Math.ceil(used/packSize):null;
      return {code:items[0].atyp?"":orderCode,name:items[0].atyp?"atyp"+` · ${cm(items[0].segmentLength)} × ${cm(items[0].segmentTrackWidth)} × ${cm(items[0].t)} cm`:d?billPartName(d):code,used,packSize,packs,spare:packs===null?null:packs*packSize-used,priceCZK:valid?priceOf(orderCode,"CZK"):null,priceEUR:valid?priceOf(orderCode,"EUR"):null,totalCZK:valid&&priceOf(orderCode,"CZK")!=null?Math.round(packs*priceOf(orderCode,"CZK")*100)/100:null,totalEUR:valid&&priceOf(orderCode,"EUR")!=null?Math.round(packs*priceOf(orderCode,"EUR")*100)/100:null,valid};
    });
    if(window.ITrackBridge)for(const r of ITrackBridge.billRows()){const czk=r.price!=null?r.price:priceOf(r.code,"CZK"),eur=priceOf(r.code,"EUR");rows.push({code:r.code,name:r.name,used:r.used,packSize:r.pack,packs:r.packs,spare:r.spare,priceCZK:czk,priceEUR:eur,totalCZK:czk!=null?Math.round(czk*r.packs*100)/100:null,totalEUR:eur!=null?Math.round(eur*r.packs*100)/100:null,kbNote:r.note||"",kbAdj:!!r.adjusted,kbTrack:true});}
    return {rows,totalCZK:Math.round(rows.reduce((n,r)=>n+(r.totalCZK??0),0)*100)/100,totalEUR:Math.round(rows.reduce((n,r)=>n+(r.totalEUR??0),0)*100)/100,missingCZK:rows.some(r=>r.totalCZK===null),missingEUR:rows.some(r=>r.totalEUR===null)};
  }
  function billWords(){return {
    cs:["Výkaz dílů","Katalogové číslo","Název","Použito ks","Ks v balení","Objednat balení","Zbývá ks","Cena balení","Cena celkem","Celková nákupní cena","Výkaz zahrnuje celý projekt, včetně skrytých vrstev. Množství je zaokrouhlené na celá balení.","Chybí ceny nebo jednoznačné katalogové údaje. Uvedená částka je pouze známý součet; prázdné údaje v exportu je nutné doplnit.","Sestava je prázdná.","Export CSV","Zavřít"],
    en:["Parts bill","Catalog number","Name","Used units","Units per pack","Order packs","Spare units","Pack price","Line total","Total purchase price","Includes the whole project and hidden layers. Quantities are rounded up to whole packs.","Prices or unambiguous catalog data are missing. This is a known subtotal; blank export fields must be completed.","The layout is empty.","Export CSV","Close"],
    de:["Stückliste","Artikelnummer","Name","Verwendete Stück","Stück je Packung","Packungen bestellen","Übrige Stück","Packungspreis","Gesamtpreis","Gesamter Einkaufspreis","Enthält das gesamte Projekt einschließlich ausgeblendeter Ebenen. Mengen werden auf ganze Packungen aufgerundet.","Preise oder eindeutige Katalogdaten fehlen. Angezeigt wird eine Teilsumme; leere Exportfelder müssen ergänzt werden.","Der Aufbau ist leer.","CSV exportieren","Schließen"],
    fr:["Liste des pièces","Référence","Nom","Pièces utilisées","Pièces par lot","Lots à commander","Pièces restantes","Prix du lot","Total","Prix total d’achat","Inclut tout le projet et les calques masqués. Les quantités sont arrondies aux lots entiers.","Prix ou données de catalogue manquants. Le montant est un sous-total connu; complétez les champs vides exportés.","La composition est vide.","Exporter CSV","Fermer"]
    }[currentLang];}
  function renderPartsBill(){
    syncPriceControls();
    renderCollisionReport();
    const words=billWords(),bill=buildPartsBill(),currency=languageCurrency(),fmt=currency==="EUR"?formatEUR:formatCZK;
    document.getElementById("rtiModeCheckbox").checked=rtiMode;document.getElementById("rtiChoiceText").textContent=RTI_LABELS[currentLang];
    const noRti=missingRtiCodes();
    document.getElementById("partsTitle").textContent=words[0]+" · "+(projectName.trim()||tr("untitledProject"));
    const head=document.createElement("tr");words.slice(1,9).forEach(title=>{const th=document.createElement("th");th.scope="col";th.textContent=title;head.append(th);});document.getElementById("partsHead").replaceChildren(head);
    const body=document.getElementById("partsBody");body.replaceChildren();
    bill.rows.forEach(r=>{const row=document.createElement("tr"),price=r["price"+currency],total=r["total"+currency];[r.code,r.name,r.used,r.packSize??"—",r.packs??"—",r.spare??"—",price==null?"—":fmt(price),total==null?"—":fmt(total)].forEach(value=>{const td=document.createElement("td");td.textContent=value;row.append(td);});body.append(row);});
    bill.rows.forEach((r,i)=>{if(r.kbTrack&&i===bill.rows.findIndex(x=>x.kbTrack))body.children[i]?.classList.add("kb-first-track");const note=r.kbNote||connectionNotesForCode(r.code.replace(/-RTI$/i,""));if(note){const cell=body.children[i]?.children[1];if(cell){const p=document.createElement("div");p.textContent=note;p.style.color=r.kbNote&&!r.kbAdj?"#667085":"#c62828";p.style.whiteSpace="pre-line";cell.append(p);}}});
    {const chk=typeof kbProjectCheck==="function"?kbProjectCheck(bill):null;if(chk){chk.rowMarks.forEach((m,i)=>{if(!m.nums.length)return;const row=body.children[i];if(!row)return;if(m.err)row.style.color="#b42318";const cell=row.children[1];if(cell){const p=document.createElement("div");p.textContent="⚠ "+m.nums.join(", ");p.style.cssText="font-weight:700;color:"+(m.err?"#b42318":"#1849a9");cell.append(p);}});
      window.__kbLastCheck=chk;}} // KROK 26: řádky s chybou
    bill.rows.forEach((r,i)=>{const ns=kbNotesForCode(r.code);if(!ns.length)return;const cell=body.children[i]?.children[1];if(!cell)return;for(const t of ns){const p=document.createElement("div");p.textContent=t;p.style.cssText="color:#92400e;white-space:pre-line";cell.append(p);}}); // KROK 24: poznámky dílu
    const missing=bill["missing"+currency];document.getElementById("partsNote").textContent=words[10]+(!bill.rows.length?" "+words[12]:"")+(missing?" "+words[11]:"")+(noRti.length?" "+RTI_MISSING[currentLang]+noRti.join(", "):"");document.getElementById("partsNote").style.color=missing?"#a34b00":"";
    if(window.ITrackBridge){const n=ITrackBridge.billNote();if(n)document.getElementById("partsNote").textContent+=" "+n;}
    {const chk=window.__kbLastCheck,el=document.getElementById("partsNote");if(chk&&typeof kbCheckStatus==="function"){const st=document.createElement("div");st.textContent=kbCheckStatus(chk)+(chk.items.length?" – "+kbCW().see:"");st.style.cssText="font-weight:700;margin-bottom:4px;color:"+(chk.errors?"#b42318":chk.warnings?"#1849a9":"#027a48");el.prepend(st);}} // KROK 26
    document.getElementById("partsTotal").textContent=words[9]+": "+fmt(bill["total"+currency])+(missing?tr("unknownPrices"):"");
    document.getElementById("partsExport").textContent=words[13];document.getElementById("partsExport").disabled=!bill.rows.length;document.getElementById("partsClose").textContent=words[14];
    kbLinkifyParts(bill);
  }
  function partsCSV(currency=languageCurrency()){
    const bill=buildPartsBill(),decimal=v=>v==null?"":v.toFixed(2).replace(".",","),safe=v=>csvCell(/^[=+@\-]/.test(String(v))?"'"+v:v);
    const rows=[["katalogove_cislo","nazev","pouzito_kusu","kusu_v_baleni","pocet_baleni_k_objednani","zbyvajici_kusy","mena","cena_baleni","cena_celkem","poznamka"]];const chk=typeof kbProjectCheck==="function"?kbProjectCheck(bill):null; // KROK 26
    bill.rows.forEach((r,i)=>rows.push([r.code,r.name,r.used,r.packSize??"",r.packs??"",r.spare??"",currency==="CZK"?"Kč":"€",decimal(r["price"+currency]),decimal(r["total"+currency]),[chk&&chk.rowMarks[i]?.nums.length?"⚠ "+chk.rowMarks[i].nums.join(", "):"",(r.kbNote||connectionNotesForCode(r.code.replace(/-RTI$/i,""))),...kbNotesForCode(r.code)].filter(Boolean).join(" | ")])); // KROK 24: + poznámky, KROK 26: + čísla chyb
    if(chk){const w=kbCW();rows.push([]);rows.push([w.title.toUpperCase(),kbCheckStatus(chk)]);rows.push([kbStepText(),kbCheckRules()]);for(const it of chk.items)rows.push(["⚠ "+it.n,it.level==="err"?w.err:w.warn,it.text]);}
    return rows.map(row=>row.map(safe).join(";")).join("\r\n");
  }
  document.getElementById("partsClose").onclick=()=>document.getElementById("partsDialog").close();
  document.getElementById("partsExport").onclick=()=>{renderCollisionReport();const name=(projectName.trim()||"I-Track").replace(/[<>:"/\\|?*]/g,"_");downloadText(name+"-objednavka.csv",partsCSV());};
  // KROK 21: tisk – plán sestavy s rastrem (bez kót), výřez (detail) a výkaz dílů
  const KB_PRINT_WORDS={
    cs:{fine:'jemný rastr {g} cm',dense:'jemný rastr {g} cm je v tomto měřítku příliš hustý – vytiskněte výřez (detail)',detail:'Výřez (detail)',pick:'Vybrat oblast',repick:'Změnit oblast',noArea:'Nejdřív vyberte oblast.',drag:'Tažením myši vyberte oblast pro detail (přichytí se k rastru). Esc = zrušit.',detailName:'Detail 1',need2D:'Oblast lze vybrat jen ve 2D pohledu.',btn:'🖨 Tisk',title:'Tisk',what:'Tisknout',plan:'Plán s rastrem',paper:'Formát papíru',grid:'Rastr',room:'Místnost a podklad plánu',prices:'Ceny ve výkazu',print:'Tisknout',close:'Zavřít',square:'1 □ = {g} cm',scale:'Měřítko 1:{n}',corner:'A1 = levý dolní roh',hint:'V dialogu tisku nastavte měřítko 100 % (ne „Přizpůsobit stránce“), jinak měřítko neplatí.',pos:'Poz.',planTitle:'Plán sestavy',nothing:'Vyberte, co se má tisknout.',empty:'Sestava je prázdná.',labels:'Čísla na plánu = pozice ve výkazu dílů.'},
    en:{fine:'fine grid {g} cm',dense:'the {g} cm fine grid is too dense at this scale – print a detail',detail:'Detail (selected area)',pick:'Select area',repick:'Change area',noArea:'Select an area first.',drag:'Drag a rectangle over the drawing to choose the detail area (it snaps to the grid). Esc = cancel.',detailName:'Detail 1',need2D:'The area can be selected only in the 2D view.',btn:'🖨 Print',title:'Print',what:'Print',plan:'Plan with grid',paper:'Paper size',grid:'Grid',room:'Room and plan picture',prices:'Prices in the bill',print:'Print',close:'Close',square:'1 □ = {g} cm',scale:'Scale 1:{n}',corner:'A1 = bottom-left corner',hint:'Set the scale to 100 % in the print dialog (not “Fit to page”), otherwise the scale is not exact.',pos:'Pos.',planTitle:'Layout plan',nothing:'Choose what to print.',empty:'The layout is empty.',labels:'Numbers on the plan = positions in the parts bill.'},
    de:{fine:'Feinraster {g} cm',dense:'das {g}-cm-Feinraster ist in diesem Maßstab zu dicht – drucken Sie einen Ausschnitt',detail:'Ausschnitt (Detail)',pick:'Bereich wählen',repick:'Bereich ändern',noArea:'Wählen Sie zuerst einen Bereich.',drag:'Ziehen Sie ein Rechteck über die Zeichnung, um den Detailbereich zu wählen (rastet am Raster ein). Esc = abbrechen.',detailName:'Detail 1',need2D:'Der Bereich kann nur in der 2D-Ansicht gewählt werden.',btn:'🖨 Drucken',title:'Drucken',what:'Drucken',plan:'Plan mit Raster',paper:'Papierformat',grid:'Raster',room:'Raum und Plangrundlage',prices:'Preise in der Stückliste',print:'Drucken',close:'Schließen',square:'1 □ = {g} cm',scale:'Maßstab 1:{n}',corner:'A1 = linke untere Ecke',hint:'Im Druckdialog die Skalierung 100 % wählen (nicht „An Seite anpassen“), sonst stimmt der Maßstab nicht.',pos:'Pos.',planTitle:'Anlagenplan',nothing:'Wählen Sie, was gedruckt werden soll.',empty:'Der Aufbau ist leer.',labels:'Zahlen im Plan = Positionen in der Stückliste.'},
    fr:{fine:'quadrillage fin {g} cm',dense:'le quadrillage fin de {g} cm est trop dense à cette échelle – imprimez un détail',detail:'Détail (zone choisie)',pick:'Choisir la zone',repick:'Changer la zone',noArea:'Choisissez d’abord une zone.',drag:'Tracez un rectangle sur le dessin pour choisir la zone du détail (aligné sur le quadrillage). Échap = annuler.',detailName:'Détail 1',need2D:'La zone ne peut être choisie qu’en vue 2D.',btn:'🖨 Imprimer',title:'Imprimer',what:'Imprimer',plan:'Plan avec quadrillage',paper:'Format du papier',grid:'Quadrillage',room:'Pièce et plan de fond',prices:'Prix dans la liste',print:'Imprimer',close:'Fermer',square:'1 □ = {g} cm',scale:'Échelle 1:{n}',corner:'A1 = coin inférieur gauche',hint:'Réglez l’échelle à 100 % dans la boîte d’impression (pas « Ajuster à la page »), sinon l’échelle n’est pas exacte.',pos:'Pos.',planTitle:'Plan de l’installation',nothing:'Choisissez ce qu’il faut imprimer.',empty:'La composition est vide.',labels:'Numéros sur le plan = positions dans la liste des pièces.'}
  };
  const KB_PRINT_KEY='itrack_print_settings_v1';
  function kbPW(){return KB_PRINT_WORDS[currentLang]||KB_PRINT_WORDS.cs;}
  function kbPrintSettings(){let s={};try{s=JSON.parse(localStorage.getItem(KB_PRINT_KEY)||'{}')||{};}catch(e){}
    return {plan:s.plan!==false,bill:s.bill!==false,paper:s.paper==='A3'?'A3':'A4',grid:[10,5,1].includes(+s.grid)?+s.grid:10, /* KROK 28: rastr jen 10 / 5 / 1 cm */room:!!s.room,prices:s.prices!==false,detail:!!s.detail,notes:!!s.notes,check:!!s.check};}
  function kbPrintSave(s){try{localStorage.setItem(KB_PRINT_KEY,JSON.stringify(s));}catch(e){}}
  function kbPrintEnsureUI(){
    if(!document.getElementById('kbPrintStyle')){const st=document.createElement('style');st.id='kbPrintStyle';st.textContent=`
#kbPrintRoot{display:none}
#kbPrintDialog .kbp-row{display:flex;align-items:center;gap:8px;margin:7px 0}
#kbPrintDialog .kbp-row label{cursor:pointer}
#kbPrintDialog input[type=checkbox],#kbPrintDialog input[type=radio]{width:auto;margin:0}
#kbPrintDialog input[type=number]{width:80px}
#kbPrintDialog .kbp-hint{font-size:12px;color:#667085;max-width:380px;margin:8px 0 0}
#kbPrintDialog .kbp-foot{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}
@media print{
  html,body{background:#fff!important;height:auto!important;overflow:visible!important}
  body>*:not(#kbPrintRoot){display:none!important}
  #kbPrintRoot{display:block!important;color:#111;font-family:Arial,Helvetica,sans-serif}
  #kbPrintRoot .kbp-page{break-after:page;page-break-after:always}
  #kbPrintRoot .kbp-page:last-child{break-after:auto;page-break-after:auto}
  #kbPrintRoot h1{font-size:15px;margin:0 0 2mm}
  #kbPrintRoot .kbp-meta{font-size:10px;color:#444;margin:0 0 2mm}
  #kbPrintRoot .kbp-legend{font-size:10px;color:#222;margin-top:1.5mm}
  #kbPrintRoot svg{display:block}
  #kbPrintRoot text{font-family:Arial,Helvetica,sans-serif}
  #kbPrintRoot table{border-collapse:collapse;width:calc(100% - 1mm);font-size:9.5px} /* KROK 26: celá tabulka i s pravým okrajem na stránce */
  #kbPrintRoot tr.kbp-bad td{color:#b42318}
  #kbPrintRoot tr.kbp-warnrow td:nth-child(2){color:#1849a9}
  #kbPrintRoot tr.kbp-bad td:nth-child(2){font-weight:bold}
  #kbPrintRoot .kbp-errnum{color:#b42318;font-weight:bold;font-size:9px}
  #kbPrintRoot .kbp-errnum.warn{color:#1849a9}
  #kbPrintRoot .kbp-status{font-size:14px;font-weight:bold;margin:2mm 0 3mm}
  #kbPrintRoot .kbp-status.small{font-size:10.5px;margin:0 0 2mm}
  #kbPrintRoot .kbp-status.bad{color:#b42318}
  #kbPrintRoot .kbp-status.warn{color:#1849a9}
  #kbPrintRoot .kbp-status.ok{color:#027a48}
  #kbPrintRoot th,#kbPrintRoot td{border:0.2mm solid #999;padding:1mm 1.4mm;text-align:left;vertical-align:top}
  #kbPrintRoot th{background:#eef0f3}
  #kbPrintRoot td.num,#kbPrintRoot th.num{text-align:right;white-space:nowrap}
  #kbPrintRoot tr{break-inside:avoid}
  #kbPrintRoot thead{display:table-header-group}
  #kbPrintRoot .kbp-note{color:#555;font-size:8.5px;white-space:pre-line}
  #kbPrintRoot .kbp-note.adj{color:#c62828}
  #kbPrintRoot .kbp-unote{color:#92400e}
  #kbPrintRoot .kbp-nlist{font-size:9.5px;margin-top:2mm;columns:2;column-gap:6mm}
  #kbPrintRoot .kbp-nlist div{break-inside:avoid;margin:0 0 1mm}
  #kbPrintRoot .kbp-total{font-weight:bold;font-size:11px;margin-top:2mm;text-align:right}
  #kbPrintRoot .kbp-small{font-size:8.5px;color:#555;margin-top:2mm}
}`;document.head.append(st);}
    if(!document.getElementById('kbPrintRoot')){const r=document.createElement('div');r.id='kbPrintRoot';document.body.append(r);}
    if(!document.getElementById('kbPrintBtn')){const src=document.getElementById('exportParts'),b=document.createElement('button');b.id='kbPrintBtn';b.type='button';b.className=src?.className||'kb-manual';b.onclick=()=>kbPrintOpen();src?.after(b);}
    if(!document.getElementById('partsPrint')){const close=document.getElementById('partsClose'),b=document.createElement('button');b.id='partsPrint';b.type='button';b.onclick=()=>{document.getElementById('partsDialog').close();kbPrintOpen();};close?.before(b);}
    if(!document.getElementById('kbPrintDialog')){const d=document.createElement('dialog');d.id='kbPrintDialog';d.innerHTML=`<div class="parts-header"><h2 id="kbpTitle"></h2></div><div style="padding:6px 16px 14px">
<div class="kbp-row"><strong id="kbpWhat"></strong></div>
<div class="kbp-row"><label><input type="checkbox" id="kbpPlan"> <span id="kbpPlanL"></span></label></div>
<div class="kbp-row"><label><input type="checkbox" id="kbpDetail"> <span id="kbpDetailL"></span></label> <button type="button" id="kbpPick"></button> <strong id="kbpArea"></strong></div>
<div class="kbp-row"><label><input type="checkbox" id="kbpBill"> <span id="kbpBillL"></span></label></div>
<div class="kbp-row"><span id="kbpPaperL"></span> <label><input type="radio" name="kbpPaper" value="A4" id="kbpA4"> A4</label> <label><input type="radio" name="kbpPaper" value="A3" id="kbpA3"> A3</label></div>
<div class="kbp-row"><label for="kbpGrid" id="kbpGridL"></label><select id="kbpGrid" style="width:auto"><option value="10">10 cm</option><option value="5">5 cm</option><option value="1">1 cm</option></select></div>
<div class="kbp-row"><label><input type="checkbox" id="kbpRoom"> <span id="kbpRoomL"></span></label></div>
<div class="kbp-row"><label><input type="checkbox" id="kbpPrices"> <span id="kbpPricesL"></span></label></div>
<div class="kbp-row"><label><input type="checkbox" id="kbpNotes"> <span id="kbpNotesL"></span></label></div>
<div class="kbp-row"><label><input type="checkbox" id="kbpCheck"> <span id="kbpCheckL"></span></label></div>
<p class="kbp-hint" id="kbpHint"></p>
<div class="kbp-foot"><button type="button" id="kbpGo" class="it-primary"></button><button type="button" id="kbpClose"></button></div></div>`;
      document.body.append(d);
      d.querySelector('#kbpClose').onclick=()=>d.close();
      d.querySelector('#kbpPick').onclick=()=>kbPrintPickArea();
      d.querySelector('#kbpDetail').onchange=e=>{if(e.target.checked&&!kbPrintRegion(kbPrintReadDialog())){e.target.checked=false;kbPrintPickArea();}};
      d.querySelector('#kbpGo').onclick=()=>{const s=kbPrintReadDialog();if(s.detail&&!kbPrintRegion(s)){showToast(kbPW().noArea,3500);return;}if(!s.plan&&!s.bill&&!s.detail&&!s.check){showToast(kbPW().nothing,3500);return;}kbPrintSave(s);d.close();
        const chk=kbProjectCheck();if(chk.errors&&!s.check){kbAskCheckPage(chk.errors,yes=>kbPrintRun({...s,check:yes}));return;} // KROK 26: zeptat se na stránku s chybami
        kbPrintRun(s);};
    }
    kbPrintLang();
  }
  function kbPrintLang(){const w=kbPW(),set=(id,t)=>{const e=document.getElementById(id);if(e)e.textContent=t;};
    set('kbPrintBtn',w.btn);set('partsPrint',w.btn);set('kbpTitle',w.title+' · '+(projectName.trim()||tr('untitledProject')));set('kbpWhat',w.what);set('kbpPlanL',w.plan);set('kbpBillL',billWords()[0]);
    set('kbpDetailL',w.detail);set('kbpPick',kbPrintArea?w.repick:w.pick);set('kbpPaperL',w.paper);set('kbpGridL',w.grid);set('kbpRoomL',w.room);set('kbpPricesL',w.prices);set('kbpNotesL',typeof kbNW==='function'&&kbNW()?'💬 '+kbNW().print:'💬');set('kbpCheckL',typeof kbCW==='function'&&kbCW()?'⚠ '+kbCW().opt:'⚠');set('kbpHint',w.hint);set('kbpGo',w.print);set('kbpClose',w.close);}
  function kbPrintReadDialog(){const v=+document.getElementById('kbpGrid').value;
    return {plan:document.getElementById('kbpPlan').checked,bill:document.getElementById('kbpBill').checked,paper:document.getElementById('kbpA3').checked?'A3':'A4',grid:[10,5,1].includes(v)?v:10,room:document.getElementById('kbpRoom').checked,prices:document.getElementById('kbpPrices').checked,detail:document.getElementById('kbpDetail').checked,notes:document.getElementById('kbpNotes').checked,check:document.getElementById('kbpCheck').checked};}
  function kbPrintOpen(){kbPrintEnsureUI();const s=kbPrintSettings();
    document.getElementById('kbpPlan').checked=s.plan;document.getElementById('kbpBill').checked=s.bill;document.getElementById(s.paper==='A3'?'kbpA3':'kbpA4').checked=true;
    document.getElementById('kbpGrid').value=s.grid;document.getElementById('kbpRoom').checked=s.room;document.getElementById('kbpPrices').checked=s.prices;document.getElementById('kbpNotes').checked=s.notes;document.getElementById('kbpCheck').checked=s.check;
    const reg=kbPrintRegion(s);document.getElementById('kbpDetail').checked=!!(s.detail&&reg);kbPrintAreaInfo(reg);kbPrintLang();
    document.getElementById('kbPrintDialog').showModal();}
  function kbColName(i){let s='';i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26);}return s;}
  function kbNiceScale(d){const e=Math.pow(10,Math.floor(Math.log10(d)));for(const m of [1,1.25,1.5,2,2.5,3,4,5,6,7.5,8,10]){if(m*e>=d-1e-9)return m*e;}return 10*e;}
  // pozice ve výkazu: stejné pořadí řádků jako buildPartsBill()
  function kbPrintPositions(bill){
    const groups=new Map();
    boards.flatMap(b=>b.rondela?b.rondela.parts.flatMap(part=>Array.from({length:part.quantity},()=>({catalogCode:part.catalogNumber,portableProduct:part.product}))):[b]).forEach(b=>{const code=b.atyp?"@atyp-"+b.id:boardCode(b);if(!groups.has(code))groups.set(code,[]);groups.get(code).push(b);});
    const keys=[...groups.keys()].sort((a,b)=>a.localeCompare(b)),boardPos=new Map(keys.map((k,i)=>[k,i+1])),trackPos=new Map();
    bill.rows.forEach((r,i)=>{if(r.kbTrack&&!trackPos.has(r.code))trackPos.set(r.code,i+1);});
    return {boardPos,trackPos};
  }
  function kbPrintPlanData(s){
    const bill=buildPartsBill(),{boardPos,trackPos}=kbPrintPositions(bill),items=[];
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;const grow=pts=>{for(const [x,y] of pts){if(!Number.isFinite(x)||!Number.isFinite(y))continue;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}};
    for(const b of boards){if(!visibleBoard(b))continue;const pts=boardPolygonPoints(b);if(!pts?.length)continue;grow(pts);if(isSaCol(b))continue;
      const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
      let nums;if(b.rondela)nums=[...new Set(b.rondela.parts.map(p=>boardPos.get(p.catalogNumber)).filter(Boolean))];else nums=[boardPos.get(b.atyp?"@atyp-"+b.id:boardCode(b))].filter(Boolean);
      if(nums.length)items.push({x:cx,y:cy,ang:0,len:Math.max(...xs)-Math.min(...xs),wid:Math.max(...ys)-Math.min(...ys),text:nums.join(', '),z:b.z??0});}
    const segs=window.ITrackBridge?.printSegs?ITrackBridge.printSegs():[];const rons=new Map();
    for(const g of segs){grow(g.poly);if(g.ron){const r=rons.get(g.ron.id)||{pts:[],ron:g.ron,z:g.z};r.pts.push(...g.poly);rons.set(g.ron.id,r);continue;}
      const n=trackPos.get(g.code);if(n)items.push({x:g.x,y:g.y,ang:g.ang,len:g.L,wid:g.w,text:String(n),z:g.z});}
    for(const r of rons.values()){const xs=r.pts.map(p=>p[0]),ys=r.pts.map(p=>p[1]);const nums=[trackPos.get(r.ron.base),r.ron.ext&&r.ron.n?trackPos.get(r.ron.ext):null].filter(Boolean);
      if(nums.length)items.push({x:(Math.min(...xs)+Math.max(...xs))/2,y:(Math.min(...ys)+Math.max(...ys))/2,ang:0,len:Math.max(...xs)-Math.min(...xs),wid:Math.max(...ys)-Math.min(...ys),text:nums.join(', '),z:r.z});}
    if(s.room){for(const id of ['roomLayer','planLayer']){const g=document.getElementById(id);try{if(g&&g.childNodes.length){const bb=g.getBBox();if(bb.width>0&&bb.height>0)grow([[bb.x,bb.y],[bb.x+bb.width,bb.y+bb.height]]);}}catch(e){}}}
    if(s.notes&&Array.isArray(kbNotes)&&kbNotes.length){const segMap=kbNoteSegMap();for(const n of kbNotes){const a=kbNoteAnchor(n,segMap);if(a)grow([[a.x+(n.dx||0),a.y+(n.dy||0)]]);}} // KROK 24: poznámky v ploše plánu
    if(!(maxX>minX)||!(maxY>minY))return null;
    return {bill,items,box:{minX,minY,maxX,maxY}};
  }
  function kbPrintCloneScene(s){
    const g=make('g',{class:'kbp-scene'}),defs=make('defs'),ids=new Map();
    const wdefs=svg.querySelector('defs');if(wdefs){const c=wdefs.cloneNode(true);c.querySelectorAll('[id]').forEach(e=>{const n='kbp-'+e.id;ids.set(e.id,n);e.id=n;});defs.append(...c.childNodes);}
    const parts=[...(s.room?['roomLayer','planLayer']:[]),'boards','dr-layer','saLayer'];
    for(const id of parts){const src=document.getElementById(id);if(!src)continue;const c=src.cloneNode(true);c.removeAttribute('id');c.style.display='';g.append(c);}
    g.querySelectorAll('[id]').forEach(e=>{if(!ids.has(e.id)){const n='kbp-'+e.id;ids.set(e.id,n);e.id=n;}else e.removeAttribute('id');});
    const fix=v=>v.replace(/url\(\s*["']?#([^"')\s]+)["']?\s*\)/g,(m,id)=>ids.has(id)?`url(#${ids.get(id)})`:m);
    for(const e of [g,...g.querySelectorAll('*'),...defs.querySelectorAll('*')]){for(const a of [...e.attributes]){if(a.value.includes('url(#'))e.setAttribute(a.name,fix(a.value));
      if((a.name==='href'||a.name==='xlink:href')&&a.value.startsWith('#')&&ids.has(a.value.slice(1)))e.setAttribute(a.name,'#'+ids.get(a.value.slice(1)));}}
    // bez popisků a bez značek výběru / ovládání
    g.querySelectorAll('text,[data-part-label],title,line[pointer-events="stroke"]').forEach(e=>e.remove());
    g.querySelectorAll('.selected,.primary,.sel,.multi,.sel-sec,.outside').forEach(e=>e.classList.remove('selected','primary','sel','multi','sel-sec','outside'));
    g.querySelectorAll('[pointer-events]').forEach(e=>e.setAttribute('pointer-events','none'));
    return {g,defs};
  }
  // rastr celé sestavy: čáry jako rastr ve výkresu (násobky rozteče od počátku scény), sloupce A… zleva, řádky 1… zdola
  function kbPrintGrid(s,data){const G=100,b=data.box,X0=Math.floor(b.minX/G+1e-6)*G,Y1=Math.ceil(b.maxY/G-1e-6)*G,nx=Math.max(1,Math.ceil((b.maxX-X0)/G-1e-6)),ny=Math.max(1,Math.ceil((Y1-b.minY)/G-1e-6));return {G,nx,ny,X0,Y1};} // čáry rastru ve stejných místech jako rastr ve výkresu (od počátku scény)
  let kbPrintArea=null; // vybraná oblast detailu ve výkresu (souřadnice scény)
  function kbPrintRegion(s,data){if(!kbPrintArea)return null;data=data||kbPrintPlanData(s);if(!data)return null;const {G,nx,ny,X0,Y1}=kbPrintGrid(s,data),a=kbPrintArea,e=1e-6;
    const i0=Math.max(0,Math.floor((a.x0-X0)/G+e)),i1=Math.min(nx,Math.ceil((a.x1-X0)/G-e)),j0=Math.max(0,Math.floor((Y1-a.y1)/G+e)),j1=Math.min(ny,Math.ceil((Y1-a.y0)/G-e));
    return i1>i0&&j1>j0?{i0,i1,j0,j1}:null;}
  function kbRegionName(r){return kbColName(r.i0)+(r.j0+1)+'–'+kbColName(r.i1-1)+r.j1;}
  function kbPrintAreaInfo(r){const e=document.getElementById('kbpArea');if(e)e.textContent=r?kbRegionName(r):'';}
  function kbPrintPickArea(){
    const s=kbPrintReadDialog(),w=kbPW();kbPrintSave(s);const dlg=document.getElementById('kbPrintDialog');if(dlg.open)dlg.close();
    if(main3D){showToast(w.need2D,4000);kbPrintOpen();return;}
    const data=kbPrintPlanData(s);if(!data){showToast(w.empty,3500);kbPrintOpen();return;}
    const {G,nx,ny,X0,Y1}=kbPrintGrid(s,data),layer=make('g',{id:'kbpPickLayer','pointer-events':'none'});svg.append(layer);
    const oldCursor=svg.style.cursor;svg.style.cursor='crosshair';showToast(w.drag,8000);
    let start=null,reg=null;
    const pt=e=>{const m=svg.getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return [q.x,q.y];};
    const snap=(p,q)=>{const x0=Math.min(p[0],q[0]),x1=Math.max(p[0],q[0]),y0=Math.min(p[1],q[1]),y1=Math.max(p[1],q[1]);
      const i0=Math.max(0,Math.floor((x0-X0)/G)),i1=Math.min(nx,Math.max(i0+1,Math.ceil((x1-X0)/G))),j0=Math.max(0,Math.floor((Y1-y1)/G)),j1=Math.min(ny,Math.max(j0+1,Math.ceil((Y1-y0)/G)));
      return i1>i0&&j1>j0?{i0,i1,j0,j1}:null;};
    const draw=()=>{layer.replaceChildren();const k=svg.viewBox.baseVal.width/Math.max(1,svg.clientWidth||svg.getBoundingClientRect().width);
      // celý rastr slabě, vybraná oblast modře
      layer.append(make('rect',{x:X0,y:Y1-ny*G,width:nx*G,height:ny*G,fill:'none',stroke:'#1f5fbf','stroke-width':1,'stroke-dasharray':'4 4','vector-effect':'non-scaling-stroke'}));
      if(!reg)return;const x=X0+reg.i0*G,y=Y1-reg.j1*G,W=(reg.i1-reg.i0)*G,H=(reg.j1-reg.j0)*G;
      layer.append(make('rect',{x,y,width:W,height:H,fill:'#1f5fbf','fill-opacity':0.1,stroke:'#1f5fbf','stroke-width':2.5,'stroke-dasharray':'8 5','vector-effect':'non-scaling-stroke'}));
      const t=make('text',{x:x+6*k,y:y-8*k,'font-size':15*k,fill:'#1f5fbf','font-weight':'bold'});t.textContent=w.detailName+' ('+kbRegionName(reg)+')';layer.append(t);};
    draw();
    const stop=e=>{e.preventDefault();e.stopImmediatePropagation();};const inSvg=e=>e.target===svg||svg.contains(e.target);
    const down=e=>{if(e.button!==0||!inSvg(e))return;stop(e);start=pt(e);reg=snap(start,start);try{svg.setPointerCapture(e.pointerId);}catch(_){}draw();};
    const move=e=>{if(!start)return;stop(e);reg=snap(start,pt(e));draw();};
    const up=e=>{if(!start)return;stop(e);const r=snap(start,pt(e));finish(r);};
    const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish(null,true);}};
    const block=e=>{if(start||(e.type==='click'&&inSvg(e)))stop(e);};
    function finish(r,cancel){window.removeEventListener('pointerdown',down,true);window.removeEventListener('pointermove',move,true);window.removeEventListener('pointerup',up,true);window.removeEventListener('mousedown',block,true);setTimeout(()=>window.removeEventListener('click',block,true),0);window.removeEventListener('keydown',key,true);
      layer.remove();svg.style.cursor=oldCursor;
      if(!cancel&&r){kbPrintArea={x0:X0+r.i0*G,x1:X0+r.i1*G,y0:Y1-r.j1*G,y1:Y1-r.j0*G};kbPrintSave({...kbPrintSettings(),detail:true});}
      setTimeout(()=>kbPrintOpen(),0);}
    window.addEventListener('pointerdown',down,true);window.addEventListener('pointermove',move,true);window.addEventListener('pointerup',up,true);window.addEventListener('mousedown',block,true);window.addEventListener('click',block,true);window.addEventListener('keydown',key,true);
  }
  function kbPrintPlanPage(s,data,opt={}){
    const w=kbPW(),paper=s.paper==='A3'?[297,420]:[210,297],M=10,HEAD=13,FOOT=9,BAND=6;
    const {G,nx,ny,X0,Y1}=kbPrintGrid(s,data),R=opt.region||{i0:0,i1:nx,j0:0,j1:ny},detail=!!opt.region;
    const rx0=X0+R.i0*G,rx1=X0+R.i1*G,ry0=Y1-R.j1*G,ry1=Y1-R.j0*G,nc=R.i1-R.i0,nr=R.j1-R.j0;
    const fit=(pw,ph)=>{const aw=pw-2*M,ah=ph-2*M-HEAD-FOOT;return {aw,ah,k:Math.min((aw-2*BAND)/(nc*G),(ah-2*BAND)/(nr*G))};};
    const port=fit(paper[0],paper[1]),land=fit(paper[1],paper[0]),useLand=land.k>port.k,f=useLand?land:port;
    const denom=kbNiceScale(1/f.k),k=1/denom;
    const vw=f.aw/k,vh=f.ah/k,cx=(rx0+rx1)/2,cy=(ry0+ry1)/2,vx=cx-vw/2,vy=cy-vh/2;
    const root=make('svg',{xmlns:'http://www.w3.org/2000/svg',width:f.aw+'mm',height:f.ah+'mm',viewBox:`${vx} ${vy} ${vw} ${vh}`,preserveAspectRatio:'xMidYMid meet'});
    const {g:scene,defs}=kbPrintCloneScene(s);
    if(detail){const cid='kbp-clip-'+Date.now(),cp=make('clipPath',{id:cid});cp.append(make('rect',{x:rx0,y:ry0,width:rx1-rx0,height:ry1-ry0}));defs.append(cp);scene.setAttribute('clip-path',`url(#${cid})`);}
    root.append(defs,make('rect',{x:vx,y:vy,width:vw,height:vh,fill:'#fff'}),scene);
    // rastr přes scénu – názvy sloupců a řádků jsou stejné jako na celém plánu
    const grid=make('g',{class:'kbp-grid','pointer-events':'none'}),u=mm=>mm/k;
    const major=v=>G<500&&500%G===0&&Math.abs(v/500-Math.round(v/500))<1e-6;
    const F=s.grid*10;let fineShown=F>=G,fineDense=false;if(F<G){if(F*k>=0.45){fineShown=true;
      for(let x=rx0+F;x<rx1-1e-6;x+=F){if(Math.abs((x-X0)/G-Math.round((x-X0)/G))<1e-6)continue;grid.append(make('line',{x1:x,y1:ry0,x2:x,y2:ry1,stroke:'#6b7280','stroke-width':u(0.07),'stroke-opacity':0.5}));}
      for(let y=ry0+F;y<ry1-1e-6;y+=F){if(Math.abs((Y1-y)/G-Math.round((Y1-y)/G))<1e-6)continue;grid.append(make('line',{x1:rx0,y1:y,x2:rx1,y2:y,stroke:'#6b7280','stroke-width':u(0.07),'stroke-opacity':0.5}));}}else fineDense=true;} // KROK 28: jemný rastr 5 / 1 cm
    for(let i=R.i0;i<=R.i1;i++){const x=X0+i*G,edge=i===R.i0||i===R.i1,mj=major(x);grid.append(make('line',{x1:x,y1:ry0,x2:x,y2:ry1,stroke:'#4b5563','stroke-width':u(edge?0.35:mj?0.3:0.15),'stroke-opacity':edge||mj?0.9:0.6}));}
    for(let j=R.j0;j<=R.j1;j++){const y=Y1-j*G,edge=j===R.j0||j===R.j1,mj=major(y);grid.append(make('line',{x1:rx0,y1:y,x2:rx1,y2:y,stroke:'#4b5563','stroke-width':u(edge?0.35:mj?0.3:0.15),'stroke-opacity':edge||mj?0.9:0.6}));}
    const fs=u(Math.min(3.2,Math.max(1.8,G*k*0.6))),lab=(x,y,t)=>{const e=make('text',{x,y,'font-size':fs,'text-anchor':'middle','dominant-baseline':'central',fill:'#111','font-weight':'bold'});e.textContent=t;grid.append(e);};
    const step=Math.max(1,Math.ceil(fs*1.15/G));
    for(let i=R.i0;i<R.i1;i++){if((i-R.i0)%step)continue;const x=X0+(i+0.5)*G;lab(x,ry0-u(BAND/2),kbColName(i));lab(x,ry1+u(BAND/2),kbColName(i));}
    for(let j=R.j0;j<R.j1;j++){if((j-R.j0)%step)continue;const y=Y1-(j+0.5)*G;lab(rx0-u(BAND/2),y,String(j+1));lab(rx1+u(BAND/2),y,String(j+1));}
    root.append(grid);
    // čísla pozic: stejná velikost na papíře; u dílu přes okraj detailu na jeho viditelné části
    const tags=make('g',{class:'kbp-tags'}),placed=[];
    const items=data.items.slice().sort((a,b)=>a.z-b.z),TS=[0,0.12,-0.12,0.22,-0.22,0.32,-0.32,0.42,-0.42];
    for(const it of items){const minSide=Math.min(it.len,it.wid)*k;const h=Math.max(2.2,Math.min(detail?5:3.6,minSide*0.8)),fsz=h*0.78,tw=Math.max(h,it.text.length*fsz*0.62+h*0.45);
      const W=u(tw),H=u(h),rad=it.ang*Math.PI/180,ax=Math.cos(rad),ay=Math.sin(rad);
      const inside=p=>p[0]-W/2>=rx0-1e-6&&p[0]+W/2<=rx1+1e-6&&p[1]-H/2>=ry0-1e-6&&p[1]+H/2<=ry1+1e-6;
      const cands=TS.map(t=>[it.x+ax*it.len*t,it.y+ay*it.len*t]).filter(inside);if(!cands.length)continue;
      const over=(p)=>placed.reduce((n,q)=>n+Math.max(0,Math.min(p[0]+W/2,q.x+q.w/2)-Math.max(p[0]-W/2,q.x-q.w/2))*Math.max(0,Math.min(p[1]+H/2,q.y+q.h/2)-Math.max(p[1]-H/2,q.y-q.h/2)),0);
      let best=cands[0],bo=over(best);for(const c of cands.slice(1)){if(bo<=0)break;const o=over(c);if(o<bo-1e-9){best=c;bo=o;}}
      placed.push({x:best[0],y:best[1],w:W,h:H});
      tags.append(make('rect',{x:best[0]-W/2,y:best[1]-H/2,width:W,height:H,rx:H/2,fill:'#fff','fill-opacity':0.92,stroke:'#111','stroke-width':u(0.2)}));
      const t=make('text',{x:best[0],y:best[1],'font-size':u(fsz),'text-anchor':'middle','dominant-baseline':'central',fill:'#111','font-weight':'bold'});t.textContent=it.text;tags.append(t);}
    root.append(tags);
    // KROK 30: označení sloupků (typ + počet SR + podložky) na celém plánu i ve výřezu – pevná velikost na papíře, vedle sloupku na vnější straně
    {const posts=window.ITrackBridge?.printPosts?ITrackBridge.printPosts():[];if(posts.length){const pg=make('g',{class:'kbp-posts'}),fs=detail?2.4:1.8;
      for(const q of posts){const tw=u(q.t.length*fs*0.56),th=u(fs),d=q.r+u(0.5)+Math.abs(q.ux)*tw/2+Math.abs(q.uy)*th/2,x=q.x+q.ux*d,y=q.y+q.uy*d;
        if(x<rx0||x>rx1||y<ry0||y>ry1)continue;
        const t=make('text',{x,y,'font-size':u(fs),'text-anchor':'middle','dominant-baseline':'central',fill:q.bad?'#b42318':q.z?'#0b7a6f':'#222','font-weight':'bold',stroke:'#fff','stroke-width':u(0.5),'paint-order':'stroke'});t.textContent=q.t;pg.append(t);}
      if(detail){const cp=root.querySelector('clipPath');if(cp)pg.setAttribute('clip-path',`url(#${cp.id})`);}root.append(pg);}}
    // KROK 24: poznámky – bubliny s čísly na plánu, texty pod plánem
    const noteList=[];if(s.notes&&typeof kbNotes!=='undefined'&&kbNotes.length){const ng=make('g',{class:'kbp-notes'}),segMap=kbNoteSegMap();
      kbNotes.forEach((n,i)=>{const a=kbNoteAnchor(n,segMap);if(!a)return;const bx=a.x+(n.dx||0),by=a.y+(n.dy||0);if(bx<rx0||bx>rx1||by<ry0||by>ry1)return;const lab=String(i+1),W=u(3.2+lab.length*1.6),H=u(3.6);
        if(n.target)ng.append(make('line',{x1:a.x,y1:a.y,x2:bx,y2:by,stroke:'#92400e','stroke-width':u(0.25),'stroke-dasharray':`${u(1)} ${u(0.7)}`}));
        ng.append(make('rect',{x:bx-W/2,y:by-H/2,width:W,height:H,rx:H/2,fill:'#fde68a',stroke:'#b45309','stroke-width':u(0.3)}));
        const t=make('text',{x:bx,y:by,'font-size':u(2.6),'text-anchor':'middle','dominant-baseline':'central',fill:'#78350f','font-weight':'bold'});t.textContent=lab;ng.append(t);
        noteList.push('💬'+lab+'  '+n.text+'  ('+a.name+', '+kbNoteDate(n.date)+')');});
      if(detail){const cp=root.querySelector('clipPath');if(cp)ng.setAttribute('clip-path',`url(#${cp.id})`);}root.append(ng);}
    // rámeček detailu na celém plánu
    if(opt.frame){const F=opt.frame,x=X0+F.i0*G,y=Y1-F.j1*G,fr=make('g',{class:'kbp-frame'});
      fr.append(make('rect',{x,y,width:(F.i1-F.i0)*G,height:(F.j1-F.j0)*G,fill:'none',stroke:'#1f5fbf','stroke-width':u(0.6),'stroke-dasharray':`${u(2.5)} ${u(1.5)}`}));
      const t=make('text',{x:x+u(1),y:y+u(1.2),'font-size':u(3),fill:'#1f5fbf','font-weight':'bold','dominant-baseline':'hanging',stroke:'#fff','stroke-width':u(0.8),'paint-order':'stroke'});t.textContent=w.detailName+' ('+kbRegionName(F)+')';fr.append(t);root.append(fr);}
    const page=document.createElement('section');page.className='kbp-page '+(detail?'kbp-detail':'kbp-plan');
    const h1=document.createElement('h1');h1.textContent=(detail?w.detailName+' ('+kbRegionName(R)+')':w.planTitle)+' · '+(projectName.trim()||tr('untitledProject'));
    const meta=document.createElement('div');meta.className='kbp-meta';meta.textContent='I-Track · '+new Date().toLocaleDateString({cs:'cs-CZ',en:'en-GB',de:'de-DE',fr:'fr-FR'}[currentLang]||'cs-CZ');
    const leg=document.createElement('div');leg.className='kbp-legend';
    leg.textContent=[w.square.replace('{g}','10')+(s.grid<10?' · '+(fineDense?w.dense:w.fine).replace('{g}',String(s.grid)):''),w.scale.replace('{n}',String(Math.round(denom*100)/100).replace('.',currentLang==='en'?'.':',')),w.corner,w.labels].join('   ·   ');
    const nl=noteList.length?(()=>{const d=document.createElement('div');d.className='kbp-nlist';for(const t of noteList){const x=document.createElement('div');x.textContent=t;d.append(x);}return d;})():null;
    if(nl){const extra=Math.min(60,4+Math.ceil(noteList.length/2)*4.2);root.setAttribute('height',Math.max(40,f.ah-extra)+'mm');}
    if(useLand){const box=document.createElement('div'),inner=document.createElement('div');box.className='kbp-rot';box.style.cssText=`position:relative;overflow:hidden;width:${paper[0]-2*M}mm;height:${paper[1]-2*M-1}mm`;
      inner.style.cssText=`position:absolute;left:0;top:0;width:${paper[1]-2*M-1}mm;height:${paper[0]-2*M}mm;transform-origin:0 0;transform:translateY(${paper[1]-2*M-1}mm) rotate(-90deg)`;inner.append(h1,meta,root,leg);if(nl)inner.append(nl);box.append(inner);page.append(box);}
    else{page.append(h1,meta,root,leg);if(nl)page.append(nl);}
    return {page,orientation:useLand?'landscape':'portrait'};
  }
  function kbPrintBillPage(s,bill){
    const w=kbPW(),words=billWords(),currency=languageCurrency(),fmt=currency==='EUR'?formatEUR:formatCZK;
    const page=document.createElement('section');page.className='kbp-page kbp-bill';
    const h1=document.createElement('h1');h1.textContent=words[0]+' · '+(projectName.trim()||tr('untitledProject'));
    const meta=document.createElement('div');meta.className='kbp-meta';meta.textContent='I-Track · '+new Date().toLocaleDateString({cs:'cs-CZ',en:'en-GB',de:'de-DE',fr:'fr-FR'}[currentLang]||'cs-CZ');
    page.append(h1,meta);
    if(!bill.rows.length){const p=document.createElement('p');p.textContent=w.empty;page.append(p);return page;}
    const table=document.createElement('table'),thead=document.createElement('thead'),tbody=document.createElement('tbody'),hr=document.createElement('tr');
    const cols=[[w.pos,1],[words[1],0],[words[2],0],[words[3],1],[words[4],1],[words[5],1],[words[6],1]].concat(s.prices?[[words[7],1],[words[8],1]]:[]);
    for(const [t,num] of cols){const th=document.createElement('th');th.textContent=t;if(num)th.className='num';hr.append(th);}thead.append(hr);
    const chk=kbProjectCheck(bill);
    bill.rows.forEach((r,i)=>{const tr=document.createElement('tr');const price=r['price'+currency],total=r['total'+currency],mk=chk.rowMarks[i];if(mk?.err)tr.className='kbp-bad';
      const vals=[i+1,r.code,null,r.used,r.packSize??'—',r.packs??'—',r.spare??'—'].concat(s.prices?[price==null?'—':fmt(price),total==null?'—':fmt(total)]:[]);
      vals.forEach((v,ci)=>{const td=document.createElement('td');if(ci===2){td.textContent=r.name;const note=r.kbNote||connectionNotesForCode(String(r.code).replace(/-RTI$/i,''));if(note){const d=document.createElement('div');d.className='kbp-note'+(!r.kbNote||r.kbAdj?' adj':'');d.textContent=note;td.append(d);}for(const t of kbNotesForCode(r.code)){const d=document.createElement('div');d.className='kbp-note kbp-unote';d.textContent=t;td.append(d);}if(mk?.nums.length){const d=document.createElement('div');d.className='kbp-errnum'+(mk.err?'':' warn');d.textContent='⚠ '+mk.nums.join(', ');td.append(d);}}else{td.textContent=String(v);if(ci!==1)td.className='num';}tr.append(td);});
      tbody.append(tr);});
    table.append(thead,tbody);page.append(table);
    {const st=document.createElement('div');st.className='kbp-status small '+(chk.errors?'bad':chk.warnings?'warn':'ok');st.textContent=kbCheckStatus(chk)+(chk.items.length?' – '+kbCW().see:'');page.insertBefore(st,table);}
    if(s.prices){const missing=bill['missing'+currency],t=document.createElement('div');t.className='kbp-total';t.textContent=words[9]+': '+fmt(bill['total'+currency])+(missing?tr('unknownPrices'):'');page.append(t);}
    const note=document.createElement('div');note.className='kbp-small';note.textContent=words[10]+(window.ITrackBridge?' '+(ITrackBridge.billNote()||''):'');page.append(note);
    return page;
  }
  function kbPrintRun(s){
    kbPrintEnsureUI();renderCollisionReport();
    const root=document.getElementById('kbPrintRoot');root.replaceChildren();
    const data=kbPrintPlanData(s),paper=s.paper;let orient='portrait';
    const reg=s.detail?kbPrintRegion(s,data):null;let orientD='portrait';
    if(s.plan||reg){if(data){if(s.plan){const p=kbPrintPlanPage(s,data,{frame:reg});root.append(p.page);orient=p.orientation;}if(reg){const p=kbPrintPlanPage(s,data,{region:reg});root.append(p.page);orientD=p.orientation;}}else if(!s.bill){showToast(kbPW().empty,3500);return;}}
    if(s.bill)root.append(kbPrintBillPage(s,data?.bill||buildPartsBill()));
    if(s.check)root.append(kbPrintCheckPage(kbProjectCheck(data?.bill||buildPartsBill()))); // KROK 26
    let st=document.getElementById('kbPrintPage');if(!st){st=document.createElement('style');st.id='kbPrintPage';document.head.append(st);}
    st.textContent=`@media print{@page{size:${paper} portrait;margin:10mm}}`; // KROK 21: všechny stránky na výšku (výkres na šířku je otočený o 90°) – prohlížeč nemění měřítko stránek
    const clear=()=>{window.removeEventListener('afterprint',clear);setTimeout(()=>{if(!window.__kbKeepPrint)root.replaceChildren();},500);};
    window.addEventListener('afterprint',clear);
    setTimeout(()=>window.print(),60);
  }
  kbPrintEnsureUI();

  function updateCatalogStatus(){const status=document.getElementById("catalogStatus"),duplicates=catalogNotice?.duplicates||[];status.textContent=catalogNotice?msg("catalogLoaded",{n:catalogNotice.count})+(duplicates.length?msg("duplicateWarning",{codes:duplicates.join(", ")}):""):(Object.keys(defs).length?tr("defaultCatalog"):tr("loadDatabase"));status.style.color=!Object.keys(defs).length||duplicates.length?"#b32424":"#222";status.style.fontWeight="400";}
  function syncBudgetControls(){
    const currency=languageCurrency();
    if(!budget.amounts)budget.amounts={[budget.currency]:budget.amount};
    budget.amounts[budget.currency]=budget.amount;
    budget.currency=currency;budget.amount=budget.amounts[currency]??null;
    document.getElementById("budgetAmount").value=budget.amount??"";
    document.getElementById("budgetCurrencyLabel").textContent=currency==="CZK"?"Kč":"€";
  }
  function updateBudgetStatus(czk,eur){
    const price=budget.currency==="EUR"?eur:czk,enabled=budget.amount!==null,over=enabled&&price>budget.amount;
    [totalPriceCzk,totalPriceEur].forEach(el=>{el.style.color=over?"#d92d20":"";});
    const missing=buildPartsBill()["missing"+budget.currency];
    const status=document.getElementById("budgetStatus"),format=budget.currency==="EUR"?formatEUR:formatCZK;
    status.textContent=(enabled?msg(over?"budgetOver":"budgetRemaining",{amount:format(Math.abs(price-budget.amount))}):tr("budgetNone"))+(missing?" "+tr("budgetUnknown"):"");
    status.style.color=over?"#d92d20":"";
  }
  document.getElementById("budgetAmount").oninput=e=>{const value=e.target.value;const number=Number(value);if(value!==""&&(!Number.isFinite(number)||number<0))return;budget.amount=value===""?null:number;budget.amounts={...budget.amounts,[languageCurrency()]:budget.amount};updateSummary();};

  const boardFilters={type:'',length:''};
  const CATALOG_SCALE_FILTER_KEY='itrack_catalog_scale_filter';
  const catalogScaleOptions=['','H0','TT','N','Märklin'];
  const normalizedCatalogScale=value=>String(value||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'').replace(/^ho$/,'h0');
  let catalogScaleFilter='';
  try{const saved=localStorage.getItem(CATALOG_SCALE_FILTER_KEY);if(catalogScaleOptions.includes(saved))catalogScaleFilter=saved;}catch(e){}
  function catalogUserVisible(d){return d.zobrazit!==false;}
  function catalogScaleMatches(d){const actual=normalizedCatalogScale(d.sortiment);return !catalogScaleFilter||!actual||actual===normalizedCatalogScale(catalogScaleFilter);}
  function syncCatalogScaleFilter(){
    const names={cs:'Sortiment dílů',de:'Artikelsortiment',en:'Product range',fr:'Gamme de produits'};
    const all={cs:'Vše',de:'Alle',en:'All',fr:'Tout'};
    document.getElementById('catalogScaleLabel').textContent=names[currentLang]||names.cs;
    const el=document.getElementById('catalogScaleFilter');el.options[0].textContent=all[currentLang]||all.cs;el.value=catalogScaleFilter;
  }
  document.getElementById('catalogScaleFilter').onchange=e=>{
    catalogScaleFilter=e.target.value;
    try{localStorage.setItem(CATALOG_SCALE_FILTER_KEY,catalogScaleFilter);}catch(error){}
    boardFilters.type='';boardFilters.length='';populateCatalogMenus();
  };
  function boardVariant(d,lang=currentLang){
    if(!d||d.category!=="deska")return "";
    const height=Number(d.t)/10;return [6,16,26].includes(height)?(height===6&&d.shape==="triangle"?"6-triangle":String(height)):"";
  }
  function geometryVariant(d){return boardVariant(d);}
  function boardTypeLabel(value){
    const d=Object.values(defs).find(d=>boardVariant(d)===value);
    return d?partName(d):value+" cm";
  }
  function filterWords(){return ({cs:["Typ základní desky",'Délka','Vše',"Žádná základní deska neodpovídá filtrům"],en:["Baseboard type",'Length','All',"No baseboard matches the filters"],de:["Basisplattentyp",'Länge','Alle',"Keine Basisplatte entspricht den Filtern"],fr:["Type de module de base",'Longueur','Toutes',"Aucune module de base ne correspond aux filtres"]})[currentLang];}
  function populateBoardFilters(){
    const words=filterWords(),items=Object.values(defs).filter(d=>d.category==='deska'&&catalogScaleMatches(d)&&catalogUserVisible(d));
    if(boardFilters.type&&!items.some(d=>boardVariant(d)===boardFilters.type))boardFilters.type='';
    document.getElementById('boardTypeLabel').textContent=words[0];document.getElementById('boardLengthLabel').textContent=words[1];
    for(const [id,key,values] of [['boardTypeFilter','type',[...new Set(items.map(d=>boardVariant(d)).filter(Boolean))].sort((a,b)=>parseFloat(a)-parseFloat(b)||a.localeCompare(b))],['boardLengthFilter','length',[...new Set(items.filter(d=>!boardFilters.type||boardVariant(d)===boardFilters.type).map(d=>String(d.w/10)))].sort((a,b)=>a-b)]]){
      const el=document.getElementById(id);el.replaceChildren();
      for(const value of ['',...values]){const op=document.createElement('option');op.value=value;op.textContent=value?(key==='type'?boardTypeLabel(value):value+' cm'):words[2];el.append(op);}
      if(!values.includes(boardFilters[key]))boardFilters[key]='';el.value=boardFilters[key];el.disabled=!items.length;
    }
  }
  for(const [id,key] of [['boardTypeFilter','type'],['boardLengthFilter','length']])document.getElementById(id).onchange=e=>{boardFilters[key]=e.target.value;populateCatalogMenus();};
  function hiddenStationSolids(b,z){
    const rectangles=[],original=b;
    if((Math.round((b.rot||0)/90)%2+2)%2)b={...b,w:original.h,h:original.w};
    const rect=(x,y,w,h,offset,height)=>{
      const r=(b.rot||0)*Math.PI/180,cx=original.x+original.w/2,cy=original.y+original.h/2,ox=cx-b.w/2,oy=cy-b.h/2;
      const pts=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([px,py])=>{px+=ox;py+=oy;return [cx+(px-cx)*Math.cos(r)-(py-cy)*Math.sin(r),cy+(px-cx)*Math.sin(r)+(py-cy)*Math.cos(r)];});
      rectangles.push({pts,z:z+offset,height});
    };
    rect(0,0,b.w,b.h,0,60);rect(0,0,b.w,b.h,220,40);
    // Corner L supports: 20 mm arms, 5 mm thick, inset 10 mm from both edges.
    const inset=10,cornerWidth=20,wall=5;
    for(const right of [false,true])for(const bottom of [false,true]){
      const x=right?b.w-inset-cornerWidth:inset,y=bottom?b.h-inset-cornerWidth:inset;
      rect(x,y+(bottom?cornerWidth-wall:0),cornerWidth,wall,60,160);
      rect(x+(right?cornerWidth-wall:0),y,wall,cornerWidth,60,160);
    }
    const alongX=b.w>=b.h,L=alongX?b.w:b.h,step=(L-30)/3;
    for(const center of [step,2*step])for(const side of [0,1]){
      if(alongX)rect(center-20,side?b.h-inset-wall:inset,40,wall,60,160);
      else rect(side?b.w-inset-wall:inset,center-20,wall,40,60,160);
    }
    return rectangles;
  }

  function populateCatalogMenus(){
    syncCatalogScaleFilter();
    populateBoardFilters();
    [["productSelect","deska","addProduct"],["baseSelect","ram","addBase"]].forEach(([id,category,button])=>{
      const select=document.getElementById(id),old=select.value;select.replaceChildren();
      Object.entries(defs).filter(([code,d])=>d.category===category&&catalogScaleMatches(d)&&catalogUserVisible(d)&&!(["segment_rov","segment_obl"].includes(d.subtype))&&(category!=="deska"||((!boardFilters.type||boardVariant(d)===boardFilters.type)&&(!boardFilters.length||String(d.w/10)===boardFilters.length)))).forEach(([code,d])=>{const option=document.createElement("option");option.value=code;option.textContent=d.code+" – "+partName(d)+" · "+cm(d.w)+" × "+cm(d.h)+" × "+cm(d.t)+" cm";select.append(option);});
      if([...select.options].some(o=>o.value===old))select.value=old;
      select.disabled=!select.options.length;document.getElementById(button).disabled=select.disabled;
      if(select.disabled&&category==="deska"&&Object.keys(defs).length){const op=document.createElement("option");op.textContent=filterWords()[3];op.value="";select.append(op);}
    });
  }
  function parseCSV(text){
    const rows=[];let row=[],field="",quoted=false;text=text.replace(/^\uFEFF/,"");
    const delimiter=text.split(/[\r\n]/,1)[0].includes(";")?";":",";
    // Accept files whose line breaks were stored as literal escape sequences.
    if(!/[\r\n]/.test(text.trim()) && text.includes("\\r\\n"))text=text.replaceAll("\\r\\n","\r\n");
    for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
      else if(c===delimiter&&!quoted){row.push(field);field="";}else if((c==="\n"||c==="\r")&&!quoted){if(c==="\r"&&text[i+1]==="\n")i++;row.push(field);if(row.some(x=>x.trim()))rows.push(row);row=[];field="";}else field+=c;}
    if(quoted)throw Error(tr("csvQuotes"));row.push(field);if(row.some(x=>x.trim()))rows.push(row);return rows;
  }
  function validCatalog(catalog){return catalog&&Object.keys(catalog).length>0&&Object.values(catalog).every(d=>d&&(d.packSize==null||(Number.isInteger(d.packSize)&&d.packSize>0))&&(!d.names||typeof d.names.cs==="string"&&["cs","de","en","fr"].every(lang=>d.names[lang]==null||typeof d.names[lang]==="string"))&&(d.zobrazit===undefined||typeof d.zobrazit==="boolean")&&["deska","ram","ostatní"].includes(d.category)&&["rect","triangle"].includes(d.shape)&&[d.w,d.h,d.t].every(v=>Number.isFinite(v)&&v>0)&&(d.tocnaprumer==null||(Number.isFinite(d.tocnaprumer)&&d.tocnaprumer>=0)));}
  function boardCode(b){return b.catalogCode||defs[b.type]?.code||b.type;}
  function dimensionsMatch(b,d){
    const rotated=b.shape==="rect"&&((b.rot||0)%180)!==0;
    const width=rotated?b.h:b.w,height=rotated?b.w:b.h;
    return b.shape===d.shape&&Math.abs(width-d.w)<.01&&Math.abs(height-d.h)<.01&&Math.abs(b.t-d.t)<.01;
  }
  function productFor(b){
    if(b.connection||b.atyp)return b.portableProduct;
    if(b.portableProduct){b.portableProduct=withoutCatalogPrices(b.portableProduct);const matches=Object.values(defs).filter(d=>d.code===boardCode(b)&&dimensionsMatch(b,d));return matches.length===1?matches[0]:b.portableProduct;}
    const code=boardCode(b),candidates=Object.values(defs).filter(d=>d.code===code);
    if(candidates.length===1)return candidates[0];
    const exact=candidates.filter(d=>dimensionsMatch(b,d));return exact.length===1?exact[0]:null;
  }
  function catalogMismatches(){
    const missing=new Set(),changed=new Set(),ambiguous=new Set();
    boards.filter(b=>!b.portableProduct&&!b.rondela).forEach(b=>{
      const code=boardCode(b),candidates=Object.values(defs).filter(d=>d.code===code),product=productFor(b);
      if(!candidates.length)missing.add(code);
      else if(!product)ambiguous.add(code);
      else if(!dimensionsMatch(b,product)||(b.category&&b.category!==product.category))changed.add(code);
    });return {missing:[...missing],changed:[...changed],ambiguous:[...ambiguous]};
  }
  function updateCatalogMismatch(){
    const mismatch=catalogMismatches(),messages=[];
    ["missing","changed","ambiguous"].forEach(key=>{if(mismatch[key].length)messages.push(msg("db"+key,{codes:mismatch[key].join(", ")}));});
    const el=document.getElementById("catalogMismatch");el.textContent=messages.join(" ");el.style.display=messages.length?"block":"none";
    return mismatch;
  }
  function partName(d){const names=d.names||{};return names[currentLang]?.trim()||names.cs?.trim()||d.name||d.code;}
  function catalogFromCSV(text){
    const result=Object.create(null),rows=parseCSV(text);
    const normalize=value=>value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    const first=rows[0]?.map(normalize)||[],hasHeader=first.includes("katalogove_cislo")||first.includes("poradi");
    let header=null;
    if(hasHeader){
      header=rows.shift().map(normalize);
      {const named=header.filter(Boolean);if(new Set(named).size!==named.length)throw Error(tr("csvHeader"));}/* KROK 68: prázdné sloupce (např. „;;“ na konci hlavičky z Excelu) se ignorují */
      const required=["typ","katalogove_cislo","delka_cm","sirka_cm","vyska_cm"];
      if(required.some(key=>!header.includes(key))||(!header.includes("nazev_cz")&&!header.includes("nazev")))throw Error(tr("csvHeader"));
    }
    rows.forEach((raw,i)=>{
      const row=raw.map(x=>x.trim());let categoryRaw,code,nameRaw,length,width,height,czk,eur,shapeRaw,names,packRaw="",sortiment="",tocnaprumerRaw="",zobrazitRaw="1";
      if(header){
        if(row.length!==header.length)throw Error(msg("csvColumns",{n:i+2}));
        const read=key=>row[header.indexOf(key)]||"";
        sortiment=read("sortiment");zobrazitRaw=header.includes("zobrazit")?read("zobrazit"):"1";tocnaprumerRaw=read("tocnaprumer");packRaw=read("kusu_v_baleni");categoryRaw=read("typ");code=read("katalogove_cislo");nameRaw=read("nazev_cz")||read("nazev");
        names={cs:nameRaw,de:read("nazev_de"),en:read("nazev_en"),fr:read("nazev_fr")};
        length=read("delka_cm");width=read("sirka_cm");height=read("vyska_cm");czk="";eur="";shapeRaw=read("tvar");
      }else if(row.length===12||row.length===13){
        let order,de,en,fr;[order,categoryRaw,code,nameRaw,de,en,fr,length,width,height,czk,eur,shapeRaw]=row;names={cs:nameRaw,de,en,fr};
      }else if(row.length===9||row.length===10){
        let order;[order,categoryRaw,code,nameRaw,length,width,height,czk,eur,shapeRaw]=row;names={cs:nameRaw,de:"",en:"",fr:""};
      }else throw Error(msg("csvColumns",{n:i+1}));
      // Legacy price columns in headerless CSV are deliberately ignored.
      const line=i+(hasHeader?2:1);
      const normalizedType=({segment_napoj:"ostatninapojovaci",segment_spoj:"ostatnispoj",sloupek_desky:"ostatnisloupek"})[normalize(categoryRaw)]||normalize(categoryRaw);
      if(!["deska","ram","segment_rov","ostatninapojovaci","ostatnispoj","ostatnisloupek"].includes(normalizedType))return; // díly drah (oblouky, sloupky drah, podložky …) čte modul Vyvýšené dráhy
      if(!["0","1",""].includes(zobrazitRaw))throw Error(msg("csvValues",{n:line}));
      // Skryte katalogove polozky se vubec nezarazuji do aktivni databaze.
      // Plati pro vsechny typy, vcetne segmentu pro automaticke napojeni Rondely.
      if(zobrazitRaw!=="1")return;
      const category=normalizedType==="deska"?"deska":normalizedType==="ram"?"ram":(normalizedType.startsWith("ostatni")||["segment_rov","segment_obl"].includes(normalizedType))?"ostatní":undefined;
      const shape=normalize(shapeRaw||"rect")==="rectangle"?"rect":normalize(shapeRaw||"rect");
      if(shape==="dxf")return; // KROK 32: díly s tvarem z DXF (segmenty s odbočkou) čte jen modul Vyvýšené dráhy
      const number=value=>Number(value.replace(/\s/g,"").replace(",","."));
      if(!code||!nameRaw||["__proto__","constructor","prototype"].includes(code))throw Error(msg("csvIdentity",{n:line}));
      let key=code,suffix=2;while(Object.hasOwn(result,key))key=code+"#"+suffix++;
      result[key]={packSize:packRaw===""?1:number(packRaw),code,name:nameRaw,names,category,sortiment,zobrazit:zobrazitRaw==="1",tocnaprumer:tocnaprumerRaw===""?0:number(tocnaprumerRaw)*10,subtype:normalizedType==="ostatnisloupek"?"sloupek":normalizedType==="ostatninapojovaci"?"napojovaci":normalizedType==="segment_rov"?"segment_rov":normalizedType==="segment_obl"?"segment_obl":"",shape,w:number(length)*10,h:number(width)*10,t:number(height)*10,productColor:DEFAULT_COLOR};
      if(["ostatninapojovaci","segment_rov","segment_obl"].includes(normalizedType)&&!sortiment)throw Error(msg("csvValues",{n:line}));
      if(!length||!width||!height||!validCatalog({[key]:result[key]}))throw Error(msg("csvValues",{n:line}));
    });
    if(!validCatalog(result))throw Error(tr("csvEmpty"));return result;
  }
  const CATALOG_CACHE_KEY="itrack_catalog_cache_v1";
  function catalogCacheWarning(){return {cs:"Databázi nelze zapamatovat v prohlížeči. Při příštím spuštění ji načtěte ručně.",en:"The database could not be saved in the browser. Load it manually next time.",de:"Die Datenbank konnte nicht im Browser gespeichert werden. Laden Sie sie beim nächsten Start manuell.",fr:"La base n’a pas pu être mémorisée dans le navigateur. Rechargez-la manuellement au prochain démarrage."}[currentLang];}
  function rememberCatalog(catalog){try{localStorage.setItem(CATALOG_CACHE_KEY,JSON.stringify({version:1,catalog:Object.fromEntries(Object.entries(catalog).map(([k,d])=>[k,withoutCatalogPrices(d)]))}));return true;}catch(error){return false;}}
  function restoreRememberedCatalog(){
    try{const saved=JSON.parse(localStorage.getItem(CATALOG_CACHE_KEY)||"null");if(!saved||saved.version!==1||!validCatalog(saved.catalog))return;
      defs=Object.fromEntries(Object.entries(saved.catalog).filter(([,d])=>d.zobrazit!==false).map(([k,d])=>[k,withoutCatalogPrices(d)]));const counts=new Map();Object.values(defs).forEach(d=>counts.set(d.code,(counts.get(d.code)||0)+1));
      catalogNotice={count:Object.keys(defs).length,duplicates:[...counts].filter(([,n])=>n>1).map(([code])=>code)};
    }catch(error){}
  }
  function importCatalogText(text){
    const catalog=catalogFromCSV(text);
    const counts=new Map();Object.values(catalog).forEach(d=>counts.set(d.code,(counts.get(d.code)||0)+1));
    const duplicateCodes=[...counts].filter(([code,n])=>n>1).map(([code])=>code);
    saveForUndo();defs=catalog;drag=null;const remembered=rememberCatalog(catalog);
    render();
    catalogNotice={count:Object.keys(catalog).length,duplicates:duplicateCodes};updateCatalogStatus();updateCatalogMismatch();

    const catalogCount=Object.keys(catalog).length;showToast(()=>!remembered?catalogCacheWarning():(duplicateCodes.length?msg("duplicateToast",{codes:duplicateCodes.join(", ")}):msg("catalogLoaded",{n:catalogCount})),6000);
  }
  document.getElementById("addBase").onclick=()=>kbPlaceStart(document.getElementById("baseSelect").value); // KROK 23: položit kliknutím do výkresu
  document.getElementById("exportParts").onclick=()=>{renderPartsBill();document.getElementById("partsDialog").showModal();};
  document.getElementById("importCatalog").onclick=()=>document.getElementById("catalogFile").click();
  document.getElementById("catalogFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{importCatalogText(await file.text());}catch(error){showToast(error.message,6000);}e.target.value="";};
  // Status text remains an accessible manual CSV import control at all times.
  function enableCatalogManualFallback(){
    const status=document.getElementById('catalogStatus');
    if(!status)return;
    status.title=({cs:'Kliknutím ručně načíst databázi I-Track',en:'Click to load I-Track catalog manually',de:'Klicken, um den I-Track-Katalog manuell zu laden',fr:'Cliquer pour charger manuellement le catalogue I-Track'}[currentLang]||'Načíst katalog');
    status.style.cursor='pointer';status.style.textDecoration='underline';
    status.setAttribute('role','button');status.tabIndex=0;
    status.onclick=()=>document.getElementById('catalogFile').click();
    status.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();status.click();}};
  }
  // v187: shared data directory. Local file URLs may block fetch; expose manual fallback only then.
  (async()=>{
    const fallback=document.getElementById('importCatalog');
    enableCatalogManualFallback();
    if(location.protocol==='file:')return;
    try{
      const response=await fetch('data/itrack_data.csv',{cache:'no-store'});
      if(!response.ok)throw Error('catalog HTTP '+response.status);
      importCatalogText(await response.text());
    }catch(error){enableCatalogManualFallback();}
    try{
      const response=await fetch('data/pricelist.csv',{cache:'no-store'});
      if(!response.ok)throw Error('price HTTP '+response.status);
      installPriceList(parsePriceList(await response.text()));
    }catch(error){/* Ruční načtení zůstává dostupné přes klikací stav ceníku. */}
  })();
  function set3DVisibility(){
    axesIndicator.hidden=main3D;axesIndicator.style.display=main3D?"none":"";
    document.getElementById("show3D").checked=true;
    const on=true;
    
    document.getElementById("axonStrip").style.display=on?"flex":"none";
    document.querySelector(".wrap").classList.toggle("no-3d",!on);
    document.getElementById("toggle3D").setAttribute("aria-pressed",String(main3D));
    document.getElementById("orbitView").style.display=main3D?"block":"none";
    document.querySelector(".workspace-wrap").classList.toggle("orbit-mode",main3D);
    updateOrbitLabels();
    renderSwapControl();
    renderUnsupportedHighlight();
  }
  function updateOrbitLabels(){
    const words={cs:["Šikmý pohled","Shora","Z boku","Zobrazit vše"],en:["Isometric","Top","Side","Fit all"],de:["Schrägansicht","Von oben","Seite","Alles anzeigen"],fr:["Vue oblique","Dessus","Côté","Tout afficher"]}[currentLang];
    ["orbitIso","orbitTop","orbitSide","orbitFit"].forEach((id,i)=>document.getElementById(id).textContent=words[i]);
    const help={
      cs:[["Otáčení zobrazení:","levé tlačítko myši"],["Zvětšení / zmenšení:","kolečko myši"],["Posun zobrazení:","pravé tlačítko myši nebo Shift + levé tlačítko myši"]],
      de:[["Ansicht drehen:","linke Maustaste"],["Vergrößern / Verkleinern:","Mausrad"],["Ansicht verschieben:","rechte Maustaste oder Shift + linke Maustaste"]],
      en:[["Rotate view:","left mouse button"],["Zoom in / out:","mouse wheel"],["Pan view:","right mouse button or Shift + left mouse button"]],
      fr:[["Rotation de la vue :","bouton gauche de la souris"],["Zoom avant / arrière :","molette de la souris"],["Déplacement de la vue :","bouton droit de la souris ou Maj + bouton gauche de la souris"]]
    }[currentLang];
    const helpBox=document.getElementById("orbitHelp");helpBox.replaceChildren();
    help.forEach(([label,control],i)=>{if(i)helpBox.append(document.createTextNode(" · "));const title=document.createElement("strong");title.textContent=label;helpBox.append(title,document.createTextNode(" "+control));});
    
    const button=document.getElementById("toggle3D");button.textContent=main3D?"2D":"3D";button.title=main3D?"2D":"3D";button.setAttribute("aria-label",button.title);
  }
  function requestOrbitRender(){if(!main3D||orbitFrame!==null)return;orbitFrame=requestAnimationFrame(()=>{orbitFrame=null;if(main3D)drawAxon(document.getElementById("orbitCanvas"),-1);});}
  document.getElementById("toggle3D").onclick=()=>{if(saEdit)saEditEnd(true);main3D=!main3D;set3DVisibility();applyView();draw3D();};
  
  // Each click samples the faces along the camera ray, nearest first.
  // Repeated clicks at one screen location cycle through occluded objects.
  function pickOrbitObject(e){
    const rect=orbitCanvas.getBoundingClientRect(),px=(e.clientX-rect.left)*orbitCanvas.width/rect.width,
          py=(e.clientY-rect.top)*orbitCanvas.height/rect.height;
    const hits=new Map();
    for(const face of orbitPickFaces){
      const pts=face.pts;
      for(let i=1;i<pts.length-1;i++){
        const a=pts[0],b=pts[i],c=pts[i+1],den=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);
        if(Math.abs(den)<1e-9)continue;
        const u=((b.y-c.y)*(px-c.x)+(c.x-b.x)*(py-c.y))/den;
        const v=((c.y-a.y)*(px-c.x)+(a.x-c.x)*(py-c.y))/den,w=1-u-v;
        if(u < -1e-7||v < -1e-7||w < -1e-7)continue;
        const depth=u*a.d+v*b.d+w*c.d+(face.kbBias||0);
        if(!hits.has(face.id)||depth>hits.get(face.id))hits.set(face.id,depth);
      }
    }
    const ordered=[...new Set([...hits].sort((a,b)=>b[1]-a[1]).map(([id])=>id).map(id=>{if(typeof id==="string")return id;const c=boards.find(x=>x.id===id);return isSaCol(c)&&saParent(c)?c.supportParentId:id;}))]
      .filter(id=>typeof id==="string"?!!(window.ITrackBridge&&ITrackBridge.pickable(+id.slice(3))):boards.some(b=>b.id===id&&editableBoard(b)));
    if(!ordered.length){orbitPickCycle=null;if(!e.shiftKey){selectOnly(null);if(window.ITrackBridge)ITrackBridge.clearSel();render();}return;}
    const same=orbitPickCycle&&Math.hypot(orbitPickCycle.x-e.clientX,orbitPickCycle.y-e.clientY)<=7
      &&ordered.length===orbitPickCycle.ids.length&&ordered.every((id,i)=>id===orbitPickCycle.ids[i]);
    const index=same?(orbitPickCycle.index+1)%ordered.length:0;
    orbitPickCycle={x:e.clientX,y:e.clientY,ids:ordered,index};
    const kbId=ordered[index];if(typeof kbId==="string"){ITrackBridge.click3D(+kbId.slice(3),e.shiftKey);return;}
    if(e.shiftKey)toggleSelection(kbId);else selectOnly(kbId);
    render();
  }
  const orbitCanvas=document.getElementById("orbitCanvas");
  orbitCanvas.addEventListener("contextmenu",e=>e.preventDefault());
  orbitCanvas.addEventListener("pointerdown",e=>{if(e.button!==0&&e.button!==2)return;e.preventDefault();orbitDrag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false,pan:e.shiftKey||e.button===2,button:e.button};orbitCanvas.setPointerCapture(e.pointerId);});
  orbitCanvas.addEventListener("pointermove",e=>{if(!orbitDrag||e.pointerId!==orbitDrag.id)return;
    const dx=e.clientX-orbitDrag.x,dy=e.clientY-orbitDrag.y;
    if(!orbitDrag.moved&&Math.hypot(e.clientX-orbitDrag.startX,e.clientY-orbitDrag.startY)>NASTAVENI.prahOtaceniKameryPx)orbitDrag.moved=true;
    if(orbitDrag.moved){if(orbitDrag.pan){orbit.panX+=dx;orbit.panY+=dy;}else{orbit.yaw-=dx*.008; /* KROK 41: CAD směr – myš vlevo = scéna po směru hodin */orbit.pitch=Math.max(-1.4,Math.min(Math.PI/2,orbit.pitch+dy*.006));}orbitPickCycle=null;requestOrbitRender();}
    orbitDrag.x=e.clientX;orbitDrag.y=e.clientY;
  });
  orbitCanvas.addEventListener("pointerup",e=>{if(!orbitDrag||orbitDrag.id!==e.pointerId)return;
    const wasClick=!orbitDrag.moved&&orbitDrag.button===0;
    orbitDrag=null;if(wasClick)pickOrbitObject(e);
  });
  ["pointercancel","lostpointercapture"].forEach(event=>orbitCanvas.addEventListener(event,()=>orbitDrag=null));
  orbitCanvas.addEventListener("wheel",e=>{e.preventDefault();orbit.zoom=Math.max(.15,Math.min(12,orbit.zoom*Math.exp(-e.deltaY*.001)));requestOrbitRender();},{passive:false});
  document.getElementById("orbitIso").onclick=()=>{orbit.yaw=-.65;orbit.pitch=.60;requestOrbitRender();};
  document.getElementById("orbitTop").onclick=()=>{orbit.yaw=0;orbit.pitch=Math.PI/2;requestOrbitRender();};
  document.getElementById("orbitSide").onclick=()=>{orbit.yaw=0;orbit.pitch=0;requestOrbitRender();};
  document.getElementById("orbitFit").onclick=()=>{orbit.zoom=1;orbit.panX=orbit.panY=0;requestOrbitRender();};
  new ResizeObserver(requestOrbitRender).observe(orbitCanvas);

  // události
  addProductBtn.addEventListener("click",()=>kbPlaceStart(productSelect.value)); // KROK 23: položit kliknutím do výkresu

  edgeSnap.addEventListener("change",render);
  gridSnap.addEventListener("change",render);
  gridStepInput.addEventListener("change",()=>{
    gridStepInput.value=Math.max(.1,Number(gridStepInput.value)||5);
  });

  multiMode.addEventListener("change",()=>{ render(); });

  selectAllBtn.addEventListener("click",selectAll);
  clearSelectionBtn.addEventListener("click",clearSelection);


  function openAreaFromHit(e){
    if(zMeasureMode||xyMeasureMode||supportType)return;
    if(drawingArea)return;
    e.preventDefault();e.stopPropagation();
    openAreaModal();
  }

  areaHit.addEventListener("pointerdown",openAreaFromHit);
  areaHitPoly.addEventListener("pointerdown",openAreaFromHit);

  areaDrawFromModal.addEventListener("click",startAreaDrawing);

  drawUndoBtn.addEventListener("click",undoDraftPoint);
  drawCloseBtn.addEventListener("click",closeAreaDrawing);
  drawCancelBtn.addEventListener("click",cancelAreaDrawing);

  segmentConfirm.addEventListener("click",confirmSegment);
  segmentCancel.addEventListener("click",cancelSegment);
  segmentLength.addEventListener("keydown",e=>{
    if(e.key==="Enter"){e.preventDefault();confirmSegment();}
    if(e.key==="Escape"){e.preventDefault();cancelSegment();}
  });

  // V režimu kreslení zachytíme kliknutí dříve, než se spustí posun plochy nebo manipulace s deskou.
  svg.addEventListener("pointerdown",handleAreaDrawPointer,true);

  modalAreaW.addEventListener("input",liveAreaEdit);
  modalAreaH.addEventListener("input",liveAreaEdit);
  modalAreaActive.addEventListener("change",liveAreaEdit);
  areaConfirm.addEventListener("click",confirmAreaModal);
  areaCancel.addEventListener("click",cancelAreaModal);

  areaModal.addEventListener("pointerdown",e=>{
    if(e.target===areaModal)cancelAreaModal();
  });

  segmentModal.addEventListener("pointerdown",e=>{
    if(e.target===segmentModal)cancelSegment();
  });

  boardColor.addEventListener("change",e=>setSelectedColor(e.target.value));
  resetColorBtn.addEventListener("click",resetSelectedColor);

  langSelect.addEventListener("change",()=>{
    currentLang=langSelect.value;
    saveLanguage(currentLang);
    applyLanguage();
  });
  // Jazyk je společný pro oba moduly: změna v okně Rondely se projeví i zde.
  window.addEventListener("storage",e=>{
    if(e.key!=="itrack_lang"||!I18N[e.newValue]||e.newValue===currentLang)return;
    langSelect.value=e.newValue;langSelect.dispatchEvent(new Event("change"));
  });

  undoBtn.addEventListener("click",undo);
  redoBtn.addEventListener("click",redo);
  const newProjectDialog=document.getElementById("newProjectDialog");
  document.getElementById("projectNameInput").addEventListener("input",e=>{projectName=e.target.value;});
  document.getElementById("newProjectBtn").onclick=()=>newProjectDialog.showModal();
  document.getElementById("newProjectCancel").onclick=()=>newProjectDialog.close();
  document.getElementById("newProjectNo").onclick=()=>{newProjectDialog.close();startNewProject();};
  document.getElementById("newProjectYes").onclick=async()=>{
    try{if(!await saveProject())return;}catch(error){showToast(tr("saveFailed"),6000);return;}
    newProjectDialog.close();startNewProject();
  };
  saveProjectBtn.addEventListener("click",saveProject);
  loadProjectBtn.addEventListener("click",()=>projectFileInput.click());
  projectFileInput.addEventListener("change",()=>loadProjectFile(projectFileInput.files?.[0]));
  fitBtn.addEventListener("click",fitAll);
  fitAreaBtn.addEventListener("click",fitArea);

  document.addEventListener("keydown",e=>{
    const tag=(e.target?.tagName||"").toLowerCase();
    if(document.querySelector("dialog[open]")||tag==="input"||tag==="select"||tag==="textarea")return;

    if(e.key==="Escape" && marquee){e.preventDefault();finishMarquee(true);return;}
    if(e.key==="Escape" && segmentModal.classList.contains("visible")){
      e.preventDefault();cancelSegment();return;
    }

    if(e.key==="Escape" && drawingArea){
      e.preventDefault();cancelAreaDrawing();return;
    }

    if(e.key==="Escape" && areaModal.classList.contains("visible")){
      e.preventDefault();cancelAreaModal();return;
    }

    if((e.ctrlKey||e.metaKey) && !e.shiftKey && e.key.toLowerCase()==="z"){
      e.preventDefault();undo();return;
    }

    if(
      ((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==="y") ||
      ((e.ctrlKey||e.metaKey) && e.shiftKey && e.key.toLowerCase()==="z")
    ){
      e.preventDefault();redo();return;
    }

    if((e.key==="Delete" || e.key==="Backspace") && selectedIds.size){
      e.preventDefault();
      saveForUndo();
      // smíšený výběr (okno): díly drah se smažou ve stejném kroku Zpět
      if(window.ITrackBridge&&ITrackBridge.selIds().length)ITrackBridge.deleteSelected(true);
      boards=boards.filter(b=>!selectedIds.has(b.id));
      selectedIds.clear();
      primaryId=null;
      render();
    }
  });

  window.addEventListener("resize",()=>{
    applyView();
    draw3D();
  });

  const oldEditSections=[document.getElementById("objectLayer").closest(".section"),document.getElementById("edgeSnap").closest(".section"),document.getElementById("boardColor").closest(".section")];
  const topToolbar=document.querySelector(".toolbar"),toolRow=document.createElement("div"),editTools=document.createElement("div");
  toolRow.className="toolbar-tools-row";editTools.className="edit-tools";toolRow.append(editTools);topToolbar.after(toolRow);
  const toolsBindings=[];
  const iconMarkup=path=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>';
  function toolProxy(id,labelId,path,toggle=false){
    const original=document.getElementById(id),button=document.createElement("button");button.innerHTML=iconMarkup(path);button.type="button";
    button.onclick=()=>{original.click();syncEditTools();};editTools.append(button);toolsBindings.push({original,button,labelId,toggle});return button;
  }
  toolProxy("edgeSnap","lblSnap",'<path d="M5 4v15h15M10 4v10h10"/><path d="m3 8 2-3 3 3m8 8 3 3-3 3"/>',true);
  toolProxy("gridSnap","lblGridUse",'<path d="M4 4h16v16H4zM4 9h16M4 15h16M9 4v16M15 4v16"/>',true);
  editTools.append(document.getElementById("gridStep"));const unit=document.createElement("span");unit.className="unit";unit.textContent="cm";editTools.append(unit);
  toolProxy("groupObjects",null,'<rect x="3" y="3" width="8" height="8"/><rect x="13" y="13" width="8" height="8"/><path d="M14 4h6v6M4 14v6h6M9 15l6-6"/>');
  toolProxy("ungroupObjects",null,'<rect x="3" y="3" width="8" height="8"/><rect x="13" y="13" width="8" height="8"/><path d="m14 4 6 6m0-6-6 6M4 14l6 6m0-6-6 6"/>');
  toolProxy("multiMode","lblManipSelection",'<rect x="3" y="3" width="18" height="18" stroke-dasharray="3 2"/><path d="M7 12h10m-3-3 3 3-3 3M12 7v10"/>',true);
  toolProxy("selectAllBtn","lblSelectAll",'<rect x="3" y="3" width="18" height="18"/><path d="m7 12 3 3 7-7"/>');
  toolProxy("clearSelectionBtn","lblClearSelection",'<rect x="3" y="3" width="18" height="18"/><path d="m7 7 10 10m0-10L7 17"/>');
  // Only one palette tool. Edit in a small floating dialog; commit once on OK.
  const palette=toolProxy("boardColor","lblSelectedColor",'<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-4 2 2 0 0 1 1-4h3a3 3 0 0 0 3-3c0-4-4-7-9-7z"/><circle cx="7" cy="9" r="1"/><circle cx="11" cy="6.5" r="1"/><circle cx="16" cy="8" r="1"/>');
  const colorPopup=document.createElement("div");colorPopup.id="partColorPopup";
  colorPopup.style.cssText="position:fixed;z-index:1500;width:max-content;max-width:calc(100vw - 20px);box-sizing:border-box;background:white;color:#111827;border:1px solid #9aa3ae;border-radius:8px;box-shadow:0 10px 32px rgba(16,24,40,.22);padding:12px;display:none;font:13px Arial,sans-serif";
  colorPopup.innerHTML='<div id="partColorTitle" style="font-weight:bold;margin-bottom:12px"></div><div style="display:flex;align-items:center;gap:8px"><input id="partColorSample" type="color" style="width:52px;height:32px;padding:2px;cursor:pointer;border:1px solid #b3bac4;border-radius:5px;background:white" aria-label="Color picker"><input id="partColorHex" type="text" maxlength="7" spellcheck="false" style="width:110px" aria-label="HEX"></div><div style="display:flex;gap:6px;justify-content:flex-end;margin-top:16px"><button type="button" id="partColorOriginal" style="width:auto;white-space:nowrap"></button><button type="button" id="partColorCancel" style="width:auto"></button><button type="button" id="partColorOK" style="width:auto"></button></div>';
  document.body.appendChild(colorPopup);
  const colorSample=colorPopup.querySelector("#partColorSample"),colorHex=colorPopup.querySelector("#partColorHex");
  const colorOriginal=colorPopup.querySelector("#partColorOriginal"),colorCancel=colorPopup.querySelector("#partColorCancel"),colorOK=colorPopup.querySelector("#partColorOK");
  colorOK.className="it-primary";
  let colorSnapshot=null,colorByLayer=false,colorDraft="";
  const colorLocale={cs:["Barva vybraného dílu","Původní barva","Zrušit","OK"],en:["Selected part color","Original color","Cancel","OK"],de:["Farbe des ausgewählten Teils","Originalfarbe","Abbrechen","OK"],fr:["Couleur de la pièce sélectionnée","Couleur d’origine","Annuler","OK"]};
  function colorPopupLabels(){const t=colorLocale[currentLang]||colorLocale.cs;colorSample.setAttribute("aria-label",{cs:"Výběr barvy",en:"Color picker",de:"Farbauswahl",fr:"Sélecteur de couleur"}[currentLang]);colorPopup.querySelector("#partColorTitle").textContent=t[0];colorOriginal.textContent=t[1];colorCancel.textContent=t[2];colorOK.textContent=t[3];}
  function colorPreview(){if(!colorSnapshot)return;for(const snap of colorSnapshot){const obj=boards.find(b=>b.id===snap.id);if(!obj)continue;if(colorByLayer){obj.customColor=false;obj.color=snap.color;}else{obj.customColor=true;obj.color=colorDraft;}}render();}
  function colorPopupClose(commit){if(!colorSnapshot)return;
    const old=colorSnapshot,byLayer=colorByLayer,value=colorDraft;
    for(const snap of old){const obj=boards.find(b=>b.id===snap.id);if(obj){obj.color=snap.color;obj.customColor=snap.customColor;}}
    colorPopup.style.display="none";colorSnapshot=null;
    if(commit){const changed=old.some(snap=>byLayer?snap.customColor:(!snap.customColor||snap.color.toLowerCase()!==value.toLowerCase()));if(changed){saveForUndo();for(const snap of old){const obj=boards.find(b=>b.id===snap.id);if(!obj)continue;if(byLayer){obj.customColor=false;}else{obj.color=value;obj.customColor=true;}}}}
    render();
  }
  function openPartColorPopup(){if(palette.disabled)return;
    if(colorSnapshot){colorPopupClose(false);return;}
    const sel=selectedBoards();if(!sel.length)return;
    colorSnapshot=sel.map(b=>({id:b.id,color:b.color,customColor:!!b.customColor}));
    colorByLayer=false;colorDraft=boardFill(sel[0]);
    if(!/^#[0-9a-f]{6}$/i.test(colorDraft))colorDraft="#f3d56b";
    colorSample.value=colorDraft;colorHex.value=colorDraft;colorPopupLabels();
    colorPopup.style.display="block";
    const r=palette.getBoundingClientRect();const rect=colorPopup.getBoundingClientRect();
    colorPopup.style.left=Math.max(10,Math.min(innerWidth-rect.width-10,r.left))+"px";
    colorPopup.style.top=Math.max(10,Math.min(innerHeight-rect.height-10,r.bottom+5))+"px";
  }
  palette.onclick=openPartColorPopup;
  function setDraftColor(value){if(!/^#[0-9a-f]{6}$/i.test(value))return;colorDraft=value;colorByLayer=false;colorHex.value=value;colorSample.value=value;colorPreview();}
  colorSample.addEventListener("input",()=>setDraftColor(colorSample.value));
  colorHex.addEventListener("input",()=>{if(/^#[0-9a-f]{6}$/i.test(colorHex.value))setDraftColor(colorHex.value)});
  colorOriginal.onclick=()=>{colorByLayer=true;colorPreview();};
  colorCancel.onclick=()=>colorPopupClose(false);
  colorOK.onclick=()=>colorPopupClose(true);
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&colorSnapshot){e.preventDefault();e.stopPropagation();colorPopupClose(false);}},true);
  document.addEventListener("pointerdown",e=>{if(colorSnapshot&&!colorPopup.contains(e.target)&&!palette.contains(e.target))colorPopupClose(false);},true);

  const separator=document.createElement("span");separator.className="separator";editTools.append(separator);
  const layerIcon=document.createElement("span");layerIcon.innerHTML=iconMarkup('<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>');editTools.append(layerIcon,document.getElementById("objectLayer"));
  const zIcon=document.createElement("span");zIcon.innerHTML=iconMarkup('<path d="M3 3.5h18M12 21V8m-4 4 4-4 4 4"/>'); /* KROK 23: ikona výšky – šipka nahoru k vodorovné čáře */editTools.append(zIcon);const zLetter=document.createElement("span");zLetter.textContent="Z";editTools.append(zLetter,document.getElementById("objectZ"));const zUnit=unit.cloneNode(true);editTools.append(zUnit);
  function keepToolFieldTogether(nodes){const group=document.createElement("span");group.className="field-group";editTools.insertBefore(group,nodes[0]);nodes.forEach(node=>group.append(node));}
  keepToolFieldTogether([document.getElementById("gridStep"),unit]);
  keepToolFieldTogether([layerIcon,document.getElementById("objectLayer")]);
  keepToolFieldTogether([zIcon,zLetter,document.getElementById("objectZ"),zUnit]);
  const baseZGroup=zIcon.parentElement;

  // KROK 23: vkládání dílů z levého panelu kliknutím do výkresu (Z = horní plocha nejvyššího objektu pod dílem) a „Položit na…“
  const KB_PLACE_WORDS={
    cs:{place:'Klikněte do výkresu – díl se položí na nejvyšší objekt pod ním (jinak na Z = 0). Enter = vedle vybraného dílu, Esc = zrušit.',on:'na: {name} · Z {z} cm',floor:'na podlahu · Z 0 cm',btn:'Položit na…',title:'Výběr se posune svisle tak, aby jeho spodní plocha ležela na horní ploše objektu, na který potom kliknete (Alt+Z).',pick:'Klikněte na objekt, na jehož horní plochu se výběr položí. Esc = zrušit.',none:'Nejdřív vyberte objekty, které se mají posunout.',self:'Klikněte na jiný objekt, než je vybraný.',done:'Výběr posunut o {d} cm – spodní plocha Z {z} cm.',same:'Výběr už leží na horní ploše tohoto objektu.',noTarget:'Pod kurzorem není žádný objekt.',need2D:'Funguje jen ve 2D pohledu.'},
    en:{place:'Click in the drawing – the part is placed on the highest object below it (otherwise at Z = 0). Enter = next to the selected part, Esc = cancel.',on:'on: {name} · Z {z} cm',floor:'on the floor · Z 0 cm',btn:'Place on top of…',title:'Moves the selection vertically so that its bottom lies on the top of the object you click next (Alt+Z).',pick:'Click the object whose top the selection should sit on. Esc = cancel.',none:'Select the objects to move first.',self:'Click an object other than the selection.',done:'Selection moved by {d} cm – bottom at Z {z} cm.',same:'The selection already sits on the top of this object.',noTarget:'There is no object under the cursor.',need2D:'Works only in the 2D view.'},
    de:{place:'Klicken Sie in die Zeichnung – das Teil wird auf das höchste Objekt darunter gelegt (sonst auf Z = 0). Enter = neben das gewählte Teil, Esc = abbrechen.',on:'auf: {name} · Z {z} cm',floor:'auf den Boden · Z 0 cm',btn:'Aufsetzen auf…',title:'Verschiebt die Auswahl senkrecht, sodass ihre Unterseite auf der Oberseite des danach angeklickten Objekts liegt (Alt+Z).',pick:'Klicken Sie auf das Objekt, auf dessen Oberseite die Auswahl gelegt werden soll. Esc = abbrechen.',none:'Wählen Sie zuerst die zu verschiebenden Objekte.',self:'Klicken Sie auf ein anderes Objekt als die Auswahl.',done:'Auswahl um {d} cm verschoben – Unterseite bei Z {z} cm.',same:'Die Auswahl liegt bereits auf der Oberseite dieses Objekts.',noTarget:'Unter dem Cursor ist kein Objekt.',need2D:'Funktioniert nur in der 2D-Ansicht.'},
    fr:{place:'Cliquez dans le dessin – la pièce est posée sur l’objet le plus haut en dessous (sinon à Z = 0). Entrée = à côté de la pièce sélectionnée, Échap = annuler.',on:'sur : {name} · Z {z} cm',floor:'au sol · Z 0 cm',btn:'Poser sur…',title:'Déplace la sélection verticalement pour que sa face inférieure repose sur le dessus de l’objet cliqué ensuite (Alt+Z).',pick:'Cliquez sur l’objet sur lequel poser la sélection. Échap = annuler.',none:'Sélectionnez d’abord les objets à déplacer.',self:'Cliquez sur un autre objet que la sélection.',done:'Sélection déplacée de {d} cm – face inférieure à Z {z} cm.',same:'La sélection repose déjà sur le dessus de cet objet.',noTarget:'Aucun objet sous le curseur.',need2D:'Fonctionne uniquement en vue 2D.'}
  };
  function kbZW(){return KB_PLACE_WORDS[currentLang]||KB_PLACE_WORDS.cs;}
  const kbZcm=v=>(Math.round(v)/10).toLocaleString({cs:'cs-CZ',en:'en-GB',de:'de-DE',fr:'fr-FR'}[currentLang]||'cs-CZ',{minimumFractionDigits:1,maximumFractionDigits:1});
  function kbPtIn(poly,x,y){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;}
  function kbPolyOverlap(a,b){try{if(typeof TrackCore!=='undefined'&&TrackCore.overlap2D)return TrackCore.overlap2D(a,b,0.5);}catch(e){}
    return a.some(p=>kbPtIn(b,p[0],p[1]))||b.some(p=>kbPtIn(a,p[0],p[1]));}
  // nejvyšší horní plocha viditelných desek / rámů pod obrysem (dráhy se nepočítají – nejsou podkladem pro díly z levého panelu)
  function kbTopUnder(poly,skip){let best=null;
    for(const b of boards){if(skip?.has(b.id)||!visibleBoard(b))continue;let p;try{p=boardPolygonPoints(b);}catch(e){continue;}if(!p?.length||!kbPolyOverlap(poly,p))continue;
      const top=(b.z??0)+(b.t||0);if(!best||top>best.top)best={top,name:b.atyp?'atyp':boardCode(b)};}
    return best;}
  /* KROK 68: výběr plochy – v místě kliknutí může být víc ploch (desky nad sebou, dno a horní plocha skrytého nádraží, díl dráhy, podlaha);
     je-li jen jedna, použije se hned, jinak se zobrazí volba (stejně jako u připojení základní desky) */
  const KB_SURF_WORDS={cs:{title:'Vyberte plochu',text:'V tomto místě je víc ploch. Na kterou?',upper:'horní plocha',lower:'dno skrytého nádraží',floor:'Podlaha',track:'díl dráhy',ok:'Položit',cancel:'Zrušit'},
    en:{title:'Choose a surface',text:'There are several surfaces here. Which one?',upper:'top surface',lower:'floor of the hidden station',floor:'Floor',track:'track part',ok:'Place',cancel:'Cancel'},
    de:{title:'Fläche wählen',text:'Hier gibt es mehrere Flächen. Welche?',upper:'Oberseite',lower:'Boden des Schattenbahnhofs',floor:'Fußboden',track:'Streckenteil',ok:'Ablegen',cancel:'Abbrechen'},
    fr:{title:'Choisir une surface',text:'Il y a plusieurs surfaces ici. Laquelle ?',upper:'face supérieure',lower:'fond de la gare cachée',floor:'Sol',track:'pièce de voie',ok:'Poser',cancel:'Annuler'}};
  function kbSurfacesAt(x,y,o={}){const w=KB_SURF_WORDS[currentLang]||KB_SURF_WORDS.cs,out=[];
    for(const b of boards){if(o.skip?.has(b.id)||!visibleBoard(b))continue;let p;try{p=boardPolygonPoints(b);}catch(e){continue;}if(!p?.length||!kbPtIn(p,x,y))continue;const nm=b.atyp?'atyp':boardCode(b);
      out.push({top:(b.z??0)+(b.t||0),name:nm,label:nm+' · '+w.upper,boardId:b.id,level:'upper'});if(!b.rondela&&hasTwoTrackLevels(b))out.push({top:(b.z??0)+60,name:nm,label:nm+' · '+w.lower,boardId:b.id,level:'lower'});}
    if(o.tracks){const t=window.ITrackBridge?.topAt?ITrackBridge.topAt(x,y,o.skipTracks):null;if(t)out.push({top:t.top,name:t.name,label:t.name+' · '+w.track,track:true});}
    {const bots=out.filter(s=>s.level==='upper').map(s=>({bid:s.boardId,z:boards.find(q=>q.id===s.boardId)?.z??0}));for(let i=out.length-1;i>=0;i--){const s=out[i];if(s.level==='upper'&&bots.some(q=>q.bid!==s.boardId&&Math.abs(q.z-s.top)<1))out.splice(i,1);}}/* plocha, na které leží jiná deska, se nenabízí */
    out.sort((a,b)=>b.top-a.top);const ded=[];for(const s of out)if(!ded.some(d=>Math.abs(d.top-s.top)<0.5&&d.boardId===s.boardId))ded.push(s);
    if(o.floor)ded.push({top:0,name:w.floor,label:w.floor,floor:true});return ded;}
  function kbChooseSurface(list,cb){if(!list.length){cb(null);return;}if(list.length===1){cb(list[0]);return;}const w=KB_SURF_WORDS[currentLang]||KB_SURF_WORDS.cs;
    const dialog=document.createElement('dialog');dialog.className='modal';dialog.style.maxWidth='380px';const h=document.createElement('h3');h.textContent=w.title;
    const lb=document.createElement('label');lb.textContent=w.text;lb.style.cssText='display:block;margin:8px 0 5px';const sel=document.createElement('select');sel.style.width='100%';sel.id='kbSurfaceSelect';
    list.forEach((s,i)=>{const op=document.createElement('option');op.value=i;op.textContent=s.label+' · Z = '+kbZcm(s.top)+' cm';sel.append(op);});
    const act=document.createElement('div');act.className='modal-actions';const cancel=document.createElement('button');cancel.textContent=w.cancel;const ok=document.createElement('button');ok.textContent=w.ok;ok.id='kbSurfaceOk';
    let picked=null;cancel.onclick=()=>dialog.close();ok.onclick=()=>{picked=list[Number(sel.value)];dialog.close();};
    act.append(cancel,ok);dialog.append(h,lb,sel,act);document.body.append(dialog);dialog.addEventListener('close',()=>{dialog.remove();if(picked)cb(picked);},{once:true});dialog.showModal();sel.focus();}
  function kbPickSurfaceAt(x,y,o,cb){kbChooseSurface(kbSurfacesAt(x,y,o),cb);}
  // objekt v bodě kliknutí (cíl pro „Zarovnat Z na…“): nejvyšší deska / rám nebo dráha
  function kbTargetAt(x,y,skip,skipTracks){let best=null;
    for(const b of boards){if(skip.has(b.id)||!visibleBoard(b))continue;let p;try{p=boardPolygonPoints(b);}catch(e){continue;}if(!p?.length||!kbPtIn(p,x,y))continue;
      const top=(b.z??0)+(b.t||0);if(!best||top>best.top)best={top,name:b.atyp?'atyp':boardCode(b)};}
    const t=window.ITrackBridge?.topAt?ITrackBridge.topAt(x,y,skipTracks):null;if(t&&(!best||t.top>best.top))best=t;
    return best;}
  function kbCursorLabel(layer,x,y,text,k,color){const t=make('text',{x:x+14*k,y:y-12*k,'font-size':14*k,fill:color||'#1f5fbf','font-weight':'bold',stroke:'#fff','stroke-width':4*k,'paint-order':'stroke','pointer-events':'none'});t.textContent=text;layer.append(t);}
  function kbScreenK(){return svg.viewBox.baseVal.width/Math.max(1,svg.clientWidth||svg.getBoundingClientRect().width);}
  // společný režim „klikni do výkresu“ (vkládání dílu / výběr cíle)
  let kbClickMode=null;
  function kbStartClickMode({onMove,onClick,onEnter,hint}){
    kbEndClickMode();const layer=make('g',{id:'kbClickLayer','pointer-events':'none'});svg.append(layer);const oldCursor=svg.style.cursor;svg.style.cursor='crosshair';
    showToast(hint,7000);let last=null;
    const stop=e=>{e.preventDefault();e.stopImmediatePropagation();};const inSvg=e=>e.target===svg||svg.contains(e.target);
    const move=e=>{if(!inSvg(e))return;e.stopImmediatePropagation();last=point(e);layer.replaceChildren();onMove(layer,last,kbScreenK());};
    const down=e=>{if(!inSvg(e))return;stop(e);if(e.button!==0){kbEndClickMode();return;}const p=point(e);kbEndClickMode();onClick(p);};
    const block=e=>{if(inSvg(e))stop(e);};
    const key=e=>{if(e.key==='Escape'){stop(e);kbEndClickMode();}else if(e.key==='Enter'&&onEnter){stop(e);kbEndClickMode();onEnter();}};
    window.addEventListener('pointermove',move,true);window.addEventListener('pointerdown',down,true);window.addEventListener('mousedown',block,true);window.addEventListener('pointerup',block,true);window.addEventListener('mouseup',block,true);window.addEventListener('click',block,true);window.addEventListener('contextmenu',block,true);window.addEventListener('keydown',key,true);
    kbClickMode={end(){window.removeEventListener('pointermove',move,true);window.removeEventListener('pointerdown',down,true);window.removeEventListener('keydown',key,true);
      setTimeout(()=>{window.removeEventListener('mousedown',block,true);window.removeEventListener('pointerup',block,true);window.removeEventListener('mouseup',block,true);window.removeEventListener('click',block,true);window.removeEventListener('contextmenu',block,true);},0);layer.remove();svg.style.cursor=oldCursor;}};
    document.activeElement?.blur?.();
  }
  function kbEndClickMode(){if(kbClickMode){const m=kbClickMode;kbClickMode=null;m.end();}}
  // A) díl z levého panelu: obrys u kurzoru, klik = položit
  function kbPlaceFootprint(type,p){const d=defs[type];if(!d)return null;let x=p.x-d.w/2,y=p.y-d.h/2;if(gridSnap.checked){x=quantize(x);y=quantize(y);}
    const temp={shape:d.shape,x,y,w:d.w,h:d.h,rot:0,t:d.t};let poly;try{poly=boardPolygonPoints(temp);}catch(e){poly=[[x,y],[x+d.w,y],[x+d.w,y+d.h],[x,y+d.h]];}return {x,y,poly};}
  function kbPlaceStart(type){
    if(activeLayer===4){openPlanDialog();return;}
    if(layers[kbBoardLayer()].locked){showToast(tr("lockedActive"),4000);return;}
    if(!defs[type]){showToast(tr("loadDatabase"));return;}
    if(main3D){addBoard(type);return;}
    const w=kbZW();
    kbStartClickMode({hint:w.place,
      onMove(layer,p,k){const f=kbPlaceFootprint(type,p);if(!f)return;const under=kbTopUnder(f.poly);
        layer.append(make('polygon',{points:f.poly.map(q=>q.join(',')).join(' '),fill:'#1f5fbf','fill-opacity':0.12,stroke:'#1f5fbf','stroke-width':2,'stroke-dasharray':'8 5','vector-effect':'non-scaling-stroke'}));
        kbCursorLabel(layer,p.x,p.y,under?w.on.replace('{name}',under.name).replace('{z}',kbZcm(under.top)):w.floor,k);},
      onClick(p){const f=kbPlaceFootprint(type,p);if(!f)return;const under=kbTopUnder(f.poly);const list=kbSurfacesAt(p.x,p.y,{floor:true});if(under&&!list.some(s=>Math.abs(s.top-under.top)<0.5))list.unshift({top:under.top,name:under.name,label:under.name});/* KROK 68: volba plochy */
        kbChooseSurface(list.length>1?list:[],s=>{const before=boards.length;addBoard(type);if(boards.length<=before)return;const b=boards[boards.length-1];b.x=f.x;b.y=f.y;b.z=s?s.top:(under?under.top:0);render();});},
      onEnter(){addBoard(type);}});
  }
  // B) Zarovnat Z na…: výběr se posune svisle – spodní plocha výběru na horní plochu objektu, na který uživatel klikne
  function kbAlignZApply(t,items,trk,bed,w){if(!t)return;if(bed){const dz=t.top-bed.bottom;if(Math.abs(dz)<0.05){showToast(w.same,3000);return;}if(window.ITrackBridge.setBedZ(t.top))showToast(w.done.replace('{d}',(dz>0?'+':'−')+kbZcm(Math.abs(dz))).replace('{z}',kbZcm(t.top)),4500);return;}
    const bottoms=items.map(b=>b.z??0);const tb=trk.length&&window.ITrackBridge?.selBottom?ITrackBridge.selBottom():null;if(tb!=null)bottoms.push(tb);if(!bottoms.length)return;const bottom=Math.min(...bottoms),dz=t.top-bottom;
    if(Math.abs(dz)<0.05){showToast(w.same,3000);return;}if(moveSelectedBy(0,0,dz))showToast(w.done.replace('{d}',(dz>0?'+':'−')+kbZcm(Math.abs(dz))).replace('{z}',kbZcm(t.top)),4500);}
  function kbAlignZStart(){
    const w=kbZW();if(main3D){showToast(w.need2D,3500);return;}
    const items=numericMoveSelection(),trk=window.ITrackBridge?.selIds?.()||[],bed=!items.length&&!trk.length?window.ITrackBridge?.selBed?.():null;/* KROK 61: i podloží */
    if(!items.length&&!trk.length&&!bed){showToast(w.none,3500);return;}
    const skip=new Set(items.map(b=>b.id));
    kbStartClickMode({hint:w.pick,
      onMove(layer,p,k){const t=kbTargetAt(p.x,p.y,skip,true);kbCursorLabel(layer,p.x,p.y,t?w.on.replace('{name}',t.name).replace('{z}',kbZcm(t.top)):w.noTarget,k,t?null:'#b42318');},
      onClick(p){const t=kbTargetAt(p.x,p.y,skip,true);
        if(!t){const own=kbTargetAt(p.x,p.y,new Set(),false);showToast(own?w.self:w.noTarget,3500);return;}
        {const list=kbSurfacesAt(p.x,p.y,{skip,tracks:true,skipTracks:true});if(list.length>1){kbChooseSurface(list,s=>kbAlignZApply(s,items,trk,bed,w));return;}}/* KROK 68: víc ploch → volba */
        if(bed){const dz=t.top-bed.bottom;if(Math.abs(dz)<0.05){showToast(w.same,3000);return;}if(window.ITrackBridge.setBedZ(t.top))showToast(w.done.replace('{d}',(dz>0?'+':'−')+kbZcm(Math.abs(dz))).replace('{z}',kbZcm(t.top)),4500);return;}
        const bottoms=items.map(b=>b.z??0);const tb=trk.length&&window.ITrackBridge?.selBottom?ITrackBridge.selBottom():null;if(tb!=null)bottoms.push(tb);
        if(!bottoms.length)return;const bottom=Math.min(...bottoms),dz=t.top-bottom;
        if(Math.abs(dz)<0.05){showToast(w.same,3000);return;}
        if(moveSelectedBy(0,0,dz))showToast(w.done.replace('{d}',(dz>0?'+':'−')+kbZcm(Math.abs(dz))).replace('{z}',kbZcm(t.top)),4500);}});
  }
  {const btn=document.createElement('button');btn.type='button';btn.id='kbAlignZBtn';btn.className='kb-alignz';btn.onclick=()=>kbAlignZStart();
    baseZGroup.after(btn);
    const st=document.createElement('style');st.textContent='#kbAlignZBtn{white-space:nowrap;padding:0 9px!important;height:30px;margin-left:6px;display:inline-flex!important;align-items:center;justify-content:center;gap:5px;width:auto!important;min-width:max-content!important;flex:0 0 auto!important;overflow:visible!important}#kbAlignZBtn svg{width:16px;height:16px;flex:0 0 auto}#kbAlignZBtn span{font-size:12.5px}';document.head.append(st);
    window.addEventListener('keydown',e=>{if(e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.key==='z'||e.key==='Z')&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')){e.preventDefault();kbAlignZStart();}});}
  function kbAlignZLang(){const b=document.getElementById('kbAlignZBtn');if(!b)return;const w=kbZW();b.innerHTML=iconMarkup('<path d="M12 3v13m-4-4 4 4 4-4M3 20.5h18"/>');const sp=document.createElement('span');sp.textContent=w.btn;b.append(sp);b.title=w.title;b.setAttribute('aria-label',w.title);}
  kbAlignZLang();

  // KROK 24: poznámky ve scéně – bublina u objektu (deska / rám / díl dráhy) nebo volná; seznam vlevo, výkaz dílů, tisk
  var kbNotes=[],kbNotesHidden=false;
  var KB_NOTE_WORDS={
    cs:{btn:'💬 Přidat poznámku',btnTitle:'Přidat poznámku k objektu nebo na volné místo',pick:'Klikněte na objekt (nebo volné místo), ke kterému patří poznámka. Esc = zrušit.',free:'volná poznámka',title:'Poznámka',newTitle:'Nová poznámka',changed:'změněno',bill:'Zobrazit ve výkazu dílů',save:'Uložit',copy:'Kopírovat',del:'Smazat',cancel:'Zrušit',list:'Poznámky',show:'zobrazit',empty:'Zatím žádné poznámky. Přidáte je tlačítkem „💬 Poznámka“ nahoře.',hint:'Klik = přiblížit k objektu',copied:'Text poznámky zkopírován.',freeObj:'volná',print:'Poznámky'},
    en:{btn:'💬 Add note',btnTitle:'Add a note to an object or to an empty place',pick:'Click the object (or an empty place) the note belongs to. Esc = cancel.',free:'free note',title:'Note',newTitle:'New note',changed:'changed',bill:'Show in the parts bill',save:'Save',copy:'Copy',del:'Delete',cancel:'Cancel',list:'Notes',show:'show',empty:'No notes yet. Add them with the “💬 Note” button at the top.',hint:'Click = zoom to the object',copied:'Note text copied.',freeObj:'free',print:'Notes'},
    de:{btn:'💬 Notiz hinzufügen',btnTitle:'Notiz zu einem Objekt oder an einer freien Stelle hinzufügen',pick:'Klicken Sie auf das Objekt (oder eine freie Stelle), zu dem die Notiz gehört. Esc = abbrechen.',free:'freie Notiz',title:'Notiz',newTitle:'Neue Notiz',changed:'geändert',bill:'In der Stückliste anzeigen',save:'Speichern',copy:'Kopieren',del:'Löschen',cancel:'Abbrechen',list:'Notizen',show:'anzeigen',empty:'Noch keine Notizen. Fügen Sie sie mit der Schaltfläche „💬 Notiz“ oben hinzu.',hint:'Klick = zum Objekt zoomen',copied:'Notiztext kopiert.',freeObj:'frei',print:'Notizen'},
    fr:{btn:'💬 Ajouter une note',btnTitle:'Ajouter une note à un objet ou à un emplacement libre',pick:'Cliquez sur l’objet (ou un emplacement libre) auquel la note appartient. Échap = annuler.',free:'note libre',title:'Note',newTitle:'Nouvelle note',changed:'modifiée le',bill:'Afficher dans la liste des pièces',save:'Enregistrer',copy:'Copier',del:'Supprimer',cancel:'Annuler',list:'Notes',show:'afficher',empty:'Aucune note pour l’instant. Ajoutez-en avec le bouton « 💬 Note » en haut.',hint:'Clic = zoomer sur l’objet',copied:'Texte de la note copié.',freeObj:'libre',print:'Notes'}
  };
  function kbNW(){return KB_NOTE_WORDS?(KB_NOTE_WORDS[currentLang]||KB_NOTE_WORDS.cs):null;}
  const kbNoteDate=iso=>{try{return new Date(iso).toLocaleDateString({cs:'cs-CZ',en:'en-GB',de:'de-DE',fr:'fr-FR'}[currentLang]||'cs-CZ');}catch(e){return '';}};
  function kbNoteSegMap(){const m=new Map();if(window.ITrackBridge?.printSegs)for(const s of ITrackBridge.printSegs())m.set(s.id,s);return m;}
  function kbNoteSegIds(){try{return window.ITrackBridge?.segIds?new Set(ITrackBridge.segIds()):null;}catch(e){return null;}}
  // kotevní bod poznámky (střed objektu) a popis objektu; null = objekt není vidět
  function kbNoteAnchor(n,segMap){
    if(!n.target)return {x:n.x,y:n.y,name:kbNW().freeObj,code:null};
    if(n.target.kind==='board'){const b=boards.find(x=>x.id===n.target.id);if(!b||!visibleBoard(b))return null;const p=boardPolygonPoints(b),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);
      return {x:(Math.min(...xs)+Math.max(...xs))/2,y:(Math.min(...ys)+Math.max(...ys))/2,name:b.atyp?'atyp':boardCode(b),code:b.atyp?null:boardCode(b)};}
    if(n.target.kind==='bed'){const b=window.ITrackBridge?.bedInfo?ITrackBridge.bedInfo(n.target.id):null;if(!b||!b.visible)return null;return {x:b.x,y:b.y,name:String(b.code),code:b.code};}/* KROK 100 */
    const s=(segMap||kbNoteSegMap()).get(n.target.id);if(!s)return null;return {x:s.x,y:s.y,name:'#'+s.id+' '+String(s.code).replace(/^TEST-/,''),code:s.code};
  }
  // smazaný objekt = smazaná poznámka (Zpět vrátí obojí)
  function kbNotesPurge(){const segIds=kbNoteSegIds();const before=kbNotes.length;
    const bedIds=(()=>{try{return window.ITrackBridge?.bedIds?new Set(ITrackBridge.bedIds()):null;}catch(e){return null;}})();
    kbNotes=kbNotes.filter(n=>!n.target||(n.target.kind==='board'?boards.some(b=>b.id===n.target.id):n.target.kind==='bed'?(bedIds?bedIds.has(n.target.id):true):(segIds?segIds.has(n.target.id):true)));
    return kbNotes.length!==before;}
  function kbNoteLabel(i){return String(i+1);}
  // vykreslení bublin (stálá velikost na obrazovce)
  let kbNotesQueued=false,kbNoteDrag=null;
  function kbNotesSchedule(){if(kbNotesQueued)return;kbNotesQueued=true;requestAnimationFrame(()=>{kbNotesQueued=false;kbNotesDraw();});}
  function kbNotesDraw(){if(!KB_NOTE_WORDS||!Array.isArray(kbNotes))return;
    if(kbNotesPurge())kbNotesList();
    let g=document.getElementById('kbNotesLayer');if(!g){g=make('g',{id:'kbNotesLayer'});svg.append(g);}else if(g.nextSibling&&g.nextSibling.id!=='kbClickLayer')svg.append(g);
    g.replaceChildren();if(kbNotesHidden||main3D)return;const k=kbScreenK(),segMap=kbNoteSegMap();
    kbNotes.forEach((n,i)=>{const a=kbNoteAnchor(n,segMap);if(!a)return;const bx=a.x+(n.dx||0),by=a.y+(n.dy||0),lab='💬'+kbNoteLabel(i),W=(14+lab.length*7)*k,H=20*k;
      const ng=make('g',{class:'kb-note','data-note':n.id,style:'cursor:pointer'});
      if(n.target)ng.append(make('line',{x1:a.x,y1:a.y,x2:bx,y2:by,stroke:'#92400e','stroke-width':1.2,'stroke-dasharray':'4 3','vector-effect':'non-scaling-stroke','pointer-events':'none'}),make('circle',{cx:a.x,cy:a.y,r:2.5*k,fill:'#92400e','pointer-events':'none'}));
      ng.append(make('rect',{x:bx-W/2,y:by-H/2,width:W,height:H,rx:H/2,fill:'#fde68a',stroke:'#b45309','stroke-width':1.5,'vector-effect':'non-scaling-stroke'}));
      const t=make('text',{x:bx,y:by,'font-size':12*k,'text-anchor':'middle','dominant-baseline':'central',fill:'#78350f','font-weight':'bold','pointer-events':'none'});t.textContent=lab;ng.append(t);
      const tip=make('title');tip.textContent=n.text+'\n— '+a.name+' · '+kbNoteDate(n.date);ng.append(tip);
      g.append(ng);});
  }
  // bubliny: myš se zachytí dřív než ostatní obsluha výkresu (tažení bubliny ani klik nepohne dílem pod ní)
  window.addEventListener('pointerdown',e=>{const ng=e.target?.closest?.('#kbNotesLayer .kb-note');if(!ng||e.button!==0||kbClickMode)return;const n=kbNotes.find(x=>x.id===ng.dataset.note);if(!n)return;
    e.preventDefault();e.stopImmediatePropagation();kbNoteDrag={n,sx:e.clientX,sy:e.clientY,dx:n.dx||0,dy:n.dy||0,moved:false,k:kbScreenK()};},true);
  window.addEventListener('pointermove',e=>{const d=kbNoteDrag;if(!d)return;e.stopImmediatePropagation();const mx=e.clientX-d.sx,my=e.clientY-d.sy;
    if(!d.moved&&Math.hypot(mx,my)<4)return;if(!d.moved){saveForUndo();d.moved=true;}d.n.dx=d.dx+mx*d.k;d.n.dy=d.dy+my*d.k;kbNotesDraw();},true);
  window.addEventListener('pointerup',e=>{const d=kbNoteDrag;if(!d)return;e.preventDefault();e.stopImmediatePropagation();kbNoteDrag=null;const block=ev=>{ev.stopImmediatePropagation();ev.preventDefault();};
    window.addEventListener('click',block,true);window.addEventListener('mouseup',block,true);setTimeout(()=>{window.removeEventListener('click',block,true);window.removeEventListener('mouseup',block,true);},0);if(!d.moved)kbNoteEdit(d.n);},true);
  window.addEventListener('mousedown',e=>{if(e.target?.closest?.('#kbNotesLayer .kb-note')){e.preventDefault();e.stopImmediatePropagation();}},true);
  new MutationObserver(ms=>{if(kbNoteDrag?.moved)return;if(ms.every(m=>m.target.closest?.('#kbNotesLayer,#kbClickLayer')||[...m.addedNodes,...m.removedNodes].every(x=>x.id==='kbNotesLayer'||x.id==='kbClickLayer'||x.closest?.('#kbNotesLayer'))))return;kbNotesSchedule();})
    .observe(svg,{childList:true,subtree:true,attributes:true,attributeFilter:['viewBox']});
  // okno poznámky (nová / úprava)
  function kbNoteDialog(){let d=document.getElementById('kbNoteDialog');if(d)return d;d=document.createElement('dialog');d.id='kbNoteDialog';
    d.innerHTML=`<div class="parts-header"><h2 id="kbnTitle"></h2></div><div style="padding:6px 16px 14px;min-width:340px"><div id="kbnObj" class="small" style="color:#667085;margin-bottom:6px"></div>
<textarea id="kbnText" rows="4" style="width:100%;box-sizing:border-box;font:inherit;resize:vertical"></textarea>
<label style="display:flex;gap:6px;align-items:center;margin:8px 0;cursor:pointer"><input type="checkbox" id="kbnBill" style="width:auto;margin:0"> <span id="kbnBillL"></span></label>
<div style="display:flex;justify-content:space-between;gap:8px;margin-top:10px"><button type="button" id="kbnDel" style="color:#b42318"></button><span style="display:flex;gap:8px"><button type="button" id="kbnCopy"></button><button type="button" id="kbnSave" class="it-primary"></button><button type="button" id="kbnCancel"></button></span></div></div>`;
    document.body.append(d);return d;}
  function kbNoteEdit(n,isNew){const w=kbNW(),d=kbNoteDialog(),a=kbNoteAnchor(n)||{name:n.target?'—':w.freeObj};const idx=kbNotes.indexOf(n);
    d.querySelector('#kbnTitle').textContent=isNew?w.newTitle:w.title+' '+kbNoteLabel(idx);
    d.querySelector('#kbnObj').textContent=(n.target?a.name:w.free)+(isNew?'':' · '+w.changed+' '+kbNoteDate(n.date));
    const ta=d.querySelector('#kbnText');ta.value=n.text||'';const bill=d.querySelector('#kbnBill');bill.checked=n.bill!==false;bill.parentElement.style.display=n.target?'flex':'none';
    d.querySelector('#kbnBillL').textContent=w.bill;
    const del=d.querySelector('#kbnDel');del.textContent='🗑 '+w.del;del.style.visibility=isNew?'hidden':'visible';
    d.querySelector('#kbnCopy').textContent='⧉ '+w.copy;d.querySelector('#kbnSave').textContent=w.save;d.querySelector('#kbnCancel').textContent=w.cancel;
    d.querySelector('#kbnCancel').onclick=()=>d.close();
    d.querySelector('#kbnCopy').onclick=()=>{const txt=ta.value;(navigator.clipboard?.writeText?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>showToast(w.copied,2500)).catch(()=>{ta.select();try{document.execCommand('copy');showToast(w.copied,2500);}catch(e){}});};
    d.querySelector('#kbnDel').onclick=()=>{saveForUndo();kbNotes=kbNotes.filter(x=>x!==n);d.close();kbNotesAfterChange();};
    d.querySelector('#kbnSave').onclick=()=>{const txt=ta.value.trim();if(!txt){if(!isNew){saveForUndo();kbNotes=kbNotes.filter(x=>x!==n);kbNotesAfterChange();}d.close();return;}
      if(txt!==n.text||bill.checked!==(n.bill!==false)||isNew){saveForUndo();n.text=txt;n.bill=bill.checked;n.date=new Date().toISOString();if(isNew)kbNotes.push(n);kbNotesAfterChange();}d.close();};
    d.showModal();setTimeout(()=>ta.focus(),30);}
  function kbNotesAfterChange(){kbNotesDraw();kbNotesList();if(document.getElementById('partsDialog')?.open)renderPartsBill();}
  // přidání: klik na objekt nebo volné místo
  function kbNoteTargetAt(x,y){let best=null;
    for(const b of boards){if(!visibleBoard(b))continue;let p;try{p=boardPolygonPoints(b);}catch(e){continue;}if(!p?.length||!kbPtIn(p,x,y))continue;const top=(b.z??0)+(b.t||0);
      if(!best||top>best.top)best={top,target:{kind:'board',id:isSaCol(b)?(b.supportParentId??b.id):b.id},name:b.atyp?'atyp':boardCode(b)};}
    const t=window.ITrackBridge?.topAt?ITrackBridge.topAt(x,y,false):null;if(t&&t.id!=null&&(!best||t.top>best.top))best={top:t.top,target:{kind:'seg',id:t.id},name:t.name};
    const bd=window.ITrackBridge?.bedAt?ITrackBridge.bedAt(x,y):null;if(bd&&(!best||bd.top>best.top))best={top:bd.top,target:{kind:'bed',id:bd.id},name:bd.name};/* KROK 100: i kus podloží */
    return best;}
  function kbNoteAddStart(){const w=kbNW();if(main3D){showToast(kbZW().need2D,3500);return;}
    if(kbNotesHidden){kbNotesHidden=false;kbNotesList();}
    kbStartClickMode({hint:w.pick,
      onMove(layer,p,k){const t=kbNoteTargetAt(p.x,p.y);kbCursorLabel(layer,p.x,p.y,'💬 '+(t?t.name:w.free),k,'#92400e');},
      onClick(p){const t=kbNoteTargetAt(p.x,p.y),k=kbScreenK();let n;
        if(t){const a=kbNoteAnchor({target:t.target})||{x:p.x,y:p.y};n={id:'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),target:t.target,dx:p.x-a.x+18*k,dy:p.y-a.y-26*k,text:'',bill:true,date:new Date().toISOString()};}
        else n={id:'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),target:null,x:p.x,y:p.y,dx:0,dy:0,text:'',bill:false,date:new Date().toISOString()};
        kbNoteEdit(n,true);}});
  }
  // seznam poznámek v levém panelu
  function kbNotesPanel(){let d=document.getElementById('kbNotesPanel');if(d)return d;
    const sum=[...document.querySelectorAll('#lblSummary')].map(x=>x.closest('details')).find(Boolean);if(!sum)return null;
    const wrap=sum.parentElement;const sec=document.createElement(wrap.tagName==='SECTION'?'section':'div');sec.className=wrap.className;
    d=document.createElement('details');d.id='kbNotesPanel';d.className=sum.className;d.innerHTML=`<summary><div class="section-title"><span id="kbnListTitle"></span> <span id="kbnCount" class="kb-cnt"></span></div></summary><div class="itrack-accordion-content"><label class="small" style="display:flex;gap:6px;align-items:center;cursor:pointer;margin:2px 0 6px"><input type="checkbox" id="kbnShow" style="width:auto;margin:0"> <span id="kbnShowL"></span></label><div id="kbnList"></div><div id="kbnHint" class="small" style="color:#98a2b3;margin-top:4px"></div></div>`;
    sec.append(d);wrap.after(sec);
    d.querySelector('#kbnShow').onchange=e=>{kbNotesHidden=!e.target.checked;kbNotesDraw();};
    return d;}
  function kbNotesList(){if(!KB_NOTE_WORDS||!Array.isArray(kbNotes))return;const d=kbNotesPanel();if(!d)return;const w=kbNW(),segMap=kbNoteSegMap();
    d.querySelector('#kbnListTitle').textContent='💬 '+w.list;d.querySelector('#kbnCount').textContent=kbNotes.length?String(kbNotes.length):'';
    d.querySelector('#kbnShow').checked=!kbNotesHidden;d.querySelector('#kbnShowL').textContent=w.show;d.querySelector('#kbnHint').textContent=kbNotes.length?w.hint:'';
    const list=d.querySelector('#kbnList');list.replaceChildren();
    if(!kbNotes.length){const p=document.createElement('div');p.className='small';p.style.color='#667085';p.textContent=w.empty;list.append(p);return;}
    kbNotes.forEach((n,i)=>{const a=kbNoteAnchor(n,segMap);const row=document.createElement('div');row.style.cssText='border-top:1px solid #eaecf0;padding:5px 2px;cursor:pointer;font-size:12px';
      const h=document.createElement('div');h.style.cssText='display:flex;gap:6px;align-items:center;color:#667085';
      const badge=document.createElement('span');badge.textContent=kbNoteLabel(i);badge.style.cssText='background:#fde68a;color:#78350f;border:1px solid #b45309;border-radius:9px;padding:0 6px;font-weight:700';
      const meta=document.createElement('span');meta.textContent=(a?a.name:(n.target?'—':w.freeObj))+' · '+kbNoteDate(n.date);h.append(badge,meta);
      const txt=document.createElement('div');txt.textContent=n.text;txt.style.cssText='margin-top:2px;white-space:pre-line;color:inherit';
      row.append(h,txt);row.title=n.text;row.onclick=()=>kbNoteGoto(n);row.ondblclick=()=>kbNoteEdit(n);list.append(row);});}
  function kbNoteGoto(n){if(main3D)document.getElementById('toggle3D').click();kbNotesHidden=false;
    if(n.target?.kind==='board')kbGotoBoard(n.target.id);else if(n.target?.kind==='seg')kbGotoSeg(n.target.id);
    else if(n.target?.kind==='bed'){const a=kbNoteAnchor(n);if(a){const r=120,pts=[[a.x-r,a.y-r],[a.x+r,a.y-r],[a.x+r,a.y+r],[a.x-r,a.y+r]];kbShowPoly(pts);setTimeout(()=>kbFlash(pts),60);}}/* KROK 100 */
    else{const r=60,pts=[[n.x-r,n.y-r],[n.x+r,n.y-r],[n.x+r,n.y+r],[n.x-r,n.y+r]];kbShowPoly(pts);setTimeout(()=>kbFlash(pts),60);}
    kbNotesList();setTimeout(kbNotesDraw,80);}
  // výkaz dílů: poznámky dílu podle katalogového čísla (jen se zaškrtnutým „Zobrazit ve výkazu dílů“)
  function kbNotesForCode(code){if(!Array.isArray(kbNotes))return [];const c=String(code||'').replace(/-RTI$/i,'').toUpperCase();if(!c)return [];const segMap=kbNoteSegMap(),out=[];
    kbNotes.forEach((n,i)=>{if(!n.target||n.bill===false)return;const a=kbNoteAnchor(n,segMap);if(a?.code&&String(a.code).toUpperCase()===c)out.push('💬'+kbNoteLabel(i)+' '+n.text);});return out;}
  function kbNotesLang(){const b=document.getElementById('kbNoteBtn');if(b){const w=kbNW();b.textContent=w.btn;b.title=w.btnTitle;b.setAttribute('aria-label',w.btnTitle);}kbNotesList();kbNotesDraw();}
  {const btn=document.createElement('button');btn.type='button';btn.id='kbNoteBtn';btn.onclick=()=>kbNoteAddStart();
    /* KROK 55: tlačítko v sekci Poznámky (levý panel), ne v horní liště */const host=kbNotesPanel()?.querySelector('.itrack-accordion-content');if(host)host.prepend(btn);else{const anchor=document.getElementById('measureXYBtn');if(anchor)anchor.after(btn);}
    const st=document.createElement('style');st.textContent='#kbNoteBtn{white-space:nowrap;padding:6px 9px!important;width:100%!important;margin:2px 0 8px;display:block}.kb-note:hover rect{fill:#fcd34d}';document.head.append(st);
    setTimeout(()=>{kbNotesLang();},0);}

  // KROK 26: Kontrola projektu – chyby a upozornění pro výkaz dílů (řádky s číslem chyby), samostatná stránka v tisku a CSV
  var KB_CHECK_WORDS={
    cs:{colType:'Druh',colText:'Popis',title:'Kontrola projektu',err:'Chyba',warn:'Upozornění',ok:'✔ Projekt bez chyb a upozornění',okWarn:'✔ Bez chyb · {w}',bad:'⚠ {e} · {w}',e:['chyba','chyby','chyb'],w:['upozornění','upozornění','upozornění'],
      coll:'Kolize: {a} ↔ {b}',unsup:'Základní deska bez podpory: {a}',conn:'Napojovací segment už nesedí mezi Rondelou a základní deskou: {a}',outside:'Mimo pracovní plochu: {a}',noPrice:'Chybí cena v ceníku: {a}',
      pos:'Poz.',rulesStd:'Pravidla: režim Standard – konvexní zlom {cv} % (tolerance {cvt} %), konkávní {cc} % (tolerance {cct} %)',rulesEx:'Pravidla: režim Expert – konvexní zlom {cv} %, konkávní {cc} %',step:'krok',
      opt:'Kontrola projektu (chyby a upozornění)',ask:'Projekt obsahuje {e}. Přidat do tisku stránku „Kontrola projektu“?',yes:'Ano',no:'Ne',see:'Čísla chyb v řádcích výkazu odpovídají stránce „Kontrola projektu“ (Tisk).'},
    en:{colType:'Type',colText:'Description',title:'Project check',err:'Error',warn:'Warning',ok:'✔ No errors or warnings',okWarn:'✔ No errors · {w}',bad:'⚠ {e} · {w}',e:['error','errors','errors'],w:['warning','warnings','warnings'],
      coll:'Collision: {a} ↔ {b}',unsup:'Baseboard without support: {a}',conn:'The connecting segment no longer fits between the Rondela and the baseboard: {a}',outside:'Outside the work area: {a}',noPrice:'Price missing in the price list: {a}',
      pos:'Pos.',rulesStd:'Rules: Standard mode – convex kink {cv} % (tolerance {cvt} %), concave {cc} % (tolerance {cct} %)',rulesEx:'Rules: Expert mode – convex kink {cv} %, concave {cc} %',step:'step',
      opt:'Project check (errors and warnings)',ask:'The project has {e}. Add the “Project check” page to the print?',yes:'Yes',no:'No',see:'Error numbers in the bill rows refer to the “Project check” page (Print).'},
    de:{colType:'Art',colText:'Beschreibung',title:'Projektprüfung',err:'Fehler',warn:'Warnung',ok:'✔ Keine Fehler und Warnungen',okWarn:'✔ Keine Fehler · {w}',bad:'⚠ {e} · {w}',e:['Fehler','Fehler','Fehler'],w:['Warnung','Warnungen','Warnungen'],
      coll:'Kollision: {a} ↔ {b}',unsup:'Basisplatte ohne Unterstützung: {a}',conn:'Das Anschlusssegment passt nicht mehr zwischen Rondela und Basisplatte: {a}',outside:'Außerhalb der Arbeitsfläche: {a}',noPrice:'Preis fehlt in der Preisliste: {a}',
      pos:'Pos.',rulesStd:'Regeln: Standardmodus – konvexer Knick {cv} % (Toleranz {cvt} %), konkaver {cc} % (Toleranz {cct} %)',rulesEx:'Regeln: Expertenmodus – konvexer Knick {cv} %, konkaver {cc} %',step:'Schritt',
      opt:'Projektprüfung (Fehler und Warnungen)',ask:'Das Projekt enthält {e}. Seite „Projektprüfung“ zum Druck hinzufügen?',yes:'Ja',no:'Nein',see:'Die Fehlernummern in den Zeilen der Stückliste verweisen auf die Seite „Projektprüfung“ (Drucken).'},
    fr:{colType:'Type',colText:'Description',title:'Vérification du projet',err:'Erreur',warn:'Avertissement',ok:'✔ Aucune erreur ni avertissement',okWarn:'✔ Aucune erreur · {w}',bad:'⚠ {e} · {w}',e:['erreur','erreurs','erreurs'],w:['avertissement','avertissements','avertissements'],
      coll:'Collision : {a} ↔ {b}',unsup:'Module de base sans support : {a}',conn:'Le segment de raccordement ne correspond plus entre la Rondela et le module de base : {a}',outside:'Hors de la surface de travail : {a}',noPrice:'Prix manquant dans le tarif : {a}',
      pos:'Pos.',rulesStd:'Règles : mode standard – rupture convexe {cv} % (tolérance {cvt} %), concave {cc} % (tolérance {cct} %)',rulesEx:'Règles : mode expert – rupture convexe {cv} %, concave {cc} %',step:'étape',
      opt:'Vérification du projet (erreurs et avertissements)',ask:'Le projet contient {e}. Ajouter la page « Vérification du projet » à l’impression ?',yes:'Oui',no:'Non',see:'Les numéros d’erreur dans les lignes de la liste renvoient à la page « Vérification du projet » (Imprimer).'}
  };
  function kbCW(){return KB_CHECK_WORDS?(KB_CHECK_WORDS[currentLang]||KB_CHECK_WORDS.cs):null;}
  function kbPlural(n,f){if(currentLang==='cs')return n===1?f[0]:n>=2&&n<=4?f[1]:f[2];return n===1?f[0]:f[1];}
  function kbCountText(n,f){return n+' '+kbPlural(n,f);}
  const kbBoardName=b=>(b.atyp?'atyp':boardCode(b))+' (#'+b.id+')';
  function kbBoardCodes(b){if(b.rondela)return (b.rondela.parts||[]).map(p=>String(p.catalogNumber||''));return b.atyp?[]:[boardCode(b)];}
  // všechny chyby a upozornění projektu; codes = katalogová čísla řádků výkazu, kterých se týkají
  function kbProjectCheck(bill){const w=kbCW(),items=[],seen=new Set();bill=bill||buildPartsBill();
    const add=(level,text,codes)=>{const key=level+'|'+text;if(seen.has(key))return;seen.add(key);items.push({level,text,codes:new Set([...(codes||[])].filter(Boolean).map(c=>String(c).replace(/-RTI$/i,'').toUpperCase()))});};
    try{for(const [a,b] of findPartCollisions())add('err',w.coll.replace('{a}',kbBoardName(a)).replace('{b}',kbBoardName(b)),[...kbBoardCodes(a),...kbBoardCodes(b)]);}catch(e){}
    try{for(const b of findUnsupportedBoards())add('err',w.unsup.replace('{a}',kbBoardName(b)),kbBoardCodes(b));}catch(e){}
    try{for(const b of boards)if(b.connection&&invalidConnectionGroup(b.groupId))add('err',w.conn.replace('{a}',kbBoardName(b)),kbBoardCodes(b));}catch(e){}
    // Kontroly drah (stejné texty jako v panelu Kontroly)
    const segCodes=window.ITrackBridge?.segCodes?ITrackBridge.segCodes():{};
    for(const li of document.querySelectorAll('#dr-checks li.err, #dr-checks li.warn')){const level=li.classList.contains('err')?'err':'warn',text=li.textContent.replace(/\s+/g,' ').trim();if(!text)continue;
      let ids=li.dataset.segs?li.dataset.segs.split(',').map(Number):[...text.matchAll(/#(\d+)/g)].map(m=>+m[1]);let txt=text;
      if(!ids.length&&li.dataset.carry){ids=li.dataset.carry.split(',').filter(Boolean).map(Number);if(ids.length)txt=text+' → '+ids.map(i=>'#'+i+(segCodes[i]?' '+segCodes[i]:'')).join(', ');} // KROK 26: chybný sloupek → díl, který nese
      const codes=ids.map(id=>segCodes[id]).filter(Boolean);
      if(li.dataset.sacol){const b=boards.find(x=>x.id===+li.dataset.sacol);if(b)codes.push(...kbBoardCodes(b));}
      add(level,txt,codes);}
    try{if(area.active)for(const b of boards)if(!isSaCol(b)&&!boardFitsArea(b))add('warn',w.outside.replace('{a}',kbBoardName(b)),kbBoardCodes(b));}catch(e){}
    const cur=languageCurrency();for(const r of bill.rows)if(r['total'+cur]==null)add('warn',w.noPrice.replace('{a}',(r.code||'')+(r.name?' · '+r.name:'')),[r.code]);
    try{const noRti=missingRtiCodes();if(noRti.length)add('warn',RTI_MISSING[currentLang]+noRti.join(', '),noRti);}catch(e){}
    items.sort((a,b)=>(a.level==='err'?0:1)-(b.level==='err'?0:1));items.forEach((it,i)=>it.n=i+1);
    const errors=items.filter(i=>i.level==='err').length,warnings=items.length-errors;
    // čísla chyb pro řádky výkazu (podle katalogového čísla)
    const rowMarks=bill.rows.map(r=>{const c=String(r.code||'').replace(/-RTI$/i,'').toUpperCase();const hit=items.filter(it=>c&&it.codes.has(c));return {nums:hit.map(it=>it.n),err:hit.some(it=>it.level==='err')};});
    return {items,errors,warnings,rowMarks,bill};}
  function kbCheckStatus(chk){const w=kbCW();if(!chk.errors&&!chk.warnings)return w.ok;if(!chk.errors)return w.okWarn.replace('{w}',kbCountText(chk.warnings,w.w));
    return w.bad.replace('{e}',kbCountText(chk.errors,w.e)).replace('{w}',kbCountText(chk.warnings,w.w));}
  function kbCheckRules(){const S=(typeof TrackCore!=='undefined'&&TrackCore.SETTINGS)||{},w=kbCW(),f=v=>String(Math.round((+v||0)*100)/100).replace('.',currentLang==='en'?'.':',');
    if(S.expert)return w.rulesEx.replace('{cv}',f(S.kinkLimit)).replace('{cc}',f(S.kinkLimitConcave??S.kinkLimit));
    const t=S.kinkTol||0;return w.rulesStd.replace('{cv}',f(S.kinkLimit)).replace('{cvt}',f((S.kinkLimit||0)+t)).replace('{cc}',f(S.kinkLimitConcave)).replace('{cct}',f((S.kinkLimitConcave||0)+t));}
  function kbStepText(){const m=document.title.match(/krok\s*(\d+)/i);return m?'I-Track · '+kbCW().step+' '+m[1]:'I-Track';}
  // stránka „Kontrola projektu“ pro tisk
  function kbPrintCheckPage(chk){const w=kbCW(),page=document.createElement('section');page.className='kbp-page kbp-check';
    const h1=document.createElement('h1');h1.textContent=w.title+' · '+(projectName.trim()||tr('untitledProject'));
    const meta=document.createElement('div');meta.className='kbp-meta';meta.textContent=kbStepText()+' · '+new Date().toLocaleString({cs:'cs-CZ',en:'en-GB',de:'de-DE',fr:'fr-FR'}[currentLang]||'cs-CZ')+' · '+kbCheckRules();
    const st=document.createElement('div');st.className='kbp-status '+(chk.errors?'bad':'ok');st.textContent=kbCheckStatus(chk);page.append(h1,meta,st);
    if(chk.items.length){const t=document.createElement('table'),hd=document.createElement('thead'),hr=document.createElement('tr');
      for(const [txt,cls] of [['#','num'],[w.colType,''],[w.colText,''],[w.pos,'']]){const th=document.createElement('th');th.textContent=txt;if(cls)th.className=cls;hr.append(th);}hd.append(hr);
      const tb=document.createElement('tbody');
      for(const it of chk.items){const tr=document.createElement('tr');tr.className=it.level==='err'?'kbp-bad':'kbp-warnrow';
        const pos=chk.bill.rows.map((r,i)=>it.codes.has(String(r.code||'').replace(/-RTI$/i,'').toUpperCase())?i+1:null).filter(Boolean);
        for(const [v,cls] of [[String(it.n),'num'],[it.level==='err'?w.err:w.warn,''],[it.text,''],[pos.join(', '),'']]){const td=document.createElement('td');td.textContent=v;if(cls)td.className=cls;tr.append(td);}tb.append(tr);}
      t.append(hd,tb);page.append(t);}
    return page;}
  // otázka před tiskem, když projekt obsahuje chyby a stránka Kontrola projektu není zaškrtnutá
  function kbAskCheckPage(n,cb){const w=kbCW();let d=document.getElementById('kbCheckAsk');if(!d){d=document.createElement('dialog');d.id='kbCheckAsk';
      d.innerHTML='<div style="padding:16px 18px;max-width:420px"><p id="kbcaText" style="margin:0 0 14px;font-weight:600"></p><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" id="kbcaYes" class="it-primary"></button><button type="button" id="kbcaNo"></button></div></div>';document.body.append(d);}
    d.querySelector('#kbcaText').textContent=w.ask.replace('{e}',kbCountText(n,w.e));d.querySelector('#kbcaYes').textContent=w.yes;d.querySelector('#kbcaNo').textContent=w.no;
    d.querySelector('#kbcaYes').onclick=()=>{d.close();cb(true);};d.querySelector('#kbcaNo').onclick=()=>{d.close();cb(false);};d.showModal();}
  const measureTool=document.getElementById("measureZBtn");measureTool.removeAttribute("style");{const sep=document.createElement("span");sep.className="tb-sep";document.querySelector(".toolbar-left").append(sep,measureTool,document.getElementById("measureXYBtn"));}
  oldEditSections.forEach(section=>{section.hidden=true;section.style.display="none";});
  const baseZTooltips={
    cs:'Základová úroveň Z: nastavuje výšku spodní plochy objektu. Pozor: Při výběru více objektů se všechny přesunou na stejnou zadanou základovou úroveň!',
    en:'Base level Z: sets the elevation of the object’s bottom surface. Warning: With multiple objects selected, all of them are moved to the same specified base level!',
    de:'Basishöhe Z: legt die Höhe der Unterseite des Objekts fest. Achtung: Sind mehrere Objekte ausgewählt, werden alle auf dieselbe eingegebene Basishöhe verschoben!',
    fr:'Niveau de base Z : définit la hauteur de la face inférieure de l’objet. Attention : si plusieurs objets sont sélectionnés, ils seront tous déplacés au même niveau de base indiqué !'
  };
  function syncEditTools(){
    toolsBindings.forEach(({original,button,labelId,toggle})=>{const label=labelId?document.getElementById(labelId)?.textContent:original.textContent;button.title=label||"";button.setAttribute("aria-label",label||"");button.disabled=original.disabled||(original.id==="resetColor"&&selectedIds.size===0);if(toggle)button.setAttribute("aria-pressed",String(original.checked));});
    document.getElementById("gridStep").title=document.getElementById("lblGridStep").textContent;document.getElementById("objectLayer").title=tr("layerLabel");document.getElementById("objectLayer").setAttribute("aria-label",tr("layerLabel"));const zHelp=baseZTooltips[currentLang]||baseZTooltips.cs;
    baseZGroup.title=zHelp;
    for(const element of [zIcon,zLetter,document.getElementById("objectZ"),zUnit])element.title=zHelp;
    document.getElementById("objectZ").setAttribute("aria-label",zHelp);
  }
  const viewButtons=document.querySelector(".view-buttons"),topLeft=document.querySelector(".toolbar-left");
  function arrangeToolRows(){
    const children=[...topLeft.children].filter(node=>getComputedStyle(node).display!=="none");const naturalWidth=children.reduce((sum,node)=>sum+node.getBoundingClientRect().width,0)+Math.max(0,children.length-1)*6;
    const wrapped=naturalWidth+viewButtons.getBoundingClientRect().width+32>topToolbar.clientWidth;
    /* Tlačítko 3D a stavové údaje zůstávají vždy vpravo v horní liště. */void wrapped;
  }
  new ResizeObserver(arrangeToolRows).observe(topToolbar);
  oldEditSections.forEach(section=>new MutationObserver(syncEditTools).observe(section,{subtree:true,childList:true,characterData:true,attributes:true}));
  syncEditTools();arrangeToolRows();
  // start


  let connectionWarningUntil=0,connectionWarningMessage="",connectionWarningTimer;
  function connectionWarning(text){connectionWarningMessage=text;connectionWarningUntil=Date.now()+NASTAVENI.dobaVarovaniMs;clearTimeout(connectionWarningTimer);updateWarning();connectionWarningTimer=setTimeout(()=>{connectionWarningUntil=0;updateWarning();},NASTAVENI.dobaVarovaniMs);}
  const CONNECTION_ERRORS={
    cs:{angle:"Úhel napojení {angle}° překračuje povolených {max}°.",edge:"Osa výjezdu a obě boční hrany neprotínají celou vybranou hranu základní desky ve směru výjezdu.",forced:"S vybraným rovným segmentem nelze v této poloze sestavit propojení. Zvolte jiný díl nebo upravte polohu Rondely.",standard:"V této poloze není možné propojení ze standardních délek rovných segmentů.",info:"Rondela: {scale}; šířka {width} cm; tloušťka {thickness} cm.",noSegments:"Databáze neobsahuje žádný díl typu „ostatni-napojovaci“. Zkontrolujte označení ve sloupci typ a znovu načtěte CSV.",scales:"Nalezené sortimenty napojovacích segmentů: {list}.",sameScale:"Napojovací segmenty stejného sortimentu: {list}. Požadována shoda šířky a tloušťky (tolerance 1 mm)."},
    en:{angle:"The connection angle of {angle}° exceeds the permitted {max}°.",edge:"The exit axis and both side edges do not cross the entire selected baseboard edge in the exit direction.",forced:"The selected straight segment cannot form a connection in this position. Choose another part or adjust the Rondela position.",standard:"No connection from standard straight-segment lengths is possible in this position.",info:"Rondela: {scale}; width {width} cm; thickness {thickness} cm.",noSegments:"The database contains no part of type “ostatni-napojovaci”. Check the typ column and reload the CSV.",scales:"Connecting-segment ranges found: {list}.",sameScale:"Connecting segments of the same range: {list}. Width and thickness must match (tolerance 1 mm)."},
    de:{angle:"Der Anschlusswinkel von {angle}° überschreitet die zulässigen {max}°.",edge:"Die Ausfahrtachse und beide Seitenkanten schneiden die gewählte Basisplattenkante in Ausfahrtrichtung nicht vollständig.",forced:"Mit dem gewählten Gerade-Segment ist in dieser Position kein Anschluss möglich. Wählen Sie ein anderes Teil oder verschieben Sie die Rondela.",standard:"In dieser Position ist kein Anschluss aus Standardlängen der Gerade-Segmente möglich.",info:"Rondela: {scale}; Breite {width} cm; Dicke {thickness} cm.",noSegments:"Die Datenbank enthält kein Teil vom Typ „ostatni-napojovaci“. Prüfen Sie die Spalte typ und laden Sie die CSV-Datei erneut.",scales:"Gefundene Spuren der Anschlusssegmente: {list}.",sameScale:"Anschlusssegmente derselben Spur: {list}. Breite und Dicke müssen übereinstimmen (Toleranz 1 mm)."},
    fr:{angle:"L’angle de raccordement de {angle}° dépasse les {max}° autorisés.",edge:"L’axe de sortie et les deux bords latéraux ne croisent pas entièrement le bord choisi du module de base dans le sens de sortie.",forced:"Le segment droit choisi ne permet pas de raccordement dans cette position. Choisissez une autre pièce ou déplacez la Rondela.",standard:"Aucun raccordement avec des longueurs standard de segments droits n’est possible dans cette position.",info:"Rondela : {scale} ; largeur {width} cm ; épaisseur {thickness} cm.",noSegments:"La base ne contient aucune pièce de type « ostatni-napojovaci ». Vérifiez la colonne typ et rechargez le CSV.",scales:"Gammes de segments de raccordement trouvées : {list}.",sameScale:"Segments de raccordement de la même gamme : {list}. Largeur et épaisseur doivent correspondre (tolérance 1 mm)."}
  };
  function connectionErrorText(key,values={}){return ((CONNECTION_ERRORS[currentLang]||CONNECTION_ERRORS.cs)[key]).replace(/\{(\w+)\}/g,(m,k)=>String(values[k]??m));}
  function connectionWords(){return {
    cs:['Napojit Rondelu','Vyberte objekt pro napojení Rondely.','Rondelu nelze napojit','Výšky nesouhlasí. Šikmé napojení zatím není podporováno.','Chybí měřítko Rondely. Importujte ji znovu původním souborem.','V databázi není kompatibilní napojovací segment.','Potřebná délka',"atyp – napojení Rondely na základní desku vyžaduje vložení dalšího dílu mezi napojovací segment a Rondelu.",'Segment zkraťte o','Segment nedostačuje. Doplňte prodloužení délky','Napojení','Vložit','Zavřít','Napojení po změně polohy neodpovídá. Ověřte je nebo vytvořte znovu.','Vyberte odemčenou konstrukční vrstvu.','Napojovací segment','Katalogová délka'],
    en:['Connect Rondela',"Select the baseboard to connect to the Rondela.",'Rondela cannot be connected','Heights differ. Sloping connections are not supported yet.','Rondela scale is missing. Import the original file again.','No compatible connecting segment in the database.','Required length',"custom – connecting the Rondela to the baseboard requires an additional part between the connecting segment and the Rondela.",'Shorten the segment by','Segment is too short. Add an extension of','Connection','Insert','Close','Connection no longer fits after movement. Check or recreate it.','Select an unlocked construction layer.','Connecting segment','Catalog length'],
    de:['Rondela anschließen',"Wählen Sie die Basisplatte für den Rondela-Anschluss aus.",'Rondela kann nicht angeschlossen werden','Höhen stimmen nicht überein. Geneigte Anschlüsse werden noch nicht unterstützt.','Spur der Rondela fehlt. Importieren Sie die Originaldatei erneut.','Kein passendes Anschlussegment in der Datenbank.','Benötigte Länge',"Sonderteil – für den Anschluss der Rondela an die Basisplatte ist ein weiteres Teil zwischen Anschlusssegment und Rondela erforderlich.",'Segment kürzen um','Segment zu kurz. Verlängerung ergänzen mit','Anschluss','Einfügen','Schließen','Anschluss passt nach dem Verschieben nicht mehr. Prüfen oder neu erstellen.','Wählen Sie eine entsperrte Konstruktionsebene.','Anschlussegment','Kataloglänge'],
    fr:['Raccorder la Rondela','Sélectionnez le module de base à raccorder à la Rondela.','La Rondela ne peut pas être raccordée','Les hauteurs diffèrent. Les raccordements inclinés ne sont pas encore pris en charge.','L’échelle de la Rondela manque. Importez à nouveau le fichier original.','Aucun segment de raccordement compatible dans la base.','Longueur nécessaire','pièce spéciale – prolongement du segment de raccordement','Raccourcir le segment de','Segment trop court. Ajouter un prolongement de','Raccordement','Insérer','Fermer','Le raccordement ne convient plus après déplacement. Vérifiez-le ou recréez-le.','Choisissez un calque de construction déverrouillé.','Segment de raccordement','Longueur du catalogue']
  }[currentLang];}
  // Absolute whole-degree angle of the selected Rondela, positioned before Connect.
  const rondelaAngle=document.createElement('input');rondelaAngle.type='number';rondelaAngle.min='0';rondelaAngle.max='359';rondelaAngle.step='1';rondelaAngle.inputMode='numeric';rondelaAngle.hidden=true;
  
  rondelaAngle.title=staticLabel("angle");rondelaAngle.setAttribute('aria-label',staticLabel("angleAria"));
  swapPanel.append(rondelaAngle);
  const commitRondelaAngle=()=>{const b=primaryBoard();if(!b?.rondela||layerOf(b).locked)return;const raw=rondelaAngle.value.trim();const desired=Number(raw);if(!/^\d+$/.test(raw)||!Number.isInteger(desired)||desired<0||desired>359){rondelaAngle.value=String(((Math.round((b.rot||0)+(b.rondela.importAngle||0))%360)+360)%360);return;}
    const base=b.rondela.importAngle||0;const next=((desired-base)%360+360)%360;if(next===((b.rot%360)+360)%360)return;
    saveForUndo();b.rot=next;render();};
  rondelaAngle.addEventListener('change',commitRondelaAngle);
  rondelaAngle.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();rondelaAngle.blur();}else if(e.key==='Escape'){e.preventDefault();const b=primaryBoard();if(b)rondelaAngle.value=String(((b.rot||0)+(b.rondela.importAngle||0))%360);rondelaAngle.blur();}});
  // Mirror the complete imported Rondela geometry, including entry and exit
  // coordinates and all Z values. Reflect about its mounting-circle centre.
  const rondelaHandButton=document.createElement('button');
  rondelaHandButton.type='button';rondelaHandButton.style.cssText=iconButtonStyle;
  rondelaHandButton.innerHTML='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 21C8.5 13 8.5 8 3 3M15.5 21C15.5 13 15.5 8 21 3M8.5 3H3V8M15.5 3H21V8"/></svg>';
  swapPanel.append(rondelaHandButton);
  const rondelaHandLabels={cs:'Změnit smysl stoupání Rondely',en:'Reverse Rondela climbing direction',de:'Steigungsrichtung der Rondela umkehren',fr:'Inverser le sens de montée de la Rondela'};
  rondelaHandButton.onclick=()=>{
    const b=primaryBoard();if(!b?.rondela||layerOf(b).locked)return;
    const dependent=boards.some(p=>p.id!==b.id&&(p.connection?.rondelaId===b.id||p.straightConnection?.rondelaId===b.id||p.freeRondelaSegment?.rondelaId===b.id));
    if(dependent){showToast(({cs:'Rondela již má napojovací segmenty. Nejprve je odstraňte a poté změňte smysl stoupání.',en:'Rondela has connected segments. Remove them before reversing its climb.',de:'Die Rondela hat Anschlusssegmente. Entfernen Sie diese vor dem Richtungswechsel.',fr:'La Rondela possède des segments de raccordement. Supprimez-les avant de changer le sens.'})[currentLang],5000);return;}
    saveForUndo();const m=b.rondela,cx=Number.isFinite(m.circle?.x)?m.circle.x:m.width/2;
    const flip=p=>[2*cx-p[0],p[1],p[2]];
    for(const key of ['faces','tops'])if(Array.isArray(m[key]))m[key]=m[key].map(f=>({...f,p:f.p.map(flip).reverse()}));
    for(const key of ['exit','entrance'])if(Array.isArray(m[key]))m[key]=m[key].map(flip);
    if(Array.isArray(m.edges))m.edges=m.edges.map(e=>Array.isArray(e)?e.map(flip):e);
    m.hand=(m.hand===-1?1:-1);render();
  };
  const connectButton=document.createElement('button');connectButton.style.cssText=iconButtonStyle;connectButton.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7h6v10H3zM15 7h6v10h-6zM9 12h6M11 9l3 3-3 3"/></svg>';swapPanel.append(connectButton);connectButton.hidden=true;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&connectionSource){connectionSource=null;connectionTargetId=null;connectionLevelTop=null;render();}});
  let connectionSource=null,connectionDialog=null,connectionDraft=null,connectionMode='automatic',connectionTargetId=null,connectionLevelTop=null;
  const scaleKey=s=>String(s||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'').replace(/^ho$/,'h0');
  function validSegment(b){return Array.isArray(b.segmentPoints)&&b.segmentPoints.length===4&&b.segmentPoints.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))&&Number.isFinite(b.segmentBaseW)&&b.segmentBaseW>0&&Number.isFinite(b.segmentBaseH)&&b.segmentBaseH>0;}
  function segmentPolygon(b){const a=(b.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return b.segmentPoints.map(([x,y])=>[b.x+b.w/2+(x-b.segmentBaseW/2)*c-(y-b.segmentBaseH/2)*s,b.y+b.h/2+(x-b.segmentBaseW/2)*s+(y-b.segmentBaseH/2)*c]);}
  function exitGeometry(b){const m=b.rondela;if(!m)return null;let edge=m.exit;
    const f=m.tops.filter(f=>f.color?.every((n,i)=>Math.abs(n-[199,221,176][i])<.01)).sort((a,b)=>b.p.reduce((n,p)=>n+p[2],0)/b.p.length-a.p.reduce((n,p)=>n+p[2],0)/a.p.length)[0];if(!f)return null;
    if(!edge)edge=f.p.filter(p=>Math.abs(p[2]-Math.max(...f.p.map(q=>q[2])))<1e-5);if(edge.length!==2)return null;
    const localCenter=edge[0].map((n,i)=>(n+edge[1][i])/2),start=f.p.filter(p=>!edge.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<1e-5)),startCenter=start[0].map((n,i)=>(n+start[1][i])/2);
    const a=rondelaPoint(b,edge[0]),z=rondelaPoint(b,edge[1]),center=a.map((n,i)=>(n+z[i])/2),q=rondelaPoint(b,startCenter),length=Math.hypot(center[0]-q[0],center[1]-q[1]),width=Math.hypot(a[0]-z[0],a[1]-z[1]);
    return {edge:[a,z],center,u:[(center[0]-q[0])/length,(center[1]-q[1])/length],v:[(z[0]-a[0])/width,(z[1]-a[1])/width],width,thickness:m.thickness,scale:m.scale||''};
  }
  // Průsečík každé ze dvou bočních hran výjezdu s JEDNOU hranou desky.
  // Pro parametr hrany platí s = cross(p-origin, u) / cross(u, q-p) (kladné znaménko).
  // Obě hrany zůstávají rovnoběžné s osou výjezdu Rondely.
  function measureConnection(r,b,selectedEdgeIndex=null,levelTop=null){
    const e=exitGeometry(r);
    if(!e||!b||b.category!=='deska')throw Error(connectionWords()[2]);
    const poly=boardPolygonPoints(b), cross=(a,z)=>a[0]*z[1]-a[1]*z[0];
    const candidates=[];
    for(let i=0;i<poly.length;i++){
      if(selectedEdgeIndex!==null&&i!==selectedEdgeIndex)continue;
      const p=poly[i],q=poly[(i+1)%poly.length],edge=[q[0]-p[0],q[1]-p[1]];
      const det=cross(e.u,edge);
      if(Math.abs(det)<1e-7)continue;
      const edgeLength=Math.hypot(...edge), angleDeg=Math.asin(Math.min(1,Math.abs((e.u[0]*edge[0]+e.u[1]*edge[1])/edgeLength)))*180/Math.PI;
      if(selectedEdgeIndex!==null&&angleDeg>NASTAVENI.maxUhelAutomatickehoNapojeni+0.000001)throw Error(connectionErrorText('angle',{angle:angleDeg.toFixed(1).replace('.',currentLang==='en'?'.':','),max:NASTAVENI.maxUhelAutomatickehoNapojeni}));
      const distances=[],edgePositions=[];
      for(const sign of [-1,1]){
        const origin=[e.center[0]+sign*e.v[0]*e.width/2,e.center[1]+sign*e.v[1]*e.width/2];
        const delta=[p[0]-origin[0],p[1]-origin[1]];
        distances.push(cross(delta,edge)/det);
        edgePositions.push(cross(delta,e.u)/det);
      }
      if(distances.some(t=>!Number.isFinite(t)||t<=.1)||edgePositions.some(t=>t<-.0001||t>1.0001))continue;
      // Hrana desky musí být první dosaženou hranicí pro oba boky segmentu.
      const mid=[(distances[0]+distances[1])/2],distanceMid=mid[0];
      const originMid=[e.center[0]+e.u[0]*(distanceMid-0.5),e.center[1]+e.u[1]*(distanceMid-0.5)];
      const max=Math.max(...distances),min=Math.min(...distances);
      candidates.push({sideLengths:distances,length:max,shortLength:min,centerLength:distanceMid,edgeIndex:i,angleDeg,edge:[p,q],probe:originMid});
    }
    candidates.sort((a,b)=>a.centerLength-b.centerLength);
    const near=candidates[0];if(!near)throw Error(selectedEdgeIndex!==null?connectionErrorText('edge'):connectionWords()[2]);
    const top=Number.isFinite(levelTop)?levelTop:(b.z||0)+b.t;if(Math.abs(top-e.center[2])>1)throw Error(connectionWords()[3]);
    return {...e,...near,levelTop:Number.isFinite(levelTop)?levelTop:null,board:b,rondela:r,angled:Math.abs(near.sideLengths[0]-near.sideLengths[1])>0.1};
  }
  function connectionMatches(d,m){return d.subtype==='napojovaci'&&!!scaleKey(m.scale)&&scaleKey(d.sortiment)===scaleKey(m.scale)&&Math.abs(d.h-m.width)<=1&&Math.abs(d.t-m.thickness)<=1;}
  function connectionDiagnosis(m){
    const all=Object.values(defs),segments=all.filter(d=>d.subtype==='napojovaci'),sameScale=segments.filter(d=>scaleKey(d.sortiment)===scaleKey(m.scale));
    const format=d=>`${d.code} (${d.sortiment||'–'}; ${cm(d.w)} × ${cm(d.h)} × ${cm(d.t)} cm)`;
    const info=connectionErrorText('info',{scale:m.scale,width:cm(m.width),thickness:cm(m.thickness)});
    if(!segments.length)return info+' '+connectionErrorText('noSegments');
    if(!sameScale.length)return info+' '+connectionErrorText('scales',{list:[...new Set(segments.map(d=>d.sortiment||'–'))].join(', ')});
    return info+' '+connectionErrorText('sameScale',{list:sameScale.slice(0,12).map(format).join('; ')+(sameScale.length>12?' …':'')});
  }
  const MIN_CONNECTION_LENGTH=NASTAVENI.minimalniKratsiHranaMm; // mm – pouze výrobní varování, nikdy neblokuje vytvoření spojení
  function shortEdgeWarning(sideLength){
    if(sideLength>=MIN_CONNECTION_LENGTH-0.1)return '';
    const translations={
      cs: `U napojovacího segmentu nebude zachována minimální délka kratší boční hrany ${MIN_CONNECTION_LENGTH}mm stanovená výrobcem. Doporučení: posunout Rondelu dále od hrany základní desky.`,
      en: `The connecting segment will not meet the manufacturer’s minimum shorter side edge length of ${MIN_CONNECTION_LENGTH} mm. Recommendation: move the Rondela farther from the baseboard edge.`,
      de: `Beim Anschlusssegment wird die vom Hersteller festgelegte Mindestlänge der kürzeren Seitenkante von ${MIN_CONNECTION_LENGTH} mm nicht eingehalten. Empfehlung: Rondela weiter von der Basisplattenkante entfernen.`,
      fr: `Le segment de raccordement ne respecte pas la longueur minimale de ${MIN_CONNECTION_LENGTH} mm du côté le plus court fixée par le fabricant. Recommandation : éloigner la Rondela du bord du module de base.`
    };
    return translations[currentLang]||translations.cs;
  }
  function shortEdgeReportWarning(sideLength){
    if(sideLength>=MIN_CONNECTION_LENGTH-0.1)return '';
    return {cs: `Nedodržena min. délka kratší boční hrany ${MIN_CONNECTION_LENGTH}mm stanovená výrobcem.`,en: `Manufacturer’s minimum shorter side edge length of ${MIN_CONNECTION_LENGTH} mm not met.`,de: `Hersteller-Mindestlänge von ${MIN_CONNECTION_LENGTH} mm an der kürzeren Seitenkante nicht eingehalten.`,fr: `Longueur minimale de ${MIN_CONNECTION_LENGTH} mm du bord latéral le plus court non respectée.`}[currentLang];
  }
  function straightMatches(m){return Object.values(defs).filter(d=>d.zobrazit!==false&&d.subtype==='segment_rov'&&d.shape==='rect'&&scaleKey(d.sortiment)===scaleKey(m.scale)&&Math.abs(d.h-m.width)<=1&&Math.abs(d.t-m.thickness)<=1).sort((a,b)=>b.w-a.w);}
  function shortestStraightCatalogLength(m){
    const lengths=straightMatches(m).map(p=>p.w).filter(v=>Number.isFinite(v)&&v>0);
    return lengths.length?Math.min(...lengths):null;
  }
  function needsShortStraightWarning(actual,catalog,minimum){
    // Standard catalogue parts are never "too short"; only a genuinely cut part
    // below the shortest compatible catalogue length needs a manufacturing warning.
    return Number.isFinite(minimum)&&catalog-actual>0.1&&actual<minimum-0.1;
  }
  function shortStraightWarning(){
    return ({cs:'Na propojení napojovacího segmentu a Rondely vychází příliš krátký segment. Doporučujeme změnit umístění Rondely, nebo propojení řešit jiným vhodným způsobem, například příložkou ze spodní strany dílů (to ale není systémové řešení!).',en:'A segment connecting the Rondela to the connecting segment is too short. We recommend moving the Rondela or using another suitable method, such as an underside joining plate (not a standard system solution).',de:'Für die Verbindung zwischen Anschlusssegment und Rondela ergibt sich ein zu kurzes Segment. Wir empfehlen, die Rondela zu versetzen oder eine andere geeignete Lösung, etwa eine unterseitige Verbindungsplatte, zu verwenden (keine Systemlösung!).',fr:"Un segment de raccordement entre la Rondela et le segment de connexion est trop court. Déplacez la Rondela ou utilisez une autre solution, par exemple un module de base de liaison en dessous (hors système standard)."}[currentLang]);}
  // Dynamic programming over exact catalogue lengths (rounded to 1 mm).
  // Only one straight piece may be cut; unmodified parts remain catalogue-length.
  function chooseStraightLayout(m,d,forcedCode=null,wholeOnly=false,allowAutomaticCut=true){
    const items=straightMatches(m),required=m.length,scale=1;
    const maxWhole=Math.max(0,required), maxSteps=24;
    // Construction rule: at most two pieces of the shortest compatible
    // catalogue length may occur in an automatically assembled connection.
    const shortest=items.length?Math.min(...items.map(p=>p.w)):Infinity;
    const shortestCount=parts=>parts.reduce((n,p)=>n+(Math.abs(p.w-shortest)<0.1?1:0),0);
    const allowed=parts=>shortestCount(parts)<=2;
    // For equal counts, prefer the longest available catalogue pieces first.
    const longFirst=(a,b)=>{
      const aa=a.map(p=>p.w).sort((x,y)=>y-x),bb=b.map(p=>p.w).sort((x,y)=>y-x);
      for(let i=0;i<Math.min(aa.length,bb.length);i++)if(Math.abs(aa[i]-bb[i])>0.1)return bb[i]-aa[i];
      return 0;
    };
    const better=(a,b)=>!b||a.length<b.length||(a.length===b.length&&(longFirst(a,b)<0||(longFirst(a,b)===0&&shortestCount(a)<shortestCount(b))));
    let states=new Map([[0,[]]]);
    for(let depth=0;depth<maxSteps;depth++){
      const additions=new Map();
      for(const [key,parts] of states)for(const item of items){
        if(!allowed([...parts,item]))continue;
        const next=key+Math.round(item.w/scale);
        if(next*scale>maxWhole+.01||next===key)continue;
        const prev=states.get(next)||additions.get(next);
        if(better([...parts,item],prev))additions.set(next,[...parts,item]);
      }
      if(!additions.size)break;
      for(const [key,parts] of additions){const prev=states.get(key);if(better(parts,prev))states.set(key,parts);}
      // Keep a bounded set, favor combinations close to target and few pieces.
      if(states.size>4500)states=new Map([...states].sort((a,b)=>Math.abs(required-b[0]*scale)-Math.abs(required-a[0]*scale)||a[1].length-b[1].length).slice(-4500));
    }
    const candidates=[];
    for(const [sumKey,whole] of states){
      const sum=whole.reduce((n,p)=>n+p.w,0),remaining=required-sum;
      // Automatic proposal: catalogue lengths of ALL segment_rov parts are mandatory.
      // Only the connecting piece (ostatninapojovaci) can be shortened here.
      if(!forcedCode){
        const sides=m.sideLengths.map(t=>t-sum);
        const longest=Math.max(...sides),shortest=Math.min(...sides);
        if(longest>0.1&&longest<=d.w+.01&&shortest>0.1){
          candidates.push({straight:whole.map(p=>({product:p,length:p.w})),extensionLength:sum,segmentLength:longest,segmentOffset:sum,sideLengths:sides,shortLength:shortest,cutCount:longest<d.w-.1?1:0,trim:Math.max(0,d.w-longest),critical:false});
        }
      }
      // Fall back to cutting ONE straight catalogue piece, only if no exact
      // catalogue-only solution exists (the selection happens below).
      // The manual choice restricts which catalogue part can be trimmed.
      if(!wholeOnly && remaining>d.w+.01){
        const extra=remaining-d.w;
        for(const item of items){
          if(item.w+0.01<extra || (forcedCode&&item.code!==forcedCode))continue;
          const sideLengths=m.sideLengths.map(t=>t-sum-extra);
          if(Math.min(...sideLengths)<=0.1)continue;
          if(!allowed([...whole,item]))continue;
          const cutAmount=item.w-extra;
          const straight=[...whole.map(p=>({product:p,length:p.w})),{product:item,length:extra}];
          const offset=sum+extra;
          candidates.push({straight,extensionLength:offset,segmentLength:Math.max(...sideLengths),segmentOffset:offset,sideLengths,shortLength:Math.min(...sideLengths),cutCount:cutAmount>.1?1:0,trim:Math.max(0,cutAmount),critical:needsShortStraightWarning(extra,item.w,shortestStraightCatalogLength(m)),straightCut:cutAmount>.1});
        }
      }
    }
    // In automatic mode prefer ALL unmodified straight segments; never rank
    // a cut straight segment against a feasible catalogue-only assembly.
    // Optimization requests can explicitly suppress the fallback.
    if(!forcedCode){
      const standard=candidates.filter(c=>!c.straightCut);
      if(standard.length)candidates.splice(0,candidates.length,...standard);
      else if(!allowAutomaticCut)candidates.length=0;
    }
    if(!candidates.length){
      if(forcedCode)throw Error(connectionErrorText('forced'));
      if(items.length)throw Error(connectionErrorText('standard'));
      // Legacy fallback only when the catalogue contains NO compatible straight parts.
      const offset=Math.max(0,required-d.w);
      return {straight:[],extensionLength:offset,segmentLength:Math.max(...m.sideLengths.map(t=>t-offset)),segmentOffset:offset,sideLengths:m.sideLengths.map(t=>t-offset),shortLength:Math.min(...m.sideLengths.map(t=>t-offset)),legacyMissing:offset>1};
    }
    // Rank practical assemblies before exact fitting of the connecting part.
    // A chain of many short catalogue pieces must not win just because it
    // saves a few millimetres of shortening the connecting segment.
    // Catalogue-only candidates have already been preferred above.
    const shortestCatalog=items.length?Math.min(...items.map(p=>p.w)):Infinity;
    const shortestUsed=c=>c.straight.reduce((n,p)=>n+(Math.abs(p.product.w-shortestCatalog)<0.1?1:0),0);
    // Prefer fewer pieces, then try longer catalogue pieces before shorter ones.
    // For equally practical combinations, allow the greatest feasible shortening
    // of the connecting piece instead of filling the gap with tiny straights.
    const longestFirst=(a,b)=>{
      const aa=a.straight.map(p=>p.product.w).sort((x,y)=>y-x);
      const bb=b.straight.map(p=>p.product.w).sort((x,y)=>y-x);
      for(let i=0;i<Math.min(aa.length,bb.length);i++)if(Math.abs(aa[i]-bb[i])>0.1)return bb[i]-aa[i];
      return 0;
    };
    candidates.sort((a,b)=>Number(a.critical)-Number(b.critical)||Number(a.shortLength<=0)-Number(b.shortLength<=0)||a.cutCount-b.cutCount||a.straight.length-b.straight.length||longestFirst(a,b)||shortestUsed(a)-shortestUsed(b)||b.trim-a.trim||b.shortLength-a.shortLength);
    return candidates[0];
  }
  function connectionLayout(m,d,forcedCode=null,allowAutomaticCut=true){
    const layout=chooseStraightLayout(m,d,forcedCode,false,allowAutomaticCut);
    return {...layout,minimumWarning:shortEdgeWarning(layout.shortLength),straightWarning:layout.straight.filter(p=>needsShortStraightWarning(p.length,p.product.w,shortestStraightCatalogLength(m))).map(()=>shortStraightWarning()).filter(Boolean).join('\n')};
  }
  function translatedRondela(r,u,delta){
    return {...r,x:r.x-u[0]*delta,y:r.y-u[1]*delta};
  }
  function optimizeConnection(m,d){
    const items=straightMatches(m).filter(p=>p.w>0);
    if(!items.length)return null;
    const maxShift=Math.min(...items.map(p=>p.w));
    const shortest=Math.min(...items.map(p=>p.w));
    const shortCount=parts=>parts.reduce((n,p)=>n+(Math.abs(p.w-shortest)<0.1?1:0),0);
    const maxSum=m.length+maxShift+20;
    const states=new Map([[0,[]]]);
    // Search all useful catalogue-only sums; no standard straight piece may be cut.
    for(let n=0;n<18;n++){
      const additions=new Map();
      for(const [key,parts] of states)for(const item of items){
        if(shortCount([...parts,item])>2)continue;
        const next=key+Math.round(item.w);
        if(next<=key||next>maxSum+.01)continue;
        const prev=states.get(next)||additions.get(next);
        if(!prev||prev.length>parts.length+1||(prev.length===parts.length+1&&shortCount(prev)>shortCount([...parts,item])))additions.set(next,[...parts,item]);
      }
      if(!additions.size)break;
      for(const [key,p] of additions)if(!states.has(key)||states.get(key).length>p.length||(states.get(key).length===p.length&&shortCount(states.get(key))>shortCount(p)))states.set(key,p);
      if(states.size>6000)break;
    }
    let best=null;
    for(const [sum,parts] of states){
      const minSide=Math.min(...m.sideLengths),maxSide=Math.max(...m.sideLengths);
      // Connecting part must remain positive at its shorter edge, and must not exceed catalogue length.
      const low=sum+0.2-minSide, high=sum+d.w-maxSide;
      if(low>high+0.01)continue;
      const delta=Math.max(low,Math.min(high,0));
      if(Math.abs(delta)>maxShift+.01)continue;
      const sideLengths=m.sideLengths.map(v=>v+delta-sum);
      if(Math.min(...sideLengths)<=.1)continue;
      const layout={straight:parts.map(product=>({product,length:product.w})),extensionLength:sum,segmentLength:Math.max(...sideLengths),segmentOffset:sum,sideLengths,shortLength:Math.min(...sideLengths),cutCount:d.w-Math.max(...sideLengths)>.1?1:0,trim:Math.max(0,d.w-Math.max(...sideLengths)),critical:false};
      const candidate={delta,layout};
      const preferLonger=()=>{
        const a=parts.map(p=>p.w).sort((x,y)=>y-x);
        const b=best.layout.straight.map(p=>p.product.w).sort((x,y)=>y-x);
        for(let i=0;i<Math.min(a.length,b.length);i++)if(Math.abs(a[i]-b[i])>.1)return a[i]>b[i];
        return layout.trim>best.layout.trim+.1;
      };
      if(!best||Math.abs(delta)<Math.abs(best.delta)-.01||(Math.abs(Math.abs(delta)-Math.abs(best.delta))<=.01&&(parts.length<best.layout.straight.length||(parts.length===best.layout.straight.length&&preferLonger()))))best=candidate;
    }
    if(!best)return null;
    const moved=translatedRondela(m.rondela,m.u,best.delta);
    try{const measured=measureConnection(moved,m.board,m.edgeIndex,m.levelTop);
      const layout={...best.layout,minimumWarning:shortEdgeWarning(best.layout.shortLength),straightWarning:''};
      return {...best,m:measured,layout,rondela:moved};
    }catch{return null;}
  }
  function lengthNote(actual,catalog){const w=connectionWords(),difference=catalog-actual;return difference>.1?w[8]+' '+cm(difference)+' cm.':difference<-.1?w[9]+' '+cm(-difference)+' cm.':'';}
  function connectionUi(){return ({
    cs:{longer:'delší hrana',angle:'úhel',straightChoice:'Rovný segment pro doplnění / případné zkrácení',optimization:'Optimalizovat polohu Rondely podle katalogových délek rovných segmentů',automatic:'Automaticky – přednostně standardní rovné segmenty',straights:'Rovné segmenty',none:'bez rovných segmentů',connecting:'Napojovací segment',original:'původně',proposedMove:'Navrhovaný posun Rondely',away:"od základní desky",toward:"k základní desce",position:'Poloha Rondely: beze změny',angled:'Šikmé seříznutí napojovacího segmentu.',missing:'V databázi nejsou vhodné rovné segmenty; dočasně použit ATYP.',shorten:'Napojovací segment bude zkrácen o',extension:'Napojovací segment nedostačuje. Doplňte prodloužení délky',notReady:'Není připraveno platné napojení.',singleStraight:'Rovný segment 1-kolejný',doubleStraight:'Rovný segment 2-kolejný',singleConnecting:'Napojovací segment 1-kolejný',doubleConnecting:'Napojovací segment 2-kolejný'},
    en:{longer:'longer side',angle:'angle',straightChoice:'Straight segment for extension / possible shortening',optimization:'Optimize Rondela position for standard straight-segment lengths',automatic:'Automatic – prefer standard straight segments',straights:'Straight segments',none:'no straight segments',connecting:'Connecting segment',original:'originally',proposedMove:'Proposed Rondela shift',away:"away from the baseboard",toward:"towards the baseboard",position:'Rondela position: unchanged',angled:'Angled cut of the connecting segment.',missing:'No suitable straight segments in the database; a temporary custom part is used.',shorten:'The connecting segment will be shortened by',extension:'The connecting segment is too short. Add an extension of',notReady:'No valid connection is ready.',singleStraight:'Straight segment single-track',doubleStraight:'Straight segment double-track',singleConnecting:'Connecting segment single-track',doubleConnecting:'Connecting segment double-track'},
    de:{longer:'längere Seite',angle:'Winkel',straightChoice:'Gerade-Segment zur Ergänzung / gegebenenfalls Kürzung',optimization:'Position der Rondela anhand der Standardlängen gerader Segmente optimieren',automatic:'Automatisch – Standardlängen der Gerade-Segmente bevorzugen',straights:'Gerade-Segmente',none:'ohne Gerade-Segmente',connecting:'Anschlussegment',original:'ursprünglich',proposedMove:'Vorgeschlagene Verschiebung der Rondela',away:"von der Basisplatte weg",toward:"zur Basisplatte hin",position:'Position der Rondela: unverändert',angled:'Schräger Zuschnitt des Anschlusssegments.',missing:'Keine geeigneten Gerade-Segmente in der Datenbank; vorübergehend wird ein Sonderteil verwendet.',shorten:'Das Anschlussegment wird gekürzt um',extension:'Das Anschlussegment ist zu kurz. Verlängerung ergänzen um',notReady:'Kein gültiger Anschluss vorbereitet.',singleStraight:'Gerade-Segment 1-gleisig',doubleStraight:'Gerade-Segment 2-gleisig',singleConnecting:'Anschlussegment 1-gleisig',doubleConnecting:'Anschlussegment 2-gleisig'},
    fr:{longer:'côté le plus long',angle:'angle',straightChoice:'Segment droit pour compléter / éventuellement raccourcir',optimization:'Optimiser la position de la Rondela selon les longueurs standard des segments droits',automatic:'Automatique – privilégier les segments droits standard',straights:'Segments droits',none:'aucun segment droit',connecting:'Segment de raccordement',original:'longueur initiale',proposedMove:'Déplacement proposé de la Rondela',away:"en s’éloignant du module de base",toward:"vers le module de base",position:'Position de la Rondela : inchangée',angled:'Coupe en biais du segment de raccordement.',missing:'Aucun segment droit adapté dans la base ; une pièce spéciale provisoire est utilisée.',shorten:'Le segment de raccordement sera raccourci de',extension:'Le segment de raccordement est trop court. Ajouter une rallonge de',notReady:'Aucun raccordement valide préparé.',singleStraight:'Segment droit à voie unique',doubleStraight:'Segment droit à double voie',singleConnecting:'Segment de raccordement à voie unique',doubleConnecting:'Segment de raccordement à double voie'}
  })[currentLang]||({}) ;}
  function connectionProductName(d){
    const t=connectionUi(),sub=d?.subtype||'',names=[d?.names?.cs,d?.name].filter(Boolean).join(' ');
    const normalized=names.toLowerCase();
    const two=/2\s*[- ]?kolej|2\s*[- ]?gleis|double.track|double voie/.test(normalized);
    const one=/1\s*[- ]?kolej|1\s*[- ]?gleis|single.track|voie unique/.test(normalized);
    if(two||one){if(sub==='napojovaci')return two?t.doubleConnecting:t.singleConnecting;if(sub==='segment_rov')return two?t.doubleStraight:t.singleStraight;}
    return partName(d);
  }
  function connectionSegmentPreviewNote(actual,catalog){
    const difference=catalog-actual;
    if(difference>.1)return connectionUi().shorten+' '+cm(difference)+' cm.';
    if(difference<-.1)return connectionUi().extension+' '+cm(-difference)+' cm.';
    return '';
  }
  function connectionFootprint(m,offset,length,sideLengths=null){
    const start=m.center.slice(0,2).map((n,i)=>n+m.u[i]*offset);
    const ends=sideLengths||[length,length];
    return [-1,1].map(sign=>start.map((n,i)=>n+m.v[i]*m.width/2*sign))
      .concat([1,-1].map(sign=>{const idx=sign===-1?0:1;return start.map((n,i)=>n+m.u[i]*ends[idx]+m.v[i]*m.width/2*sign);}));
  }
  function makeConnectingBoard(m,d,length,offset,atyp,group,sideLengths=null){
    const pts=connectionFootprint(m,offset,length,sideLengths),bb=polygonBounds(pts),product=atyp?{code:'',names:Object.fromEntries(['cs','en','de','fr'].map(l=>[l,'atyp'])),category:'ostatní',shape:'rect',w:length,h:m.width,t:m.thickness,packSize:1,productColor:'#aeb4bb'}:{...cloneData(d),packSize:d.packSize||1};
    return {id:nextId++,type:atyp?'atyp':d.code,catalogCode:product.code,category:'ostatní',subtype:'napojovaci',shape:'rect',x:bb.minX,y:bb.minY,z:m.center[2]-m.thickness,w:bb.maxX-bb.minX,h:bb.maxY-bb.minY,t:m.thickness,rot:0,layer:activeLayer,groupId:group,color:atyp?'#aeb4bb':DEFAULT_COLOR,customColor:!!atyp,portableProduct:product,atyp,segmentLength:length,segmentTrackWidth:m.width,segmentBaseW:bb.maxX-bb.minX,segmentBaseH:bb.maxY-bb.minY,segmentPoints:pts.map(p=>[p[0]-bb.minX,p[1]-bb.minY]),connection:atyp?null:{schema:3,angled:m.angled,shortLength:Math.min(...(sideLengths||[length,length])),rondelaId:m.rondela.id,boardId:m.board.id,actual:m.length,catalog:d.w,edgeIndex:m.edgeIndex,levelTop:m.levelTop,start:m.center,end:m.center.map((n,i)=>i<2?n+m.u[i]*m.centerLength:n)}};
  }
  function makeStraightConnectionBoard(m,item,offset,group){
    const b=makeConnectingBoard(m,item.product,item.length,offset,false,group);
    b.subtype='segment_rov';b.connection=null;
    b.straightConnection={schema:4,groupId:group,rondelaId:m.rondela.id,boardId:m.board.id,edgeIndex:m.edgeIndex,offset,catalog:item.product.w,actual:item.length};
    return b;
  }
  function freeRondelaDialog(r,referenceBoardId,referenceEdgeIndex){
    const e=exitGeometry(r);if(!e){connectionWarning(connectionWords()[2]);return;}
    const matches=straightMatches(e).slice().sort((a,b)=>b.w-a.w);if(!matches.length){connectionWarning(connectionWords()[5]);return;}
    const words={
      cs:{title:'Volný rovný segment od Rondely',description:"Segment pokračuje od výjezdu Rondely bez kontroly kolizí. Hrana základní desky slouží pouze k orientačnímu měření; segment může být kratší i delší.",edge:"Referenční hrana základní desky",distance:'Vzdálenost k hraně po delším boku',none:'Bez vybrané hrany – délku určím ručně',noEdges:'Žádná dosažitelná hrana',suggest:'Doporučený katalogový segment',units:'cm'},
      en:{title:'Free straight segment from Rondela',description:"The segment continues from the exit without collision checking. The baseboard edge is a distance reference only.",edge:"Reference baseboard edge",distance:'Distance along longer side',none:'No reference edge – choose manually',noEdges:"No reachable baseboard edge",suggest:'Suggested catalogue segment',units:'cm'},
      de:{title:'Freies Gerade-Segment ab Rondela',description:"Das Segment wird ohne Kollisionsprüfung angesetzt. Die Basisplattenkante dient nur als Längenreferenz.",edge:"Referenzkante der Basisplatte",distance:'Abstand entlang der längeren Seite',none:'Keine Referenzkante – manuell wählen',noEdges:'Keine erreichbare Kante',suggest:'Vorgeschlagenes Katalogsegment',units:'cm'},
      fr:{title:'Segment droit libre depuis Rondela',description:'Le segment est placé sans contrôle de collision. Le bord du module de base sert uniquement de référence.',edge:'Bord de référence du module de base',distance:'Distance le long du côté le plus long',none:'Aucun bord – choix manuel',noEdges:'Aucun bord accessible',suggest:'Segment de catalogue suggéré',units:'cm'}
    }[currentLang];
    const dialog=document.createElement('dialog');dialog.className='modal';dialog.style.maxWidth='520px';
    const heading=document.createElement('h3');heading.textContent=words.title;
    const description=document.createElement('p');description.textContent=words.description;
    const edgeLabel=document.createElement('p');edgeLabel.style.fontWeight='600';
    // Intersect both long-side rays with each board edge. Distances remain
    // informative only: there is no 60 degree restriction or collision test.
    const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
    const candidates=[];
    boards.filter(b=>b.category==='deska'&&b.id!==r.id).forEach(board=>{
      const poly=boardPolygonPoints(board);
      for(let i=0;i<poly.length;i++){
        const p=poly[i],q=poly[(i+1)%poly.length],dir=[q[0]-p[0],q[1]-p[1]];
        const det=cross(e.u,dir);if(Math.abs(det)<1e-8)continue;
        const ds=[],ts=[];
        for(const side of [-1,1]){
          const origin=[e.center[0]+side*e.v[0]*e.width/2,e.center[1]+side*e.v[1]*e.width/2];
          const delta=[p[0]-origin[0],p[1]-origin[1]];
          ds.push(cross(delta,dir)/det);ts.push(cross(delta,e.u)/det);
        }
        if(ds.some(n=>!Number.isFinite(n)||n<=0.1)||ts.some(n=>n<-.0001||n>1.0001))continue;
        candidates.push({boardId:board.id,edgeIndex:i,distance:Math.max(...ds),code:boardCode(board)});
      }
    });
    const chosen=candidates.find(c=>c.boardId===referenceBoardId&&c.edgeIndex===referenceEdgeIndex)||null;
    const referenceBoard=boards.find(b=>b.id===referenceBoardId);
    edgeLabel.textContent=words.edge+': '+(referenceBoard?boardCode(referenceBoard)+' · '+(referenceEdgeIndex+1):'–');
    const measurement=document.createElement('p');
    const select=document.createElement('select');select.style.width='100%';matches.forEach((d,i)=>{const opt=document.createElement('option');opt.value=i;opt.textContent=d.code+' · '+connectionProductName(d)+' · '+cm(d.w)+' cm';select.append(opt);});
    if(chosen){
      const mm=chosen.distance;let index=-1,best=Infinity;
      matches.forEach((d,i)=>{const extra=d.w-mm;if(extra>=-0.0001&&extra<best){index=i;best=extra;}});
      if(index<0)index=0;
      select.value=String(index);
      measurement.textContent=words.distance+': '+cm(mm)+' '+words.units+' · '+words.suggest+': '+matches[index].code;
    }else{
      select.value='0';
      measurement.textContent=({cs:'Vybraná hrana neprotíná obě podélné hrany napojení v dopředném směru. Délku vyberte ručně.',en:'The chosen edge does not intersect both forward side rays. Choose the length manually.',de:'Die gewählte Kante schneidet nicht beide Strahlen. Länge manuell wählen.',fr:'Le bord choisi ne coupe pas les deux rayons. Choisissez manuellement la longueur.'})[currentLang];
    }
    const controls=document.createElement('div');controls.className='modal-actions';
    const cancel=document.createElement('button');cancel.textContent=connectionWords()[12];cancel.onclick=()=>dialog.close();
    const apply=document.createElement('button');apply.textContent=connectionWords()[11];
    apply.onclick=()=>{try{if(!kbObjLayer(layers[activeLayer])||layers[activeLayer].locked)throw Error(connectionWords()[14]);const live=boards.find(b=>b.id===r.id);const geo=live&&exitGeometry(live);if(!geo)throw Error(connectionWords()[2]);
      const d=matches[Number(select.value)],length=d.w,half=geo.width/2;
      const start=geo.center.slice(0,2),u=geo.u,v=geo.v;
      const pts=[-1,1].map(sign=>[start[0]+v[0]*half*sign,start[1]+v[1]*half*sign]).concat([1,-1].map(sign=>[start[0]+u[0]*length+v[0]*half*sign,start[1]+u[1]*length+v[1]*half*sign]));
      const bb=polygonBounds(pts);saveForUndo();const b={id:nextId++,type:d.code,catalogCode:d.code,category:'ostatní',subtype:'segment_rov',shape:'rect',x:bb.minX,y:bb.minY,z:geo.center[2]-geo.thickness,w:bb.maxX-bb.minX,h:bb.maxY-bb.minY,t:geo.thickness,rot:0,layer:activeLayer,color:'#f3b7b7',customColor:true,portableProduct:{...cloneData(d),packSize:d.packSize||1},segmentLength:length,segmentTrackWidth:geo.width,segmentBaseW:bb.maxX-bb.minX,segmentBaseH:bb.maxY-bb.minY,segmentPoints:pts.map(p=>[p[0]-bb.minX,p[1]-bb.minY]),freeRondelaSegment:{rondelaId:live.id,collisionExempt:true}};
      boards.push(b);selectedIds=new Set([b.id]);primaryId=b.id;dialog.close();render();
    }catch(error){connectionWarning(error.message);}};
    controls.append(cancel,apply);dialog.append(heading,description,edgeLabel,measurement,select,controls);document.body.append(dialog);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();
  }
  function chooseRondelaConnection(b){const dialog=document.createElement('dialog');dialog.className='modal';dialog.style.maxWidth='450px';const title=document.createElement('h3');title.textContent=connectionWords()[0];
    const actions=document.createElement('div');actions.style.cssText='display:flex;flex-direction:column;gap:8px';
    const normal=document.createElement('button');normal.textContent=({cs:"Automatické propojení k sousední základní desce",en:"Automatic connection to a baseboard",de:"Automatischer Anschluss an eine Basisplatte",fr:"Raccordement automatique à un module de base"})[currentLang];
    const free=document.createElement('button');free.textContent=({cs:'Volný rovný segment bez kontroly kolizí',en:'Free straight segment, ignore collisions',de:'Freies Gerade-Segment ohne Kollisionsprüfung',fr:'Segment droit libre sans contrôle de collision'})[currentLang];
    const cancel=document.createElement('button');cancel.textContent=connectionWords()[12];
    normal.onclick=()=>{dialog.close();connectionTargetId=null;connectionLevelTop=null;connectionMode='automatic';connectionSource=b.id;render();showToast(connectionWords()[1],5500);};free.onclick=()=>{dialog.close();connectionTargetId=null;connectionLevelTop=null;connectionMode='free';connectionSource=b.id;render();showToast(({cs:'Vyberte objekt pro napojení Rondely.',en:"Select the baseboard to connect to the Rondela.",de:"Wählen Sie die Basisplatte für den Rondela-Anschluss aus.",fr:'Sélectionnez le module de base à raccorder à la Rondela.'})[currentLang],5500);};cancel.onclick=()=>dialog.close();
    actions.append(normal,free,cancel);dialog.append(title,actions);document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();
  }
  connectButton.onclick=()=>{const b=primaryBoard();if(!b?.rondela)return;chooseRondelaConnection(b);};
  // Two-stage edge picker. The chosen object and height are fixed before its
  // individual edges become interactive. The original connection solver stays intact.
  const connectionPickText={
    cs:{object:"Vyberte cílovou základní desku",overlap:"Na tomto místě je více základních desek. Vyberte objekt:",level:'Výšková úroveň napojení',lower:"Dolní základní deska",upper:"Horní základní deska",next:'Vybrat hranu',cancel:'Zrušit',edge:"Klikněte na zeleně zvýrazněnou hranu vybrané základní desky."},
    en:{object:"Select a target baseboard",overlap:"Several baseboards overlap here. Choose the target:",level:'Connection elevation',lower:"Lower baseboard",upper:"Upper baseboard",next:'Select edge',cancel:'Cancel',edge:"Click a green highlighted edge of the selected baseboard."},
    de:{object:'Zielplatte auswählen',overlap:"Hier überlagern sich mehrere Basisplatten. Bitte wählen:",level:'Anschlussebene',lower:"Untere Basisplatte",upper:"Obere Basisplatte",next:'Kante wählen',cancel:'Abbrechen',edge:"Klicken Sie auf eine grün markierte Kante der gewählten Basisplatte."},
    fr:{object:'Sélectionner un module de base',overlap:'Plusieurs modules de base se superposent ici. Sélectionnez :',level:'Niveau de raccordement',lower:'Module de base inférieur',upper:'Module de base supérieur',next:'Choisir une arête',cancel:'Annuler',edge:'Cliquez sur une arête verte du module de base sélectionné.'}
  };
  function pointInConnectionPolygon(point,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const a=poly[i],b=poly[j];if(((a[1]>point[1])!==(b[1]>point[1]))&&(point[0]<(b[0]-a[0])*(point[1]-a[1])/(b[1]-a[1])+a[0]))inside=!inside;
  }return inside;}
  function chooseConnectionTarget(clicked,event){
    if(!connectionSource||clicked.category!=='deska')return;
    const labels=connectionPickText[currentLang]||connectionPickText.cs;
    // A click on overlapping boards must not be decided by SVG draw order.
    const svg=event.currentTarget.ownerSVGElement||event.currentTarget.closest('svg');
    let point=null;
    if(svg){const pt=svg.createSVGPoint();pt.x=event.clientX;pt.y=event.clientY;
      const matrix=svg.getScreenCTM();if(matrix){const converted=pt.matrixTransform(matrix.inverse());point=[converted.x,converted.y];}}
    const matches=boards.filter(b=>b.category==='deska'&&(!point||pointInConnectionPolygon(point,boardPolygonPoints(b))));
    if(!matches.some(b=>b.id===clicked.id))matches.push(clicked);
    const needChoice=matches.length>1||Math.abs(clicked.t-260)<.001;
    const begin=(target,top)=>{connectionTargetId=target.id;connectionLevelTop=top;render();showToast(labels.edge,5500);};
    if(!needChoice){begin(clicked,null);return;}
    const dialog=document.createElement('dialog');dialog.className='modal';dialog.style.maxWidth='360px';
    const heading=document.createElement('h3');heading.textContent=labels.object;
    const objectLabel=document.createElement('label');objectLabel.textContent=labels.overlap;objectLabel.style.cssText='display:block;margin:8px 0 5px';
    const select=document.createElement('select');select.style.width='100%';
    matches.forEach((b,i)=>{const o=document.createElement('option');o.value=i;o.textContent=boardCode(b)+' · Z '+cm(b.z||0)+'–'+cm((b.z||0)+b.t)+' cm';select.append(o);});
    select.value=String(Math.max(0,matches.findIndex(b=>b.id===clicked.id)));
    const levelLabel=document.createElement('label');levelLabel.textContent=labels.level;levelLabel.style.cssText='display:block;margin:12px 0 5px';
    const level=document.createElement('select');level.style.width='100%';
    const refill=()=>{const b=matches[Number(select.value)];level.replaceChildren();const hidden=Math.abs(b.t-260)<.001&&b.shape==='rect';
      const values=hidden?[[labels.lower,(b.z||0)+60],[labels.upper,(b.z||0)+260]]:[[labels.upper,(b.z||0)+b.t]];
      for(const [name,z] of values){const o=document.createElement('option');o.value=z;o.textContent=name+' · Z = '+cm(z)+' cm';level.append(o);}
      levelLabel.hidden=level.hidden=!hidden;
      const source=boards.find(x=>x.id===connectionSource),exit=source&&exitGeometry(source);
      if(exit){let best=0,diff=Infinity;[...level.options].forEach((o,i)=>{const d=Math.abs(Number(o.value)-exit.center[2]);if(d<diff){diff=d;best=i;}});level.selectedIndex=best;}
    };
    select.onchange=refill;refill();
    const actions=document.createElement('div');actions.className='modal-actions';
    const cancel=document.createElement('button');cancel.textContent=labels.cancel;cancel.onclick=()=>dialog.close();
    const confirm=document.createElement('button');confirm.textContent=labels.next;
    confirm.onclick=()=>{const b=matches[Number(select.value)];const top=Number(level.value);dialog.close();begin(b,Math.abs(b.t-260)<.001?top:null);};
    actions.append(cancel,confirm);dialog.append(heading,objectLabel,select,levelLabel,level,actions);
    document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();
  }
  function previewFreeConnection(b,edgeIndex,levelTop=null){const r=boards.find(x=>x.id===connectionSource);connectionSource=null;connectionTargetId=null;connectionLevelTop=null;connectionMode='automatic';render();if(r)freeRondelaDialog(r,b.id,edgeIndex);}
  function previewConnection(b,edgeIndex,levelTop=null){const r=boards.find(b=>b.id===connectionSource);connectionSource=null;connectionTargetId=null;connectionLevelTop=null;render();try{const m=measureConnection(r,b,edgeIndex,levelTop);if(!m.scale)throw Error(connectionWords()[4]);const options=Object.values(defs).filter(d=>connectionMatches(d,m)).sort((a,b)=>Math.abs(a.w-m.length)-Math.abs(b.w-m.length));if(!options.length){console.warn('I-Track Rondela connection:',connectionDiagnosis(m));throw Error(connectionWords()[5]+' '+connectionDiagnosis(m));}connectionDraft=m;openConnectionDialog(options);}catch(e){connectionWarning(e.message);}}
  function openConnectionDialog(options){
    const w=connectionWords(),ui=connectionUi();if(connectionDialog)connectionDialog.remove();connectionDialog=document.createElement('dialog');connectionDialog.className='modal';connectionDialog.style.maxWidth='540px';
    const title=document.createElement('h3');title.textContent=w[10];
    const info=document.createElement('p');info.textContent=w[6]+': '+cm(connectionDraft.length)+' cm ('+ui.longer+') · '+ui.angle+' '+connectionDraft.angleDeg.toFixed(1).replace('.',',')+'°';
    const label=(value)=>{const x=document.createElement('label');x.textContent=value;x.style.cssText='display:block;margin:9px 0 4px';return x;};
    const select=document.createElement('select');select.style.width='100%';options.forEach((d,i)=>{const o=document.createElement('option');o.value=i;o.textContent=d.code+' · '+connectionProductName(d)+' · '+cm(d.w)+' cm';select.append(o)});
    const straightSelect=document.createElement('select');straightSelect.style.width='100%';
    const optimizeLabel=document.createElement('label');optimizeLabel.style.cssText='display:flex;gap:8px;align-items:start;margin:12px 0 8px;color:#111';
    const optimize=document.createElement('input');optimize.type='checkbox';optimize.style.cssText='width:auto;margin-top:3px';
    optimizeLabel.append(optimize,document.createTextNode(ui.optimization));
    const result=document.createElement('p');result.style.cssText='font-size:12px;line-height:1.5;margin:8px 0;white-space:pre-line';
    const warning=document.createElement('p');warning.className='it-note-warn';warning.style.whiteSpace='pre-line';
    const actions=document.createElement('div');actions.className='modal-actions';const close=document.createElement('button');close.textContent=w[12];close.onclick=()=>connectionDialog.close();const insert=document.createElement('button');insert.textContent=w[11];actions.append(close,insert);
    const preview=document.createElement('svg');preview.setAttribute('viewBox','0 0 420 110');preview.style.cssText='width:100%;height:110px;border:1px solid #d5dae1;border-radius:5px;background:#f6f7f9;margin:8px 0';
    let proposed=null;
    function choices(){
      const previous=straightSelect.value,items=straightMatches(connectionDraft);
      straightSelect.replaceChildren();
      const a=document.createElement('option');a.value='';a.textContent=ui.automatic;straightSelect.append(a);
      for(const d of items){const o=document.createElement('option');o.value=d.code;o.textContent=d.code+' · '+connectionProductName(d)+' · '+cm(d.w)+' cm';straightSelect.append(o);}
      if([...straightSelect.options].some(o=>o.value===previous))straightSelect.value=previous;
    }
    function calculate(){
      const d=options[Number(select.value)];
      let m=connectionDraft,layout=null,move=null;
      // First preserve the original position if full-length straight parts fit.
      // Only then optimize, and only as last resort cut a straight part.
      if(!straightSelect.value){
        try{layout=connectionLayout(m,d,null,false);}catch(e){}
      }
      if(!layout&&optimize.checked&&!straightSelect.value){
        const opt=optimizeConnection(connectionDraft,d);
        if(opt){move=opt;m=opt.m;layout=opt.layout;}
      }
      if(!layout)layout=connectionLayout(m,d,straightSelect.value||null,true);
      return {d,m,layout,move};
    }
    function update(){
      try{
        proposed=calculate();const {d,m,layout,move}=proposed;
        result.textContent=ui.straights+': '+(layout.straight.length?layout.straight.map(p=>p.product.code+' · '+cm(p.length)+' cm'+(p.product.w-p.length>.1?' ('+ui.original+' '+cm(p.product.w)+' cm)':'')).join(', '):ui.none)+'\n'+
          ui.connecting+': '+cm(layout.segmentLength)+' cm'+(move?'\n'+ui.proposedMove+': '+(move.delta>0?ui.away+' ':ui.toward+' ')+cm(Math.abs(move.delta))+' cm':'\n'+ui.position);
        const notes=[m.angled?ui.angled:'',layout.legacyMissing?ui.missing:'',connectionSegmentPreviewNote(layout.segmentLength,d.w),layout.minimumWarning||'',layout.straightWarning||''];
        warning.textContent=notes.filter(Boolean).join('\n');warning.hidden=!warning.textContent;insert.disabled=false;
        preview.replaceChildren();const pts=connectionFootprint(m,layout.segmentOffset,layout.segmentLength,layout.sideLengths),all=[...pts,...m.edge,m.center.slice(0,2)];
        const minX=Math.min(...all.map(p=>p[0])),maxX=Math.max(...all.map(p=>p[0])),minY=Math.min(...all.map(p=>p[1])),maxY=Math.max(...all.map(p=>p[1]));
        const k=Math.min(380/Math.max(1,maxX-minX),75/Math.max(1,maxY-minY),2),cx=(minX+maxX)/2,cy=(minY+maxY)/2;
        const xy=p=>[(p[0]-cx)*k+210,(p[1]-cy)*k+55];
        const element=(name,attrs)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',name);Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,value));preview.append(el);};
        element('polygon',{points:pts.map(p=>xy(p).join(',')).join(' '),fill:'#f3d56b',stroke:'#333','stroke-width':1.5});
        // Zjednodušený náhled bez pomocné hrany desky.
      }catch(e){proposed=null;warning.textContent=e.message;warning.hidden=false;result.textContent='';preview.replaceChildren();insert.disabled=true;}
    }
    choices();select.onchange=update;straightSelect.onchange=()=>{if(straightSelect.value)optimize.checked=false;update();};optimize.onchange=()=>{if(optimize.checked)straightSelect.value='';update();};
    insert.onclick=()=>{try{
      if(!proposed)throw Error(ui.notReady);
      if(!kbObjLayer(layers[activeLayer])||layers[activeLayer].locked)throw Error(w[14]);
      const {d,move}=proposed,original=connectionDraft;
      const fresh=measureConnection(original.rondela,original.board,original.edgeIndex,original.levelTop);
      if(!connectionMatches(d,fresh))throw Error(w[5]);
      let m=fresh,layout=null;
      if(!straightSelect.value){try{layout=connectionLayout(fresh,d,null,false);}catch(e){}}
      if(!layout&&optimize.checked&&!straightSelect.value){const proposal=optimizeConnection(fresh,d);if(proposal){m=proposal.m;layout=proposal.layout;}}
      if(!layout)layout=connectionLayout(m,d,straightSelect.value||null,true);
      saveForUndo();
      if(optimize.checked&&Math.hypot(m.rondela.x-original.rondela.x,m.rondela.y-original.rondela.y)>.01){
        // Preserve the Rondela id and geometry. Shift only after user confirms.
        original.rondela.x=m.rondela.x;original.rondela.y=m.rondela.y;m={...m,rondela:original.rondela};
      }
      const group='connection-'+nextId;
      const first=makeConnectingBoard(m,d,layout.segmentLength,layout.segmentOffset,false,group,layout.sideLengths),added=[first];
      let straightOffset=0;for(const part of layout.straight){added.push(makeStraightConnectionBoard(m,part,straightOffset,group));straightOffset+=part.length;}
      if(layout.legacyMissing&&layout.extensionLength>1)added.push(makeConnectingBoard(m,d,layout.extensionLength,0,true,group));
      first.connection.levelTop=m.levelTop;first.connection.schema=4;first.connection.straight=layout.straight.map(p=>({code:p.product.code,catalog:p.product.w,length:p.length}));first.connection.legacyMissing=!!layout.legacyMissing;
      first.connection.selectionMode=straightSelect.value?'manual':'automatic';first.connection.selectedStraight=straightSelect.value||'';first.connection.optimized=!!optimize.checked;
      boards.push(...added);selectedIds=new Set(added.map(b=>b.id));primaryId=first.id;connectionDialog.close();render();
      const notes=[connectionSegmentPreviewNote(layout.segmentLength,d.w),layout.minimumWarning,layout.straightWarning,layout.legacyMissing?ui.missing:''].filter(Boolean);
      if(notes.length)connectionWarning(notes.join('\n'));
    }catch(e){connectionWarning(e.message);}};
    connectionDialog.append(title,info,label(ui.connecting),select,label(ui.straightChoice),straightSelect,optimizeLabel,result,warning,actions);
    document.body.append(connectionDialog);update();connectionDialog.showModal();
  }
  function connectionStateNote(b){
    const c=b.connection;if(!c)return '';
    let text=lengthNote(b.segmentLength,c.catalog);
    if(invalidConnectionGroup(b.groupId))text+=(text?' ':'')+connectionWords()[13];
    return text;
  }
  // Skupina: od výjezdu Rondely případný ATYP, potom napojovací segment až k hraně desky.
  // Starší uložené projekty (schema 1) ponechávají původní rozložení; jejich validace je zpětně kompatibilní.
  function invalidConnectionGroup(groupId){
    const main=boards.find(b=>b.groupId===groupId&&b.connection);
    if(!main)return false;
    const c=main.connection;
    try{
      const r=boards.find(b=>b.id===c.rondelaId),target=boards.find(b=>b.id===c.boardId);
      const m=measureConnection(r,target,Number.isInteger(c.edgeIndex)?c.edgeIndex:null,c.levelTop);
      if(Math.abs(m.length-c.actual)>1||Math.abs(m.width-main.segmentTrackWidth)>1||Math.abs(m.thickness-main.t)>1)return true;
      if(c.schema===4){
        const pieces=boards.filter(b=>b.groupId===groupId&&b.straightConnection).sort((a,b)=>a.straightConnection.offset-b.straightConnection.offset);
        let offset=0;
        for(const part of pieces){if(Math.abs(part.straightConnection.offset-offset)>1||part.straightConnection.actual<=0)return true;
          const expected=connectionFootprint(m,offset,part.segmentLength),actual=boardPolygonPoints(part);
          if(expected.some(p=>!actual.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<=1)))return true;
          offset+=part.segmentLength;
        }
        const extra=boards.filter(b=>b.groupId===groupId&&b.atyp);
        if(extra.length>1)return true;
        if(extra.length){if(Math.abs(offset)>1)return true;offset=extra[0].segmentLength;}
        if(Math.abs(offset+main.segmentLength-m.length)>1)return true;
        const expected=connectionFootprint(m,offset,main.segmentLength,m.sideLengths.map(t=>t-offset)),actual=boardPolygonPoints(main);
        return expected.some(p=>!actual.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<=1));
      }
      const schema4=c.schema===4;
      const schema3=c.schema===3||schema4;
      const schema2=c.schema===2||schema3;
      const layout=schema4?{segmentLength:main.segmentLength,segmentOffset:boards.filter(b=>b.groupId===groupId&&b.straightConnection).reduce((n,b)=>n+b.segmentLength,0)+(c.legacyMissing?boards.filter(b=>b.groupId===groupId&&b.atyp).reduce((n,b)=>n+b.segmentLength,0):0),sideLengths:m.sideLengths.map(t=>t-(m.length-(main.connection?.catalog||0)>0?0:0))}:schema3?connectionLayout(m,{w:c.catalog}):null;
      const segmentLength=schema3?layout.segmentLength:Math.min(c.catalog,m.length);
      const segmentOffset=schema3?layout.segmentOffset:(schema2?m.length-segmentLength:0);
      const sameFootprint=(part,offset,length,sideLengths=null)=>{
        if(!part||Math.abs(part.segmentLength-length)>1||Math.abs((part.z||0)+part.t-m.center[2])>1)return false;
        const actual=boardPolygonPoints(part),expected=connectionFootprint(m,offset,length,sideLengths);
        return expected.every(p=>actual.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<=1));
      };
      if(!sameFootprint(main,segmentOffset,segmentLength,schema3?layout.sideLengths:null))return true;
      const extensions=boards.filter(b=>b.groupId===groupId&&b.atyp);
      if((schema3?layout.extensionLength:m.length-c.catalog)>1){
        const length=schema3?layout.extensionLength:m.length-c.catalog,offset=schema2?0:c.catalog;
        if(extensions.length!==1||!sameFootprint(extensions[0],offset,length))return true;
      }else if(extensions.length)return true;
      return false;
    }catch(_){return true;}
  }
  function reportConnectionNote(b){
    const c=b.connection;if(!c){if(!b.straightConnection)return '';const diff=b.straightConnection.catalog-b.segmentLength;if(diff<=.1)return '';const n=(Math.round(diff/10)/10).toLocaleString(({cs:'cs-CZ',en:'en-US',de:'de-DE',fr:'fr-FR'})[currentLang],{minimumFractionDigits:1,maximumFractionDigits:1});const text={cs:'rovný segment délkově upravit dle skutečnosti (zkrátit o cca {x} cm)',en:'shorten straight segment on site by approx. {x} cm',de:'Gerades Segment vor Ort um ca. {x} cm kürzen',fr:'Raccourcir le segment droit d’environ {x} cm'}[currentLang].replace('{x}',n);const r=boards.find(x=>x.id===b.straightConnection.rondelaId);
      const scale=r?.rondela?.scale||r?.rondela?.sortiment||r?.rondela?.products?.[0]?.sortiment||'';
      const model={scale,width:b.segmentTrackWidth||b.straightConnection?.catalogWidth||b.portableProduct?.h||0,thickness:b.t};
      const minimum=shortestStraightCatalogLength(model);
      return text+(needsShortStraightWarning(b.segmentLength,b.straightConnection.catalog,minimum)?'\n'+shortStraightWarning():'');}
    const diff=Number(c.catalog)-Number(b.segmentLength);
    let note='';
    if(Number.isFinite(diff)&&diff>0.1){
      const amount=(Math.round(diff/10)/10).toLocaleString(({cs:'cs-CZ',en:'en-US',de:'de-DE',fr:'fr-FR'})[currentLang],{minimumFractionDigits:1,maximumFractionDigits:1});
      const template={cs:'napojovací segment délkově upravit dle skutečnosti (zkrátit o cca {x} cm)',en:'adjust connecting segment length on site (shorten by approx. {x} cm)',de:'Anschlusssegment vor Ort in der Länge anpassen (um ca. {x} cm kürzen)',fr:'adapter la longueur du segment de raccordement sur place (raccourcir d’environ {x} cm)'}[currentLang];
      note=template.replace('{x}',amount);
    }else if(Number.isFinite(diff)&&diff<-.1){note=lengthNote(b.segmentLength,c.catalog);}
    if(c.schema===3||c.schema===4){
      let shorter=c.shortLength;
      try{
        const r=boards.find(part=>part.id===c.rondelaId),target=boards.find(part=>part.id===c.boardId);
        if(r&&target){const m=measureConnection(r,target,Number.isInteger(c.edgeIndex)?c.edgeIndex:null,c.levelTop);shorter=c.schema===4?Math.min(...m.sideLengths)-boards.filter(part=>part.groupId===b.groupId&&(part.straightConnection||part.atyp)).reduce((n,part)=>n+part.segmentLength,0):connectionLayout(m,{w:c.catalog}).shortLength;}
      }catch(_){/* keep stored geometry for warning */}
      const warning=shortEdgeWarning(shorter);
      if(warning)note+=(note?'\n':'')+shortEdgeReportWarning(shorter);
    }
    if(invalidConnectionGroup(b.groupId))note+=(note?'\n':'')+connectionWords()[13];
    return note;
  }
  function freeRondelaBillNote(count){
    const templates={
      cs:'Použit pro nesystémové napojení Rondely uživatelem – {n} ks',
      en:'Used for a non-standard Rondela connection selected by the user – {n} pcs',
      de:'Für einen nicht systemkonformen Anschluss der Rondela durch den Benutzer verwendet – {n} Stk.',
      fr:'Utilisé pour un raccordement non standard de la Rondela choisi par l’utilisateur – {n} pièce(s)'
    };
    return templates[currentLang].replace('{n}',String(count));
  }
  function connectionNotesForCode(code){
    if(!code)return connectionWords()[7];
    const notes=boards.filter(b=>(b.connection||b.straightConnection)&&boardCode(b)===code).map(reportConnectionNote).filter(Boolean);
    const nonstandardCount=boards.filter(b=>b.freeRondelaSegment&&boardCode(b)===code).length;
    if(nonstandardCount)notes.push(freeRondelaBillNote(nonstandardCount));
    return [...new Set(notes)].join('\n');
  }
  function renderConnectionReport(){let node=document.getElementById('partsConnections');if(!node){node=document.createElement('div');node.id='partsConnections';node.className='parts-note';document.getElementById('partsSupports').before(node);}const notes=boards.filter(b=>b.connection||b.straightConnection).map(b=>({code:boardCode(b),note:reportConnectionNote(b)})).filter(item=>item.note).map(item=>item.code+': '+item.note);node.hidden=!notes.length;node.textContent=notes.join('\n');node.style.whiteSpace='pre-line';}

  function transferWords(){return {
    cs:['Import sestavy','Export sestavy','Název sestavy','Vrstva','Vložit','Zavřít','Neplatný nebo nepodporovaný soubor.','Tento soubor neobsahuje Rondelu. Pro vložení sestavy použijte Import.','Vybrané díly','Rondela je jeden objekt. Konstrukci upravujte v konfigurátoru Rondely.','Sestava vložena.','Výběr byl exportován.','Vyberte odemčenou konstrukční vrstvu.'],
    en:['Import assembly','Export assembly','Assembly name','Layer','Insert','Close','Invalid or unsupported file.','This file does not contain a Rondela. Use Import for assemblies.','Selected parts','Rondela is one object. Edit its construction in the Rondela configurator.','Assembly inserted.','Selection exported.','Choose an unlocked construction layer.'],
    de:['Baugruppe importieren','Baugruppe exportieren','Name der Baugruppe','Ebene','Einfügen','Schließen','Ungültige oder nicht unterstützte Datei.','Diese Datei enthält keine Rondela. Verwenden Sie Import für Baugruppen.','Ausgewählte Teile','Rondela ist ein Objekt. Bearbeiten Sie die Konstruktion im Rondela Konfigurator.','Baugruppe eingefügt.','Auswahl exportiert.','Wählen Sie eine entsperrte Konstruktionsebene.'],
    fr:['Importer un ensemble','Exporter un ensemble','Nom de l’ensemble','Calque','Insérer','Fermer','Fichier invalide ou non pris en charge.','Ce fichier ne contient pas de Rondela. Utilisez Import pour les ensembles.','Pièces sélectionnées','La Rondela est un objet unique. Modifiez sa construction dans le configurateur Rondela.','Ensemble inséré.','Sélection exportée.','Choisissez un calque de construction déverrouillé.']
  }[currentLang];}
  let transferDialog,transferFile,transferPending=null,transferRondelaOnly=false,transferExport=false;
  function syncTransferLanguage(){
    const w=transferWords();
    document.getElementById('importAssemblyBtn').title=w[0];
    document.getElementById('exportAssemblyBtn').title=w[1];
    const tooltips={
      cs:['Import hotové Rondely','Otevře program pro návrh Rondely'],
      en:['Import a completed Rondela','Open the Rondela design configurator'],
      de:['Fertige Rondela importieren','Öffnet das Programm zur Rondela-Konfiguration'],
      fr:['Importer une Rondela terminée','Ouvre le programme de conception de Rondela']
    }[currentLang]||['Import hotové Rondely','Otevře program pro návrh Rondely'];
    const imp=document.getElementById('importRondelaBtn'),open=document.getElementById('openRondelaBtn');
    imp.title=tooltips[0];
    imp.setAttribute('aria-label',tooltips[0]);
    open.title=tooltips[1];open.setAttribute('aria-label',tooltips[1]);
    const labels={cs:['Import','Konfigurovat'],en:['Import','Configure'],de:['Import','Konfigurieren'],fr:['Importer','Configurer']}[currentLang]||['Import','Konfigurovat'];
    imp.querySelector('.rondela-btn-label').textContent=labels[0];
    open.querySelector('.rondela-btn-label').textContent=labels[1];
  }
  function validPortableProduct(d){return !!d&&typeof d.code==='string'&&d.code.length<=200&&d.names&&['cs','en','de','fr'].every(l=>typeof d.names[l]==='string')&&[d.w,d.h,d.t].every(n=>Number.isFinite(n)&&n>0)&&Number.isInteger(d.packSize)&&d.packSize>0;}
  function validMesh(m){return !!m&&Array.isArray(m.faces)&&m.faces.length>0&&m.faces.length<=150000&&Array.isArray(m.tops)&&m.tops.length<=50000&&[...m.faces,...m.tops].every(f=>f&&Array.isArray(f.p)&&f.p.length>=3&&f.p.length<=8&&f.p.every(p=>Array.isArray(p)&&p.length===3&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<1e7))&&Array.isArray(f.color)&&f.color.length===3&&f.color.every(n=>Number.isFinite(n)&&n>=0&&n<=255))&&Array.isArray(m.parts)&&m.parts.length>0&&m.parts.length<=2&&m.parts.every(p=>typeof p.catalogNumber==='string'&&Number.isInteger(p.quantity)&&p.quantity>0&&p.quantity<=16&&validPortableProduct(p.product));}
  function meshColor(c){return '#'+c.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('');}
  function rondelaPoint(b,p){const a=(b.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),cx=b.rondela.width/2,cy=b.rondela.depth/2;return [b.x+b.w/2+(p[0]-cx)*c-(p[1]-cy)*s,b.y+b.h/2+(p[0]-cx)*s+(p[1]-cy)*c,(b.z||0)+p[2]];}
  const rondelaCollisionCache=new WeakMap();
  function rondelaCollisionSurfaces(mesh){
    if(rondelaCollisionCache.has(mesh))return rondelaCollisionCache.get(mesh);
    // Slabs export top and bottom faces with identical XY vertices. Match them
    // instead of applying spiral thickness to entry segments and support feet.
    const key=face=>face.p.map(p=>p[0].toFixed(6)+','+p[1].toFixed(6)).sort().join(';');
    const byFootprint=new Map();let minimum=Infinity;
    mesh.faces.forEach(f=>{f.p.forEach(p=>minimum=Math.min(minimum,p[2]));const k=key(f);if(!byFootprint.has(k))byFootprint.set(k,[]);byFootprint.get(k).push(f);});
    const result=mesh.tops.map(f=>{
      const candidates=(byFootprint.get(key(f))||[]).filter(bottom=>f.p.every(p=>bottom.p.some(q=>Math.abs(p[0]-q[0])<1e-5&&Math.abs(p[1]-q[1])<1e-5&&q[2]<p[2]-1e-6)));
      const low=candidates.length?Math.max(...candidates.map(face=>Math.min(...face.p.map(p=>p[2])))):Math.max(minimum,Math.min(...f.p.map(p=>p[2]))-mesh.thickness);
      return {face:f,low};
    });rondelaCollisionCache.set(mesh,result);return result;
  }
  function rondelaSolids(b){return rondelaCollisionSurfaces(b.rondela).map(({face,low})=>{const p=face.p.map(v=>rondelaPoint(b,v)),z=(b.z||0)+low;return {pts:p.map(v=>v.slice(0,2)),z,height:Math.max(...p.map(v=>v[2]))-z};});}
  function rondelaLabelLines(b){
    const mesh=b.rondela,names=mesh.labelNames||mesh.parts?.[0]?.product?.names||{},name=names[currentLang]||names.cs||'',match=name.match(/\bR(?=\s*=?\s*\d)/i);
    const dimensions=match?name.slice(match.index).trim():name||`${cm(b.w)} × ${cm(b.h)} cm`;
    // Upper Z is the track exit level, not the top of schematic supports.
    const exitTops=mesh.tops.filter(f=>f.color?.every((n,i)=>Math.abs(n-[199,221,176][i])<.01));
    const rise=Number.isFinite(mesh.trackHeight)?mesh.trackHeight:exitTops.length?exitTops.reduce((max,f)=>Math.max(max,...f.p.map(p=>p[2])),0):b.t;
    return [boardCode(b),dimensions,'Z = '+cm(b.z??0)+' / '+cm((b.z??0)+rise)+' cm'];
  }
  function drawRondelaBoard(b){const g=make('g',{class:'board'+(selectedIds.has(b.id)?' selected':'')+(primaryId===b.id?' primary':''),opacity:1-layerOf(b).transparency/100});
    const hit=make('rect',{x:b.x,y:b.y,width:b.w,height:b.h,fill:'transparent','pointer-events':'all'});g.append(hit);
    const ordered=b.rondela.faces.slice().sort((a,c)=>a.p.reduce((n,p)=>n+p[2],0)/a.p.length-c.p.reduce((n,p)=>n+p[2],0)/c.p.length);
    ordered.forEach(f=>g.append(make('polygon',{points:f.p.map(p=>rondelaPoint(b,p).slice(0,2).join(',')).join(' '),fill:b.customColor?b.color:meshColor(f.color),'pointer-events':'none'})));
    if(b.rondela.circle){const circle=b.rondela.circle,q=rondelaPoint(b,[circle.x,circle.y,0]);g.append(make('circle',{cx:q[0],cy:q[1],r:circle.r,fill:'none',stroke:'#666','stroke-dasharray':'35 25','stroke-width':3,'pointer-events':'none'}));}
    // The installation-circle centre is the definitive origin of the selection square.
    // Use the actual transformed circle centre (also for imported older assemblies),
    // never a bounding rectangle encompassing approach/exit pieces.
    const ci=b.rondela.circle;
    const centre=ci?rondelaPoint(b,[ci.x,ci.y,0]):[b.x+b.w/2,b.y+b.h/2];
    const squareSize=ci?ci.r*2:Math.max(b.w,b.h);
    const outline=make('rect',{x:centre[0]-squareSize/2,y:centre[1]-squareSize/2,width:squareSize,height:squareSize,fill:'none',class:'face','pointer-events':'none'});
    if(!selectedIds.has(b.id))outline.setAttribute('stroke','none');g.append(outline);
    if(!layerOf(b).hideLabels){
      const cx=b.x+b.w/2,cy=b.y+b.h/2,labels=make('g',{'data-part-label':b.id,'pointer-events':'none'}),lines=rondelaLabelLines(b);
      [['name',-36],['dim',32],['dim',73]].forEach(([cls,offset],i)=>{const text=make('text',{x:cx,y:cy+offset,class:cls});text.textContent=lines[i];labels.append(text);});g.append(labels);
    }
    hit.onpointerdown=e=>beginBoardPointer(b,e);return g;
  }
  function decodePortableRondela(o){if(o.format!=='itrack-rondela'||o.version!==1||o.units!=='mm'||!o.configuration||!Array.isArray(o.products)||!Array.isArray(o.parts)||!o.geometry)throw Error(transferWords()[6]);
    const g=o.geometry,c=o.configuration;if(!Number.isFinite(c.z0)||!Number.isInteger(c.extensions)||c.extensions<0||c.extensions>15||![1,-1].includes(c.hand)||!Number.isFinite(c.angle))throw Error(transferWords()[6]);
    const number=v=>{if(v==null||String(v).trim()==='')return null;const n=Number(String(v??'').replace(',','.'));return Number.isFinite(n)?n:null;};
    const parts=o.parts.map(p=>{const d=o.products.find(d=>d.code===p.catalogNumber);if(!d)throw Error(transferWords()[6]);return {...p,product:{code:p.catalogNumber,names:Object.fromEntries(['cs','de','en','fr'].map(l=>[l,String(d['nazev_'+({cs:'CZ',de:'DE',en:'EN',fr:'FR'}[l])]||d.nazev_CZ||d.code)])),category:'ostatní',shape:'rect',w:1,h:1,t:1,packSize:1,productColor:DEFAULT_COLOR}};});
    parts.forEach(p=>{const matches=Object.values(defs).filter(d=>d.code===p.catalogNumber);if(matches.length===1)p.product={...cloneData(matches[0]),packSize:1};});
    // Jediný podporovaný formát Rondely: kartézské souřadnice (+Y nahoru).
    // Převod Y se provede právě jednou, při načtení do obrazovkového SVG.
    if(g.coordinateFrame!=='cartesian-x-right-y-up-z-up-v2')throw Error(transferWords()[6]);
    const screenPoint=p=>[p[0],-p[1],p[2]];
    const screenFace=f=>({...f,p:f.p.map(screenPoint)});
    const geometryFaces=g.faces.map(screenFace),geometryTops=g.tops.map(screenFace);
    const geometryConnections=g.connections?Object.fromEntries(Object.entries(g.connections).map(([key,points])=>[key,Array.isArray(points)?points.map(screenPoint):points])):null;
    const m={faces:geometryFaces,tops:geometryTops,parts,scale:String(o.sortiment||o.connectionData?.sortiment||o.description?.scale||o.products[0]?.sortiment||"").trim(),labelNames:Object.fromEntries(['cs','de','en','fr'].map(l=>[l,String(o.description?.names?.[{cs:'CZ',de:'DE',en:'EN',fr:'FR'}[l]]||parts[0].product.names[l])]))};if(Number.isFinite(g.heightDifference)&&g.heightDifference>0)m.trackHeight=g.heightDifference;if(!validMesh(m))throw Error(transferWords()[6]);
    const points=m.faces.flatMap(f=>f.p),box=points.reduce((a,p)=>({minX:Math.min(a.minX,p[0]),minY:Math.min(a.minY,p[1]),maxX:Math.max(a.maxX,p[0]),maxY:Math.max(a.maxY,p[1])}),{minX:Infinity,minY:Infinity,maxX:-Infinity,maxY:-Infinity});
    // The installation circle, NOT the protruding approach/exit parts, defines the
    // selection/snap square. Export coordinates are centered on the circle (0,0).
    const radius=Number(g.installationCircle?.diameter)/2;
    const hasCircle=Number.isFinite(radius)&&radius>0;
    const originX=hasCircle?-radius:box.minX,originY=hasCircle?-radius:box.minY;
    m.width=hasCircle?2*radius:box.maxX-box.minX;
    m.depth=hasCircle?2*radius:box.maxY-box.minY;
    if(hasCircle)m.circle={x:radius,y:radius,r:radius};
    m.thickness=Math.max(1,number(o.products[0].Ts)||1);
    const normalize=f=>({...f,p:f.p.map(p=>[p[0]-originX,p[1]-originY,p[2]-c.z0])});m.faces=m.faces.map(normalize);m.tops=m.tops.map(normalize);if(geometryConnections?.exit)m.exit=geometryConnections.exit.map(p=>[p[0]-originX,p[1]-originY,p[2]-c.z0]);if(geometryConnections?.entry)m.entrance=geometryConnections.entry.map(p=>[p[0]-originX,p[1]-originY,p[2]-c.z0]);
    m.importAngle=((Math.round(c.angle)%360)+360)%360;const zs=m.faces.flatMap(f=>f.p.map(p=>p[2]));return {format:'itrack-assembly',version:1,units:'mm',name:'Rondela '+(o.description?.scale||''),boards:[{type:'rondela',catalogCode:parts[0].catalogNumber,category:'rondela',shape:'rect',x:0,y:0,z:0,w:m.width,h:m.depth,t:zs.reduce((a,n)=>Math.max(a,n),0),rot:0,rondela:m,color:DEFAULT_COLOR,customColor:false}]};
  }
  function validateAssembly(o){if(!o||o.format!=='itrack-assembly'||o.version!==1||o.units!=='mm'||typeof o.name!=='string'||!Array.isArray(o.boards)||!o.boards.length||o.boards.length>5000)throw Error(transferWords()[6]);
    o.boards.forEach(b=>{if(!b||!['rect','triangle'].includes(b.shape)||typeof b.catalogCode!=='string'||![b.x,b.y,b.z,b.w,b.h,b.t,b.rot].every(n=>Number.isFinite(n)&&Math.abs(n)<1e7)||Math.min(b.w,b.h,b.t)<=0||!validPortableProduct(b.portableProduct)&&!b.rondela||b.rondela&&(!validMesh(b.rondela)||![b.rondela.width,b.rondela.depth,b.rondela.thickness].every(n=>Number.isFinite(n)&&n>0))||b.segmentPoints&&!validSegment(b)||b.snapPoints&&!b.snapPoints.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))throw Error(transferWords()[6]);});return o;}
  function openTransfer(o,isExport){const w=transferWords();transferPending=o;transferExport=isExport;transferDialog.querySelector('h3').textContent=w[isExport?1:0];document.getElementById('transferNameLabel').textContent=w[2];document.getElementById('transferName').value=o.name;document.getElementById('transferInfo').textContent=w[8]+': '+o.boards.length+(o.boards.some(b=>b.rondela)?' · '+w[9]:'');
    document.getElementById('transferPlacement').hidden=isExport;document.getElementById('transferLayerLabel').textContent=w[3];const sel=document.getElementById('transferLayer');sel.replaceChildren();layers.filter(kbObjLayer).forEach(l=>{const opt=document.createElement('option');opt.value=l.id;opt.textContent=layerName(l);opt.disabled=l.locked;sel.append(opt)});sel.value=String(kbBoardLayer());
    const center=viewCenter(),origin=coordinateOrigin();document.getElementById('transferX').value=cm(center.x-origin.x);document.getElementById('transferY').value=cm(origin.y-center.y);document.getElementById('transferZ').value=0;document.getElementById('transferPlacementNote').textContent=({cs:'X a Y určují levý spodní roh vložené sestavy vůči pracovní ploše. Z určuje spodní úroveň.',en:'X and Y locate the lower-left corner of the assembly in the work area. Z sets its base height.',de:'X und Y bestimmen die linke untere Ecke der Baugruppe in der Arbeitsfläche. Z ist die Unterkante.',fr:'X et Y situent le coin inférieur gauche de l’ensemble dans la zone de travail. Z définit sa hauteur de base.'})[currentLang];document.getElementById('transferConfirm').textContent=isExport?'Export':w[4];document.getElementById('transferClose').textContent=w[5];transferDialog.showModal();}
  async function exportSelection(){const sel=boards.filter(b=>expandGroups([...selectedIds]).includes(b.id));if(!sel.length)return;const bb=boundsOf(sel),z=Math.min(...sel.map(b=>b.z||0));const list=sel.map(b=>{const item=cloneData(b);item.x-=bb.minX;item.y-=bb.minY;item.z=(item.z||0)-z;if(item.snapPoints)item.snapPoints=item.snapPoints.map(p=>[p[0]-bb.minX,p[1]-bb.minY]);if(!item.rondela){const d=productFor(b);item.portableProduct=d?{...withoutCatalogPrices(cloneData(d)),packSize:d.packSize||1}:{code:boardCode(b),names:{cs:boardCode(b),de:boardCode(b),en:boardCode(b),fr:boardCode(b)},category:b.category,shape:b.shape,w:b.w,h:b.h,t:b.t,packSize:1,productColor:b.color||DEFAULT_COLOR};}delete item.supportParentId;delete item.supportAnchor;if(item.portableProduct)item.portableProduct=withoutCatalogPrices(item.portableProduct);if(item.rondela?.parts)item.rondela.parts=item.rondela.parts.map(p=>({...p,product:withoutCatalogPrices(p.product)}));return item;});openTransfer({format:'itrack-assembly',version:1,units:'mm',name:projectName||transferWords()[8],boards:list},true);}
  function initTransfers(){transferFile=document.createElement('input');transferFile.type='file';transferFile.accept='.itrack,.json';transferFile.hidden=true;document.body.append(transferFile);
    transferDialog=document.createElement('dialog');transferDialog.className='modal';transferDialog.style.maxWidth='440px';transferDialog.innerHTML='<h3></h3><label id="transferNameLabel"></label><input id="transferName" maxlength="120" style="width:100%"><p id="transferInfo"></p><div id="transferPlacement"><p id="transferPlacementNote"></p><div class="modal-grid"><label>X [cm]<input id="transferX" type="number" step="1"></label><label>Y [cm]<input id="transferY" type="number" step="1"></label><label>Z [cm]<input id="transferZ" type="number" step="1"></label><label><span id="transferLayerLabel"></span><select id="transferLayer"></select></label></div></div><div class="modal-actions"><button id="transferClose"></button><button id="transferConfirm" class="it-primary"></button></div>';document.body.append(transferDialog);
    document.getElementById('openRondelaBtn').onclick=()=>{
      // Pojmenované okno: opakované spuštění znovu použije existující okno.
      // Soubor musí být ve stejné složce jako hlavní konfigurátor.
      const url=new URL('itrack_rondela_configurator.html',document.baseURI).href;
      if(typeof window.itrackOpenModule==='function')window.itrackOpenModule('itrack_rondela_configurator.html','ITrackRondelaConfigurator');
      else {const child=window.open(url,'ITrackRondelaConfigurator');if(child)child.focus();}
    };
    document.getElementById('importAssemblyBtn').onclick=()=>{transferRondelaOnly=false;transferFile.click()};document.getElementById('importRondelaBtn').onclick=()=>{transferRondelaOnly=true;transferFile.click()};document.getElementById('exportAssemblyBtn').onclick=exportSelection;document.getElementById('transferClose').onclick=()=>transferDialog.close();
    transferFile.onchange=async()=>{const f=transferFile.files[0];transferFile.value='';if(!f)return;try{if(f.size>50*1024*1024)throw Error(transferWords()[6]);let o=JSON.parse((await f.text()).replace(/^\uFEFF/,''));if(transferRondelaOnly&&o.format!=='itrack-rondela')throw Error(transferWords()[7]);if(o.format==='itrack-rondela')o=decodePortableRondela(o);openTransfer(validateAssembly(o),false);}catch(e){showToast(e.message,5000)}};
    document.getElementById('transferConfirm').onclick=async()=>{try{if(transferExport){const name=document.getElementById('transferName').value.trim()||transferWords()[8],o={...transferPending,name},filename=name.replace(/[<>:"/\\|?*]/g,'_')+'.itrack';if(window.showSaveFilePicker){const handle=await window.showSaveFilePicker({suggestedName:filename,types:[{description:'I-Track',accept:{'application/json':['.itrack']}}]});const wr=await handle.createWritable();await wr.write(JSON.stringify(o));await wr.close()}else {const url=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}transferDialog.close();showToast(transferWords()[11]);return;}
      const layer=Number(document.getElementById('transferLayer').value),xyz=['X','Y','Z'].map(k=>Number(document.getElementById('transfer'+k).value)*10);if(!xyz.every(Number.isFinite))throw Error(transferWords()[6]);if(!layers[layer]||!kbObjLayer(layers[layer])||layers[layer].locked)throw Error(transferWords()[12]);
      const bb=boundsOf(transferPending.boards),origin=coordinateOrigin(),dx=origin.x+xyz[0]-bb.minX,dy=origin.y-xyz[1]-bb.maxY,dz=xyz[2]-Math.min(...transferPending.boards.map(b=>b.z||0));saveForUndo();const group='import-'+Date.now()+'-'+nextId,added=cloneData(transferPending.boards).map(b=>({...b,id:nextId++,x:b.x+dx,y:b.y+dy,z:(b.z||0)+dz,layer,groupId:group,snapPoints:b.snapPoints?.map(p=>[p[0]+dx,p[1]+dy])}));const idMap=new Map(transferPending.boards.map((old,i)=>[old.id,added[i].id]));added.forEach(b=>{if(b.connection){b.connection.rondelaId=idMap.get(b.connection.rondelaId)??null;b.connection.boardId=idMap.get(b.connection.boardId)??null;}});boards.push(...added);selectedIds=new Set(added.map(b=>b.id));primaryId=added[0].id;transferDialog.close();render();fitAll();showToast(transferWords()[10]);
    }catch(e){if(e.name!=='AbortError')showToast(e.message,5000)}};
  }

  initTransfers();
  restoreRememberedCatalog();
  syncPriceControls();
  renderArea();
  renderDraft();
  applyView();

  render();
  applyLanguage();
  setTimeout(fitArea,30);

// I-Track local recovery store. No project data is sent to a server.
const recoveryStore={
  open(){return new Promise((resolve,reject)=>{const r=indexedDB.open('itrack_local_recovery_v1',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('projects'))r.result.createObjectStore('projects');};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});},
  async action(mode,key,value){const db=await this.open();return new Promise((resolve,reject)=>{const tx=db.transaction('projects',mode),store=tx.objectStore('projects');const req=mode==='readonly'?store.get(key):value===undefined?store.delete(key):store.put(value,key);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);tx.oncomplete=()=>db.close();tx.onabort=()=>reject(tx.error);});},
  read(key){return this.action('readonly',key);},write(key,value){return this.action('readwrite',key,value);},remove(key){return this.action('readwrite',key);}
};

  // Autosave includes the existing .itrack project data, plan image, and view settings.
  // Polling the serialised model also catches changes made through canvas pointer handlers.
  const MAIN_RECOVERY_KEY='itrack-layout-autosave-v120';
  let recoveryReady=false,recoveryLast='',recoveryTimer=null,recoveryPending=false;
  const recoveryWords={
    cs:['Nalezen automaticky uložený projekt „{name}“ ({time}).\nChcete obnovit rozpracovanou práci?','Automatické ukládání projektu není dostupné. Práci průběžně ukládejte tlačítkem Uložit.'],
    en:['An automatically saved project „{name}“ ({time}) was found.\nRestore your work?','Automatic saving is unavailable. Save your work manually.'],
    de:['Ein automatisch gespeichertes Projekt „{name}“ ({time}) wurde gefunden.\nArbeit wiederherstellen?','Automatisches Speichern ist nicht verfügbar. Bitte manuell speichern.'],
    fr:['Un projet sauvegardé automatiquement « {name} » ({time}) a été trouvé.\nRestaurer le travail ?','La sauvegarde automatique est indisponible. Enregistrez manuellement.']
  };
  function recoveryPayload(){const data=projectData();delete data.savedAt;return JSON.stringify(data);}
  function scheduleRecovery(){
    if(!recoveryReady)return;
    let json;try{json=recoveryPayload();}catch(e){return;}
    if(json===recoveryLast)return;
    recoveryLast=json;clearTimeout(recoveryTimer);
    recoveryTimer=setTimeout(async()=>{if(recoveryPending)return;recoveryPending=true;try{await recoveryStore.write(MAIN_RECOVERY_KEY,{version:1,savedAt:new Date().toISOString(),data:JSON.parse(json)});}catch(e){console.warn('I-Track autosave:',e);showToast(recoveryWords[currentLang]?.[1]||recoveryWords.cs[1],5500);}finally{recoveryPending=false;}},800);
  }
  async function beginRecovery(){
    try{
      const saved=await recoveryStore.read(MAIN_RECOVERY_KEY);
      if(saved?.version===1&&saved.data&&validateProject(saved.data)){
        const words=recoveryWords[currentLang]||recoveryWords.cs;
        const stamp=new Date(saved.savedAt).toLocaleString(currentLang==='cs'?'cs-CZ':currentLang);
        const question=words[0].replace('{name}',saved.data.name||'I-Track').replace('{time}',stamp);
        if(window.confirm(question)){loadProjectData(saved.data);undoStack=[];redoStack=[];updateHistoryButtons();}
        else await recoveryStore.remove(MAIN_RECOVERY_KEY);
      }
    }catch(e){console.warn('Recovery initialization:',e);showToast((recoveryWords[currentLang]||recoveryWords.cs)[1],6000);}
    recoveryReady=true;recoveryLast='';scheduleRecovery();
    setInterval(scheduleRecovery,1000);
  }
  window.addEventListener('pagehide',()=>{if(recoveryReady){clearTimeout(recoveryTimer);scheduleRecovery();}});
  // v175/v176: Opt-in performance diagnostics. No changes to project data or geometry.
  const perf175={enabled:false,records:new Map(),started:0};
  function perf175Measure(label,original){return function(...args){if(!perf175.enabled)return original.apply(this,args);const start=performance.now();try{return original.apply(this,args);}finally{const duration=performance.now()-start;let entry=perf175.records.get(label);if(!entry){entry={calls:0,total:0,max:0,samples:[]};perf175.records.set(label,entry);}entry.calls++;entry.total+=duration;entry.max=Math.max(entry.max,duration);if(entry.samples.length<1000)entry.samples.push(duration);}};}
  render=perf175Measure('2D / kompletní render()',render);
  renderWithoutLayerControls=perf175Measure('2D / render bez vrstev',renderWithoutLayerControls);
  renderPlan=perf175Measure('2D / půdorys',renderPlan);
  drawAxon=perf175Measure('3D / rasterizace jednoho pohledu',drawAxon);
  draw3D=perf175Measure('3D / aktualizace pohledů',draw3D);
  findPartCollisions=perf175Measure('Kolize / přesná kontrola',findPartCollisions);
  syncSupports=perf175Measure('Podpěry / aktualizace',syncSupports);
  loadProjectData=perf175Measure('Projekt / načtení dat',loadProjectData);
  addBoard=perf175Measure('Díly / přidání',addBoard);
  const perf175Labels={cs:['Měření výkonu','Spustit měření','Zastavit měření','Vynulovat','Export CSV','Měření vypnuto','Měření zapnuto','Operace','Volání','Celkem ms','Průměr ms','Maximum ms','95. percentil ms','Díly','Tip: načtěte testovací projekt a pracujte v 2D i 3D. Výsledky se počítají pouze při zapnutém měření.'],en:['Performance','Start measuring','Stop measuring','Reset','Export CSV','Measurement off','Measurement on','Operation','Calls','Total ms','Average ms','Maximum ms','95th percentile ms','Parts','Tip: load the test project and work in 2D and 3D. Timing runs only when enabled.'],de:['Leistungsmessung','Messung starten','Messung stoppen','Zurücksetzen','CSV exportieren','Messung aus','Messung an','Vorgang','Aufrufe','Gesamt ms','Mittel ms','Maximum ms','95. Perzentil ms','Teile','Tipp: Testprojekt laden und in 2D und 3D arbeiten. Messung nur bei Aktivierung.'],fr:['Performances','Démarrer la mesure','Arrêter la mesure','Réinitialiser','Exporter CSV','Mesure désactivée','Mesure active','Opération','Appels','Total ms','Moyenne ms','Maximum ms','95e centile ms','Pièces','Conseil : charger le projet test et utiliser les vues 2D et 3D. Mesure uniquement si activée.']} ;
  const perf175Css=document.createElement('style');perf175Css.textContent='#perf175Panel{position:fixed;right:16px;bottom:16px;z-index:75;width:min(650px,calc(100vw - 32px));max-height:65vh;overflow:auto;background:white;border:1px solid #89919b;border-radius:8px;box-shadow:0 4px 20px #0003;padding:12px;font:12px Arial,sans-serif}#perf175Panel[hidden]{display:none}#perf175Panel button{font-size:12px;padding:5px 8px}#perf175Panel .perf-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}#perf175Panel .perf-actions{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}#perf175Panel table{width:100%;border-collapse:collapse;font-size:11px}#perf175Panel td,#perf175Panel th{padding:5px 4px;border-bottom:1px solid #ddd;text-align:right}#perf175Panel td:first-child,#perf175Panel th:first-child{text-align:left}#perf175Button{position:fixed;right:16px;bottom:16px;z-index:74;font:12px Arial,sans-serif;border:1px solid #555;border-radius:6px;background:white;padding:7px 10px;box-shadow:0 2px 8px #0002}';document.head.append(perf175Css);
  const perf175Button=document.createElement('button');perf175Button.id='perf175Button';perf175Button.type='button';perf175Button.textContent='⏱ '+staticLabel('perf');document.body.append(perf175Button);document.addEventListener('itrack-language',()=>{perf175Button.textContent='⏱ '+staticLabel('perf');perf175Update();});
  const perf175Panel=document.createElement('section');perf175Panel.id='perf175Panel';perf175Panel.hidden=true;perf175Panel.innerHTML='<div class="perf-head"><strong id="perf175Title"></strong><button type="button" id="perf175Close" aria-label="Close">×</button></div><div class="perf-actions"><button type="button" id="perf175Toggle"></button><button type="button" id="perf175Reset"></button><button type="button" id="perf175Export"></button></div><div id="perf175Status"></div><p id="perf175Hint"></p><table><thead id="perf175Head"></thead><tbody id="perf175Body"></tbody></table>';document.body.append(perf175Panel);
  function perf175Words(){return perf175Labels[currentLang]||perf175Labels.cs;}
  function perf175Rows(){return [...perf175.records].map(([name,r])=>{const samples=[...r.samples].sort((a,b)=>a-b);return {name,...r,mean:r.total/r.calls,p95:samples.length?samples[Math.min(samples.length-1,Math.ceil(samples.length*.95)-1)]:0};}).sort((a,b)=>b.total-a.total);}
  function perf175Update(){if(perf175Panel.hidden)return;const w=perf175Words();perf175Button.textContent='⏱ '+staticLabel('perf');document.getElementById('perf175Title').textContent=w[0];document.getElementById('perf175Toggle').textContent=w[perf175.enabled?2:1];document.getElementById('perf175Reset').textContent=w[3];document.getElementById('perf175Export').textContent=w[4];document.getElementById('perf175Status').textContent=w[perf175.enabled?6:5]+' · '+w[13]+': '+boards.length;document.getElementById('perf175Hint').textContent=w[14];const head=document.getElementById('perf175Head');head.replaceChildren();const hr=document.createElement('tr');[w[7],w[8],w[9],w[10],w[11],w[12]].forEach(v=>{const th=document.createElement('th');th.textContent=v;hr.append(th);});head.append(hr);const body=document.getElementById('perf175Body');body.replaceChildren();perf175Rows().forEach(r=>{const tr=document.createElement('tr');[r.name,r.calls,r.total.toFixed(1),r.mean.toFixed(2),r.max.toFixed(2),r.p95.toFixed(2)].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.append(td);});body.append(tr);});}
  perf175Button.onclick=()=>{perf175Panel.hidden=!perf175Panel.hidden;perf175Update();};
  document.getElementById('perf175Close').onclick=()=>{perf175Panel.hidden=true;};
  document.getElementById('perf175Toggle').onclick=()=>{perf175.enabled=!perf175.enabled;perf175Update();};
  document.getElementById('perf175Reset').onclick=()=>{perf175.records.clear();perf175Update();};
  document.getElementById('perf175Export').onclick=()=>{const w=perf175Words();const header=[w[7],w[8],w[9],w[10],w[11],w[12]];const rows=perf175Rows().map(r=>[r.name,r.calls,r.total.toFixed(3),r.mean.toFixed(3),r.max.toFixed(3),r.p95.toFixed(3)]);const csv=[header,...rows].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='itrack_v175_performance.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);};
  // Keep the table responsive without a background performance cost when diagnostics are hidden.
  perf175Panel.addEventListener('click',()=>queueMicrotask(perf175Update));
    // ===== KROK 2 (sestavení jednoho programu): vrstvy drah a vlastní vrstvy =====
    function kbT(s){return window.__kbL?__kbL(s):s;}
    function kbTrackLayers(){return [{id:6,name:"dráhy",kind:"track",locked:false,color:"#e7c985",visible:true,hideLabels:false,transparency:0},{id:7,name:"dráhy – patro 2",kind:"track",locked:false,color:"#c9a45c",visible:true,hideLabels:false,transparency:0}];}
    function kbObjLayer(l){return !!l&&!l.deleted&&l.id!==4&&l.id!==5;}
    function kbBoardLayer(){return kbObjLayer(layers[activeLayer])?activeLayer:kbFallbackLayer("obj");}
    // ===== KROK 17: pořadí vrstev (l.ord) a mazání vrstev (l.deleted) =====
    // Index vrstvy = její trvalé id (odkazy b.layer / s.layer se nemění); pořadí kreslení a v panelu určuje l.ord.
    // plán (4) a místnost (5) jsou vždy dole a nepřesouvají se.
    function kbRank(l){if(!l)return 0;if(l.id===5)return -1e6;if(l.id===4)return -1e6+1;return Number.isFinite(l.ord)?l.ord:l.id;}
    function kbLayerRank(i){return kbRank(layers[i??1]);}
    function kbLayersSorted(){return layers.filter(l=>!l.deleted).sort((a,b)=>kbRank(b)-kbRank(a));}
    function kbIsTrackL(l){return l.kind==="track";}
    function kbFallbackLayer(kind){const L=kbLayersSorted().filter(kbObjLayer);const pref=kind==="track"?[6,7]:[1,0,2,3];
      for(const i of pref)if(kbObjLayer(layers[i]))return i;const same=L.filter(l=>kbIsTrackL(l)===(kind==="track"));const pick=(same.length?same:L).at(-1);return pick?pick.id:1;}
    function kbCanDeleteLayer(l){if(!l||l.deleted||l.id===4||l.id===5)return false;return layers.some(x=>x!==l&&kbObjLayer(x)&&kbIsTrackL(x)===kbIsTrackL(l));}
    function kbLayerObjCount(id){const nb=boards.filter(b=>(b.layer??1)===id).length;return nb+(window.ITrackBridge?.countOnLayer?ITrackBridge.countOnLayer(id):0);}
    function kbDeleteLayerNow(l){saveForUndo();const id=l.id,before=boards.length;
      boards=boards.filter(b=>(b.layer??1)!==id);
      boards=boards.filter(b=>b.supportParentId==null||boards.some(p=>p.id===b.supportParentId));
      const nB=before-boards.length,nT=window.ITrackBridge?.deleteOnLayer?ITrackBridge.deleteOnLayer(id):0;
      selectedIds=new Set([...selectedIds].filter(x=>boards.some(b=>b.id===x)));if(!selectedIds.has(primaryId))primaryId=[...selectedIds].at(-1)??null;
      l.deleted=true;if(activeLayer===id)activeLayer=kbFallbackLayer(kbIsTrackL(l)?"track":"obj");
      render();showToast(nB+nT?kbLT("Vrstva „{0}“ byla smazána i s objekty (počet: {1}). Ctrl+Z vrátí.",[layerName(l),nB+nT]):kbLT("Vrstva „{0}“ byla smazána. Ctrl+Z vrátí.",[layerName(l)]),5000);}
    function kbLT(k,a){return kbT(k).replace(/\{(\d+)\}/g,(x,i)=>String(a[+i]));}
    function kbAskDeleteLayer(l){if(!kbCanDeleteLayer(l))return;const n=kbLayerObjCount(l.id);if(!n){kbDeleteLayerNow(l);return;}
      const d=document.createElement("dialog");d.className="kb-ldel-dlg";
      const h=document.createElement("h3");h.textContent=kbT("Vrstva není volná");
      const p1=document.createElement("p");p1.textContent=kbLT("Vrstva „{0}“ obsahuje objekty (základní desky, rámy, sloupky, dráhy) – počet: {1}.",[layerName(l),n]);
      const p2=document.createElement("p");p2.textContent=kbT("Smazat vrstvu i se všemi objekty? Krok vrátíte Ctrl+Z.");
      const btns=document.createElement("div");btns.className="kb-ldel-btns";
      const cancel=document.createElement("button");cancel.type="button";cancel.textContent=kbT("Zrušit");
      const go=document.createElement("button");go.type="button";go.className="kb-ldel-go";go.textContent=kbT("Smazat");
      btns.append(cancel,go);d.append(h,p1,p2,btns);document.body.append(d);
      const close=()=>{d.close();d.remove();};cancel.onclick=close;d.addEventListener("cancel",e=>{e.preventDefault();close();});
      go.onclick=()=>{close();kbDeleteLayerNow(l);};d.showModal();cancel.focus();}
    function kbMoveLayer(id,to){const mv=kbLayersSorted().filter(l=>l.id!==4&&l.id!==5);const from=mv.findIndex(l=>l.id===id);if(from<0)return false;
      to=Math.max(0,Math.min(mv.length-1,to));if(from===to)return false;saveForUndo();const [x]=mv.splice(from,1);mv.splice(to,0,x);const n=mv.length;mv.forEach((l,i)=>l.ord=n-i);render();return true;}
    function kbLayerRow17(l,row,box){row.dataset.lid=l.id;const movable=l.id!==4&&l.id!==5;row.dataset.mv=movable?"1":"0";
      const grip=document.createElement("span");grip.className="kb-lgrip";
      if(movable){grip.textContent="⋮⋮";grip.tabIndex=0;grip.setAttribute("role","button");const t=kbT("Přetáhněte nahoru nebo dolů – změní pořadí vrstev (Alt+↑ / Alt+↓)");grip.title=t;grip.setAttribute("aria-label",t+": "+layerName(l));
        const refocus=()=>{const g=document.querySelector('#layerControls .layer-row[data-lid="'+l.id+'"] .kb-lgrip');if(g)g.focus();};
        grip.onkeydown=e=>{if(e.key!=="ArrowUp"&&e.key!=="ArrowDown")return;e.preventDefault();e.stopPropagation();const mv=kbLayersSorted().filter(x=>x.id!==4&&x.id!==5);const i=mv.findIndex(x=>x.id===l.id);
          if(kbMoveLayer(l.id,i+(e.key==="ArrowUp"?-1:1)))refocus();};
        grip.onpointerdown=e=>{if(e.button)return;e.preventDefault();const rows=[...box.querySelectorAll('.layer-row[data-mv="1"]')];const from=rows.indexOf(row);if(from<0)return;let to=from;
          try{grip.setPointerCapture(e.pointerId);}catch(_){}row.classList.add("kb-ldrag");document.body.classList.add("kb-ldragging");
          const mark=()=>rows.forEach((r,i)=>{r.classList.toggle("kb-drop-above",i===to&&to<from);r.classList.toggle("kb-drop-below",i===to&&to>from);});
          const move=ev=>{let t=0;for(let i=0;i<rows.length;i++){const rc=rows[i].getBoundingClientRect();if(ev.clientY>=rc.top)t=i;}to=t;mark();};
          const end=ev=>{grip.removeEventListener("pointermove",move);grip.removeEventListener("pointerup",end);grip.removeEventListener("pointercancel",end);
            rows.forEach(r=>r.classList.remove("kb-drop-above","kb-drop-below","kb-ldrag"));document.body.classList.remove("kb-ldragging");
            if(ev.type==="pointerup"&&to!==from)kbMoveLayer(l.id,to);};
          grip.addEventListener("pointermove",move);grip.addEventListener("pointerup",end);grip.addEventListener("pointercancel",end);};}
      row.prepend(grip);
      const del=document.createElement("button");del.type="button";del.className="kb-ldel";del.textContent="🗑";
      const can=kbCanDeleteLayer(l);del.disabled=!can;
      del.title=can?kbT("Smazat vrstvu"):(l.id===4||l.id===5)?kbT("Tuto vrstvu nelze smazat."):kbT("Poslední vrstvu svého druhu nelze smazat.");
      del.setAttribute("aria-label",del.title+": "+layerName(l));del.onclick=e=>{e.stopPropagation();kbAskDeleteLayer(l);};row.append(del);}
    function kbMergeLayers(saved){const d=defaultLayers(),arr=Array.isArray(saved)?saved:[],n=Math.max(d.length,arr.length),out=[];
      for(let i=0;i<n;i++){const s=arr[i]&&typeof arr[i]==="object"?cloneData(arr[i]):{};const base=d[i]||{id:i,name:"vrstva "+i,kind:s.kind==="track"?"track":"obj",locked:false,color:"#cccccc",visible:true,hideLabels:false,transparency:0};
        out.push({...base,...s,id:i,kind:base.kind==="track"||s.kind==="track"?"track":(base.kind||"obj"),locked:!!(s.locked??base.locked),visible:(s.visible??base.visible)!==false,hideLabels:!!(s.hideLabels??base.hideLabels),transparency:Math.max(0,Math.min(100,Number(s.transparency??base.transparency)||0))});}
      return out;}
    function kbLayerRow(l,row,swatch,name){
      swatch.classList.add("kb-swatch");swatch.title=kbT("Změnit barvu vrstvy");swatch.tabIndex=0;swatch.setAttribute("role","button");
      const pick=()=>{const c=document.createElement("input");c.type="color";c.value=l.color;c.style.cssText="position:fixed;left:-100px;top:0;opacity:0";document.body.append(c);
        c.onchange=()=>{saveForUndo();l.color=c.value;c.remove();render();};c.onblur=()=>setTimeout(()=>c.remove(),300);c.click();};
      swatch.onclick=pick;swatch.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick();}};
      const wrap=document.createElement("span");wrap.className="kb-lname-wrap";name.replaceWith(wrap);wrap.append(name);
      const pen=document.createElement("button");pen.type="button";pen.className="kb-lrename";pen.textContent="✎";pen.title=kbT("Přejmenovat vrstvu");pen.setAttribute("aria-label",kbT("Přejmenovat vrstvu")+": "+layerName(l));wrap.append(pen);
      const edit=()=>{const inp=document.createElement("input");inp.type="text";inp.value=layerName(l);inp.className="kb-lname-edit";wrap.replaceChildren(inp);inp.focus();inp.select();
        let done=false;const commit=ok=>{if(done)return;done=true;const v=inp.value.trim();if(ok&&v&&v!==layerName(l)){saveForUndo();l.name=v;l.customName=v;}render();};
        inp.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();commit(true);}else if(e.key==="Escape"){e.preventDefault();commit(false);}e.stopPropagation();};inp.onblur=()=>commit(true);};
      pen.onclick=e=>{e.stopPropagation();edit();};
      if(!(l.id===4||l.id===5)){name.title=kbT("Dvojklikem přejmenujete vrstvu");name.ondblclick=edit;}}
    function kbLayerAdd(box){const row=document.createElement("div");row.className="kb-layer-add";
      const b=document.createElement("button");b.type="button";b.textContent=kbT("+ Přidat vrstvu");b.title=kbT("Přidat vrstvu – může obsahovat základní desky, rámy, ostatní díly i dráhy");
      b.onclick=()=>{saveForUndo();const id=layers.length;const nm=kbT("vrstva")+" "+(layers.filter(x=>kbObjLayer(x)).length+1);
        const ord=Math.max(0,...layers.filter(x=>!x.deleted&&x.id!==4&&x.id!==5).map(kbRank))+1;layers.push({id,ord,name:nm,customName:nm,kind:"obj",locked:false,color:["#f6b26b","#93c47d","#76a5af","#8e7cc3","#e06666","#d9b779"][id%6],visible:true,hideLabels:false,transparency:0});activeLayer=id;render();};
      row.append(b);box.append(row);}
    // ===== KROK 4: odkazy na díly ve výkazu =====
    function kbFlash(pts){const svgEl=document.getElementById("workspace");const g=make("g",{class:"kb-flash","pointer-events":"none"});
      g.append(make("polygon",{points:pts.map(p=>p.join(",")).join(" "),fill:"none",stroke:"#f59e0b","stroke-width":6,"vector-effect":"non-scaling-stroke"}));svgEl.append(g);setTimeout(()=>g.remove(),2600);}
    function kbShowPoly(pts){const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),minX=Math.min(...xs),minY=Math.min(...ys),maxX=Math.max(...xs),maxY=Math.max(...ys);
      fitBounds({minX,minY,maxX,maxY,w:maxX-minX,h:maxY-minY},.9,350);}
    function kbGotoBoard(id){const b=boards.find(x=>x.id===id);if(!b)return;document.getElementById("partsDialog").close();if(main3D)document.getElementById("toggle3D").click();
      if(window.ITrackBridge)ITrackBridge.clearSel();selectOnly(id);render();const pts=boardPolygonPoints(b);kbShowPoly(pts);setTimeout(()=>kbFlash(pts),60);}
    function kbGotoSeg(id){document.getElementById("partsDialog").close();if(main3D)document.getElementById("toggle3D").click();if(!window.ITrackBridge)return;
      selectOnly(null);render();const pts=ITrackBridge.showSeg(id);if(pts){kbShowPoly(pts);setTimeout(()=>kbFlash(pts),60);}}
    function kbLinkifyParts(bill){const T=s=>window.__kbL?__kbL(s):s;
      const link=(root,kind)=>{if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];let n;while((n=w.nextNode()))if(/#\d+/.test(n.nodeValue)&&!n.parentNode.closest(".kb-goto"))nodes.push(n);
        for(const t of nodes){const frag=document.createDocumentFragment();let last=0;t.nodeValue.replace(/#(\d+)/g,(mm,num,off)=>{frag.append(t.nodeValue.slice(last,off));
          const a=document.createElement("button");a.type="button";a.className="kb-goto";a.textContent=mm;a.title=T("Ukázat díl ve výkresu");a.onclick=()=>kind==="seg"?kbGotoSeg(+num):kbGotoBoard(+num);frag.append(a);last=off+mm.length;return mm;});
          frag.append(t.nodeValue.slice(last));t.replaceWith(frag);}};
      link(document.getElementById("partsSupports"),"board");link(document.querySelector("#partsCollisions ul"),"board");
      const body=document.getElementById("partsBody");bill.rows.forEach((r,i)=>{if(r.kbTrack)link(body.children[i]?.children[1],"seg");});
      // dráhy s chybou sloupků: odkaz do Kontrol v panelu Vyvýšené dráhy
      const note=document.getElementById("partsNote");if(window.ITrackBridge&&ITrackBridge.errCount()&&!note.querySelector(".kb-goto-chk")){const a=document.createElement("button");a.type="button";a.className="kb-goto kb-goto-chk";a.textContent=T("Ukázat v Kontrolách");a.onclick=()=>{document.getElementById("partsDialog").close();ITrackBridge.openChecks();};note.append(" ",a);}}
    // ===== KROK 4: jednotný vzhled oken =====
    function kbDialogChrome(d){if(!d||d.dataset.kbChrome)return;d.dataset.kbChrome="1";d.classList.add("kb-dlg");
      const T=s=>window.__kbL?__kbL(s):s;
      let x=[...d.querySelectorAll("button")].find(b=>/^[×✕]$/.test(b.textContent.trim()));
      const closeBtn=()=>[...d.querySelectorAll("button")].find(b=>b!==x&&/^(Zavřít|Zrušit|Close|Cancel|Schließen|Abbrechen|Fermer|Annuler)$/i.test(b.textContent.trim())&&!b.classList.contains("it-primary"));
      if(!x){x=document.createElement("button");x.type="button";x.className="kb-dlg-x";x.textContent="×";x.onclick=()=>{const c=closeBtn();if(c)c.click();else d.close();};d.prepend(x);}
      else x.classList.add("kb-dlg-x2");
      x.title=T("Zavřít");x.setAttribute("aria-label",T("Zavřít"));}
    for(const k of ["showModal","show"]){const orig=HTMLDialogElement.prototype[k];HTMLDialogElement.prototype[k]=function(...a){try{kbDialogChrome(this);}catch(e){}return orig.apply(this,a);};}
    window.ITrackMain={importCatalogText:t=>importCatalogText(t),importPriceText:t=>installPriceList(parsePriceList(t))/* KROK 53: data se načítají jen v pravém panelu */,unsupportedIds:()=>findUnsupportedBoards().map(b=>b.id)/* KROK 49 */,recheckCollisions:()=>scheduleCollisionCheck()/* KROK 45 */,get dragging(){return !!(drag&&drag.dragging);}/* KROK 43 */,get boards(){return boards;},get notes(){return kbNotes;},get layers(){return layers;},get selectedCount(){return selectedIds.size;},get main3D(){return main3D;},
      get selectedBoards(){return boards.filter(b=>selectedIds.has(b.id));},get activeLayer(){return activeLayer;},get zMeasureMode(){return zMeasureMode;},get zMeasureIds(){return zMeasureIds.slice();},get lang(){return currentLang;},get pickFaces(){return orbitPickFaces;},
      setZMeasureIds(ids){zMeasureIds=ids.slice();updateVerticalMeasure();},
      // KROK 12: operace s celým výběrem
      selBoardsAll:()=>numericMoveSelection().filter(b=>!isSaCol(b)),
      get busy(){return !!(drawingArea||supportType||zMeasureMode||(saReady&&saEdit)||connectionSource);},
      openMovePanel:()=>openMovePanel(),syncBoardPalette:()=>renderSwapControl(),
      rotateBoardsAround(list,cx,cy,dir){for(const b of list){const dx=b.x+b.w/2-cx,dy=b.y+b.h/2-cy,n=dir>0?[cx-dy,cy+dx]:[cx+dy,cy-dx];
        b.rot=((((b.rot||0)+90*dir)%360)+360)%360;if(b.shape==="rect")[b.w,b.h]=[b.h,b.w];b.x=n[0]-b.w/2;b.y=n[1]-b.h/2;delete b.snapPoints;}},
      // desky jsou hotové výrobky: zrcadlí se jejich poloha, deska sama se nepřevrací
      mirrorBoardsAround(list,axis,cx,cy){for(const b of list){if(axis==='v')b.y=2*cy-(b.y+b.h);else b.x=2*cx-(b.x+b.w);delete b.snapPoints;}},
      duplicateBoardsBy(list,dx,dy,gmap){const copies=list.map(x=>({...cloneData(x),id:nextId++,x:x.x+dx,y:x.y+dy,groupId:x.groupId?gmap(x.groupId):null}));copies.forEach(c=>delete c.snapPoints);
        boards.push(...copies);selectedIds=new Set(copies.map(c=>c.id));primaryId=copies[0]?.id??null;return copies.map(c=>c.id);},
      deleteSelection(){saveForUndo();if(window.ITrackBridge&&ITrackBridge.selIds().length)ITrackBridge.deleteSelected(true);
        const ids=new Set(numericMoveSelection().map(b=>b.id));boards=boards.filter(b=>!ids.has(b.id));selectedIds.clear();primaryId=null;render();},
      selectIds(ids){selectedIds=new Set(ids);primaryId=ids[0]??null;render();},
      syncTools(){renderLayerControls();updateSummary();},layerName:l=>layerName(l),fallbackLayer:k=>kbFallbackLayer(k),layersSorted:()=>kbLayersSorted(),
      clearSelection,saveForUndo,fitAll,render,saChecks:()=>saChecks(),saShow:id=>saShow(id),saSig:()=>saSig(),requestOrbit:()=>requestOrbitRender(),visibleBoard:b=>visibleBoard(b),boardPolygon:b=>boardPolygonPoints(b),surfacesAt:(x,y,o)=>kbSurfacesAt(x,y,o||{}),boardsAt:(x,y)=>boards.filter(b=>{if(!visibleBoard(b)||layerOf(b).locked)return false;let p;try{p=boardPolygonPoints(b);}catch(e){return false;}return p?.length&&kbPtIn(p,x,y);}).sort((a,b)=>((b.z??0)+(b.t||0))-((a.z??0)+(a.t||0))).map(b=>b.id),boardName:id=>{const b=boards.find(q=>q.id===id);return b?(b.atyp?'atyp':boardCode(b)):'';},/* KROK 73 */pickSurfaceAt:(x,y,o,cb)=>kbPickSurfaceAt(x,y,o||{},cb),clickMode:o=>kbStartClickMode(o),cursorLabel:(layer,x,y,text,k,color)=>kbCursorLabel(layer,x,y,text,k,color),/* KROK 68 */hiddenStation:b=>{if(!b||b.rondela||!hasTwoTrackLevels(b))return null;const z=b.z??0;return {lower:z+60,ceil:z+220,top:z+(b.t||260),supports:hiddenStationSolids(b,z).filter(s=>Math.abs(s.height-160)<0.5).map(s=>s.pts.map(p=>[p[0],p[1]]))};},/* KROK 64: skryté nádraží – dno (Z+60), strop (Z+220), sloupky */boardLabel:b=>boardCode(b),boardName:b=>{let n='';try{const d=productFor(b);n=d?partName(d):'';}catch(e){}const c=boardCode(b);return n&&n!==c?`${c} (${n})`:c;},svg};
    // přepínač světlého / tmavého vzhledu (volba se pamatuje v prohlížeči)
    {const btn=document.getElementById("kbTheme");const sync=()=>{const dark=document.documentElement.dataset.theme==="dark";const t=dark?kbT("Světlý vzhled"):kbT("Tmavý vzhled");btn.title=t;btn.setAttribute("aria-label",t);btn.setAttribute("aria-pressed",String(dark));
        btn.innerHTML=dark?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>':'<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';};
      window.KB_themeSync=sync;if(btn){sync();btn.onclick=()=>{const dark=document.documentElement.dataset.theme!=="dark";if(dark)document.documentElement.dataset.theme="dark";else delete document.documentElement.dataset.theme;try{localStorage.setItem("itrack_theme",dark?"dark":"light");}catch(e){}sync();draw3D();requestOrbitRender();if(window.KB_I18N)KB_I18N.apply();};}}
    beginRecovery();
  })();
