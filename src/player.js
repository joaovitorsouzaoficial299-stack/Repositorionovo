const root=document.querySelector("#player-root");
const params=new URLSearchParams(location.search);
const screenId=params.get("screen")||"screen-01";
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
function openDb(){return new Promise((resolve,reject)=>{const r=indexedDB.open("indoor-media-db",1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("assets"))r.result.createObjectStore("assets",{keyPath:"id"});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function getAsset(id){const db=await openDb();return new Promise((resolve,reject)=>{const tx=db.transaction("assets","readonly");const req=tx.objectStore("assets").get(id);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error);});}
async function play(){
 const screens=read("indoor-screens",[]),media=read("indoor-media",[]),playlists=read("indoor-playlists",[]);
 const screen=screens.find(s=>s.id===screenId)||screens[0];
 if(!screen){root.innerHTML='<div class="player-empty"><div class="player-mark">IN<span>•</span></div><h1>Tela não cadastrada</h1><small>Confira o identificador informado no endereço.</small></div>';return;}
 const assigned=media.filter(m=>(m.screenIds||[]).includes(screen.id));
 const playlist=playlists.find(p=>p.id===screen.playlistId);
 const playlistItems=(playlist?.items||[]).map(id=>media.find(m=>m.id===id)).filter(Boolean);
 const queue=assigned.length?assigned:playlistItems;
 if(!queue.length){root.innerHTML='<div class="player-empty"><div class="player-mark">IN<span>•</span></div><p>PLAYER INDOOR</p><h1>'+screen.name+'</h1><small>Nenhuma mídia vinculada a esta tela.</small></div><div class="player-status"><span></span> AGUARDANDO MÍDIA</div>';return;}
 const fit=screen.mediaFit||"contain";
 const resolutionLabel=({auto:"AUTO","1280x720":"HD","1920x1080":"FULL HD","3840x2160":"4K"})[screen.outputResolution||"auto"]||"AUTO";
 root.innerHTML='<div id="player-stage" class="player-stage '+fit+'"></div><div class="player-status"><span></span> '+screen.name+' · '+resolutionLabel+'</div>';
 const stage=document.querySelector("#player-stage");
 stage.dataset.resolution=screen.outputResolution||"auto";
 let index=0,objectUrl=null,advanceTimer=null;
 async function showNext(){
  const item=queue[index];
  const asset=await getAsset(item.id).catch(()=>null);
  if(!asset?.blob){index=(index+1)%queue.length;showNext();return;}
  if(objectUrl)URL.revokeObjectURL(objectUrl);
  if(advanceTimer)clearTimeout(advanceTimer);
  objectUrl=URL.createObjectURL(asset.blob);
  stage.innerHTML="";
  if(item.type==="video"){
   const video=document.createElement("video");video.autoplay=true;video.muted=true;video.playsInline=true;video.src=objectUrl;stage.appendChild(video);
   video.onended=()=>{index=(index+1)%queue.length;showNext();};
   video.onerror=()=>{index=(index+1)%queue.length;showNext();};
   await video.play().catch(()=>{const hint=document.createElement("button");hint.className="tap-to-play";hint.textContent="Toque para iniciar";hint.onclick=()=>video.play().catch(()=>{});stage.appendChild(hint);});
  }else{
   const img=document.createElement("img");img.src=objectUrl;img.alt=item.name;stage.appendChild(img);
   advanceTimer=setTimeout(()=>{index=(index+1)%queue.length;showNext();},Math.max(5,Number(screen.imageDuration)||10)*1000);
  }
 }
 await showNext();
}
play().catch(error=>{console.error(error);root.innerHTML='<div class="player-empty"><h1>Erro ao carregar a programação</h1><small>Verifique os arquivos vinculados à tela.</small></div>';});
