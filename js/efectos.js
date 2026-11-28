/* ==========================================================
   KEBAB&GO · Efectos (cifras que cuentan, barras que crecen,
   parallax de la portada y transición entre pantallas).
   Si el usuario pide "reducir movimiento", no se anima nada.
   ========================================================== */

(function () {
    const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Transición entre pantallas ---------- */
    // app.js la usa al pasar de la portada al comparador o a otra página
    window.transicionPantalla = function (cambiar) {
        if (sinMovimiento || !document.startViewTransition) {
            cambiar();
            return;
        }
        document.startViewTransition(cambiar);
    };

    if (sinMovimiento) {
        return;
    }

    document.documentElement.classList.add('js-efectos');

    /* ---------- Contador de cifras ---------- */
    // Respeta el formato del texto: "6.100 M€", "1,15 M", "≥80 %", "5,50 €"
    function formatear(valor, decimales) {
        const partes = valor.toFixed(decimales).split('.');
        partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        return partes.join(',');
    }

    function contar(el, duracion, retraso) {
        const texto = el.textContent;
        const encontrado = texto.match(/\d[\d.,]*/);
        if (!encontrado) {
            return;
        }
        const numero = encontrado[0];
        const decimales = numero.includes(',') ? numero.split(',')[1].length : 0;
        const final = parseFloat(numero.replace(/\./g, '').replace(',', '.'));
        const antes = texto.slice(0, encontrado.index);
        const despues = texto.slice(encontrado.index + numero.length);

        el.textContent = antes + formatear(0, decimales) + despues;

        setTimeout(function () {
            const inicio = performance.now();
            function paso(ahora) {
                const t = Math.min(1, (ahora - inicio) / duracion);
                const suave = 1 - Math.pow(1 - t, 3);
                el.textContent = antes + formatear(final * suave, decimales) + despues;
                if (t < 1) {
                    requestAnimationFrame(paso);
                } else {
                    el.textContent = texto;
                }
            }
            requestAnimationFrame(paso);
        }, retraso || 0);
    }

    // Precios del ticket de la portada, a la vez que crecen sus barras
    document.querySelectorAll('.ticket li b').forEach(function (el, i) {
        contar(el, 900, 1500 + i * 120);
    });

    /* ---------- Elementos que se activan al aparecer ---------- */
    document.querySelectorAll('#inicio .cabecera-seccion, #inicio .antojo, #inicio .tiempo-texto > h2, #inicio .cliente-ficha > h2, .cta-interior')
        .forEach(function (el) {
            el.classList.add('revelar');
        });

    const vigilados = document.querySelectorAll('.revelar, .grafico-tiempo, .embudo, .cifras, .metricas, .foto-pegada, .perfil-foto, .doner-flotante, .cta-kebab');

    if (!('IntersectionObserver' in window)) {
        vigilados.forEach(function (el) { el.classList.add('visible'); });
        return;
    }

    const observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
            if (!entrada.isIntersecting) {
                return;
            }
            const el = entrada.target;
            el.classList.add('visible');
            observador.unobserve(el);

            el.querySelectorAll('.cifra b, .metrica b, .grafico-tiempo li b').forEach(function (cifra, i) {
                contar(cifra, 1200, i * 150);
            });
        });
    }, { threshold: 0.25 });

    vigilados.forEach(function (el) { observador.observe(el); });

    /* ---------- Parallax al hacer scroll: las fotos flotan a otro ritmo ---------- */
    const flotantes = document.querySelectorAll('.foto-pegada, .doner-flotante, .cta-kebab');
    let pendiente = false;

    function moverFlotantes() {
        pendiente = false;
        const alto = window.innerHeight;
        flotantes.forEach(function (el) {
            const caja = el.getBoundingClientRect();
            if (caja.bottom < 0 || caja.top > alto) {
                return;
            }
            // -1 arriba de la pantalla, 1 abajo
            const posicion = ((caja.top + caja.height / 2) / alto) * 2 - 1;
            const fuerza = el.classList.contains('foto-pegada') ? 24 : 60;
            el.style.setProperty('--desplaza', (posicion * fuerza).toFixed(1) + 'px');
        });
    }

    window.addEventListener('scroll', function () {
        if (!pendiente) {
            pendiente = true;
            requestAnimationFrame(moverFlotantes);
        }
    }, { passive: true });

    /* ---------- Parallax de la portada con el ratón ---------- */
    const hero = document.querySelector('.hero');
    if (hero && window.matchMedia('(pointer: fine)').matches) {
        hero.addEventListener('pointermove', function (e) {
            const caja = hero.getBoundingClientRect();
            hero.style.setProperty('--px', ((e.clientX - caja.left) / caja.width - 0.5).toFixed(3));
            hero.style.setProperty('--py', ((e.clientY - caja.top) / caja.height - 0.5).toFixed(3));
        });
        hero.addEventListener('pointerleave', function () {
            hero.style.setProperty('--px', 0);
            hero.style.setProperty('--py', 0);
        });
    }
})();
