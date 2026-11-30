/* KEBAB&GO · Acceso y reseñas (versión demo)
   Todo se guarda solo en este navegador (localStorage). No se envía nada
   a ningún servidor y no se piden contraseñas reales. */
(function(){
  var KU='kebabgo-usuario', KR='kebabgo-resenas';
  function leer(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
  function guardar(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  var usuario=leer(KU,null), todas=leer(KR,{});
  function estrellas(n){var s='';for(var i=1;i<=5;i++)s+=i<=Math.round(n)?'★':'☆';return s;}
  function media(lista){return lista.length?lista.reduce(function(a,r){return a+r.nota;},0)/lista.length:0;}

  /* ---------- Botón de la barra ---------- */
  var nav=document.querySelector('.topbar nav'), modo=document.getElementById('themeBtn');
  var btn=document.createElement('button');btn.type='button';btn.className='loginBtn';btn.id='loginBtn';
  nav.insertBefore(btn,modo);
  function pintaBoton(){btn.innerHTML=usuario?('👤<span class="loginNombre"> '+esc(usuario.nombre.split(' ')[0])+'</span>'):'Entrar';btn.setAttribute('aria-label',usuario?'Tu cuenta: '+usuario.nombre:'Entrar o crear cuenta');}

  /* ---------- Ventana de acceso ---------- */
  var caja=document.createElement('div');caja.className='loginBox';caja.hidden=true;caja.setAttribute('role','dialog');caja.setAttribute('aria-modal','true');caja.setAttribute('aria-labelledby','loginTitulo');
  document.body.appendChild(caja);
  function abrir(){
    if(usuario){
      caja.innerHTML='<div class="loginCard"><button type="button" class="photoClose" data-cerrar aria-label="Cerrar">✕</button><span class="kicker">TU CUENTA</span><h3 id="loginTitulo">Hola, '+esc(usuario.nombre)+'</h3><p class="loginNota">'+esc(usuario.email)+' · '+contarMias()+' reseña(s) escritas</p><button type="button" class="btn secondary full" id="salirBtn">Cerrar sesión</button></div>';
      caja.querySelector('#salirBtn').onclick=function(){usuario=null;try{localStorage.removeItem(KU);}catch(e){}cerrar();refrescar();};
    }else{
      caja.innerHTML='<form class="loginCard" novalidate><button type="button" class="photoClose" data-cerrar aria-label="Cerrar">✕</button><span class="kicker">ACCESO</span><h3 id="loginTitulo">Entra para opinar</h3><label>Nombre<input name="nombre" autocomplete="name" required maxlength="40"></label><label>Correo<input name="email" type="email" autocomplete="email" required maxlength="80"></label><label>Contraseña<input name="clave" type="password" autocomplete="new-password" required minlength="4"></label><p class="loginError" hidden></p><button class="btn primary full">Entrar</button><p class="loginNota">Acceso de demostración: los datos se quedan en este navegador y la contraseña no se guarda.</p></form>';
      var f=caja.querySelector('form');
      f.onsubmit=function(e){e.preventDefault();var n=f.nombre.value.trim(),m=f.email.value.trim(),c=f.clave.value,err=f.querySelector('.loginError');
        var fallo=!n?'Escribe tu nombre.':!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)?'Revisa el correo: debe tener la forma nombre@dominio.com.':c.length<4?'La contraseña necesita al menos 4 caracteres.':'';
        if(fallo){err.textContent=fallo;err.hidden=false;return;}
        usuario={nombre:n,email:m};guardar(KU,usuario);cerrar();refrescar();};
      f.querySelectorAll('input').forEach(function(i){i.oninput=function(){f.querySelector('.loginError').hidden=true;};});
    }
    caja.hidden=false;var p=caja.querySelector('input,button.btn');if(p)p.focus();
  }
  function cerrar(){caja.hidden=true;btn.focus();}
  caja.addEventListener('click',function(e){if(e.target===caja||e.target.closest('[data-cerrar]'))cerrar();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!caja.hidden)cerrar();});
  btn.onclick=abrir;
  function contarMias(){var n=0;Object.keys(todas).forEach(function(k){todas[k].forEach(function(r){if(usuario&&r.email===usuario.email)n++;});});return n;}

  /* ---------- Sección de reseñas del restaurante elegido ---------- */
  var sec=document.createElement('section');sec.className='reviews';sec.id='resenas';sec.setAttribute('aria-label','Reseñas');
  var fotos=document.getElementById('foodPhotos');fotos.parentNode.insertBefore(sec,fotos.nextSibling);
  var nota=0;
  function pinta(){
    var r=selected(), lista=todas[r.id]||[], m=media(lista);
    var cab='<div class="photosHead"><span class="kicker">RESEÑAS · '+lista.length+'</span><h3>Opiniones sobre '+esc(r.name)+'</h3>'+(lista.length?'<p class="revMedia"><span class="revStars">'+estrellas(m)+'</span> '+m.toFixed(1).replace('.',',')+' de 5</p>':'<p>Todavía no hay reseñas. ¡Sé el primero en opinar!</p>')+'</div>';
    var form=usuario?'<form class="revForm"><p class="revQuien">Opinas como <b>'+esc(usuario.nombre)+'</b></p><div class="revPick" role="radiogroup" aria-label="Puntuación">'+[1,2,3,4,5].map(function(i){return '<button type="button" role="radio" aria-checked="'+(i===nota)+'" aria-label="'+i+' estrella'+(i>1?'s':'')+'" data-nota="'+i+'" class="'+(i<=nota?'on':'')+'">★</button>';}).join('')+'</div><label class="revTexto">Tu reseña<textarea name="texto" maxlength="400" rows="3" placeholder="¿Qué pediste? ¿Qué tal estaba?"></textarea></label><p class="loginError" hidden></p><button class="btn primary">Publicar reseña</button></form>':'<div class="revLogin"><p>Entra con tu cuenta para dejar una reseña.</p><button type="button" class="btn primary" id="revEntrar">Entrar</button></div>';
    var items=lista.slice().reverse().map(function(x){return '<li><div class="revTop"><b>'+esc(x.nombre)+'</b><span class="revStars">'+estrellas(x.nota)+'</span><time>'+new Date(x.fecha).toLocaleDateString('es-ES')+'</time></div><p>'+esc(x.texto)+'</p>'+(usuario&&x.email===usuario.email?'<button type="button" class="revBorrar" data-id="'+x.id+'">Borrar mi reseña</button>':'')+'</li>';}).join('');
    sec.innerHTML=cab+form+(items?'<ul class="revList">'+items+'</ul>':'')+'<p class="tiny">Reseñas de demostración guardadas solo en este navegador.</p>';
    var e=sec.querySelector('#revEntrar');if(e)e.onclick=abrir;
    sec.querySelectorAll('[data-nota]').forEach(function(b){b.onclick=function(){nota=+b.dataset.nota;var t=sec.querySelector('textarea').value;pinta();sec.querySelector('textarea').value=t;};});
    var f=sec.querySelector('.revForm');
    if(f)f.onsubmit=function(ev){ev.preventDefault();var t=f.texto.value.trim(),err=f.querySelector('.loginError');
      if(!nota){err.textContent='Elige de 1 a 5 estrellas.';err.hidden=false;return;}
      if(t.length<5){err.textContent='Escribe al menos unas palabras (5 caracteres).';err.hidden=false;return;}
      (todas[r.id]=todas[r.id]||[]).push({id:Date.now().toString(36),nombre:usuario.nombre,email:usuario.email,nota:nota,texto:t,fecha:Date.now()});
      guardar(KR,todas);nota=0;pinta();};
    sec.querySelectorAll('[data-id]').forEach(function(b){b.onclick=function(){todas[r.id]=(todas[r.id]||[]).filter(function(x){return x.id!==b.dataset.id;});guardar(KR,todas);pinta();};});
  }
  function refrescar(){pintaBoton();pinta();}
  /* Se vuelve a pintar cada vez que la demo cambia de restaurante */
  var original=window.renderMenu;
  window.renderMenu=function(){original.apply(this,arguments);var id=selected().id;if(id!==window.__revId){window.__revId=id;nota=0;}pinta();};
  refrescar();
})();
