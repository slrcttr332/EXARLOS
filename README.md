# EXARLOS 🏆

Página web para llevar una competencia inspirada en **Exatlón**: dos equipos (Rojo y Azul), duelos 1 contra 1, eliminaciones, medallas, tokens, etapa individual y gran final. Es solo para entretenimiento (no hay dinero de por medio) y reemplaza los duelos por WhatsApp y las hojas de Excel.

- 100 % gratis: el código vive en GitHub y se publica en Vercel.
- Sin instalar nada: JavaScript simple, sin librerías ni base de datos.
- Pensada para usarse en computadora.
- Diseño neón: fondo oscuro, cian, rojo, azul, amarillo y letra Russo One.

## Qué puedes hacer

| Pantalla | Para qué sirve |
|---|---|
| **Inicio** | Ver las temporadas, entrar al Salón general, al Salón de la fama y al Cara a cara, y descargar o cargar el respaldo |
| **Nueva temporada** | Armar equipos y participantes (mínimo 5 hombres y 5 mujeres por equipo) |
| **Temporada** | Participantes con sus datos, y un menú en pestañas: Jugar, Estadísticas e Historia |
| **Cronograma** | Semanas con sus eventos, zona de riesgo, Golden One y la etapa individual (A, B y Final) |
| **Competencias** | Jugar cada día con sorteo tipo tragaperras; los días jugados muestran el ganador |
| **Resúmenes** | Resumen de cada semana: eliminado, récord, Golden One, ganadores, efectividad y todos los duelos |
| **Estadísticas** | Salón general, gráficas, guerra de equipos, todos contra todos y logros |
| **Historia** | Metas de victorias, línea del tiempo de la temporada y cementerio de eliminados |
| **Salón de la fama** y **Cara a cara** | Campeones de cada temporada y comparación de dos atletas con su porcentaje de favorito |

## Probarla en tu computadora

Abre `index.html` con doble clic (mejor en Chrome o Edge).

## Publicarla gratis

1. En github.com crea una cuenta y un repositorio nuevo, por ejemplo `exarlos`.
2. Toca **Add file > Upload files**, arrastra los archivos de esta carpeta y toca **Commit changes**.
3. En vercel.com entra con tu cuenta de GitHub, toca **Add New > Project**, elige `exarlos` y toca **Deploy**.
4. Vercel te da una dirección. Usa siempre esa misma.

## Cómo actualizar la página

1. En tu repositorio abre el archivo que cambió (normalmente `app.js`), toca el lápiz y reemplaza su contenido, o usa **Add file > Upload files** con el archivo nuevo. El nombre debe ser exacto.
2. Toca **Commit changes**. Vercel publica solo en uno o dos minutos.
3. Recarga la página con **Ctrl + F5** para ver la versión nueva.

## Tus datos 💾

- Se guardan **en el navegador**, separados por dirección. Lo que guardes en la dirección de Vercel no aparece al abrir `index.html` desde tu computadora, y al revés.
- Si borras los datos del navegador, o usas otro navegador u otra computadora, no verás tus temporadas.
- Usa **Descargar respaldo** seguido (por ejemplo al cerrar cada semana) y guarda el archivo en Drive o por correo. Con **Cargar respaldo** lo recuperas.
- Antes de subir una versión nueva, descarga un respaldo.

## Archivos

| Archivo | Qué contiene |
|---|---|
| `index.html` | La página |
| `estilos.css` | Colores y diseño base (los colores están arriba del archivo) |
| `app.js` | Todas las pantallas, reglas y botones. Es el que más cambia |
| `almacen.js` | Guarda y lee los datos en el navegador |
| `README.md` | Este archivo |

## Reglas principales del juego

- **Equipos:** 2 equipos, mínimo 10 por equipo para empezar (5 hombres y 5 mujeres). Nadie cambia de equipo. Solo se anota el ganador; no hay empates.
- **Semana:** lunes ventaja grupal, martes ruta de campeones, miércoles medallas, jueves supervivencia 1, viernes supervivencia 2 (y una tercera si toca) y domingo duelo de eliminación.
- **Duelos por equipos:** gana el primero en llegar a 10. En las supervivencias, el ganador de la ventaja empieza con 2 puntos. Los duelos siempre son sorteados y no se repiten parejas en la misma competencia.
- **Ronda de los mejores:** solo con marcador 8-8, 9-7 o 7-9. Son un duelo de hombres y uno de mujeres elegidos por ti, antes del relevo (9-9) o de la victoria.
- **Zona de riesgo:** si en ambos equipos peligra la misma rama, juega esa rama a 1 vida. El último sin victoria es nominado. El Golden One no la juega.
- **Golden One:** desde la semana 2, el de mejor porcentaje de la semana anterior. Es inmune toda la semana.
- **Tokens:** se ganan en la ruta de campeones. El conteo cierra 4 semanas antes de la etapa individual y el hombre y la mujer con más quedan blindados (con desempate si hace falta).
- **Eliminación (domingo):** entre 3 nominados (o 2 si no hay un tercero que le toque), a 5 vidas.
- **Etapa individual:** con 4 hombres y 4 mujeres. Semana A saca al 4.º, semana B al 3.º y la final se juega a 3 circuitos.
