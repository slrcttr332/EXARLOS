/* ALMACÉN · guarda y lee los datos en tu navegador (sin internet, sin base de datos).
   Si algún día quieres guardar en otro lado, solo se cambia este archivo. */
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
  }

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
