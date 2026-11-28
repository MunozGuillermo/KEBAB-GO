/* ==========================================================
   KEBAB&GO · Lógica de la aplicación
   ========================================================== */

/* ---------- Utilidades ---------- */

function eur(numero) {
    return numero.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
}

/* ---------- Estado ---------- */

// vista: 'inicio', 'menu' o 'comparar'
// r: posición del restaurante elegido
// carrito: { idRestaurante: { posicionProducto: cantidad } }
const estado = {
    vista: 'inicio',
    r: 0,
    carrito: {}
};

function restauranteActual() {
    return RESTAURANTES[estado.r];
}

function carrito() {
    const id = restauranteActual().id;

    if (!estado.carrito[id]) {
        estado.carrito[id] = {};
    }

    return estado.carrito[id];
}

function subtotal() {
    let total = 0;

    restauranteActual().menu.forEach(function (producto, i) {
        total += producto.p * (carrito()[i] || 0);
    });

    return total;
}

function cantidad() {
    let total = 0;

    Object.values(carrito()).forEach(function (q) {
        total += q;
    });

    return total;
}

/* ---------- Acciones ---------- */

function cambiar(i, delta) {
    const c = carrito();

    c[i] = Math.max(0, (c[i] || 0) + delta);
    render();
}

function elegir(i) {
    estado.r = i;
    render();
}

// Dirección (#) de las páginas que se pueden enlazar o recargar
const HASH_VISTA = { sobre: '#sobre-nosotros', preguntas: '#preguntas' };

function vistaDesdeHash() {
    const hash = window.location.hash;
    for (const vista in HASH_VISTA) {
        if (HASH_VISTA[vista] === hash) {
            return vista;
        }
    }
    return 'inicio';
}

function ir(vista, sinTransicion) {
    const cambiaPantalla = (pantallaDe(estado.vista) !== pantallaDe(vista));
    estado.vista = vista;

    const hash = HASH_VISTA[vista] || '';
    if (window.location.hash !== hash) {
        try {
            history.pushState(null, '', hash || (window.location.pathname + window.location.search));
        } catch (e) {
            // Si el navegador no deja cambiar la dirección, la página sigue funcionando
        }
    }

    cerrarMenu();

    // Transición suave entre pantallas, si el navegador la admite (ver js/efectos.js)
    if (cambiaPantalla && !sinTransicion && window.transicionPantalla) {
        window.transicionPantalla(function () {
            window.scrollTo(0, 0);
            render();
        });
        return;
    }

    window.scrollTo(0, 0);
    render();
}

// Qué pantalla se ve para cada vista (el pedido y la comparación comparten pantalla)
function pantallaDe(vista) {
    return (vista === 'menu' || vista === 'comparar') ? 'comparador' : vista;
}

// Botones atrás / adelante del navegador
window.addEventListener('popstate', function () {
    estado.vista = vistaDesdeHash();
    render();
});

// Enlaces del menú: vuelven a la portada si hace falta y bajan a la sección
function irSeccion(id) {
    if (estado.vista !== 'inicio') {
        ir('inicio', true);
    }
    const destino = document.getElementById(id);
    if (destino) {
        const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        destino.scrollIntoView({ behavior: suave ? 'smooth' : 'auto' });
    }
}

/* ---------- Menú lateral ---------- */

function abrirMenu() {
    const panel = document.getElementById('menu-lateral');
    if (panel && !panel.open) {
        panel.showModal();
    }
}

function cerrarMenu() {
    const panel = document.getElementById('menu-lateral');
    if (panel && panel.open) {
        panel.close();
    }
}

// Clic fuera del menú (en el fondo oscuro) lo cierra
document.addEventListener('click', function (e) {
    const panel = document.getElementById('menu-lateral');
    if (panel && e.target === panel) {
        const caja = panel.getBoundingClientRect();
        const dentro = e.clientX >= caja.left && e.clientX <= caja.right &&
            e.clientY >= caja.top && e.clientY <= caja.bottom;
        if (!dentro) {
            cerrarMenu();
        }
    }
});

function nuevoPedido() {
    estado.carrito = {};
    ir('menu');
}

/* ---------- Pantalla 1: menú ---------- */

function vistaMenu(app, bar) {
    const r = restauranteActual();

    // Pestañas con los 3 restaurantes
    let html = '<div class="tabs">';

    RESTAURANTES.forEach(function (x, i) {
        html += `
            <button class="tab ${i === estado.r ? 'on' : ''}" onclick="elegir(${i})" aria-pressed="${i === estado.r}">
                <b><span class="radio" aria-hidden="true"></span>${x.name}</b>
                <small>${x.sub}</small>
            </button>`;
    });

    html += '</div>';

    // Productos del restaurante
    html += '<ul class="carta">';

    r.menu.forEach(function (producto, i) {
        const q = carrito()[i] || 0;

        html += `
            <li class="item ${q ? 'en-pedido' : ''}">
                <div class="item-info">
                    <h3>${producto.n} <span class="price">${eur(producto.p)}</span></h3>
                    <p>${producto.d}</p>
                </div>
                <div class="qty">
                    ${q ? `<button onclick="cambiar(${i}, -1)" aria-label="Quitar ${producto.n}">−</button><b aria-label="${q} en el pedido">${q}</b>` : ''}
                    <button class="add" onclick="cambiar(${i}, 1)" aria-label="Añadir ${producto.n}">+</button>
                </div>
            </li>`;
    });

    html += '</ul>';

    app.innerHTML = html;

    // Barra inferior con el total y el botón
    bar.innerHTML = `
        <span>
            <b>${cantidad()}</b> artículos · ${eur(subtotal())}<br>
            <small>${r.name}</small>
        </span>
        <button class="btn" ${cantidad() ? '' : 'disabled'} onclick="ir('comparar')">
            Hacer pedido
        </button>`;
}

/* ---------- Pantalla 2: comparación ---------- */

function calcularOpciones() {
    return opcionesPara(restauranteActual(), subtotal());
}

// Misma fórmula para el comparador y para el ejemplo de la portada
function opcionesPara(r, base) {
    // Primera opción: recoger en el local (precio de carta, sin extras)
    const opciones = [{
        name: 'Recoger en el local',
        icon: '🏪',
        items: base,
        env: 0,
        ser: 0,
        note: 'Precio de carta, sin comisiones'
    }];

    // Una opción por cada app de reparto
    Object.entries(r.apps).forEach(function ([nombre, c]) {
        opciones.push({
            name: nombre,
            icon: '🛵',
            items: base * (1 + c.m),
            env: c.e,
            ser: c.s,
            note: `Precios en app +${Math.round(c.m * 100)}% sobre carta`
        });
    });

    opciones.forEach(function (o) {
        o.total = o.items + o.env + o.ser;
    });

    // De más barata a más cara
    return opciones.sort(function (a, b) {
        return a.total - b.total;
    });
}

function vistaComparar(app, bar) {
    const r = restauranteActual();
    const opciones = calcularOpciones();
    const min = opciones[0].total;

    // Resumen del pedido
    let html = `
        <button class="link" onclick="ir('menu')">← Modificar pedido</button>

        <div class="sum">
            <b>${r.name}</b>
            <ul>`;

    r.menu.forEach(function (producto, i) {
        const q = carrito()[i] || 0;

        if (q) {
            html += `<li><span>${q}× ${producto.n}</span><span>${eur(producto.p * q)}</span></li>`;
        }
    });

    html += `
            </ul>
        </div>`;

    // Tarjeta de cada opción
    const max = opciones[opciones.length - 1].total;
    html += '<div class="opciones">';

    opciones.forEach(function (o) {
        const esLaMejor = (o.total === min);
        const ancho = Math.round((o.total / max) * 100);

        html += `
            <div class="opt ${esLaMejor ? 'best' : ''}">
                <div class="top">
                    <h3><span aria-hidden="true">${o.icon}</span> ${o.name} ${esLaMejor ? '<span class="tag">Más barato</span>' : ''}</h3>
                    <div class="tot">${eur(o.total)}</div>
                </div>

                <div class="medidor" aria-hidden="true"><i style="width:${ancho}%"></i></div>

                <div class="diff">
                    ${esLaMejor ? 'Mejor opción para este pedido' : `+${eur(o.total - min)} respecto a la más barata`}
                </div>

                <div class="det">
                    <div><span>Productos</span><span>${eur(o.items)}</span></div>
                    ${o.env || o.ser ? `
                    <div><span>Gastos de envío</span><span>${eur(o.env)}</span></div>
                    <div><span>Tarifa de servicio</span><span>${eur(o.ser)}</span></div>` : ''}
                    <div class="nota-app">${o.note}</div>
                </div>
            </div>`;
    });

    html += '</div>';

    html += `
        <p class="note">
            Simulación con datos inventados. En la versión real, los precios vendrían de cada app y restaurante.
        </p>`;

    app.innerHTML = html;

    bar.innerHTML = `
        <span>Total más barato: <b>${eur(min)}</b></span>
        <button class="btn" onclick="nuevoPedido()">Nuevo pedido</button>`;
}

/* ---------- Portada: ticket de ejemplo ---------- */

// Primer producto del primer restaurante, calculado con los datos de data.js
function pintarMuestra() {
    const caja = document.getElementById('ticket-muestra');
    if (!caja) {
        return;
    }

    const r = RESTAURANTES[0];
    const producto = r.menu[0];
    const opciones = opcionesPara(r, producto.p);
    const min = opciones[0].total;
    const max = opciones[opciones.length - 1].total;

    let html = `
        <div class="ticket-cab">
            <b>1× ${producto.n}</b>
            <span>${r.name} · ${r.sub}</span>
        </div>
        <ul>`;

    opciones.forEach(function (o, n) {
        const ancho = Math.round((o.total / max) * 100);
        html += `
            <li class="${o.total === min ? 'mejor' : ''}">
                <span>${o.name === 'Recoger en el local' ? 'Recoger' : o.name}</span>
                <i style="width:${ancho}%; --i:${n}"></i>
                <b>${eur(o.total)}</b>
            </li>`;
    });

    html += `
        </ul>
        <figcaption>El mismo kebab cuesta hasta <strong>${eur(max - min)}</strong> más según cómo lo pidas.</figcaption>`;

    caja.innerHTML = html;
}

/* ---------- Render principal ---------- */

function render() {
    const v = estado.vista;
    const enComparador = (v === 'menu' || v === 'comparar');

    // Mostrar solo la pantalla activa (todo en la misma página)
    document.getElementById('inicio').hidden = (v !== 'inicio');
    document.getElementById('comparador').hidden = !enComparador;
    document.getElementById('pagina-sobre').hidden = (v !== 'sobre');
    document.getElementById('pagina-preguntas').hidden = (v !== 'preguntas');

    // Marcar la página actual en el menú lateral
    document.querySelectorAll('.menu-lista a').forEach(function (enlace) {
        const vistaEnlace = enlace.dataset.vista;
        const activa = (vistaEnlace === v) || (vistaEnlace === 'menu' && enComparador);
        if (activa) {
            enlace.setAttribute('aria-current', 'page');
        } else {
            enlace.removeAttribute('aria-current');
        }
    });

    // Botón de la barra superior: "Volver al inicio" en el comparador, "Hacer pedido" en el resto
    const botonNav = document.getElementById('btn-nav-pedido');

    botonNav.textContent = enComparador ? '← Volver al inicio' : 'Hacer pedido';
    botonNav.classList.toggle('secundario', enComparador);
    botonNav.onclick = function () {
        ir(enComparador ? 'inicio' : 'menu');
    };

    if (!enComparador) {
        return;
    }

    const app = document.getElementById('app');
    const bar = document.querySelector('#bar div');

    document.getElementById('s1').className = (estado.vista === 'menu') ? 'on' : '';
    document.getElementById('s2').className = (estado.vista === 'comparar') ? 'on' : '';

    if (estado.vista === 'menu') {
        vistaMenu(app, bar);
    } else {
        vistaComparar(app, bar);
    }
}

pintarMuestra();
estado.vista = vistaDesdeHash();
render();
