# EXARLOS 🏆

Página web para llevar una competencia inspirada en **Exatlón**: dos equipos (Rojo y Azul), duelos 1 contra 1, eliminaciones, medallas, tokens, etapa individual y gran final. Es solo para entretenimiento (no hay dinero de por medio) y reemplaza los duelos por WhatsApp y las hojas de Excel.

- 100 % gratis: el código vive en GitHub y se publica en Vercel.
- Sin instalar nada: JavaScript simple, sin librerías.
- Pensada para usarse en computadora.
- Diseño neón: fondo oscuro, cian, rojo, azul, amarillo y letra Russo One.

## Qué puedes hacer

| Pantalla | Para qué sirve |
|---|---|
| **Inicio** | Ver las temporadas, entrar al Salón general, al Salón de la fama y al Cara a cara, y descargar o cargar el respaldo |
| **Nueva temporada** | Elegir estilo (🔥 Clásica, ⭐ All Star, 👾 Galaxia) y armar equipos (mínimo 5 hombres y 5 mujeres por equipo) |
| **Temporada** | Participantes con sus datos, y un menú en pestañas: Jugar, Estadísticas e Historia |
| **Cronograma** | Semanas con sus eventos, zona de riesgo, Golden One y la etapa individual (A, B y Final) |
| **Competencias** | Jugar cada día con sorteo tipo tragaperras; los días jugados muestran el ganador |
| **Resúmenes** | Resumen de cada semana: eliminado, récord, Golden One, ganadores, efectividad y todos los duelos |
| **Estadísticas** | Salón general, gráficas, guerra de equipos, todos contra todos y logros |
| **Historia** | Metas de victorias, línea del tiempo de la temporada y cementerio de eliminados |
| **Gala de premios** | En Historia: repaso 1 por 1 en orden de eliminación y premios finales |
| **Ficha del atleta** | Sus datos, su duelo de eliminación, semana por semana y logros |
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

- Se guardan en el navegador y se sincronizan con **Supabase**. Entras con tu correo y contraseña una vez en cada aparato; abajo a la izquierda dice si ya se guardó en la nube.
- Sin internet puedes seguir usando la página; los cambios suben al volver la conexión.
- En el teléfono la página es solo para consultar.
- El plan gratis de Supabase se pausa tras 7 días sin actividad. Se reactiva gratis desde supabase.com con **Resume project**.
- La nube gratis no hace respaldos automáticos: usa **Descargar respaldo** seguido.

## Archivos

| Archivo | Qué contiene |
|---|---|
| `index.html` | La página |
| `estilos.css` | Colores y diseño base (los colores están arriba del archivo) |
| `app.js` | Todas las pantallas, reglas y botones. Es el que más cambia |
| `almacen.js` | Guarda en el navegador y sincroniza con la nube |
| `README.md` | Este archivo |

## Reglas principales del juego

- **Equipos:** 2 equipos, mínimo 10 por equipo para empezar (5 hombres y 5 mujeres). Nadie cambia de equipo. Solo se anota el ganador; no hay empates.
- **Semana:** lunes ventaja grupal, martes ruta de campeones, miércoles medallas, jueves supervivencia 1, viernes supervivencia 2 (y una tercera si toca), sábado ventaja del domingo y domingo duelo de eliminación.
- **Duelos por equipos:** gana el primero en llegar a 10. En las supervivencias, el ganador de la ventaja empieza con 2 puntos. Los duelos siempre son sorteados y no se repiten parejas en la misma competencia.
- **Ronda de los mejores:** solo con marcador 8-8, 9-7 o 7-9. Son un duelo de hombres y uno de mujeres elegidos por ti, antes del relevo (9-9) o de la victoria.
- **Zona de riesgo:** si en ambos equipos peligra la misma rama, juega esa rama a 1 vida. El último sin victoria es nominado. El Golden One no la juega.
- **Golden One:** desde la semana 2, el de mejor porcentaje de la semana anterior. Es inmune toda la semana.
- **Tokens:** se ganan en la ruta de campeones. El conteo cierra 4 semanas antes de la etapa individual y el hombre y la mujer con más quedan blindados (con desempate si hace falta).
- **Eliminación (domingo):** entre 3 nominados (o 2 si no hay un tercero que le toque), a 5 vidas.
- **Etapa individual:** con 4 hombres y 4 mujeres. Semana A saca al 4.º, semana B al 3.º y la final se juega a 3 circuitos.
- **Sorteos parejos:** en la ruta y la zona de riesgo no repite quien acaba de correr y entran primero los que llevan menos carreras. En equipos abre quien menos veces ha abierto.

## Ventaja del domingo (sábado)

- Juegan por equipo 2 hombres y 2 mujeres de menor porcentaje global, más 2 y 2 de menor porcentaje semanal. Si alguien sale en ambas listas, entra el siguiente. En empates eliges tú.
- Si a un equipo no le alcanza, juega con los que tiene y en el otro descansa el sobrante por sorteo.
- Se juega como supervivencia, desde 0-0. Los nominados pueden participar.
- Premio: 1 sola vida extra para un nominado propio. Si no hay, se regala a un rival.

## La bóveda y El cofre (lunes, y martes tras cerrar tokens)

Se eligen en el Cronograma. Van en lunes en lugar de la ventaja grupal y, con los tokens cerrados, también en martes (donde además puede ir la ventaja). No se repite la misma competencia en lunes y martes. Sin ventaja grupal, las supervivencias empiezan 0-0. Participan todos, mixto, a 2 vidas, con un ganador.

- **Bóveda:** el ganador roba una plata o un bronce a un rival. Aparece cuando ya hay medallas; si no hay qué robar, recibe un bronce nuevo.
- **Cofre:** premio al azar:
  - Bronce, plata u oro (el oro sale muy poco).
  - 1 vida extra (solo ese domingo y si queda nominado), inmunidad o 2 puntos en las supervivencias.
  - **Golpe:** un nominado rival empieza el domingo con 1 vida menos. Se elige en Eliminación.
  - **Escudo regalado:** inmunidad para un compañero.
  - **Banca:** un rival no juega la supervivencia del jueves o del viernes.
  - **Doble o nada:** corren los 2 finalistas. Si gana el campeón, abre 2 veces; si gana el subcampeón, le quita el cofre y abre 1.

## Repechaje

- Tú decides la semana. Se puede con al menos 4 hombres y 4 mujeres eliminados, y esa semana no se juega nada más.
- Día 1 mixto (1 pase), día 2 del otro género (1 pase), días 3 y 4 un pase por rama cada día. Todos contra todos a 2 vidas.
- Gran final: 3 por rama, como la eliminación a 5 vidas. Regresan 1 hombre y 1 mujer a su equipo.
- Los duelos cuentan para efectividad. Las medallas no dan ventaja en el repechaje, pero se conservan.

## All Star

- Equipo Amarillo (antes Rojos) y Negro (antes Azules). Invitados de todas las temporadas anteriores; tú decides el tamaño.
- Entran fijos los que llegaron a la etapa individual, menos los campeones. Se completa con quienes más duraron y mejor efectividad tuvieron.

## Golden One: cambiar una carrera

Además de su inmunidad y la vida que regala, 1 vez por semana puede voltear una carrera que perdió. Cambia el marcador o las vidas y también la efectividad. En juegos individuales y desempates solo se puede con la última carrera.

## Rama en riesgo

En la semana 1 son los hombres. Después la página marca en cada equipo la rama con más gente; en empate, la contraria a la última que salió. Una rama con 4 en total ya no peligra. Puedes cambiarla a mano.

## Estadísticas y detalles

- **Por competencia:** top 3 y tabla completa de Medallas, Ruta, Bóveda y Cofre. Las de equipos están al final de Guerra de equipos.
- **All Star:** además de los fijos, quien tenga 50 % o más queda recomendado.
