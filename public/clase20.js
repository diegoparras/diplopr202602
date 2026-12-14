/* Clase 20 — Proyecto integrador: presentación y defensa
   Piezas: lo que trajo de la 19, el temporizador de la presentación, el banco
   de preguntas, el resumen integrador de las veinte clases, los doce ítems con
   las clases donde se vieron, la consigna del trabajo final traída de su propia
   página y la lista de antes de presentar.

   La consigna tiene una sola fuente: trabajo-final.html. Esta página la trae
   con fetch y muestra sus secciones 1 a 8; si no responde, deja el enlace. */

exigirSesion();
document.getElementById('salir').addEventListener('click', e => { e.preventDefault(); cerrarSesion(); });

const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function leerGuardado(clave) {
  try { return (localStorage.getItem(clave) || '').trim(); } catch (e) { return ''; }
}
function guardar(clave, valor) {
  try { localStorage.setItem(clave, valor); return true; } catch (e) { return false; }
}
function escapar(t) {
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
const dosD = n => String(n).padStart(2, '0');
const claseDe = n => CLASES.find(c => c.n === n);


/* ══ 1 · Lo que trajiste de la 19 ══ */
(function traido() {
  const cont = document.getElementById('traido');
  if (!cont) return;
  const q1 = leerGuardado('clase19-q1'), q2 = leerGuardado('clase19-q2');
  if (!q1 && !q2) {
    cont.innerHTML = `<span class="rot">Todavía no hay nada guardado acá</span>
      <p class="vacio" style="margin-top:12px">Son estas dos: <b>un cambio que le hiciste a tu solución</b>, con el número de antes, el de después y qué se rompió en el camino; y <b>qué hace tu solución el día que algo se cae</b>: qué se reintenta, qué queda pendiente y quién se entera. Tomate dos minutos para pensarlas antes de que te toque.</p>`;
    return;
  }
  cont.innerHTML = '<span class="rot">Lo que contestaste en la clase 19</span>' +
    (q1 ? `<div class="linea"><b>Un cambio, con su antes y después</b><p>${escapar(q1)}</p></div>` : '<div class="linea"><b>Un cambio, con su antes y después</b><p style="color:var(--tenue)">Sin contestar: ¿qué cambiaste, qué número tenía antes, cuál después y qué se rompió?</p></div>') +
    (q2 ? `<div class="linea"><b>El día que se cae</b><p>${escapar(q2)}</p></div>` : '<div class="linea"><b>El día que se cae</b><p style="color:var(--tenue)">Sin contestar: ¿qué se reintenta, qué queda pendiente y quién se entera?</p></div>');
})();


/* ══ 2 · El temporizador ══
   Reparte los minutos en cuatro momentos. Sólo números y barras: no hay
   animación que apagar con prefers-reduced-motion, y los colores salen de
   las variables del sitio. */
(function reloj() {
  const $ = id => document.getElementById(id);
  if (!$('reloj20')) return;
  const FASES = [
    { nombre: 'La lámina', ayuda: 'El proceso: quién lo sufre, los pasos, disparador, condición y acción.', parte: 0.2 },
    { nombre: 'La solución andando', ayuda: 'El flujo o la planilla corriendo, o el diseño recorrido de punta a punta.', parte: 0.4 },
    { nombre: 'Una frase', ayuda: 'Lo que aprendiste.', parte: 0.1 },
    { nombre: 'Preguntas', ayuda: 'Del equipo docente, sobre cualquier parte del trabajo.', parte: 0.3 }
  ];
  let total = 600, transcurrido = 0, corriendo = false, ultimo = 0, timer = null;
  const limites = () => { let acc = 0; return FASES.map(f => (acc += f.parte * total)); };
  function faseActual() { const l = limites(); const i = l.findIndex(x => transcurrido < x); return i < 0 ? FASES.length - 1 : i; }
  function armar() {
    $('relojTramos').innerHTML = FASES.map(f => `<div class="tramo20" style="flex:${f.parte}"><i></i></div>`).join('');
    $('relojRot').innerHTML = FASES.map(f => `<span style="flex:${f.parte}">${f.nombre}</span>`).join('');
  }
  function pintar() {
    const resta = total - transcurrido, abs = Math.abs(Math.round(resta));
    $('relojCifra').textContent = (resta < 0 ? '+' : '') + `${Math.floor(abs / 60)}:${dosD(abs % 60)}`;
    $('relojCifra').classList.toggle('pasado', resta < 0);
    const l = limites(); let desde = 0;
    $('relojTramos').querySelectorAll('i').forEach((barra, i) => {
      const largo = l[i] - desde;
      barra.style.width = Math.max(0, Math.min(1, (transcurrido - desde) / largo)) * 100 + '%';
      desde = l[i];
    });
    const i = faseActual();
    $('relojRot').querySelectorAll('span').forEach((s, j) => s.classList.toggle('activo', j === i && transcurrido > 0));
    const f = FASES[i];
    $('relojFase').innerHTML = transcurrido === 0 && !corriendo
      ? 'Listo para empezar<small>Se reparte en lámina 20 %, demo 40 %, una frase 10 % y preguntas 30 %.</small>'
      : resta < 0 ? 'Tiempo cumplido<small>Cerrá la respuesta que estás dando y pasamos al trabajo que sigue.</small>'
      : `${f.nombre}<small>${f.ayuda}</small>`;
  }
  function tic() {
    const ahora = performance.now();
    transcurrido += (ahora - ultimo) / 1000; ultimo = ahora;
    pintar();
  }
  function iniciar() {
    if (corriendo) { corriendo = false; clearInterval(timer); $('relojIniciar').textContent = 'Seguir'; pintar(); return; }
    corriendo = true; ultimo = performance.now(); timer = setInterval(tic, 250);
    $('relojIniciar').textContent = 'Pausa'; pintar();
  }
  function reiniciar() {
    corriendo = false; clearInterval(timer); transcurrido = 0;
    $('relojIniciar').textContent = 'Empezar'; pintar();
  }
  $('relojIniciar').addEventListener('click', iniciar);
  $('relojReiniciar').addEventListener('click', reiniciar);
  $('relojSiguiente').addEventListener('click', () => {
    const l = limites(), i = faseActual();
    transcurrido = i < FASES.length - 1 ? l[i] : total;
    if (corriendo) ultimo = performance.now();
    pintar();
  });
  $('relojMin').value = leerGuardado('clase20-minutos') || '10';
  function leerMinutos() {
    const m = Math.min(40, Math.max(2, Math.round(+$('relojMin').value || 10)));
    total = m * 60; guardar('clase20-minutos', String(m)); pintar();
  }
  $('relojMin').addEventListener('change', () => { $('relojMin').value = Math.min(40, Math.max(2, Math.round(+$('relojMin').value || 10))); leerMinutos(); });
  armar(); leerMinutos();
})();


/* ══ 3 · Las preguntas de la defensa ══ */
const PREGUNTAS = {
  M1: ['¿Cómo te contaron el proceso, y qué cambió cuando lo escribiste en pasos numerados?', '¿Por qué esta herramienta y no otra? ¿Qué hace bien y qué cuesta?'],
  M2: ['¿Cuál es el disparador, cuál la condición, cuál la acción, y qué datos viajan entre ellos?', '¿Cuántas ejecuciones por mes, qué plan hace falta y cuánto sale?'],
  M3: ['¿Qué pasa si llega dos veces lo mismo?', '¿De dónde vienen los datos, dónde se guardan y qué dejaste afuera a propósito?'],
  M4: ['Si usás IA: ¿qué condición reemplaza, y por qué no alcanzaba un SI?', '¿Qué no debería ver nunca el modelo, y cómo te asegurás?'],
  M5: ['¿Dónde corre y quién lo cuida el mes que vos no estás?', '¿Qué hace solo, qué propone, qué aprueba una persona y qué no le dejás hacer nunca?'],
  M6: ['Un cambio que hiciste: ¿qué número tenía antes, cuál después y qué se rompió?', '¿Qué hace tu solución el día que el servicio del que depende no responde?', '¿Qué casos tienen que fallar, y fallan?']
};
function pintarPreguntas() {
  const cont = document.getElementById('preguntas20');
  if (!cont) return;
  cont.innerHTML = Object.entries(PREGUNTAS).map(([m, lista]) => `
    <div class="pregmod20" style="--mod:${colorModulo(m)}">
      <span class="rot20">Módulo ${m.slice(1)} · ${MODULOS[m].nombre}</span>
      <ul>${lista.map(p => `<li>${p}</li>`).join('')}</ul>
    </div>`).join('');
}
(function azar() {
  const b = document.getElementById('azar20');
  if (!b) return;
  const todas = Object.values(PREGUNTAS).flat();
  let ultima = -1;
  b.addEventListener('click', () => {
    let i; do { i = Math.floor(Math.random() * todas.length); } while (i === ultima && todas.length > 1);
    ultima = i;
    document.getElementById('azarTexto').textContent = todas[i];
  });
})();


/* ══ 4 · Clase por clase ══
   Títulos, fechas, módulos y páginas salen de CLASES; lo de acá es la idea de
   cada una y lo que dejó abierto para la siguiente. */
const RESUMEN = {
  1: ['Automatizar es delegar un proceso que ya sabés contar. Las plataformas se eligen con criterios, por lo que hacen bien y por lo que cuestan.', 'Un proceso tuyo, escrito; faltaba convertirlo en algoritmo.'],
  2: ['Disparador, condición y acción, más los datos que viajan entre los tres. El algoritmo se piensa antes que los nodos.', 'Con el algoritmo escrito, faltaba el lienzo.'],
  3: ['Del algoritmo al lienzo: el editor, los datos de cada ejecución y cómo destrabar un error.', 'Cada nodo recibe y entrega ítems: ¿qué hay adentro?'],
  4: ['Lo que viaja de nodo en nodo son ítems. Contar cuántos entran y cuántos salen explica por qué un flujo anda o no.', 'Faltaban los nodos que hacen el trabajo.'],
  5: ['Ocho nodos resuelven casi todo, y un bot que consulta un sitio sin API lo demuestra.', '¿Qué pasa cuando el sitio falla de madrugada, y cuánto cuesta tenerlo prendido?'],
  6: ['Qué cuenta como ejecución, las maneras de fallar, cuándo conviene reintentar y cómo se entera una persona.', 'Desde acá, el caso lo trae cada uno.'],
  7: ['El proceso contado en desorden, los cinco casilleros y el taller que lo convierte en algoritmo y en esqueleto de n8n.', 'El sistema que no tiene nodo.'],
  8: ['APIs, webhooks y HTTP Request: traer datos de cualquier lado, leer un JSON sin adivinar y recibir avisos.', '¿Dónde se guarda lo que el flujo junta y cómo se acuerda de lo que ya hizo?'],
  9: ['Data Tables como memoria del flujo, expresiones y datos sucios. La planilla queda como salida para una persona.', 'Una condición que no se puede escribir como un SI.'],
  10: ['El agente reemplaza la condición, no el flujo. Tres escalones: flujo fijo, un paso de IA, agente; casi siempre alcanza el del medio.', 'Un modelo decide con lo que le das.'],
  11: ['Qué recibe el modelo, en qué orden y qué no ve nunca. Doce casos para cambiar las instrucciones sin romper lo que anda.', '¿Y si una herramienta escribe con vos?'],
  12: ['Agentes de código para escribir expresiones, nodos Code y JSON. Lo que decide si acertaron son tus casos.', 'El agente no ve tu n8n: todo se lo copiaste a mano.'],
  13: ['MCP: n8n como servidor y como cliente. La IA busca el contexto adentro de n8n, y la puerta se abre de los dos lados.', 'Lo que la organización sabe y tiene escrito en documentos.'],
  14: ['RAG con n8n y con Dify: partir el documento, buscar por significado y contestar con lo que está escrito.', 'El documento salió de tu computadora: ¿y si no querés que salga?'],
  15: ['Máquina virtual, contenedor, imagen, VPS y servidor dedicado: dónde corre el software. Los primeros contenedores con Docker Desktop.', 'Faltaba ponerlos a trabajar.'],
  16: ['Un agente de código maneja tu n8n de pruebas por MCP y hace el trabajo pesado; publicar, lo único irreversible, lo decidís vos.', 'La automatización se muda a una planilla.'],
  17: ['Apps Script con Google Sheets: un script clasifica con un modelo, una persona aprueba con una casilla y n8n lee lo aprobado.', '¿Cómo sabés si clasifica bien?'],
  18: ['Dos preguntas distintas: ¿acierta?, con casos; ¿corre?, con un registro. Y ¿conviene?, con los supuestos escritos.', 'Un cambio arregló tres casos y rompió uno.'],
  19: ['Mejorar sin romper: una cosa por vez, comparar caso por caso, costo por acierto, reintentos y respaldo para el día que se cae.', 'Mostrarlo y defenderlo: hoy.']
};
let filtro = leerGuardado('clase20-filtro') || 'todas';
function pintarFiltro() {
  const cont = document.getElementById('filtro20');
  if (!cont) return;
  const opciones = [['todas', 'Las diecinueve']].concat(Object.entries(MODULOS).map(([id, m]) => [id, `${id.slice(1)} · ${m.nombre}`]));
  cont.innerHTML = opciones.map(([id, txt]) => `<button type="button" data-m="${id}" aria-pressed="${id === filtro}">${txt}</button>`).join('');
}
function pintarClases() {
  const cont = document.getElementById('clases20');
  if (!cont) return;
  cont.innerHTML = CLASES.filter(c => RESUMEN[c.n] && (filtro === 'todas' || c.mod === filtro)).map(c => {
    const [idea, abre] = RESUMEN[c.n];
    const titulo = c.pagina ? `<a href="${c.pagina}">${c.titulo}</a>` : c.titulo;
    return `<article class="clase20" style="--mod:${colorModulo(c.mod)}">
      <div class="cab20"><b>${dosD(c.n)}</b><span>${c.dia} ${fechaLarga(c.fecha)}</span></div>
      <h3>${titulo}</h3>
      <p class="idea20">${idea}</p>
      <p class="abre20">${abre}</p>
    </article>`;
  }).join('');
}
document.getElementById('filtro20') && document.getElementById('filtro20').addEventListener('click', e => {
  const b = e.target.closest('button[data-m]');
  if (!b) return;
  filtro = b.dataset.m; guardar('clase20-filtro', filtro);
  pintarFiltro(); pintarClases();
});


/* ══ 5 · Los doce ítems, clase por clase ══
   El texto de cada ítem es el de la tabla 2 de la consigna, abreviado. */
const ITEMS = [
  ['Un proceso real, contado como lo cuenta quien lo hace, con quién lo sufre y cuánto pesa hoy.', [1, 7]],
  ['El proceso en pasos numerados y en pseudocódigo en castellano.', [2, 7]],
  ['Disparador, condiciones y acciones, con los datos que viajan entre ellos.', [2, 4, 5]],
  ['El costo de cada ejecución: cuántas por mes, qué plan hace falta y cuánto sale.', [6, 18]],
  ['Los datos: de dónde vienen, dónde se guardan, qué queda afuera y por qué.', [8, 9, 11]],
  ['Casos de prueba con respuesta conocida, incluidos los que tienen que fallar.', [11, 12, 18]],
  ['Si usa IA: qué condición reemplaza, las instrucciones y por qué alcanza un paso de IA o hace falta un agente.', [10, 11]],
  ['Las herramientas elegidas, comparadas con otra opción por lo que hacen bien y por lo que cuestan.', [1, 12, 14, 17]],
  ['Dónde corre y quién lo cuida: nube o instancia propia, credenciales, respaldos y mantenimiento.', [15, 16]],
  ['El nivel de autonomía: qué hace solo, qué propone, qué aprueba una persona y qué no se le deja hacer nunca.', [10, 13, 16, 17]],
  ['Cómo se mide si funciona: indicadores de antes y de después.', [18, 19]],
  ['Riesgos y datos personales, y el uso de IA declarado, con los pedidos textuales y lo que hubo que corregir.', [11, 13, 14]]
];
(function items() {
  const cont = document.getElementById('items20');
  if (!cont) return;
  cont.innerHTML = ITEMS.map(([txt, cl], i) => `<tr><td>${i + 1}</td><td>${txt}</td><td><div class="chips20">${cl.map(n => {
    const c = claseDe(n);
    return c && c.pagina ? `<a href="${c.pagina}" title="${escapar(c.titulo)}">Clase ${n}</a>` : `<span>Clase ${n}</span>`;
  }).join('')}</div></td></tr>`).join('');
})();


/* ══ 6 · La consigna, traída de su página ══ */
(function consigna() {
  const cont = document.getElementById('consigna20');
  if (!cont) return;
  const fallo = () => { cont.innerHTML = '<p class="consigna20-vacia">No pude traer la consigna en este momento. Está entera en <a href="trabajo-final.html">su página</a> y en el PDF de abajo.</p>'; };
  fetch('trabajo-final.html', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(html => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const secciones = [...doc.querySelectorAll('section.tf-sec')].filter(s => /^[1-8]$/.test((s.querySelector('h2 .num') || {}).textContent || ''));
      if (!secciones.length) return fallo();
      cont.innerHTML = '';
      secciones.forEach((s, i) => {
        const h2 = s.querySelector('h2');
        const num = h2.querySelector('.num').textContent;
        const titulo = h2.textContent.replace(num, '').trim();
        h2.remove();
        const d = document.createElement('details');
        if (i === 0) d.open = true;
        d.innerHTML = `<summary><span class="num">${escapar(num)}</span>${escapar(titulo)}</summary>`;
        const cuerpo = document.createElement('div');
        cuerpo.className = 'tf-sec';
        cuerpo.innerHTML = s.innerHTML;
        d.appendChild(cuerpo);
        cont.appendChild(d);
      });
    })
    .catch(fallo);
  const b = document.getElementById('abrirTodas');
  b.addEventListener('click', () => {
    const todas = [...cont.querySelectorAll('details')];
    const abrir = todas.some(d => !d.open);
    todas.forEach(d => { d.open = abrir; });
    b.textContent = abrir ? 'Cerrar todas' : 'Abrir todas';
  });
})();


/* ══ 7 · Antes de presentar ══ */
(function lista() {
  const cont = document.getElementById('lista20');
  if (!cont) return;
  const marcas = (() => { try { return JSON.parse(leerGuardado('clase20-lista') || '{}'); } catch (e) { return {}; } })();
  const cajas = [...cont.querySelectorAll('input[type="checkbox"]')];
  const total = () => {
    const n = cajas.filter(c => c.checked).length;
    document.getElementById('lista20Total').textContent = n === cajas.length ? 'Todo listo. Suerte.' : `${n} de ${cajas.length} listos`;
  };
  cajas.forEach(c => {
    c.checked = !!marcas[c.dataset.id];
    c.addEventListener('change', () => { marcas[c.dataset.id] = c.checked; guardar('clase20-lista', JSON.stringify(marcas)); total(); });
  });
  total();
})();


/* Los colores de los módulos dependen del tema: se repintan al cambiarlo. */
function pintarTodo() { pintarPreguntas(); pintarFiltro(); pintarClases(); }
pintarTodo();
window.addEventListener('cambio-tema', pintarTodo);


if (!reducido && 'IntersectionObserver' in window) {
  const ojo = new IntersectionObserver(entradas => {
    entradas.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visible'); ojo.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.revelar').forEach(s => ojo.observe(s));
} else {
  document.querySelectorAll('.revelar').forEach(s => s.classList.add('visible'));
}
