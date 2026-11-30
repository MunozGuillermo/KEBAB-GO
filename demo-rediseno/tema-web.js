/* KEBAB&GO · Tema de la web: oscuro por defecto, aparición de secciones y pulso del carrito */
(function(){
  var b=document.body, btn=document.getElementById('themeBtn');
  var guardado=null; try{guardado=localStorage.getItem('kebabgo-tema');}catch(e){}
  if(guardado!=='light'){b.classList.add('dark');}
  if(btn){
    btn.textContent=b.classList.contains('dark')?'☀':'☾';
    btn.addEventListener('click',function(){try{localStorage.setItem('kebabgo-tema',b.classList.contains('dark')?'dark':'light');}catch(e){}});
  }
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.documentElement.classList.add('js-anim');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('.sectionHeading,.steps article,.filters,.exploreGrid,.orderGrid,.bottomCta h2').forEach(function(el,i){el.classList.add('revela');el.style.transitionDelay=(el.matches('.steps article')?(i%3)*0.1:0)+'s';io.observe(el);});
  var n=document.getElementById('topCount'), top=document.getElementById('cartTop');
  if(n&&top){var prev=n.textContent;new MutationObserver(function(){if(n.textContent===prev)return;prev=n.textContent;top.classList.remove('pulso');void top.offsetWidth;top.classList.add('pulso');}).observe(n,{childList:true,characterData:true,subtree:true});}
})();
