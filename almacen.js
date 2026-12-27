/* ALMACÉN · guarda en tu navegador y sincroniza con tu nube (Supabase).
   La clave "publishable" es pública a propósito: tus datos los protege tu correo y contraseña. */
const Almacen = (function () {
  const CLAVE = 'exarlos-datos';

  function cargar() {
    try {
      const texto = localStorage.getItem(CLAVE);
      if (texto) return JSON.parse(texto);
    } catch (e) { /* si algo falla, empezamos vacíos */ }
    return { version: 1, temporadas: [] };
  }

  function guardar(datos) {
    localStorage.setItem(CLAVE, JSON.stringify(datos));
    cambios++;
    anotar({ pendiente: true });
    clearTimeout(espera);
    espera = setTimeout(sincronizar, 1200);
  }

  // ===== Nube =====
  const URL_NUBE = 'https://uyaeuviorvslufzyroks.supabase.co';
  const LLAVE = 'sb_publishable_zJlSTp3V54zJBxARdOlO9g_pO220Sgt';
  let espera = null, ocupado = false, cambios = 0;

  function leer(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function anotar(x) { localStorage.setItem('exarlos-sync', JSON.stringify(Object.assign(leer('exarlos-sync'), x))); }

  async function pedir(ruta, opciones, token) {
    const o = opciones || {};
    o.headers = Object.assign({ apikey: LLAVE, 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}, o.headers || {});
    const r = await fetch(URL_NUBE + ruta, o);
    if (!r.ok) throw Object.assign(new Error('Error ' + r.status), { status: r.status });
    return r.json();
  }
  async function entrar(tipo, cuerpo) {
    const s = await pedir('/auth/v1/token?grant_type=' + tipo, { method: 'POST', body: JSON.stringify(cuerpo) });
    localStorage.setItem('exarlos-sesion', JSON.stringify({ token: s.access_token, renovar: s.refresh_token, vence: Date.now() + (s.expires_in - 60) * 1000, id: s.user.id }));
  }
  async function sesion() {
    let s = leer('exarlos-sesion');
    if (!s.renovar) return null;
    if (Date.now() > s.vence) {
      try { await entrar('refresh_token', { refresh_token: s.renovar }); }
      catch (e) { if (e.status === 400 || e.status === 401) { localStorage.removeItem('exarlos-sesion'); pantallaEntrar(); } throw e; }
      s = leer('exarlos-sesion');
    }
    return s;
  }

  // Compara este aparato con la nube y decide qué hacer. Nunca pisa cambios sin preguntar.
  async function sincronizar() {
    if (ocupado) return;
    ocupado = true;
    try {
      const s = await sesion();
      if (!s) return;
      estado('⏳ Sincronizando…');
      const fila = (await pedir('/rest/v1/datos?select=contenido,actualizado&user_id=eq.' + s.id, {}, s.token))[0];
      const meta = leer('exarlos-sync'), local = cargar(), vacio = !local.temporadas.length;
      if (!fila) {
        if (!vacio) await subir(s, null);
      } else if (!meta.marca && vacio) bajar(fila);
      else if (fila.actualizado !== meta.marca) {
        if (JSON.stringify(ordenar(fila.contenido)) === JSON.stringify(ordenar(local))) anotar({ marca: fila.actualizado, pendiente: false });
        else if (meta.marca && !meta.pendiente) bajar(fila);
        else return elegir(s, fila);
      } else if (meta.pendiente) await subir(s, meta.marca);
      estado('☁️ Guardado en la nube');
    } catch (e) {
      estado('⚠️ Sin conexión con la nube (tus cambios quedan en este aparato)');
    } finally { ocupado = false; }
  }
  // la nube puede devolver las propiedades en otro orden
  function ordenar(x) {
    if (Array.isArray(x)) return x.map(ordenar);
    if (!x || typeof x !== 'object') return x;
    return Object.keys(x).sort().reduce(function (o, k) { o[k] = ordenar(x[k]); return o; }, {});
  }
  async function subir(s, marcaAnterior) {
    const antes = cambios;
    const cuerpo = JSON.stringify({ contenido: cargar(), actualizado: new Date().toISOString() });
    const ruta = '/rest/v1/datos' + (marcaAnterior ? '?user_id=eq.' + s.id + '&actualizado=eq.' + encodeURIComponent(marcaAnterior) : '');
    const r = await pedir(ruta, { method: marcaAnterior ? 'PATCH' : 'POST', body: cuerpo, headers: { Prefer: 'return=representation' } }, s.token);
    if (!r.length) throw new Error('La nube cambió mientras guardaba.');
    anotar({ marca: r[0].actualizado, pendiente: cambios !== antes });
    if (cambios !== antes) espera = setTimeout(sincronizar, 1200);
  }
  function bajar(fila) {
    localStorage.setItem(CLAVE, JSON.stringify(fila.contenido));
    anotar({ marca: fila.actualizado, pendiente: false });
    location.reload();
  }

  // ===== Avisos y pantallas =====
  function caja(html) {
    let c = document.getElementById('nube-caja');
    if (!c) { c = document.createElement('div'); c.id = 'nube-caja'; document.body.appendChild(c); }
    c.style.cssText = 'position:fixed;inset:0;z-index:999;background:#0B0B18;color:#fff;display:flex;align-items:center;justify-content:center;padding:20px';
    c.innerHTML = '<div style="width:100%;max-width:380px;text-align:center;display:flex;flex-direction:column;gap:14px">' + html + '</div>';
    return c;
  }
  function cerrarCaja() { const c = document.getElementById('nube-caja'); if (c) c.remove(); }
  function estado(texto) {
    let e = document.getElementById('nube-estado');
    if (!e) {
      e = document.createElement('div'); e.id = 'nube-estado'; document.body.appendChild(e);
      e.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:50;font-size:13px;padding:6px 12px;border-radius:999px;background:#15152A;color:#fff;border:1px solid #44445F';
    }
    e.textContent = texto;
  }
  function pantallaEntrar() {
    const c = caja('<h1>EXARLOS</h1><input type="text" id="n-correo" placeholder="Tu correo" autocomplete="username"><input type="password" id="n-clave" placeholder="Contraseña" autocomplete="current-password" style="height:46px;padding:0 14px;border-radius:12px;border:2px solid #3DF5FF;background:#15152A;color:#fff"><button class="principal" id="n-ok">Entrar</button><button id="n-no">Seguir sin entrar</button><div id="n-error" style="color:#FF6B93"></div>');
    const ok = async function () {
      try {
        await entrar('password', { email: c.querySelector('#n-correo').value.trim(), password: c.querySelector('#n-clave').value });
        cerrarCaja(); sincronizar();
      } catch (e) { c.querySelector('#n-error').textContent = e.status === 400 ? 'Correo o contraseña incorrectos.' : 'No pude conectar con la nube. Revisa tu internet o si el proyecto está pausado.'; }
    };
    c.querySelector('#n-ok').onclick = ok;
    c.querySelector('#n-clave').onkeydown = function (e) { if (e.key === 'Enter') ok(); };
    c.querySelector('#n-no').onclick = cerrarCaja;
  }
  function elegir(s, fila) {
    const n = function (d) { return d.temporadas.length + ' temporada(s)'; };
    const c = caja('<h2>⚠️ Este aparato y la nube son distintos</h2><p>Elige cuál se queda. Antes se descarga un respaldo de este aparato.</p><button class="principal" id="n-nube">Usar lo de la nube (' + n(fila.contenido) + ')</button><button id="n-este">Subir lo de este aparato (' + n(cargar()) + ')</button>');
    c.querySelector('#n-nube').onclick = function () { descargarRespaldo(cargar()); bajar(fila); };
    c.querySelector('#n-este').onclick = async function () {
      descargarRespaldo(cargar());
      try { await subir(s, fila.actualizado); cerrarCaja(); estado('☁️ Guardado en la nube'); }
      catch (e) { cerrarCaja(); estado('⚠️ No se pudo subir. Recarga la página.'); }
    };
  }
  window.addEventListener('load', function () { if (leer('exarlos-sesion').renovar) sincronizar(); else pantallaEntrar(); });
  window.addEventListener('online', sincronizar);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) sincronizar(); });

  // Baja un archivo .json con todo. Guárdalo en un lugar seguro (Drive, correo, USB).
  function descargarRespaldo(datos) {
    const fecha = new Date().toISOString().slice(0, 10);
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' }));
    enlace.download = 'exarlos-respaldo-' + fecha + '.json';
    enlace.click();
    URL.revokeObjectURL(enlace.href);
  }

  // Lee un respaldo. Devuelve una promesa con los datos o un error en español.
  function leerRespaldo(archivo) {
    return archivo.text().then(function (texto) {
      const datos = JSON.parse(texto);
      if (!datos || !Array.isArray(datos.temporadas)) throw new Error('Este archivo no es un respaldo de EXARLOS.');
      return datos;
    });
  }

  return { cargar: cargar, guardar: guardar, descargarRespaldo: descargarRespaldo, leerRespaldo: leerRespaldo };
})();
