import "./styles.css";
import { createIcons, LayoutDashboard, Monitor, Users, Images, ListVideo, CalendarDays, ChartNoAxesCombined, Settings, Search, Bell, Plus, Upload, MoreHorizontal, CircleHelp, ChevronDown, ChevronRight, Wifi, WifiOff, Play, Pause, Clock3, MapPin, Video, Image as ImageIcon, ArrowUpRight, ArrowDownRight, MonitorPlay, X, Check, Trash2, ExternalLink, Power, RefreshCw, Building2, HardDrive, Activity, SlidersHorizontal, Menu, Pencil, Copy, Eye, Smartphone, CalendarClock } from "lucide";

const icons = { LayoutDashboard, Monitor, Users, Images, ListVideo, CalendarDays, ChartNoAxesCombined, Settings, Search, Bell, Plus, Upload, MoreHorizontal, CircleHelp, ChevronDown, ChevronRight, Wifi, WifiOff, Play, Pause, Clock3, MapPin, Video, ImageIcon, ArrowUpRight, ArrowDownRight, MonitorPlay, X, Check, Trash2, ExternalLink, Power, RefreshCw, Building2, HardDrive, Activity, SlidersHorizontal, Menu, Pencil, Copy, Eye, Smartphone, CalendarClock };

const seedClients = [
  {id:"client-01",name:"Barbearia Central",contact:"Marcos Oliveira",city:"Uberlândia, MG",screens:3,status:"active",email:"contato@barbeariacentral.com.br"},
  {id:"client-02",name:"Mercado Avenida",contact:"Renata Costa",city:"Uberlândia, MG",screens:5,status:"active",email:"renata@mercadoavenida.com.br"},
  {id:"client-03",name:"Clínica Vida Leve",contact:"Dr. Paulo Mendes",city:"Araguari, MG",screens:2,status:"active",email:"paulo@vidaleve.com.br"},
  {id:"client-04",name:"Studio Forma",contact:"Camila Rocha",city:"Uberlândia, MG",screens:1,status:"paused",email:"camila@studioforma.com.br"}
];
const seedScreens = [
  {id:"screen-01",name:"Recepção principal",clientId:"client-01",location:"Barbearia Central · Recepção",platform:"Android TV",status:"online",lastSeen:"Agora",playlistId:"playlist-01",autoStart:true},
  {id:"screen-02",name:"Área de espera",clientId:"client-01",location:"Barbearia Central · Espera",platform:"Android TV",status:"online",lastSeen:"há 2 min",playlistId:"playlist-01",autoStart:true},
  {id:"screen-03",name:"Caixa",clientId:"client-02",location:"Mercado Avenida · Caixa",platform:"Samsung Tizen",status:"online",lastSeen:"há 4 min",playlistId:"playlist-02",autoStart:true},
  {id:"screen-04",name:"Corredor principal",clientId:"client-02",location:"Mercado Avenida · Corredor",platform:"Samsung Tizen",status:"offline",lastSeen:"há 3 horas",playlistId:"playlist-02",autoStart:true},
  {id:"screen-05",name:"Sala de espera",clientId:"client-03",location:"Clínica Vida Leve · Sala 1",platform:"Android TV",status:"online",lastSeen:"Agora",playlistId:"playlist-03",autoStart:true}
];
const seedMedia = [
  {id:"media-01",name:"Campanha de verão.mp4",type:"video",size:"18,4 MB",duration:"00:30",date:"Hoje"},
  {id:"media-02",name:"Oferta da semana.mp4",type:"video",size:"12,8 MB",duration:"00:15",date:"Ontem"},
  {id:"media-03",name:"Combo especial.png",type:"image",size:"2,1 MB",duration:"10s",date:"Ontem"},
  {id:"media-04",name:"Institucional.mp4",type:"video",size:"42,6 MB",duration:"01:00",date:"08 dez"}
];
const seedPlaylists = [
  {id:"playlist-01",name:"Barbearia — Institucional",items:["media-01","media-03"],screens:2,updated:"Hoje, 14:32"},
  {id:"playlist-02",name:"Ofertas do mercado",items:["media-02","media-03"],screens:2,updated:"Hoje, 11:10"},
  {id:"playlist-03",name:"Clínica — Boas-vindas",items:["media-04"],screens:1,updated:"Ontem, 17:45"}
];

const seedSchedules = [
  {id:"schedule-01",screenId:"screen-01",playlistId:"playlist-01",start:"08:00",end:"22:00",days:[0,1,2,3,4,5,6],enabled:true},
  {id:"schedule-02",screenId:"screen-03",playlistId:"playlist-02",start:"09:00",end:"18:00",days:[1,2,3,4,5,6],enabled:true},
  {id:"schedule-03",screenId:"screen-05",playlistId:"playlist-03",start:"08:00",end:"20:00",days:[1,2,3,4,5],enabled:true}
];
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
let currentPage = "overview";
let selectedClient = null;
let modal = null;
let toastTimer;

function persist() {
  localStorage.setItem("indoor-clients", JSON.stringify(clients));
  localStorage.setItem("indoor-screens", JSON.stringify(screens));
  localStorage.setItem("indoor-media", JSON.stringify(media));
  localStorage.setItem("indoor-playlists", JSON.stringify(playlists));
  localStorage.setItem("indoor-schedules", JSON.stringify(schedules));
}
function icon(name, size=18) { return `<i data-lucide="${name}" width="${size}" height="${size}"></i>`; }
function clientName(id) { return clients.find(c=>c.id===id)?.name || "Cliente não identificado"; }
function statusTag(status) { return status==="online" ? '<span class="status online"><i></i> Online</span>' : status==="offline" ? '<span class="status offline"><i></i> Offline</span>' : '<span class="status paused"><i></i> Pausado</span>'; }
function pageTitle() {
 const titles={overview:["Visão geral","Acompanhe sua operação de mídia indoor em um só lugar."],clients:["Clientes","Gerencie os estabelecimentos conectados à sua rede."],screens:["Telas","Monitore e configure cada dispositivo da sua operação."],media:["Biblioteca de mídia","Organize vídeos e imagens para suas campanhas."],playlists:["Playlists","Monte sequências de anúncios para cada grupo de telas."],schedule:["Programação","Defina quando cada playlist deve ser exibida."],reports:["Relatórios","Acompanhe a disponibilidade e a atividade das telas."]};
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
   <nav>${navItem("overview","Visão geral","layout-dashboard")}${navItem("clients","Clientes","users")}${navItem("screens","Telas","monitor")}${navItem("media","Biblioteca de mídia","images")}${navItem("playlists","Playlists","list-video")}${navItem("schedule","Programação","calendar-days")}${navItem("reports","Relatórios","chart-no-axes-combined")}</nav>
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
 const actions={overview:'<button class="btn btn-secondary" data-action="add-screen">'+icon("plus",16)+' Nova tela</button><button class="btn btn-primary" data-action="upload">'+icon("upload",16)+' Enviar mídia</button>',clients:'<button class="btn btn-primary" data-action="add-client">'+icon("plus",16)+' Adicionar cliente</button>',screens:'<button class="btn btn-primary" data-action="add-screen">'+icon("plus",16)+' Adicionar tela</button>',media:'<button class="btn btn-primary" data-action="upload">'+icon("upload",16)+' Enviar arquivos</button>',playlists:'<button class="btn btn-primary" data-action="add-playlist">'+icon("plus",16)+' Nova playlist</button>',schedule:'<button class="btn btn-primary" data-action="add-schedule">'+icon("plus",16)+' Nova programação</button>',reports:'<button class="btn btn-secondary" data-action="export">'+icon("arrow-up-right",16)+' Exportar relatório</button>'};
 return actions[currentPage]||"";
}
function renderPage() {
 if(currentPage==="clients") return renderClients();
 if(currentPage==="screens") return renderScreens();
 if(currentPage==="media") return renderMedia();
 if(currentPage==="playlists") return renderPlaylists();
 if(currentPage==="schedule") return renderSchedule();
 if(currentPage==="reports") return renderReports();
 return renderOverview();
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
 return '<section class="panel table-panel"><div class="filter-row"><label class="table-search">'+icon("search",16)+'<input id="client-filter" placeholder="Buscar cliente..." /></label><select class="filter-select" id="client-status-filter"><option value="">Todos os status</option><option value="active">Ativos</option><option value="paused">Pausados</option></select></div><div class="table-wrap"><table><thead><tr><th>CLIENTE</th><th>CONTATO</th><th>LOCALIZAÇÃO</th><th>TELAS</th><th>STATUS</th><th></th></tr></thead><tbody>'+clients.map(c=>'<tr data-status="'+c.status+'"><td><div class="device-cell"><div class="client-avatar">'+initials(c.name)+'</div><div><strong>'+c.name+'</strong><small>'+(c.email||"Sem e-mail")+'</small></div></div></td><td class="muted-cell">'+(c.contact||"—")+'</td><td class="muted-cell">'+(c.city||"—")+'</td><td><span class="count-pill">'+screens.filter(s=>s.clientId===c.id).length+' telas</span></td><td>'+(c.status==="active"?"Ativo":"Pausado")+'</td><td><button class="row-more" data-action="client-detail" data-id="'+c.id+'">'+icon("more-horizontal",18)+'</button></td></tr>').join("")+'</tbody></table></div></section>';
}function renderScreens() {
 if(!screens.length) return '<div class="panel empty-state"><div class="empty-icon">'+icon("monitor",25)+'</div><h2>Nenhuma tela cadastrada</h2><p>Cadastre uma TV para gerar o link individual do player.</p><button class="btn btn-primary" data-action="add-screen">'+icon("plus",16)+' Adicionar primeira tela</button></div>';
 return '<div class="filter-row screen-filters"><label class="table-search">'+icon("search",16)+'<input id="screen-filter" placeholder="Buscar tela ou cliente..." /></label><select class="filter-select" id="screen-status-filter"><option value="">Todos os status</option><option value="online">Online</option><option value="offline">Offline</option></select><button class="filter-btn" data-action="refresh-screens">'+icon("refresh-cw",15)+' Atualizar</button></div><div class="screen-grid">'+screens.map(s=>'<article class="screen-card" data-status="'+s.status+'"><div class="screen-preview"><div class="preview-top"><span class="preview-live">'+(s.status==="online"?"AO VIVO":"AGUARDANDO CONEXÃO")+'</span></div><div class="preview-ad"><div class="preview-ad-brand">IN<span>•</span></div><strong>'+s.name+'</strong><small>PLAYER INDOOR</small></div><div class="preview-bottom"><span>'+s.platform+'</span><span>16:9</span></div></div><div class="screen-card-body"><div class="screen-card-title"><div><h3>'+s.name+'</h3><p>'+clientName(s.clientId)+'</p></div>'+statusTag(s.status)+'</div><div class="screen-meta"><span>'+icon("map-pin",14)+' '+(s.location||"Local não informado")+'</span><span>'+icon("clock-3",14)+' '+(s.lastSeen||"Nunca conectado")+'</span></div><div class="screen-card-actions"><button class="btn btn-small btn-secondary" data-action="screen-detail" data-id="'+s.id+'">'+icon("sliders-horizontal",14)+' Configurar</button><a class="btn btn-small btn-primary" href="https://midia-indoor-five.vercel.app/player.html?screen='+s.id+'" target="_blank" rel="noopener">'+icon("play",14)+' Abrir player</a></div></div></article>').join("")+'</div>';
}function renderMedia() {
 const videos=media.filter(m=>m.type==="video").length;
 const images=media.filter(m=>m.type==="image").length;
 return '<div class="media-toolbar"><div class="media-tabs"><button class="active" data-media-filter="all">Todos <span>'+media.length+'</span></button><button data-media-filter="video">Vídeos <span>'+videos+'</span></button><button data-media-filter="image">Imagens <span>'+images+'</span></button></div><label class="table-search">'+icon("search",16)+'<input id="media-filter" placeholder="Buscar arquivo..." /></label></div>'+
 (media.length?'<div class="media-grid">'+media.map(m=>'<article class="media-card" data-type="'+m.type+'"><div class="media-thumb">'+icon(m.type==="video"?"play":"image",25)+'<span class="media-kind">'+(m.type==="video"?"VÍDEO":"IMAGEM")+'</span><button class="media-more" data-action="media-delete" data-id="'+m.id+'">'+icon("trash-2",15)+'</button></div><div class="media-info"><div><strong>'+m.name+'</strong><small>'+m.size+' · '+m.duration+'</small></div></div></article>').join("")+'</div>':'<div class="panel empty-state"><div class="empty-icon">'+icon("images",25)+'</div><h2>Sua biblioteca está vazia</h2><p>Envie vídeos e imagens para montar suas campanhas.</p><button class="btn btn-primary" data-action="upload">'+icon("upload",16)+' Enviar primeiro arquivo</button></div>')+
 '<div class="upload-drop" data-action="upload"><div class="upload-icon">'+icon("upload",21)+'</div><strong>Arraste arquivos ou clique para enviar</strong><p>MP4, WebM, JPG, PNG ou WebP · Salvos neste navegador</p><button class="btn btn-secondary btn-small" type="button">Selecionar arquivos</button></div>';
}function renderPlaylists() {
 if(!playlists.length) return '<div class="panel empty-state"><div class="empty-icon">'+icon("list-video",25)+'</div><h2>Nenhuma playlist criada</h2><p>Envie suas mídias e organize a sequência de exibição.</p><button class="btn btn-primary" data-action="add-playlist">'+icon("plus",16)+' Criar primeira playlist</button></div>';
 return '<div class="playlist-grid">'+playlists.map(p=>'<article class="playlist-card"><div class="playlist-art"><div class="playlist-art-top"><span>PLAYLIST</span><button class="row-more" data-action="playlist-delete" data-id="'+p.id+'">'+icon("trash-2",15)+'</button></div><div class="playlist-stack"><span></span><span></span><span></span></div><div class="playlist-art-bottom">'+icon("list-video",22)+' <strong>'+p.items.length+' MÍDIAS</strong></div></div><div class="playlist-card-body"><h3>'+p.name+'</h3><p>'+screens.filter(s=>s.playlistId===p.id).length+' telas vinculadas · Atualizada '+p.updated+'</p><div class="playlist-items">'+p.items.map(id=>{const m=media.find(x=>x.id===id);return m?'<span>'+icon(m.type==="video"?"video":"image",13)+' '+m.name+'</span>':""}).join("")+'</div><button class="btn btn-secondary btn-small full-btn" data-action="playlist-edit" data-id="'+p.id+'">'+icon("pencil",14)+' Editar playlist</button></div></article>').join("")+'</div>';
}function renderSchedule() {
 if(!schedules.length) return '<div class="panel empty-state"><div class="empty-icon">'+icon("calendar-days",25)+'</div><h2>Nenhuma programação definida</h2><p>Crie uma regra para escolher qual playlist será exibida em cada tela e horário.</p><button class="btn btn-primary" data-action="add-schedule">'+icon("plus",16)+' Criar programação</button></div>';
 return '<section class="panel table-panel"><div class="panel-head"><div><h2>Programações cadastradas</h2><p>Regras de exibição por tela e horário</p></div><span class="count-pill">'+schedules.length+' regras</span></div><div class="schedule-list">'+schedules.map(rule=>{const sc=screens.find(x=>x.id===rule.screenId);const p=playlists.find(x=>x.id===rule.playlistId);return '<div class="schedule-row"><div class="schedule-time"><strong>'+rule.start+'</strong><small>até '+rule.end+'</small></div><div class="schedule-track"><div class="schedule-track-fill" style="width:100%"><strong>'+(p?.name||"Sem playlist")+'</strong><small>'+rule.days.map(d=>["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"][d]).join(", ")+' · '+(sc?.name||"Tela removida")+'</small></div></div><span class="schedule-state">'+icon("check",14)+' '+(rule.enabled?"Ativa":"Pausada")+'</span><button class="row-more" data-action="schedule-delete" data-id="'+rule.id+'">'+icon("trash-2",16)+'</button></div>';}).join("")+'</div></section>';
}function renderReports() {
 return `<div class="stats-grid"><article class="stat-card"><div class="stat-top"><span>Disponibilidade média</span><span class="stat-icon green">${icon("activity",18)}</span></div><div class="stat-value">98,6<small>%</small></div><div class="stat-foot">Últimos 7 dias · ilustrativo</div></article><article class="stat-card"><div class="stat-top"><span>Reproduções estimadas</span><span class="stat-icon violet">${icon("play",18)}</span></div><div class="stat-value">12.840</div><div class="stat-foot">Dados demonstrativos</div></article><article class="stat-card"><div class="stat-top"><span>Tempo de exibição</span><span class="stat-icon blue">${icon("clock-3",18)}</span></div><div class="stat-value">186<small> h</small></div><div class="stat-foot">Período de 7 dias</div></article><article class="stat-card"><div class="stat-top"><span>Alertas</span><span class="stat-icon orange">${icon("wifi-off",18)}</span></div><div class="stat-value">${screens.filter(s=>s.status==="offline").length}</div><div class="stat-foot">Telas que precisam de atenção</div></article></div><section class="panel table-panel"><div class="panel-head"><div><h2>Disponibilidade por dispositivo</h2><p>Resumo de conectividade (dados de demonstração)</p></div></div>${screenTable(screens)}</section>`;
}

function showModal(title,body,submitLabel="Salvar") {
 modal={title,body,submitLabel};
 document.querySelector("#modal-root").innerHTML=`<div class="modal-backdrop" data-action="close-modal"><section class="modal" role="dialog" aria-modal="true"><header><div><span class="eyebrow">CENTRAL DE CONTROLE</span><h2>${title}</h2></div><button class="icon-button" data-action="close-modal">${icon("x",18)}</button></header><div class="modal-body">${body}</div><footer><button class="btn btn-secondary" data-action="close-modal">Cancelar</button><button class="btn btn-primary" data-action="modal-submit">${submitLabel}</button></footer></section></div>`;
 document.querySelector(".modal").addEventListener("click",e=>e.stopPropagation()); document.querySelectorAll("#modal-root [data-action]").forEach(el=>el.addEventListener("click",()=>handleAction(el.dataset.action,el.dataset.id))); refreshIcons();
}
function field(label,name,placeholder="",type="text",value="") {return `<label class="form-field"><span>${label}</span><input name="${name}" type="${type}" placeholder="${placeholder}" value="${value}" /></label>`;}
function selectField(label,name,options) {return `<label class="form-field"><span>${label}</span><select name="${name}">${options.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join("")}</select></label>`;}
function addClientModal() {
 showModal("Adicionar cliente",`<form id="modal-form">${field("Nome do estabelecimento","name","Ex.: Barbearia Central")}${field("Nome do responsável","contact","Ex.: Marcos Oliveira")}${field("E-mail","email","contato@empresa.com","email")}${field("Telefone / WhatsApp","phone","(34) 99999-9999","tel")}${field("Cidade","city","Uberlândia, MG")}</form>`);
}
function addScreenModal() {
 showModal("Adicionar nova tela",`<form id="modal-form">${field("Nome da tela","name","Ex.: Recepção principal")}${selectField("Cliente","clientId",clients.map(c=>[c.id,c.name]))}${field("Local de instalação","location","Ex.: Recepção / Caixa")}${selectField("Sistema da TV","platform",[["Android TV","Android TV / Google TV"],["Samsung Tizen","Samsung Tizen"],["LG webOS","LG webOS"],["Outro","Outro / Player HDMI"]])}${field("Código do dispositivo","code","Será gerado automaticamente")}</form>`);
}
function addPlaylistModal(existing) {
 const p=existing||null;
 const checks=media.map(m=>`<label class="check-media"><input type="checkbox" name="items" value="${m.id}" ${p?.items.includes(m.id)?"checked":""}/><span>${m.type==="video"?icon("video",16):icon("image",16)}</span><b>${m.name}</b><small>${m.duration}</small></label>`).join("");
 showModal(p?"Editar playlist":"Nova playlist",`<form id="modal-form" data-id="${p?.id||""}">${field("Nome da playlist","name","Ex.: Ofertas da semana","text",p?.name||"")}${field("Descrição","description","Opcional","text",p?.description||"")}<div class="form-field"><span>Selecione as mídias</span><div class="check-media-list">${checks||'<p class="muted-cell">Adicione arquivos à biblioteca primeiro.</p>'}</div></div></form>`,p?"Salvar alterações":"Criar playlist");
}
function addScheduleModal() {
 showModal("Nova programação",`<form id="modal-form">${selectField("Tela","screenId",screens.map(s=>[s.id,s.name+" — "+clientName(s.clientId)]))}${selectField("Playlist","playlistId",playlists.map(p=>[p.id,p.name]))}<div class="form-row">${field("Início","start","08:00","time")}${field("Término","end","22:00","time")}</div><div class="form-field"><span>Dias da semana</span><div class="day-pills">${["D","S","T","Q","Q","S","S"].map((d,i)=>`<label><input type="checkbox" name="days" value="${i}" checked><b>${d}</b></label>`).join("")}</div></div></form>`);
}
function screenDetail(id) {
 const s=screens.find(x=>x.id===id); if(!s)return;
 showModal("Configurar tela",`<form id="modal-form" data-id="${id}"><div class="detail-status">${statusTag(s.status)} <span>ID: ${s.id}</span></div>${field("Nome da tela","name","", "text",s.name)}${selectField("Cliente","clientId",clients.map(c=>[c.id,c.name]))}${field("Local de instalação","location","", "text",s.location)}${selectField("Playlist vinculada","playlistId",[["","Nenhuma playlist"],...playlists.map(p=>[p.id,p.name])])}<label class="switch-field"><span><b>Inicialização automática</b><small>Retomar o player quando a TV ligar (depende do sistema da TV).</small></span><input type="checkbox" name="autoStart" ${s.autoStart?"checked":""}/><i></i></label><div class="detail-actions"><a class="btn btn-secondary btn-small" target="_blank" href="https://midia-indoor-five.vercel.app/player.html?screen=${s.id}">${icon("external-link",14)} Abrir player</a><button type="button" class="btn btn-secondary btn-small" data-action="toggle-status" data-id="${s.id}">${icon("refresh-cw",14)} Simular ${s.status==="online"?"desconexão":"conexão"}</button></div></form>`);
}
function clientDetail(id) {
 const c=clients.find(x=>x.id===id); if(!c)return;
 showModal("Detalhes do cliente",`<form id="modal-form" data-id="${id}">${field("Nome do estabelecimento","name","", "text",c.name)}${field("Responsável","contact","", "text",c.contact||"")}${field("E-mail","email","", "email",c.email||"")}${field("Cidade","city","", "text",c.city||"")}${selectField("Status","status",[["active","Ativo"],["paused","Pausado"]])}<div class="detail-note">Este cliente possui ${screens.filter(s=>s.clientId===id).length} telas cadastradas.</div></form>`);
}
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
 document.querySelector("#screen-filter")?.addEventListener("input",e=>filterCards(e.target.value));
 document.querySelector("#media-filter")?.addEventListener("input",e=>document.querySelectorAll(".media-card").forEach(card=>card.style.display=card.innerText.toLowerCase().includes(e.target.value.toLowerCase())?"":"none"));
}
function filterRows(value){document.querySelectorAll("tbody tr").forEach(row=>row.style.display=row.innerText.toLowerCase().includes(value.toLowerCase())?"":"none");}
function filterCards(value){document.querySelectorAll(".screen-card,.media-card").forEach(card=>card.style.display=card.innerText.toLowerCase().includes(value.toLowerCase())?"":"none");}
function globalFilter(value){if(!value)return;const targets={clients:"clients",telas:"screens",mídia:"media",playlists:"playlists"};const match=Object.keys(targets).find(k=>value.toLowerCase().includes(k));if(match){currentPage=targets[match];render();}}
function handleAction(action,id){
 if(action==="add-client")return addClientModal();
 if(action==="add-screen")return addScreenModal();
 if(action==="upload")return uploadFiles();
 if(action==="add-playlist")return addPlaylistModal();
 if(action==="playlist-edit")return addPlaylistModal(playlists.find(p=>p.id===id));
 if(action==="add-schedule")return addScheduleModal();
 if(action==="screen-detail")return screenDetail(id);
 if(action==="client-detail")return clientDetail(id);
 if(action==="modal-submit")return submitModal();
 if(action==="close-modal"){document.querySelector("#modal-root").innerHTML="";return;}
 if(action==="media-delete"){media=media.filter(m=>m.id!==id);persist();render();toast("Arquivo removido da biblioteca.");return;}
 if(action==="playlist-delete"){playlists=playlists.filter(p=>p.id!==id);persist();render();toast("Playlist removida.");return;}
 if(action==="schedule-delete"){schedules=schedules.filter(s=>s.id!==id);persist();render();toast("Programação removida.");return;}
 if(action==="toggle-status"){screens=screens.map(s=>s.id===id?{...s,status:s.status==="online"?"offline":"online",lastSeen:"Agora"}:s);persist();screenDetail(id);toast("Status de demonstração atualizado.");return;}
 if(action==="refresh-screens"){render();toast("Lista atualizada.");return;}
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
 if(modal.title==="Adicionar cliente"){
  if(!data.get("name"))return toast("Informe o nome do estabelecimento.","info");
  clients.push({id:"client-"+crypto.randomUUID().slice(0,8),name:data.get("name"),contact:data.get("contact"),email:data.get("email"),phone:data.get("phone"),city:data.get("city"),status:"active"});
  toast("Cliente cadastrado com sucesso!");
 }else if(modal.title==="Adicionar nova tela"){
  if(!data.get("name"))return toast("Informe o nome da tela.","info");
  screens.push({id:"screen-"+crypto.randomUUID().slice(0,8),name:data.get("name"),clientId:data.get("clientId"),location:data.get("location"),platform:data.get("platform"),status:"offline",lastSeen:"Nunca conectado",playlistId:"",autoStart:true});
  toast("Tela cadastrada. Código de pareamento será gerado na próxima etapa.");
 }else if(modal.title==="Nova playlist"||modal.title==="Editar playlist"){
  const items=data.getAll("items");
  if(!data.get("name"))return toast("Informe o nome da playlist.","info");
  if(id){playlists=playlists.map(p=>p.id===id?{...p,name:data.get("name"),description:data.get("description"),items,updated:"Agora"}:p);}
  else playlists.push({id:"playlist-"+crypto.randomUUID().slice(0,8),name:data.get("name"),description:data.get("description"),items,screens:0,updated:"Agora"});
  toast("Playlist salva com sucesso!");
 }else if(modal.title==="Configurar tela"){
  screens=screens.map(s=>s.id===id?{...s,name:data.get("name"),clientId:data.get("clientId"),location:data.get("location"),playlistId:data.get("playlistId"),autoStart:data.get("autoStart")==="on"}:s);
  toast("Configurações da tela salvas.");
 }else if(modal.title==="Detalhes do cliente"){
  clients=clients.map(c=>c.id===id?{...c,name:data.get("name"),contact:data.get("contact"),email:data.get("email"),city:data.get("city"),status:data.get("status")}:c);
  toast("Cliente atualizado.");
 }else if(modal.title==="Nova programação"){
  const days=data.getAll("days").map(Number);
  schedules.push({id:"schedule-"+crypto.randomUUID().slice(0,8),screenId:data.get("screenId"),playlistId:data.get("playlistId"),start:data.get("start")||"08:00",end:data.get("end")||"22:00",days:days.length?days:[0,1,2,3,4,5,6],enabled:true});
  toast("Programação salva na demonstração local.");
 }
 persist();document.querySelector("#modal-root").innerHTML="";render();
}
async function uploadFiles(){
 const input=document.createElement("input");input.type="file";input.accept="video/mp4,video/webm,image/jpeg,image/png,image/webp";input.multiple=true;
 input.onchange=async()=>{
  const files=[...input.files];if(!files.length)return;
  const db=await openMediaDb();
  for(const file of files){
   const id="media-"+crypto.randomUUID().slice(0,10);
   const type=file.type.startsWith("video")?"video":"image";
   const entry={id,name:file.name,type,size:(file.size/1024/1024).toFixed(1).replace(".",",")+" MB",duration:type==="video"?"A detectar":"10s",date:"Agora"};
   media.unshift(entry);
   await saveBlob(db,{id,blob:file,name:file.name,type,mimeType:file.type});
  }
  persist();render();toast(files.length+" arquivo(s) adicionados à biblioteca local.");
 };
 input.click();
}
function openMediaDb(){return new Promise((resolve,reject)=>{const r=indexedDB.open("indoor-media-db",1);r.onupgradeneeded=()=>r.result.createObjectStore("assets",{keyPath:"id"});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
function saveBlob(db,item){return new Promise((resolve,reject)=>{const tx=db.transaction("assets","readwrite");tx.objectStore("assets").put(item);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
render();
