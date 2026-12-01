/* KEBAB&GO · Página «Presentación III»: visor de diapositivas del Sprint 3.
   Flechas, miniaturas, teclado (← →) y deslizar con el dedo en el móvil. */
(function () {
    const titulos = ["Portada · KEBAB&GO, menos vueltas, más kebabs", "Pedidos de comida a domicilio en España", "El tiempo vuela", "Quién usa KEBAB&GO y quién lo paga", "Tres momentos. Una decisión.", "Compara kebabs en una sola vista", "Del mapa al mejor precio", "La prueba · 4 entrevistas con clientes reales", "Siguiente movimiento · próximos pasos", "Anexo · Objetivos del Sprint III", "Bloqueos e impedimentos", "Retrospectiva individual", "Retrospectiva de equipo", "Anexo · Objetivo del Sprint 4", "El problema · User vs Buyer", "Cliente 1 · Pide a domicilio y sale de fiesta", "Cliente 2 · Se mueve a pie y en transporte", "Cliente 3 · Compara antes de decidir", "Cliente 4 · Fiestero, tech y exigente con el diseño", "Herramientas", "Fuentes"];
    const pagina = document.getElementById('pagina-presentacion');
    const imagen = document.getElementById('pres-imagen');
    if (!pagina || !imagen) {
        return;
    }
    const actual = document.getElementById('pres-actual');
    const titulo = document.getElementById('pres-titulo');
    const minis = pagina.querySelectorAll('.pres-mini');
    let n = 1;

    function dos(x) {
        return (x < 10 ? '0' : '') + x;
    }

    function mostrar(i) {
        n = ((i - 1 + titulos.length) % titulos.length) + 1;
        imagen.src = 'assets/presentacion/slide-' + dos(n) + '.webp';
        imagen.alt = 'Diapositiva ' + n + ': ' + titulos[n - 1];
        actual.textContent = dos(n);
        titulo.textContent = titulos[n - 1];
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

    pagina.querySelectorAll('.pres-flecha').forEach(function (b) {
        b.addEventListener('click', function () {
            mostrar(n + Number(b.dataset.paso));
        });
    });
    minis.forEach(function (b) {
        b.addEventListener('click', function () {
            mostrar(Number(b.dataset.slide));
            imagen.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
            mostrar(n + 1);
            e.preventDefault();
        } else if (e.key === 'ArrowLeft') {
            mostrar(n - 1);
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
            mostrar(n + (dx < 0 ? 1 : -1));
        }
        x0 = null;
    });

    mostrar(1);
})();
