/* KEBAB&GO · Página «Presentación III»: visor de diapositivas del Sprint 3.
   Flechas, miniaturas, teclado (← →), deslizar con el dedo en el móvil,
   reproducción automática y transición animada entre diapositivas.
   Con "reducir movimiento" las diapositivas cambian sin animación. */
(function () {
    const titulos = ["Portada · KEBAB&GO, menos vueltas, más kebabs", "Pedidos de comida a domicilio en España", "El tiempo vuela", "Quién usa KEBAB&GO y quién lo paga", "Tres momentos. Una decisión.", "Compara kebabs en una sola vista", "Del mapa al mejor precio", "La prueba · 4 entrevistas con clientes reales", "Siguiente movimiento · próximos pasos", "Anexo · Objetivos del Sprint III", "Bloqueos e impedimentos", "Retrospectiva individual", "Retrospectiva de equipo", "Anexo · Objetivo del Sprint 4", "El problema · User vs Buyer", "Cliente 1 · Pide a domicilio y sale de fiesta", "Cliente 2 · Se mueve a pie y en transporte", "Cliente 3 · Compara antes de decidir", "Cliente 4 · Fiestero, tech y exigente con el diseño", "Herramientas", "Fuentes"];
    const SEGUNDOS = 6; // tiempo por diapositiva en reproducción automática
    const pagina = document.getElementById('pagina-presentacion');
    const imagen = document.getElementById('pres-imagen');
    if (!pagina || !imagen) {
        return;
    }
    const pantalla = pagina.querySelector('.pres-pantalla');
    const actual = document.getElementById('pres-actual');
    const titulo = document.getElementById('pres-titulo');
    const barra = document.getElementById('pres-barra');
    const play = document.getElementById('pres-play');
    const playTexto = play ? play.querySelector('.pres-play-texto') : null;
    const minis = pagina.querySelectorAll('.pres-mini');
    const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
    let n = 1;
    let temporizador = null;

    function dos(x) {
        return (x < 10 ? '0' : '') + x;
    }

    // Vuelve a lanzar una animación CSS quitando y poniendo la clase
    function relanzar(el, clase) {
        el.classList.remove('pres-entra-izq', 'pres-entra-der', 'pres-salta');
        void el.offsetWidth;
        el.classList.add(clase);
    }

    function mostrar(i, direccion) {
        const nuevo = ((i - 1 + titulos.length) % titulos.length) + 1;
        const dir = direccion || (nuevo >= n ? 1 : -1);
        n = nuevo;
        imagen.src = 'assets/presentacion/slide-' + dos(n) + '.webp';
        imagen.alt = 'Diapositiva ' + n + ': ' + titulos[n - 1];
        actual.textContent = dos(n);
        titulo.textContent = titulos[n - 1];
        barra.style.setProperty('--avance', n / titulos.length);
        if (!sinMovimiento.matches) {
            relanzar(imagen, dir > 0 ? 'pres-entra-der' : 'pres-entra-izq');
            relanzar(actual, 'pres-salta');
            relanzar(titulo, 'pres-salta');
        }
        minis.forEach(function (b) {
            const on = Number(b.dataset.slide) === n;
            b.classList.toggle('on', on);
            if (on) {
                b.setAttribute('aria-current', 'true');
            } else {
                b.removeAttribute('aria-current');
            }
        });
        // Precargar la siguiente para que el cambio sea instantáneo
        new Image().src = 'assets/presentacion/slide-' + dos((n % titulos.length) + 1) + '.webp';
    }

    // ---------- Reproducción automática ----------
    function reproduciendo() {
        return temporizador !== null;
    }

    function arrancarTemporizador() {
        clearInterval(temporizador);
        temporizador = setInterval(function () {
            mostrar(n + 1, 1);
        }, SEGUNDOS * 1000);
        // Reinicia el anillo de cuenta atrás del botón
        pantalla.classList.remove('pres-contando');
        void pantalla.offsetWidth;
        pantalla.classList.add('pres-contando');
    }

    function ponerPlay(encender) {
        if (!play) {
            return;
        }
        if (encender) {
            arrancarTemporizador();
        } else {
            clearInterval(temporizador);
            temporizador = null;
            pantalla.classList.remove('pres-contando');
        }
        play.setAttribute('aria-pressed', encender ? 'true' : 'false');
        playTexto.textContent = encender ? 'Pausar' : 'Reproducir';
        pagina.classList.toggle('pres-en-marcha', encender);
    }

    // Si el usuario cambia de diapositiva a mano, la cuenta atrás empieza de nuevo
    function irA(i, direccion) {
        mostrar(i, direccion);
        if (reproduciendo()) {
            arrancarTemporizador();
        }
    }

    pantalla.style.setProperty('--segundos', SEGUNDOS + 's');
    if (play) {
        play.addEventListener('click', function () {
            ponerPlay(!reproduciendo());
        });
    }

    pagina.querySelectorAll('.pres-flecha').forEach(function (b) {
        b.addEventListener('click', function () {
            const paso = Number(b.dataset.paso);
            irA(n + paso, paso);
        });
    });
    minis.forEach(function (b) {
        b.addEventListener('click', function () {
            irA(Number(b.dataset.slide));
            imagen.scrollIntoView({ behavior: sinMovimiento.matches ? 'auto' : 'smooth', block: 'center' });
        });
    });
    document.addEventListener('keydown', function (e) {
        if (pagina.hidden || e.altKey || e.ctrlKey || e.metaKey) {
            return;
        }
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA') {
            return;
        }
        if (e.key === 'ArrowRight') {
            irA(n + 1, 1);
            e.preventDefault();
        } else if (e.key === 'ArrowLeft') {
            irA(n - 1, -1);
            e.preventDefault();
        }
    });

    // Deslizar con el dedo
    let x0 = null;
    imagen.addEventListener('touchstart', function (e) {
        x0 = e.touches[0].clientX;
    }, { passive: true });
    imagen.addEventListener('touchend', function (e) {
        if (x0 === null) {
            return;
        }
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) {
            irA(n + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        }
        x0 = null;
    });

    // La pantalla se inclina un poco siguiendo el ratón
    pantalla.addEventListener('pointermove', function (e) {
        if (sinMovimiento.matches || e.pointerType !== 'mouse') {
            return;
        }
        const r = pantalla.getBoundingClientRect();
        pantalla.style.setProperty('--rx', (((e.clientY - r.top) / r.height) - 0.5).toFixed(3));
        pantalla.style.setProperty('--ry', (((e.clientX - r.left) / r.width) - 0.5).toFixed(3));
    });
    pantalla.addEventListener('pointerleave', function () {
        pantalla.style.setProperty('--rx', 0);
        pantalla.style.setProperty('--ry', 0);
    });

    // Al salir de la página se para la reproducción
    new MutationObserver(function () {
        if (pagina.hidden && reproduciendo()) {
            ponerPlay(false);
        }
    }).observe(pagina, { attributes: true, attributeFilter: ['hidden'] });

    mostrar(1, 1);
})();
