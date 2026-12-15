/* EXARLOS · página principal. Etapa 1: temporadas y participantes.
   Pantallas: Inicio (#/), Nueva temporada (#/nueva), Temporada (#/temporada/ID) */
(function () {
  const app = document.getElementById('app');
  const datos = Almacen.cargar();

  // Parejas de colores que puedes elegir para los equipos
  const PARES = {
    'Rojo y Azul': [{ nombre: 'Rojo', color: '#D5124F' }, { nombre: 'Azul', color: '#0B63E5' }],
    'Amarillo y Negro': [{ nombre: 'Amarillo', color: '#FFD23F' }, { nombre: 'Negro', color: '#9CA3AF' }]
  };
  const MINIMO = 5; // hombres y mujeres mínimos por equipo para empezar

  let borrador = null; // la temporada que se está armando
  let mensaje = '';    // aviso corto en pantalla

  // ---------- utilidades ----------
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function guardar() { Almacen.guardar(datos); }
  function cuenta(lista, e, r) { return lista.filter(function (p) { return p.equipo === e && p.rama === r; }).length; }
  function marca(rama) { return rama === 'H' ? '♂ ' : '♀ '; }
  function nuevoBorrador() { return { nombre: 'Temporada ' + (datos.temporadas.length + 1), par: 'Rojo y Azul', nuevo: '', rama: 'H', equipo: 0, lista: [] }; }

  // ---------- pantallas ----------
  function pintarInicio() {
    const tarjetas = datos.temporadas.map(function (t) {
      const h = t.participantes.filter(function (p) { return p.rama === 'H'; }).length;
      const m = t.participantes.length - h;
      return '<a class="tarjeta-temp" href="#/temporada/' + t.id + '"><span class="titulo">' + esc(t.nombre) + '</span>' +
        '<span>' + t.participantes.length + ' participantes · ' + h + ' hombres, ' + m + ' mujeres</span>' +
        '<span>Equipos ' + esc(t.equipos[0].nombre) + ' y ' + esc(t.equipos[1].nombre) + '</span></a>';
    }).join('');
    return '<h1>EXARLOS</h1>' +
      '<div class="fila"><a class="btn principal" href="#/nueva">+ Nueva temporada</a>' +
      '<button data-accion="respaldo">⬇ Descargar respaldo</button>' +
      '<label class="btn">⬆ Cargar respaldo<input type="file" accept=".json" data-accion="cargar" hidden></label></div>' +
      (mensaje ? '<div class="aviso">' + esc(mensaje) + '</div>' : '') +
      (tarjetas ? '<div class="tarjetas">' + tarjetas + '</div>' : '<div class="vacio">Aún no hay temporadas. Toca "Nueva temporada" para empezar.</div>');
  }

  function pintarNueva() {
    const b = borrador, eq = PARES[b.par];
    const sinEquipo = b.lista.filter(function (p) { return p.equipo === null; }).length;
    const listo = [0, 1].every(function (i) { return cuenta(b.lista, i, 'H') >= MINIMO && cuenta(b.lista, i, 'M') >= MINIMO; }) && sinEquipo === 0 && b.nombre.trim() !== '';
    const chips = Object.keys(PARES).map(function (k) { return '<button class="' + (k === b.par ? 'activo' : '') + '" data-accion="par" data-valor="' + k + '">' + k + '</button>'; }).join('');
    const ramas = [['H', 'Hombre'], ['M', 'Mujer']].map(function (r) { return '<button class="' + (b.rama === r[0] ? 'activo' : '') + '" data-accion="rama" data-valor="' + r[0] + '">' + r[1] + '</button>'; }).join('');
    const equipos = eq.map(function (e, i) { return '<button style="border-color:' + e.color + ';' + (b.equipo === i ? 'background:' + e.color : '') + '" data-accion="equipoNuevo" data-valor="' + i + '">' + e.nombre + '</button>'; }).join('') +
      '<button class="' + (b.equipo === null ? 'activo' : '') + '" data-accion="equipoNuevo" data-valor="">Sin equipo</button>';
    const previas = datos.temporadas.map(function (t) { return '<button class="verde" data-accion="traer" data-valor="' + t.id + '">Traer nombres de ' + esc(t.nombre) + '</button>'; }).join('');
    const cols = [[eq[0].nombre, eq[0].color, 0], [eq[1].nombre, eq[1].color, 1], ['Sin equipo', '#9CA3AF', null]].map(function (c) {
      const gente = b.lista.filter(function (p) { return p.equipo === c[2]; }).sort(function (x, y) { return x.rama.localeCompare(y.rama); });
      return '<div class="columna" style="border-color:' + c[1] + '"><h2 style="color:' + c[1] + '">' + (c[2] === null ? 'Sin equipo' : 'Equipo ' + esc(c[0])) + ' · ' + gente.length + '</h2>' +
        gente.map(function (p) { return filaPersona(p, eq, 'borrador'); }).join('') + '</div>';
    }).join('');
    const contadores = eq.map(function (e, i) {
      return ['H', 'M'].map(function (r) {
        const n = cuenta(b.lista, i, r);
        return '<span class="' + (n >= MINIMO ? 'ok' : 'mal') + '">' + esc(e.nombre) + (r === 'H' ? ' hombres ' : ' mujeres ') + n + '/' + MINIMO + '</span>';
      }).join(' · ');
    }).join(' · ');
    return '<a class="atras" href="#/">← Inicio</a><h1>NUEVA TEMPORADA</h1>' +
      '<div class="fila"><b>Nombre</b><input type="text" data-campo="nombre" value="' + esc(b.nombre) + '"><b>Equipos</b>' + chips + '</div>' +
      '<div class="aviso">Para empezar: mínimo 10 por equipo, 5 hombres y 5 mujeres. Después puedes sumar los que quieras.</div>' +
      (previas ? '<div class="fila"><b>¿Mismas personas de antes?</b>' + previas + '</div>' : '') +
      '<div class="fila"><input type="text" data-campo="nuevo" placeholder="Nombre del participante" value="' + esc(b.nuevo) + '">' + ramas + equipos + '<button class="principal" data-accion="agregar">+ Agregar</button></div>' +
      (mensaje ? '<div class="aviso">' + esc(mensaje) + '</div>' : '') +
      '<div class="columnas">' + cols + '</div>' +
      '<div class="fila"><b>' + contadores + '</b></div>' +
      (sinEquipo ? '<div class="aviso">Hay ' + sinEquipo + ' sin equipo: elige su color o bórralos.</div>' : '') +
      '<div class="fila"><button data-accion="vaciar">Vaciar lista</button><button class="principal" data-accion="crear"' + (listo ? '' : ' disabled') + '>▶ Crear temporada</button></div>';
  }

  // Una fila de persona: nombre editable, dos puntos de color (equipo) y borrar
  function filaPersona(p, eq, donde) {
    const puntos = donde === 'borrador' ? [0, 1].map(function (k) {
      return '<button class="punto" title="Equipo ' + esc(eq[k].nombre) + '" style="border-color:' + eq[k].color + ';' + (p.equipo === k ? 'background:' + eq[k].color : '') + '" data-accion="mover" data-id="' + p.id + '" data-valor="' + k + '"></button>';
    }).join('') : '';
    return '<div class="persona"><input type="text" data-campo="renombrar" data-donde="' + donde + '" data-id="' + p.id + '" value="' + esc(p.nombre) + '" aria-label="Nombre">' + puntos +
      '<button class="x peligro" data-accion="borrarPersona" data-donde="' + donde + '" data-id="' + p.id + '" title="Borrar">✕</button></div>';
  }

  function pintarTemporada(id) {
    const t = datos.temporadas.find(function (x) { return x.id === id; });
    if (!t) return '<a class="atras" href="#/">← Inicio</a><div class="vacio">No encontré esa temporada.</div>';
    const cols = t.equipos.map(function (e, i) {
      const gente = t.participantes.filter(function (p) { return p.equipo === i; }).sort(function (x, y) { return x.rama.localeCompare(y.rama); });
      return '<div class="columna" style="border-color:' + e.color + '"><h2 style="color:' + e.color + '">Equipo ' + esc(e.nombre) + ' · ' + gente.length + '</h2>' +
        gente.map(function (p) { return '<div class="persona"><input type="text" data-campo="renombrar" data-donde="temporada" data-id="' + p.id + '" value="' + esc(p.nombre) + '" aria-label="Nombre"><span>' + (p.rama === 'H' ? '♂' : '♀') + '</span>' +
          '<button class="x peligro" data-accion="borrarPersona" data-donde="temporada" data-id="' + p.id + '" title="Borrar">✕</button></div>'; }).join('') + '</div>';
    }).join('');
    const ramas = [['H', 'Hombre'], ['M', 'Mujer']].map(function (r) { return '<button class="' + (borrador && borrador.rama === r[0] ? 'activo' : '') + '" data-accion="rama" data-valor="' + r[0] + '">' + r[1] + '</button>'; }).join('');
    const equipos = t.equipos.map(function (e, i) { return '<button style="border-color:' + e.color + ';' + (borrador && borrador.equipo === i ? 'background:' + e.color : '') + '" data-accion="equipoNuevo" data-valor="' + i + '">' + esc(e.nombre) + '</button>'; }).join('');
    return '<a class="atras" href="#/">← Inicio</a><h1>' + esc(t.nombre) + '</h1>' +
      '<div class="fila"><b>Sumar participante</b><input type="text" data-campo="nuevo" placeholder="Nombre" value="' + esc(borrador.nuevo) + '">' + ramas + equipos + '<button class="principal" data-accion="sumar">+ Agregar</button></div>' +
      (mensaje ? '<div class="aviso">' + esc(mensaje) + '</div>' : '') +
      '<div class="columnas">' + cols + '</div>' +
      '<div class="fila proximo"><button disabled>Cronograma</button><button disabled>Sorteo y duelos</button><button disabled>Eliminación</button><button disabled>Etapa individual</button><span>Próximamente</span></div>' +
      '<div class="fila"><button class="peligro" data-accion="borrarTemporada" data-id="' + t.id + '">Borrar esta temporada</button></div>';
  }

  // ---------- navegación ----------
  function pintar() {
    const ruta = location.hash.replace(/^#\/?/, '').split('/');
    if (ruta[0] === 'nueva') { if (!borrador || borrador.tipo) borrador = nuevoBorrador(); app.innerHTML = pintarNueva(); }
    else if (ruta[0] === 'temporada') { if (!borrador || !borrador.tipo) borrador = { tipo: 'sumar', nuevo: '', rama: 'H', equipo: 0 }; app.innerHTML = pintarTemporada(ruta[1]); }
    else { app.innerHTML = pintarInicio(); }
  }
  window.addEventListener('hashchange', function () { mensaje = ''; if (!location.hash.startsWith('#/nueva')) borrador = null; pintar(); });

  // ---------- acciones ----------
  const temporadaActual = function () { return datos.temporadas.find(function (t) { return t.id === location.hash.split('/')[2]; }); };
  function yaExiste(lista, nombre) { return lista.some(function (p) { return p.nombre.trim().toLowerCase() === nombre.toLowerCase(); }); }

  app.addEventListener('input', function (e) {
    const campo = e.target.dataset.campo;
    if (!campo) return;
    if (campo === 'nombre') borrador.nombre = e.target.value;
    if (campo === 'nuevo') borrador.nuevo = e.target.value;
    if (campo === 'renombrar') {
      const lista = e.target.dataset.donde === 'borrador' ? borrador.lista : temporadaActual().participantes;
      const p = lista.find(function (x) { return x.id === e.target.dataset.id; });
      if (p) { p.nombre = e.target.value; if (e.target.dataset.donde === 'temporada') guardar(); }
    }
  });

  app.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.dataset.campo === 'nuevo') { e.preventDefault(); actuar(location.hash.startsWith('#/nueva') ? 'agregar' : 'sumar', e.target); }
  });

  app.addEventListener('change', function (e) {
    if (e.target.dataset.accion !== 'cargar' || !e.target.files[0]) return;
    Almacen.leerRespaldo(e.target.files[0]).then(function (d) {
      if (!confirm('Esto reemplaza todo lo que tienes ahora por el respaldo. ¿Continuar?')) return;
      datos.temporadas = d.temporadas; guardar(); mensaje = 'Respaldo cargado.'; pintar();
    }).catch(function (err) { mensaje = err.message || 'No pude leer ese archivo.'; pintar(); });
  });

  app.addEventListener('click', function (e) {
    const el = e.target.closest('[data-accion]');
    if (el && el.dataset.accion !== 'cargar') actuar(el.dataset.accion, el);
  });

  function actuar(accion, el) {
    const v = el.dataset.valor, id = el.dataset.id;
    mensaje = '';
    if (accion === 'respaldo') { Almacen.descargarRespaldo(datos); mensaje = 'Respaldo descargado.'; }
    else if (accion === 'par') { borrador.par = v; borrador.lista.forEach(function (p) { p.equipo = null; }); mensaje = 'Cambiaste los colores: elige de nuevo el equipo de cada uno.'; }
    else if (accion === 'rama') borrador.rama = v;
    else if (accion === 'equipoNuevo') borrador.equipo = v === '' ? null : Number(v);
    else if (accion === 'mover') { const p = borrador.lista.find(function (x) { return x.id === id; }); p.equipo = p.equipo === Number(v) ? null : Number(v); }
    else if (accion === 'vaciar') borrador.lista = [];
    else if (accion === 'traer') {
      const t = datos.temporadas.find(function (x) { return x.id === v; });
      t.participantes.forEach(function (p) { if (!yaExiste(borrador.lista, p.nombre)) borrador.lista.push({ id: uid(), nombre: p.nombre, rama: p.rama, equipo: null }); });
    }
    else if (accion === 'agregar' || accion === 'sumar') {
      const nombre = borrador.nuevo.trim();
      const lista = accion === 'agregar' ? borrador.lista : temporadaActual().participantes;
      if (!nombre) mensaje = 'Escribe un nombre.';
      else if (yaExiste(lista, nombre)) mensaje = 'Ya hay alguien con ese nombre en esta temporada.';
      else {
        lista.push({ id: uid(), nombre: nombre, rama: borrador.rama, equipo: borrador.equipo });
        borrador.nuevo = '';
        if (accion === 'sumar') guardar();
      }
    }
    else if (accion === 'borrarPersona') {
      if (el.dataset.donde === 'borrador') borrador.lista = borrador.lista.filter(function (x) { return x.id !== id; });
      else if (confirm('¿Borrar a esta persona de la temporada?')) { const t = temporadaActual(); t.participantes = t.participantes.filter(function (x) { return x.id !== id; }); guardar(); }
    }
    else if (accion === 'crear') {
      const t = { id: uid(), nombre: borrador.nombre.trim(), equipos: PARES[borrador.par], participantes: borrador.lista, creada: new Date().toISOString() };
      datos.temporadas.push(t); guardar(); borrador = null; location.hash = '#/temporada/' + t.id; return;
    }
    else if (accion === 'borrarTemporada') {
      if (confirm('¿Borrar la temporada completa? No se puede deshacer (salvo con un respaldo).')) { datos.temporadas = datos.temporadas.filter(function (x) { return x.id !== id; }); guardar(); location.hash = '#/'; return; }
    }
    pintar();
    const foco = document.querySelector('[data-campo="nuevo"]');
    if (foco && (accion === 'agregar' || accion === 'sumar')) foco.focus();
  }

  pintar();
})();
