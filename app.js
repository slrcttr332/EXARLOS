/* EXARLOS · página principal. Etapa 1: temporadas y participantes.
   Pantallas: Inicio (#/), Nueva temporada (#/nueva), Temporada (#/temporada/ID) */
(function () {
  const app = document.getElementById('app');
  const datos = Almacen.cargar();

  // Parejas de colores que puedes elegir para los equipos
  const PARES = {
    'Rojo y Azul': [{ nombre: 'Rojo', color: '#D5124F' }, { nombre: 'Azul', color: '#0B63E5' }],
    'Amarillo y Negro': [{ nombre: 'Amarillo', color: '#FFD23F' }, { nombre: 'Negro', color: '#9CA3AF' }],
    'Morado y Menta': [{ nombre: 'Morado', color: '#B48CFF' }, { nombre: 'Menta', color: '#7CF2B0' }]
  };
  const ESTILOS = [['Rojo y Azul', '🔥 Clásica'], ['Amarillo y Negro', '⭐ All Star'], ['Morado y Menta', '👾 Galaxia']];
  let estiloElegido = null;
  const MINIMO = 5; // hombres y mujeres mínimos por equipo para empezar

  let borrador = null; // la temporada que se está armando
  let mensaje = '';    // aviso corto en pantalla

  // ---------- utilidades ----------
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function guardar() { Almacen.guardar(datos); }
  function cuenta(lista, e, r) { return lista.filter(function (p) { return p.equipo === e && p.rama === r; }).length; }
  function marca() { return ''; }
  const GRUPO = { H: '🏃‍♂️ Hombres', M: '🏃‍♀️ Mujeres' };
  function avatar(t, p, grande) {
    const c = t.equipos[p.equipo].color;
    return '<span class="avatar' + (grande ? ' grande' : '') + '" style="background:' + c + ';color:' + (['#FFD23F', '#9CA3AF', '#B48CFF', '#7CF2B0'].indexOf(c) >= 0 ? '#0B0B18' : '#fff') + '">' + esc(p.nombre.trim().slice(0, 2).toUpperCase()) + '</span>';
  }
  function nuevoBorrador() { return { nombre: 'Temporada ' + (datos.temporadas.length + 1), par: 'Rojo y Azul', nuevo: '', rama: 'H', equipo: 0, lista: [] }; }

  // ---------- pantallas ----------
  function pintarInicio() {
    const accesos = [['#/nueva', '➕', 'Nueva temporada', 'Arma una desde cero'], ['#/general', '🏅', 'Salón general', 'Estadísticas de todos'], ['#/fama', '🏛️', 'Salón de la fama', 'Campeones y campeonas'], ['#/cara', '⚔️', 'Cara a cara', 'Compara a dos atletas']]
      .map(function (a) { return '<a class="acceso" href="' + a[0] + '"><span class="icono-acceso">' + a[1] + '</span><b>' + a[2] + '</b><small>' + a[3] + '</small></a>'; }).join('');
    const tarjetas = datos.temporadas.map(function (t) {
      const w = semanaHabilitada(t), filas = resumenTemporada(t).filas.filter(function (a) { return a.n; }).sort(function (a, b) { return b.v / b.n - a.v / a.n || b.v - a.v; });
      const lider = filas[0];
      const dato = function (x) { return '<span class="dato-temp">' + x + '</span>'; };
      return '<a class="tarjeta-temp" href="#/temporada/' + t.id + '"><span class="titulo">' + esc(t.nombre) + '</span>' +
        dato('👥 ' + t.participantes.length + ' participantes') + dato('🎨 Equipos ' + esc(t.equipos[0].nombre) + ' y ' + esc(t.equipos[1].nombre)) +
        ((t.etapa && t.etapa.final && t.etapa.final.H && t.etapa.final.H.gana && t.etapa.final.M && t.etapa.final.M.gana) ?
          dato('🏁 Temporada finalizada') + dato('🏆 Campeones: ' + ['H', 'M'].map(function (r) { const p = t.participantes.find(function (x) { return x.id === t.etapa.final[r].gana; }); return p ? esc(p.nombre) : ''; }).join(' y ')) :
          dato(w ? '📅 Semana ' + (t.semanas.indexOf(w) + 1) + ' en juego' : '📅 Sin semana en juego') +
          dato(t.etapa ? '🛡️ En etapa individual' : '🛡️ Quedan ' + quedan(t, 'H').length + ' hombres y ' + quedan(t, 'M').length + ' mujeres')) +
        dato(lider ? '👑 Líder: ' + esc(lider.p.nombre) + ' · ' + porc(lider.v, lider.n) : '👑 Aún sin duelos') + '</a>';
    }).join('');
    return '<h1>EXARLOS</h1><div class="accesos">' + accesos + '</div>' +
      (mensaje ? '<div class="aviso">' + esc(mensaje) + '</div>' : '') +
      '<h2 class="subtitulo">🎨 Nueva temporada con estilo</h2><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">' + ESTILOS.map(function (e) {
        const p = PARES[e[0]];
        return '<button data-accion="estilo" data-valor="' + e[0] + '" style="min-height:76px;gap:12px;font-size:20px;border:3px solid ' + p[0].color + ';box-shadow:0 0 16px ' + p[1].color + '66">' + e[1] + p.map(function (q) { return '<span style="width:22px;height:22px;border-radius:50%;background:' + q.color + '"></span>'; }).join('') + '</button>';
      }).join('') + '</div>' +
      '<h2 class="subtitulo">🗂️ Tus temporadas</h2>' +
      (tarjetas ? '<div class="tarjetas">' + tarjetas + '</div>' : '<div class="vacio">Aún no hay temporadas. Toca "Nueva temporada" para empezar.</div>') +
      '<div class="fila respaldo"><button class="discreto" data-accion="respaldo">⬇ Descargar respaldo</button><label class="btn discreto">⬆ Cargar respaldo<input type="file" accept=".json" data-accion="cargar" hidden></label>' +
      (tarjetas ? '<button class="discreto peligro" data-accion="borrarTodo">Borrar todo</button>' : '') + '</div>';
  }

  // ----- All Star: invitados de temporadas anteriores -----
  // Fijos: llegaron a la etapa individual. Los campeones no entran. Relleno: quien duró más de media temporada va por efectividad; los demás, por semanas.
  function invitadosAllStar(b) {
    const l = [];
    datos.temporadas.forEach(function (t, n) {
      const sem = (t.semanas || []).length, m = marcas(t.semanas || []), f = t.etapa && t.etapa.final;
      t.participantes.forEach(function (p) {
        if (f && f[p.rama] && f[p.rama].gana === p.id) return;
        const v = m[p.id] || { v: 0, n: 0 }, dur = p.eliminado || sem, fijo = !!(t.etapa && t.etapa.ids && [].concat(t.etapa.ids.H || t.etapa.ids, t.etapa.ids.M || []).indexOf(p.id) >= 0);
        if (!fijo && !v.n) return;
        l.push({ clave: t.id + '|' + p.id, nombre: p.nombre, rama: p.rama, equipo: p.equipo, temp: t.nombre, fijo: fijo, dur: dur, larga: dur > sem / 2, ef: v.n ? v.v / v.n : 0 });
      });
    });
    // quien está en el promedio (50 %) o arriba también tiene su invitación asegurada
    l.forEach(function (x) { x.bueno = x.ef >= 0.5; });
    l.sort(function (a, c) { return (c.fijo - a.fijo) || (c.bueno - a.bueno) || (c.larga - a.larga) || (a.larga ? c.ef - a.ef : c.dur - a.dur || c.ef - a.ef); });
    const cupo = {};
    l.forEach(function (x) {
      const k = x.equipo + x.rama; cupo[k] = cupo[k] || 0;
      x.marcado = b.marcas && b.marcas[x.clave] !== undefined ? b.marcas[x.clave] : x.fijo || x.bueno || cupo[k] < b.tam;
      if (x.marcado) cupo[k]++;
    });
    return { lista: l, cupo: cupo };
  }
  function panelAllStar(b) {
    if (b.par !== 'Amarillo y Negro' || !datos.temporadas.length) return '';
    b.tam = b.tam || 8;
    const r = invitadosAllStar(b), eq = PARES[b.par];
    const excede = Object.keys(r.cupo).some(function (k) { return r.cupo[k] > b.tam; });
    return '<div class="fila"><b>⭐ Invitados por equipo:</b><button data-accion="tam" data-valor="-1">➖</button><b>' + b.tam + ' hombres y ' + b.tam + ' mujeres</b><button data-accion="tam" data-valor="1">➕</button></div>' +
      (excede ? '<div class="aviso">⚠️ Hay más marcados que el tamaño que pusiste.</div>' : '') +
      '<div class="columnas">' + eq.map(function (e, i) {
        return '<div class="columna" style="border-color:' + e.color + '"><h2>' + e.nombre + ' (antes ' + (i ? 'Azules' : 'Rojos') + ')</h2>' + r.lista.filter(function (x) { return x.equipo === i; }).map(function (x) {
          return '<button class="ficha' + (x.marcado ? ' sel' : '') + '" style="justify-content:space-between;gap:8px" data-accion="invitar" data-valor="' + x.clave + '"><span>' + (x.marcado ? '☑ ' : '☐ ') + (x.rama === 'H' ? '👨 ' : '👩 ') + esc(x.nombre) + '</span><small>' + esc(x.temp) + ' · ' + (x.fijo ? '🔒' : '⏳ ' + x.dur + ' sem') + ' · ' + Math.round(x.ef * 100) + '%</small></button>';
        }).join('') + '</div>';
      }).join('') + '</div><div class="fila"><button class="principal" data-accion="agregarInvitados">✔ Agregar los marcados a los equipos</button></div>';
  }

  function pintarNueva() {
    const b = borrador, eq = PARES[b.par];
    const sinEquipo = b.lista.filter(function (p) { return p.equipo === null; }).length;
    const listo = [0, 1].every(function (i) { return cuenta(b.lista, i, 'H') >= MINIMO && cuenta(b.lista, i, 'M') >= MINIMO; }) && sinEquipo === 0 && b.nombre.trim() !== '';
    const chips = Object.keys(PARES).map(function (k) { return '<button class="' + (k === b.par ? 'activo' : '') + '" data-accion="par" data-valor="' + k + '">' + k + '</button>'; }).join('');
    const ramas = [['H', 'Hombre'], ['M', 'Mujer']].map(function (r) { return '<button class="' + (b.rama === r[0] ? 'activo' : '') + '" data-accion="rama" data-valor="' + r[0] + '">' + r[1] + '</button>'; }).join('');
    const equipos = eq.map(function (e, i) { return '<button style="border-color:' + e.color + ';' + (b.equipo === i ? 'background:' + e.color : '') + '" data-accion="equipoNuevo" data-valor="' + i + '">' + e.nombre + '</button>'; }).join('') +
      '<button class="' + (b.equipo === null ? 'activo' : '') + '" data-accion="equipoNuevo" data-valor="">Sin equipo</button>';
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
      panelAllStar(b) +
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

  // Menú de la temporada: pestañas por grupo con atajos
  let menuGrupo = 'jugar';
  function menuTemporada(t) {
    const hayE = t.etapa || etapaLista(t);
    const grupos = [
      ['jugar', '⚔️ Jugar', [['cronograma', '🗓️ Cronograma'], ['competencias', '⚔️ Competencias'], ['etapa', hayE ? '🛡️ Etapa individual' : '🔒 Etapa individual', !hayE], ['resumen', '📋 Resúmenes']]],
      ['stats', '📊 Estadísticas', [['#/general', '🏅 Salón general'], ['graficas', '📈 Gráficas'], ['guerra', '🆚 Guerra de equipos'], ['competencia', '🏁 Por competencia'], ['todos', '🕸️ Todos contra todos'], ['logros', '🏅 Logros']]],
      ['historia', '🏛️ Historia', [['metas', '🎯 Metas'], ['historia', '📖 Historia'], ['cementerio', '🪦 Cementerio'], ['gala', '🏆 Gala']]]
    ];
    const g = grupos.find(function (x) { return x[0] === menuGrupo; }) || grupos[0];
    return '<div class="pestanas">' + grupos.map(function (x) { return '<button class="pestana' + (x === g ? ' activa' : '') + '" data-accion="menutab" data-valor="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="atajos">' + g[2].map(function (x) {
        if (x[2]) return '<span class="atajo bloqueado">' + x[1] + '</span>';
        return '<a class="atajo" href="' + (x[0].charAt(0) === '#' ? x[0] : '#/temporada/' + t.id + '/' + x[0]) + '">' + x[1] + '</a>';
      }).join('') + '</div>' + (hayE ? '' : '<div class="aviso">' + faltaEtapa(t) + '</div>');
  }

  // Títulos de la Temporada 1, solo por diversión
  const TITULOS = {"mxoid0yujito": {"mxoi3xjvmmmu": "El buen inicio", "mxoi45kdo6nk": "La corona que se escapó", "mxoi4c1kjfwc": "El rey de la temporada", "mxoi4gy5pwgd": "Apenas calentaba", "mxoi4l35dq3c": "El primero en caer", "mxoi4ptwwcdk": "El eterno nominado", "mxoi4up4n5pm": "Despertó tarde", "mxoi4x57yyf6": "Siete vidas", "mxoi6tr50750": "El que aprovechó su momento", "mxoi6x6begh7": "Se apagó la chispa", "mxoi6ztgnwg6": "La gran injusticia", "mxoi76cskftr": "La caída libre", "mxoi7agy8t5d": "El vuelo cortado", "mxoi7fr7gaf7": "A un paso", "mxoi7ig6bls9": "La promesa", "mxoi7nkzhd4s": "Sin despegar", "mxoi7ph6514a": "No encontró el ritmo", "mxoi7rr6lc8z": "La rival a la altura", "mxoi7ub8frgc": "La campeona constante", "mxoi7w90khov": "De menos a más", "mxsnnjl3ne3d": "La hueso duro de roer", "mxsnnq8eodpd": "La luchadora discreta", "mxsnnvgj5fsd": "El colado", "mxsnoqgx4m2w": "El gran ausente"}, "mxy879x5c9ke": {"mxy5ae87zoqg": "El sobreviviente", "mxy5b89zeuun": "El guerrero del podio", "mxy5jkxg1rp3": "De más a menos", "mxy5jml0695t": "Un domingo bastó", "mxy5jpuocbt3": "El que volvió por más", "mxy5kaiis8am": "El candidato silencioso", "mxy5kbortuv8": "A prueba de domingos", "mxy5kd7x3sqt": "El incansable", "mxy7zz2tha8k": "El primero en despedirse", "mxy80d2govwy": "La intocable de oro", "mxy80e4pjd32": "La reina absoluta", "mxy80h50wo0s": "La gran injusticia", "mxy80jf6do6b": "Adiós temprano", "mxy80nnw1yb6": "El destello más brillante", "mxy80zmlft54": "La corona a un paso", "mxy8120seawa": "No despegó", "mxy815llmcz6": "Merecía más", "mxy81kf8c3l8": "Hueso duro", "mxy84cz8eq9o": "Luchó hasta el final", "mxy86xzkbjzc": "Apenas agarraba vuelo", "my13mutq2zxg": "Dueña del domingo", "my13n25dkxiv": "Cinco domingos y contando", "my13n9yxh8i6": "A las puertas", "my13noqlon7a": "Sin tiempo de adaptarse", "my14s0a7ng5y": "El refuerzo peleador", "my14s5zfnc6b": "El paso fugaz", "my14saxoiqwa": "La gran resurrección", "my14sfgpx9w3": "Llegó tarde, se fue pronto"}};
  function titulo(t, p) {
    const x = TITULOS[t.id] && TITULOS[t.id][p.id];
    return x ? '<div style="margin-top:8px;padding-top:6px;border-top:1px dashed #44445F;color:#FFD23F;font-style:italic;font-size:14px;text-align:center">“' + x + '”</div>' : '';
  }

  function pintarTemporada(id) {
    const t = datos.temporadas.find(function (x) { return x.id === id; });
    if (!t) return '<a class="atras" href="#/">← Inicio</a><div class="vacio">No encontré esa temporada.</div>';
    const res = {}; resumenTemporada(t).filas.forEach(function (a) { res[a.p.id] = a; });
    const pr = premios(t), actual = semanaHabilitada(t), et = t.etapa;
    const tarjeta = function (p) {
      const a = res[p.id], fuera = p.eliminado ? '💔 Salió en la semana ' + p.eliminado : et && et.fuera[p.id] ? '💔 Salió en ' + et.fuera[p.id] + '.º lugar' : '';
      const linea = function (texto) { return '<span class="linea">' + texto + '</span>'; };
      return '<div class="atleta' + (fuera ? ' fuera' : '') + '" style="border-color:' + t.equipos[p.equipo].color + '">' + avatar(t, p, true) +
        '<input type="text" data-campo="renombrar" data-donde="temporada" data-id="' + p.id + '" value="' + esc(p.nombre) + '" aria-label="Nombre">' +
        linea(fuera || (actual && actual.golden === p.id ? '👑 Golden One' : '✅ En competencia')) +
        linea('🏁 ' + a.n + ' · ✅ ' + a.v + ' · ❌ ' + (a.n - a.v)) + linea('📈 ' + porc(a.v, a.n)) + linea('🥇' + a.oro + ' 🥈' + a.plata + ' 🥉' + a.bronce) + linea('⚡ Tokens: ' + a.tokens) +
        linea('🌟 Transferibles: ' + (pr[p.id] ? Math.max(pr[p.id].trans, 0) : 0)) + linea('🏆 Récords: ' + a.rec) +
        '<a class="atras" href="#/atleta/' + t.id + '/' + p.id + '">Ver ficha →</a>' + titulo(t, p) + '</div>';
    };
    // activos primero; después por % y, si empatan, por victorias y nombre
    const porEfectividad = function (x, y) {
      const a = res[x.id], b = res[y.id];
      const sale = function (p) { return p.eliminado || (et && et.fuera[p.id]) ? 1 : 0; };
      return sale(x) - sale(y) || (b.n ? b.v / b.n : -1) - (a.n ? a.v / a.n : -1) || b.v - a.v || x.nombre.localeCompare(y.nombre);
    };
    const cols = t.equipos.map(function (e, i) {
      const gente = t.participantes.filter(function (p) { return p.equipo === i; });
      const enJuego = gente.filter(function (p) { return !p.eliminado && !(et && et.fuera[p.id]); }).length;
      return '<div class="columna" style="border-color:' + e.color + '"><h2 style="color:' + e.color + '">' + (i ? '🛡️' : '🔥') + ' Equipo ' + esc(e.nombre) + ' · ' + enJuego + ' de ' + gente.length + ' activos</h2>' +
        ['H', 'M'].map(function (r) { return '<b>' + GRUPO[r] + '</b><div class="atletas">' + gente.filter(function (p) { return p.rama === r; }).sort(porEfectividad).map(tarjeta).join('') + '</div>'; }).join('') + '</div>';
    }).join('');
    const ramas = [['H', 'Hombre'], ['M', 'Mujer']].map(function (r) { return '<button class="' + (borrador && borrador.rama === r[0] ? 'activo' : '') + '" data-accion="rama" data-valor="' + r[0] + '">' + r[1] + '</button>'; }).join('');
    const equipos = t.equipos.map(function (e, i) { return '<button style="border-color:' + e.color + ';' + (borrador && borrador.equipo === i ? 'background:' + e.color : '') + '" data-accion="equipoNuevo" data-valor="' + i + '">' + esc(e.nombre) + '</button>'; }).join('');
    return '<a class="atras" href="#/">← Inicio</a><h1>' + esc(t.nombre) + '</h1>' + menuTemporada(t) +
      '<div class="fila"><b>Sumar participante</b><input type="text" data-campo="nuevo" placeholder="Nombre" value="' + esc(borrador.nuevo) + '">' + ramas + equipos + '<button class="principal" data-accion="sumar">+ Agregar</button></div>' +
      (mensaje ? '<div class="aviso">' + esc(mensaje) + '</div>' : '') +
      '<div class="equipos">' + cols + '</div>' +
      '<div class="fila"><button class="discreto" data-accion="corr">' + (corrAbierto ? '✖ Cerrar corrección' : '🔧 Corregir participantes') + '</button></div>' +
      (corrAbierto ? '<div class="ronda"><div class="aviso">Solo para corregir errores. Cambiar la rama conserva sus duelos; borrar solo se puede si todavía no tiene duelos.</div>' + t.participantes.map(function (p) {
        return '<div class="persona-corr">' + avatar(t, p) + '<b>' + esc(p.nombre) + '</b><span>' + (p.rama === 'H' ? '🏃‍♂️ Hombre' : '🏃‍♀️ Mujer') + ' · ' + esc(t.equipos[p.equipo].nombre) + '</span>' +
          '<button data-accion="cambiarRama" data-id="' + p.id + '">🔁 Pasar a ' + (p.rama === 'H' ? 'mujer' : 'hombre') + '</button><button class="peligro" data-accion="borrarPersona" data-donde="temporada" data-id="' + p.id + '">🗑️ Borrar</button></div>';
      }).join('') + '</div>' : '') +
      '<div class="fila"><button class="peligro" data-accion="borrarTemporada" data-id="' + t.id + '">Borrar esta temporada</button></div>';
  }

  // ---------- cronograma ----------
  const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
  const SEMANA_BASE = ['ventaja', 'ruta', 'medalla', 'super1', 'super2'];
  const ORDEN_EVENTOS = ['ventaja', 'ruta', 'medalla', 'super1', 'super2', 'libre'];
  let semanaSel = 0;
  let pickerAbierto = false;
  let girando = null;   // temporizador del sorteo
  let girandoDia = null;
  let ramaSel = null;
  let corrAbierto = false;   // panel escondido para corregir participantes
  let seleccion = {};   // quién elegiste para el relevo

  // Cada cuarta semana la medalla es transferible y la ruta se juega por equipos
  function infoEvento(clave, n, zona, rama) {
    const cuarta = n % 4 === 0;
    if (zona) return ['⚠️', 'Zona de riesgo', 'Juegan todos los ' + (rama === 'H' ? 'hombres' : 'mujeres') + ' (menos el Golden One, que es inmune), 1 vs 1 a 1 vida. Quien no gane en todo el día va nominado. Sin ventaja grupal.', '#FF7A1A'];
    return {
      sabado: ['⭐', 'Ventaja del domingo', 'Juegan los de menor porcentaje. El equipo ganador da 1 vida extra para la eliminación.', '#7CF29C'],
      cofre: ['🎁', 'El cofre', 'Todos, mixto, a 2 vidas. El ganador abre el cofre y gana un premio sorpresa.', '#FF9F43'],
      boveda: ['🔓', 'La bóveda', 'Todos, mixto, a 2 vidas. El ganador roba una plata o un bronce a un rival.', '#C77DFF'],
      ventaja: ['🚀', 'Ventaja grupal', 'El equipo ganador empieza las supervivencias con 2 puntos.', '#FFD23F'],
      ruta: cuarta ? ['⚡', 'Ruta por equipos', 'Hombres y mujeres por separado, rojos vs azules, a 10 puntos. El equipo ganador se lleva token.', '#3DF5FF']
                   : ['⚡', 'Ruta de campeones', '1 vs 1 a 2 vidas. El último con vida gana el token.', '#3DF5FF'],
      medalla: cuarta ? ['🌟', 'Medalla transferible', 'Duelos mixtos a 2 vidas, un solo ganador. Vida extra propia o para otra persona.', '#C77DFF']
                      : ['🏅', 'Medallas', 'Hombres y mujeres por separado, torneo a 2 vidas: oro, plata y bronce.', '#FFB020'],
      super1: ['🔥', 'Supervivencia 1', 'Primer equipo en llegar a 10.', '#D5124F'],
      super2: ['💀', 'Supervivencia 2', 'Primer equipo en llegar a 10. Si los riesgos son de ramas distintas y quedan 1-1, el viernes sigue una tercera.', '#D5124F'],
      libre: ['💤', 'Sin evento', 'Día de descanso.', '#6B7280']
    }[clave || 'sabado'];
  }

  // ¿La competencia del día es de equipo o individual?
  function tipoEvento(clave, n, zona) {
    if (zona) return 'Individual';
    if (clave === 'libre') return '';
    if (clave === 'ruta') return n % 4 === 0 ? 'Equipo' : 'Individual';
    return clave === 'medalla' || clave === 'boveda' || clave === 'cofre' ? 'Individual' : 'Equipo';
  }

  // ----- la etapa individual como semanas del Cronograma (aparecen solas con 4 hombres y 4 mujeres) -----
  function hayEtapa(t) { return !!t.etapa || etapaLista(t); }
  function filaSemanas(t) {
    const reg = t.semanas.map(function (s, i) { return '<button class="' + (i === semanaSel ? 'activo' : '') + '" data-accion="semana" data-valor="' + i + '">Semana ' + (i + 1) + (s.habilitada ? ' ● en juego' : '') + '</button>'; }).join('');
    if (!hayEtapa(t)) return reg;
    const e = t.etapa, n = t.semanas.length;
    return reg + [['🛡️ Etapa A', 0], ['🛡️ Etapa B', 1], ['🏆 Final', 2]].map(function (x) {
      const actual = e && (x[1] < 2 ? e.semana - 1 === x[1] : !!e.final);
      return '<button class="' + (n + x[1] === semanaSel ? 'activo' : 'etapa-chip') + '" data-accion="semana" data-valor="' + (n + x[1]) + '">' + x[0] + (actual ? ' ● en juego' : '') + '</button>';
    }).join('');
  }

  function pintarCronoEtapa(t, k) {
    const e = t.etapa, nom = function (i) { return esc(persona(t, i).nombre); }, ram = function (r) { return r === 'H' ? '🏃‍♂️ ' : '🏃‍♀️ '; };
    const atras = '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a><h1>CRONOGRAMA</h1><div class="fila">' + filaSemanas(t) + '<button data-accion="addSemana">+ Semana</button></div>';
    const titulos = ['Semana A · sale el 4.º lugar de cada rama', 'Semana B · sale el 3.º lugar de cada rama', 'Final · campeón y campeona'];
    const dato = !e ? null : k < 2 ? (e.semana - 1 === k ? { blind: e.blind, elim: e.elim, actual: true } : e.semana - 1 > k ? { blind: e.historial[k].blind, elim: e.historial[k].elim } : null) : (e.final ? { final: e.final } : null);
    const ir = '<a class="btn principal" href="#/temporada/' + t.id + '/etapa">🛡️ ' + (!e ? 'Empezar etapa individual' : 'Ir a la etapa individual') + '</a>';
    let tarjetas;
    if (k < 2) {
      const bl = dato ? dato.blind : [], mixto = bl.find(function (b) { return b.rama === 'X'; }), porRama = bl.filter(function (b) { return b.rama !== 'X'; }), el = dato ? dato.elim : {};
      const escu = {}; bl.forEach(function (b) { [].concat(b.gana || []).forEach(function (i) { escu[i] = (escu[i] || 0) + 1; }); });
      const blindados = ['H', 'M'].map(function (r) { return Object.keys(escu).filter(function (i) { return escu[i] >= 2 && persona(t, i).rama === r; }); });
      const fuera = ['H', 'M'].filter(function (r) { return el[r] && el[r].fuera; });
      const c1 = { estado: !dato ? 'pendiente' : !mixto ? 'pendiente' : mixto.gana ? 'terminada' : 'curso', partes: mixto && mixto.gana ? [{ txt: '🛡️ ' + [].concat(mixto.gana).map(nom).join(' · ') }] : [] };
      const hayRama = porRama.length > 0 || fuera.length > 0;
      const c2 = { estado: !dato ? 'pendiente' : fuera.length === 2 || (el.H && el.M) ? 'terminada' : hayRama ? 'curso' : 'pendiente', partes: ['H', 'M'].map(function (r, i) { return blindados[i].length ? { txt: ram(r) + '🛡️ ' + blindados[i].map(nom).join(' · ') } : null; }).filter(Boolean) };
      const c3 = { estado: !dato ? 'pendiente' : fuera.length === 2 ? 'terminada' : (el.H || el.M) ? 'curso' : 'pendiente', partes: fuera.map(function (r) { return { txt: ram(r) + '💔 ' + nom(el[r].fuera) + ' · ' + e.fuera[el[r].fuera] + '.º' }; }) };
      const boton = dato && dato.actual ? ir : !e && k === 0 ? ir : '';
      tarjetas = tarjetaDia('Paso 1', ['🛡️', 'Blindaje mixto', 'Hombres y mujeres juntos; se juega hasta que quede 1.', '#3DF5FF'], null, boton, 'Individual', c1) +
        tarjetaDia('Paso 2', ['🛡️', 'Blindajes por rama', 'Se repiten hasta que queden 2 sin blindaje.', '#FFD23F'], null, boton, 'Individual', c2) +
        tarjetaDia('Paso 3', ['💔', 'Duelo de eliminación', 'Los 2 sin blindaje, a 7 vidas. Cuenta para efectividad.', '#D5124F'], null, boton, 'Individual', c3);
    } else {
      tarjetas = ['H', 'M'].map(function (r) {
        const f = dato && dato.final[r], gan = function (i) { return f.circuitos.filter(function (c) { return c.gana === i; }).length; }, jug = f ? vivos(t, e, r) : [];
        const res = { estado: !f ? 'pendiente' : f.gana ? 'terminada' : f.circuitos.length ? 'curso' : 'pendiente', partes: f ? (f.gana ? [{ txt: '🏆 ' + nom(f.gana) }] : f.circuitos.length && jug.length === 2 ? [{ txt: nom(jug[0]) + ' ' + gan(jug[0]) + ' - ' + gan(jug[1]) + ' ' + nom(jug[1]) }] : []) : [] };
        return tarjetaDia(r === 'H' ? 'Campeón' : 'Campeona', ['🏆', r === 'H' ? 'Final hombres' : 'Final mujeres', 'El primero en ganar 3 circuitos, cada uno a 5 vidas.', '#FFD23F'], null, dato ? ir : '', 'Individual', res);
      }).join('');
    }
    const nota = !e ? '🔒 Se desbloquea al empezar la etapa: ya quedan 4 hombres y 4 mujeres.' : !dato ? 'Todavía no llegas a esta semana: primero termina la anterior.' : '';
    return atras + '<h2 class="aviso">🛡️ ETAPA INDIVIDUAL · ' + titulos[k] + '</h2>' + (nota ? '<div class="aviso">' + nota + '</div>' : '') +
      '<div class="dias etapa-dias" style="grid-template-columns:repeat(' + (k < 2 ? 3 : 2) + ',minmax(0,1fr))">' + tarjetas + '</div><div class="fila">' + ir + '</div><div class="aviso">La etapa se juega en su propia pantalla; aquí ves cómo va cada semana.</div>';
  }

  // Rama en riesgo automática: la que tiene más gente; empate: la contraria a la última que salió.
  // Una rama con 4 en total ya no peligra. Semana 1: hombres. Si la cambias a mano, se respeta.
  function ponerRiesgo(t, w, n) {
    if (w.repe || w.riesgoManual || w.nominados || Object.keys(w.juegos || {}).length) return;
    if (!w.riesgoAuto && (w.riesgo[0] || w.riesgo[1])) return;
    const previa = t.semanas[n - 2];   // solo cuando la semana anterior ya terminó
    if (previa && !(previa.repe ? previa.juegos['4-RH'] && previa.juegos['4-RM'] && previa.juegos['4-RH'].gana && previa.juegos['4-RM'].gana : previa.elim && previa.elim.fuera)) return;
    const gente = activos(t, w), de = function (r, k) { return gente.filter(function (p) { return p.rama === r && (k === undefined || p.equipo === k); }).length; };
    const libres = ['H', 'M'].filter(function (r) { return de(r) > 4; });
    const nuevo = [0, 1].map(function (k) {
      if (libres.length < 2) return libres[0] || null;
      if (n === 1) return 'H';
      const h = de('H', k), m = de('M', k);
      if (h !== m) return h > m ? 'H' : 'M';
      const salio = t.participantes.filter(function (p) { return p.equipo === k && (p.eliminado || p.antes) < n; }).sort(function (a, b) { return (b.eliminado || b.antes) - (a.eliminado || a.antes); })[0];
      return salio && salio.rama === 'H' ? 'M' : 'H';
    });
    if (nuevo[0] !== w.riesgo[0] || nuevo[1] !== w.riesgo[1]) { w.riesgo = nuevo; w.riesgoAuto = true; guardar(); }
  }

  function pintarCrono(id) {
    const t = datos.temporadas.find(function (x) { return x.id === id; });
    if (!t) return '<a class="atras" href="#/">← Inicio</a><div class="vacio">No encontré esa temporada.</div>';
    if (!t.semanas || !t.semanas.length) t.semanas = [{ eventos: SEMANA_BASE.slice(), riesgo: [null, null], habilitada: false }];
    const nReg = t.semanas.length, tope = nReg + (hayEtapa(t) ? 3 : 0);
    if (semanaSel >= tope) semanaSel = tope - 1;
    if (semanaSel >= nReg) return pintarCronoEtapa(t, semanaSel - nReg);
    const w = t.semanas[semanaSel], n = semanaSel + 1;
    ponerRiesgo(t, w, n);
    const zona = w.riesgo[0] !== null && w.riesgo[0] === w.riesgo[1];
    const semanas = filaSemanas(t);
    const riesgos = t.equipos.map(function (e, i) {
      const botones = [['H', 'Hombres'], ['M', 'Mujeres']].map(function (r) { return '<button class="' + (w.riesgo[i] === r[0] ? 'amarillo' : '') + '" data-accion="riesgo" data-eq="' + i + '" data-valor="' + r[0] + '">' + r[1] + '</button>'; }).join('');
      return '<span class="etiqueta" style="background:' + e.color + '">' + esc(e.nombre) + '</span>' + botones;
    }).join('<span class="sep"></span>');
    const aviso = zona ? '⚠️ ¡Zona de riesgo habilitada!' : (w.riesgo[0] !== null && w.riesgo[1] !== null ? 'Ramas distintas: no hay zona de riesgo' : 'Marca la rama en riesgo de cada equipo');
    const tipos = [];
    const dias = DIAS.map(function (dia, i) {
      const z = i === 0 && zona, e = infoEvento(z ? 'x' : w.eventos[i], n, z, w.riesgo[0]);
      let nota = e[2];
      if (i === 4 && w.eventos[4] === 'super2' && zona) nota = 'Primer equipo en llegar a 10. Con zona de riesgo no hay tercera supervivencia.';
      const tipo = rutaCerrada(t, w, i) || medallasCerradas(t, w, i, n) ? '' : tipoEvento(w.eventos[i], n, z);
      tipos.push(tipo);
      if (rutaCerrada(t, w, i)) return tarjetaDia(dia, DIA_CERRADO, null, '<button data-accion="cambiar" data-dia="' + i + '">Cambiar evento</button>', '', null);
      if (medallasCerradas(t, w, i, n)) return tarjetaDia(dia, DIA_SIN_MEDALLAS, null, '<button data-accion="cambiar" data-dia="' + i + '">Cambiar evento</button>', '', null);
      return tarjetaDia(dia, e, nota, z ? '' : '<button data-accion="cambiar" data-dia="' + i + '">Cambiar evento</button>', tipo, resultadoDia(t, w, n, i));
    }).join('') + tarjetaDia('Domingo', ['❤️', 'Duelo de eliminación', 'Entre 3 nominados a 5 vidas (en la etapa individual, 2 nominados a 7). No cuenta para efectividad.', '#D5124F'], null, '', 'Individual', domingoRes(t, w));
    tipos.push('Individual');
    const nEq = tipos.filter(function (x) { return x === 'Equipo'; }).length, nInd = tipos.filter(function (x) { return x === 'Individual'; }).length;
    const mezcla = '<div class="aviso ' + (nEq && nInd ? 'ok' : 'mal') + '">Esta semana: ' + nEq + ' de equipo y ' + nInd + ' individuales' + (nEq && nInd ? ' ✔ mezclada' : ' · falta mezclar equipo con individual') + '</div>';
    const gente = activos(t, w).sort(function (a, b) { return a.nombre.localeCompare(b.nombre); });
    const elegido = gente.find(function (p) { return p.id === w.golden; });
    const golden = n < 2 ? '<div class="aviso">La semana 1 no tiene Golden One. Aparece desde la semana 2.</div>' :
      '<div class="golden"><div class="corona">👑</div><div class="golden-centro"><span class="golden-tit">Golden One · Semana ' + n + '</span>' +
      '<span class="golden-nombre">' + (elegido ? esc(elegido.nombre) : 'Sin elegir') + '</span>' +
      '<span class="golden-nota">Inmune toda la semana, le toque o no riesgo en su equipo.</span></div>' +
      '<button class="dorado" data-accion="abrirGolden">' + (pickerAbierto ? 'Cerrar' : elegido ? 'Cambiar' : 'Elegir Golden One') + '</button>' +
      (elegido ? '<button class="peligro" data-accion="golden" data-valor="">Quitar</button>' : '') + '</div>' + sugerenciaGolden(t, n, w.golden) +
      (pickerAbierto ? '<div class="selector">' + gente.map(function (p) {
        return '<button class="ficha ' + (p.id === w.golden ? 'sel' : '') + '" style="border-color:' + t.equipos[p.equipo].color + '" data-accion="golden" data-valor="' + p.id + '">' + marca(p.rama) + esc(p.nombre) + '</button>';
      }).join('') + '</div>' : '');
    if (w.repe) return '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a><h1>CRONOGRAMA</h1><div class="fila">' + semanas + '<button data-accion="addSemana">+ Semana</button></div>' +
      '<div class="vacio">🔥 Semana ' + n + ': REPECHAJE, solo eliminados. Se juega en Competencias.</div><div class="fila"><button class="principal ' + (w.habilitada ? 'verde-fondo' : '') + '" data-accion="habilitar">' + (w.habilitada ? '✔ Semana ' + n + ' habilitada' : '▶ Habilitar semana ' + n) + '</button>' +
      (Object.keys(w.juegos).length ? '' : '<button class="peligro" data-accion="quitarrepe">Quitar repechaje</button>') + '</div>';
    return '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a><h1>CRONOGRAMA</h1>' +
      '<div class="fila">' + semanas + '<button data-accion="addSemana">+ Semana</button></div>' +
      golden + '<div class="fila riesgo"><b class="amarillo-txt">¿Quién corre riesgo?</b>' + riesgos + '<b>' + aviso + '</b></div>' +
      mezcla + '<div class="dias" style="grid-template-columns:repeat(7,minmax(0,1fr))">' + conSabado(dias, t, w) + '</div>' + (puedeRepechaje(t, w) ? '<div class="fila"><button class="dorado" data-accion="repechaje">🔥 Hacer repechaje esta semana</button></div>' : '') +
      '<div class="fila"><button class="principal ' + (w.habilitada ? 'verde-fondo' : '') + '" data-accion="habilitar">' + (w.habilitada ? '✔ Semana ' + n + ' habilitada' : '▶ Habilitar semana ' + n) + '</button>' +
      '<button class="peligro" data-accion="delSemana">Borrar última semana</button></div>' +
      '<div class="aviso">Al habilitar una semana, solo sus eventos estarán disponibles para jugar.</div>';
  }

  // Resultado de un día: terminada / en curso / por jugar, con lo que se ganó
  function resultadoDia(t, w, n, i) {
    if (rutaCerrada(t, w, i) || medallasCerradas(t, w, i, n)) return null;
    const c = t.equipos, partes = []; let falta = false;
    const ram = function (r) { return r === 'H' ? '🏃‍♂️ ' : '🏃‍♀️ '; };
    const nm = function (id) { return esc(persona(t, id).nombre); };
    const zona = i === 0 && hayZona(w), mi = modoDia(w, i, n);
    if (w.eventos[i] === 'libre' && !zona) return null;
    if (esTokenDia(t, w, i)) {
      ['H', 'M'].forEach(function (r) {
        const a = aspirantes(t, r), j = w.juegos && w.juegos[i + '-tk' + r];
        if (a.lista.length === 1) partes.push({ txt: ram(r) + '🛡️ ' + nm(a.lista[0].id) });
        else if (j && j.ganador) partes.push({ txt: ram(r) + '🛡️ ' + nm(j.ganador) });
        else falta = true;
      });
    } else if (esRutaEq(w, i, n)) {
      ['H', 'M'].forEach(function (r) {
        const j = juegoRuta(w, i, r, false);
        if (j && j.ganador !== null) { const p = puntos(j, [0, 0]); partes.push({ txt: ram(r) + esc(c[j.ganador].nombre.toUpperCase()) + ' ' + Math.max(p[0], p[1]) + '-' + Math.min(p[0], p[1]), color: c[j.ganador].color }); }
        else falta = true;
      });
    } else if (mi) {
      const ramas = ramasDe(mi, w, t);
      ramas.forEach(function (r) {
        const st = estadoInd(w, i, r, false), res = st && resultadoInd(t, mi, r, st);
        if (res) partes.push({ txt: (ramas.length > 1 ? ram(r) + '<br>' : '') + esc(res).split(' · ').join('<br>') }); else falta = true;
      });
    } else if (JUGABLES.indexOf(w.eventos[i]) >= 0) {
      const j = w.juegos && w.juegos[i];
      if (j && j.ganador !== null) { const p = puntos(j, iniciales(w, i)); partes.push({ txt: '🏆 ' + esc(c[j.ganador].nombre.toUpperCase()) + ' ' + Math.max(p[0], p[1]) + '-' + Math.min(p[0], p[1]), color: c[j.ganador].color }); }
      else falta = true;
    } else return null;
    const empezo = partes.length > 0 || Object.keys(w.juegos || {}).some(function (k) { return String(k).split('-')[0] === String(i); });
    return { estado: partes.length && !falta ? 'terminada' : empezo ? 'curso' : 'pendiente', partes: partes };
  }

  function tarjetaDia(dia, e, nota, boton, tipo, res) {
    const estado = res ? res.estado : '';
    const cinta = res ? '<div class="cinta-dia ' + estado + '">' + (estado === 'terminada' ? '✔ TERMINADA' : estado === 'curso' ? '⏳ EN CURSO' : 'POR JUGAR') + '</div>' : '';
    const cuerpo = res && res.partes.length ? '<div class="resultados">' + res.partes.map(function (p) { return '<div class="res-dia" style="' + (p.color ? 'background:' + p.color : '') + '"><span>' + p.txt + '</span></div>'; }).join('') + '</div>' : '<p>' + (nota === null ? e[2] : nota) + '</p>';
    return '<div class="dia' + (estado ? ' dia-' + estado : '') + '" style="border-color:' + (estado === 'pendiente' ? '#44445F' : e[3]) + ';box-shadow:0 0 22px ' + (estado === 'pendiente' ? 'transparent' : e[3] + '66') + '">' + cinta + '<div class="titulo">' + dia + '</div><div class="icono">' + e[0] + '</div>' +
      '<div class="titulo" style="color:' + e[3] + '">' + e[1] + '</div>' + (tipo ? '<span class="tipo ' + (tipo === 'Equipo' ? 'tipo-eq' : 'tipo-ind') + '">' + tipo + '</span>' : '') + cuerpo + boton + '</div>';
  }
  function conSabado(dias, t, w) {
    const i = dias.lastIndexOf('<div class="dia');
    const sab = tarjetaDia('Sábado', infoEvento('sabado'), null, '<span class="proximo">Se juega en Competencias</span>', 'Equipo', w.juegos && w.juegos[5] ? estadoSabado(t, w) : null);
    return dias.slice(0, i) + sab + dias.slice(i);
  }
  function estadoSabado(t, w) {
    const j = w.juegos && w.juegos[5];
    if (!j) return { estado: 'pendiente', partes: [] };
    if (j.ganador === null) return { estado: 'curso', partes: [] };
    const p = puntos(j, [0, 0]), c = t.equipos[j.ganador];
    return { estado: j.premio ? 'terminada' : 'curso', partes: [{ txt: '🏆 ' + esc(c.nombre.toUpperCase()) + ' ' + Math.max(p[0], p[1]) + '-' + Math.min(p[0], p[1]), color: c.color }].concat(j.premio ? [{ txt: '❤️ +1 ' + esc(persona(t, j.premio).nombre) }] : []) };
  }
  function domingoRes(t, w) {
    if (w.elim && w.elim.fuera) return { estado: 'terminada', partes: [{ txt: '💔 ' + esc(persona(t, w.elim.fuera).nombre) + ' eliminado' }] };
    return { estado: w.nominados ? 'curso' : 'pendiente', partes: [] };
  }

  // ---------- competencias ----------
  const JUGABLES = ['ventaja', 'super1', 'super2']; // por ahora: duelos por equipos a 10 (rondas 1 y 2)
  const MARCA_META = 10;
  // ===== Repechaje: semana solo con eliminados =====
  const TANDAS = ['0-R', '1-R', '2-RH', '2-RM', '3-RH', '3-RM', '4-RH', '4-RM'];
  function puedeRepechaje(t, w) {
    const f = t.participantes.filter(function (p) { return p.eliminado; });
    return !w.repe && !Object.keys(w.juegos || {}).length && !w.nominados && ['H', 'M'].every(function (r) { return f.filter(function (p) { return p.rama === r; }).length >= 4; });
  }
  function gana(w, k) { const j = w.juegos[k]; return j ? j.gana : null; }
  // quiénes entran en cada tanda (null = todavía no se puede jugar)
  function idsTanda(t, w, k) {
    if (w.juegos[k]) return w.juegos[k].ids;
    const i = TANDAS.indexOf(k), dia = Number(k[0]), rama = k.slice(3);
    if (TANDAS.slice(0, i).some(function (x) { return Number(x[0]) < dia && !gana(w, x); })) return null;
    const pases = TANDAS.slice(0, 6).map(function (x) { return gana(w, x); });
    if (dia === 4) return pases.filter(function (id) { return id && persona(t, id).rama === rama; });
    const ya = gana(w, '0-R');
    return t.participantes.filter(function (p) { return p.eliminado && pases.indexOf(p.id) < 0 && (dia === 0 || (dia === 1 ? p.rama !== persona(t, ya).rama : p.rama === rama)); }).map(function (p) { return p.id; });
  }
  function accionRepe(accion, k, id) {
    const t = temporadaActual(), w = semanaHabilitada(t), ids = idsTanda(t, w, k), max = k[0] === '4' ? 5 : 2;
    const j = w.juegos[k] || (w.juegos[k] = { ids: ids, vidas: {}, reg: [], duel: [], turno: 0, gana: null });
    ids.forEach(function (i) { if (j.vidas[i] === undefined) j.vidas[i] = max; });
    const vivos = function () { return j.ids.filter(function (i) { return j.vidas[i] > 0; }); };
    if (accion === 'repe-sortear') {
      const l = vivos();
      if (max === 5) {   // final: 1v2, 2v3, 3v1
        let par;
        do { const n = j.turno++ % 3; par = [j.ids[n], j.ids[(n + 1) % 3]]; } while (par.some(function (i) { return j.vidas[i] <= 0; }));
        j.duel = par;
      } else {   // todos contra todos: primero los que menos han corrido
        const corridos = function (i) { return j.reg.filter(function (x) { return x.indexOf(i) >= 0; }).length; };
        j.duel = l.map(function (i) { return [corridos(i) + Math.random(), i]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 2).map(function (x) { return x[1]; });
      }
    } else if (accion === 'repe-ganar') {
      const pierde = j.duel[0] === id ? j.duel[1] : j.duel[0];
      j.vidas[pierde]--; j.reg.push([id, pierde]); j.duel = [];
      if (vivos().length === 1) {
        j.gana = vivos()[0];
        if (max === 5) { const p = persona(t, j.gana); p.antes = p.eliminado; p.regreso = t.semanas.indexOf(w) + 1; delete p.eliminado; }
      }
    } else if (accion === 'repe-deshacer' && j.reg.length) {
      if (max === 5 && j.gana) { const p = persona(t, j.gana); p.eliminado = p.antes; delete p.antes; delete p.regreso; }
      j.vidas[j.reg.pop()[1]]++; j.gana = null; j.duel = [];
    }
    guardar();
  }
  // Repechaje: primero las tarjetas de los 5 días; al entrar, un solo juego en grande
  let repeDia = null, repeK = null;
  window.addEventListener('hashchange', function () { repeDia = null; repeK = null; });
  function pintarRepe(t, w) {
    const nom = function (i) { return esc(persona(t, i).nombre); };
    const boton = function (a, k, texto, id, clase) { return '<button class="' + (clase || '') + '" data-accion="' + a + '" data-k="' + k + '" data-id="' + (id || '') + '">' + texto + '</button>'; };
    const DIAS_R = [['🔀', 'Mixto', '#3DF5FF'], ['🎯', 'El otro género', '#C77DFF'], ['👥', 'Ambos', '#7CF29C'], ['👥', 'Ambos', '#FF9F43'], ['🏆', 'Gran final', '#FFD23F']];
    const tandas = function (d) { return TANDAS.filter(function (k) { return Number(k[0]) === d; }); };
    const lista = function (d) { return tandas(d).every(function (k) { return gana(w, k); }); };
    const titulo = function (d) { return d === 4 ? 'Gran final' : 'Día ' + (d + 1); };
    const atras = '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a><h1>🔥 REPECHAJE</h1>';
    if (repeDia === null) {
      return atras + '<div class="dias" style="grid-template-columns:repeat(5,minmax(0,1fr))">' + DIAS_R.map(function (e, d) {
        const abierto = !!idsTanda(t, w, tandas(d)[0]), empezado = tandas(d).some(function (k) { return w.juegos[k]; });
        const partes = tandas(d).filter(function (k) { return gana(w, k); }).map(function (k) { const p = persona(t, gana(w, k)); return { txt: (d === 4 ? '🔙 ' : '🎟️ ') + esc(p.nombre), color: t.equipos[p.equipo].color }; });
        return tarjetaDia(titulo(d), [e[0], e[1], d === 4 ? 'Regresan 1 hombre y 1 mujer.' : 'Todos contra todos, a 2 vidas.', e[2]], null,
          abierto ? '<button class="principal" data-accion="verdia" data-id="' + d + '">' + (lista(d) ? '👁️ Ver' : empezado ? 'Continuar' : 'Jugar') + '</button>' : '<span class="proximo">🔒 Bloqueado</span>',
          'Individual', { estado: lista(d) ? 'terminada' : empezado ? 'curso' : 'pendiente', partes: partes });
      }).join('') + '</div>';
    }
    const ks = tandas(repeDia);
    const k = ks.indexOf(repeK) >= 0 ? repeK : ks.find(function (x) { return !gana(w, x); }) || ks[0];
    const j = w.juegos[k], ids = idsTanda(t, w, k) || [], max = repeDia === 4 ? 5 : 2;
    const vidas = function (i) { return j && j.vidas[i] !== undefined ? j.vidas[i] : max; };
    let h = atras + '<div class="fila"><button data-accion="verdia" data-id="">← Los 5 días</button><h2>' + titulo(repeDia) + '</h2>' +
      (ks.length > 1 ? ks.map(function (x) { return boton('vertanda', x, x.slice(-1) === 'H' ? '🏃‍♂️ Hombres' : '🏃‍♀️ Mujeres', '', x === k ? 'activo' : ''); }).join('') : '') + '</div>';
    if (j && j.gana) h += '<div class="victoria">' + (repeDia === 4 ? '🔙 Regresa ' : '🎟️ Pase para ') + nom(j.gana) + '</div>';
    else if (j && j.duel.length) h += '<div style="display:grid;grid-template-columns:1fr auto 1fr;gap:18px;align-items:center">' + j.duel.map(function (i) {
      return boton('repe-ganar', k, avatar(t, persona(t, i), true) + '<span style="margin-left:12px;font-size:28px">' + nom(i) + '</span>', i, 'lado').replace('<button ', '<button style="min-height:120px;border-color:' + t.equipos[persona(t, i).equipo].color + '" ');
    }).join('<b class="titulo" style="font-size:32px">VS</b>') + '</div><div class="aviso">Toca al ganador</div>';
    else h += '<div class="reel"><span id="repe-reel">❔</span>VS<span id="repe-reel2">❔</span></div><div class="fila">' + boton('repe-sortear', k, '🎰 Sortear duelo', '', 'principal') + '</div>';
    h += '<div class="cartas">' + ids.map(function (i) {
      const p = persona(t, i), v = vidas(i);
      return '<div class="carta" style="border-color:' + (v ? t.equipos[p.equipo].color : '#55556E') + (v ? '' : ';opacity:.45;filter:grayscale(1)') + '">' + avatar(t, p) + '<b>' + nom(i) + '</b><span class="vidas">' + '♥ '.repeat(v) + '</span><span>' + (v ? (j && j.gana === i ? '🎟️ Ganó' : 'En competencia') : '✖ Eliminado') + '</span></div>';
    }).join('') + '</div>';
    return h + (j && j.reg.length ? '<div class="fila">' + boton('repe-deshacer', k, '↩ Deshacer') + '</div>' : '');
  }
  function girarRepe(k) {
    if (girando) return;
    const t = temporadaActual(), w = semanaHabilitada(t), j = w.juegos[k];
    const l = idsTanda(t, w, k).filter(function (i) { return !j || j.vidas[i] !== 0; });
    let n = 0;
    girando = setInterval(function () {
      ['repe-reel', 'repe-reel2'].forEach(function (id, x) { const el = document.getElementById(id); if (el) el.textContent = persona(t, l[(n + x) % l.length]).nombre; });
      if (++n < 14) return;
      clearInterval(girando); girando = null;
      accionRepe('repe-sortear', k); pintar();
    }, 90);
  }

  function semanaHabilitada(t) { return (t.semanas || []).find(function (w) { return w.habilitada; }); }
  function persona(t, id) { return t.participantes.find(function (p) { return p.id === id; }) || { nombre: '?', rama: 'H', equipo: 0 }; }
  function hayZona(w) { return w.riesgo[0] !== null && w.riesgo[0] === w.riesgo[1]; }

  // Puntos con los que empieza el juego: la supervivencia arranca con 2 para el ganador de la ventaja
  function iniciales(w, dia) {
    const p = [0, 0];
    const va = w.eventos[0] === 'ventaja' && !hayZona(w) ? 0 : w.eventos[1] === 'ventaja' ? 1 : null;   // la ventaja puede ir lunes o martes
    const v = va !== null && w.juegos && w.juegos[va];
    if (dia !== 0 && dia !== 5 && dia !== va && v && v.ganador !== null) p[v.ganador] = 2;
    const c = cofreDe(w);
    if (dia !== 0 && dia !== 5) premiosDelCofre(c).forEach(function (x) { if (x.p === 'puntos') p[persona(temporadaActual(), x.de).equipo] = 2; });
    return p;
  }
  function puntos(j, ini) {
    const p = ini.slice();
    j.rondas.forEach(function (r) { r.duelos.forEach(function (d) { if (d.ganador !== null) p[d.ganador] += 1; }); });
    return p;
  }

  // Sortea una ronda: todos juegan una vez; tienen prioridad quienes menos han jugado
  function armarRonda(t, j, nReg) {
    const jugo = {};
    j.rondas.forEach(function (r) { r.duelos.forEach(function (d) { jugo[d.a] = (jugo[d.a] || 0) + 1; jugo[d.b] = (jugo[d.b] || 0) + 1; }); });
    const veces2 = {};
    j.rondas.forEach(function (r) { r.duelos.forEach(function (d) { if (!Array.isArray(d.a)) { const k = [d.a, d.b].sort().join('|'); veces2[k] = (veces2[k] || 0) + 1; } }); });
    const mezcla = function (a) { return a.map(function (x) { return [Math.random(), x]; }).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; }); };
    const orden = function (l) { return mezcla(l).sort(function (x, y) { return (jugo[x.id] || 0) - (jugo[y.id] || 0); }); };
    const porRama = {};
    ['H', 'M'].forEach(function (r) {
      const a = orden(t.participantes.filter(function (p) { return p.rama === r && p.equipo === 0; }));
      const b = orden(t.participantes.filter(function (p) { return p.rama === r && p.equipo === 1; }));
      let k = Math.min(a.length, b.length); if (nReg >= 1) k = Math.min(k, 3);   // la ronda 2 lleva 3 duelos de hombres y 3 de mujeres
      const sa = mezcla(a.slice(0, k)), sb0 = b.slice(0, k);
      // cuántas veces ya se enfrentó cada pareja en este juego: se busca el emparejamiento con menos repetidos
      const antes = function (x, y) { return veces2[[x, y].sort().join('|')] || 0; };
      let mejor = null, costo = Infinity;
      for (let intento = 0; intento < 400 && costo > 0; intento++) {
        const sb = mezcla(sb0);
        const c = sa.reduce(function (t, p, i) { return t + antes(p.id, sb[i].id); }, 0);
        if (c < costo) { costo = c; mejor = sb; }
      }
      porRama[r] = sa.map(function (p, i) { return { a: p.id, b: mejor[i].id, rama: r, ganador: null }; });
    });
    const duelos = []; // se alternan: hombres, mujeres, hombres...
    for (let i = 0; i < Math.max(porRama.H.length, porRama.M.length); i++) { if (porRama.H[i]) duelos.push(porRama.H[i]); if (porRama.M[i]) duelos.push(porRama.M[i]); }
    const abrio = {};
    ((temporadaActual() || {}).semanas || []).forEach(function (w) { Object.values(w.juegos || {}).forEach(function (g) { (g.rondas || []).forEach(function (r) {
      const d = r.duelos[0]; if (d && !Array.isArray(d.a)) { abrio[d.a] = (abrio[d.a] || 0) + 1; abrio[d.b] = (abrio[d.b] || 0) + 1; } }); }); });
    const peso = function (d) { return (abrio[d.a] || 0) + (abrio[d.b] || 0); };
    const menor = Math.min.apply(null, duelos.map(peso)), opciones = duelos.filter(function (d) { return peso(d) === menor; });
    const primero = opciones[Math.floor(Math.random() * opciones.length)];
    if (primero) {   // va primero y se sigue alternando hombres y mujeres
      const mia = [primero].concat(porRama[primero.rama].filter(function (d) { return d !== primero; })), otra = porRama[primero.rama === 'H' ? 'M' : 'H'];
      duelos.length = 0;
      for (let i = 0; i < Math.max(mia.length, otra.length); i++) { if (mia[i]) duelos.push(mia[i]); if (otra[i]) duelos.push(otra[i]); }
    }
    return { duelos: duelos };
  }

  // ----- sábado: Ventaja del domingo -----
  // Por equipo y rama: 2 de menor % global y 2 de menor % semanal (sin repetir). Si son 4 o menos, juegan todos.
  function elegidosSabado(t, w) {
    const sin = function (s) { const j = Object.assign({}, s.juegos); delete j[5]; return { juegos: j }; };
    const hasta = t.semanas.slice(0, t.semanas.indexOf(w) + 1).map(sin), g = marcas(hasta), se = marcas([sin(w)]), ids = [];
    const orden = function (m) { const v = function (p) { const e = efec(m, p.id); return e === null ? 101 : e; }; return function (a, b) { return v(a) - v(b) || a.nombre.localeCompare(b.nombre); }; };
    const empates = [];
    // toma los n más bajos; si hay empate justo en el corte, los lugares que faltan los eliges tú
    function corte(lista, m, n, titulo) {
      const tag = 'sab|' + (m === g ? 'g|' : 's|');
      const v = function (p) { const e = efec(m, p.id); return e === null ? 101 : e; };
      const l = lista.slice().sort(orden(m));
      if (l.length <= n || v(l[n]) !== v(l[n - 1])) return l.slice(0, n);
      const fijos = l.filter(function (p) { return v(p) < v(l[n - 1]); }), cand = l.filter(function (p) { return v(p) === v(l[n - 1]); }), faltan = n - fijos.length;
      const marc = cand.filter(function (p) { return seleccion[tag + p.id]; }), sel = marc.slice(0, faltan);
      empates.push({ tag: tag, titulo: titulo, cand: cand, faltan: faltan, listo: marc.length === faltan });
      return fijos.concat(sel);
    }
    [0, 1].forEach(function (k) { ['H', 'M'].forEach(function (r) {
      const todos = activos(t, w).filter(function (p) { return p.equipo === k && p.rama === r; });
      if (todos.length <= 4) { todos.forEach(function (p) { ids.push(p.id); }); return; }
      const nom = t.equipos[k].nombre + ' · ' + (r === 'H' ? 'hombres' : 'mujeres'), antes = empates.length;
      const peores = corte(todos, g, 2, nom + ' · global');
      if (empates.length > antes && !empates[empates.length - 1].listo) { peores.forEach(function (p) { ids.push(p.id); }); return; }
      peores.concat(corte(todos.filter(function (p) { return peores.indexOf(p) < 0; }), se, 2, nom + ' · semana')).forEach(function (p) { ids.push(p.id); });
    }); });
    return { ids: ids, empates: empates };
  }
  function panelEmpates(t, w) {
    return elegidosSabado(t, w).empates.map(function (e) {
      return '<div class="aviso">⚖️ Empate en ' + esc(e.titulo) + ': elige ' + e.faltan + '</div><div class="fila">' + e.cand.map(function (p) {
        return '<button class="ficha' + (seleccion[e.tag + p.id] ? ' sel' : '') + '" data-accion="sabtoggle" data-valor="' + e.tag + p.id + '">' + esc(p.nombre) + '</button>'; }).join('') + '</div>';
    }).join('');
  }
  function juegan(t, j) { return activos(t, semanaHabilitada(t)).filter(function (p) { return (!j.ids || j.ids.indexOf(p.id) >= 0) && p.id !== j.banca; }); }
  function premioSabado(t, w) {
    const j = w.juegos && w.juegos[5];
    if (!j || j.ganador === null) return '';
    if (w.elim.reg.length && !j.premio) return '<div class="aviso">La eliminación ya empezó: el premio ya no se puede entregar.</div>';
    const propios = w.nominados.filter(function (i) { return persona(t, i).equipo === j.ganador; });
    const l = propios.length ? propios : w.nominados;
    return '<div class="aviso">❤️ ' + (propios.length ? 'Elige cuál de tus nominados recibe la vida extra' : 'No tienes nominados: regala la vida extra a un rival') + '</div><div class="fila">' +
      l.map(function (i) { return '<button class="' + (j.premio === i ? 'dorado' : '') + '" data-accion="premiosab" data-id="' + i + '"' + (w.elim.reg.length ? ' disabled' : '') + '>' + (j.premio === i ? '❤️ +1 ' : '') + esc(persona(t, i).nombre) + '</button>'; }).join('') + '</div>';
  }
  // Las vidas iniciales del domingo salen del premio (se ajustan solas si se reinicia el sábado)
  function vidasSabado(w) {
    const e = w.elim, j = w.juegos && w.juegos[5];
    if (e.reg.length || e.usos.length) return;
    w.nominados.forEach(function (i) { const de = function (tipo, campo) { return delCofre(w, tipo).filter(function (x) { return x[campo] === i; }).length; };
      e.vidas[i] = 5 + (j && j.ganador !== null && j.premio === i ? 1 : 0) + de('vida', 'de') - de('golpe', 'a'); });
  }

  function juegoActual(t, dia) {
    const w = semanaHabilitada(t);
    if (!w.juegos) w.juegos = {};
    if (!w.juegos[dia]) w.juegos[dia] = { rondas: [], ganador: null };
    return w.juegos[dia];
  }

  function iniciarSorteo(dia, alTerminar, rama) {
    if (girando) return;
    const t = temporadaActual(), nombres = activos(t, semanaHabilitada(t)).filter(function (p) { return !rama || p.rama === rama; }).map(function (p) { return p.nombre; });
    girandoDia = dia; let n = 0; pintar();
    girando = setInterval(function () {
      n++;
      const a = document.getElementById('reelA'), b = document.getElementById('reelB');
      if (a && b) { tono(300 + n * 15, 0, 0.05); a.textContent = nombres[Math.floor(Math.random() * nombres.length)]; b.textContent = nombres[Math.floor(Math.random() * nombres.length)]; }
      if (n >= 15) {
        clearInterval(girando); girando = null; girandoDia = null;
        alTerminar(t); guardar(); pintar();
      }
    }, 80);
  }

  function ganar(dia, r, d, lado) {
    const t = temporadaActual(), w = semanaHabilitada(t), j = juegoActual(t, dia), duelo = j.rondas[r].duelos[d];
    if (duelo.ganador === null && j.ganador !== null) return;   // el juego ya terminó
    const antes = puntos(j, iniciales(w, dia));
    if (duelo.ganador === null && antes[0] === 9 && antes[1] === 9 && !Array.isArray(duelo.a)) return;   // en 9-9 solo se juega el relevo
    duelo.ganador = duelo.ganador === lado ? null : lado;
    const p = puntos(j, iniciales(w, dia));
    j.ganador = p[0] >= MARCA_META ? 0 : p[1] >= MARCA_META ? 1 : null;
    if (j.premio && j.ganador === null) delete j.premio;
    guardar();
  }

  // ----- competencias individuales: zona de riesgo, ruta, medallas y transferible -----
  const VIDAS = { zona: 1, ruta: 2, medalla: 2, trans: 2 };
  // ¿Qué competencia individual es el día? (null si es otra cosa)
  function modoDia(w, dia, n) {
    if (dia === 0 && hayZona(w)) return 'zona';
    const k = w.eventos[dia], cuarta = n % 4 === 0;
    if (k === 'boveda' || k === 'cofre') return 'trans';
    if (k === 'ruta' && !cuarta) return 'ruta';
    if (k === 'medalla') return cuarta ? 'trans' : 'medalla';
    return null;
  }
  // Con blindados, la rama que ya tiene solo 4 (los de la etapa individual) deja de jugar medallas
  function ramasMedalla(t, w) {
    if (!blindados(t, w).length) return ['H', 'M'];
    return ['H', 'M'].filter(function (r) { return activos(t, w).filter(function (p) { return p.rama === r; }).length > 4; });
  }
  function ramasDe(modo, w, t) {
    if (modo === 'zona') return [w.riesgo[0]];
    if (modo === 'trans') return t && !/boveda|cofre/.test(w.eventos[0] + w.eventos[1]) && !ramasMedalla(t, w).length ? [] : ['T'];
    if (modo === 'medalla' && t) return ramasMedalla(t, w);
    return ['H', 'M'];
  }
  // El día de medallas se cierra por completo cuando ninguna rama puede jugarlo
  function medallasCerradas(t, w, dia, n) {
    const m = modoDia(w, dia, n);
    if ((m !== 'medalla' && m !== 'trans') || ramasMedalla(t, w).length) return false;
    return !Object.keys(w.juegos || {}).some(function (k) { return String(k).split('-')[0] === String(dia); });
  }
  const DIA_SIN_MEDALLAS = ['🔒', 'Sin medallas', 'Ya quedan solo 4 por rama: la etapa individual decide.', '#6B7280'];
  function estadoInd(w, dia, rama, crear) {
    if (!w.juegos) w.juegos = {};
    const k = dia + '-' + rama;
    if (!w.juegos[k] && crear) w.juegos[k] = { lv: {}, safe: [], duel: [], pl: [], q: [], next: null, sl: [], st: '', champ: null, br: null };
    if (w.juegos[k] && dia < 2 && w.eventos[dia] === 'boveda') w.juegos[k].boveda = true;
    if (w.juegos[k] && dia < 2 && w.eventos[dia] === 'cofre') w.juegos[k].cofre = true;
    return w.juegos[k];
  }
  function idsInd(t, w, modo, rama) { return activos(t, w).filter(function (p) { return (modo === 'trans' || p.rama === rama) && !(modo === 'zona' && p.id === w.golden); }).map(function (p) { return p.id; }); }
  function vidaInd(s, modo, id) { return s.lv[id] === undefined ? VIDAS[modo] : s.lv[id]; }
  function mezcla(a) { return a.map(function (x) { return [Math.random(), x]; }).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; }); }

  // Resultado de la competencia, o '' si sigue en juego
  // Quiénes jugaron esta competencia: sirve para no contar a quien entró después a la temporada
  function jugadoresInd(t, w, modo, rama, s) {
    if (s.ids) return s.ids;
    const v = {};
    (s.reg || []).forEach(function (d) { v[d[0]] = 1; v[d[1]] = 1; });
    (s.safe || []).forEach(function (i) { v[i] = 1; });
    Object.keys(s.lv || {}).forEach(function (i) { v[i] = 1; });
    (s.duel || []).forEach(function (i) { v[i] = 1; });
    const l = Object.keys(v).filter(function (id) { return t.participantes.some(function (p) { return p.id === id; }); });
    return l.length ? l : idsInd(t, w, modo, rama);
  }

  function resultadoInd(t, modo, rama, s) {
    const w = t.semanas.find(function (x) { return Object.values(x.juegos || {}).indexOf(s) >= 0; }) || semanaHabilitada(t);   // la semana del juego, aunque no esté habilitada
    const ids = jugadoresInd(t, w, modo, rama, s), nom = function (i) { return persona(t, i).nombre; };
    if (modo === 'zona') { const libres = ids.filter(function (i) { return s.safe.indexOf(i) < 0; }); return libres.length === 1 ? '❗ NOMINADO: ' + nom(libres[0]) : ''; }
    if (modo === 'ruta') { const v = ids.filter(function (i) { return vidaInd(s, modo, i) > 0; }); return v.length === 1 ? '⚡ Token para ' + nom(v[0]) : ''; }
    if (!s.champ) return '';
    if (s.cofre) return '🎁 ' + nom(s.champ[0]) + (s.premio ? ' · ' + PREMIOS_COFRE[s.premio] : ' abre el cofre');
    if (s.boveda) return '🔓 ' + nom(s.champ[0]) + (s.robo ? ' · +1 ' + s.robo.tipo : ' abre la bóveda');
    return modo === 'trans' ? '🌟 Transferible para ' + nom(s.champ[0]) : '🥇 ' + nom(s.champ[0]) + ' · 🥈 ' + nom(s.champ[1]) + ' · 🥉 ' + nom(s.br);
  }

  function sortearInd(t, dia, rama) {
    const w = semanaHabilitada(t), n = t.semanas.indexOf(w) + 1, modo = modoDia(w, dia, n), s = estadoInd(w, dia, rama, true);
    if (resultadoInd(t, modo, rama, s) || s.duel.length) return;
    const ids = s.ids || idsInd(t, w, modo, rama);
    if (!s.ids) s.ids = ids.slice();   // se guarda quiénes empezaron esta competencia
    if (modo === 'medalla' || modo === 'trans') {       // torneo: los mismos 2 siguen hasta que uno se queda sin vidas
      if (!s.q.length) {
        if (s.st === 'semi' && modo === 'medalla') { s.st = 'bronce'; s.q = [s.sl]; }
        else if (s.st === 'semi' || s.st === 'bronce') { s.st = 'final'; s.q = [s.next]; }
        else {   // quien no tiene pareja pasa directo, hasta quedar 4
          const o = mezcla(s.next || ids), semi = o.length <= 4, k = semi ? 2 : Math.min(Math.floor(o.length / 2), o.length - 4);
          s.st = semi ? 'semi' : 'prev'; s.q = []; for (let i = 0; i < k; i++) s.q.push([o[2 * i], o[2 * i + 1]]);
          s.next = o.slice(2 * k); s.sl = s.st === 'semi' ? [] : s.sl;
        }
      }
      const prev = (s.reg || []).slice(-1)[0] || [];
      const libre = s.q.findIndex(function (d) { return d.every(function (i) { return prev.indexOf(i) < 0; }); });
      s.duel = s.q.splice(libre < 0 ? 0 : libre, 1)[0]; s.lv = {};
      return;
    }
    const base = modo === 'zona' ? ids.filter(function (i) { return s.safe.indexOf(i) < 0; }) : ids.filter(function (i) { return vidaInd(s, modo, i) > 0; });
    const todos = []; base.forEach(function (a, x) { base.slice(x + 1).forEach(function (b) { todos.push([a, b]); }); });
    // ruta y zona: 1) que no repita quien acaba de correr, 2) primero los que llevan menos carreras, 3) parejas sin repetir
    const key = function (p) { return p.slice().sort().join('|'); };
    const ultimo = (s.reg || []).slice(-1)[0] || [];
    const corridas = function (i) { return (s.reg || []).filter(function (x) { return x.indexOf(i) >= 0; }).length; };
    const nota = function (p) {
      const x = corridas(p[0]), y = corridas(p[1]);
      return (ultimo.indexOf(p[0]) >= 0) * 1e6 + (ultimo.indexOf(p[1]) >= 0) * 1e6 + Math.max(x, y) * 1e4 + (x + y) * 100 + s.pl.filter(function (k) { return k === key(p); }).length;
    };
    const min = Math.min.apply(null, todos.map(nota));
    const mejores = todos.filter(function (p) { return nota(p) === min; });
    s.duel = mejores[Math.floor(Math.random() * mejores.length)].slice(); s.pl = s.pl.concat([key(s.duel)]);
    if (Math.random() < 0.5) s.duel.reverse();
  }

  function ganarInd(dia, rama, ganador) {
    const t = temporadaActual(), w = semanaHabilitada(t), n = t.semanas.indexOf(w) + 1, modo = modoDia(w, dia, n), s = estadoInd(w, dia, rama, false);
    if (!s || s.duel.indexOf(ganador) < 0) return;
    const perdedor = s.duel[0] === ganador ? s.duel[1] : s.duel[0];
    recordarInd(s);
    if (!s.reg) s.reg = [];
    s.reg.push([ganador, perdedor]);   // cada duelo queda anotado: [ganador, perdedor]
    if (modo === 'zona') { s.safe.push(ganador); s.duel = []; guardar(); return; }
    s.lv[perdedor] = vidaInd(s, modo, perdedor) - 1;
    if (modo === 'ruta') { s.duel = []; guardar(); return; }
    if (s.lv[perdedor] > 0) { guardar(); return; }
    if (s.st === 'prev' || s.st === 'semi') s.next = (s.next || []).concat([ganador]);
    if (s.st === 'semi') s.sl = s.sl.concat([perdedor]);
    if (s.st === 'bronce') s.br = ganador;
    if (s.st === 'final') s.champ = [ganador, perdedor];
    s.duel = []; s.lv = {}; guardar();
  }

  // ----- ruta por equipos (cada 4 semanas): hombres y mujeres por separado, a 10, solo sorteo -----
  function esRutaEq(w, dia, n) { return w.eventos[dia] === 'ruta' && n % 4 === 0 && !(dia === 0 && hayZona(w)); }
  function juegoRuta(w, dia, rama, crear) {
    if (!w.juegos) w.juegos = {};
    const k = dia + '-eq' + rama;
    if (!w.juegos[k] && crear) w.juegos[k] = { rondas: [], ganador: null };
    return w.juegos[k];
  }

  // Cada ronda: todos los de la rama pasan una vez
  function sortearRuta(t, dia, rama) {
    const j = juegoRuta(semanaHabilitada(t), dia, rama, true);
    if (j.ganador !== null || j.rondas.some(function (r) { return r.duelos.some(function (d) { return d.ganador === null; }); })) return;
    const ronda = armarRonda({ participantes: activos(t, semanaHabilitada(t)).filter(function (p) { return p.rama === rama; }) }, j, 0);
    if (ronda.duelos.length) j.rondas.push(ronda);
  }

  function ganarRuta(dia, rama, r, d, lado) {
    const j = juegoRuta(semanaHabilitada(temporadaActual()), dia, rama, false), duelo = j.rondas[r].duelos[d];
    if (duelo.ganador === null && j.ganador !== null) return;
    duelo.ganador = duelo.ganador === lado ? null : lado;
    const p = puntos(j, [0, 0]);
    j.ganador = p[0] >= MARCA_META ? 0 : p[1] >= MARCA_META ? 1 : null;
    if (j.premio && j.ganador === null) delete j.premio;
    guardar();
  }

  function pintarRutaEq(t, w, dia, atras) {
    if (ramaSel !== 'H' && ramaSel !== 'M') ramaSel = 'H';
    const rama = ramaSel, j = juegoRuta(w, dia, rama, true), p = puntos(j, [0, 0]), c = t.equipos;
    const sorteando = girando && girandoDia === dia;
    const pestanas = '<div class="fila">' + ['H', 'M'].map(function (r) {
      const x = juegoRuta(w, dia, r, false), fin = x && x.ganador !== null;
      return '<button class="' + (r === rama ? 'activo' : '') + '" data-accion="iramas" data-valor="' + r + '"' + (sorteando ? ' disabled' : '') + '>' + marca(r) + (r === 'H' ? 'Hombres' : 'Mujeres') + (fin ? ' ✔' : '') + '</button>';
    }).join('') + '</div>';
    const sig = pendiente(j);
    let accion;
    if (sorteando) accion = caja(REEL + '<div class="aviso">🎰 Sorteando la ronda ' + (j.rondas.length + 1) + '…</div>');
    else if (j.ganador !== null) {
      const jugaron = {};
      j.rondas.forEach(function (r) { r.duelos.forEach(function (d) { if (d.ganador !== null) jugaron[j.ganador === 0 ? d.a : d.b] = true; }); });
      accion = caja('<div class="victoria">🏆 GANA EL EQUIPO ' + esc(c[j.ganador].nombre).toUpperCase() + '</div>' +
        '<div class="aviso">⚡ Token para: ' + Object.keys(jugaron).map(function (id) { return esc(persona(t, id).nombre); }).join(', ') + '</div>');
    }
    else if (sig) accion = caja(versus(t, [sig.d.a, sig.d.b], function (x, k) { return 'data-accion="rganar" data-dia="' + dia + '" data-rama="' + rama + '" data-ronda="' + sig.r + '" data-duelo="' + sig.i + '" data-valor="' + k + '"'; }));
    else accion = caja(botonSorteo('data-accion="rsortear" data-dia="' + dia + '" data-rama="' + rama + '"', 'Sortear ronda ' + (j.rondas.length + 1)));
    const rondas = j.rondas.map(function (r, ri) {
      return '<div class="ronda"><h2>Ronda ' + (ri + 1) + '</h2>' + r.duelos.map(function (d, di) {
        const cerrado = d.ganador === null && j.ganador !== null;
        const lado = function (k, id) { return '<button class="lado" style="border-color:' + c[k].color + ';' + (d.ganador === k ? 'background:' + c[k].color : '') + '" data-accion="rganar" data-dia="' + dia + '" data-rama="' + rama + '" data-ronda="' + ri + '" data-duelo="' + di + '" data-valor="' + k + '"' + (cerrado ? ' disabled' : '') + '>' + (d.ganador === k ? '★ ' : '') + esc(persona(t, id).nombre) + '</button>'; };
        return '<div class="duelo' + (cerrado ? ' proximo' : '') + '"><span class="rama">⚔️</span>' + lado(0, d.a) + '<b>vs</b>' + lado(1, d.b) + '</div>';
      }).join('') + '</div>';
    }).join('');
    return atras + '<h1>⚡ RUTA POR EQUIPOS</h1>' + pestanas +
      '<div class="marcador"><span style="color:' + c[0].color + '">' + esc(c[0].nombre) + '</span><b>' + p[0] + '</b><i>-</i><b>' + p[1] + '</b><span style="color:' + c[1].color + '">' + esc(c[1].nombre) + '</span></div>' +
      '<div class="aviso">Gana el primer equipo en llegar a ' + MARCA_META + '</div>' + accion + (sorteando ? '' : historial(rondas, dia + '-eq' + rama)) +
      (j.rondas.length && !sorteando ? '<div class="fila"><button class="peligro" data-accion="rreiniciar" data-dia="' + dia + '" data-rama="' + rama + '">Borrar y empezar de nuevo</button></div>' : '');
  }

  // ----- deshacer en competencias individuales (guarda los últimos 5 pasos) -----
  function recordarInd(s) {
    const copia = Object.assign({}, s);
    delete copia.hist; delete copia.reg;
    if (!s.hist) s.hist = [];
    s.hist.push({ estado: JSON.stringify(copia), duelos: s.reg ? s.reg.length : 0 });
    if (s.hist.length > 5) s.hist.shift();
  }
  function deshacerInd(dia, rama) {
    const w = semanaHabilitada(temporadaActual()), s = estadoInd(w, dia, rama, false);
    if (!s || !s.hist || !s.hist.length) return;
    const paso = s.hist.pop(), previo = JSON.parse(paso.estado);
    previo.hist = s.hist; previo.reg = (s.reg || []).slice(0, paso.duelos);
    w.juegos[dia + '-' + rama] = previo;
    guardar();
  }

  // ----- quién sigue en competencia, efectividad y medallas -----
  function activos(t, w) { const n = (t.semanas || []).indexOf(w) + 1; return t.participantes.filter(function (p) { return (!p.eliminado || p.eliminado >= n) && !(p.antes && n > p.antes && n <= p.regreso); }); }

  // Victorias y carreras de cada quien (la eliminación no cuenta)
  function marcas(semanas) {
    const m = {};
    function suma(x, gano) { [].concat(x).forEach(function (id) { if (!m[id]) m[id] = { v: 0, n: 0 }; m[id].n++; if (gano) m[id].v++; }); }
    semanas.forEach(function (w) {
      Object.values(w.juegos || {}).forEach(function (j) {
        if (j.rondas) j.rondas.forEach(function (r) { r.duelos.forEach(function (d) { if (d.ganador !== null) { suma(d.a, d.ganador === 0); suma(d.b, d.ganador === 1); } }); });
        else (j.reg || []).forEach(function (x) { suma(x[0], true); suma(x[1], false); });
      });
    });
    return m;
  }
  function efec(m, id) { return m[id] ? 100 * m[id].v / m[id].n : null; }
  function pct(m, id) { const e = efec(m, id); return e === null ? 'sin duelos' : e.toFixed(1) + '%'; }

  // Oros disponibles (3 platas = 1 oro, 2 bronces = 1 plata) y transferibles sin usar
  function premios(t) {
    const x = {};
    function de(id) { if (!x[id]) x[id] = { o: 0, p: 0, b: 0, tr: 0, uo: 0, ut: 0 }; return x[id]; }
    (t.semanas || []).forEach(function (w) {
      Object.keys(w.juegos || {}).forEach(function (k) {
        const j = w.juegos[k];
        if (!j.champ) return;
        if (j.boveda || j.cofre) { (j.cofres || []).forEach(function (x) { const m = { oro: 'o', plata: 'p', bronce: 'b' }[x.p]; if (m) de(x.de)[m]++; }); if (j.robo) { const c = j.robo.tipo === 'plata' ? 'p' : 'b'; de(j.champ[0])[c]++; if (j.robo.de) de(j.robo.de)[c]--; } return; }
        if (/-T$/.test(k)) de(j.champ[0]).tr++; else { de(j.champ[0]).o++; de(j.champ[1]).p++; if (j.br) de(j.br).b++; }
      });
      ((w.elim && w.elim.usos) || []).forEach(function (u) { if (u.tipo === 'oro') de(u.de).uo++; if (u.tipo === 'trans') de(u.de).ut++; });
    });
    const et = t.etapa;
    if (et) et.historial.concat([et]).forEach(function (s) { Object.values(s.elim).forEach(function (d) { d.usos.forEach(function (u) { if (u.tipo === 'oro') de(u.de).uo++; else de(u.de).ut++; }); }); });
    Object.keys(x).forEach(function (id) { const q = x[id]; const platas = q.p + Math.floor(q.b / 2); q.bronce = q.b % 2; q.plata = platas % 3; q.oro = Math.max(q.o + Math.floor(platas / 3) - q.uo, 0); q.trans = q.tr - q.ut; });
    return x;
  }

  // ----- El cofre -----
  const PREMIOS_COFRE = { bronce: '🥉 Un bronce', plata: '🥈 Una plata', vida: '❤️ 1 vida extra', inmune: '🛡️ Inmunidad', puntos: '➕ 2 puntos', golpe: '💔 Golpe', escudo: '🤝 Escudo regalado', banca: '🚫 Banca', oro: '🥇 Un oro', doble: '✖️2 Doble o nada' };
  const PESOS = { bronce: 16, plata: 12, vida: 14, inmune: 10, puntos: 12, golpe: 12, escudo: 10, banca: 10, oro: 4, doble: 10 };
  function premiosDelCofre(j) { return j ? j.cofres || (j.premio && j.premio !== 'doble' ? [{ p: j.premio, de: j.champ[0] }] : []) : []; }
  function delCofre(w, tipo) { return premiosDelCofre(cofreDe(w)).filter(function (x) { return x.p === tipo; }); }
  function inmunes(w) { return delCofre(w, 'inmune').map(function (x) { return x.de; }).concat(delCofre(w, 'escudo').map(function (x) { return x.a; })); }
  // botones para elegir a quién se le aplica un premio
  function eleccion(t, w, x, i) {
    const boton = function (p, dia) { return '<button class="' + (x.a === p.id && x.dia === dia ? 'dorado' : '') + '" data-accion="cofrea" data-i="' + i + '" data-id="' + p.id + '"' + (dia ? ' data-dia="' + dia + '"' : '') + (w.elim && w.elim.reg.length ? ' disabled' : '') + '>' + esc(p.nombre) + '</button>'; };
    const dueno = persona(t, x.de), todos = activos(t, w), rivales = todos.filter(function (p) { return p.equipo !== dueno.equipo; });
    const caja = function (texto, lista, dia) { return '<div class="aviso">' + texto + '</div><div class="fila">' + lista.map(function (p) { return boton(p, dia); }).join('') + '</div>'; };
    if (x.p === 'escudo') return caja('🤝 ' + esc(dueno.nombre) + ': ¿a qué compañero le das inmunidad?', todos.filter(function (p) { return p.equipo === dueno.equipo && p.id !== x.de; }));
    if (x.p === 'banca') return caja('🚫 ¿Qué rival se queda fuera el jueves?', rivales, 3) + caja('…o el viernes', rivales, 4);
    if (x.p === 'golpe') {
      if (!w.nominados) return '<div class="aviso">💔 El Golpe se elige en Eliminación, cuando ya haya nominados.</div>';
      const l = rivales.filter(function (p) { return w.nominados.indexOf(p.id) >= 0; });
      return l.length ? caja('💔 ¿Qué nominado rival empieza con 1 vida menos?', l) : '<div class="aviso">💔 No hay nominados rivales: el Golpe se pierde.</div>';
    }
    return '';
  }
  function clave(w, marca) { return ['0-T', '1-T'].find(function (k) { return w.juegos && w.juegos[k] && w.juegos[k][marca]; }); }
  function cofreDe(w) { const j = w.juegos && w.juegos[clave(w, 'cofre')]; return j && j.champ && j.premio ? j : null; }
  
  function premioCofre(s) {
    if (!s.cofre || !s.champ) return '';
    const t = temporadaActual(), w = semanaHabilitada(t), nom = function (id) { return esc(persona(t, id).nombre); };
    let h = '<div class="reel"><span id="cofre">' + (s.premio ? PREMIOS_COFRE[s.premio] : '❔ ❔ ❔') + '</span></div>';
    const abrir = function (texto) { return '<div class="fila"><button class="principal" data-accion="abrircofre">🎰 ' + texto + '</button></div>'; };
    if (!s.premio) return h + abrir('Abrir el cofre');
    if (s.premio === 'doble' && !s.dueno) return h + '<div class="aviso">✖️2 Doble o nada: corren los dos finalistas. Toca al ganador.</div><div class="fila">' +
      [s.champ[0], s.champ[1]].map(function (id) { return '<button class="lado" data-accion="doblegana" data-id="' + id + '">' + nom(id) + '</button>'; }).join('<b>VS</b>') + '</div>';
    if (s.giros > 0) h += '<div class="aviso">' + nom(s.dueno) + ' abre el cofre: quedan ' + s.giros + '</div>' + abrir('Abrir otra vez');
    const notas = { vida: 'Vale este domingo, si queda nominado.', inmune: 'No puede ser nominado esta semana.', puntos: 'Su equipo empieza las supervivencias con 2 puntos.' };
    return h + premiosDelCofre(s).map(function (x, i) { return '<div class="aviso">' + nom(x.de) + ' · ' + PREMIOS_COFRE[x.p] + (notas[x.p] ? ' — ' + notas[x.p] : '') + '</div>' + eleccion(t, w, x, i); }).join('');
  }
  function abrirCofre() {
    if (girando) return;
    const w = semanaHabilitada(temporadaActual()), j = w.juegos[clave(w, 'cofre')], claves = Object.keys(PREMIOS_COFRE);
    let i = 0;
    girando = setInterval(function () {
      const el = document.getElementById('cofre');
      if (el) el.textContent = PREMIOS_COFRE[claves[i % claves.length]];
      if (++i < 20) return;
      clearInterval(girando); girando = null;
      const bolsa = claves.filter(function (c) { return !(j.giros > 0 && c === 'doble'); });
      let n = Math.random() * bolsa.reduce(function (a, c) { return a + PESOS[c]; }, 0);
      const sale = bolsa.find(function (c) { n -= PESOS[c]; return n < 0; }) || bolsa[0];
      if (j.giros > 0) { j.cofres.push({ p: sale, de: j.dueno }); j.giros--; j.premio = sale; }
      else { j.premio = sale; j.cofres = sale === 'doble' ? [] : [{ p: sale, de: j.champ[0] }]; }
      guardar(); pintar();
    }, 100);
  }
  function dobleGana(id) {
    const w = semanaHabilitada(temporadaActual()), j = w.juegos[clave(w, 'cofre')];
    j.reg.push([id, id === j.champ[0] ? j.champ[1] : j.champ[0]]);   // la carrera cuenta para la efectividad
    j.dueno = id; j.giros = id === j.champ[0] ? 2 : 1;
    guardar();
  }
  // Golden One: 1 vez por semana cambia una carrera perdida por ganada (marcador, vidas y efectividad)
  function avisoGolden() {
    const m = location.hash.match(/\/competencias\/([0-5]|s3)$/);
    if (!m) return;
    const t = temporadaActual(), w = t && semanaHabilitada(t);
    if (!w || !w.golden || w.repe || !app.firstElementChild) return;
    const dia = m[1] === 's3' ? 's3' : Number(m[1]), g = w.golden, nom = function (i) { return [].concat(i).map(function (x) { return esc(persona(t, x).nombre); }).join(' + '); };
    const opciones = [];
    const boton = function (datos, texto) { return '<button class="dorado" data-accion="gcambio" ' + datos + '>' + texto + '</button>'; };
    ['', '-eqH', '-eqM'].forEach(function (sufijo) {
      const j = w.juegos && w.juegos[dia + sufijo];
      if (j && j.rondas) j.rondas.forEach(function (r, ri) { (r.duelos || []).forEach(function (d, di) {
        const lado = [].concat(d.a).indexOf(g) >= 0 ? 0 : [].concat(d.b).indexOf(g) >= 0 ? 1 : null;
        if (lado !== null && d.ganador === 1 - lado) opciones.push(boton('data-dia="' + dia + '" data-eq="' + sufijo.slice(3) + '" data-r="' + ri + '" data-d="' + di + '" data-lado="' + lado + '"', 'Perdió vs ' + nom(lado ? d.a : d.b)));
      }); });
    });
    ['H', 'M'].forEach(function (rama) {   // desempates de tokens: solo la última carrera
      const x = w.juegos && w.juegos[dia + '-tk' + rama], u = x && x.reg && x.reg[x.reg.length - 1];
      if (u && u[1] === g && x.hist && x.hist.length) opciones.push(boton('data-dia="' + dia + '" data-tk="' + rama + '"', 'Desempate: perdió vs ' + nom(u[0])));
    });
    ['H', 'M', 'T'].forEach(function (rama) {   // individuales: solo la última carrera
      const x = w.juegos && w.juegos[dia + '-' + rama], u = x && x.reg && x.reg[x.reg.length - 1];
      if (u && u[1] === g && x.hist && x.hist.length) opciones.push(boton('data-dia="' + dia + '" data-rama="' + rama + '"', 'Perdió vs ' + nom(u[0])));
    });
    const h = w.gcambio ? '<div class="aviso">👑 Golden One: cambio de la semana ya usado (' + esc(w.gcambio) + ') <button data-accion="gliberar">Liberar</button></div>' :
      opciones.length ? '<div class="aviso">👑 ' + nom(g) + ' puede voltear una carrera perdida (1 vez por semana)</div><div class="fila">' + opciones.join('') + '</div>' : '';
    if (h) app.firstElementChild.insertAdjacentHTML('afterend', h);
  }
  function cambiarGolden(el) {
    const t = temporadaActual(), w = semanaHabilitada(t), x = el.dataset, dia = x.dia === 's3' ? 's3' : Number(x.dia);
    if (w.gcambio) return;
    const texto = persona(t, w.golden).nombre + ': ' + el.textContent.trim();
    if (x.tk) {
      ramaSel = x.tk;
      accionToken(t, w, 'tkdeshacer', el);
      accionToken(t, w, 'tkgana', { dataset: { dia: x.dia, id: w.golden } });
    } else if (x.rama) { deshacerInd(dia, x.rama); ganarInd(dia, x.rama, w.golden); }
    else if (x.eq) ganarRuta(dia, x.eq, Number(x.r), Number(x.d), Number(x.lado));
    else if (dia === 's3') {
      const j = w.juegos.s3, d = j.rondas[Number(x.r)].duelos[Number(x.d)];
      d.ganador = Number(x.lado);
      const p = puntos(j, [0, 0]); j.ganador = p[0] >= MARCA_META ? 0 : p[1] >= MARCA_META ? 1 : null;
    } else ganar(dia, Number(x.r), Number(x.d), Number(x.lado));
    w.gcambio = texto; guardar();
  }

  // en Eliminación: elegir el Golpe
  function avisoGolpe() {
    if (location.hash.slice(-18) !== '/competencias/elim') return;
    const t = temporadaActual(), w = t && semanaHabilitada(t);
    if (!w || !w.nominados) return;
    const h = premiosDelCofre(cofreDe(w)).map(function (x, i) { return x.p === 'golpe' ? eleccion(t, w, x, i) : ''; }).join('');
    if (h && app.firstElementChild) app.firstElementChild.insertAdjacentHTML('afterend', h);
  }

  // ----- La bóveda -----
  function hayQueRobar(t) { return Object.values(premios(t)).some(function (q) { return q.plata > 0 || q.bronce > 0; }); }
  function premioBoveda(t, w, s) {
    if (!s.boveda || !s.champ) return '';
    const antes = s.robo; delete s.robo;
    const pr = premios(t), eq = persona(t, s.champ[0]).equipo, l = [];
    if (antes) s.robo = antes;
    activos(t, w).forEach(function (p) { if (p.equipo !== eq && pr[p.id]) ['plata', 'bronce'].forEach(function (c) { if (pr[p.id][c] > 0) l.push([p, c]); }); });
    const boton = function (de, tipo, texto) { return '<button class="' + (antes && antes.de === de && antes.tipo === tipo ? 'dorado' : '') + '" data-accion="robar" data-id="' + de + '" data-tipo="' + tipo + '">' + texto + '</button>'; };
    return '<div class="aviso">🔓 ' + (l.length ? 'Elige qué medalla robar' : 'No hay medallas rivales: se lleva un bronce nuevo') + '</div><div class="fila">' +
      (l.length ? l.map(function (x) { return boton(x[0].id, x[1], (x[1] === 'plata' ? '🥈 ' : '🥉 ') + esc(x[0].nombre)); }).join('') : boton('', 'bronce', '🥉 Recibir bronce')) + '</div>';
  }

  // ----- tercera supervivencia -----
  function supers(w) { return [0, 1, 2, 3, 4].filter(function (i) { return w.eventos[i] === 'super1' || w.eventos[i] === 'super2'; }).map(function (i) { const j = w.juegos && w.juegos[i]; return j ? j.ganador : null; }); }
  function hayTercera(w) { const g = supers(w); return !!(w.riesgo[0] && w.riesgo[1] && w.riesgo[0] !== w.riesgo[1] && g.length === 2 && g[0] !== null && g[1] !== null && g[0] !== g[1]); }

  function pintarTercera(t, w, atras) {
    const titulo = atras + '<h1>🔥 TERCERA SUPERVIVENCIA</h1>', c = t.equipos;
    if (!(w.juegos && w.juegos.s3) && !hayTercera(w)) return titulo + '<div class="vacio">Solo se juega si las ramas en riesgo son distintas y las dos supervivencias quedan 1-1.</div>';
    const j = w.juegos && w.juegos.s3;
    if (!j) {
      const m = marcas([w]);
      let listo = true;
      const cols = [0, 1].map(function (k) {
        return '<div class="columna" style="border-color:' + c[k].color + '"><h2 style="color:' + c[k].color + '">' + esc(c[k].nombre) + '</h2>' + ['H', 'M'].map(function (r) {
          const l = activos(t, w).filter(function (p) { return p.equipo === k && p.rama === r; });
          const val = function (p) { const e = efec(m, p.id); return e === null ? -1 : e; };
          l.sort(function (a, b) { return val(b) - val(a); });
          const corte = l.length > 3 ? val(l[2]) : -2;
          const fijos = l.filter(function (p) { return val(p) > corte; });
          const empate = l.filter(function (p) { return val(p) === corte; });
          const faltan = Math.min(3, l.length) - fijos.length;
          const sobra = empate.length > faltan;   // si el empate no cabe, eliges tú
          const eleg = empate.filter(function (p) { return !sobra || seleccion['s3' + p.id]; });
          if (eleg.length !== faltan) listo = false;
          return '<b>' + (r === 'H' ? 'Hombres' : 'Mujeres') + (sobra ? ' · empate: elige ' + faltan : '') + '</b><div class="selector">' +
            fijos.concat(empate).map(function (p) {
              const esta = eleg.indexOf(p) >= 0 || fijos.indexOf(p) >= 0, toca = sobra && empate.indexOf(p) >= 0;
              return '<button class="ficha' + (esta ? ' sel' : '') + '"' + ' data-quien="' + p.id + '"' + (toca ? ' data-accion="s3elegir" data-id="' + p.id + '"' : '') + '>' + esc(p.nombre) + ' · ' + pct(m, p.id) + '</button>';
            }).join('') + '</div>';
        }).join('') + '</div>';
      }).join('');
      return titulo + '<div class="aviso">Juegan los 3 hombres y 3 mujeres de cada equipo con mejor efectividad de la semana. Empieza 0-0.</div><div class="columnas">' + cols + '</div>' +
        '<div class="fila"><button class="principal" data-accion="s3empezar"' + (listo ? '' : ' disabled') + '>▶ Confirmar equipos</button></div>';
    }
    const p = puntos(j, [0, 0]), sorteando = girando && girandoDia === 's3';
    const sig = pendiente(j);
    const accion = caja(sorteando ? REEL :
      j.ganador !== null ? '<div class="victoria">🏆 GANA EL EQUIPO ' + esc(c[j.ganador].nombre).toUpperCase() + '</div>' :
      sig ? versus(t, [sig.d.a, sig.d.b], function (x, k) { return 'data-accion="s3ganar" data-ronda="' + sig.r + '" data-duelo="' + sig.i + '" data-valor="' + k + '"'; }) :
      botonSorteo('data-accion="s3sortear"', 'Sortear ronda ' + (j.rondas.length + 1)));
    const rondas = j.rondas.map(function (r, ri) {
      return '<div class="ronda"><h2>Ronda ' + (ri + 1) + '</h2>' + r.duelos.map(function (d, di) {
        const cerrado = d.ganador === null && j.ganador !== null;
        const lado = function (k, id) { return '<button class="lado" style="border-color:' + c[k].color + ';' + (d.ganador === k ? 'background:' + c[k].color : '') + '" data-accion="s3ganar" data-ronda="' + ri + '" data-duelo="' + di + '" data-valor="' + k + '"' + (cerrado ? ' disabled' : '') + '>' + (d.ganador === k ? '★ ' : '') + esc(persona(t, id).nombre) + '</button>'; };
        return '<div class="duelo' + (cerrado ? ' proximo' : '') + '"><span class="rama">' + marca(d.rama) + '</span>' + lado(0, d.a) + '<b>vs</b>' + lado(1, d.b) + '</div>';
      }).join('') + '</div>';
    }).join('');
    return titulo + '<div class="marcador"><span style="color:' + c[0].color + '">' + esc(c[0].nombre) + '</span><b>' + p[0] + '</b><i>-</i><b>' + p[1] + '</b><span style="color:' + c[1].color + '">' + esc(c[1].nombre) + '</span></div>' + accion + (sorteando ? '' : historial(rondas, 's3')) +
      (sorteando ? '' : '<div class="fila"><button class="peligro" data-accion="s3reiniciar">Borrar y elegir de nuevo</button></div>');
  }

  // ----- nominados -----
  function candidatos(t, w) { const fuera = blindados(t, w); return activos(t, w).filter(function (p) { return p.rama === w.riesgo[p.equipo] && p.id !== w.golden && inmunes(w).indexOf(p.id) < 0 && fuera.indexOf(p.id) < 0; }); }

  function sugerir(t, w) {
    const global = marcas(t.semanas.slice(0, t.semanas.indexOf(w) + 1)), semana = marcas([w]), cand = candidatos(t, w), lista = [];
    const zona = hayZona(w), g = supers(w);
    function menor(k, m, motivo) {
      const val = function (p) { const e = efec(m, p.id); return e === null ? 101 : e; };
      const l = cand.filter(function (p) { return p.equipo === k && !lista.some(function (x) { return x.id === p.id; }); })
        .sort(function (a, b) { return val(a) - val(b) || a.nombre.localeCompare(b.nombre); });
      if (l[0]) lista.push({ id: l[0].id, motivo: motivo + (l[1] && val(l[1]) === val(l[0]) ? ' (hay empate)' : '') });
    }
    if (zona) {
      const s = w.juegos && w.juegos['0-' + w.riesgo[0]];
      const libres = s ? jugadoresInd(t, w, 'zona', w.riesgo[0], s).filter(function (i) { return s.safe.indexOf(i) < 0; }) : [];
      if (libres.length === 1 && cand.some(function (p) { return p.id === libres[0]; })) lista.push({ id: libres[0], motivo: 'Perdió la zona de riesgo' });
    }
    if (g.length !== 2 || g[0] === null || g[1] === null) return lista;
    let pierde = g[0] === g[1] ? 1 - g[0] : null;
    if (pierde === null && zona) { menor(0, global, 'Menor efectividad global'); menor(1, global, 'Menor efectividad global'); return lista; }
    if (pierde === null) { const j = w.juegos.s3; if (!j || j.ganador === null) return lista; pierde = 1 - j.ganador; }
    menor(pierde, global, 'Menor efectividad global');
    if (!zona) menor(pierde, global, '2.ª menor efectividad global');
    menor(pierde, semana, 'Menor efectividad de la semana');
    return lista;
  }

  // ----- duelo de eliminación: 1v2, 2v3, 3v1; el primero sin vidas sale -----
  const ORDEN_ELIM = [[0, 1], [1, 2], [2, 0]];
  function pintarElim(t, w, atras) {
    const titulo = atras + '<h1>❤️ ELIMINACIÓN</h1>', ids = w.nominados;
    if (!ids) {
      if (!w.riesgo[0] || !w.riesgo[1]) return titulo + '<div class="vacio">Primero marca en el Cronograma la rama en riesgo de cada equipo.</div>';
      const sug = sugerir(t, w), cand = candidatos(t, w), m = marcas(t.semanas.slice(0, t.semanas.indexOf(w) + 1)), ms = marcas([w]);
      const huecos = [0, 1, 2].map(function (i) { return seleccion['nom' + i] !== undefined ? seleccion['nom' + i] : sug[i] ? sug[i].id : ''; });
      const elegidos = huecos.filter(Boolean), listo = elegidos.length >= 2 && new Set(elegidos).size === elegidos.length;
      const abierto = seleccion.abierto, tarjetas = huecos.map(function (id, k) {
        if (!id) return '<div class="nominado vacio-nom"><span class="piedra">➕</span><b>' + (k === 2 ? 'Tercer nominado (opcional)' : 'Nominado ' + (k + 1)) + '</b>' + (k === 2 ? '<small>Si no hay un tercero que le toque, se juega solo entre los 2.</small>' : '') + '<button class="principal" data-accion="nomabrir" data-valor="' + k + '">Elegir</button></div>';
        const p = persona(t, id), motivo = sug[k] && sug[k].id === id ? sug[k].motivo : 'Elegido por ti';
        return '<div class="nominado" style="border-color:' + t.equipos[p.equipo].color + '"><div class="aviso">' + (k ? '🔻' : '❗') + ' NOMINADO ' + (k + 1) + '</div>' + avatar(t, p, true) + '<strong>' + esc(p.nombre) + '</strong><span class="motivo">' + esc(motivo) + '</span>' +
          '<span class="linea">🏁 ' + (m[id] ? m[id].n + ' · ✅ ' + m[id].v + ' · ❌ ' + (m[id].n - m[id].v) : 'sin duelos') + '</span><span class="linea">📈 ' + pct(m, id) + ' global</span><span class="linea">📊 ' + pct(ms, id) + ' semana</span><button data-accion="nomabrir" data-valor="' + k + '">Cambiar</button>' + (k === 2 ? '<button class="discreto" data-accion="nomquitar" data-valor="2">✖ Dejar solo 2 nominados</button>' : '') + '</div>';
      }).join('');
      const picker = abierto !== undefined && abierto !== null ? '<div class="selector"><b>Nominado ' + (Number(abierto) + 1) + ': elige a alguien</b>' + cand.filter(function (p) { return huecos.indexOf(p.id) < 0 || huecos[abierto] === p.id; }).map(function (p) {
        return '<button class="ficha' + (huecos[abierto] === p.id ? ' sel' : '') + '" style="border-color:' + t.equipos[p.equipo].color + '" data-accion="nomelegir" data-slot="' + abierto + '" data-id="' + p.id + '">' + esc(p.nombre) + ' · 📈 ' + pct(m, p.id) + '</button>';
      }).join('') + '</div>' : '';
      return titulo + avisoTokens(t, w) + '<div class="aviso">La página sugiere, tú decides.' + (sug.length < 3 ? ' Faltan competencias o resultados: completa a mano.' : '') + '</div><div class="nominados">' + tarjetas + '</div>' + (huecos.filter(Boolean).length === 2 ? '<div class="aviso">⚔️ Se jugará solo entre estos 2, a 5 vidas.</div>' : '') + picker +
        '<div class="fila"><button class="principal" data-accion="nominar" data-valor="' + huecos.join(',') + '"' + (listo ? '' : ' disabled') + '>✔ Confirmar nominados</button></div>';
    }
    vidasSabado(w);
    const e = w.elim, pr = premios(t), nom = function (id) { return esc(persona(t, id).nombre); };
    const orden = ids.length === 2 ? [[0, 1]] : ORDEN_ELIM, par = orden[e.turno % orden.length].map(function (i) { return ids[i]; });
    const cartas = ids.map(function (id) {
      const v = e.vidas[id], p = persona(t, id);
      let extra = '';
      const boton = function (tipo, de, texto) { return '<button class="dorado" data-accion="vida" data-id="' + id + '" data-tipo="' + tipo + '" data-de="' + de + '">' + texto + '</button>'; };
      if (v === 1 && !e.fuera) {
        if (pr[id] && pr[id].oro > 0) extra += boton('oro', id, '🏅 Usar oro');
        Object.keys(pr).forEach(function (o) { if (pr[o].trans > 0) extra += boton('trans', o, '🌟 Transferible de ' + nom(o)); });
        if (w.golden && !e.usos.some(function (u) { return u.tipo === 'golden'; })) extra += boton('golden', w.golden, '👑 Vida de ' + nom(w.golden));
      }
      return '<div class="carta' + (v === 0 ? ' proximo' : '') + '" style="border-color:' + t.equipos[p.equipo].color + '"><b>' + marca(p.rama) + nom(id) + '</b><span class="vidas">' + '♥ '.repeat(v) + '</span><span>' + (v === 0 ? '✖ Eliminado' : v + (v === 1 ? ' vida' : ' vidas')) + '</span>' + extra + '</div>';
    }).join('');
    const accion = caja(e.fuera ? '<div class="victoria">' + nom(e.fuera) + ' queda eliminado</div>' :
      versus(t, par, function (x) { return 'data-accion="egana" data-id="' + x + '"'; }, e.vidas));
    return titulo + accion + '<div class="cartas">' + cartas + '</div>' +
      '<div class="fila">' + (e.fuera ? '<a class="btn principal" href="#/temporada/' + t.id + '/resumen/' + t.semanas.indexOf(w) + '">📋 Ver resumen de la semana</a>' : '') + (e.hist.length ? '<button data-accion="edeshacer">↩ Deshacer</button>' : '') + '<button class="peligro" data-accion="ecambiar">Cambiar nominados</button></div>';
  }

  function accionElim(t, w, accion, el) {
    const e = w.elim, id = el.dataset.id;
    if (accion === 'nominar') { w.nominados = el.dataset.valor.split(',').filter(Boolean); w.elim = { vidas: {}, turno: 0, usos: [], reg: [], hist: [], fuera: null }; w.nominados.forEach(function (x) { w.elim.vidas[x] = 5; }); seleccion = {}; return; }
    if (accion === 'ecambiar') { if (confirm('¿Borrar este duelo de eliminación y elegir de nuevo?')) { if (e.fuera) delete persona(t, e.fuera).eliminado; delete w.nominados; delete w.elim; seleccion = {}; } return; }
    if (accion === 'edeshacer') {
      if (!e.hist.length) return;
      if (e.fuera) delete persona(t, e.fuera).eliminado;
      const h = e.hist; w.elim = JSON.parse(h.pop()); w.elim.hist = h; return;
    }
    if (e.fuera) return;
    const copia = Object.assign({}, e); delete copia.hist; e.hist.push(JSON.stringify(copia));
    if (accion === 'vida') { e.vidas[id]++; e.usos.push({ tipo: el.dataset.tipo, de: el.dataset.de, para: id }); return; }
    const orden = w.nominados.length === 2 ? [[0, 1]] : ORDEN_ELIM, par = orden[e.turno % orden.length].map(function (i) { return w.nominados[i]; }), pierde = par[0] === id ? par[1] : par[0];
    e.vidas[pierde]--; e.reg.push([id, pierde]); e.turno++;
    if (e.vidas[pierde] === 0) { e.fuera = pierde; persona(t, pierde).eliminado = t.semanas.indexOf(w) + 1; }
  }

  // ----- etapa individual y gran final -----
  const NOMBRE_RAMA = { X: 'mixto', H: 'hombres', M: 'mujeres' };
  function vivos(t, e, rama) { return e.ids.filter(function (i) { return !e.fuera[i] && (rama === 'X' || persona(t, i).rama === rama); }); }
  function escudos(e, id) { return e.blind.filter(function (b) { return b.gana === id || (b.gana && b.gana.indexOf(id) >= 0); }).length; }
  function libres(t, e, rama) { return vivos(t, e, rama).filter(function (i) { return escudos(e, i) < 2; }); }
  // lugares de blindado que faltan: 2 si son 4 en la rama, 1 si son 3
  function lugares(t, e, rama) { const n = vivos(t, e, rama).length; return (n === 4 ? 2 : 1) - (n - libres(t, e, rama).length); }
  function blindajeAbierto(e) { return e.blind.find(function (b) { return !b.gana; }); }

  function nuevoBlindaje(t, e, rama) {
    const jug = rama === 'X' ? vivos(t, e, 'X').filter(function (i) { return escudos(e, i) < 2; }) : libres(t, e, rama);
    const max = vivos(t, e, rama === 'X' ? 'H' : rama).length === 3 ? 4 : 3;
    const vidas = {}; jug.forEach(function (i) { vidas[i] = max; });
    e.blind.push({ rama: rama, jug: jug, vidas: vidas, meta: rama !== 'X' && lugares(t, e, rama) === 2 ? 2 : 1, duel: [], pl: [], reg: [], gana: null });
  }

  function sortearBlindaje(b) {
    const v = b.jug.filter(function (i) { return b.vidas[i] > 0; }), todos = [];
    v.forEach(function (a, x) { v.slice(x + 1).forEach(function (c) { todos.push([a, c].sort()); }); });
    const veces = function (p) { return b.pl.filter(function (k) { return k === p.join('|'); }).length; };
    const min = Math.min.apply(null, todos.map(veces)), mejores = todos.filter(function (p) { return veces(p) === min; });
    b.duel = mejores[Math.floor(Math.random() * mejores.length)]; b.pl.push(b.duel.join('|'));
  }

  function cartaEtapa(t, id, vidas, pie) {
    const p = persona(t, id);
    return '<div class="carta" style="border-color:' + t.equipos[p.equipo].color + '">' + avatar(t, p) + '<b>' + esc(p.nombre) + '</b><span class="vidas">' + '♥ '.repeat(vidas) + '</span>' + pie + '</div>';
  }
  function botonesGana(t, accion, ids, rama, vidas) {
    return caja(versus(t, ids, function (x) { return 'data-accion="' + accion + '" data-id="' + x + '" data-rama="' + rama + '"'; }, vidas));
  }

  // La etapa individual se abre sola cuando quedan exactamente 4 hombres y 4 mujeres sin eliminar
  function quedan(t, rama) { return t.participantes.filter(function (p) { return p.rama === rama && !p.eliminado; }); }
  function etapaLista(t) { return quedan(t, 'H').length === 4 && quedan(t, 'M').length === 4; }
  function faltaEtapa(t) { return 'Se abre cuando queden 4 hombres y 4 mujeres. Ahora quedan ' + quedan(t, 'H').length + ' hombres y ' + quedan(t, 'M').length + ' mujeres.'; }

  function pintarEtapa(id) {
    const t = datos.temporadas.find(function (x) { return x.id === id; });
    if (!t) return '<a class="atras" href="#/">← Inicio</a><div class="vacio">No encontré esa temporada.</div>';
    const atras = '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a>', e = t.etapa;
    const nom = function (i) { return esc(persona(t, i).nombre); };
    if (!e) {
      if (!etapaLista(t)) return atras + '<h1>🛡️ ETAPA INDIVIDUAL</h1><div class="vacio">🔒 ' + faltaEtapa(t) + '</div>';
      const cols = ['H', 'M'].map(function (r) {
        return '<div class="columna"><h2>' + (r === 'H' ? 'Hombres' : 'Mujeres') + '</h2><div class="selector">' + quedan(t, r).map(function (p) {
          return '<span class="etiqueta" style="border:3px solid ' + t.equipos[p.equipo].color + '">' + nom(p.id) + '</span>';
        }).join('') + '</div></div>';
      }).join('');
      return atras + '<h1>🛡️ ETAPA INDIVIDUAL</h1><div class="aviso">Estos son los que siguen en competencia.</div><div class="columnas">' + cols + '</div><div class="fila"><button class="principal" data-accion="xempezar">▶ Empezar etapa individual</button></div>';
    }
    if (ramaSel !== 'H' && ramaSel !== 'M') ramaSel = 'H';
    const rama = ramaSel, pestanas = '<div class="fila">' + ['H', 'M'].map(function (r) { return '<button class="' + (r === rama ? 'activo' : '') + '" data-accion="iramas" data-valor="' + r + '">' + (r === 'H' ? GRUPO.H : GRUPO.M) + '</button>'; }).join('') + '</div>';
    const pie = '<div class="fila">' + (e.hist.length ? '<button data-accion="xdeshacer">↩ Deshacer</button>' : '') + '<button class="peligro" data-accion="xborrar">Borrar etapa individual</button></div>';
    const puestos = Object.keys(e.fuera).map(function (i) { return e.fuera[i] + '.º ' + nom(i); });
    const resumen = puestos.length ? '<div class="aviso">Ya fuera: ' + puestos.join(' · ') + '</div>' : '';
    const sorteando = girando && girandoDia === 'etapa', reel = '<div class="reel"><span id="reelA">?</span><b>vs</b><span id="reelB">?</span></div>';

    // ¿gran final?
    if (e.final) {
      const f = e.final[rama], l = vivos(t, e, rama), c = f.circuitos[f.circuitos.length - 1];
      const ganados = function (i) { return f.circuitos.filter(function (x) { return x.gana === i; }).length; };
      const abierto = c && !c.gana;
      return atras + '<h1>🏆 GRAN FINAL</h1>' + pestanas + resumen + '<div class="marcador"><span>' + nom(l[0]) + '</span><b>' + ganados(l[0]) + '</b><i>-</i><b>' + ganados(l[1]) + '</b><span>' + nom(l[1]) + '</span></div>' +
        (f.gana ? '<div class="victoria">🏆 ' + (rama === 'H' ? 'CAMPEÓN' : 'CAMPEONA') + ': ' + nom(f.gana) + '</div>' :
          '<div class="aviso">Gana quien se lleve primero 3 circuitos, cada uno a 5 vidas.</div>' + (abierto ?
            botonesGana(t, 'xfinal', l, rama, c.vidas) :
            '<div class="fila"><button class="principal" data-accion="xcircuito" data-rama="' + rama + '">▶ Circuito ' + (f.circuitos.length + 1) + '</button></div>')) + pie;
    }

    const titulo = atras + '<h1>🛡️ ETAPA INDIVIDUAL</h1><div class="aviso">Semana ' + (e.semana === 1 ? 'A' : 'B') + ' · ' + (e.semana === 1 ? 'quedan 4 por rama' : 'quedan 3 por rama') + '</div>';
    const b = blindajeAbierto(e);
    if (b) {
      const v = b.jug.filter(function (i) { return b.vidas[i] > 0; });
      return titulo + '<h2 class="aviso">Blindaje ' + NOMBRE_RAMA[b.rama] + ' · se juega hasta que ' + (b.meta === 2 ? 'queden 2' : 'quede 1') + '</h2>' +
        (sorteando ? caja(REEL) : b.duel.length ? botonesGana(t, 'xblind', b.duel, b.rama, b.vidas) : caja(botonSorteo('data-accion="xsortear"', 'Sortear duelo'))) +
        '<div class="cartas">' + b.jug.map(function (i) { return cartaEtapa(t, i, b.vidas[i], '<span>' + (b.vidas[i] ? '🛡️ ' + escudos(e, i) : '✖ Fuera del blindaje') + '</span>'); }).join('') + '</div>' + (v.length ? '' : '') + pie;
    }
    if (!e.blind.length) return titulo + '<div class="fila"><button class="principal" data-accion="xnuevo" data-rama="X">▶ Primer blindaje (mixto)</button></div>' + resumen + pie;

    const l = vivos(t, e, rama), d = e.elim[rama];
    let cuerpo;
    if (d && d.fuera) cuerpo = '<div class="victoria">' + nom(d.fuera) + ' queda en ' + e.fuera[d.fuera] + '.º lugar</div>';
    else if (lugares(t, e, rama) > 0) cuerpo = '<div class="cartas">' + l.map(function (i) { return cartaEtapa(t, i, 0, '<span>' + (escudos(e, i) >= 2 ? '✔ Blindado' : '🛡️ ' + escudos(e, i)) + '</span>'); }).join('') + '</div><div class="fila"><button class="principal" data-accion="xnuevo" data-rama="' + rama + '">▶ Nuevo blindaje de ' + NOMBRE_RAMA[rama] + '</button></div>';
    else if (!d) cuerpo = '<div class="aviso">Sin blindaje: ' + libres(t, e, rama).map(nom).join(' y ') + '</div><div class="fila"><button class="principal" data-accion="xduelo" data-rama="' + rama + '">❤️ Duelo de eliminación (7 vidas)</button></div>';
    else {
      const pr = premios(t);
      cuerpo = botonesGana(t, 'xelim', d.jug, rama, d.vidas) + '<div class="cartas">' + d.jug.map(function (i) { return cartaEtapa(t, i, d.vidas[i], d.vidas[i] !== 1 ? '' : (pr[i] && pr[i].oro > 0 ? '<button class="dorado" data-accion="xoro" data-tipo="oro" data-de="' + i + '" data-id="' + i + '" data-rama="' + rama + '">🏅 Usar oro</button>' : '') +
        Object.keys(pr).filter(function (o) { return pr[o].trans > 0; }).map(function (o) { return '<button class="dorado" data-accion="xoro" data-tipo="trans" data-de="' + o + '" data-id="' + i + '" data-rama="' + rama + '">🌟 Transferible de ' + nom(o) + '</button>'; }).join('')); }).join('') + '</div>';
    }
    const lista = ['H', 'M'].every(function (r) { return e.elim[r] && e.elim[r].fuera; });
    return titulo + pestanas + cuerpo + resumen + (lista ? '<div class="fila"><button class="principal verde-fondo" data-accion="xsiguiente">' + (e.semana === 1 ? 'Siguiente semana ▶' : 'Ir a la gran final ▶') + '</button></div>' : '') + pie;
  }

  function accionEtapa(t, accion, el) {
    const id = el.dataset.id, rama = el.dataset.rama;
    if (accion === 'xempezar') { if (!etapaLista(t)) return; const ids = quedan(t, 'H').concat(quedan(t, 'M')).map(function (p) { return p.id; }); t.etapa = { semana: 1, ids: ids, fuera: {}, blind: [], elim: {}, historial: [], final: null, hist: [] }; seleccion = {}; return; }
    if (accion === 'xborrar') { if (confirm('¿Borrar toda la etapa individual y la gran final?')) delete t.etapa; return; }
    let e = t.etapa;
    if (accion === 'xdeshacer') { const h = e.hist; if (h.length) { t.etapa = JSON.parse(h.pop()); t.etapa.hist = h; } return; }
    const copia = Object.assign({}, e); delete copia.hist; e.hist.push(JSON.stringify(copia)); if (e.hist.length > 10) e.hist.shift();
    if (accion === 'xnuevo') nuevoBlindaje(t, e, rama);
    else if (accion === 'xblind') {
      const b = blindajeAbierto(e), pierde = b.duel[0] === id ? b.duel[1] : b.duel[0];
      b.vidas[pierde]--; b.reg.push([id, pierde]); b.duel = [];
      const v = b.jug.filter(function (i) { return b.vidas[i] > 0; });
      if (v.length <= b.meta) b.gana = v;
    }
    else if (accion === 'xduelo') { const j = libres(t, e, rama), vidas = {}; j.forEach(function (i) { vidas[i] = 7; }); e.elim[rama] = { jug: j, vidas: vidas, reg: [], usos: [], fuera: null }; }
    else if (accion === 'xoro') { const d = e.elim[rama]; d.vidas[id]++; d.usos.push({ tipo: el.dataset.tipo, de: el.dataset.de, para: id }); }
    else if (accion === 'xelim') {
      const d = e.elim[rama], pierde = d.jug[0] === id ? d.jug[1] : d.jug[0];
      d.vidas[pierde]--; d.reg.push([id, pierde]);
      if (!d.vidas[pierde]) { d.fuera = pierde; e.fuera[pierde] = vivos(t, e, rama).length; }
    }
    else if (accion === 'xsiguiente') {
      e.historial.push({ blind: e.blind, elim: e.elim }); e.blind = []; e.elim = {};
      if (e.semana === 2) e.final = { H: { circuitos: [], gana: null }, M: { circuitos: [], gana: null } };
      e.semana++;
    }
    else if (accion === 'xcircuito') { const vidas = {}; vivos(t, e, rama).forEach(function (i) { vidas[i] = 5; }); e.final[rama].circuitos.push({ vidas: vidas, reg: [], gana: null }); }
    else if (accion === 'xfinal') {
      const f = e.final[rama], c = f.circuitos[f.circuitos.length - 1], l = vivos(t, e, rama), pierde = l[0] === id ? l[1] : l[0];
      c.vidas[pierde]--; c.reg.push([id, pierde]);
      if (!c.vidas[pierde]) { c.gana = id; if (f.circuitos.filter(function (x) { return x.gana === id; }).length === 3) f.gana = id; }
    }
  }

  // ----- diseño único de duelos: la caja siempre está en el mismo lugar -----
  function caja(x) { return '<div class="escenario">' + x + '</div>'; }
  const REEL = '<div class="reel"><span id="reelA">?</span><b>vs</b><span id="reelB">?</span></div>';
  // Dos nombres grandes: tocar uno lo marca como ganador (y si toca sortear, la tragaperras arranca sola)
  function versus(t, lados, attrs, vidas, titulo) {
    const boton = function (x, k) {
      const l = [].concat(x), c = t.equipos[persona(t, l[0]).equipo].color;
      return '<button class="gran" style="border-color:' + c + ';box-shadow:0 0 18px ' + c + '" data-auto="1" ' + attrs(x, k) + '><span>' + l.map(function (i) { return esc(persona(t, i).nombre); }).join(' + ') + '</span>' +
        (vidas ? '<span class="vidas">' + '♥ '.repeat(vidas[l[0]]) + '</span>' : '') + '</button>';
    };
    return (titulo ? '<div class="aviso">' + titulo + '</div>' : '') + '<div class="versus">' + boton(lados[0], 0) + '<b>vs</b>' + boton(lados[1], 1) + '</div><small>Toca al ganador</small>';
  }
  function botonSorteo(attrs, texto) { return '<button class="principal" data-sorteo ' + attrs + '>🎰 ' + texto + '</button>'; }
  // Primer duelo sin ganador de un juego por equipos
  function pendiente(j) {
    for (let r = 0; r < j.rondas.length; r++) for (let d = 0; d < j.rondas[r].duelos.length; d++) if (j.rondas[r].duelos[d].ganador === null) return { d: j.rondas[r].duelos[d], r: r, i: d };
    return null;
  }
  function historial(rondas, key) {
    if (!rondas) return '';
    return '<div class="fila"><button data-accion="deshacerEq" data-juego="' + key + '">↩ Deshacer último duelo</button></div><details class="ronda"><summary>Duelos anteriores y por jugar</summary>' + rondas + '</details>';
  }
  function deshacerEquipo(w, key) {
    const j = w.juegos[key];
    let ultimo = null;
    j.rondas.forEach(function (r) { r.duelos.forEach(function (d) { if (d.ganador !== null) ultimo = d; }); });
    if (!ultimo) return;
    ultimo.ganador = null;
    const p = puntos(j, /^\d$/.test(key) ? iniciales(w, Number(key)) : [0, 0]);
    j.ganador = p[0] >= MARCA_META ? 0 : p[1] >= MARCA_META ? 1 : null;
    if (j.premio && j.ganador === null) delete j.premio;
  }

  function pintarIndividual(t, w, dia, atras) {
    const n = t.semanas.indexOf(w) + 1, modo = modoDia(w, dia, n), ramas = ramasDe(modo, w, t);
    if (ramaSel === null || ramas.indexOf(ramaSel) < 0) ramaSel = ramas[0];
    const rama = ramaSel, s = estadoInd(w, dia, rama, true), e = infoEvento(modo === 'zona' ? 'x' : w.eventos[dia], n, modo === 'zona', rama);
    const fin = resultadoInd(t, modo, rama, s), ids = idsInd(t, w, modo, rama).sort(function (a, b) { return persona(t, a).nombre.localeCompare(persona(t, b).nombre); });
    const chips = ramas.length > 1 ? '<div class="fila">' + ramas.map(function (r) { return '<button class="' + (r === rama ? 'activo' : '') + '" data-accion="iramas" data-valor="' + r + '">' + (r === 'H' ? 'Hombres' : 'Mujeres') + '</button>'; }).join('') + '</div>' : '';
    const nom = function (i) { return esc(persona(t, i).nombre); };
    let aviso = fin ? fin : s.duel.length ? (s.st ? { prev: 'Ronda previa', semi: 'Semifinal', bronce: 'Por el bronce', final: 'Final' }[s.st] + ': ' : '') + nom(s.duel[0]) + ' vs ' + nom(s.duel[1]) : 'Sortea el duelo';
    const torneo = modo === 'medalla' || modo === 'trans';
    const estado = function (id) {
      if (torneo && s.champ && s.champ[0] === id) return [s.cofre ? '🎁 Abre el cofre' : s.boveda ? '🔓 Abre la bóveda' : modo === 'trans' ? '🌟 Ganó la transferible' : '🥇 Oro', 1];
      if (torneo && s.champ && s.champ[1] === id && modo === 'medalla') return ['🥈 Plata', 1];
      if (modo === 'medalla' && s.br === id) return ['🥉 Bronce', 1];
      if (modo === 'zona' && s.safe.indexOf(id) >= 0) return ['✔ A salvo', 1];
      if (modo === 'ruta' && vidaInd(s, modo, id) <= 0) return ['✖ Eliminado', 0];
      if (fin && torneo) return ['✖ Eliminado', 0];
      if (!fin && s.duel.indexOf(id) >= 0) return ['⚔️ En duelo', 1];
      if (!torneo || !s.st || (s.next || []).indexOf(id) >= 0 || (s.q || []).some(function (d) { return d.indexOf(id) >= 0; })) return ['● Sigue en competencia', 1];
      if (modo === 'medalla' && !s.br && s.sl.indexOf(id) >= 0) return ['Va por el bronce', 1];
      return ['✖ Eliminado', 0];
    };
    const carta = function (id) {
      const p = persona(t, id), enDuelo = !fin && s.duel.indexOf(id) >= 0, e2 = estado(id);
      return '<div class="carta" style="border-color:' + (!e2[1] ? '#55556E' : enDuelo ? '#FFFFFF' : t.equipos[p.equipo].color) + (e2[1] ? '' : ';filter:grayscale(1);opacity:.55') + '">' + avatar(t, p) + '<b>' + esc(p.nombre) + '</b>' +
        '<span class="vidas">' + (e2[1] && (modo === 'ruta' || enDuelo) && modo !== 'zona' ? '♥ '.repeat(Math.max(vidaInd(s, modo, id), 0)) : '') + '</span>' +
        '<span>' + e2[0] + '</span></div>';
    };
    const grupo = function (titulo, l) { return l.length ? '<h2>' + titulo + ' (' + l.length + ')</h2><div class="cartas">' + l.map(carta).join('') + '</div>' : ''; };
    const jugaron = (s.ids || ids).slice().sort(function (a, b) { return persona(t, a).nombre.localeCompare(persona(t, b).nombre); });
    const cartas = grupo('En competencia', jugaron.filter(function (i) { return estado(i)[1]; })) + grupo('Eliminados', jugaron.filter(function (i) { return !estado(i)[1]; }));
    const sorteando = girando && girandoDia === dia;
    return atras + '<h1>' + e[0] + ' ' + esc(e[1]).toUpperCase() + '</h1>' + chips + '<div class="aviso">' + e[2] + '</div>' + (modo === 'zona' && w.golden && persona(t, w.golden).rama === rama ? '<div class="aviso">👑 ' + esc(persona(t, w.golden).nombre) + ' es el Golden One: inmune, no juega esta zona.</div>' : '') +
      caja(sorteando ? REEL : fin ? '<div class="victoria" style="font-size:36px">' + fin + '</div>' :
        s.duel.length ? versus(t, s.duel, function (x) { return 'data-accion="iganar" data-dia="' + dia + '" data-rama="' + rama + '" data-valor="' + x + '"'; }, modo === 'zona' ? null : { [s.duel[0]]: vidaInd(s, modo, s.duel[0]), [s.duel[1]]: vidaInd(s, modo, s.duel[1]) }, s.st ? aviso.split(':')[0] : '') :
        botonSorteo('data-accion="isortear" data-dia="' + dia + '" data-rama="' + rama + '"', 'Sortear duelo')) +
      premioBoveda(t, w, s) + premioCofre(s) + cartas +
      '<div class="fila">' + (s.hist && s.hist.length && !sorteando ? '<button data-accion="ideshacer" data-dia="' + dia + '" data-rama="' + rama + '">↩ Deshacer último duelo</button>' : '') + 
      '<button class="peligro" data-accion="ireiniciar" data-dia="' + dia + '" data-rama="' + rama + '">Empezar de nuevo</button></div>';
  }

  function pintarCompetencias(id) {
    const t = datos.temporadas.find(function (x) { return x.id === id; });
    if (!t) return '<a class="atras" href="#/">← Inicio</a><div class="vacio">No encontré esa temporada.</div>';
    const w = semanaHabilitada(t);
    const atras = '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a><h1>COMPETENCIAS</h1>';
    const accesoEtapa = hayEtapa(t) ? '<div class="fila"><a class="btn principal" href="#/temporada/' + t.id + '/etapa">🛡️ Etapa individual</a></div>' : '';
    if (!w) return atras + '<div class="vacio">No hay una semana en juego. Entra al Cronograma y toca "Habilitar semana".</div><div class="fila"><a class="btn principal" href="#/temporada/' + t.id + '/cronograma">Ir al Cronograma</a></div>' + accesoEtapa;
    const n = t.semanas.indexOf(w) + 1, zona = hayZona(w);
    const dias = DIAS.map(function (dia, i) {
      const z = i === 0 && zona, clave = w.eventos[i], e = infoEvento(z ? 'x' : clave, n, z, w.riesgo[0]);
      const j = w.juegos && w.juegos[i];
      let boton = '<span class="proximo">Próximamente</span>';
      const mi = modoDia(w, i, n), listo = mi && ramasDe(mi, w, t).every(function (r) { const s = estadoInd(w, i, r, false); return s && resultadoInd(t, mi, r, s); });
      if (rutaCerrada(t, w, i)) return tarjetaDia(dia, DIA_CERRADO, null, '', '', null);
      if (medallasCerradas(t, w, i, n)) return tarjetaDia(dia, DIA_SIN_MEDALLAS, null, '', '', null);
      const rutaEq = esRutaEq(w, i, n);
      if (esTokenDia(t, w, i)) boton = '<a class="btn principal" href="#/temporada/' + t.id + '/competencias/' + i + '">🛡️ Cierre de tokens</a>';
      else if (rutaEq) {
        const hechas = ['H', 'M'].map(function (r) { return juegoRuta(w, i, r, false); });
        const todo = hechas.every(function (x) { return x && x.ganador !== null; });
        boton = '<a class="btn principal" href="#/temporada/' + t.id + '/competencias/' + i + '">' + (todo ? '👁️ Ver' : hechas.some(Boolean) ? 'Continuar' : 'Jugar') + '</a>';
      }
      else if (mi) boton = '<a class="btn principal" href="#/temporada/' + t.id + '/competencias/' + i + '">' + (listo ? '👁️ Ver' : 'Jugar') + '</a>';
      else if (!z && JUGABLES.indexOf(clave) >= 0) boton = '<a class="btn principal" href="#/temporada/' + t.id + '/competencias/' + i + '">' + (j && j.ganador !== null ? '👁️ Ver' : j ? 'Continuar' : 'Jugar') + '</a>';
      if (i === 4 && (hayTercera(w) || (w.juegos && w.juegos.s3))) boton += '<a class="btn" href="#/temporada/' + t.id + '/competencias/s3">🔥 Tercera</a>';
      return tarjetaDia(dia, e, e[2], boton, tipoEvento(clave, n, z), resultadoDia(t, w, n, i));
    }).join('');
    return atras + '<div class="aviso">Semana ' + n + ' en juego</div>' + avisoTokens(t, w) + '<div class="dias" style="grid-template-columns:repeat(7,minmax(0,1fr))">' + dias + tarjetaDia('Sábado', infoEvento('sabado'), null, w.nominados ? '<a class="btn principal" href="#/temporada/' + t.id + '/competencias/5">' + (w.juegos && w.juegos[5] ? (w.juegos[5].ganador !== null ? '👁️ Ver' : 'Continuar') : 'Jugar') + '</a>' : '<span class="proximo">Faltan nominados</span>', 'Equipo', estadoSabado(t, w)) + tarjetaDia('Domingo', ['💔', 'Eliminación', 'Se nominan 3 y uno sale de la competencia.', '#C77DFF'], null, '<a class="btn principal" href="#/temporada/' + t.id + '/competencias/elim">' + (w.elim && w.elim.fuera ? '👁️ Ver' : w.nominados ? 'Continuar' : 'Nominar') + '</a>', 'Individual', domingoRes(t, w)) + '</div>' + accesoEtapa;
  }

  // Victorias de cada persona en las rondas normales de este juego
  function victoriasEn(j) {
    const w = {};
    j.rondas.forEach(function (r) { if (r.tipo) return; r.duelos.forEach(function (d) { if (d.ganador === null) return; const id = d.ganador === 0 ? d.a : d.b; w[id] = (w[id] || 0) + 1; }); });
    return w;
  }

  function usadosEnRonda3(j) {
    const u = [];
    j.rondas.forEach(function (r) { if (r.tipo === 'r3') r.duelos.forEach(function (d) { u.push(d.a, d.b); }); });
    return u;
  }

  // Ronda 3 (la eliges tú): un duelo de hombres, luego uno de mujeres... entre los que más han ganado
  function panelRonda3(t, j, dia) {
    const w = victoriasEn(j), c = t.equipos, rama = j.rondas.filter(function (r) { return r.tipo === 'r3'; }).length % 2 === 0 ? 'H' : 'M';
    const cols = [0, 1].map(function (k) {
      const cand = juegan(t, j).filter(function (p) { return p.equipo === k && p.rama === rama; });
      const max = Math.max.apply(null, cand.map(function (p) { return w[p.id] || 0; }));
      return '<div class="columna" style="border-color:' + c[k].color + '"><h2 style="color:' + c[k].color + '">' + esc(c[k].nombre) + ' · ' + max + ' victorias</h2><div class="selector">' +
        cand.filter(function (p) { return (w[p.id] || 0) === max; }).map(function (p) { return '<button class="ficha' + (seleccion[k + rama] === p.id ? ' sel' : '') + '" style="border-color:' + c[k].color + '" data-accion="elegir" data-clave="' + k + rama + '" data-valor="' + p.id + '">' + esc(p.nombre) + '</button>'; }).join('') + '</div></div>';
    }).join('');
    const listo = seleccion['0' + rama] && seleccion['1' + rama];
    return '<div class="aviso">⭐ Ronda de los mejores · duelo de ' + (rama === 'H' ? 'hombres' : 'mujeres') + '. Elige uno por equipo (aparecen los que más han ganado).</div><div class="columnas">' + cols + '</div>' +
      '<div class="fila"><button class="principal" data-accion="confirmar" data-tipo="r3" data-rama="' + rama + '" data-dia="' + dia + '"' + (listo ? '' : ' disabled') + '>⚔️ Empezar duelo</button></div>';
  }

  // Relevo mixto en 9-9: de cada equipo, un hombre y una mujer entre los que tienen más victorias
  function panelRelevo(t, j, dia) {
    const w = victoriasEn(j), c = t.equipos;
    const cols = [0, 1].map(function (k) {
      return '<div class="columna" style="border-color:' + c[k].color + '"><h2 style="color:' + c[k].color + '">' + esc(c[k].nombre) + '</h2>' + ['H', 'M'].map(function (r) {
        const todos = juegan(t, j).filter(function (p) { return p.equipo === k && p.rama === r; });
        const libres = todos.filter(function (p) { return usadosEnRonda3(j).indexOf(p.id) < 0; });
        const cand = libres.length ? libres : todos;   // quien jugó la ronda 3 no entra al relevo
        const max = Math.max.apply(null, cand.map(function (p) { return w[p.id] || 0; }));
        return '<b>' + (r === 'H' ? 'Hombre' : 'Mujer') + ' · ' + max + ' victorias' + (libres.length ? '' : ' · nadie libre, elige tú') + '</b><div class="selector">' +
          cand.filter(function (p) { return (w[p.id] || 0) === max; }).map(function (p) { return '<button class="ficha' + (seleccion[k + r] === p.id ? ' sel' : '') + '" style="border-color:' + c[k].color + '" data-accion="elegir" data-clave="' + k + r + '" data-valor="' + p.id + '">' + esc(p.nombre) + '</button>'; }).join('') + '</div>';
      }).join('') + '</div>';
    }).join('');
    const listo = ['0H', '0M', '1H', '1M'].every(function (k) { return seleccion[k]; });
    return '<div class="aviso">⚡ 9-9: relevo mixto. Elige un hombre y una mujer de cada equipo (aparecen los de más victorias).</div><div class="columnas">' + cols + '</div>' +
      '<div class="fila"><button class="principal" data-accion="confirmar" data-dia="' + dia + '"' + (listo ? '' : ' disabled') + '>⚡ Empezar relevo</button></div>';
  }

  function pintarDuelo(id, dia) {
    const t = datos.temporadas.find(function (x) { return x.id === id; }), w = t && semanaHabilitada(t);
    const atras = '<a class="atras" href="#/temporada/' + id + '/competencias">← Competencias</a>';
    if (w && typeof dia === 'number' && medallasCerradas(t, w, dia, t.semanas.indexOf(w) + 1)) return atras + '<div class="vacio">🔒 Ya quedan solo 4 por rama: este día no se juega por medallas.</div>';
    if (w && typeof dia === 'number' && rutaCerrada(t, w, dia)) return atras + '<div class="vacio">🔒 Los tokens ya cerraron: este día no se juega.</div>';
    if (w && dia === 's3') return pintarTercera(t, w, atras);
    if (w && dia === 'elim') return pintarElim(t, w, atras);
    if (w && typeof dia === 'number' && esTokenDia(t, w, dia)) return pintarToken(t, w, dia, atras);
    if (w && esRutaEq(w, dia, t.semanas.indexOf(w) + 1)) return pintarRutaEq(t, w, dia, atras);
    if (w && modoDia(w, dia, t.semanas.indexOf(w) + 1)) return pintarIndividual(t, w, dia, atras);
    if (w && dia === 5 && !w.nominados) return atras + '<div class="vacio">Primero confirma los nominados (entra a Eliminación).</div>';
    if (!w || (dia !== 5 && JUGABLES.indexOf(w.eventos[dia]) < 0) || (dia === 0 && hayZona(w))) return atras + '<div class="vacio">Este juego no está disponible.</div>';
    const j = juegoActual(t, dia), n = t.semanas.indexOf(w) + 1, e = infoEvento(w.eventos[dia], n, false, null);
    const ini = iniciales(w, dia), p = puntos(j, ini), c = t.equipos;
    const ult = j.rondas[j.rondas.length - 1];
    const abierta = ult && ult.duelos.some(function (d) { return d.ganador === null; }) && j.ganador === null;
    const nn = p[0] === 9 && p[1] === 9 && j.ganador === null;
    const relevoAbierto = ult && ult.tipo === 'relevo' && ult.duelos[0].ganador === null;
    let nReg = 0, n3 = 0;
    const rondas = j.rondas.map(function (r, ri) {
      const esRelevo = r.tipo === 'relevo';
      if (!esRelevo && !r.tipo) nReg++;
      return '<div class="ronda"><h2>' + (esRelevo ? 'Relevo mixto 2 vs 2' : r.tipo === 'r3' ? '⭐ Ronda de los mejores · duelo ' + (n3 = n3 + 1) : 'Ronda ' + nReg) + '</h2>' + r.duelos.map(function (d, di) {
        const cerrado = d.ganador === null && (j.ganador !== null || (nn && !esRelevo));
        const nombres = function (x) { return Array.isArray(x) ? x.map(function (pid) { const q = persona(t, pid); return marca(q.rama) + esc(q.nombre); }).join(' + ') : esc(persona(t, x).nombre); };
        const lado = function (k, x) { return '<button class="lado" style="border-color:' + c[k].color + ';' + (d.ganador === k ? 'background:' + c[k].color : '') + '" data-accion="ganar" data-dia="' + dia + '" data-ronda="' + ri + '" data-duelo="' + di + '" data-valor="' + k + '"' + (cerrado ? ' disabled' : '') + '>' + (d.ganador === k ? '★ ' : '') + nombres(x) + '</button>'; };
        return '<div class="duelo' + (cerrado ? ' proximo' : '') + '"><span class="rama">' + (esRelevo ? '⚡' : '⚔️') + '</span>' + lado(0, d.a) + '<b>vs</b>' + lado(1, d.b) + '</div>';
      }).join('') + '</div>';
    }).join('');
    let accion;
    // La ronda de los mejores (1 hombre y 1 mujer) solo se juega con el marcador en 8-8, 9-7 o 7-9
    const nMejores = j.rondas.filter(function (r) { return r.tipo === 'r3'; }).length;
    const mejoresAbierto = !!(ult && ult.tipo === 'r3' && ult.duelos[0].ganador === null && j.ganador === null);
    const entra = (p[0] === 8 && p[1] === 8) || (p[0] === 9 && p[1] === 7) || (p[0] === 7 && p[1] === 9);
    const sig = relevoAbierto || mejoresAbierto ? { d: ult.duelos[0], r: j.rondas.length - 1, i: 0 } : pendiente(j);
    if (girando) accion = caja(REEL + '<div class="aviso">🎰 Sorteando la ronda ' + (nReg + 1) + '…</div>');
    else if (j.ganador !== null) accion = caja('<div class="victoria">🏆 GANA EL EQUIPO ' + esc(c[j.ganador].nombre).toUpperCase() + '</div>');
    else if (nn && !relevoAbierto) accion = panelRelevo(t, j, dia);
    else if (relevoAbierto || mejoresAbierto) accion = caja(versus(t, [sig.d.a, sig.d.b], function (x, k) { return 'data-accion="ganar" data-dia="' + dia + '" data-ronda="' + sig.r + '" data-duelo="' + sig.i + '" data-valor="' + k + '"'; }, null, relevoAbierto ? '⚡ Relevo mixto' : '⭐ Ronda de los mejores'));
    else if (nMejores === 1 || (nMejores === 0 && entra)) accion = panelRonda3(t, j, dia);
    else if (sig) accion = caja(versus(t, [sig.d.a, sig.d.b], function (x, k) { return 'data-accion="ganar" data-dia="' + dia + '" data-ronda="' + sig.r + '" data-duelo="' + sig.i + '" data-valor="' + k + '"'; }, null, relevoAbierto ? '⚡ Relevo mixto' : ''));
    else accion = caja(botonSorteo('data-accion="sortear" data-dia="' + dia + '"', 'Sortear ronda ' + (nReg + 1)));
    if (dia === 5) accion += premioSabado(t, w);
    if (dia === 5 && !j.ids && elegidosSabado(t, w).empates.length) {
      if (elegidosSabado(t, w).empates.every(function (x) { return x.listo; })) accion = panelEmpates(t, w) + accion;
      else accion = panelEmpates(t, w);
    }
    return atras + '<h1>' + e[0] + ' ' + esc(e[1]).toUpperCase() + '</h1>' +
      '<div class="marcador"><span style="color:' + c[0].color + '">' + esc(c[0].nombre) + '</span><b>' + p[0] + '</b><i>-</i><b>' + p[1] + '</b><span style="color:' + c[1].color + '">' + esc(c[1].nombre) + '</span></div>' +
      '<div class="aviso">Gana el primer equipo en llegar a ' + MARCA_META + (ini[0] + ini[1] ? ' · empieza con 2 puntos ' + esc(c[ini[0] ? 0 : 1].nombre) + ' por la ventaja' : '') + '</div>' +
      accion + historial(rondas, String(dia)) +
      (j.rondas.length ? '<div class="fila"><button class="peligro" data-accion="reiniciarJuego" data-dia="' + dia + '">Borrar y empezar de nuevo</button></div>' : '');
  }

  // ----- blindaje por tokens: se cierra cuando faltan 4 eliminaciones para llegar a 4 y 4 -----
  function semanaCierre(t) {
    return (t.semanas || []).findIndex(function (w) {
      const a = activos(t, w), h = a.filter(function (p) { return p.rama === 'H'; }).length;
      return Math.max(0, h - 4) + Math.max(0, a.length - h - 4) <= 4;
    });
  }
  // Quiénes aún pueden ganarlo: el líder y quien esté a 1 token (si hay varios líderes, solo ellos)
  function aspirantes(t, rama) {
    const c = semanaCierre(t);
    const antes = resumenTemporada(Object.assign({}, t, { semanas: t.semanas.slice(0, c), etapa: null })).filas;
    const l = activos(t, t.semanas[c]).filter(function (p) { return p.rama === rama; }).map(function (p) { return { id: p.id, tk: antes.find(function (a) { return a.p.id === p.id; }).tokens }; });
    const max = Math.max.apply(null, l.map(function (x) { return x.tk; }));
    const lideres = l.filter(function (x) { return x.tk === max; });
    const jug = lideres.length > 1 ? lideres : l.filter(function (x) { return x.tk >= max - 1; });
    return { max: max, lista: jug.sort(function (a, b) { return b.tk - a.tk; }) };
  }
  function juegoToken(t, rama) {
    const w = t.semanas[semanaCierre(t)];
    return w && Object.keys(w.juegos || {}).map(function (k) { return k.split('-')[1] === 'tk' + rama ? w.juegos[k] : null; }).find(Boolean);
  }
  function blindado(t, rama) {
    const a = aspirantes(t, rama);
    if (a.lista.length === 1) return a.lista[0].id;
    const j = juegoToken(t, rama);
    return j ? j.ganador : null;
  }
  // Blindados en la semana w (desde la semana de cierre en adelante)
  function blindados(t, w) {
    const c = semanaCierre(t);
    return c < 0 || t.semanas.indexOf(w) < c ? [] : ['H', 'M'].map(function (r) { return blindado(t, r); }).filter(Boolean);
  }
  // Después del cierre de tokens ya no se juega la ruta (ni individual ni por equipos), salvo que ese día ya tenga duelos guardados
  function rutaCerrada(t, w, dia) {
    const c = semanaCierre(t), n = t.semanas.indexOf(w);
    if (c < 0 || n <= c || w.eventos[dia] !== 'ruta' || (dia === 0 && hayZona(w))) return false;
    return !Object.keys(w.juegos || {}).some(function (k) { return String(k).split('-')[0] === String(dia); });
  }
  const DIA_CERRADO = ['🔒', 'Tokens cerrados', 'Ya se decidió quién se blindó. Este día no se juega.', '#6B7280'];

  function esTokenDia(t, w, dia) { return t.semanas.indexOf(w) === semanaCierre(t) && w.eventos[dia] === 'ruta' && !(dia === 0 && hayZona(w)); }
  function avisoTokens(t, w) {
    const c = semanaCierre(t), n = t.semanas.indexOf(w);
    if (c < 0 || n < c) return '';
    const b = blindados(t, w);
    if (b.length === 2) return '<div class="aviso">🛡️ Blindados por tokens: ' + b.map(function (i) { return esc(persona(t, i).nombre); }).join(' y ') + '</div>';
    return '<div class="aviso">⚡ Conteo de tokens cerrado. Falta decidir el blindaje en la ruta de la semana ' + (c + 1) + (t.semanas[c].eventos.indexOf('ruta') < 0 ? ' (pon una Ruta en esa semana del Cronograma)' : '') + '.</div>';
  }

  function pintarToken(t, w, dia, atras) {
    if (ramaSel !== 'H' && ramaSel !== 'M') ramaSel = 'H';
    const rama = ramaSel, a = aspirantes(t, rama), nom = function (i) { return esc(persona(t, i).nombre); };
    const cab = atras + '<h1>⚡ CIERRE DE TOKENS</h1><div class="fila">' + ['H', 'M'].map(function (r) { return '<button class="' + (r === rama ? 'activo' : '') + '" data-accion="iramas" data-valor="' + r + '">' + (r === 'H' ? GRUPO.H : GRUPO.M) + '</button>'; }).join('') + '</div>';
    const tk = {}; a.lista.forEach(function (x) { tk[x.id] = x.tk; });
    if (a.lista.length === 1) return cab + '<div class="victoria">🛡️ Token: ' + nom(a.lista[0].id) + ' queda blindado sin jugar (' + a.max + ' tokens)</div>';
    if (!w.juegos) w.juegos = {};
    const k = dia + '-tk' + rama;
    if (!w.juegos[k]) { const vidas = {}; a.lista.forEach(function (x) { vidas[x.id] = 2; }); w.juegos[k] = { jug: a.lista.map(function (x) { return x.id; }), vidas: vidas, duel: [], pl: [], reg: [], rutaGana: null, final: null, ganador: null, hist: [] }; }
    const j = w.juegos[k], vidas = j.final ? j.final.vidas : j.vidas, par = j.final ? j.final.ids : j.duel;
    const sorteando = girando && girandoDia === 'tk';
    const accion = caja(j.ganador ? '<div class="victoria">🛡️ Token: ' + nom(j.ganador) + ' queda blindado</div>' :
      sorteando ? REEL :
      par.length ? versus(t, par, function (x) { return 'data-accion="tkgana" data-dia="' + dia + '" data-id="' + x + '"'; }, vidas, j.final ? 'FINAL a 5 vidas' : '') :
      botonSorteo('data-accion="tksortear" data-dia="' + dia + '"', 'Sortear duelo'));
    return cab + '<div class="aviso">Solo juegan quienes pueden ganarlo · ruta a 2 vidas</div>' + accion +
      '<div class="cartas">' + (j.final ? j.final.ids : j.jug).map(function (i) { return cartaEtapa(t, i, vidas[i], '<span>⚡ ' + (tk[i] + (j.rutaGana === i ? 1 : 0) + (j.ganador === i && j.final ? 1 : 0)) + ' tokens</span>'); }).join('') + '</div>' +
      '<div class="fila">' + (j.hist.length && !sorteando ? '<button data-accion="tkdeshacer" data-dia="' + dia + '">↩ Deshacer</button>' : '') + '<button class="peligro" data-accion="tkreiniciar" data-dia="' + dia + '">Empezar de nuevo</button></div>';
  }

  function accionToken(t, w, accion, el) {
    const k = el.dataset.dia + '-tk' + ramaSel, id = el.dataset.id;
    let j = w.juegos[k];
    if (accion === 'tkreiniciar') { if (confirm('¿Borrar este desempate?')) delete w.juegos[k]; return; }
    if (accion === 'tkdeshacer') { const h = j.hist; if (h.length) { w.juegos[k] = JSON.parse(h.pop()); w.juegos[k].hist = h; } return; }
    const copia = Object.assign({}, j); delete copia.hist; j.hist.push(JSON.stringify(copia));
    const par = j.final ? j.final.ids : j.duel, pierde = par[0] === id ? par[1] : par[0], vidas = j.final ? j.final.vidas : j.vidas;
    vidas[pierde]--; j.reg.push([id, pierde]);
    if (j.final) { if (!vidas[pierde]) j.ganador = id; return; }
    j.duel = [];
    const vivos = j.jug.filter(function (i) { return j.vidas[i] > 0; });
    if (vivos.length > 1) return;
    const a = aspirantes(t, ramaSel), lider = a.lista.filter(function (x) { return x.tk === a.max; })[0].id;
    j.rutaGana = vivos[0];
    if (a.lista.find(function (x) { return x.id === vivos[0]; }).tk === a.max) j.ganador = vivos[0];
    else { const v = {}; v[vivos[0]] = 5; v[lider] = 5; j.final = { ids: [vivos[0], lider], vidas: v }; }
  }

  // ----- estadísticas: salón general y tarjeta de atleta -----
  const filtro = { temp: 'T', rama: 'T', ord: 'Efectividad', vista: 'lista', ordT: 'duelos' };
  // Piezas comunes de las tablas: pastillas de color y barra de efectividad
  function pc(n) { return '<span class="pil c">' + n + '</span>'; }
  function pv(n) { return '<span class="pil v">' + n + '</span>'; }
  function pd(n) { return '<span class="pil d">' + n + '</span>'; }
  function barra(v, n) {
    if (!n) return '—';
    const x = Math.round(100 * v / n);
    return '<div class="barra"><div class="b"><i style="width:' + x + '%"></i></div><span>' + (100 * v / n).toFixed(1) + '%</span></div>';
  }
  function eq(color) { return '<tr class="fila-eq" style="--eq:' + color + '">'; }
  function trio(v, n) { return pc(n) + ' ' + pv(v) + ' ' + pd(n - v); }   // carreras · victorias · derrotas

  // Semanas normales + semanas de la etapa individual + gran final, todas con sus duelos
  function periodos(t) {
    const l = (t.semanas || []).map(function (w, i) { return { nombre: 'Semana ' + (i + 1), juegos: w.juegos || {}, semana: w, cerrada: !!(w.elim && w.elim.fuera) }; });
    const e = t.etapa;
    if (!e) return l;
    e.historial.concat([e]).forEach(function (x, i) {
      const j = x.blind.concat(Object.values(x.elim));
      if (j.length) l.push({ nombre: 'Etapa individual ' + (i ? 'B' : 'A'), juegos: j, cerrada: ['H', 'M'].every(function (r) { return x.elim[r] && x.elim[r].fuera; }) });
    });
    if (e.final) l.push({ nombre: 'Gran final', final: true, juegos: e.final.H.circuitos.concat(e.final.M.circuitos) });
    return l;
  }

  function resumenTemporada(t) {
    const per = periodos(t), global = marcas(per), r = {};
    t.participantes.forEach(function (p) {
      const g = global[p.id] || { v: 0, n: 0 };
      r[p.id] = { p: p, t: t, v: g.v, n: g.n, rec: 0, semanas: [], oro: 0, plata: 0, bronce: 0, trans: 0, tokens: 0, ev: 0, en: 0 };
    });
    const records = [];
    per.forEach(function (x) {
      const m = marcas([x]);
      ['H', 'M'].forEach(function (rama) {
        const ids = Object.keys(m).filter(function (i) { return r[i] && r[i].p.rama === rama; });
        if (!ids.length) return;
        ids.forEach(function (i) { r[i].semanas.push({ nombre: x.nombre, v: m[i].v, n: m[i].n }); });
        if (!x.cerrada) return;   // el récord se entrega hasta después del eliminado
        const max = Math.max.apply(null, ids.map(function (i) { return efec(m, i); }));
        const mejores = ids.filter(function (i) { return efec(m, i) === max; });
        mejores.forEach(function (i) { r[i].rec++; });
        records.push({ t: t, semana: x.nombre, rama: rama, ids: mejores, valor: max });
      });
    });
    (t.semanas || []).forEach(function (w, n) {
      Object.keys(w.juegos || {}).forEach(function (k) {
        const j = w.juegos[k], partes = k.split('-'), dia = Number(partes[0]), rama = partes[1];
        if (j.boveda || j.cofre) { (j.cofres || []).forEach(function (x) { if (/^(oro|plata|bronce)$/.test(x.p) && r[x.de]) r[x.de][x.p]++; }); if (j.robo) { if (r[j.champ[0]]) r[j.champ[0]][j.robo.tipo]++; if (r[j.robo.de]) r[j.robo.de][j.robo.tipo]--; } }
        else if (j.champ) { if (rama === 'T') r[j.champ[0]] && r[j.champ[0]].trans++; else [['oro', j.champ[0]], ['plata', j.champ[1]], ['bronce', j.br]].forEach(function (x) { if (r[x[1]]) r[x[1]][x[0]]++; }); }
        else if (/^tk/.test(rama)) { if (r[j.rutaGana]) r[j.rutaGana].tokens++; if (j.final && r[j.ganador]) r[j.ganador].tokens++; }
        else if (/^eq/.test(rama) && j.ganador !== null) {
          const suyos = {};
          j.rondas.forEach(function (x) { x.duelos.forEach(function (d) { if (d.ganador !== null) suyos[j.ganador === 0 ? d.a : d.b] = 1; }); });
          Object.keys(suyos).forEach(function (i) { if (r[i]) r[i].tokens++; });
        } else if ((rama === 'H' || rama === 'M') && w.eventos[dia] === 'ruta' && (n + 1) % 4 !== 0 && !(dia === 0 && hayZona(w))) {
          const vivos = jugadoresInd(t, w, 'ruta', rama, j).map(function (i) { return persona(t, i); }).filter(function (p) { return vidaInd(j, 'ruta', p.id) > 0; });
          if (vivos.length === 1) r[vivos[0].id].tokens++;
        }
      });
      // las eliminaciones antes de la etapa individual llevan su propio conteo
      ((w.elim && w.elim.reg) || []).forEach(function (d) { if (r[d[0]]) { r[d[0]].ev++; r[d[0]].en++; } if (r[d[1]]) r[d[1]].en++; });
    });
    const pr = premios(t);
    Object.values(r).forEach(function (a) {
      a.golden = (t.semanas || []).filter(function (w) { return w.golden === a.p.id; }).length;
      a.tr = pr[a.p.id] ? Math.max(pr[a.p.id].trans, 0) : 0;
      if (pr[a.p.id]) { a.oro = pr[a.p.id].oro; a.plata = pr[a.p.id].plata; a.bronce = pr[a.p.id].bronce; }
      const lugar = t.etapa && t.etapa.fuera[a.p.id];
      a.estado = a.p.eliminado ? '💔 Semana ' + a.p.eliminado : lugar ? lugar + '.º lugar' : t.etapa && t.etapa.final && t.etapa.final[a.p.rama].gana === a.p.id ? '🏆 Campeón' : '✅ Activo';
    });
    const sec = secuencias(t), cierre = (t.semanas || []).length ? semanaCierre(t) : -1;
    const bloq = cierre >= 0 ? ['H', 'M'].map(function (rr) { return blindado(t, rr); }) : [];
    const todos = duelosEnOrden(t), fin = (t.etapa && t.etapa.final) || {};
    const campeones = ['H', 'M'].map(function (x) { return fin[x] && fin[x].gana; }).filter(Boolean);
    Object.values(r).forEach(function (a) {
      const id = a.p.id, con = {};
      todos.forEach(function (d) { const otro = d[0] === id ? d[1] : d[1] === id ? d[0] : null; if (otro) con[otro] = (con[otro] || 0) + 1; });
      a.matagigantes = todos.some(function (d) { return d[0] === id && campeones.indexOf(d[1]) >= 0; });
      a.enEtapa = !!(t.etapa && [].concat(t.etapa.ids).indexOf(id) >= 0);
      a.rivalMax = Math.max.apply(null, [0].concat(Object.values(con)));
      // verdugo: ganó la carrera que sacó a alguien en domingo
      a.verdugo = (t.semanas || []).filter(function (w) { const e = w.elim; return e && e.fuera && e.reg.some(function (x) { return x[0] === id && x[1] === e.fuera; }) && e.reg.filter(function (x) { return x[1] === e.fuera; }).slice(-1)[0][0] === id; }).length;
      const q = rachasDe(sec[a.p.id] || []);
      a.rachaActual = q.actual; a.rachaMejor = q.mejor;
      a.nominaciones = (t.semanas || []).filter(function (w) { return w.nominados && w.nominados.indexOf(a.p.id) >= 0; }).length;
      a.fuera = !!(a.p.eliminado || (t.etapa && t.etapa.fuera[a.p.id]));
      a.blindadoTokens = bloq.indexOf(a.p.id) >= 0;
      a.campeon = !!(t.etapa && t.etapa.final && t.etapa.final[a.p.rama].gana === a.p.id);
      a.logros = LOGROS.map(function (l) { return { icono: l[0], nombre: l[1], desc: l[2], ok: !!l[3](a) }; });
    });
    return { filas: Object.values(r), records: records };
  }

  function chips(clave, lista) {
    return '<div class="fila">' + lista.map(function (x) { return '<button class="' + (filtro[clave] === x[0] ? 'activo' : '') + '" data-accion="filtro" data-clave="' + clave + '" data-valor="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>';
  }
  function porc(v, n) { return n ? (100 * v / n).toFixed(2) + '%' : '—'; }
  function enlace(t, p) { return '<a class="atras" href="#/atleta/' + t.id + '/' + p.id + '">' + marca(p.rama) + esc(p.nombre) + '</a>'; }

  function pintarGeneral() {
    const usadas = datos.temporadas.filter(function (t) { return filtro.temp === 'T' || t.id === filtro.temp; });
    let filas = [], records = [];
    usadas.forEach(function (t) { const x = resumenTemporada(t); filas = filas.concat(x.filas); records = records.concat(x.records); });
    const clave = { Efectividad: function (a) { return a.v / (a.n || 1); }, Victorias: function (a) { return a.v; }, Carreras: function (a) { return a.n; }, 'Récords': function (a) { return a.rec; }, Medallas: function (a) { return a.oro * 10000 + a.plata * 100 + a.bronce; }, Tokens: function (a) { return a.tokens; } }[filtro.ord];
    filas = filas.filter(function (a) { return (filtro.rama === 'T' || a.p.rama === filtro.rama); })
      .sort(function (a, b) { return clave(b) - clave(a) || b.v / (b.n || 1) - a.v / (a.n || 1) || b.v - a.v; });
    const dato = function (a) { return a.t.nombre + ' · ' + (filtro.ord === 'Efectividad' ? porc(a.v, a.n) : filtro.ord === 'Victorias' ? a.v + ' victorias' : filtro.ord === 'Carreras' ? a.n + ' carreras' : filtro.ord === 'Medallas' ? '🥇' + a.oro + ' 🥈' + a.plata + ' 🥉' + a.bronce : filtro.ord === 'Tokens' ? '⚡ ' + a.tokens : a.rec + ' récords'); };
    const podio = '<div class="podio">' + [[1, '🥈', '#C9D3E0', 170], [0, '👑', '#FFD23F', 205], [2, '🥉', '#FF9A4D', 145]].filter(function (x) { return filas[x[0]] && filas[x[0]].n; }).map(function (x) {
      return '<div style="height:' + x[3] + 'px;border-color:' + x[2] + ';box-shadow:0 0 22px ' + x[2] + '88"><span class="corona">' + x[1] + '</span>' + enlace(filas[x[0]].t, filas[x[0]].p) + '<small>' + esc(dato(filas[x[0]])) + '</small></div>';
    }).join('') + '</div>';
    const columnas = [['🏁 Carreras', function (a) { return pc(a.n); }], ['✅ Victorias', function (a) { return pv(a.v); }], ['❌ Derrotas', function (a) { return pd(a.n - a.v); }], ['📈 Efectividad', function (a) { return barra(a.v, a.n); }],
      ['🏆 Récords', function (a) { return a.rec; }], ['👑 Golden', function (a) { return a.golden; }], ['🥇', function (a) { return a.oro; }], ['🥈', function (a) { return a.plata; }], ['🥉', function (a) { return a.bronce; }],
      ['🔥 Mejor racha', function (a) { return a.rachaMejor; }], ['🏅 Logros', function (a) { return a.logros.filter(function (l) { return l.ok; }).length + '/' + a.logros.length; }], ['🌟 Transf.', function (a) { return a.tr; }], ['⚡ Tokens', function (a) { return a.tokens; }], ['💔 Eliminaciones', function (a) { return a.en ? porc(a.ev, a.en) : '—'; }], ['Estado', function (a) { return a.estado; }]];
    const tabla = '<div class="ancho completa"><table><tr><th>#</th><th>Atleta</th>' + columnas.map(function (c) { return '<th>' + c[0] + '</th>'; }).join('') + '<th>Temporada</th></tr>' + filas.map(function (a, i) {
      return eq(a.t.equipos[a.p.equipo].color) + '<td>' + (i + 1) + '</td><td>' + avatar(a.t, a.p) + ' ' + enlace(a.t, a.p) + '</td>' + columnas.map(function (c) { return '<td>' + c[1](a) + '</td>'; }).join('') + '<td>' + esc(a.t.nombre) + '</td></tr>';
    }).join('') + '</table></div>';
    // récords plegados: un bloque por temporada y una fila por semana
    const temps = records.map(function (x) { return x.t; }).filter(function (t, i, l) { return l.indexOf(t) === i; });
    const lista = records.length ? '<h2>🏆 Récords semanales</h2><p style="margin:0">Toca una temporada para abrirla.</p>' + temps.map(function (t) {
      const suyos = records.filter(function (x) { return x.t === t; }), semanas = suyos.map(function (x) { return x.semana; }).filter(function (v, i, l) { return l.indexOf(v) === i; });
      const celda = function (sem, rama) {
        return suyos.filter(function (x) { return x.semana === sem && x.rama === rama; }).map(function (x) {
          return x.ids.map(function (i) { return avatar(t, persona(t, i)) + ' ' + esc(persona(t, i).nombre); }).join(' · ') + ' <b>' + Math.round(x.valor) + '%</b>'; }).join('') || '—';
      };
      return '<details class="ronda"><summary style="cursor:pointer;font-size:20px;font-weight:700">' + esc(t.nombre) + ' · ' + semanas.length + ' semanas</summary><div class="ancho"><table><tr><th>Semana</th><th>🏃‍♂️ Varonil</th><th>🏃‍♀️ Femenil</th></tr>' +
        semanas.map(function (v) { return '<tr><td>' + v + '</td><td>' + celda(v, 'H') + '</td><td>' + celda(v, 'M') + '</td></tr>'; }).join('') + '</table></div></details>';
    }).join('') : '';
    return (anterior.indexOf('#/temporada') === 0 ? '<a class="atras" href="' + anterior + '">← Volver a la temporada</a>' : '<a class="atras" href="#/">← Inicio</a>') + '<h1>SALÓN GENERAL</h1>' + '<div class="filtros">' + chips('temp', [['T', 'Todas las temporadas']].concat(datos.temporadas.map(function (t) { return [t.id, t.nombre]; }))) +
      chips('rama', [['T', 'Todos'], ['H', 'Hombres'], ['M', 'Mujeres']]) + chips('ord', ['Efectividad', 'Victorias', 'Carreras', 'Récords', 'Medallas', 'Tokens'].map(function (o) { return [o, o]; })) + '</div>' +
      (filas.length ? podio + tabla + lista : '<div class="vacio">Todavía no hay duelos anotados.</div>');
  }

  let anterior = '#/', actualRuta = '';
  let origen = '#/general';   // última pantalla antes de abrir una ficha
  function volver() { return '<a class="atras" href="' + origen + '">← ' + (origen.indexOf('#/temporada') === 0 ? 'Volver a la temporada' : 'Volver al Salón general') + '</a>'; }

  // Efectividad de cada semana: gráfica corta + tabla con color
  function tablaSemanal(t, a) {
    const c = t.equipos[a.p.equipo].color, l = a.semanas;
    if (!l.length) return '<div class="ronda"><h2>📆 Semana por semana</h2><div class="vacio">Sin duelos todavía.</div></div>';
    const corto = function (nombre) { return nombre.replace('Semana ', 'S').replace('Etapa individual ', 'E').replace('Gran final', 'Final'); };
    const W = 900, H = 170, L = 44, R = 16, T = 14, B = 30, aw = W - L - R, ah = H - T - B;
    const X = function (k) { return L + (l.length === 1 ? aw / 2 : aw * k / (l.length - 1)); }, Y = function (p) { return T + ah * (1 - p / 100); };
    const pts = l.map(function (x, k) { return X(k) + ',' + Y(100 * x.v / x.n); });
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="grafica" role="img" aria-label="Efectividad por semana">';
    [0, 50, 100].forEach(function (p) { svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(p) + '" y2="' + Y(p) + '" stroke="#33334F"/><text x="' + (L - 8) + '" y="' + (Y(p) + 5) + '" fill="#9CA3AF" font-size="13" text-anchor="end">' + p + '%</text>'; });
    l.forEach(function (x, k) { svg += '<text x="' + X(k) + '" y="' + (H - 8) + '" fill="#B8B8CC" font-size="12" text-anchor="middle">' + corto(x.nombre) + '</text>'; });
    if (l.length > 1) svg += '<polyline fill="none" stroke="' + c + '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" points="' + pts.join(' ') + '"/>';
    l.forEach(function (x, k) { svg += '<circle cx="' + X(k) + '" cy="' + Y(100 * x.v / x.n) + '" r="5" fill="' + c + '"><title>' + esc(x.nombre) + ': ' + (100 * x.v / x.n).toFixed(1) + '%</title></circle>'; });
    svg += '</svg>';
    const mejor = l.reduce(function (b, x) { return 100 * x.v / x.n > 100 * b.v / b.n ? x : b; }), peor = l.reduce(function (b, x) { return 100 * x.v / x.n < 100 * b.v / b.n ? x : b; });
    return '<div class="ronda"><h2>📆 Semana por semana</h2>' + svg +
      '<div class="fila"><span class="pil v">🔝 Mejor: ' + esc(mejor.nombre) + ' · ' + (100 * mejor.v / mejor.n).toFixed(1) + '%</span><span class="pil d">🔻 Más baja: ' + esc(peor.nombre) + ' · ' + (100 * peor.v / peor.n).toFixed(1) + '%</span></div>' +
      '<div class="ancho"><table><tr><th>Periodo</th><th>🏁 Carreras</th><th>✅ Victorias</th><th>❌ Derrotas</th><th>📈 Efectividad</th></tr>' + l.map(function (x) {
        return eq(c) + '<td>' + esc(x.nombre) + '</td><td>' + pc(x.n) + '</td><td>' + pv(x.v) + '</td><td>' + pd(x.n - x.v) + '</td><td>' + barra(x.v, x.n) + '</td></tr>';
      }).join('') + '</table></div></div>';
  }

  // en qué duelo de eliminación salió
  function salida(t, p) {
    const n = p.eliminado || p.antes, w = n && t.semanas[n - 1], e = w && w.elim;
    const nom = function (i) { return esc(persona(t, i).nombre); };
    if (e && e.fuera === p.id) {
      const otros = (w.nominados || []).filter(function (i) { return i !== p.id; });
      return '<div class="ronda"><h2>⚔️ Salió en la semana ' + n + (p.antes ? ' (regresó en el repechaje)' : '') + '</h2><div style="display:grid;grid-template-columns:repeat(' + Math.max(otros.length, 1) + ',minmax(0,1fr));gap:12px">' +
        otros.map(function (o) {
          const gano = e.reg.filter(function (x) { return x[0] === p.id && x[1] === o; }).length, perdio = e.reg.filter(function (x) { return x[0] === o && x[1] === p.id; }).length;
          const ult = e.reg.filter(function (x) { return x[1] === p.id; }).slice(-1)[0];
          return '<div style="background:var(--fondo);border-radius:12px;padding:12px;text-align:center">' + nom(p.id) + ' vs ' + nom(o) + '<div class="titulo" style="font-size:36px;color:' + (gano > perdio ? '#7CF29C' : gano < perdio ? '#FF6B93' : '#FFD23F') + '">' + gano + ' – ' + perdio + '</div>' +
            (ult && ult[0] === o ? '💔 Ahí se quedó' : gano > perdio ? 'Lo dominó' : gano < perdio ? 'Se le complicó' : 'Parejos') + '</div>';
        }).join('') + '</div></div>';
    }
    const lugar = t.etapa && t.etapa.fuera && t.etapa.fuera[p.id];
    return lugar ? '<div class="ronda"><h2>💔 Salió en la etapa individual: ' + lugar + '.º lugar</h2></div>' : '';
  }

  // ===== Gala de premios: repaso 1 por 1 en orden de salida =====
  let galaPaso = 0;
  const GALA_T1 = {"mxoi3xjvmmmu": "Buen inicio que no pudo sostener.", "mxoi45kdo6nk": "Nunca fue nominado y se quedó a un paso de la corona.", "mxoi4c1kjfwc": "Dominó la temporada y levantó el título.", "mxoi4gy5pwgd": "Apenas estaba calentando.", "mxoi4l35dq3c": "Le tocó abrir las salidas.", "mxoi4ptwwcdk": "Visitante frecuente del domingo, hasta que se acabó la suerte.", "mxoi4up4n5pm": "Despertó, pero ya era tarde.", "mxoi4x57yyf6": "Sobrevivió una y otra vez hasta subir al podio.", "mxoi6tr50750": "Aprovechó sus mejores momentos para asegurar su lugar.", "mxoi6x6begh7": "Empezó muy fuerte y se fue apagando.", "mxoi6ztgnwg6": "Tenía para mucho más. La salida más temprana que sorprende.", "mxoi76cskftr": "Tenía nivel para más, pero se desplomó.", "mxoi7agy8t5d": "Se fue justo cuando agarraba ritmo.", "mxoi7fr7gaf7": "Le ganaba la serie a Geo y se fue en la orilla.", "mxoi7ig6bls9": "Arrancó como promesa, pero perdió fuerza.", "mxoi7nkzhd4s": "Pareja toda la temporada, sin lograr despegar.", "mxoi7ph6514a": "No encontró el ritmo.", "mxoi7rr6lc8z": "Peleó la final contra Geo en una rivalidad parejísima.", "mxoi7ub8frgc": "Constante como pocos: casi no pisó la eliminación y fue campeona.", "mxoi7w90khov": "Fue de menos a más y cerró fuerte.", "mxsnnjl3ne3d": "La gran sorpresa: llegó más lejos de lo que muchos esperaban.", "mxsnnq8eodpd": "Sin hacer mucho ruido, llegó muy lejos.", "mxsnnvgj5fsd": "Contra los números, aguantó hasta la semana 11.", "mxsnoqgx4m2w": "Tenía números de finalista. Su salida dolió.", "mxy5ae87zoqg": "Se salvó más de una vez cuando parecía su final.", "mxy5b89zeuun": "Peleó hasta ganarse un lugar en el podio.", "mxy5jkxg1rp3": "Empezó muy bien, pero se fue apagando.", "mxy5jml0695t": "Bastó una sola nominación para terminar su camino.", "mxy5jpuocbt3": "Tuvo una segunda oportunidad y la aprovechó para llegar lejos.", "mxy5kaiis8am": "Sin hacer tanto ruido, se metió entre los cuatro mejores.", "mxy5kbortuv8": "Pasó varias veces por el domingo y aun así terminó levantando el título.", "mxy5kd7x3sqt": "Nadie corrió más que él, y ese empuje lo llevó hasta la final.", "mxy7zz2tha8k": "Le tocó abrir la lista de despedidas.", "mxy80d2govwy": "Con sus Golden One se abrió camino hasta el tercer lugar.", "mxy80e4pjd32": "Dominó la temporada y la cerró como campeona.", "mxy80h50wo0s": "Por sus números parecía que podía llegar mucho más lejos.", "mxy80jf6do6b": "Se despidió antes de poder mostrar más.", "mxy80nnw1yb6": "Dejó una de las mejores semanas de toda la temporada.", "mxy80zmlft54": "Llegó hasta la última carrera y se quedó a un paso de la corona.", "mxy8120seawa": "Nunca terminó de encontrar su nivel.", "mxy815llmcz6": "Mostró semanas muy fuertes. Merecía un poco más.", "mxy81kf8c3l8": "Aguantó más de lo que sus números hacían pensar.", "mxy84cz8eq9o": "Dio pelea hasta donde pudo.", "mxy86xzkbjzc": "Apenas estaba entrando en calor cuando le tocó salir.", "my13mutq2zxg": "El domingo fue casi su segunda casa, y resistió mucho.", "my13n25dkxiv": "Cinco nominaciones hablan de lo mucho que tuvo que pelear.", "my13n9yxh8i6": "Se quedó justo en la puerta de la etapa individual.", "my13noqlon7a": "No alcanzó a tomar ritmo.", "my14s0a7ng5y": "Entró como refuerzo y no se achicó.", "my14s5zfnc6b": "Su paso fue muy corto.", "my14saxoiqwa": "Volvió cuando parecía fuera y llegó hasta el cuarto lugar.", "my14sfgpx9w3": "Llegó con la temporada empezada y tuvo poco tiempo."};
  function duelosDeSemana(w) { return marcas([w]); }
  function semanaDestacada(t, k) {
    const w = t.semanas[k - 1], m = duelosDeSemana(w), nom = function (i) { return esc(persona(t, i).nombre); }, l = [];
    const mejor = Object.keys(m).filter(function (i) { return m[i].n >= 5; }).sort(function (a, b) { return m[b].v / m[b].n - m[a].v / m[a].n || m[b].v - m[a].v; })[0];
    if (mejor) l.push('🌟 La figura: <b>' + nom(mejor) + '</b> ganó ' + m[mejor].v + ' de ' + m[mejor].n);
    const eq = [0, 0];
    Object.values(w.juegos || {}).forEach(function (j) { if (j.rondas && (j.ganador === 0 || j.ganador === 1)) eq[j.ganador]++; });
    if (eq[0] + eq[1]) l.push('⚔️ Juegos por equipos: ' + esc(t.equipos[0].nombre) + ' ' + eq[0] + ' – ' + eq[1] + ' ' + esc(t.equipos[1].nombre));
    const fuera = w.elim && w.elim.fuera, ac = marcas(t.semanas.slice(0, k)), pct = function (i) { return ac[i] && ac[i].n ? Math.round(ac[i].v * 100 / ac[i].n) : 0; };
    if (fuera) {
      const peor = (w.nominados || []).filter(function (i) { return i !== fuera && pct(i) < pct(fuera); }).sort(function (a, b) { return pct(a) - pct(b); })[0];
      l.push(peor ? '😮 Sorpresa: salió ' + nom(fuera) + ' (' + pct(fuera) + '%) y se salvó ' + nom(peor) + ' (' + pct(peor) + '%)' : '📉 Salió quien tenía el porcentaje más bajo de los nominados');
    }
    return l;
  }
  function pintarGala(id) {
    const t = datos.temporadas.find(function (x) { return x.id === id; });
    if (!t) return '<a class="atras" href="#/">← Inicio</a>';
    const atras = '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a><h1>🏆 GALA DE PREMIOS</h1>';
    const filas = resumenTemporada(t).filas, fila = function (i) { return filas.find(function (a) { return a.p.id === i; }); };
    const fuera = (t.etapa && t.etapa.fuera) || {}, fin = (t.etapa && t.etapa.final) || {};
    const campeon = function (p) { return !!(fin[p.rama] && fin[p.rama].gana === p.id); };
    // orden: eliminados por semana, luego 4.º, 3.º, 2.º y campeones
    const orden = function (p) { if (p.eliminado) return p.eliminado; if (fuera[p.id]) return 1000 - fuera[p.id]; if (campeon(p)) return 2000; return 1500; };
    const lista = t.participantes.slice().sort(function (a, b) { return orden(a) - orden(b); });
    if (!lista.some(function (p) { return orden(p) !== 1500; })) return atras + '<div class="vacio">La gala se abre cuando haya eliminados.</div>';
    const total = lista.length + 1; galaPaso = Math.max(0, Math.min(galaPaso, total - 1));
    const nav = '<div class="fila"><button data-accion="gala" data-valor="' + (galaPaso - 1) + '"' + (galaPaso ? '' : ' disabled') + '>← Anterior</button><b>' + (galaPaso + 1) + ' de ' + total + '</b><button class="principal" data-accion="gala" data-valor="' + (galaPaso + 1) + '"' + (galaPaso < total - 1 ? '' : ' disabled') + '>Siguiente →</button></div>' +
      (galaPaso ? '<div class="fila"><button data-accion="gala" data-valor="0">⏮ Volver al inicio</button></div>' : '');
    const caja = function (h, borde) { return '<div style="background:var(--tarjeta);border-radius:16px;padding:16px;text-align:center;border:2px solid ' + (borde || '#44445F') + ';line-height:1.8">' + h + '</div>'; };
    const rejilla = function (n, l) { return '<div style="display:grid;grid-template-columns:repeat(' + n + ',minmax(0,1fr));gap:12px">' + l.map(function (x) { return caja(x); }).join('') + '</div>'; };
    if (galaPaso === lista.length) {   // premios finales
      const top = function (titulo, f, texto) { const a = filas.slice().sort(function (x, y) { return f(y) - f(x); })[0]; return titulo + '<div class="titulo" style="font-size:24px">' + esc(a.p.nombre) + '</div>' + texto(a); };
      return atras + rejilla(3, [
        top('📈 Mejor efectividad', function (a) { return a.n ? a.v / a.n : 0; }, function (a) { return porc(a.v, a.n); }),
        top('✅ Más victorias', function (a) { return a.v; }, function (a) { return a.v + ' victorias'; }),
        top('🚀 Mejor racha', function (a) { return a.rachaMejor; }, function (a) { return a.rachaMejor + ' seguidas'; }),
        top('🏆 Rey de los récords', function (a) { return a.rec; }, function (a) { return a.rec + ' récords'; }),
        top('🎖️ Más logros', function (a) { return a.logros.filter(function (l) { return l.ok; }).length; }, function (a) { return a.logros.filter(function (l) { return l.ok; }).length + ' logros'; }),
        top('⚡ Más tokens', function (a) { return a.tokens; }, function (a) { return a.tokens + ' tokens'; })
      ]) + nav;
    }
    const p = lista[galaPaso], a = fila(p.id), c = t.equipos[p.equipo].color, nom = function (i) { return esc(persona(t, i).nombre); };
    const etapa = !p.eliminado && orden(p) !== 1500;
    const resumen = p.eliminado ? caja('<h2>📅 Lo más destacado de la semana ' + p.eliminado + '</h2>' + semanaDestacada(t, p.eliminado).join('<br>'), '#3DF5FF') :
      etapa ? caja('<h2>' + (campeon(p) || !fuera[p.id] ? '🏆 La gran final' : '🛡️ Etapa individual') + '</h2>', '#FFD23F') : '';
    let mejor = null;
    t.semanas.forEach(function (w, i) { const m = duelosDeSemana(w)[p.id]; if (m && m.n >= 5 && (!mejor || m.v / m.n > mejor.v / mejor.n)) mejor = { v: m.v, n: m.n, s: i + 1 }; });
    const con = {};
    duelosEnOrden(t).forEach(function (d) { const o = d[0] === p.id ? d[1] : d[1] === p.id ? d[0] : null; if (o) { con[o] = con[o] || [0, 0]; con[o][d[0] === p.id ? 0 : 1]++; } });
    const rival = Object.keys(con).sort(function (x, y) { return con[y][0] + con[y][1] - con[x][0] - con[x][1]; })[0];
    const golden = t.semanas.filter(function (w) { return w.golden === p.id; }).length;
    const nominado = t.semanas.filter(function (w) { return (w.nominados || []).indexOf(p.id) >= 0; }).length;
    const lugar = campeon(p) ? '🏆 Campeón' + (p.rama === 'M' ? 'a' : '') : p.eliminado ? '💔 Salió en la semana ' + p.eliminado : fuera[p.id] ? fuera[p.id] + '.º lugar' : etapa ? '🥈 2.º lugar' : '✅ En competencia';
    const nota = GALA_T1[p.id];
    return atras + resumen + '<div style="text-align:center">' + avatar(t, p, true) + '<div class="titulo" style="font-size:40px;text-shadow:0 0 18px ' + c + '">' + nom(p.id) + '</div><div class="amarillo-txt">' + lugar + '</div>' + titulo(t, p) + '</div>' +
      rejilla(4, ['<b class="titulo" style="font-size:26px">' + porc(a.v, a.n) + '</b><br>efectividad', '<b class="titulo" style="font-size:26px">' + a.v + '</b><br>victorias de ' + a.n, '<b class="titulo" style="font-size:26px">' + a.rachaMejor + '</b><br>mejor racha', '<b class="titulo" style="font-size:26px">' + a.logros.filter(function (l) { return l.ok; }).length + '</b><br>logros']) +
      rejilla(2, ['🌟 <b>Su mejor semana</b><br>' + (mejor ? 'Semana ' + mejor.s + ': ganó ' + mejor.v + ' de ' + mejor.n : '—'), '⚔️ <b>Su gran rival</b><br>' + (rival ? nom(rival) + ': ' + con[rival][0] + ' – ' + con[rival][1] : '—'),
        '🎖️ <b>Vitrina</b><br>🥇 ' + a.oro + ' · 🥈 ' + a.plata + ' · 🥉 ' + a.bronce + ' · ⚡ ' + a.tokens, '👑 <b>Golden One:</b> ' + golden + '<br>❗ <b>Veces nominado:</b> ' + nominado]) +
      (nota ? caja(nota, '#FFD23F') : '') + (p.eliminado ? salida(t, p) : '') + nav;
  }

  function pintarAtleta(tid, pid) {
    const t = datos.temporadas.find(function (x) { return x.id === tid; });
    const a = t && resumenTemporada(t).filas.find(function (x) { return x.p.id === pid; });
    if (!a) return volver() + '<div class="vacio">No encontré a ese atleta.</div>';
    const c = t.equipos[a.p.equipo].color, pr = premios(t)[pid];
    const dato = function (titulo, valor) { return '<div class="carta"><span>' + titulo + '</span><b>' + valor + '</b></div>'; };
    const ef = a.n ? a.v * 100 / a.n : 0, lugar = t.etapa && t.etapa.fuera && t.etapa.fuera[pid];
    const estado = a.campeon ? '🏆 Campeón de la temporada' : a.p.eliminado ? '💔 Eliminado en la semana ' + a.p.eliminado : lugar ? '💔 ' + lugar + '.º lugar en la etapa individual' : '✅ En competencia';
    const panel = function (titulo, borde, filas) {
      return '<div style="background:var(--tarjeta);border-radius:16px;padding:16px;border-top:5px solid ' + borde + '"><h2 style="margin-bottom:6px">' + titulo + '</h2>' + filas.map(function (f) {
        return '<div style="display:flex;justify-content:space-between;gap:8px;padding:5px 0"><span>' + f[0] + '</span><b' + (f[2] ? ' style="color:' + f[2] + '"' : '') + '>' + f[1] + '</b></div>'; }).join('') + '</div>';
    };
    return volver() + '<div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap;padding:22px;border-radius:20px;border:3px solid ' + c + ';background:linear-gradient(90deg,' + c + '44,var(--tarjeta))">' + avatar(t, a.p, true) +
      '<div><h1 style="text-align:left;animation:none;text-shadow:0 0 18px ' + c + '">' + marca(a.p.rama) + esc(a.p.nombre) + '</h1><div class="amarillo-txt">' + esc(t.nombre) + ' · Equipo ' + esc(t.equipos[a.p.equipo].nombre) + '</div><div>' + estado + '</div>' + titulo(t, a.p) + '</div>' +
      '<div style="margin-left:auto;text-align:center"><div class="titulo" style="font-size:44px">' + porc(a.v, a.n) + '</div>efectividad</div></div>' +
      '<div style="height:12px;border-radius:6px;background:#2A2A45"><div style="height:12px;border-radius:6px;width:' + ef + '%;background:' + c + '"></div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px">' +
      panel('🏁 En la pista', '#3DF5FF', [['Carreras', a.n], ['Victorias', a.v, '#7CF29C'], ['Derrotas', a.n - a.v, '#FF6B93'], ['Récords semanales', a.rec]]) +
      panel('🏅 Vitrina', '#FFD23F', [['🥇 🥈 🥉', a.oro + ' · ' + a.plata + ' · ' + a.bronce], ['Transferibles', a.trans], ['Tokens', a.tokens], ['Logros', a.logros.filter(function (l) { return l.ok; }).length + ' de ' + a.logros.length]]) +
      panel('🔥 Momentos', '#7CF29C', [['Mejor racha', a.rachaMejor], ['Racha actual', a.rachaActual], ['En eliminación', a.en ? porc(a.ev, a.en) : '—']]) + '</div>' +
      salida(t, a.p) + tablaSemanal(t, a) + tablaDirectos(t, pid) +
      '<div class="ronda"><h2>🏅 Logros</h2><div class="logros">' + a.logros.map(function (l) { return '<span class="trofeo ' + (l.ok ? 'ok' : 'no') + '" title="' + esc(l.desc) + '"><span class="emo-logro">' + (l.ok ? l.icono : '🔒') + '</span><b>' + esc(l.nombre) + '</b><small>' + esc(l.desc) + '</small></span>'; }).join('') + '</div></div>';
  }

  // ----- apartado de logros: cada logro con quiénes lo lograron -----
  function pintarLogros(id) {
    const t = datos.temporadas.find(function (x) { return x.id === id; });
    if (!t) return '<a class="atras" href="#/">← Inicio</a><div class="vacio">No encontré esa temporada.</div>';
    const atras = '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a><h1>🏅 LOGROS</h1><div class="aviso">' + esc(t.nombre) + '</div>';
    const filas = resumenTemporada(t).filas;
    const total = filas.length, ganados = filas.reduce(function (n, a) { return n + a.logros.filter(function (l) { return l.ok; }).length; }, 0);
    const tarjetas = LOGROS.map(function (l, k) {
      const quienes = filas.filter(function (a) { return a.logros[k].ok; }).sort(function (a, b) { return a.p.nombre.localeCompare(b.p.nombre); });
      return '<div class="logro-grande ' + (quienes.length ? 'ok' : 'no') + '"><div class="cab-logro"><span class="emo-logro">' + l[0] + '</span><div><b>' + esc(l[1]) + '</b><small>' + esc(l[2]) + '</small></div><span class="pil ' + (quienes.length ? 'v' : 'c') + '">' + quienes.length + ' de ' + total + '</span></div>' +
        (quienes.length ? '<div class="quienes">' + quienes.map(function (a) { return '<a class="quien" style="border-color:' + t.equipos[a.p.equipo].color + '" href="#/atleta/' + t.id + '/' + a.p.id + '">' + avatar(t, a.p) + '<span>' + esc(a.p.nombre) + '</span></a>'; }).join('') + '</div>' : '<div class="nadie">Nadie lo ha logrado todavía</div>') + '</div>';
    }).join('');
    return atras + '<div class="aviso">' + ganados + ' logros ganados en total · ' + LOGROS.length + ' disponibles</div><div class="logros-grandes">' + tarjetas + '</div>';
  }

  // ----- resumen semanal y enfrentamientos directos -----
  // Cada duelo como [ganador, perdedor]; en el relevo cada quien cuenta contra el rival de su género
  function duelosDe(j) {
    if (!j.rondas) return j.reg || [];
    const l = [];
    j.rondas.forEach(function (r) { r.duelos.forEach(function (d) {
      if (d.ganador === null) return;
      const a = [].concat(d.a), b = [].concat(d.b);
      a.forEach(function (x, i) { l.push(d.ganador === 0 ? [x, b[i]] : [b[i], x]); });
    }); });
    return l;
  }

  function tablaDirectos(t, pid) {
    const r = {};
    function de(i) { if (!r[i]) r[i] = { g: 0, p: 0, eg: 0, ep: 0 }; return r[i]; }
    function cuentaDuelos(lista, g, p) { lista.forEach(function (d) { if (d[0] === pid) de(d[1])[g]++; if (d[1] === pid) de(d[0])[p]++; }); }
    periodos(t).forEach(function (x) { Object.values(x.juegos).forEach(function (j) { cuentaDuelos(duelosDe(j), 'g', 'p'); }); });
    (t.semanas || []).forEach(function (w) { cuentaDuelos((w.elim && w.elim.reg) || [], 'eg', 'ep'); });
    const ids = Object.keys(r).sort(function (a, b) { return persona(t, a).nombre.localeCompare(persona(t, b).nombre); });
    return '<h2>⚔️ Enfrentamientos directos</h2>' + (ids.length ? '<div class="ancho"><table><tr><th>Contra</th><th>🏁 Duelos</th><th>✅ Ganados</th><th>❌ Perdidos</th><th>📈 Efectividad</th><th>💔 Eliminaciones</th></tr>' + ids.map(function (i) {
      const x = r[i], p = persona(t, i);
      return eq(t.equipos[p.equipo].color) + '<td>' + avatar(t, p) + ' ' + esc(p.nombre) + '</td><td>' + pc(x.g + x.p) + '</td><td>' + pv(x.g) + '</td><td>' + pd(x.p) + '</td><td>' + barra(x.g, x.g + x.p) + '</td><td>' + (x.eg + x.ep ? porc(x.eg, x.eg + x.ep) : '—') + '</td></tr>';
    }).join('') + '</table></div>' : '<div class="vacio">Sin duelos todavía.</div>');
  }

  function pintarResumen(id, num) {
    const t = datos.temporadas.find(function (x) { return x.id === id; });
    if (!t) return '<a class="atras" href="#/">← Inicio</a><div class="vacio">No encontré esa temporada.</div>';
    const atras = '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a><h1>📋 RESUMEN</h1>';
    const per = periodos(t);
    if (!per.length) return atras + '<div class="vacio">Todavía no hay semanas.</div>';
    const n = num === undefined || !per[num] ? per.length - 1 : Number(num), x = per[n];
    const nom = function (i) { return [].concat(i).map(function (k) { return esc(persona(t, k).nombre); }).join(' + '); };
    if (x.semana && x.semana.repe) return atras + '<div class="fila">' + per.map(function (p, k) { return '<a class="btn' + (k === n ? ' activo' : '') + '" href="#/temporada/' + t.id + '/resumen/' + k + '">' + (k + 1) + '</a>'; }).join('') + '</div><div class="vacio">🔥 Semana de repechaje' +
      ['4-RH', '4-RM'].map(function (k) { const g = gana(x.semana, k); return g ? '<br>🔙 Regresa ' + nom(g) : ''; }).join('') + '</div>';
    const semanas = '<div class="fila">' + per.map(function (p, i) { return '<a class="btn' + (i === n ? ' activo' : '') + '" href="#/temporada/' + t.id + '/resumen/' + i + '">' + p.nombre + '</a>'; }).join('') + '</div>';
    const w = x.semana, m = marcas([x]), ganadores = [], dias = {};
    function apunta(titulo, juego) { const l = duelosDe(juego); if (!l.length) return; (dias[titulo] = dias[titulo] || []).push.apply(dias[titulo], l); }
    const equipo = function (titulo, j, ini) { const p = puntos(j, ini); ganadores.push([titulo, j.ganador === null ? 'sin terminar' : esc(t.equipos[j.ganador].nombre) + ' ' + Math.max(p[0], p[1]) + '-' + Math.min(p[0], p[1])]); };
    if (w) {
      Object.keys(x.juegos).sort().forEach(function (k) {
        const j = x.juegos[k], partes = k.split('-'), dia = k === 's3' ? 4 : Number(partes[0]), rama = partes[1] || '';
        const zona = dia === 0 && hayZona(w) && (rama === 'H' || rama === 'M'), genero = { H: ' hombres', M: ' mujeres', T: '' };
        let titulo = k === 's3' ? 'Tercera supervivencia' : zona ? 'Zona de riesgo' : infoEvento(w.eventos[dia], n + 1, false, null)[1];
        if (/^eq/.test(rama)) titulo = 'Ruta por equipos' + genero[rama.slice(2)];
        else if (/^tk/.test(rama)) titulo = 'Cierre de tokens' + genero[rama.slice(2)];
        else if (rama) titulo += genero[rama];
        apunta((DIAS[dia] || 'Sábado') + ' · ' + titulo, j);
        if (j.rondas) { if (j.rondas.length) equipo(titulo, j, /^\d$/.test(k) ? iniciales(w, dia) : [0, 0]); }
        else if (/^tk/.test(rama)) ganadores.push([titulo, j.ganador ? '🛡️ ' + nom(j.ganador) : 'sin terminar']);
        else if (j.champ) ganadores.push([titulo, rama === 'T' ? '🌟 ' + nom(j.champ[0]) : '🥇 ' + nom(j.champ[0]) + ' · 🥈 ' + nom(j.champ[1]) + ' · 🥉 ' + nom(j.br)]);
        else if (j.reg && j.reg.length) {
          const vivos = jugadoresInd(t, w, zona ? 'zona' : 'ruta', rama, j).map(function (i) { return persona(t, i); }).filter(function (p) { return zona ? j.safe.indexOf(p.id) < 0 : vidaInd(j, 'ruta', p.id) > 0; });
          const esRuta = !zona && w.eventos[dia] === 'ruta';
          ganadores.push([titulo, (zona || esRuta) && vivos.length === 1 ? (zona ? '❗ Nominado: ' : '⚡ ') + nom(vivos[0].id) : 'sin terminar']);
        }
      });
      if (w.elim) apunta('Domingo · Eliminación', w.elim);
    } else if (x.final) {
      ['H', 'M'].forEach(function (r) {
        const f = t.etapa.final[r];
        f.circuitos.forEach(function (c) { apunta('Gran final' + (r === 'H' ? ' hombres' : ' mujeres'), c); });
        ganadores.push([r === 'H' ? 'Campeón' : 'Campeona', f.gana ? '🏆 ' + nom(f.gana) : 'pendiente']);
      });
    } else {
      x.juegos.forEach(function (j) {
        const titulo = j.rama ? 'Blindaje ' + NOMBRE_RAMA[j.rama] : 'Duelo de eliminación';
        apunta(titulo, j);
        const g = j.rama ? [].concat(j.gana || []) : j.fuera ? j.jug.filter(function (i) { return i !== j.fuera; }) : [];
        ganadores.push([titulo, g.length ? nom(g) : 'sin terminar']);
      });
    }
    const pendiente = '<b>Pendiente (falta el eliminado)</b>';
    let cabeza = '';
    if (!x.final) {
      const mejores = {};
      ['H', 'M'].forEach(function (r) {
        const ids = Object.keys(m).filter(function (i) { return persona(t, i).rama === r; });
        const max = Math.max.apply(null, ids.map(function (i) { return efec(m, i); }));
        mejores[r] = ids.filter(function (i) { return efec(m, i) === max; });
      });
      const texto = function (l) { return l.length ? l.map(function (i) { return nom(i) + ' ' + pct(m, i); }).join(', ') : 'sin duelos'; };
      const todos = mejores.H.concat(mejores.M), top = Math.max.apply(null, todos.map(function (i) { return efec(m, i); }));
      const golden = w && x.cerrada ? goldenDe(t, n).map(function (g) { return g.id; }) : [];
      cabeza = '<div class="ronda">' + (w ? '<span>❌ Eliminado: ' + (x.cerrada ? nom(w.elim.fuera) : 'pendiente') + '</span>' : '') +
        '<h2>🏆 Récord de la semana</h2>' + (x.cerrada ? '<span>🏃‍♂️ ' + texto(mejores.H) + '</span><span>🏃‍♀️ ' + texto(mejores.M) + '</span>' : pendiente) +
        (w ? '<h2 class="amarillo-txt">👑 Golden One para la semana ' + (n + 2) + '</h2>' + (x.cerrada ? '<span>' + (golden.length ? golden.map(nom).join(', ') + (golden.length > 1 ? ' (empate: elige en el Cronograma)' : '') : 'sin duelos') + '</span>' : pendiente) : '') + '</div>';
    }
    const filas = Object.keys(m).sort(function (a, b) { return efec(m, b) - efec(m, a) || m[b].v - m[a].v; });
    return atras + semanas + cabeza +
      '<h2>🏆 Ganadores</h2><div class="ancho"><table>' + '<tr><th>Competencia</th><th>Ganador</th></tr>' + ganadores.map(function (g) { return '<tr class="fila-eq" style="--eq:var(--amarillo)"><td>' + g[0] + '</td><td>' + g[1] + '</td></tr>'; }).join('') + '</table></div>' +
      '<h2>📈 Efectividad</h2><div class="ancho"><table><tr><th>#</th><th>Atleta</th><th>🏁 Carreras</th><th>✅ Victorias</th><th>❌ Derrotas</th><th>📈 Efectividad</th></tr>' + filas.map(function (i, k) { const p = persona(t, i); return eq(t.equipos[p.equipo].color) + '<td>' + (k + 1) + '</td><td>' + avatar(t, p) + ' ' + nom(i) + '</td><td>' + pc(m[i].n) + '</td><td>' + pv(m[i].v) + '</td><td>' + pd(m[i].n - m[i].v) + '</td><td>' + barra(m[i].v, m[i].n) + '</td></tr>'; }).join('') + '</table></div>' +
      '<details class="ronda" open><summary>⚔️ Todos los duelos, día por día</summary>' + Object.keys(dias).map(function (d) {
        const lado = function (id, gano) { const p = persona(t, id), c = t.equipos[p.equipo].color; return '<span class="lado-duelo' + (gano ? ' gano' : '') + '" style="' + (gano ? 'background:' + c + ';border-color:' + c : 'border-color:' + c) + '">' + avatar(t, p) + '<span>' + esc(p.nombre) + (gano ? ' 🏆' : '') + '</span></span>'; };
        return '<div class="bloque-duelos"><div class="cabeza-duelos"><b>' + d + '</b><span>' + dias[d].length + ' duelos</span></div><div class="lista-duelos">' + dias[d].map(function (p) { return '<div class="duelo-fila">' + lado(p[0], true) + '<i>vs</i>' + lado(p[1], false) + '</div>'; }).join('') + '</div></div>';
      }).join('') + '</details>';
  }

  // ----- cementerio, salón de la fama, cara a cara y Golden One sugerido -----
  function fichaDe(t, id) { return resumenTemporada(t).filas.find(function (a) { return a.p.id === id; }); }

  function pintarCementerio(id) {
    const t = datos.temporadas.find(function (x) { return x.id === id; });
    if (!t) return '<a class="atras" href="#/">← Inicio</a><div class="vacio">No encontré esa temporada.</div>';
    const et = t.etapa, res = resumenTemporada(t).filas;
    // primero los que salieron por semana; después los de la etapa individual (4.º antes que 3.º)
    const orden = function (a) { return a.p.eliminado ? a.p.eliminado : 1000 - et.fuera[a.p.id]; };
    const idos = res.filter(function (a) { return a.p.eliminado || (et && et.fuera[a.p.id]); }).sort(function (a, b) { return orden(a) - orden(b); });
    return '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a><h1>🕯️ CEMENTERIO 🕯️</h1><div class="aviso">' + esc(t.nombre) + '</div>' +
      (idos.length ? '<div class="cementerio">' + idos.map(function (a) {
        const c = t.equipos[a.p.equipo].color;
        return '<a class="lapida" style="border-color:' + c + '" href="#/atleta/' + t.id + '/' + a.p.id + '"><span class="piedra">🪦</span><b>' + esc(a.p.nombre) + '</b><span>' + (a.p.eliminado ? 'Semana ' + a.p.eliminado : et.fuera[a.p.id] + '.º lugar') + '</span><span>🏁 ' + a.n + ' · ✅ ' + a.v + ' · ❌ ' + (a.n - a.v) + '</span><span>📈 ' + porc(a.v, a.n) + '</span></a>';
      }).join('') + '</div>' : '<div class="vacio">Aquí todavía no descansa nadie.</div>');
  }

  function pintarFama() {
    const tarjetas = datos.temporadas.map(function (t) {
      const f = t.etapa && t.etapa.final;
      return '<div class="ronda"><h2>' + esc(t.nombre) + '</h2><div class="columnas">' + ['H', 'M'].map(function (r) {
        const id = f && f[r].gana, a = id && fichaDe(t, id);
        const titulo = r === 'H' ? 'CAMPEÓN' : 'CAMPEONA';
        if (!a) return '<div class="campeon vacante"><span class="corona">❔</span><b>' + titulo + '</b><span>Por coronar</span></div>';
        return '<a class="campeon" href="#/atleta/' + t.id + '/' + id + '"><span class="corona">🏆</span><b>' + titulo + '</b>' + avatar(t, a.p, true) + '<strong>' + esc(a.p.nombre) + '</strong>' +
          '<span>🏁 ' + a.n + ' · ✅ ' + a.v + ' · ❌ ' + (a.n - a.v) + '</span><span>📈 ' + porc(a.v, a.n) + '</span><span>🥇' + a.oro + ' 🥈' + a.plata + ' 🥉' + a.bronce + '</span><span>⚡ Tokens: ' + a.tokens + '</span><span>🏆 Récords: ' + a.rec + '</span></a>';
      }).join('') + '</div></div>';
    }).join('');
    return '<a class="atras" href="#/">← Inicio</a><h1>🏛️ SALÓN DE LA FAMA</h1>' + (tarjetas || '<div class="vacio">Todavía no hay temporadas.</div>');
  }

  const cara = { t: '', a: '', b: '' };
  // Estimación sencilla: mezcla la efectividad de cada uno con sus duelos directos (pesan más mientras más se han enfrentado)
  function favoritoDuelo(t, A, B, ga, gb) {
    const ea = A.n ? A.v / A.n : 0.5, eb = B.n ? B.v / B.n : 0.5;
    const base = ea + eb ? ea / (ea + eb) : 0.5, directo = (ga + 1) / (ga + gb + 2), peso = (ga + gb) / (ga + gb + 6);
    const pa = Math.round(100 * ((1 - peso) * base + peso * directo)), pb = 100 - pa;
    const frase = Math.abs(pa - 50) < 5 ? 'Muy parejo' : esc((pa > pb ? A : B).p.nombre) + ' es el favorito';
    const ca = t.equipos[A.p.equipo].color, cb = t.equipos[B.p.equipo].color;
    return '<div class="favorito"><b>🔮 Favorito del duelo · ' + frase + '</b><div class="dividida grande"><i style="width:' + pa + '%;background:' + ca + '"></i><i style="width:' + pb + '%;background:' + cb + '"></i></div><div class="pcts"><span>' + esc(A.p.nombre) + ' ' + pa + '%</span><span>' + pb + '% ' + esc(B.p.nombre) + '</span></div><small>Es solo una estimación con su efectividad y sus duelos directos; no es un resultado.</small></div>';
  }

  function pintarCara() {
    const atras = '<a class="atras" href="#/">← Inicio</a><h1>⚔️ CARA A CARA</h1>';
    const t = datos.temporadas.find(function (x) { return x.id === cara.t; }) || datos.temporadas[datos.temporadas.length - 1];
    if (!t) return atras + '<div class="vacio">Todavía no hay temporadas.</div>';
    cara.t = t.id;
    const res = resumenTemporada(t).filas;
    const A = res.find(function (x) { return x.p.id === cara.a; }), B = res.find(function (x) { return x.p.id === cara.b; });
    const elegir = function (k) {
      return '<select data-cara="' + k + '" aria-label="Atleta ' + (k === 'a' ? '1' : '2') + '"><option value="">Elige un atleta</option>' + res.filter(function (x) { return x.p.id !== cara[k === 'a' ? 'b' : 'a']; }).map(function (x) {
        return '<option value="' + x.p.id + '"' + (cara[k] === x.p.id ? ' selected' : '') + '>' + esc(x.p.nombre) + ' (' + esc(t.equipos[x.p.equipo].nombre) + ')</option>';
      }).join('') + '</select>';
    };
    const temps = datos.temporadas.length > 1 ? '<div class="fila">' + datos.temporadas.map(function (x) { return '<button class="' + (x.id === t.id ? 'activo' : '') + '" data-accion="caratemp" data-valor="' + x.id + '">' + esc(x.nombre) + '</button>'; }).join('') + '</div>' : '';
    let cuerpo = '<div class="vacio">Elige dos atletas para compararlos.</div>';
    if (A && B) {
      let ga = 0, gb = 0, ea = 0, eb = 0;
      periodos(t).forEach(function (x) { Object.values(x.juegos).forEach(function (j) { duelosDe(j).forEach(function (d) { if (d[0] === A.p.id && d[1] === B.p.id) ga++; if (d[0] === B.p.id && d[1] === A.p.id) gb++; }); }); });
      (t.semanas || []).forEach(function (w) { ((w.elim && w.elim.reg) || []).forEach(function (d) { if (d[0] === A.p.id && d[1] === B.p.id) ea++; if (d[0] === B.p.id && d[1] === A.p.id) eb++; }); });
      const fila = function (x, titulo, y, nx, ny) { return '<tr class="fila-eq" style="--eq:var(--cian)"><td class="' + (nx > ny ? 'mejor' : '') + '">' + x + '</td><th>' + titulo + '</th><td class="' + (ny > nx ? 'mejor' : '') + '">' + y + '</td></tr>'; };
      const lado = function (x) { return '<div class="campeon">' + avatar(t, x.p, true) + '<strong>' + esc(x.p.nombre) + '</strong></div>'; };
      cuerpo = '<div class="columnas">' + lado(A) + lado(B) + '</div><div class="marcador"><b>' + ga + '</b><i>-</i><b>' + gb + '</b></div>' +
        '<div class="aviso">' + (ga + gb === 0 ? 'Todavía no se han enfrentado.' : ga === gb ? 'Van empatados.' : 'Domina ' + esc((ga > gb ? A : B).p.nombre)) + '</div>' + favoritoDuelo(t, A, B, ga, gb) +
        '<div class="ancho"><table>' + fila(pc(A.n), '🏁 Carreras', pc(B.n), A.n, B.n) + fila(pv(A.v), '✅ Victorias', pv(B.v), A.v, B.v) + fila(pd(A.n - A.v), '❌ Derrotas', pd(B.n - B.v), B.n - B.v, A.n - A.v) + fila(barra(A.v, A.n), '📈 Efectividad', barra(B.v, B.n), A.n ? A.v / A.n : 0, B.n ? B.v / B.n : 0) + fila(A.rec, '🏆 Récords', B.rec, A.rec, B.rec) + fila(A.oro, '🥇 Oros', B.oro, A.oro, B.oro) + fila(A.tokens, '⚡ Tokens', B.tokens, A.tokens, B.tokens) + fila(ea + eb ? porc(ea, ea + eb) : '—', '💔 Eliminaciones', ea + eb ? porc(eb, ea + eb) : '—', ea, eb) + '</table></div>';
    }
    return atras + temps + '<div class="columnas">' + elegir('a') + elegir('b') + '</div>' + cuerpo;
  }

  // Mejor % de una semana entre quienes siguen en competencia (el que salió esa semana no cuenta)
  function goldenDe(t, i) {
    const m = marcas([t.semanas[i]]);
    const ids = Object.keys(m).filter(function (k) { const p = persona(t, k); return !p.eliminado || p.eliminado > i + 1; });
    const max = Math.max.apply(null, ids.map(function (k) { return efec(m, k); }));
    return ids.filter(function (k) { return efec(m, k) === max; }).map(function (k) { return { id: k, pct: pct(m, k) }; });
  }
  function sugerenciaGolden(t, n, actual) {
    const previa = t.semanas[n - 2];
    if (!(previa.elim && previa.elim.fuera)) return '<div class="aviso">✨ La sugerencia de Golden One aparece cuando la semana ' + (n - 1) + ' ya tenga eliminado.</div>';
    const l = goldenDe(t, n - 2).filter(function (x) { return x.id !== actual; });
    return l.length ? '<div class="fila">' + l.map(function (x) { return '<button class="dorado" data-accion="golden" data-valor="' + x.id + '">✨ Sugerido: ' + esc(persona(t, x.id).nombre) + ' (' + x.pct + ') · Elegir</button>'; }).join('') + '</div>' : '';
  }

  // ----- todos contra todos -----
  // victorias de cada quien contra cada quien (las eliminaciones llevan su propia cuenta)
  function cruces(t) {
    const m = {};
    periodos(t).forEach(function (x) { Object.values(x.juegos).forEach(function (j) { duelosDe(j).forEach(function (d) { (m[d[0]] = m[d[0]] || {})[d[1]] = ((m[d[0]] || {})[d[1]] || 0) + 1; }); }); });
    return m;
  }

  function pintarTodos(id) {
    const t = datos.temporadas.find(function (x) { return x.id === id; });
    if (!t) return '<a class="atras" href="#/">← Inicio</a><div class="vacio">No encontré esa temporada.</div>';
    const atras = '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a><h1>🕸️ TODOS CONTRA TODOS</h1>';
    const m = cruces(t), gana = function (a, b) { return (m[a] && m[a][b]) || 0; };
    const gente = t.participantes.filter(function (p) { return filtro.rama === 'T' || p.rama === filtro.rama; })
      .sort(function (a, b) { return a.equipo - b.equipo || a.rama.localeCompare(b.rama) || a.nombre.localeCompare(b.nombre); });
    const filtros = '<div class="filtros">' + chips('vista', [['lista', '📋 Lista de parejas'], ['matriz', '🔲 Matriz']]) + chips('rama', [['T', 'Todos'], ['H', 'Hombres'], ['M', 'Mujeres']]) +
      (filtro.vista === 'lista' ? chips('ordT', [['duelos', 'Más duelos'], ['parejos', 'Más parejos'], ['dominio', 'Mayor dominio']]) : '') + '</div>';
    let cuerpo = '';
    if (filtro.vista === 'lista') {
      const lista = [];
      gente.forEach(function (a, i) { gente.slice(i + 1).forEach(function (b) {
        const x = gana(a.id, b.id), y = gana(b.id, a.id);
        if (x + y) lista.push({ a: a, b: b, x: x, y: y, n: x + y });
      }); });
      const claves = { duelos: function (p) { return p.n * 1000 + Math.abs(p.x - p.y); }, parejos: function (p) { return p.n * 10 - Math.abs(p.x - p.y) * 100 + 100000; }, dominio: function (p) { return Math.abs(p.x - p.y) * 1000 + p.n; } };
      lista.sort(function (p, q) { return claves[filtro.ordT](q) - claves[filtro.ordT](p); });
      const lado = function (p, gano) { const c = t.equipos[p.equipo].color; return '<span class="lado-duelo' + (gano ? ' gano' : '') + '" style="border-color:' + c + (gano ? ';background:' + c : '') + '">' + avatar(t, p) + '<span>' + esc(p.nombre) + '</span></span>'; };
      const top = lista.slice().sort(function (p, q) { return q.n - p.n; })[0];
      cuerpo = lista.length ? '<div class="aviso">' + lista.length + ' parejas ya se enfrentaron · la que más: ' + esc(top.a.nombre) + ' y ' + esc(top.b.nombre) + ' (' + top.n + ' duelos)</div><div class="parejas">' + lista.map(function (p) {
        const pa = Math.round(100 * p.x / p.n), ca = t.equipos[p.a.equipo].color, cb = t.equipos[p.b.equipo].color;
        return '<a class="pareja" href="#/cara" data-accion="carair" data-a="' + p.a.id + '" data-b="' + p.b.id + '">' + lado(p.a, p.x > p.y) + '<div class="medio"><div class="marc"><span class="pil v">' + p.x + '</span><span class="pil c">' + p.n + ' duelos</span><span class="pil v">' + p.y + '</span></div>' +
          '<div class="dividida"><i style="width:' + pa + '%;background:' + ca + '"></i><i style="width:' + (100 - pa) + '%;background:' + cb + '"></i></div><div class="pcts"><span>' + pa + '%</span><span>' + (100 - pa) + '%</span></div></div>' + lado(p.b, p.y > p.x) + '</a>';
      }).join('') + '</div>' : '<div class="vacio">Todavía no hay duelos entre atletas.</div>';
    } else {
      const cab = gente.map(function (p) { return '<th title="' + esc(p.nombre) + '">' + avatar(t, p) + '</th>'; }).join('');
      cuerpo = '<div class="aviso">Cada casilla: victorias del atleta de la fila contra el de la columna (ganó - perdió).</div><div class="ancho"><table class="matriz"><tr><th></th>' + cab + '</tr>' + gente.map(function (a) {
        return eq(t.equipos[a.equipo].color) + '<td class="nombre-fila">' + avatar(t, a) + ' ' + esc(a.nombre) + '</td>' + gente.map(function (b) {
          if (a.id === b.id) return '<td class="diag"></td>';
          const x = gana(a.id, b.id), y = gana(b.id, a.id);
          if (!x && !y) return '<td class="nada">·</td>';
          const f = x / (x + y), clase = f > 0.5 ? 'h1' : f < 0.5 ? 'h3' : 'h2';
          return '<td class="celda ' + clase + '" title="' + esc(a.nombre) + ' vs ' + esc(b.nombre) + '">' + x + '-' + y + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</table></div>';
    }
    return atras + filtros + cuerpo;
  }

  // ¿Aparece esta persona en algún duelo, nominación o etapa? (entonces no se puede borrar sin dañar los datos)
  function tieneDuelos(t, id) {
    const sale = function (l) { return l.some(function (d) { return [].concat(d).indexOf(id) >= 0; }); };
    if (periodos(t).some(function (x) { return Object.values(x.juegos).some(function (j) { return sale(duelosDe(j)) || (j.lineup && j.lineup.indexOf(id) >= 0) || (j.jug && j.jug.indexOf(id) >= 0); }); })) return true;
    if (t.etapa && t.etapa.ids.indexOf(id) >= 0) return true;
    return (t.semanas || []).some(function (w) { return w.golden === id || (w.nominados && w.nominados.indexOf(id) >= 0) || (w.elim && sale(w.elim.reg || [])); }) || !!persona(t, id).eliminado;
  }

  // ----- rachas y logros -----
  // Todos los duelos de la temporada en orden: semanas, días y duelos dentro de cada juego
  function duelosEnOrden(t) {
    const out = [];
    periodos(t).forEach(function (x) {
      if (x.semana) {
        Object.keys(x.juegos).map(function (k, i) { return { k: k, i: i, dia: k === 's3' ? 4.5 : Number(k.split('-')[0]) }; })
          .sort(function (a, b) { return a.dia - b.dia || a.i - b.i; })
          .forEach(function (g) { duelosDe(x.juegos[g.k]).forEach(function (d) { out.push(d); }); });
      } else x.juegos.forEach(function (j) { duelosDe(j).forEach(function (d) { out.push(d); }); });
    });
    return out;
  }
  function secuencias(t) {
    const m = {};
    duelosEnOrden(t).forEach(function (d) { (m[d[0]] = m[d[0]] || []).push(1); (m[d[1]] = m[d[1]] || []).push(0); });
    return m;
  }
  function rachasDe(seq) {
    let c = 0, mejor = 0;
    seq.forEach(function (x) { if (x) { c++; if (c > mejor) mejor = c; } else c = 0; });
    return { actual: c, mejor: mejor };
  }
  const LOGROS = [
    ['🗡️', 'Matagigantes', 'Ganarle al menos un duelo a un campeón', function (a) { return a.matagigantes; }],
    ['🐈', 'Siete vidas', 'Nominado 3 veces y aun así llegar a la etapa individual', function (a) { return a.nominaciones >= 3 && a.enEtapa; }],
    ['👻', 'Intocable', 'Llegar a la etapa individual sin ser nominado', function (a) { return a.enEtapa && !a.nominaciones; }],
    ['🤝', 'Eterno rival', '50 duelos contra la misma persona', function (a) { return a.rivalMax >= 50; }],
    ['⚰️', 'Verdugo', 'Sacar a 2 personas en duelos de eliminación', function (a) { return a.verdugo >= 2; }],
    ['🔙', 'Resucitado', 'Regresar por el repechaje', function (a) { return !!a.p.antes; }],
    ['🔥', 'Racha de 5', '5 victorias seguidas', function (a) { return a.rachaMejor >= 5; }],
    ['🚀', 'Imparable', '10 victorias seguidas', function (a) { return a.rachaMejor >= 10; }],
    ['🎯', '50 victorias', 'Llegar a 50 victorias', function (a) { return a.v >= 50; }],
    ['💯', '100 victorias', 'Llegar a 100 victorias', function (a) { return a.v >= 100; }],
    ['🏁', 'Veterano', 'Jugar 100 carreras', function (a) { return a.n >= 100; }],
    ['🌟', 'Semana perfecta', 'Ganar todo en una semana (mínimo 5 duelos)', function (a) { return a.semanas.some(function (x) { return x.n >= 5 && x.v === x.n; }); }],
    ['📈', 'Remontada', 'Subir 25 puntos de efectividad de una semana a la siguiente', function (a) { return a.semanas.some(function (x, i) { return i && 100 * x.v / x.n - 100 * a.semanas[i - 1].v / a.semanas[i - 1].n >= 25; }); }],
    ['🥇', 'Medallista', 'Ganar una medalla', function (a) { return a.oro + a.plata + a.bronce > 0 || a.trans > 0; }],
    ['💎', 'Cazador de tokens', 'Ganar 3 tokens', function (a) { return a.tokens >= 3; }],
    ['🌠', 'Transferible', 'Ganar una medalla transferible', function (a) { return a.trans >= 1; }],
    ['👑', 'Golden One', 'Ser Golden One', function (a) { return a.golden >= 1; }],
    ['🛡️', 'Sobreviviente', 'Ser nominado 2 veces y seguir en competencia', function (a) { return a.nominaciones >= 2 && !a.fuera; }],
    ['🧱', 'Blindado', 'Quedar blindado por tokens', function (a) { return a.blindadoTokens; }],
    ['🏆', 'Rey de los récords', 'Récord semanal 3 veces', function (a) { return a.rec >= 3; }],
    ['🏅', 'Campeón', 'Ganar la gran final', function (a) { return a.campeon; }]
  ];

  // Metas: victorias acumuladas en la temporada
  const METAS = [10, 25, 50, 100, 150, 200];
  function siguienteMeta(v) { const m = METAS.find(function (x) { return x > v; }); return m || Math.ceil((v + 1) / 50) * 50; }

  function nombreJuego(t, x, n, k) {
    const w = x.semana, partes = String(k).split('-'), dia = k === 's3' ? 4 : Number(partes[0]), rama = partes[1] || '', genero = { H: ' hombres', M: ' mujeres', T: '' };
    const zona = dia === 0 && hayZona(w) && (rama === 'H' || rama === 'M');
    let titulo = k === 's3' ? 'Tercera supervivencia' : zona ? 'Zona de riesgo' : infoEvento(w.eventos[dia], n + 1, false, null)[1];
    if (/^eq/.test(rama)) titulo = 'Ruta por equipos' + genero[rama.slice(2)];
    else if (/^tk/.test(rama)) titulo = 'Cierre de tokens' + genero[rama.slice(2)];
    else if (rama) titulo += genero[rama];
    return (DIAS[dia] || 'Sábado') + ' · ' + titulo;
  }

  // Todas las victorias de cada quien, en orden: semanas, días y duelos (la eliminación de las semanas normales no cuenta)
  function victoriasEnOrden(t) {
    const v = {};
    const anota = function (d, donde) { (v[d[0]] = v[d[0]] || []).push({ rival: d[1], donde: donde }); };
    periodos(t).forEach(function (x, n) {
      if (x.semana) {
        Object.keys(x.juegos).map(function (k, i) { return { k: k, i: i, dia: k === 's3' ? 4.5 : Number(k.split('-')[0]) }; })
          .sort(function (a, b) { return a.dia - b.dia || a.i - b.i; })
          .forEach(function (g) { duelosDe(x.juegos[g.k]).forEach(function (d) { anota(d, x.nombre + ' · ' + nombreJuego(t, x, n, g.k)); }); });
      } else {
        x.juegos.forEach(function (j) { duelosDe(j).forEach(function (d) { anota(d, x.nombre + ' · ' + (x.final ? 'Gran final' : j.rama ? 'Blindaje ' + NOMBRE_RAMA[j.rama] : 'Duelo de eliminación')); }); });
      }
    });
    return v;
  }

  function pintarMetas(id) {
    const t = datos.temporadas.find(function (x) { return x.id === id; });
    if (!t) return '<a class="atras" href="#/">← Inicio</a><div class="vacio">No encontré esa temporada.</div>';
    const atras = '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a><h1>🎯 METAS</h1><div class="aviso">' + esc(t.nombre) + ' · victorias</div>';
    const v = victoriasEnOrden(t);
    const gente = t.participantes.filter(function (p) { return filtro.rama === 'T' || p.rama === filtro.rama; })
      .sort(function (a, b) { return ((v[b.id] || []).length - (v[a.id] || []).length) || a.nombre.localeCompare(b.nombre); });
    const tarjetas = gente.map(function (p) {
      const lista = v[p.id] || [], n = lista.length, sig = siguienteMeta(n), ant = METAS.filter(function (x) { return x <= n; }).pop() || 0;
      const todas = METAS.concat(n >= METAS[METAS.length - 1] ? [sig] : []);
      const insignias = todas.map(function (m) {
        const logro = n >= m, abierta = seleccion['meta' + p.id + '_' + m];
        return '<button class="meta ' + (logro ? 'logro' : 'bloq') + (abierta ? ' activa' : '') + '"' + (logro ? ' data-accion="meta" data-clave="' + p.id + '_' + m + '"' : ' disabled') + '>' + (logro ? '✅ ' : '🔒 ') + m + '</button>';
      }).join('');
      const detalles = METAS.filter(function (m) { return n >= m && seleccion['meta' + p.id + '_' + m]; }).map(function (m) {
        const d = lista[m - 1];
        return '<div class="detalle-meta"><b>🏅 Meta de ' + m + ' victorias</b><span>📍 ' + esc(d.donde) + '</span><span>⚔️ Venció a ' + esc(persona(t, d.rival).nombre) + '</span><span>🔢 Fue su victoria número ' + m + '</span></div>';
      }).join('');
      return '<div class="meta-tarjeta" style="border-color:' + t.equipos[p.equipo].color + '"><div class="cab-meta">' + avatar(t, p) + '<b>' + esc(p.nombre) + '</b><span class="pil v">' + n + ' ✅</span></div>' +
        '<div class="s">Siguiente meta: <b>' + sig + '</b> · faltan ' + (sig - n) + '</div><div class="barra"><div class="b"><i style="width:' + Math.round(100 * (n - ant) / (sig - ant)) + '%"></i></div></div>' +
        '<div class="insignias">' + insignias + '</div>' + detalles + '</div>';
    }).join('');
    return atras + '<div class="filtros">' + chips('rama', [['T', 'Todos'], ['H', 'Hombres'], ['M', 'Mujeres']]) + '</div>' +
      (gente.length ? '<div class="metas">' + tarjetas + '</div>' : '<div class="vacio">Todavía no hay participantes.</div>');
  }

  // ----- gráficas, guerra de equipos e historia -----
  const graf = { modo: 'acum', sel: [] };
  const PALETA = ['#FFD23F', '#7CF29C', '#C77DFF', '#FF9A4D', '#3DF5FF', '#FF6B93'];

  function pintarGraficas(id) {
    const t = datos.temporadas.find(function (x) { return x.id === id; });
    if (!t) return '<a class="atras" href="#/">← Inicio</a><div class="vacio">No encontré esa temporada.</div>';
    const atras = '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a><h1>📈 GRÁFICAS</h1>';
    const per = periodos(t).filter(function (x) { return Object.keys(marcas([x])).length; });
    if (!per.length) return atras + '<div class="vacio">Todavía no hay duelos para graficar.</div>';
    const corto = function (nombre) { return nombre.replace('Semana ', 'S').replace('Etapa individual ', 'E').replace('Gran final', 'Final'); };
    const datosPer = per.map(function (x, k) { return graf.modo === 'acum' ? marcas(per.slice(0, k + 1)) : marcas([x]); });
    const punto = function (m, ids) { let v = 0, n = 0; ids.forEach(function (i) { if (m[i]) { v += m[i].v; n += m[i].n; } }); return n ? 100 * v / n : null; };
    const W = 1000, H = 380, L = 56, R = 24, T = 24, B = 56, ancho = W - L - R, alto = H - T - B;
    const X = function (k) { return L + (per.length === 1 ? ancho / 2 : ancho * k / (per.length - 1)); }, Y = function (p) { return T + alto * (1 - p / 100); };
    const lineas = [];
    t.equipos.forEach(function (e, ei) { lineas.push({ nombre: 'Equipo ' + e.nombre, color: e.color, ancho: 5, vals: datosPer.map(function (m) { return punto(m, t.participantes.filter(function (p) { return p.equipo === ei; }).map(function (p) { return p.id; })); }) }); });
    graf.sel.forEach(function (id, k) { lineas.push({ nombre: persona(t, id).nombre, color: PALETA[k % PALETA.length], ancho: 3, vals: datosPer.map(function (m) { return punto(m, [id]); }), punteada: true }); });
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="grafica" role="img" aria-label="Efectividad por semana">';
    [0, 25, 50, 75, 100].forEach(function (p) { svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(p) + '" y2="' + Y(p) + '" stroke="#33334F" stroke-width="1"/><text x="' + (L - 10) + '" y="' + (Y(p) + 5) + '" fill="#9CA3AF" font-size="15" text-anchor="end">' + p + '%</text>'; });
    per.forEach(function (x, k) { svg += '<text x="' + X(k) + '" y="' + (H - 22) + '" fill="#B8B8CC" font-size="15" text-anchor="middle">' + corto(x.nombre) + '</text>'; });
    lineas.forEach(function (l) {
      let tramo = [];
      const cierra = function () { if (tramo.length > 1) svg += '<polyline fill="none" stroke="' + l.color + '" stroke-width="' + l.ancho + '"' + (l.punteada ? ' stroke-dasharray="8 5"' : '') + ' stroke-linecap="round" stroke-linejoin="round" points="' + tramo.join(' ') + '"/>'; tramo = []; };
      l.vals.forEach(function (v, k) { if (v === null) cierra(); else tramo.push(X(k) + ',' + Y(v)); });
      cierra();
      l.vals.forEach(function (v, k) { if (v !== null) svg += '<circle cx="' + X(k) + '" cy="' + Y(v) + '" r="' + (l.ancho + 1) + '" fill="' + l.color + '"><title>' + esc(l.nombre) + ' · ' + corto(per[k].nombre) + ': ' + v.toFixed(1) + '%</title></circle>'; });
    });
    svg += '</svg>';
    const leyenda = '<div class="leyenda">' + lineas.map(function (l) { return '<span style="color:' + l.color + '">● ' + esc(l.nombre) + '</span>'; }).join('') + '</div>';
    const fichas = t.equipos.map(function (e, ei) {
      return '<div class="selector"><b style="color:' + e.color + '">' + esc(e.nombre) + '</b>' + t.participantes.filter(function (p) { return p.equipo === ei; }).sort(function (a, b) { return a.nombre.localeCompare(b.nombre); }).map(function (p) {
        return '<button class="ficha' + (graf.sel.indexOf(p.id) >= 0 ? ' sel' : '') + '" style="border-color:' + e.color + '" data-accion="grafatl" data-id="' + p.id + '">' + esc(p.nombre) + '</button>';
      }).join('') + '</div>';
    }).join('');
    return atras + '<div class="filtros"><div class="fila">' + [['acum', '📈 Acumulada de la temporada'], ['sem', '📆 Solo de cada semana']].map(function (x) { return '<button class="' + (graf.modo === x[0] ? 'activo' : '') + '" data-accion="filtro" data-grafico="1" data-clave="vista" data-valor="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="aviso">Elige hasta 6 atletas para compararlos con los equipos.</div>' + '<div class="ronda">' + svg + leyenda + '</div>' + fichas;
  }

  // ----- Estadísticas por competencia -----
  const compTab = { ind: 'medalla', eq: 'ventaja' };
  function datosCompetencia(t, tipo) {
    const x = {}, de = function (id) { return x[id] || (x[id] = { id: id, v: 0, n: 0, a: 0, b: 0, c: 0, extra: [] }); };
    const juegos = [0, 0];
    t.semanas.forEach(function (w) {
      Object.keys(w.juegos || {}).forEach(function (k) {
        const j = w.juegos[k], d = k === 's3' ? 4 : Number(k.split('-')[0]), ev = w.eventos[d];
        const cual = j.boveda ? 'boveda' : j.cofre ? 'cofre' : d === 5 ? 'sabado' : ev === 'super1' || ev === 'super2' ? 'super' : ev;
        if (w.repe || cual !== tipo) return;
        const duelos = (j.reg || []).slice();
        (j.rondas || []).forEach(function (r) { (r.duelos || []).forEach(function (q) { if (q.ganador === 0 || q.ganador === 1) duelos.push(q.ganador ? [q.b, q.a] : [q.a, q.b]); }); });
        duelos.forEach(function (q) { [].concat(q[0]).forEach(function (i) { de(i).v++; de(i).n++; }); [].concat(q[1]).forEach(function (i) { de(i).n++; }); });
        if (j.rondas && (j.ganador === 0 || j.ganador === 1)) juegos[j.ganador]++;
        if (j.champ) {
          if (tipo === 'medalla' && /-T$/.test(k)) de(j.champ[0]).extra.push('transferible');
          else if (tipo === 'medalla') { de(j.champ[0]).a++; de(j.champ[1]).b++; if (j.br) de(j.br).c++; }
          else { de(j.champ[0]).a++; if (j.robo) de(j.champ[0]).extra.push('robó ' + j.robo.tipo); if (j.premio) de(j.champ[0]).extra.push(PREMIOS_COFRE[j.premio]); }
        }
      });
    });
    if (tipo === 'ruta') resumenTemporada(t).filas.forEach(function (f) { if (f.tokens) de(f.p.id).a = f.tokens; });
    return { filas: Object.values(x), juegos: juegos };
  }
  function bloqueCompetencia(t, grupo, opciones) {
    const tipo = compTab[grupo], r = datosCompetencia(t, tipo), ind = grupo === 'ind';
    const titulos = tipo === 'medalla' ? ['🥇', '🥈', '🥉'] : tipo === 'ruta' ? ['⚡ Tokens'] : ind ? ['🏆 Veces ganada'] : [];
    const pct = function (f) { return f.n ? f.v / f.n : 0; };
    r.filas.sort(function (p, q) { return q.a - p.a || q.b - p.b || q.c - p.c || q.v - p.v || pct(q) - pct(p); });
    const nom = function (f) { const p = persona(t, f.id); return avatar(t, p) + ' ' + esc(p.nombre); };
    const tabs = '<div class="fila">' + opciones.map(function (o) { return '<button class="' + (o[0] === tipo ? 'activo' : '') + '" data-accion="comptab" data-clave="' + grupo + '" data-valor="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
    if (!r.filas.length) return tabs + '<div class="vacio">Esta competencia todavía no se ha jugado en la temporada.</div>';
    const podio = '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">' + r.filas.slice(0, 3).map(function (f, i) {
      return '<div style="background:var(--tarjeta);border:2px solid ' + ['#FFD23F', '#C9CED6', '#E08A4A'][i] + ';border-radius:16px;padding:14px;text-align:center;line-height:2">' + ['🥇 1.º', '🥈 2.º', '🥉 3.º'][i] + '<br>' + nom(f) + '<br>' + f.v + ' duelos ganados' + (ind ? '<br><b>' + (tipo === 'medalla' ? f.a + ' oros' : tipo === 'ruta' ? f.a + ' tokens' : f.a + ' veces') + '</b>' : '') + '</div>'; }).join('') + '</div>';
    const extra = tipo === 'boveda' || tipo === 'cofre';
    return tabs + (ind ? '' : '<div class="aviso">Juegos ganados: ' + esc(t.equipos[0].nombre) + ' ' + r.juegos[0] + ' – ' + r.juegos[1] + ' ' + esc(t.equipos[1].nombre) + '</div>') + podio +
      '<div class="ancho"><table><tr><th>#</th><th>Atleta</th>' + titulos.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '<th>Duelos</th><th>Ganados</th><th>Porcentaje</th>' + (extra ? '<th>Premios</th>' : '') + '</tr>' +
      r.filas.map(function (f, i) { return '<tr><td>' + (i + 1) + '</td><td>' + nom(f) + '</td>' + [f.a, f.b, f.c].slice(0, titulos.length).map(function (v) { return '<td>' + v + '</td>'; }).join('') + '<td>' + f.n + '</td><td>' + f.v + '</td><td>' + porc(f.v, f.n) + '</td>' + (extra ? '<td>' + (f.extra.join(', ') || '—') + '</td>' : '') + '</tr>'; }).join('') + '</table></div>';
  }
  function pintarPorCompetencia(id) {
    const t = datos.temporadas.find(function (x) { return x.id === id; });
    if (!t) return '<a class="atras" href="#/">← Inicio</a>';
    return '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a><h1>🏁 POR COMPETENCIA</h1>' +
      bloqueCompetencia(t, 'ind', [['medalla', '🏅 Medallas'], ['ruta', '⚡ Ruta'], ['boveda', '🔓 Bóveda'], ['cofre', '🎁 Cofre']]);
  }

  function pintarGuerra(id) {
    const t = datos.temporadas.find(function (x) { return x.id === id; });
    if (!t) return '<a class="atras" href="#/">← Inicio</a><div class="vacio">No encontré esa temporada.</div>';
    const atras = '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a><h1>🆚 GUERRA DE EQUIPOS</h1>';
    const filas = resumenTemporada(t).filas, tot = [0, 1].map(function () { return { v: 0, n: 0, oro: 0, plata: 0, bronce: 0, trans: 0, tokens: 0, rec: 0, activos: 0, fuera: 0, juegos: 0 }; });
    filas.forEach(function (a) {
      const q = tot[a.p.equipo]; q.v += a.v; q.n += a.n; q.oro += a.oro; q.plata += a.plata; q.bronce += a.bronce; q.trans += a.tr; q.tokens += a.tokens; q.rec += a.rec;
      if (a.p.eliminado || (t.etapa && t.etapa.fuera[a.p.id])) q.fuera++; else q.activos++;
    });
    periodos(t).forEach(function (x) { if (!x.semana) return; Object.values(x.juegos).forEach(function (j) { if (j.rondas && j.ganador !== null && j.ganador !== undefined) tot[j.ganador].juegos++; }); });
    const c = t.equipos, pe = function (q) { return q.n ? 100 * q.v / q.n : 0; };
    const fila = function (icono, titulo, a, b, formato, sinMejor) {
      const total = (a + b) || 1, pa = Math.round(100 * a / total);
      return '<div class="guerra-fila"><span class="gv ' + (!sinMejor && a > b ? 'mejor' : '') + '">' + (formato ? formato(a) : a) + '</span><div class="guerra-medio"><b>' + icono + ' ' + titulo + '</b><div class="dividida">' + (a + b ? '<i style="width:' + pa + '%;background:' + c[0].color + '"></i><i style="width:' + (100 - pa) + '%;background:' + c[1].color + '"></i>' : '<i style="width:100%;background:#44445F"></i>') + '</div></div><span class="gv ' + (!sinMejor && b > a ? 'mejor' : '') + '">' + (formato ? formato(b) : b) + '</span></div>';
    };
    const pct1 = function (v) { return v.toFixed(1) + '%'; };
    const gana = tot[0].juegos === tot[1].juegos ? 'Van empatados en juegos de equipo' : 'Va arriba ' + esc(c[tot[0].juegos > tot[1].juegos ? 0 : 1].nombre) + ' en juegos de equipo';
    return atras + '<div class="guerra-cab"><span style="color:' + c[0].color + '">🔥 ' + esc(c[0].nombre) + '</span><b>VS</b><span style="color:' + c[1].color + '">🛡️ ' + esc(c[1].nombre) + '</span></div><div class="aviso">' + gana + '</div>' +
      '<div class="guerra">' + fila('🏆', 'Juegos de equipo ganados', tot[0].juegos, tot[1].juegos) + fila('📈', 'Efectividad', pe(tot[0]), pe(tot[1]), pct1) + fila('✅', 'Victorias', tot[0].v, tot[1].v) + fila('🏁', 'Carreras', tot[0].n, tot[1].n) +
      fila('🥇', 'Oros', tot[0].oro, tot[1].oro) + fila('🥈', 'Platas', tot[0].plata, tot[1].plata) + fila('🥉', 'Bronces', tot[0].bronce, tot[1].bronce) + fila('🌟', 'Transferibles', tot[0].trans, tot[1].trans) + fila('⚡', 'Tokens', tot[0].tokens, tot[1].tokens) +
      fila('🏅', 'Récords semanales', tot[0].rec, tot[1].rec) + fila('🧍', 'Siguen en competencia', tot[0].activos, tot[1].activos) + fila('💔', 'Eliminados', tot[0].fuera, tot[1].fuera, null, true) + '</div>';
  }

  function pintarHistoria(id) {
    const t = datos.temporadas.find(function (x) { return x.id === id; });
    if (!t) return '<a class="atras" href="#/">← Inicio</a><div class="vacio">No encontré esa temporada.</div>';
    const atras = '<a class="atras" href="#/temporada/' + t.id + '">← ' + esc(t.nombre) + '</a><h1>📖 HISTORIA</h1><div class="aviso">' + esc(t.nombre) + '</div>';
    const per = periodos(t).filter(function (x) { return Object.keys(marcas([x])).length || x.final; });
    if (!per.length) return atras + '<div class="vacio">La historia empieza cuando se juegue el primer duelo.</div>';
    const nom = function (i) { return esc(persona(t, i).nombre); };
    const bloques = per.map(function (x) {
      const n = periodos(t).indexOf(x), m = marcas([x]), chipsJ = [];
      let cabeza = '';
      if (x.semana) {
        const w = x.semana, num = t.semanas.indexOf(w) + 1;
        DIAS.forEach(function (d, i) {
          const r = resultadoDia(t, w, num, i);
          if (!r || r.estado === 'pendiente') return;
          const zona = i === 0 && hayZona(w), e = infoEvento(zona ? 'x' : w.eventos[i], num, zona, w.riesgo[0]);
          chipsJ.push('<div class="hito"><b>' + e[0] + ' ' + d + ' · ' + e[1] + '</b>' + (r.partes.length ? r.partes.map(function (p) { return '<span>' + p.txt + '</span>'; }).join('') : '<span>En curso</span>') + '</div>');
        });
        if (w.juegos && w.juegos.s3 && w.juegos.s3.ganador !== null) chipsJ.push('<div class="hito"><b>🔥 Tercera supervivencia</b><span>🏆 ' + esc(t.equipos[w.juegos.s3.ganador].nombre.toUpperCase()) + '</span></div>');
        const dom = domingoRes(t, w); if (dom.estado === 'terminada') chipsJ.push('<div class="hito"><b>💔 Domingo · Eliminación</b><span>' + dom.partes[0].txt + '</span></div>');
        if (x.cerrada) {
          const ids = Object.keys(m), mejor = function (r) { const l = ids.filter(function (k) { return persona(t, k).rama === r; }); const mx = Math.max.apply(null, l.map(function (k) { return efec(m, k); })); return l.filter(function (k) { return efec(m, k) === mx; }).map(function (k) { return nom(k) + ' ' + pct(m, k); }).join(', ') || '—'; };
          const gd = goldenDe(t, t.semanas.indexOf(w));
          cabeza = '<div class="hito destacado"><b>🏆 Récords</b><span>🏃‍♂️ ' + mejor('H') + '</span><span>🏃‍♀️ ' + mejor('M') + '</span></div>' + (gd.length ? '<div class="hito destacado"><b>👑 Golden One para la semana ' + (num + 1) + '</b><span>' + gd.map(function (g) { return nom(g.id); }).join(', ') + '</span></div>' : '');
        }
      } else if (x.final) {
        ['H', 'M'].forEach(function (r) { const f = t.etapa.final[r]; chipsJ.push('<div class="hito destacado"><b>' + (r === 'H' ? '🏆 Campeón' : '🏆 Campeona') + '</b><span>' + (f.gana ? nom(f.gana) : 'Por definirse') + '</span></div>'); });
      } else {
        x.juegos.forEach(function (j) {
          const g = j.rama ? [].concat(j.gana || []) : j.fuera ? j.jug.filter(function (k) { return k !== j.fuera; }) : [];
          chipsJ.push('<div class="hito"><b>' + (j.rama ? '🛡️ Blindaje ' + NOMBRE_RAMA[j.rama] : '💔 Duelo de eliminación') + '</b><span>' + (g.length ? g.map(nom).join(' · ') : 'En curso') + (j.fuera ? ' · sale ' + nom(j.fuera) : '') + '</span></div>');
        });
      }
      return '<div class="semana-historia"><div class="punto-linea"></div><div class="ronda"><h2>' + x.nombre + '</h2>' + (x.cerrada ? '<span class="pil v">cerrada</span>' : '') + '<div class="hitos">' + cabeza + chipsJ.join('') + '</div></div></div>';
    }).join('');
    return atras + '<div class="linea-tiempo">' + bloques + '</div>';
  }

  // ----- sonidos, confeti y estilos nuevos -----
  const estilo = document.createElement('style');
  estilo.textContent = '.logros-grandes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.logro-grande{display:flex;flex-direction:column;gap:10px;padding:14px;border:2px solid #44445F;border-radius:16px;background:var(--tarjeta)}.logro-grande.ok{border-color:var(--amarillo);box-shadow:0 0 14px #FFD23F44}.logro-grande.no{opacity:.65}.cab-logro{display:flex;align-items:center;gap:12px}.cab-logro>div{flex:1;display:flex;flex-direction:column}.cab-logro b{font-family:"Russo One",sans-serif;font-weight:400;font-size:20px}.cab-logro small{color:var(--gris)}.quienes{display:flex;flex-wrap:wrap;gap:8px}.quien{display:inline-flex;align-items:center;gap:6px;padding:4px 12px 4px 4px;border:2px solid;border-radius:999px;background:var(--fondo);color:var(--letra);text-decoration:none;font-weight:700;font-size:14px}.quien:hover{background:#1F1F3C}.nadie{color:var(--gris);font-style:italic}@media (max-width:1100px){.logros-grandes{grid-template-columns:1fr}}.pestanas{display:flex;gap:8px;flex-wrap:wrap;border-bottom:3px solid var(--cian)}button.pestana{min-height:48px;padding:0 24px;border-radius:14px 14px 0 0;border:2px solid #33334F;border-bottom:0;background:var(--tarjeta);font-family:"Russo One",sans-serif;font-weight:400;font-size:18px}button.pestana:hover{box-shadow:none;border-color:var(--cian)}button.pestana.activa{background:var(--cian);color:var(--fondo);border-color:var(--cian)}.atajos{display:flex;gap:12px;flex-wrap:wrap;padding:4px 0 6px}.atajo{display:inline-flex;align-items:center;justify-content:center;padding:12px 22px;border:2px solid var(--cian);border-radius:999px;background:var(--tarjeta);color:var(--letra);text-decoration:none;font-weight:700;font-size:16px;white-space:nowrap}.atajo:hover{background:var(--cian);color:var(--fondo);box-shadow:0 0 14px var(--cian)}.atajo.bloqueado{border-color:#44445F;color:#8A8AA0;background:transparent}.logros{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}.trofeo{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 10px;border-radius:14px;border:2px solid #44445F;background:var(--fondo);text-align:center}.trofeo.ok{border-color:var(--amarillo);box-shadow:0 0 14px #FFD23F55}.trofeo.no{opacity:.5}.trofeo b{font-family:"Russo One",sans-serif;font-weight:400;font-size:17px}.trofeo small{color:var(--gris);font-size:12px}.emo-logro{font-size:30px}.favorito{display:flex;flex-direction:column;gap:8px;padding:14px;border:2px solid var(--amarillo);border-radius:16px;background:var(--tarjeta);text-align:center}.dividida.grande{height:16px;border-radius:8px}.cinta-dia{align-self:stretch;margin:-14px -10px 2px;padding:5px;border-radius:15px 15px 0 0;font-size:12px;font-weight:700;letter-spacing:.5px}.cinta-dia.terminada{background:#1E5B34;color:#7CF29C}.cinta-dia.curso{background:#5B4A1E;color:var(--amarillo)}.cinta-dia.pendiente{background:#2C2C48;color:#B8B8CC}.dia-pendiente{opacity:.6}.resultados{display:flex;flex-direction:column;gap:6px;align-self:stretch;flex:1;justify-content:center}.res-dia{padding:10px 8px;border-radius:12px;background:#1E3D5B;font-family:"Russo One",sans-serif;font-size:18px;line-height:1.35;min-height:52px;display:grid;place-items:center;text-align:center;min-width:0}.res-dia>span{min-width:0;max-width:100%;overflow-wrap:anywhere}.grafica{width:100%;height:auto}.leyenda{display:flex;gap:16px;flex-wrap:wrap;justify-content:center;font-weight:700;padding-top:6px}.guerra-cab{display:grid;grid-template-columns:1fr 80px 1fr;align-items:center;text-align:center;font-family:"Russo One",sans-serif;font-size:40px}.guerra-cab b{font-weight:400;color:var(--gris);font-size:26px}.guerra{display:flex;flex-direction:column;gap:8px}.guerra-fila{display:grid;grid-template-columns:140px 1fr 140px;align-items:center;gap:14px;padding:10px 16px;border-radius:14px;background:var(--tarjeta)}.guerra-medio{text-align:center}.gv{font-family:"Russo One",sans-serif;font-size:26px;text-align:center}.gv.mejor{color:var(--cian);text-shadow:0 0 12px var(--cian)}.linea-tiempo{display:flex;flex-direction:column;gap:14px;border-left:4px solid var(--cian);margin-left:14px;padding-left:22px}.semana-historia{position:relative}.punto-linea{position:absolute;left:-34px;top:22px;width:18px;height:18px;border-radius:50%;background:var(--cian);box-shadow:0 0 12px var(--cian)}.hitos{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}.hito{display:flex;flex-direction:column;gap:3px;padding:10px 12px;border-radius:12px;background:var(--fondo);border-left:4px solid var(--cian)}.hito.destacado{border-left-color:var(--amarillo)}.hito span{color:#D6D6E6}.emo{display:inline-block;filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 4px rgba(255,255,255,.55))}button .emo.sp,.btn .emo.sp,.atajo .emo.sp{margin-right:.35em}.accesos{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.acceso{display:flex;flex-direction:column;align-items:center;gap:6px;padding:22px 10px;border:3px solid var(--cian);border-radius:20px;background:var(--tarjeta);color:var(--letra);text-decoration:none;text-align:center;box-shadow:0 0 18px #3DF5FF44}.acceso:hover{box-shadow:0 0 28px var(--cian);transform:translateY(-3px)}.icono-acceso{font-size:46px;line-height:1.1}.acceso b{font-family:"Russo One",sans-serif;font-weight:400;font-size:22px}.acceso small{color:var(--gris);font-size:14px}.subtitulo{color:var(--cian)}.tarjetas{grid-template-columns:repeat(4,minmax(0,1fr))}.dato-temp{font-size:15px}.respaldo{margin-top:12px;padding-top:12px;border-top:1px solid #2C2C48}.btn.discreto{min-height:34px;font-size:13px;opacity:.6;border-color:#44445F;background:transparent;color:var(--gris)}.btn.discreto:hover{opacity:1}@media (max-width:1100px){.accesos,.tarjetas{grid-template-columns:repeat(2,minmax(0,1fr))}}.metas{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.meta-tarjeta{display:flex;flex-direction:column;gap:8px;padding:14px;border:3px solid;border-radius:18px;background:var(--tarjeta)}.cab-meta{display:flex;align-items:center;gap:10px}.cab-meta b{flex:1;font-family:"Russo One",sans-serif;font-weight:400;font-size:22px}.meta-tarjeta .barra .b{max-width:none}.insignias{display:flex;flex-wrap:wrap;gap:8px}button.meta{min-height:38px;padding:0 14px;border-radius:999px;font-size:15px;white-space:nowrap}button.meta.logro{border-color:var(--verde);color:var(--verde);background:#1E5B3455}button.meta.activa{background:var(--verde);color:var(--fondo)}button.meta.bloq{border-color:#44445F;color:#8A8AA0;background:transparent}.detalle-meta{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-left:4px solid var(--verde);border-radius:10px;background:var(--fondo)}@media (max-width:1100px){.metas{grid-template-columns:repeat(2,minmax(0,1fr))}}button.discreto{min-height:34px;font-size:13px;opacity:.6;border-color:#44445F;background:transparent;color:var(--gris)}button.discreto:hover{opacity:1;box-shadow:none}.persona-corr{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 10px;border-radius:12px;background:var(--fondo)}.persona-corr b{min-width:140px}.persona-corr span{flex:1;color:var(--gris)}.parejas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.pareja{display:grid;grid-template-columns:minmax(0,1fr) minmax(130px,1.2fr) minmax(0,1fr);align-items:center;gap:10px;padding:12px;border:2px solid #44445F;border-radius:16px;background:var(--tarjeta);color:var(--letra);text-decoration:none}.pareja:hover{border-color:var(--cian)}.pareja .lado-duelo{opacity:1}.marc{display:flex;justify-content:center;gap:6px}.dividida{display:flex;height:10px;border-radius:5px;overflow:hidden;margin:8px 0 4px;background:#2C2C48}.dividida i{display:block}.pcts{display:flex;justify-content:space-between;font-size:13px;font-weight:700}.matriz{border-spacing:3px}.matriz td{padding:6px 4px;min-width:42px;font-size:13px}.matriz .nombre-fila{text-align:left;white-space:nowrap;position:sticky;left:0}.matriz .celda.h1{background:#1E5B34;color:var(--verde);font-weight:700}.matriz .celda.h2{background:#4A4A1E;color:var(--amarillo);font-weight:700}.matriz .celda.h3{background:#5B1E34;color:#FF6B93;font-weight:700}.matriz .nada{color:#55556E}.matriz .diag{background:#0B0B18;border:1px dashed #33334F}@media (max-width:1100px){.parejas{grid-template-columns:1fr}}table{border-collapse:separate;border-spacing:0 6px;background:transparent}th{color:var(--cian);font-family:"Russo One",sans-serif;font-weight:400;border-bottom:0}td,th{border-bottom:0}td{background:var(--tarjeta)}tr.fila-eq td:first-child{border-left:6px solid var(--eq);border-radius:12px 0 0 12px}tr.fila-eq td:last-child{border-radius:0 12px 12px 0}tr.fila-eq:hover td{background:#1F1F3C}.pil{display:inline-block;min-width:30px;padding:2px 10px;border-radius:999px;font-weight:700}.pil.c{background:#1E3D5B;color:var(--cian)}.pil.v{background:#1E5B34;color:var(--verde)}.pil.d{background:#5B1E34;color:#FF6B93}.barra{display:flex;align-items:center;justify-content:center;gap:8px}.barra .b{flex:1;min-width:70px;max-width:140px;height:9px;border-radius:5px;background:#2C2C48;overflow:hidden}.barra .b i{display:block;height:100%;background:linear-gradient(90deg,var(--cian),var(--verde))}td.mejor{color:var(--cian);font-weight:700;font-size:1.15em}.nominados{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.nominado{display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px 14px;border:3px solid;border-radius:20px;background:var(--tarjeta)}.nominado strong{font-family:"Russo One",sans-serif;font-weight:400;font-size:28px}.nominado .motivo{color:var(--amarillo);font-weight:700;text-align:center;min-height:40px}.nominado .linea{align-self:stretch}.nominado button{width:100%}.vacio-nom{border-style:dashed;border-color:var(--gris);justify-content:center;min-height:300px}.bloque-duelos{margin-top:12px;border:2px solid #44445F;border-radius:16px;overflow:hidden}.cabeza-duelos{display:flex;justify-content:space-between;padding:10px 14px;background:#1D1D38;font-family:"Russo One",sans-serif}.lista-duelos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:10px}.duelo-fila{display:grid;grid-template-columns:1fr 34px 1fr;align-items:center;gap:6px}.duelo-fila i{text-align:center;color:var(--gris);font-size:13px}.lado-duelo{display:flex;align-items:center;gap:8px;padding:6px 10px;border:2px solid;border-radius:12px;opacity:.75}.lado-duelo.gano{opacity:1;font-weight:700}.lado-duelo .avatar{width:28px;height:28px;font-size:11px}@media (max-width:900px){.nominados{grid-template-columns:1fr}.lista-duelos{grid-template-columns:1fr}}.cementerio{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:end;gap:22px;padding:40px 20px;border-radius:24px;border:2px solid #44445F;background:linear-gradient(180deg,#0B0B18 0%,#15152A 55%,#3A3A55 100%)}.lapida{display:flex;flex-direction:column;align-items:center;gap:6px;padding:22px 10px 16px;border:3px solid;border-radius:90px 90px 8px 8px;background:linear-gradient(180deg,#2C2C40,#15152A);color:var(--letra);text-decoration:none;box-shadow:0 10px 30px #9CA3AF44}.lapida:hover{transform:translateY(-4px)}.lapida b{font-family:"Russo One",sans-serif;font-weight:400;font-size:22px}.piedra{font-size:42px}.campeon{display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px;border:3px solid var(--amarillo);border-radius:20px;background:var(--tarjeta);color:var(--letra);text-decoration:none;box-shadow:0 0 22px #FFD23F55}.campeon strong{font-family:"Russo One",sans-serif;font-weight:400;font-size:28px}.campeon.vacante{border-style:dashed;box-shadow:none;opacity:.6}.cartas.cuatro{grid-template-columns:repeat(4,minmax(0,1fr))}@media (max-width:800px){.cartas.cuatro{grid-template-columns:repeat(2,minmax(0,1fr))}}#app>a.atras{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;padding:10px 20px;border:2px solid var(--cian);border-radius:999px;background:var(--tarjeta);box-shadow:0 0 14px #3DF5FF55;font-family:"Russo One",sans-serif;font-weight:400}#app>a.atras:hover{background:var(--cian);color:var(--fondo)}.menu{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}.menu>*{white-space:nowrap}#app{padding-bottom:90px}.menu>*{min-height:64px;width:100%}.filtros{display:flex;flex-direction:column;gap:10px;padding:14px;border:2px solid #44445F;border-radius:18px;background:var(--tarjeta)}.filtros .fila{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:10px}@media (max-width:800px){.menu{grid-template-columns:repeat(2,minmax(0,1fr))}}#app{width:100%;max-width:1840px}.dias{grid-template-columns:repeat(6,minmax(0,1fr))}@media (max-width:1100px){.dias{grid-template-columns:repeat(3,minmax(0,1fr))}}.dia .btn{width:100%;padding:0 8px}.equipos{display:flex;flex-direction:column;gap:14px}.atletas{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}.cartas{grid-template-columns:repeat(5,minmax(0,1fr))}@media (max-width:900px){.atletas{grid-template-columns:repeat(2,minmax(0,1fr))}}.atleta{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 8px;border:2px solid;border-radius:16px;background:var(--fondo)}.atleta input[type=text]{width:100%;text-align:center;font-family:"Russo One",sans-serif;border-width:1px;border-color:#44445F;height:38px}.linea{align-self:stretch;text-align:center;font-size:14px;padding-top:5px;border-top:1px solid #2C2C48}.atleta.fuera{border-color:#55556E!important;filter:grayscale(1);opacity:.6}.avatar{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;font-family:"Russo One",sans-serif;font-size:13px;vertical-align:middle;align-self:center}.avatar.grande{width:54px;height:54px;font-size:19px}.completa table{font-size:13px;white-space:nowrap}.completa th,.completa td{padding:8px 6px}.completa th:nth-child(2),.completa td:nth-child(2){text-align:left}.escenario{min-height:230px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:10px;border:3px solid var(--cian);border-radius:22px;background:var(--tarjeta);padding:14px}.versus{display:grid;grid-template-columns:1fr 50px 1fr;gap:12px;align-items:center;text-align:center;width:100%}.versus .gran{min-height:130px;flex-direction:column;border-width:4px;font-family:"Russo One",sans-serif;font-size:34px}.gran .vidas{color:#FF3D71;font-size:22px}.escenario .reel{border:0}summary{cursor:pointer;font-weight:700}.podio{display:flex;justify-content:center;align-items:flex-end;gap:16px;flex-wrap:wrap}.podio>div{width:260px;border:3px solid;border-radius:20px;background:var(--tarjeta);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-family:"Russo One",sans-serif;font-size:22px}.podio small{font-size:14px}.ancho{overflow-x:auto}table{width:100%}th,td{padding:10px;text-align:center}#sonido{position:fixed;right:16px;bottom:16px;z-index:5}.confeti{position:fixed;top:-12px;width:10px;height:16px;pointer-events:none;animation:caer 2.6s linear forwards}@keyframes caer{to{transform:translateY(105vh) rotate(720deg)}}@media (prefers-reduced-motion:reduce){.confeti{display:none}}';
  document.head.appendChild(estilo);
  // icono propio para la pestaña del navegador
  const icono = document.createElement('link');
  icono.rel = 'icon';
  icono.href = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="3" y="3" width="58" height="58" rx="15" fill="#0B0B18" stroke="#3DF5FF" stroke-width="5"/><path d="M37 8 14 36h15l-4 20 25-31H34z" fill="#FFD23F" stroke="#D5124F" stroke-width="3" stroke-linejoin="round"/></svg>');
  document.head.appendChild(icono);
  let silencio = false, audio = null, ultimaVictoria = '';
  try { silencio = localStorage.getItem('exarlos-silencio') === '1'; } catch (e) { /* sin guardado */ }
  function tono(hz, cuando, dura) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (silencio || !Ctx) return;
    if (!audio) audio = new Ctx();
    const o = audio.createOscillator(), g = audio.createGain(), ini = audio.currentTime + cuando;
    o.type = 'square'; o.frequency.value = hz; g.gain.setValueAtTime(0.05, ini); g.gain.exponentialRampToValueAtTime(0.001, ini + dura);
    o.connect(g); g.connect(audio.destination); o.start(ini); o.stop(ini + dura);
  }
  function celebrar() {
    const el = app.querySelector('.victoria');
    const texto = el && /🏆|🥇|🌟|Token|eliminado/.test(el.textContent) ? location.hash + el.textContent : '';
    if (texto && texto !== ultimaVictoria) {
      [523, 659, 784, 1047].forEach(function (hz, i) { tono(hz, i * 0.13, 0.25); });
      for (let i = 0; i < 80; i++) {
        const c = document.createElement('i'); c.className = 'confeti';
        c.style.cssText = 'left:' + Math.random() * 100 + 'vw;background:' + ['#3DF5FF', '#D5124F', '#0B63E5', '#FFD23F'][i % 4] + ';animation-delay:' + Math.random() + 's';
        document.body.appendChild(c); setTimeout(function () { c.remove(); }, 4000);
      }
    }
    ultimaVictoria = texto;
  }
  const botonSonido = document.createElement('button');
  botonSonido.id = 'sonido';
  botonSonido.textContent = silencio ? '🔇 Sin sonido' : '🔊 Sonido';
  botonSonido.addEventListener('click', function () {
    silencio = !silencio; botonSonido.textContent = silencio ? '🔇 Sin sonido' : '🔊 Sonido';
    try { localStorage.setItem('exarlos-silencio', silencio ? '1' : '0'); } catch (e) { /* sin guardado */ }
  });
  document.body.appendChild(botonSonido);

  // ---------- navegación ----------
  // Reparte las tarjetas en filas iguales (10 = 5 y 5, 8 = 4 y 4) aprovechando todo el ancho
  function balancear() {
    [['.cartas:not(.cuatro)', 190], ['.atletas', 170], ['.cementerio', 170], ['.menu', 230], ['.accesos', 230]].forEach(function (g) {
      app.querySelectorAll(g[0]).forEach(function (el) {
        const n = el.children.length;
        if (!n) return;
        const max = Math.max(1, Math.floor((el.clientWidth + 12) / (g[1] + 12))), filas = Math.ceil(n / max);
        el.style.gridTemplateColumns = 'repeat(' + Math.ceil(n / filas) + ', minmax(0, 1fr))';
      });
    });
  }
  window.addEventListener('resize', balancear);
  // Envuelve cada emoji para darle un brillo suave: los oscuros (⚔️ 🕸️ 🪦 🏃) se perdían en el fondo
  function resaltarEmojis() {
    const re = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?|[\u{1F3FB}-\u{1F3FF}])*)/gu;
    const w = document.createTreeWalker(app, NodeFilter.SHOW_TEXT, null), nodos = [];
    while (w.nextNode()) nodos.push(w.currentNode);
    nodos.forEach(function (n) {
      const p = n.parentNode;
      if (!p || /^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE)$/.test(p.nodeName) || p.classList.contains('emo') || !re.test(n.nodeValue)) { re.lastIndex = 0; return; }
      re.lastIndex = 0;
      const marco = document.createDocumentFragment();
      const partes = n.nodeValue.split(re);
      partes.forEach(function (trozo, i) {
        if (i % 2) { const e = document.createElement('span'); e.className = 'emo' + (/^\s/.test(partes[i + 1] || '') ? ' sp' : ''); e.textContent = trozo; marco.appendChild(e); }
        else if (trozo) marco.appendChild(document.createTextNode(trozo));
      });
      p.replaceChild(marco, n);
    });
  }
  // En las tablas, el bloque avatar + nombre queda centrado y todos los avatares en la misma línea
  function alinear() {
    if (!document.getElementById('centrado')) {
      const st = document.createElement('style'); st.id = 'centrado';
      st.textContent = '#app .ronda,#app .hito,#app .lapida,#app .columna,#app .logro-grande{text-align:center}#app .ronda h2{text-align:center}#app .quienes,#app .cab-logro,#app .logros{justify-content:center}#app .lapida span{font-size:13px;white-space:nowrap}';
      document.head.appendChild(st);
    }
    // cementerio: centrado, y si la última fila queda corta, también va al centro
    const l = document.querySelector('#app .lapida');
    if (l) { const caja = l.parentNode, n = caja.children.length, cols = Math.ceil(n / Math.ceil(n / 7)); caja.style.display = 'flex'; caja.style.flexWrap = 'wrap'; caja.style.justifyContent = 'center';
      Array.prototype.forEach.call(caja.children, function (c) { c.style.width = 'calc((100% - ' + (cols - 1) * 16 + 'px) / ' + cols + ' - 2px)'; c.style.minWidth = '150px'; }); caja.style.gap = '16px'; }
    // botones de semanas: en filas parejas
    document.querySelectorAll('#app div').forEach(function (d) {
      const n = d.children.length;
      if (n < 9 || !/^Semana 1\b/.test(d.children[0].textContent.trim()) || !/^(A|BUTTON)$/.test(d.children[0].tagName)) return;
      const filas = Math.ceil(n * 150 / (d.clientWidth || 1200));
      d.style.display = 'grid'; d.style.gap = '10px'; d.style.gridTemplateColumns = 'repeat(' + Math.ceil(n / filas) + ',minmax(0,1fr))';
    });
    document.querySelectorAll('#app table').forEach(function (tabla) {
      const cols = {};
      tabla.querySelectorAll('td').forEach(function (td) {
        if (!td.querySelector('.avatar')) return;
        const caja = document.createElement('span');
        caja.style.cssText = 'display:inline-block;text-align:left;white-space:nowrap';
        while (td.firstChild) caja.appendChild(td.firstChild);
        td.appendChild(caja);
        (cols[td.cellIndex] = cols[td.cellIndex] || []).push(caja);
      });
      Object.values(cols).forEach(function (cajas) {
        const ancho = Math.ceil(Math.max.apply(null, cajas.map(function (c) { return c.getBoundingClientRect().width; })));
        if (ancho) cajas.forEach(function (c) { c.style.width = ancho + 'px'; });
      });
    });
    // los bloques plegados se miden al abrirlos
    document.querySelectorAll('#app details').forEach(function (d) { d.ontoggle = function () { if (d.open) { d.querySelectorAll('td > span').forEach(function (c) { c.style.width = ''; }); medir(d); } }; });
  }
  function medir(zona) {
    const cols = {};
    zona.querySelectorAll('td > span').forEach(function (c) { if (c.querySelector('.avatar')) (cols[c.parentNode.cellIndex] = cols[c.parentNode.cellIndex] || []).push(c); });
    Object.values(cols).forEach(function (l) { const w = Math.ceil(Math.max.apply(null, l.map(function (c) { return c.getBoundingClientRect().width; }))); l.forEach(function (c) { c.style.width = w + 'px'; }); });
  }
  // En teléfono: solo consulta, en una o dos columnas
  const estiloTel = document.createElement('style');
  estiloTel.textContent = '@media (max-width:700px){#app{padding:12px 10px 60px;gap:12px;overflow-x:hidden}#app h1{font-size:28px}#app h2{font-size:18px}#app [data-accion]:not([data-accion="menutab"]):not([data-accion="filtro"]):not([data-accion="semana"]):not([data-accion="gala"]):not([data-accion="comptab"]):not([data-accion="grafatl"]):not([data-accion="carair"]):not([data-accion="caratemp"]):not([data-accion="meta"]),#app input,#app a[href*="/competencias"],#app a[href*="/cronograma"],#app a[href*="/etapa"],#app a[href="#/nueva"],#app a[href="#/nueva"] ~ h2.subtitulo:first-of-type,#app .fila:has(>[data-campo]),#app h2:has(+ div>[data-accion="estilo"]){display:none!important}#app .tarjetas,#app .columnas,#app .dias,#app .hitos,#app .logros{grid-template-columns:minmax(0,1fr)!important}#app [style*="grid-template-columns"],#app .atletas,#app .cartas,#app .menu,#app .accesos,#app .podio{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px}#app .lapida{width:calc(50% - 10px)!important;min-width:0!important}#app table{display:block;overflow-x:auto;max-width:100%;font-size:13px}#app .marcador{font-size:18px;gap:10px}#app select{max-width:100%}#app .fila{gap:8px}#app .filtros .fila{grid-auto-flow:row;grid-template-columns:repeat(3,minmax(0,1fr))}#app button,#app .btn{padding:0 12px;font-size:14px}}';
  document.head.appendChild(estiloTel);
  // Botón de actualizar (solo teléfono), filtro resaltado y encabezados que te siguen
  (function () {
    const st = document.createElement('style');
    st.textContent = '#actualizar{display:none}@media (max-width:700px){#actualizar{display:inline-flex;position:fixed;right:10px;top:10px;z-index:60;min-height:42px;padding:0 14px}}' +
      '#app .filtros button.activo{background:var(--tarjeta);border-color:#44445F;color:var(--letra);box-shadow:inset 0 -4px 0 #3DF5FF}' +
      '#app th.marcada{box-shadow:inset 0 -3px 0 #3DF5FF}' +
      '#app th{position:relative;z-index:5;background:#0B0B18}';
    document.head.appendChild(st);
    const b = document.createElement('button');
    b.id = 'actualizar'; b.textContent = '🔄 Actualizar';
    b.onclick = function () { b.textContent = '⏳'; location.reload(); };
    document.body.appendChild(b);
  })();
  function marcarColumna() {
    const activo = Array.from(document.querySelectorAll('#app .filtros button.activo')).map(function (x) { return x.textContent; }).join(' ');
    const claves = { Efectividad: ['Efectividad'], Victorias: ['Victorias'], Carreras: ['Carreras'], 'Récords': ['Récords'], Medallas: ['🥇', '🥈', '🥉'], Tokens: ['Tokens'] };
    const clave = Object.keys(claves).find(function (k) { return activo.indexOf(k) >= 0; });
    if (!clave) return;
    document.querySelectorAll('#app table').forEach(function (t) {
      Array.from(t.querySelectorAll('th')).forEach(function (th) {
        if (!claves[clave].some(function (p) { return th.textContent.indexOf(p) >= 0; })) return;
        t.querySelectorAll('tr').forEach(function (tr) { const c = tr.children[th.cellIndex]; if (c) c.classList.add('marcada'); });
      });
    });
  }
  function fijarEncabezados() {
    document.querySelectorAll('#app table').forEach(function (t) {
      const ths = t.querySelectorAll('th');
      if (!ths.length) return;
      const r = t.getBoundingClientRect(), alto = ths[0].offsetHeight;
      const baja = Math.max(0, Math.min(-r.top, r.height - alto * 2));
      ths.forEach(function (th) { th.style.top = baja + 'px'; });
    });
  }
  window.addEventListener('scroll', fijarEncabezados, { passive: true });
  function pintar() { dibujar(); avisoGolpe(); avisoGolden(); resaltarEmojis(); balancear(); alinear(); marcarColumna(); fijarEncabezados(); celebrar(); }
  function dibujar() {
    const ruta = location.hash.replace(/^#\/?/, '').split('/');
    if (ruta[0] !== 'atleta' && location.hash) origen = location.hash;
    if (location.hash !== actualRuta) { if (actualRuta && actualRuta.indexOf('#/atleta') !== 0) anterior = actualRuta; actualRuta = location.hash; }
    if (ruta[0] === 'general') app.innerHTML = pintarGeneral();
    else if (ruta[0] === 'fama') app.innerHTML = pintarFama();
    else if (ruta[0] === 'cara') app.innerHTML = pintarCara();
    else if (ruta[0] === 'temporada' && ruta[2] === 'logros') app.innerHTML = pintarLogros(ruta[1]);
    else if (ruta[0] === 'temporada' && ruta[2] === 'graficas') app.innerHTML = pintarGraficas(ruta[1]);
    else if (ruta[0] === 'temporada' && ruta[2] === 'competencia') app.innerHTML = pintarPorCompetencia(ruta[1]);
    else if (ruta[0] === 'temporada' && ruta[2] === 'guerra') { app.innerHTML = pintarGuerra(ruta[1]); const tg = datos.temporadas.find(function (x) { return x.id === ruta[1]; }); if (tg) app.insertAdjacentHTML('beforeend', '<h2 style="text-align:center">🏁 Por competencia</h2>' + bloqueCompetencia(tg, 'eq', [['ventaja', '🚀 Ventaja grupal'], ['super', '🔥 Supervivencias'], ['sabado', '⭐ Sábado']])); }
    else if (ruta[0] === 'temporada' && ruta[2] === 'historia') app.innerHTML = pintarHistoria(ruta[1]);
    else if (ruta[0] === 'temporada' && ruta[2] === 'metas') app.innerHTML = pintarMetas(ruta[1]);
    else if (ruta[0] === 'temporada' && ruta[2] === 'todos') app.innerHTML = pintarTodos(ruta[1]);
    else if (ruta[0] === 'temporada' && ruta[2] === 'gala') app.innerHTML = pintarGala(ruta[1]);
    else if (ruta[0] === 'temporada' && ruta[2] === 'cementerio') app.innerHTML = pintarCementerio(ruta[1]);
    else if (ruta[0] === 'atleta') app.innerHTML = pintarAtleta(ruta[1], ruta[2]);
    else if (ruta[0] === 'nueva') { if (!borrador || borrador.tipo) { borrador = nuevoBorrador(); if (estiloElegido) { borrador.par = estiloElegido; estiloElegido = null; } } app.innerHTML = pintarNueva(); }
    else if (ruta[0] === 'temporada' && ruta[2] === 'cronograma') { app.innerHTML = pintarCrono(ruta[1]); }
    else if (ruta[0] === 'temporada' && ruta[2] === 'resumen') { app.innerHTML = pintarResumen(ruta[1], ruta[3]); }
    else if (ruta[0] === 'temporada' && ruta[2] === 'etapa') { app.innerHTML = pintarEtapa(ruta[1]); }
    else if (ruta[0] === 'temporada' && ruta[2] === 'competencias') { const tr = temporadaActual(), wr = tr && semanaHabilitada(tr); app.innerHTML = wr && wr.repe ? pintarRepe(tr, wr) : ruta[3] !== undefined ? pintarDuelo(ruta[1], /^\d$/.test(ruta[3]) ? Number(ruta[3]) : ruta[3]) : pintarCompetencias(ruta[1]); }
    else if (ruta[0] === 'temporada') { if (!borrador || !borrador.tipo) borrador = { tipo: 'sumar', nuevo: '', rama: 'H', equipo: 0 }; app.innerHTML = pintarTemporada(ruta[1]); }
    else { app.innerHTML = pintarInicio(); }
  }
  window.addEventListener('hashchange', function () { clearInterval(girando); girando = null; girandoDia = null; pickerAbierto = false; corrAbierto = false; seleccion = {}; mensaje = ''; if (!location.hash.startsWith('#/nueva')) borrador = null; pintar(); });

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
    if (e.target.dataset.cara) { cara[e.target.dataset.cara] = e.target.value; pintar(); return; }
    if (e.target.dataset.nom !== undefined) { seleccion['nom' + e.target.dataset.nom] = e.target.value; pintar(); return; }
    if (e.target.dataset.accion !== 'cargar' || !e.target.files[0]) return;
    Almacen.leerRespaldo(e.target.files[0]).then(function (d) {
      if (!confirm('Esto reemplaza todo lo que tienes ahora por el respaldo. ¿Continuar?')) return;
      datos.temporadas = d.temporadas; guardar(); mensaje = 'Respaldo cargado.'; pintar();
    }).catch(function (err) { mensaje = err.message || 'No pude leer ese archivo.'; pintar(); });
  });

  app.addEventListener('click', function (e) {
    const el = e.target.closest('[data-accion]');
    if (!el || el.dataset.accion === 'cargar' || girando) return;
    const auto = el.dataset.auto;
    actuar(el.dataset.accion, el);
    if (auto) { const s = app.querySelector('[data-sorteo]'); if (s) actuar(s.dataset.accion, s); }
  });

  function actuar(accion, el) {
    const v = el.dataset.valor, id = el.dataset.id;
    mensaje = '';
    if (accion === 'respaldo') { Almacen.descargarRespaldo(datos); mensaje = 'Respaldo descargado.'; }
    else if (accion === 'estilo') { estiloElegido = v; borrador = null; location.hash = '#/nueva'; }
    else if (accion === 'tam') { borrador.tam = Math.max(MINIMO, borrador.tam + Number(v)); borrador.marcas = {}; }
    else if (accion === 'invitar') { const x = invitadosAllStar(borrador).lista.find(function (y) { return y.clave === v; }); borrador.marcas = borrador.marcas || {}; borrador.marcas[v] = !x.marcado; }
    else if (accion === 'agregarInvitados') {
      const si = invitadosAllStar(borrador).lista.filter(function (x) { return x.marcado; });
      borrador.lista = borrador.lista.filter(function (p) { return !p.invitado; }).concat(si.map(function (x) {
        const rep = si.filter(function (y) { return y.nombre === x.nombre; }).length > 1;
        return { id: uid(), nombre: x.nombre + (rep ? ' (' + x.temp + ')' : ''), rama: x.rama, equipo: x.equipo, invitado: true };
      }));
      mensaje = 'Se agregaron ' + si.length + ' invitados.';
    }
    else if (accion === 'gala') galaPaso = Number(v);
    else if (accion === 'comptab') compTab[el.dataset.clave] = v;
    else if (accion === 'par') { borrador.par = v; borrador.lista.forEach(function (p) { p.equipo = null; }); mensaje = 'Cambiaste los colores: elige de nuevo el equipo de cada uno.'; }
    else if (accion === 'rama') borrador.rama = v;
    else if (accion === 'equipoNuevo') borrador.equipo = v === '' ? null : Number(v);
    else if (accion === 'mover') { const p = borrador.lista.find(function (x) { return x.id === id; }); p.equipo = p.equipo === Number(v) ? null : Number(v); }
    else if (accion === 'vaciar') borrador.lista = [];
    else if (accion === 'semana') semanaSel = Number(v);
    else if (accion === 'abrirGolden') pickerAbierto = !pickerAbierto;
    else if (accion === 'golden') { temporadaActual().semanas[semanaSel].golden = v || null; pickerAbierto = false; guardar(); }
    else if (accion === 'sortear') { iniciarSorteo(Number(el.dataset.dia), function (t) { const j = juegoActual(t, Number(el.dataset.dia)); if (Number(el.dataset.dia) === 5 && !j.ids) j.ids = elegidosSabado(t, semanaHabilitada(t)).ids; const banca = delCofre(semanaHabilitada(t), 'banca').find(function (x) { return x.dia === Number(el.dataset.dia) && x.a; }); if (banca) j.banca = banca.a; j.rondas.push(armarRonda({ participantes: juegan(t, j) }, j, j.rondas.filter(function (r) { return !r.tipo; }).length)); }); return; }
    else if (accion === 'isortear') { const d = Number(el.dataset.dia), r = el.dataset.rama; iniciarSorteo(d, function (t) { sortearInd(t, d, r); }); return; }
    else if (accion === 'rsortear') { const d = Number(el.dataset.dia), r = el.dataset.rama; iniciarSorteo(d, function (t) { sortearRuta(t, d, r); }, r); return; }
    else if (accion === 'rganar') ganarRuta(Number(el.dataset.dia), el.dataset.rama, Number(el.dataset.ronda), Number(el.dataset.duelo), Number(v));
    else if (accion === 'rreiniciar') { if (confirm('¿Borrar los duelos de esta ruta y empezar de nuevo?')) { delete semanaHabilitada(temporadaActual()).juegos[el.dataset.dia + '-eq' + el.dataset.rama]; guardar(); } }
    else if (accion === 'ideshacer') deshacerInd(Number(el.dataset.dia), el.dataset.rama);
    else if (['nominar', 'ecambiar', 'edeshacer', 'vida', 'egana'].indexOf(accion) >= 0) { const t = temporadaActual(); accionElim(t, semanaHabilitada(t), accion, el); guardar(); }
    else if (accion === 's3elegir') seleccion['s3' + id] = !seleccion['s3' + id];
    else if (accion === 's3empezar') {
      const w = semanaHabilitada(temporadaActual());
      const lineup = Array.from(document.querySelectorAll('.ficha.sel')).map(function (b) { return b.dataset.id || b.dataset.quien; });
      if (!w.juegos) w.juegos = {};
      w.juegos.s3 = { lineup: lineup, rondas: [], ganador: null }; seleccion = {}; guardar();
    }
    else if (accion === 's3sortear') { iniciarSorteo('s3', function (t) { const j = semanaHabilitada(t).juegos.s3; j.rondas.push(armarRonda({ participantes: t.participantes.filter(function (p) { return j.lineup.indexOf(p.id) >= 0; }) }, j, 0)); }); return; }
    else if (accion === 's3ganar') {
      const j = semanaHabilitada(temporadaActual()).juegos.s3, d = j.rondas[Number(el.dataset.ronda)].duelos[Number(el.dataset.duelo)];
      if (d.ganador !== null || j.ganador === null) { d.ganador = d.ganador === Number(v) ? null : Number(v); const p = puntos(j, [0, 0]); j.ganador = p[0] >= MARCA_META ? 0 : p[1] >= MARCA_META ? 1 : null; guardar(); }
    }
    else if (accion === 's3reiniciar') { if (confirm('¿Borrar la tercera supervivencia?')) { delete semanaHabilitada(temporadaActual()).juegos.s3; guardar(); } }
    else if (accion === 'xsortear') { iniciarSorteo('etapa', function (t) { sortearBlindaje(blindajeAbierto(t.etapa)); }); return; }
    else if (accion[0] === 'x') { accionEtapa(temporadaActual(), accion, el); guardar(); }
    else if (accion === 'filtro') { if (el.dataset.grafico) graf.modo = v; else filtro[el.dataset.clave] = v; }
    else if (accion === 'borrarTodo') { if (confirm('¿Borrar TODAS las temporadas?') && confirm('Última confirmación: solo se recuperan con un respaldo. ¿Borrar todo?')) { datos.temporadas = []; guardar(); } }
    else if (accion === 'tksortear') { const d = el.dataset.dia; iniciarSorteo('tk', function (t) { sortearBlindaje(semanaHabilitada(t).juegos[d + '-tk' + ramaSel]); }, ramaSel); return; }
    else if (accion.indexOf('tk') === 0) { const t = temporadaActual(); accionToken(t, semanaHabilitada(t), accion, el); guardar(); }
    else if (accion === 'deshacerEq') { deshacerEquipo(semanaHabilitada(temporadaActual()), el.dataset.juego); guardar(); }
    else if (accion === 'carair') { const t = temporadaActual(); cara.t = t.id; cara.a = el.dataset.a; cara.b = el.dataset.b; }
    else if (accion === 'caratemp') { cara.t = v; cara.a = ''; cara.b = ''; }
    else if (accion === 'nomquitar') { seleccion.nom2 = null; seleccion.abierto = null; }
    else if (accion === 'nomabrir') seleccion.abierto = String(seleccion.abierto) === v ? null : v;
    else if (accion === 'nomelegir') { seleccion['nom' + el.dataset.slot] = id; seleccion.abierto = null; }
    else if (accion === 'iganar') ganarInd(Number(el.dataset.dia), el.dataset.rama, v);
    else if (accion === 'ireiniciar') { if (confirm('¿Borrar esta competencia y empezarla de nuevo?')) { delete semanaHabilitada(temporadaActual()).juegos[el.dataset.dia + '-' + el.dataset.rama]; guardar(); } }
    else if (accion === 'iramas') ramaSel = v;
    else if (accion === 'robar') { const w = semanaHabilitada(temporadaActual()); w.juegos[clave(w, 'boveda')].robo = { de: el.dataset.id, tipo: el.dataset.tipo }; guardar(); }
    else if (accion === 'abrircofre') abrirCofre();
    else if (accion === 'gcambio') cambiarGolden(el);
    else if (accion === 'gliberar') { delete semanaHabilitada(temporadaActual()).gcambio; guardar(); }
    else if (accion === 'doblegana') dobleGana(el.dataset.id);
    else if (accion === 'cofrea') { const w = semanaHabilitada(temporadaActual()), j = w.juegos[clave(w, 'cofre')]; j.cofres = premiosDelCofre(j); const x = j.cofres[Number(el.dataset.i)]; x.a = el.dataset.id; if (el.dataset.dia) x.dia = Number(el.dataset.dia); if (w.nominados && w.elim) vidasSabado(w); guardar(); }
    else if (accion === 'repechaje') { const w = temporadaActual().semanas[semanaSel]; w.repe = true; w.eventos = ['libre', 'libre', 'libre', 'libre', 'libre']; w.riesgo = [null, null]; w.golden = null; w.juegos = {}; guardar(); }
    else if (accion === 'quitarrepe') { const w = temporadaActual().semanas[semanaSel]; if (!Object.keys(w.juegos).length) { delete w.repe; w.eventos = ['ventaja', 'ruta', 'medalla', 'super1', 'super2']; guardar(); } }
    else if (accion === 'verdia') { repeDia = el.dataset.id === '' ? null : Number(el.dataset.id); repeK = null; }
    else if (accion === 'vertanda') repeK = el.dataset.k;
    else if (accion === 'repe-sortear') girarRepe(el.dataset.k);
    else if (/^repe-/.test(accion)) accionRepe(accion, el.dataset.k, el.dataset.id);
    else if (accion === 'sabtoggle') seleccion[v] = !seleccion[v];
    else if (accion === 'elegir') seleccion[el.dataset.clave] = v;
    else if (accion === 'confirmar') {
      const j = juegoActual(temporadaActual(), Number(el.dataset.dia));
      if (el.dataset.tipo === 'r3') { const rama = el.dataset.rama; j.rondas.push({ tipo: 'r3', duelos: [{ a: seleccion['0' + rama], b: seleccion['1' + rama], rama: rama, ganador: null }] }); }
      else j.rondas.push({ tipo: 'relevo', duelos: [{ a: [seleccion['0H'], seleccion['0M']], b: [seleccion['1H'], seleccion['1M']], rama: 'X', ganador: null }] });
      seleccion = {}; guardar();
    }
    else if (accion === 'premiosab') { const w = semanaHabilitada(temporadaActual()); w.juegos[5].premio = el.dataset.id; vidasSabado(w); guardar(); }
    else if (accion === 'ganar') ganar(Number(el.dataset.dia), Number(el.dataset.ronda), Number(el.dataset.duelo), Number(v));
    else if (accion === 'reiniciarJuego') { if (confirm('¿Borrar los duelos de este juego y empezar de nuevo?')) { const w = semanaHabilitada(temporadaActual()); delete w.juegos[el.dataset.dia]; guardar(); } }
    else if (accion === 'addSemana') { const t = temporadaActual(); t.semanas.push({ eventos: SEMANA_BASE.slice(), riesgo: [null, null], habilitada: false }); semanaSel = t.semanas.length - 1; guardar(); }
    else if (accion === 'delSemana') { const t = temporadaActual(); if (t.semanas.length > 1 && confirm('¿Borrar la última semana?')) { t.participantes.forEach(function (p) { if (p.eliminado >= t.semanas.length) delete p.eliminado; }); t.semanas.pop(); guardar(); } }
    else if (accion === 'riesgo') { const w = temporadaActual().semanas[semanaSel], i = Number(el.dataset.eq); w.riesgo[i] = w.riesgo[i] === v ? null : v; w.riesgoManual = true; guardar(); }
    else if (accion === 'cambiar') { const w = temporadaActual().semanas[semanaSel], i = Number(el.dataset.dia); const t = temporadaActual(), c = semanaCierre(t), cerrado = c >= 0 && semanaSel > c;
      const extra = ['ventaja'].concat(w.eventos[i] === 'boveda' || hayQueRobar(t) ? ['boveda'] : [], 'cofre');
      let l = i === 0 ? extra.concat(ORDEN_EVENTOS.slice(1)) : i === 1 && cerrado ? extra.concat('libre') : ORDEN_EVENTOS;
      if (i < 2) l = l.filter(function (e) { return e === 'libre' || e !== w.eventos[1 - i]; });   // sin repetir lunes y martes
      w.eventos[i] = l[(l.indexOf(w.eventos[i]) + 1) % l.length]; guardar(); }
    else if (accion === 'habilitar') { const t = temporadaActual(), w = t.semanas[semanaSel], antes = w.habilitada; t.semanas.forEach(function (s) { s.habilitada = false; }); w.habilitada = !antes; guardar(); }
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
    else if (accion === 'grafatl') { const k = graf.sel.indexOf(id); if (k >= 0) graf.sel.splice(k, 1); else if (graf.sel.length < 6) graf.sel.push(id); }
    else if (accion === 'meta') seleccion['meta' + el.dataset.clave] = !seleccion['meta' + el.dataset.clave];
    else if (accion === 'menutab') menuGrupo = v;
    else if (accion === 'corr') corrAbierto = !corrAbierto;
    else if (accion === 'cambiarRama') {
      const t = temporadaActual(), p = persona(t, id);
      if (confirm('¿Pasar a ' + p.nombre + ' a ' + (p.rama === 'H' ? 'mujer' : 'hombre') + '?' + (tieneDuelos(t, id) ? ' Ya tiene duelos: se conservan, pero revisa las competencias.' : ''))) { p.rama = p.rama === 'H' ? 'M' : 'H'; guardar(); mensaje = p.nombre + ' ahora es ' + (p.rama === 'H' ? 'hombre' : 'mujer') + '.'; }
    }
    else if (accion === 'borrarPersona') {
      if (el.dataset.donde === 'borrador') borrador.lista = borrador.lista.filter(function (x) { return x.id !== id; });
      else {
        const t = temporadaActual(), p = persona(t, id);
        if (tieneDuelos(t, id)) mensaje = esc(p.nombre) + ' ya tiene duelos o aparece en competencias: no se puede borrar. Puedes cambiarle la rama o el nombre.';
        else if (confirm('¿Borrar a ' + p.nombre + ' de la temporada? No se puede deshacer.')) { t.participantes = t.participantes.filter(function (x) { return x.id !== id; }); guardar(); mensaje = p.nombre + ' fue borrado.'; }
      }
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
