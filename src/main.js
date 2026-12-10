import "./styles.css";
import { createIcons, LayoutDashboard, Monitor, Users, Images, ListVideo, CalendarDays, ChartNoAxesCombined, Settings, Search, Bell, Plus, Upload, MoreHorizontal, CircleHelp, ChevronDown, ChevronRight, Wifi, WifiOff, Play, Pause, Clock3, MapPin, Video, Image as ImageIcon, ArrowUpRight, ArrowDownRight, MonitorPlay, X, Check, Trash2, ExternalLink, Power, RefreshCw, Building2, HardDrive, Activity, SlidersHorizontal, Menu, Pencil, Copy, Eye, Smartphone, CalendarClock, Radio, LayoutTemplate, FileImage, Rss, Sparkles, Folder, Megaphone, Grid2x2, Layers } from "lucide";

const icons = { LayoutDashboard, Monitor, Users, Images, ListVideo, CalendarDays, ChartNoAxesCombined, Settings, Search, Bell, Plus, Upload, MoreHorizontal, CircleHelp, ChevronDown, ChevronRight, Wifi, WifiOff, Play, Pause, Clock3, MapPin, Video, ImageIcon, ArrowUpRight, ArrowDownRight, MonitorPlay, X, Check, Trash2, ExternalLink, Power, RefreshCw, Building2, HardDrive, Activity, SlidersHorizontal, Menu, Pencil, Copy, Eye, Smartphone, CalendarClock, Radio, LayoutTemplate, FileImage, Rss, Sparkles, Folder, Megaphone, Grid2x2, Layers };

const seedClients = [];
const seedScreens = [];
const seedMedia = [];
const seedPlaylists = [];

const seedSchedules = [];
if (!localStorage.getItem("indoor-clean-start-v2")) {
  ["indoor-clients","indoor-screens","indoor-media","indoor-playlists","indoor-schedules"].forEach(key=>localStorage.removeItem(key));
  localStorage.setItem("indoor-clean-start-v2","1");
}
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
let clients = load("indoor-clients", seedClients);
let screens = load("indoor-screens", seedScreens);
let media = load("indoor-media", seedMedia);
let playlists = load("indoor-playlists", seedPlaylists);
let schedules = load("indoor-schedules", seedSchedules);
let currentPage = "overview";\nlet screenTab = "terminals";
let moreExpanded = false;
let selectedClient = null;
let modal = null;
let toastTimer;
let activePreviewUrl = null;

function persist() {
  localStorage.setItem("indoor-clients", JSON.stringify(clients));
  localStorage.setItem("indoor-screens", JSON.stringify(screens));
  localStorage.setItem("indoor-media", JSON.stringify(media));
  localStorage.setItem("indoor-playlists", JSON.stringify(playlists));
  localStorage.setItem("indoor-schedules", JSON.stringify(schedules));
}
function icon(name, size=18) { return `<i data-lucide="${name}" width="${size}" height="${size}"></i>`; }
function clientName(id) { return clients.find(c=>c.id===id)?.name || "Cliente não identificado"; }
function statusTag(status) { return status==="online" ? '<span class="status online"><i></i> Online</span>' : status==="offline" ? '<span class="status offline"><i></i> Offline</span>' : status==="attention" ? '<span class="status paused"><i></i> Com erro</span>' : '<span class="status paused"><i></i> Pausado</span>'; }
function screenStatusTag(screen) { return !screen.lastSeenAt && screen.lastSeen==="Nunca conectado" ? '<span class="status offline"><i></i> Sem comunicação</span>' : statusTag(screen.status); }
function pageTitle() {
 const titles={overview:["Visão geral","Acompanhe sua operação de mídia indoor em um só lugar."],clients:["Clientes","Gerencie os estabelecimentos conectados à sua rede."],screens:["Telas","Monitore e configure cada dispositivo da sua operação."],media:["Biblioteca de mídia","Organize vídeos e imagens para suas campanhas."],playlists:["Playlists","Monte sequências de anúncios para cada grupo de telas."],schedule:["Programação","Defina quando cada playlist deve ser exibida."],reports:["Relatórios","Acompanhe a disponibilidade e a atividade das telas."],channels:["Canais","Organize fontes e conteúdos que alimentam suas telas."],layouts:["Layouts","Monte a composição visual exibida nas TVs."],templates:["Templates","Comece com modelos prontos de comunicação."],feeds:["Feeds RSS","Exiba informações atualizadas de fontes RSS."],studio:["Studio","Crie e edite conteúdos para sua operação."],files:["Arquivos","Consulte e organize seus arquivos enviados."],locations:["Locais","Organize suas telas por endereço e unidade."],reportMedia:["Relatórios por mídia","Veja o desempenho e a distribuição de cada mídia."],reportScreens:["Relatórios por terminal","Acompanhe a atividade individual de cada terminal."],murals:["Murais","Gerencie murais e comunicados da operação."]};
 return titles[currentPage]||titles.overview;
}
function navItem(id,label,ico) { return `<button class="nav-item ${currentPage===id?"active":""}" data-page="${id}">${icon(ico)}<span>${label}</span>${id==="screens"?'<span class="nav-count">'+screens.length+'</span>':""}</button>`; }

function shell() {
 const [title,subtitle]=pageTitle();
 return `
 <div class="app-shell">
  <aside class="sidebar" id="sidebar">
   <div class="brand"><div class="brand-symbol">in<span>•</span></div><div><strong>indoor</strong><small>MEDIA CONTROL</small></div><button class="mobile-close" data-action="close-menu">${icon("x")}</button></div>
   <div class="workspace"><div class="workspace-avatar">IN</div><div><strong>Minha operação</strong><small>Plano demonstração</small></div>${icon("chevron-down",15)}</div>
   <div class="nav-label">MENU PRINCIPAL</div>
   <nav>${navItem("overview","Visão geral","layout-dashboard")}${navItem("clients","Clientes","users")}${navItem("screens","Telas","monitor")}${navItem("media","Biblioteca de mídia","images")}${navItem("playlists","Playlists","list-video")}${navItem("schedule","Programação","calendar-days")}${navItem("reports","Relatórios","chart-no-axes-combined")}<button class="nav-item more-toggle ${moreExpanded?"active":""}" data-action="toggle-more">${icon("grid-2x2")}<span>Mais</span>${icon(moreExpanded?"chevron-down":"chevron-right",14)}</button>${moreExpanded?`<div class="more-menu"><div class="more-heading">CONTEÚDO</div>${navItem("channels","Canais","radio")}${navItem("layouts","Layouts","layout-template")}${navItem("templates","Templates","file-image")}${navItem("feeds","Feeds RSS","rss")}${navItem("studio","Studio","sparkles")}${navItem("files","Arquivos","folder")}<div class="more-heading">TELAS</div>${navItem("locations","Locais","map-pin")}<div class="more-heading">RELATÓRIOS</div>${navItem("reportMedia","Por mídia","images")}${navItem("reportScreens","Por terminal","monitor")}<div class="more-heading">COMPLEMENTOS</div>${navItem("murals","Murais","megaphone")}</div>`:""}</nav>
   <div class="sidebar-bottom"><div class="help-card"><div class="help-icon">${icon("circle-help",17)}</div><strong>Precisa de ajuda?</strong><p>Veja como configurar sua primeira tela.</p><button data-action="help">Central de ajuda ${icon("arrow-up-right",13)}</button></div><button class="nav-item" data-action="settings">${icon("settings")}<span>Configurações</span></button><div class="profile"><div class="profile-avatar">JV</div><div><strong>Administrador</strong><small>Administrador geral</small></div>${icon("more-horizontal",17)}</div></div>
  </aside>
  <main class="main-area">
   <header class="topbar"><button class="menu-toggle" data-action="open-menu">${icon("menu")}</button><div class="breadcrumbs">Workspace <span>/</span> <strong>${title}</strong></div><div class="top-actions"><label class="global-search">${icon("search",16)}<input id="global-search" placeholder="Buscar..." /><kbd>⌘ K</kbd></label><button class="icon-button" title="Notificações" data-action="notifications">${icon("bell",18)}<i class="notification-dot"></i></button><div class="top-avatar">JV</div></div></header>
   <section class="page-content"><div class="page-heading"><div><div class="eyebrow">CENTRAL DE CONTROLE</div><h1>${title}</h1><p>${subtitle}</p></div><div class="heading-actions">${pageActions()}</div></div><div id="page-body">${renderPage()}</div></section>
   <footer class="footer"><span>INDOOR CONTROL CENTER <b>•</b> VERSÃO 0.1.0</span><span>Todos os sistemas operacionais <i></i></span></footer>
  </main>
 </div>
 <div id="modal-root"></div><div id="toast-root"></div>`;
}
function pageActions() {
 const actions={overview:"",clients:'<button class="btn btn-primary" data-action="add-client">'+icon("plus",16)+' Adicionar cliente</button>',screens:'<button class="btn btn-primary" data-action="add-screen">'+icon("plus",16)+' Adicionar tela</button>',media:'<button class="btn btn-primary" data-action="upload">'+icon("upload",16)+' Enviar arquivos</button>',playlists:'<button class="btn btn-primary" data-action="add-playlist">'+icon("plus",16)+' Nova playlist</button>',schedule:'<button class="btn btn-primary" data-action="add-schedule">'+icon("plus",16)+' Nova programação</button>',reports:'<button class="btn btn-secondary" data-action="export">'+icon("arrow-up-right",16)+' Exportar relatório</button>'};
 return actions[currentPage]||"";
}
function renderPage() {
 if(currentPage==="clients") return renderClients();
 if(currentPage==="screens") return renderScreens();
 if(currentPage==="media") return renderMedia();
 if(currentPage==="playlists") return renderPlaylists();
 if(currentPage==="schedule") return renderSchedule();
 if(currentPage==="reports") return renderReports();
 if(["channels","layouts","templates","feeds","studio","files","locations","reportMedia","reportScreens","murals"].includes(currentPage)) return renderExtraModule();
 return renderOverview();
}
function renderExtraModule(){
 const info={channels:["Canais","Centralize fontes de conteúdo para suas campanhas.","radio"],layouts:["Layouts","Defina zonas, proporções e organização visual das telas.","layout-template"],templates:["Templates","Salve modelos reutilizáveis para acelerar a criação de campanhas.","file-image"],feeds:["Feeds RSS","Conecte fontes RSS para exibir notícias e informações atualizadas.","rss"],studio:["Studio","Espaço de criação de peças e composições para suas telas.","sparkles"],files:["Arquivos","Biblioteca geral dos arquivos usados em conteúdos e campanhas.","folder"],locations:["Locais","Agrupe terminais por unidade, endereço ou setor.","map-pin"],reportMedia:["Relatórios por mídia","Acompanhe em quais playlists e telas cada mídia está sendo usada.","images"],reportScreens:["Relatórios por terminal","Consulte status, última comunicação e atividade por dispositivo.","monitor"],murals:["Murais","Área para organizar comunicados e conteúdos institucionais.","megaphone"]};
 const [name,desc,ico]=info[currentPage];
 return `<section class="panel module-intro"><div class="module-icon">${icon(ico,25)}</div><div><span class="eyebrow">MÓDULO DO INDOOR</span><h2>${name}</h2><p>${desc}</p><span class="module-status">Módulo planejado · interface inicial</span></div></section><section class="panel module-placeholder"><div class="empty-icon">${icon(ico,24)}</div><h3>${name} será configurado aqui</h3><p>Esta seção já está organizada no menu. A próxima etapa é conectar seus dados e ações reais, sem apresentar recursos como concluídos antes de estarem funcionando.</p></section>`;
}
function renderOverview() {
 const online=screens.filter(s=>s.status==="online").length;
 return '<div class="stats-grid">'+
 '<article class="stat-card"><div class="stat-top"><span>Telas cadastradas</span></div><div class="stat-value">'+screens.length+'</div><div class="stat-foot">Total de dispositivos</div></article>'+
 '<article class="stat-card"><div class="stat-top"><span>Telas online</span></div><div class="stat-value">'+online+' <small>/ '+screens.length+'</small></div><div class="stat-foot">Conexões confirmadas</div></article>'+
 '<article class="stat-card"><div class="stat-top"><span>Clientes</span></div><div class="stat-value">'+clients.length+'</div><div class="stat-foot">Estabelecimentos cadastrados</div></article>'+
 '<article class="stat-card"><div class="stat-top"><span>Mídias</span></div><div class="stat-value">'+media.length+'</div><div class="stat-foot">Arquivos na biblioteca</div></article></div>'+
 '<div class="overview-grid"><section class="panel"><div class="panel-head"><div><h2>Sua operação</h2><p>Comece cadastrando os itens principais.</p></div></div><div class="empty-state compact"><div class="empty-icon">'+icon("layout-dashboard",24)+'</div><strong>Painel pronto para começar</strong><p>Os números começam em zero e serão atualizados conforme você cadastrar clientes, telas e mídias.</p></div></section>'+
 '<section class="panel quick-panel"><div class="panel-head"><div><h2>Ações rápidas</h2><p>Atalhos principais</p></div></div><div class="quick-list">'+
 '<button data-action="add-client"><span><strong>Novo cliente</strong><small>Cadastre um estabelecimento</small></span>'+icon("chevron-right",16)+'</button>'+
 '<button data-action="add-screen"><span><strong>Adicionar tela</strong><small>Registre uma TV</small></span>'+icon("chevron-right",16)+'</button>'+
 '<button data-action="upload"><span><strong>Enviar vídeos e imagens</strong><small>Adicione arquivos à biblioteca</small></span>'+icon("chevron-right",16)+'</button>'+
 '<button data-action="add-playlist"><span><strong>Criar playlist</strong><small>Organize os anúncios</small></span>'+icon("chevron-right",16)+'</button>'+
 '</div></section></div>'+
 '<div class="info-banner">'+icon("info",20)+'<div><strong>Modo de demonstração local</strong><p>Os cadastros e arquivos ficam salvos neste navegador. A sincronização com TVs em outros dispositivos ainda depende da integração com o servidor.</p></div></div>';
}function initials(name){return name.split(" ").slice(0,2).map(x=>x[0]).join("").toUpperCase();}
function screenTable(rows) {
 return `<div class="table-wrap"><table><thead><tr><th>DISPOSITIVO</th><th>CLIENTE / LOCAL</th><th>PLATAFORMA</th><th>STATUS</th><th>ÚLTIMA CONEXÃO</th><th></th></tr></thead><tbody>${rows.map(s=>`<tr><td><div class="device-cell"><div class="device-icon">${icon("monitor",18)}</div><div><strong>${s.name}</strong><small>ID: ${s.id}</small></div></div></td><td><strong class="table-main">${clientName(s.clientId)}</strong><small class="table-sub">${s.location.split("·").pop().trim()}</small></td><td><span class="platform-tag">${s.platform}</span></td><td>${statusTag(s.status)}</td><td class="muted-cell">${s.lastSeen}</td><td><button class="row-more" data-action="screen-detail" data-id="${s.id}">${icon("more-horizontal",18)}</button></td></tr>`).join("")}</tbody></table></div>`;
}
function renderClients() {
 if(!clients.length) return '<div class="panel empty-state"><div class="empty-icon">'+icon("users",25)+'</div><h2>Nenhum cliente cadastrado</h2><p>Adicione o primeiro estabelecimento para começar.</p><button class="btn btn-primary" data-action="add-client">'+icon("plus",16)+' Adicionar primeiro cliente</button></div>';
 return '<section class="panel table-panel"><div class="filter-row"><label class="table-search">'+icon("search",16)+'<input id="client-filter" placeholder="Buscar cliente..." /></label><select class="filter-select" id="client-status-filter"><option value="">Todos os status</option><option value="active">Ativos</option><option value="paused">Pausados</option></select></div><div class="table-wrap"><table><thead><tr><th>CLIENTE</th><th>CONTATO</th><th>LOCALIZAÇÃO</th><th>TELAS</th><th>STATUS</th><th></th></tr></thead><tbody>'+clients.map(c=>'<tr data-status="'+c.status+'"><td><div class="device-cell"><div class="client-avatar">'+initials(c.name)+'</div><div><strong>'+c.name+'</strong><small>'+(c.email||"Sem e-mail")+'</small></div></div></td><td class="muted-cell">'+(c.contact||"—")+'</td><td class="muted-cell">'+([c.address,c.district,c.city,c.state].filter(Boolean).join(", ")||"—")+'</td><td><span class="count-pill">'+screens.filter(s=>s.clientId===c.id).length+' telas</span></td><td>'+(c.status==="active"?"Ativo":"Pausado")+'</td><td><button class="row-more" data-action="client-detail" data-id="'+c.id+'">'+icon("more-horizontal",18)+'</button></td></tr>').join("")+'</tbody></table></div></section>';
}function renderScreens() {
 const tabs='<div class="terminal-tabs"><button class="'+(screenTab==="terminals"?"active":"")+'" data-screen-tab="terminals">Terminais <b>'+screens.length+'</b></button><button class="'+(screenTab==="groups"?"active":"")+'" data-screen-tab="groups">Grupos</button><button class="'+(screenTab==="locations"?"active":"")+'" data-screen-tab="locations">Locais</button></div>';
 if(screenTab!=="terminals") return tabs+renderTerminalBuckets(screenTab);
 const online=screens.filter(s=>s.status==="online").length, offline=screens.filter(s=>s.status!=="online").length;
 return tabs+'<div class="terminal-overview"><div class="terminal-stat"><span>ONLINE</span><strong class="green">'+online+'</strong></div><div class="terminal-stat"><span>OFFLINE</span><strong class="red">'+offline+'</strong></div><div class="terminal-stat"><span>ATIVADAS</span><strong>'+screens.length+'</strong></div><div class="terminal-stat"><span>DISPONÍVEIS</span><strong>'+Math.max(0,1-screens.length)+'</strong></div><div class="terminal-stat"><span>COM PROBLEMAS</span><strong>'+screens.filter(s=>s.status==="attention").length+'</strong></div></div>'+
 '<div class="filter-row screen-filters"><label class="table-search">'+icon("search",16)+'<input id="screen-filter" placeholder="Buscar por nome, MAC, ID do terminal..." /></label><select class="filter-select" id="screen-status-filter"><option value="">Todos os status</option><option value="online">Online</option><option value="offline">Offline</option><option value="attention">Com problemas</option></select><button class="filter-btn" data-action="refresh-screens">'+icon("refresh-cw",15)+' Atualizar</button></div>'+
 (screens.length?'<div class="terminal-list">'+screens.map(s=>'<article class="terminal-row" data-status="'+s.status+'"><div class="terminal-device-icon">'+icon("monitor",22)+'</div><div class="terminal-main"><strong>'+s.name+'</strong><small>'+clientName(s.clientId)+' · '+(s.location||"Local não informado")+'</small><small class="terminal-id">ID: '+s.id+' · '+(s.deviceCode||"Sem código")+'</small></div><div class="terminal-state">'+statusTag(s.status)+'<small>'+s.lastSeen+'</small></div><div class="terminal-actions"><button class="btn btn-small btn-secondary" data-action="terminal-pair" data-id="'+s.id+'">Ativar terminal</button><button class="row-more" data-action="screen-detail" data-id="'+s.id+'">'+icon("more-horizontal",18)+'</button></div></article>').join("")+'</div>':'<div class="panel empty-state"><div class="empty-icon">'+icon("monitor",25)+'</div><h2>Nenhum terminal ativado</h2><p>Adicione uma TV para gerar seu código de ativação e abrir o player.</p><button class="btn btn-primary" data-action="add-screen">'+icon("plus",16)+' Ativar primeiro terminal</button></div>');
}
function renderTerminalBuckets(mode){
 const buckets=mode==="groups"?clients.map(c=>({id:c.id,name:c.name,subtitle:"Estabelecimento",items:screens.filter(s=>s.clientId===c.id)})):Array.from(new Set(screens.map(s=>s.location||"Local não informado"))).map(name=>({id:name,name,subtitle:"Local de instalação",items:screens.filter(s=>(s.location||"Local não informado")===name)}));
 return '<div class="terminal-section-head"><div><h2>'+(mode==="groups"?"Grupos por estabelecimento":"Terminais por local")+'</h2><p>'+(mode==="groups"?"Cada estabelecimento reúne seus próprios terminais.":"Agrupamento automático pelo local informado em cada terminal.")+'</p></div></div>'+(buckets.length?'<div class="management-grid">'+buckets.map(g=>'<article class="management-card"><div class="management-card-icon">'+icon(mode==="groups"?"building-2":"map-pin",20)+'</div><div><h3>'+g.name+'</h3><p>'+g.subtitle+'</p><small>'+g.items.length+' terminal(is) · '+g.items.filter(s=>s.status==="online").length+' online</small><div class="bucket-devices">'+g.items.map(s=>'<span>'+s.name+'</span>').join("")+'</div></div></article>').join("")+'</div>':'<div class="panel empty-state"><h2>Nenhum dado para agrupar</h2><p>Cadastre estabelecimentos e terminais para visualizar os grupos.</p></div>');
}
function terminalPair(id){
 const s=screens.find(x=>x.id===id);if(!s)return;
 const url=location.origin+"/player.html?screen="+encodeURIComponent(s.id);
 showModal("Ativação do terminal",'<div class="pairing-card"><span class="pairing-eyebrow">CÓDIGO DE ATIVAÇÃO</span><strong class="pairing-code">'+(s.deviceCode||s.id)+'</strong><p>Abra este endereço no navegador da TV ou dispositivo conectado.</p><a href="'+url+'" target="_blank" rel="noopener">'+url+'</a><button type="button" class="btn btn-primary" data-action="copy-pairing" data-id="'+s.id+'">'+icon("copy",14)+' Copiar link de ativação</button></div><div class="detail-note">A conexão só será confirmada quando o player enviar sinal ao servidor. Nesta versão, os dados ainda ficam salvos localmente neste navegador.</div>',"Fechar");
}
function renderMedia() {
 const total=media.length;
 const screenSections=screens.map(s=>{
   const items=media.filter(m=>(m.screenIds||[]).includes(s.id));
   return `<section class="screen-media-section">
    <div class="screen-media-heading"><div class="screen-media-title"><span class="screen-media-icon">${icon("monitor",18)}</span><div><h2>${s.name}</h2><p>${clientName(s.clientId)} · ${items.length} arquivo(s)</p></div></div><button class="btn btn-primary btn-small" data-action="media-upload-screen" data-id="${s.id}">${icon("upload",14)} Adicionar mídias</button></div>
    ${items.length?'<div class="media-grid">'+items.map(m=>mediaCard(m)).join("")+'</div>':'<div class="screen-media-empty"><span>'+icon("images",20)+'</span><div><strong>Nenhuma mídia nesta tela</strong><small>Envie vídeos e imagens para esta TV. Os arquivos serão exibidos em loop.</small></div><button class="btn btn-secondary btn-small" data-action="media-upload-screen" data-id="'+s.id+'">Enviar primeiro arquivo</button></div>'}
   </section>`;
 }).join("");
 const unassigned=media.filter(m=>!(m.screenIds||[]).length);
 return '<div class="media-toolbar"><div><div class="media-tabs"><span class="media-summary">'+total+' arquivo(s) · '+media.filter(m=>m.type==="video").length+' vídeos · '+media.filter(m=>m.type==="image").length+' imagens</span></div><p class="media-helper">Cada tela possui sua própria biblioteca. Os arquivos selecionados serão repetidos continuamente no player.</p></div><button class="btn btn-secondary" data-action="upload">'+icon("upload",15)+' Enviar mídias</button></div>'+
 (screens.length?screenSections:'<div class="panel empty-state"><div class="empty-icon">'+icon("monitor",25)+'</div><h2>Cadastre uma tela primeiro</h2><p>Depois você poderá enviar mídias separadas para cada TV.</p><button class="btn btn-primary" data-page="screens">Ir para telas</button></div>')+
 (unassigned.length?'<section class="screen-media-section"><div class="screen-media-heading"><div class="screen-media-title"><span class="screen-media-icon">'+icon("folder",18)+'</span><div><h2>Arquivos sem tela vinculada</h2><p>'+unassigned.length+' arquivo(s) ainda não atribuídos</p></div></div></div><div class="media-grid">'+unassigned.map(m=>mediaCard(m)).join("")+'</div></section>':'');
}
function mediaCard(m){
 return '<article class="media-card" data-type="'+m.type+'"><button class="media-thumb '+(m.type==="image"?"image-thumb":"")+'" data-action="media-preview" data-id="'+m.id+'" aria-label="Pré-visualizar '+m.name+'">'+icon(m.type==="video"?"play":"image",25)+'<span class="media-kind">'+(m.type==="video"?"VÍDEO":"IMAGEM")+'</span><span class="media-preview-hint">Prévia</span></button><div class="media-info"><div><strong title="'+m.name+'">'+m.name+'</strong><small>'+m.size+' · '+(m.duration||"Imagem")+'</small><small class="media-resolution">'+(m.width&&m.height?m.width+" × "+m.height:"Resolução não identificada")+'</small></div><button class="media-more" data-action="media-delete" data-id="'+m.id+'">'+icon("trash-2",15)+'</button></div></article>';
}
function renderPlaylists() {
 if(!playlists.length) return '<div class="panel empty-state"><div class="empty-icon">'+icon("list-video",25)+'</div><h2>Nenhuma playlist criada</h2><p>Envie suas mídias e organize a sequência de exibição.</p><button class="btn btn-primary" data-action="add-playlist">'+icon("plus",16)+' Criar primeira playlist</button></div>';
 return '<div class="playlist-grid">'+playlists.map(p=>'<article class="playlist-card"><div class="playlist-art"><div class="playlist-art-top"><span>PLAYLIST</span><button class="row-more" data-action="playlist-delete" data-id="'+p.id+'">'+icon("trash-2",15)+'</button></div><div class="playlist-stack"><span></span><span></span><span></span></div><div class="playlist-art-bottom">'+icon("list-video",22)+' <strong>'+p.items.length+' MÍDIAS</strong></div></div><div class="playlist-card-body"><h3>'+p.name+'</h3><p>'+screens.filter(s=>s.playlistId===p.id).length+' telas vinculadas · Atualizada '+p.updated+'</p><div class="playlist-items">'+p.items.map(id=>{const m=media.find(x=>x.id===id);return m?'<span>'+icon(m.type==="video"?"video":"image",13)+' '+m.name+'</span>':""}).join("")+'</div><button class="btn btn-secondary btn-small full-btn" data-action="playlist-edit" data-id="'+p.id+'">'+icon("pencil",14)+' Editar playlist</button></div></article>').join("")+'</div>';
}function renderSchedule() {
 if(!schedules.length) return '<div class="panel empty-state"><div class="empty-icon">'+icon("calendar-days",25)+'</div><h2>Nenhuma programação definida</h2><p>Crie uma regra para escolher qual playlist será exibida em cada tela e horário.</p><button class="btn btn-primary" data-action="add-schedule">'+icon("plus",16)+' Criar programação</button></div>';
 return '<section class="panel table-panel"><div class="panel-head"><div><h2>Programações cadastradas</h2><p>Regras de exibição por tela e horário</p></div><span class="count-pill">'+schedules.length+' regras</span></div><div class="schedule-list">'+schedules.map(rule=>{const sc=screens.find(x=>x.id===rule.screenId);const p=playlists.find(x=>x.id===rule.playlistId);return '<div class="schedule-row"><div class="schedule-time"><strong>'+rule.start+'</strong><small>até '+rule.end+'</small></div><div class="schedule-track"><div class="schedule-track-fill" style="width:100%"><strong>'+(p?.name||"Sem playlist")+'</strong><small>'+rule.days.map(d=>["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"][d]).join(", ")+' · '+(sc?.name||"Tela removida")+'</small></div></div><span class="schedule-state">'+icon("check",14)+' '+(rule.enabled?"Ativa":"Pausada")+'</span><button class="row-more" data-action="schedule-delete" data-id="'+rule.id+'">'+icon("trash-2",16)+'</button></div>';}).join("")+'</div></section>';
}function renderReports() {
 const offline=screens.filter(s=>s.status==="offline").length;
 return '<div class="stats-grid"><article class="stat-card"><div class="stat-top"><span>Telas cadastradas</span></div><div class="stat-value">'+screens.length+'</div></article><article class="stat-card"><div class="stat-top"><span>Clientes</span></div><div class="stat-value">'+clients.length+'</div></article><article class="stat-card"><div class="stat-top"><span>Mídias</span></div><div class="stat-value">'+media.length+'</div></article><article class="stat-card"><div class="stat-top"><span>Telas offline</span></div><div class="stat-value">'+offline+'</div></article></div><section class="panel table-panel"><div class="panel-head"><div><h2>Resumo da operação</h2><p>Contagens reais dos cadastros atuais</p></div><button class="btn btn-secondary btn-small" data-action="export">'+icon("download",14)+' Exportar CSV</button></div>'+(screens.length?screenTable(screens):'<div class="empty-state compact"><strong>Sem dados para exibir</strong><p>Os relatórios aparecerão conforme você cadastrar clientes e telas.</p></div>')+'</section>';
}function field(label,name,placeholder="",type="text",value="") {return `<label class="form-field"><span>${label}</span><input name="${name}" type="${type}" placeholder="${placeholder}" value="${value}" /></label>`;}
function selectField(label,name,options,value="") {return `<label class="form-field"><span>${label}</span><select name="${name}">${options.map(o=>`<option value="${o[0]}" ${String(value)===String(o[0])?"selected":""}>${o[1]}</option>`).join("")}</select></label>`;}
function addClientModal() {
 showModal("Adicionar cliente",`<form id="modal-form">${field("Nome do estabelecimento","name","Ex.: Barbearia Central")}${field("Nome do responsável","contact","Ex.: Marcos Oliveira")}${field("E-mail","email","contato@empresa.com","email")}${field("Telefone / WhatsApp","phone","(34) 99999-9999","tel")}${field("Endereço","address","Rua, número")}${field("Bairro","district","Bairro")}${field("Cidade","city","Uberlândia")}${field("Estado","state","MG")}${field("CEP","postalCode","00000-000")}</form>`);
}
function addScreenModal() {
 showModal("Adicionar nova tela",`<form id="modal-form">${field("Nome da tela","name","Ex.: Recepção principal")}${selectField("Cliente","clientId",clients.map(c=>[c.id,c.name]))}${field("Local de instalação","location","Ex.: Recepção / Caixa")}${selectField("Sistema da TV","platform",[["Android TV","Android TV / Google TV"],["Samsung Tizen","Samsung Tizen"],["LG webOS","LG webOS"],["Outro","Outro / Player HDMI"]])}<div class="detail-note">Um código exclusivo de pareamento será gerado ao cadastrar a tela.</div></form>`);
}
function addPlaylistModal(existing) {
 const p=existing||null;
 const checks=media.map(m=>`<label class="check-media"><input type="checkbox" name="items" value="${m.id}" ${p?.items.includes(m.id)?"checked":""}/><span>${m.type==="video"?icon("video",16):icon("image",16)}</span><b>${m.name}</b><small>${m.duration}</small></label>`).join("");
 showModal(p?"Editar playlist":"Nova playlist",`<form id="modal-form" data-id="${p?.id||""}">${field("Nome da playlist","name","Ex.: Ofertas da semana","text",p?.name||"")}${field("Descrição","description","Opcional","text",p?.description||"")}<div class="form-field"><span>Selecione as mídias</span><div class="check-media-list">${checks||'<p class="muted-cell">Adicione arquivos à biblioteca primeiro.</p>'}</div></div></form>`,p?"Salvar alterações":"Criar playlist");
}
function addScheduleModal() {
 showModal("Nova programação",`<form id="modal-form">${selectField("Tela","screenId",screens.map(s=>[s.id,s.name+" — "+clientName(s.clientId)]))}${selectField("Playlist","playlistId",playlists.map(p=>[p.id,p.name]))}<div class="form-row">${field("Início","start","08:00","time")}${field("Término","end","22:00","time")}</div><div class="form-row">${field("Válida a partir de","startsOn","","date")}${field("Válida até","endsOn","","date")}</div><div class="form-field"><span>Dias da semana</span><div class="day-pills">${["D","S","T","Q","Q","S","S"].map((d,i)=>`<label><input type="checkbox" name="days" value="${i}" checked><b>${d}</b></label>`).join("")}</div></div></form>`);
}
function screenDetail(id) {
 const s=screens.find(x=>x.id===id); if(!s)return;
 showModal("Configurar tela",`<form id="modal-form" data-id="${id}"><div class="detail-status">${screenStatusTag(s)} <span>ID: ${s.id} · Código: <b class="device-code">${s.deviceCode||"Não gerado"}</b></span></div>${field("Nome da tela","name","", "text",s.name)}${selectField("Cliente","clientId",clients.map(c=>[c.id,c.name]))}${field("Local de instalação","location","", "text",s.location)}${selectField("Perfil de resolução do conteúdo","outputResolution",[["auto","Automática (recomendada)"],["1280x720","HD · 1280 × 720"],["1920x1080","Full HD · 1920 × 1080"],["3840x2160","4K · 3840 × 2160"]],s.outputResolution||"auto")}${selectField("Ajuste da imagem","mediaFit",[["contain","Mostrar conteúdo inteiro"],["cover","Preencher a tela (pode cortar)"]],s.mediaFit||"contain")}${selectField("Playlist vinculada","playlistId",[["","Nenhuma playlist"],...playlists.map(p=>[p.id,p.name])],s.playlistId||"")}<div class="detail-note">O perfil define a resolução de referência do conteúdo. A resolução física de saída continua sendo controlada nas configurações da própria TV.<br><br><b>Monitoramento</b><br>Status: ${!s.lastSeenAt && s.lastSeen==="Nunca conectado"?"Sem comunicação":s.status==="online"?"Online":"Offline"}<br>Última comunicação: ${s.lastSeen||"Nunca conectado"}<br>Conteúdo atual: ${media.find(m=>m.id===s.currentMediaId)?.name||"Não informado"}${s.lastError?"<br>Último erro: "+s.lastError:""}</div><label class="switch-field"><span><b>Inicialização automática</b><small>Retomar o player quando a TV ligar (depende do sistema da TV).</small></span><input type="checkbox" name="autoStart" ${s.autoStart?"checked":""}/><i></i></label><div class="detail-actions"><a class="btn btn-secondary btn-small" target="_blank" href="https://midia-indoor-five.vercel.app/player.html?screen=${s.id}">${icon("external-link",14)} Abrir player</a></div></form>`);
}
function clientDetail(id) {
 const c=clients.find(x=>x.id===id); if(!c)return;
 showModal("Detalhes do cliente",`<form id="modal-form" data-id="${id}">${field("Nome do estabelecimento","name","", "text",c.name)}${field("Responsável","contact","", "text",c.contact||"")}${field("E-mail","email","", "email",c.email||"")}${field("Endereço","address","", "text",c.address||"")}${field("Bairro","district","", "text",c.district||"")}${field("Cidade","city","", "text",c.city||"")}${field("Estado","state","", "text",c.state||"")}${field("CEP","postalCode","", "text",c.postalCode||"")}${selectField("Status","status",[["active","Ativo"],["paused","Pausado"]])}<div class="detail-note">Este cliente possui ${screens.filter(s=>s.clientId===id).length} telas cadastradas.</div></form>`);
}
// Modal centralizado: os botões de ação são tratados por delegação global.
function showModal(title, body, saveLabel="Salvar") {
  modal = { title };
  const root = document.querySelector("#modal-root");
  if (!root) return;
  const hasForm = /<form[^>]*id="modal-form"/.test(body);
  root.innerHTML = `
    <div class="modal-backdrop" data-action="close-modal">
      <section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <header><div><div class="eyebrow">INDOOR • CONFIGURAÇÃO</div><h2 id="modal-title">${title}</h2></div><button class="row-more" type="button" aria-label="Fechar" data-action="close-modal">${icon("x",18)}</button></header>
        <div class="modal-body">${body}</div>
        <footer><button class="btn btn-secondary" type="button" data-action="close-modal">${hasForm ? "Cancelar" : (saveLabel || "Fechar")}</button>${hasForm ? `<button class="btn btn-primary" type="button" data-action="modal-submit">${saveLabel}</button>` : ""}</footer>
      </section>
    </div>`;
  refreshIcons();
}
document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  if (event.target.closest(".modal") && target.classList.contains("modal-backdrop")) return;
  if (target.tagName === "A" && target.getAttribute("href")) return;
  event.preventDefault();
  event.stopPropagation();
  handleAction(target.dataset.action, target.dataset.id);
});
function refreshIcons(){createIcons({icons});}
function toast(message,type="success") {
 const root=document.querySelector("#toast-root");
 root.innerHTML=`<div class="toast ${type}">${icon(type==="success"?"check":"circle-help",17)} ${message}</div>`;
 refreshIcons(); clearTimeout(toastTimer); toastTimer=setTimeout(()=>root.innerHTML="",3000);
}
function render(){document.querySelector("#app").innerHTML=shell();refreshIcons();bindPage();}
function bindPage(){
 document.querySelectorAll("[data-page]").forEach(el=>el.addEventListener("click",()=>{currentPage=el.dataset.page;selectedClient=null;render();}));
 document.querySelectorAll("[data-action]").forEach(el=>el.addEventListener("click",()=>handleAction(el.dataset.action,el.dataset.id)));
 const search=document.querySelector("#global-search"); search?.addEventListener("input",()=>globalFilter(search.value));
 document.querySelector("#client-filter")?.addEventListener("input",e=>filterRows(e.target.value));
 document.querySelector("#client-status-filter")?.addEventListener("change",e=>document.querySelectorAll("tbody tr").forEach(row=>row.style.display=(!e.target.value||row.dataset.status===e.target.value)?"":"none"));
 document.querySelector("#screen-status-filter")?.addEventListener("change",e=>document.querySelectorAll(".screen-card").forEach(card=>card.style.display=(!e.target.value||card.dataset.status===e.target.value)?"":"none"));
 document.querySelectorAll("[data-media-filter]").forEach(el=>el.addEventListener("click",()=>{document.querySelectorAll("[data-media-filter]").forEach(b=>b.classList.remove("active"));el.classList.add("active");document.querySelectorAll(".media-card").forEach(card=>card.style.display=(el.dataset.mediaFilter==="all"||card.dataset.type===el.dataset.mediaFilter)?"":"none");}));
 document.querySelector("#screen-filter")?.addEventListener("input",e=>filterCards(e.target.value));\n document.querySelectorAll("[data-screen-tab]").forEach(el=>el.addEventListener("click",()=>{screenTab=el.dataset.screenTab;render();}));
 document.querySelector("#media-filter")?.addEventListener("input",e=>document.querySelectorAll(".media-card").forEach(card=>card.style.display=card.innerText.toLowerCase().includes(e.target.value.toLowerCase())?"":"none"));
}
function filterRows(value){document.querySelectorAll("tbody tr").forEach(row=>row.style.display=row.innerText.toLowerCase().includes(value.toLowerCase())?"":"none");}
function filterCards(value){document.querySelectorAll(".screen-card,.media-card").forEach(card=>card.style.display=card.innerText.toLowerCase().includes(value.toLowerCase())?"":"none");}
function globalFilter(value){if(!value)return;const targets={clients:"clients",telas:"screens",mídia:"media",playlists:"playlists"};const match=Object.keys(targets).find(k=>value.toLowerCase().includes(k));if(match){currentPage=targets[match];render();}}
function handleAction(action,id){
 if(action==="toggle-more"){moreExpanded=!moreExpanded;render();return;}
 if(action==="add-client")return addClientModal();
 if(action==="add-screen"){if(!clients.length){toast("Cadastre um cliente antes de adicionar uma tela.","info");currentPage="clients";render();return;}return addScreenModal();}
 if(action==="upload")return chooseMediaScreen();
  if(action==="media-upload-screen")return uploadFiles(id);
  if(action==="media-preview")return previewMedia(id);
 if(action==="add-playlist")return addPlaylistModal();
 if(action==="playlist-edit")return addPlaylistModal(playlists.find(p=>p.id===id));
 if(action==="add-schedule"){if(!screens.length||!playlists.length){toast("Adicione uma tela e crie uma playlist antes.","info");return;}return addScheduleModal();}
 if(action==="screen-detail")return screenDetail(id);\n if(action==="terminal-pair")return terminalPair(id);\n if(action==="copy-pairing"){const s=screens.find(x=>x.id===id);if(s)navigator.clipboard?.writeText(location.origin+"/player.html?screen="+s.id).then(()=>toast("Link copiado.")).catch(()=>toast("Não foi possível copiar.","info"));return;}
 if(action==="client-detail")return clientDetail(id);
 if(action==="modal-submit")return submitModal();
 if(action==="close-modal"){document.querySelector("#modal-root").innerHTML="";if(activePreviewUrl){URL.revokeObjectURL(activePreviewUrl);activePreviewUrl=null;}return;}
 if(action==="media-delete"){media=media.filter(m=>m.id!==id);screens=screens.map(s=>({...s,mediaIds:(s.mediaIds||[]).filter(x=>x!==id)}));deleteAsset(id).catch(()=>{});persist();render();toast("Arquivo removido.");return;}
 if(action==="playlist-delete"){playlists=playlists.filter(p=>p.id!==id);persist();render();toast("Playlist removida.");return;}
 if(action==="schedule-delete"){schedules=schedules.filter(s=>s.id!==id);persist();render();toast("Programação removida.");return;}
 
 if(action==="refresh-screens"){render();toast("Lista atualizada.");return;}
 if(action==="export"){const rows=[["Tipo","Nome","Status","Detalhe"],...clients.map(c=>["Cliente",c.name,c.status,c.city||""]),...screens.map(x=>["Tela",x.name,x.status,clientName(x.clientId)]),...media.map(m=>["Mídia",m.name,"Local",m.type])];const csv=rows.map(row=>row.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(";")).join("
");const url=URL.createObjectURL(new Blob(["\\ufeff"+csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="relatorio-indoor.csv";a.click();URL.revokeObjectURL(url);toast("Relatório CSV exportado.");return;}
 if(action==="settings"){showModal("Configurações",'<div class="detail-note">Modo de demonstração: cadastros e arquivos ficam armazenados apenas neste navegador. A sincronização com outras TVs depende da integração com o servidor.</div><button type="button" class="btn btn-secondary" data-action="reset-demo">Limpar todos os dados locais</button>',"Fechar");return;}
 if(action==="reset-demo"){["indoor-clients","indoor-screens","indoor-media","indoor-playlists","indoor-schedules"].forEach(key=>localStorage.removeItem(key));clients=[];screens=[];media=[];playlists=[];schedules=[];persist();document.querySelector("#modal-root").innerHTML="";render();toast("Painel zerado.");return;}
 if(action==="notifications"){showModal("Notificações",'<div class="empty-state compact"><strong>Nenhuma notificação</strong><p>Os alertas aparecerão aqui quando estiverem disponíveis.</p></div>',"Entendi");return;}
 if(action==="help"){showModal("Primeiros passos",'<ol><li>Cadastre um cliente.</li><li>Adicione uma tela e abra o player.</li><li>Envie vídeos ou imagens.</li><li>Crie uma playlist e programe a exibição.</li></ol><p>Esta versão salva os dados localmente neste navegador.</p>',"Entendi");return;}
 if(action==="open-menu"){document.querySelector("#sidebar").classList.add("open");return;}
 if(action==="close-menu"){document.querySelector("#sidebar").classList.remove("open");return;}
}
function submitModal(){
 const form=document.querySelector("#modal-form");if(!form)return;
 const data=new FormData(form);const id=form.dataset.id;
 if(modal.title==="Selecionar tela para envio"){const target=data.get("screenId");document.querySelector("#modal-root").innerHTML="";modal=null;return uploadFiles(target);}
 if(modal.title==="Adicionar cliente"){
  if(!data.get("name"))return toast("Informe o nome do estabelecimento.","info");
  clients.push({id:"client-"+crypto.randomUUID().slice(0,8),name:data.get("name"),contact:data.get("contact"),email:data.get("email"),phone:data.get("phone"),address:data.get("address"),district:data.get("district"),city:data.get("city"),state:data.get("state"),postalCode:data.get("postalCode"),status:"active"});
  toast("Cliente cadastrado com sucesso!");
 }else if(modal.title==="Adicionar nova tela"){
  if(!data.get("name"))return toast("Informe o nome da tela.","info");
  screens.push({id:"screen-"+crypto.randomUUID().slice(0,8),deviceCode:"IND-"+crypto.randomUUID().slice(0,6).toUpperCase(),name:data.get("name"),clientId:data.get("clientId"),location:data.get("location"),platform:data.get("platform"),status:"offline",lastSeen:"Nunca conectado",lastSeenAt:null,currentMediaId:null,lastError:null,playlistId:"",autoStart:true,outputResolution:"auto",mediaFit:"contain",mediaIds:[]});
  toast("Tela cadastrada. Código de pareamento será gerado na próxima etapa.");
 }else if(modal.title==="Nova playlist"||modal.title==="Editar playlist"){
  const items=data.getAll("items");
  if(!data.get("name"))return toast("Informe o nome da playlist.","info");
  if(id){playlists=playlists.map(p=>p.id===id?{...p,name:data.get("name"),description:data.get("description"),items,updated:"Agora"}:p);}
  else playlists.push({id:"playlist-"+crypto.randomUUID().slice(0,8),name:data.get("name"),description:data.get("description"),items,screens:0,updated:"Agora"});
  toast("Playlist salva com sucesso!");
 }else if(modal.title==="Configurar tela"){
  screens=screens.map(s=>s.id===id?{...s,name:data.get("name"),clientId:data.get("clientId"),location:data.get("location"),outputResolution:data.get("outputResolution")||"auto",mediaFit:data.get("mediaFit")||"contain",playlistId:data.get("playlistId"),autoStart:data.get("autoStart")==="on"}:s);
  toast("Configurações da tela salvas.");
 }else if(modal.title==="Detalhes do cliente"){
  clients=clients.map(c=>c.id===id?{...c,name:data.get("name"),contact:data.get("contact"),email:data.get("email"),address:data.get("address"),district:data.get("district"),city:data.get("city"),state:data.get("state"),postalCode:data.get("postalCode"),status:data.get("status")}:c);
  toast("Cliente atualizado.");
 }else if(modal.title==="Nova programação"){
  const days=data.getAll("days").map(Number);
  schedules.push({id:"schedule-"+crypto.randomUUID().slice(0,8),screenId:data.get("screenId"),playlistId:data.get("playlistId"),start:data.get("start")||"08:00",end:data.get("end")||"22:00",startsOn:data.get("startsOn")||null,endsOn:data.get("endsOn")||null,days:days.length?days:[0,1,2,3,4,5,6],enabled:true});
  toast("Programação salva na demonstração local.");
 }
 persist();document.querySelector("#modal-root").innerHTML="";render();
}
function chooseMediaScreen(){
 if(!screens.length){toast("Cadastre uma tela antes de enviar mídias.","info");currentPage="screens";render();return;}
 showModal("Enviar mídias para uma tela",'<form id="modal-form">'+selectField("Escolha a tela","screenId",screens.map(s=>[s.id,s.name+" — "+clientName(s.clientId)]))+'</form>',"Continuar");
 modal={title:"Selecionar tela para envio"};
}
async function uploadFiles(screenId){
 if(!screenId)return chooseMediaScreen();
 const input=document.createElement("input");input.type="file";input.accept="video/mp4,video/webm,video/ogg,image/jpeg,image/png,image/webp";input.multiple=true;
 input.onchange=async()=>{
  const files=[...input.files];if(!files.length)return;
  try{
   const db=await openMediaDb();
   for(const file of files){
    const id="media-"+crypto.randomUUID().slice(0,10);
    const type=file.type.startsWith("video")?"video":"image";
    const dimensions=await getMediaDimensions(file,type);
    const entry={id,name:file.name,type,size:(file.size/1024/1024).toFixed(1).replace(".",",")+" MB",duration:dimensions.duration||(type==="video"?"A detectar":"Imagem"),width:dimensions.width,height:dimensions.height,screenIds:[screenId],date:"Agora"};
    media.unshift(entry);
    await saveBlob(db,{id,blob:file,name:file.name,type,mimeType:file.type});
   }
   persist();render();toast(files.length+" arquivo(s) adicionados à tela.");
  }catch(error){console.error(error);toast("Não foi possível salvar os arquivos neste navegador.","info");}
 };
 input.click();
}
function getMediaDimensions(file,type){
 return new Promise(resolve=>{
  const url=URL.createObjectURL(file);
  if(type==="video"){
   const el=document.createElement("video");el.preload="metadata";el.onloadedmetadata=()=>{resolve({width:el.videoWidth,height:el.videoHeight,duration:Number.isFinite(el.duration)?Math.round(el.duration)+"s":""});URL.revokeObjectURL(url);};el.onerror=()=>{resolve({});URL.revokeObjectURL(url);};el.src=url;
  }else{
   const img=new Image();img.onload=()=>{resolve({width:img.naturalWidth,height:img.naturalHeight});URL.revokeObjectURL(url);};img.onerror=()=>{resolve({});URL.revokeObjectURL(url);};img.src=url;
  }
 });
}
async function previewMedia(id){
 const item=media.find(m=>m.id===id);if(!item)return;
 const asset=await getAsset(id).catch(()=>null);if(!asset?.blob){toast("Arquivo não encontrado no armazenamento local.","info");return;}
 if(activePreviewUrl)URL.revokeObjectURL(activePreviewUrl);
 activePreviewUrl=URL.createObjectURL(asset.blob);
 const content=item.type==="video"?'<video class="media-preview-player" controls autoplay muted playsinline src="'+activePreviewUrl+'"></video>':'<img class="media-preview-image" src="'+activePreviewUrl+'" alt="'+item.name+'">';
 showModal("Prévia da mídia",'<div class="media-preview-wrap">'+content+'</div><div class="detail-note"><b>'+item.name+'</b><br>'+item.type.toUpperCase()+' · '+item.size+' · '+(item.width&&item.height?item.width+" × "+item.height:"Dimensões não identificadas")+'</div>',"Fechar");
}
async function deleteAsset(id){
 const db=await openMediaDb();return new Promise(resolve=>{const tx=db.transaction("assets","readwrite");tx.objectStore("assets").delete(id);tx.oncomplete=resolve;tx.onerror=resolve;});
}
function openMediaDb(){return new Promise((resolve,reject)=>{const r=indexedDB.open("indoor-media-db",1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("assets"))r.result.createObjectStore("assets",{keyPath:"id"});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
function saveBlob(db,item){return new Promise((resolve,reject)=>{const tx=db.transaction("assets","readwrite");tx.objectStore("assets").put(item);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
render();
