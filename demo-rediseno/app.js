/* KEBAB & GO · MVP Sprint 3. Aplicación independiente; menús y precios simulados. Mapa: Leaflet + OpenStreetMap con la ubicación real del usuario. */
'use strict';
// Establecimientos y direcciones comprobables; cartas y tarifas SOLO DE DEMOSTRACIÓN.
const exampleMenu = [
 {name:'Döner clásico',price:6.50,emoji:'🥙',photo:'assets/fotos/doner-clasico.webp',parts:['Pan de pita','Carne de döner','Lombarda','Tomate','Salsa de yogur']},
 {name:'Dürüm de pollo',price:7.25,emoji:'🌯'},
 {name:'Menú con patatas y bebida',price:9.90,emoji:'🍟'},
 {name:'Falafel',price:6.10,emoji:'🧆'},
 {name:'Patatas',price:2.90,emoji:'🍟',photo:'assets/fotos/patatas.webp',parts:['Patatas fritas','Sal','Cucurucho de papel']},
 {name:'Refresco',price:1.85,emoji:'🥤'},
 // Platos nuevos: salen en las fotos de la comida y no estaban en la carta.
 {name:'Dürüm de ternera',price:7.25,emoji:'🌯',photo:'assets/fotos/durum-ternera.webp',parts:['Tortilla de trigo','Ternera a la plancha','Lechuga','Lombarda','Tomate','Salsa blanca'],isNew:true},
 {name:'Ensalada mixta',price:3.90,emoji:'🥗',photo:'assets/fotos/ensalada.webp',parts:['Lechuga','Tomate','Pepino','Cebolla morada','Lombarda'],isNew:true},
 {name:'Salsa de yogur',price:0.90,emoji:'🥣',photo:'assets/fotos/salsa-yogur.webp',parts:['Yogur','Ajo','Hierbas','Pimentón'],isNew:true},
 {name:'Salsa picante',price:0.90,emoji:'🌶️',photo:'assets/fotos/salsa-picante.webp',parts:['Tomate','Guindilla','Especias'],isNew:true},
 {name:'Guindillas encurtidas',price:1.50,emoji:'🫑',photo:'assets/fotos/guindillas.webp',parts:['Guindillas en vinagre','Pimiento rojo'],isNew:true}
];
// Foto del plato completo: cada número señala una parte y la enlaza con su plato de la carta (índice en exampleMenu).
const plateSpots=[{item:6,x:38,y:58},{item:4,x:74,y:45},{item:7,x:22,y:19},{item:8,x:63,y:18},{item:9,x:18,y:69},{item:10,x:91,y:64}];
const restaurants=[
 {id:'house',lat:40.4329916,lng:-3.7172231,name:'Kebab House desde 1978',address:'Calle de Meléndez Valdés, 67, 28015 Madrid, España',area:'chamberi',photo:'assets/local-sultan.jpg',emoji:'🥙',base:6.50,uber:'https://www.ubereats.com/es/store/kebab-house/QrvhzP_rWSClOdfTGhhFvg'},
 {id:'arenal',lat:40.4174987,lng:-3.7067877,name:'Bósforos Turkish Arenal',address:'Calle del Arenal, 18, 28013 Madrid, España',area:'centro',photo:'assets/local-bosforo.jpg',emoji:'🌯',base:6.80},
 {id:'hortaleza',lat:40.4206741,lng:-3.7007376,name:'Bósforos Turkish Hortaleza',address:'Calle de Hortaleza, 6, 28004 Madrid, España',area:'centro',photo:'assets/local-anatolia.jpg',emoji:'🥙',base:6.60},
 {id:'random',lat:40.4161706,lng:-3.7087016,name:'Random Kebab - Comandante Morenas',address:'Calle del Comandante de las Morenas, 3, 28013 Madrid, España',area:'centro',photo:'assets/local-kapadokya.jpg',emoji:'🌯',base:7.00,uber:'https://www.ubereats.com/es/store/random-kebab-comandante-morenas/ybDChyGFXW6uAuT96K5jRQ'},
 {id:'embajador',lat:40.3989813,lng:-3.6983593,name:'Kebab Embajador',address:'Calle de Embajadores, 130, 28045 Madrid, España',area:'delicias',photo:'assets/local-mezze.jpg',emoji:'🥙',base:6.40,uber:'https://www.ubereats.com/es/store/kebab-embajador-madrid/Dh8ClE0SVmm1BY1LjP8iDw'},
 {id:'nemrut',lat:40.4178118,lng:-3.7101474,name:'Restaurante Nemrut Kebap',address:'Calle de Vergara, 1, 28013 Madrid, España',area:'centro',photo:'assets/local-pitanova.jpg',emoji:'🌯',base:7.10,uber:'https://www.ubereats.com/es/store/restaurante-nemrut-kebap/XKK3nTVYQJ621BIxv_0QAA'},
 // Añadidos el 30/11/2026: nombre, dirección y coordenadas tomados de su ficha de Google Maps.
 {id:'dale',lat:40.5356309,lng:-3.898371,name:'Dale Dürüm',address:'CC La Tortuga, Av. de Atenas, 1, 28290 Las Rozas de Madrid, España',area:'utad',photo:'assets/local-kapadokya.jpg',emoji:'🌯',base:7.20},
 {id:'barbacoa',lat:40.5153291,lng:-3.8973174,name:'Kebab Barbacoa',address:'Calle Camilo José Cela, 2, local 3B, 28232 Las Rozas de Madrid, España',area:'utad',photo:'assets/local-sultan.jpg',emoji:'🥙',base:6.30},
 {id:'habibi',lat:40.4914613,lng:-3.8742921,name:'Habibi Döner Kebab',address:'Calle Virgen del Retamar, 1, 28231 Las Rozas de Madrid, España',area:'utad',photo:'assets/local-mezze.jpg',emoji:'🥙',base:6.50},
 {id:'dubai',lat:40.4935053,lng:-3.8756401,name:'Dubai Kebab',address:'Plaza de España, 2, 28231 Las Rozas de Madrid, España',area:'utad',photo:'assets/local-anatolia.jpg',emoji:'🌯',base:6.20},
 {id:'kebabish',lat:40.4718601,lng:-3.8678655,name:'Kebabish',address:'Avenida de España, 31, 28220 Majadahonda, España',area:'majadahonda',photo:'assets/local-bosforo.jpg',emoji:'🥙',base:6.60},
 {id:'park',lat:40.4549502,lng:-3.8750755,name:'Kebab Park',address:'Calle Fresa, 2, 28222 Majadahonda, España',area:'majadahonda',photo:'assets/local-pitanova.jpg',emoji:'🌯',base:6.40},
 {id:'alnabil',lat:40.4227813,lng:-3.7034405,name:'Shawarma Alnabil',address:'Corredera Baja de San Pablo, 33, 28004 Madrid, España',area:'malasana',photo:'assets/local-kapadokya.jpg',emoji:'🌯',base:7.40},
 {id:'saj',lat:40.4238909,lng:-3.7054718,name:'Shawarma Saj',address:'Calle del Pez, 20, 28004 Madrid, España',area:'malasana',photo:'assets/local-sultan.jpg',emoji:'🌯',base:7.30},
 {id:'halal',lat:40.4230721,lng:-3.7091492,name:'Halal Food Döner Kebab',address:'Calle de Ricardo León, 2, 28015 Madrid, España',area:'malasana',photo:'assets/local-mezze.jpg',emoji:'🥙',base:6.20},
 {id:'durummania',lat:40.4218829,lng:-3.6975885,name:'Durummania',address:'Calle de Augusto Figueroa, 24, 28004 Madrid, España',area:'malasana',photo:'assets/local-anatolia.jpg',emoji:'🌯',base:6.70},
 {id:'ankara',lat:40.4267717,lng:-3.6988569,name:'Ankara Döner Kebab',address:'Mercado de Barceló, Calle de Barceló, 6 (planta 2, local 327), 28004 Madrid, España',area:'malasana',photo:'assets/local-bosforo.jpg',emoji:'🥙',base:6.40}
].map(r=>({...r,menu:exampleMenu.map((p,i)=>({...p,price:Math.round((p.price+r.base-6.50)*100)/100}))}));
// Si conocemos la ubicación del usuario, el enlace abre la ruta desde su posición hasta el restaurante.
const mapUrl = r=>state.user?'https://www.google.com/maps/dir/?api=1&origin='+state.user.lat+','+state.user.lng+'&destination='+encodeURIComponent(r.name+', '+r.address):'https://www.google.com/maps?q='+encodeURIComponent(r.name+', '+r.address);
const providerFees=[{name:'En el local',description:'Recogida presencial',markup:0,delivery:0,service:0,icon:'🏪'},{name:'Glovo',description:'Tarifas simuladas',markup:.12,delivery:2.5,service:1.2,icon:'🛵'},{name:'Uber Eats',description:'Tarifas simuladas',markup:.09,delivery:2.95,service:.95,icon:'🚴'},{name:'Just Eat',description:'Tarifas simuladas',markup:.06,delivery:1.99,service:1.0,icon:'📦'}];
const state={zone:'todos',sort:'name',selected:'house',carts:Object.fromEntries(restaurants.map(r=>[r.id,{}])),compare:false,decision:null,search:'',user:null};
const $=id=>document.getElementById(id);
const money=x=>x.toLocaleString('es-ES',{style:'currency',currency:'EUR'});
const selected=()=>restaurants.find(r=>r.id===state.selected);
const filtered=()=>restaurants.filter(r=>(state.zone==='todos'||state.zone===r.area)&&r.name.toLocaleLowerCase('es').includes(state.search.toLocaleLowerCase('es'))).sort((a,b)=>state.sort==='distance'&&state.user?distanceKm(a)-distanceKm(b):state.sort==='price'?a.base-b.base:a.name.localeCompare(b.name,'es'));
const basket=()=>state.carts[state.selected];
const quantity=()=>Object.values(basket()).reduce((a,b)=>a+b,0);
const subtotal=()=>selected().menu.reduce((sum,p,i)=>sum+p.price*(basket()[i]||0),0);
function renderExplore(){
 const visible=filtered();
 $('resultCount').textContent=`${visible.length} establecimiento${visible.length===1?'':'s'} real${visible.length===1?'':'es'} encontrado${visible.length===1?'':'s'}`;
 $('restaurantList').innerHTML=visible.length ? visible.map(r=>`<button class="restCard ${r.id===state.selected?'selected':''}" data-select="${r.id}" aria-pressed="${r.id===state.selected}"><span class="photoWrap"><img class="restPhoto" src="${r.photo}" alt="Fotografía decorativa, no es el local real" loading="lazy"></span><span class="restText"><strong>${r.name}</strong><small>📍 ${r.address}</small>${r.area==='utad'?`<small class="utadNear">🎓 a ${formatKm(kmFrom(UTAD,r))} de la U-tad</small>`:''}<small>Menú de prueba desde ${money(r.base)}${state.user?` · <b class="distance">a ${formatKm(distanceKm(r))}</b>`:''}</small></span><span class="restArrow">${state.selected===r.id?'✓':'→'}</span></button>`).join(''):'<div class="emptyState">No encontramos restaurantes en esta búsqueda. Prueba otra zona o nombre.</div>';
 document.querySelectorAll('[data-select]').forEach(el=>el.addEventListener('click',()=>selectRestaurant(el.dataset.select)));
 const r=selected();
 updateMap();
 $('mapLink').href=mapUrl(r);$('mapAddress').textContent=r.address+(state.user?` · a ${formatKm(distanceKm(r))} de ti`:'');
}
function selectRestaurant(id){state.selected=id;state.compare=false;state.decision=null;renderAll();$('pedido').scrollIntoView({behavior:'smooth',block:'start'});}
function renderMenu(){const r=selected();$('menuHeader').innerHTML=`<span class="kicker">RESTAURANTE REAL · CARTA ILUSTRATIVA</span><h3>${r.emoji} ${r.name}</h3><p>📍 ${r.address}</p><a class="miniMapLink" href="${mapUrl(r)}" target="_blank" rel="noopener noreferrer">Ver cómo llegar ↗</a>`;
 $(`menuItems`).innerHTML=r.menu.map((p,i)=>`<article class="menuItem"><span class="itemArt">${p.photo?`<img src="${p.photo}" alt="" loading="lazy">`:p.emoji}</span><div class="itemInfo"><h4>${p.name}${p.isNew?' <span class="newTag">NUEVO</span>':''}</h4><strong>${money(p.price)}</strong></div><div class="qty"><button data-qty="-1" data-index="${i}" aria-label="Quitar ${p.name}" ${!(basket()[i]||0)?'disabled':''}>−</button><b>${basket()[i]||0}</b><button data-qty="1" data-index="${i}" aria-label="Añadir ${p.name}">+</button></div></article>`).join('');
 renderPhotos();
 document.querySelectorAll('[data-qty]').forEach(btn=>btn.addEventListener('click',()=>changeQty(+btn.dataset.index,+btn.dataset.qty)));
}
function renderPhotos(){const r=selected();
 const spots=plateSpots.map((s,n)=>`<button type="button" class="plateSpot" style="left:${s.x}%;top:${s.y}%" data-spot="${n}" aria-label="${n+1}: ${r.menu[s.item].name}">${n+1}</button>`).join('');
 const legend=plateSpots.map((s,n)=>`<li data-spot="${n}"><b>${n+1}</b> ${r.menu[s.item].name} <span>${money(r.menu[s.item].price)}</span></li>`).join('');
 const cards=r.menu.map((p,i)=>p.photo?`<figure class="foodCard"><img src="${p.photo}" alt="${p.name}" loading="lazy"><figcaption><h4>${p.name}${p.isNew?' <span class="newTag">NUEVO</span>':''}</h4><p class="partsTitle">Qué lleva</p><ul class="parts">${p.parts.map(x=>`<li>${x}</li>`).join('')}</ul><div class="foodFoot"><strong>${money(p.price)}</strong><button type="button" class="addFood" data-qty="1" data-index="${i}">+ Añadir${basket()[i]?` (${basket()[i]})`:''}</button></div></figcaption></figure>`:'').join('');
 $('foodPhotos').innerHTML=`<div class="photosHead"><span class="kicker">FOTOS DE LA COMIDA</span><h3>Así es cada plato</h3><p>Pulsa un número para ver qué parte del plato es.</p></div><div class="plateWrap"><div class="plateImg"><img src="assets/fotos/menu-completo.webp" alt="Menú completo con dürüm, patatas, ensalada y salsas">${spots}</div><ol class="plateLegend">${legend}</ol></div><div class="foodGrid">${cards}</div><p class="tiny">Fotos ilustrativas. Ingredientes y precios de ejemplo.</p>`;
 const highlight=n=>document.querySelectorAll('[data-spot]').forEach(el=>el.classList.toggle('on',el.dataset.spot===String(n)));
 document.querySelectorAll('.plateSpot,.plateLegend li').forEach(el=>{el.addEventListener('click',()=>highlight(el.dataset.spot));el.addEventListener('mouseenter',()=>highlight(el.dataset.spot));});
}
function changeQty(index,delta){basket()[index]=Math.max(0,(basket()[index]||0)+delta);state.compare=false;state.decision=null;renderAll();}
function renderCart(){const r=selected();let lines=[];r.menu.forEach((p,i)=>{const n=basket()[i]||0;if(n)lines.push(`<div class="cartLine"><span>${n} × ${p.name}</span><span>${money(n*p.price)}</span></div>`)});
 $('topCount').textContent=quantity();$('cartContents').innerHTML=lines.length?`${lines.join('')}<div class="cartTotal"><span>Subtotal</span><span>${money(subtotal())}</span></div>`:'<div class="cartEmpty">Todavía no has añadido productos. ¡Elige tu kebab favorito!</div>';
 $('compareBtn').disabled=!quantity();
}
function getPrices(){const base=subtotal();return providerFees.map(p=>{const items=base*(1+p.markup),total=Math.round((items+p.delivery+p.service)*100)/100;return {...p,items,total}}).sort((a,b)=>a.total-b.total)}
function renderCompare(){
 if(!state.compare||!quantity()){$('comparison').hidden=true;$('compareEmpty').hidden=false;return;}
 $('comparison').hidden=false;$('compareEmpty').hidden=true;
 const values=getPrices();const cheapest=values[0].total;const expensive=values.at(-1).total;
 $('comparison').innerHTML=`<div class="compareSummary"><div><span class="kicker">COMPARACIÓN DE TU PEDIDO</span><strong>${selected().name} · ${quantity()} producto${quantity()!==1?'s':''}</strong><p>Cuatro formas de comprar el mismo pedido</p></div><span class="saving">Hasta ${money(expensive-cheapest)} de diferencia</span></div><div class="compareGrid">${values.map((p,i)=>`<article class="compareCard ${i===0?'best':''}">${i===0?'<span class="winner">★ PRECIO MÁS BAJO</span>':''}<div class="provider">${p.icon} ${p.name}</div><div class="providerSub">${p.description}</div><div class="totalPrice">${money(p.total)}</div><div class="feeLine"><span>Productos</span><b>${money(p.items)}</b></div><div class="feeLine"><span>Envío</span><b>${money(p.delivery)}</b></div><div class="feeLine"><span>Servicio</span><b>${money(p.service)}</b></div><div class="overprice">${i===0?'La opción de menor coste':`+${money(p.total-cheapest)} respecto a la más barata`}</div><button type="button" class="chooseProvider ${i===0?'recommended':''}" data-provider="${p.name}">Elegir esta opción →</button></article>`).join('')}</div><p class="tiny">Comparación ilustrativa con tarifas ficticias; no son precios ni ofertas reales de las plataformas. Esta demo no tramita pedidos.</p>`;
 document.querySelectorAll('[data-provider]').forEach(btn=>btn.addEventListener('click',()=>chooseProvider(btn.dataset.provider)));
}
function chooseProvider(name){
 const provider=getPrices().find(p=>p.name===name);if(!provider)return;
 state.decision=provider.name;renderDecision();$('decision').scrollIntoView({behavior:'smooth',block:'start'});
}
function renderDecision(){
 const section=$('decision');
 if(!state.decision||!quantity()||!state.compare){section.hidden=true;return;}
 const values=getPrices();const provider=values.find(p=>p.name===state.decision);if(!provider){section.hidden=true;return;}
 const mostExpensive=values.at(-1).total;const minimum=values[0].total;
 const lines=selected().menu.map((p,i)=>({name:p.name,qty:basket()[i]||0})).filter(p=>p.qty);
 section.hidden=false;
 $('decisionContent').innerHTML=`<div class="decisionBadge">✓ OPCIÓN SELECCIONADA · SIMULACIÓN</div><div class="decisionRestaurant"><img src="${selected().photo}" alt="Imagen ilustrativa del restaurante"><div><span class="kicker">${selected().name}</span><h3>${provider.icon} ${provider.name}</h3><p>${lines.map(p=>`${p.qty} × ${p.name}`).join(' · ')}</p></div></div><div class="decisionTotals"><div><span>Coste final estimado</span><strong>${money(provider.total)}</strong></div><div><span>${provider.total===minimum?'Diferencia respecto a la opción más cara':'Diferencia respecto al precio más bajo'}</span><strong class="${provider.total===minimum?'good':''}">${provider.total===minimum?`${money(mostExpensive-provider.total)} menos`:`+${money(provider.total-minimum)}`}</strong></div></div><p class="decisionNote">El establecimiento es real, pero el menú y los importes son de demostración. La página externa no recibirá el carrito automáticamente.</p>${provider.name==='En el local'?`<a class="btn primary externalOrder" target="_blank" rel="noopener noreferrer" href="${mapUrl(selected())}">📍 Cómo llegar al restaurante ↗</a>`:provider.name==='Uber Eats'&&selected().uber?`<a class="btn primary externalOrder" target="_blank" rel="noopener noreferrer" href="${selected().uber}">🛵 Ver restaurante en Uber Eats ↗</a>`:`<a class="btn primary externalOrder" target="_blank" rel="noopener noreferrer" href="${provider.name==='Glovo'?'https://glovoapp.com/':provider.name==='Just Eat'?'https://www.just-eat.es/':'https://www.ubereats.com/es'}">🔎 Buscar en ${provider.name} ↗</a>`}<p class="tiny">Comprueba disponibilidad, menú y precios reales antes de comprar.</p>`;
}
function resetOrder(){state.carts[state.selected]={};state.decision=null;state.compare=false;renderAll();$('explorar').scrollIntoView({behavior:'smooth',block:'start'});}
function renderAll(){renderExplore();renderMenu();renderCart();renderCompare();renderDecision();}
$('zone').addEventListener('change',e=>{state.zone=e.target.value;setTimeout(fitVisible,0);state.compare=false;state.decision=null;const visible=filtered();if(visible.length&&!visible.some(r=>r.id===state.selected))state.selected=visible[0].id;renderAll()});
$('sort').addEventListener('change',e=>{state.sort=e.target.value;renderExplore()});
$('searchRestaurant').addEventListener('input',e=>{state.search=e.target.value.trim();renderExplore()});
$('backCompare').addEventListener('click',()=>$('comparar').scrollIntoView({behavior:'smooth',block:'start'}));
$('newOrder').addEventListener('click',resetOrder);

$('compareBtn').addEventListener('click',()=>{state.compare=true;state.decision=null;renderCompare();renderDecision();$('comparar').scrollIntoView({behavior:'smooth',block:'start'})});
$('cartTop').addEventListener('click',()=>$('pedido').scrollIntoView({behavior:'smooth',block:'start'}));
$('themeBtn').addEventListener('click',()=>{document.body.classList.toggle('dark');$('themeBtn').textContent=document.body.classList.contains('dark')?'☀':'☾';});
/* ---------- Mapa en vivo y ubicación real del usuario ---------- */
function distanceKm(r){if(!state.user)return 0;const R=6371,toRad=x=>x*Math.PI/180,dLat=toRad(r.lat-state.user.lat),dLng=toRad(r.lng-state.user.lng);const a=Math.sin(dLat/2)**2+Math.cos(toRad(state.user.lat))*Math.cos(toRad(r.lat))*Math.sin(dLng/2)**2;return 2*R*Math.asin(Math.sqrt(a));}
function formatKm(km){return km<1?`${Math.round(km*1000)} m`:`${km.toLocaleString('es-ES',{maximumFractionDigits:1})} km`;}
const UTAD={lat:40.5383884,lng:-3.8933658,name:'U-tad',address:'Calle Rozabella, 10, 28290 Las Rozas de Madrid'};
const kmFrom=(p,r)=>{const R=6371,toRad=x=>x*Math.PI/180,dLat=toRad(r.lat-p.lat),dLng=toRad(r.lng-p.lng);const a=Math.sin(dLat/2)**2+Math.cos(toRad(p.lat))*Math.cos(toRad(r.lat))*Math.sin(dLng/2)**2;return 2*R*Math.asin(Math.sqrt(a));};
const geo={map:null,markers:{},userMarker:null,userCircle:null};
function fitVisible(){if(!geo.map)return;const pts=filtered().map(r=>[r.lat,r.lng]);if(state.zone==='utad')pts.push([UTAD.lat,UTAD.lng]);if(pts.length)geo.map.fitBounds(L.latLngBounds(pts),{padding:[40,40],maxZoom:16});}
function pinIcon(r,active){return L.divIcon({className:'',html:`<span class="mapPin ${active?'active':''}"><i>${r.emoji}</i></span>`,iconSize:[38,38],iconAnchor:[19,36],popupAnchor:[0,-32]});}
function initMap(){
 if(typeof L==='undefined'){$('liveMap').innerHTML='<div class="mapFallback">No se ha podido cargar el mapa. Revisa tu conexión a internet.</div>';return;}
 geo.map=L.map('liveMap',{scrollWheelZoom:false}).setView([40.4168,-3.7038],13);
 L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(geo.map);
 restaurants.forEach(r=>{geo.markers[r.id]=L.marker([r.lat,r.lng],{icon:pinIcon(r,false),title:r.name}).addTo(geo.map).on('click',()=>{state.selected=r.id;state.compare=false;state.decision=null;renderAll();});});
 L.marker([UTAD.lat,UTAD.lng],{icon:L.divIcon({className:'',html:'<span class="utadPin">🎓 U-tad</span>',iconSize:[74,30],iconAnchor:[37,15]}),title:'U-tad',zIndexOffset:1500}).addTo(geo.map).bindPopup('<strong>U-tad</strong><br>'+UTAD.address+'<br>Lugar de la presentación');
 fitVisible();
}
function updateMap(){
 if(!geo.map)return;const visible=filtered().map(r=>r.id);
 restaurants.forEach(r=>{const m=geo.markers[r.id],show=visible.includes(r.id);if(show&&!geo.map.hasLayer(m))m.addTo(geo.map);if(!show&&geo.map.hasLayer(m))m.remove();m.setIcon(pinIcon(r,r.id===state.selected));m.setZIndexOffset(r.id===state.selected?1000:0);m.bindPopup(`<strong>${r.name}</strong><br>${r.address}${state.user?`<br>a ${formatKm(distanceKm(r))} de ti`:''}<br><a href="${mapUrl(r)}" target="_blank" rel="noopener noreferrer">Cómo llegar ↗</a>`);});
}
function setStatus(text,kind){$('locateStatus').textContent=text;$('locateStatus').dataset.kind=kind||'';}
function locateUser(){
 if(!('geolocation' in navigator)){setStatus('Tu navegador no permite compartir la ubicación. Puedes seguir usando el mapa de Madrid.','error');return;}
 if(!window.isSecureContext){setStatus('El navegador solo pide la ubicación en páginas seguras (https, por ejemplo GitHub Pages). Abre la web desde ahí para usarla.','error');return;}
 $('locateBtn').disabled=true;setStatus('Pidiendo permiso de ubicación… acepta el aviso del navegador.','wait');
 navigator.geolocation.getCurrentPosition(pos=>{
  $('locateBtn').disabled=false;$('locateBtn').textContent='📍 Actualizar ubicación';
  state.user={lat:pos.coords.latitude,lng:pos.coords.longitude,accuracy:pos.coords.accuracy};
  const nearest=[...restaurants].sort((a,b)=>distanceKm(a)-distanceKm(b))[0];
  state.sort='distance';$('sort').value='distance';$('sortDistance').disabled=false;
  if(!filtered().some(r=>r.id===state.selected))state.selected=nearest.id;
  $('mapSubtitle').textContent='Centrado en tu ubicación';
  if(geo.map){
   const here=[state.user.lat,state.user.lng];
   if(geo.userMarker){geo.userMarker.setLatLng(here);geo.userCircle.setLatLng(here).setRadius(state.user.accuracy);}
   else{geo.userCircle=L.circle(here,{radius:state.user.accuracy,color:'#2e6df5',weight:1,fillOpacity:.12}).addTo(geo.map);geo.userMarker=L.marker(here,{icon:L.divIcon({className:'',html:'<span class="userDot"></span>',iconSize:[20,20],iconAnchor:[10,10]}),title:'Tu ubicación',zIndexOffset:2000}).addTo(geo.map).bindPopup('<strong>Estás aquí</strong>');}
   geo.map.setView(here,15);
  }
  setStatus(`Ubicación encontrada. El kebab más cercano es ${nearest.name}, a ${formatKm(distanceKm(nearest))}.`,'ok');
  renderAll();
 },err=>{
  $('locateBtn').disabled=false;
  const msg=err.code===1?'Has denegado el permiso de ubicación. Para activarlo, pulsa el candado de la barra de direcciones y permite «Ubicación».':err.code===3?'La ubicación ha tardado demasiado. Inténtalo otra vez.':'No hemos podido obtener tu ubicación. Inténtalo otra vez.';
  setStatus(msg,'error');
 },{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
}
$('locateBtn').addEventListener('click',locateUser);
initMap();
renderAll();
locateUser(); // Pide el permiso de ubicación nada más abrir la página.
