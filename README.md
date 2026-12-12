# Mapa España

Aplicación web instalable (PWA) para aprender las 17 comunidades autónomas de España sobre un mapa mudo. No hace falta registrarse: se abre y se juega.

## Modos de juego

El mapa tiene mar con olas, barquitos y los países vecinos. Las animaciones son suaves y se desactivan si el sistema tiene activado «reducir movimiento».

1. **Nombres**: aparece el nombre de una comunidad y hay que tocarla en el mapa, sin límite de tiempo (un cronómetro cuenta hacia adelante). Al acertar, la comunidad se rellena con su bandera y se le pone un contorno verde. Con el botón **Aprender** activado, cada acierto abre además una ventana con algo de esa comunidad (su capital, un plato, una fiesta, un personaje o un monumento) que no se cierra hasta pulsar «Aceptar»; mientras está abierta, el cronómetro se para. La app recuerda si «Aprender» estaba activado.
2. **Banderas**: aparece una bandera regional (dibujada en SVG) y hay que encontrar su comunidad. Al acertar, la comunidad se rellena con la bandera y su contorno se pone verde y grueso. Si se falla, la pantalla tiembla (y el móvil vibra, si lo permite) y se puede volver a intentar; al tercer fallo parpadea la comunidad correcta como pista.
3. **Costumbres**: relacionar cada comunidad con su plato típico, su fiesta popular, un personaje histórico y una construcción u obra de arte. Cada pregunta sale en una tarjeta con un dibujo; al acertar, ese dibujo pasa a ser el fondo de la comunidad. Se puede practicar una sola temática o todas mezcladas. Tras cada respuesta aparece una nota breve para aprender.

En el móvil en vertical el mapa ocupa todo el ancho de la pantalla y la tarjeta con la pregunta y el botón «No lo sé» flotan abajo a la derecha, sobre Argelia y el mar, sin tapar España. En horizontal y en el ordenador, la tarjeta va en una columna a la izquierda del mapa.

En cada partida salen las 17 comunidades una vez. El botón «No lo sé» enseña la respuesta y cuenta como fallo. Al fallar se dice qué comunidad se tocó, y también en la lista «Para repasar». Un toque cuenta para la comunidad que está justo bajo el dedo. Al final se dan de una a tres estrellas y un mapa con todo lo conseguido.

## Estadísticas

Se guardan en el `localStorage` del navegador:

- precisión por temática (nombres, banderas, platos, fiestas, personajes y obras);
- historial de partidas (fecha, modo, aciertos, precisión y tiempo);
- mapa de dominio: cada comunidad se colorea según tu porcentaje de aciertos, con filtro por temática;
- récord en Nombres (más aciertos y, a igualdad, menos tiempo).

Las estadísticas son de cada dispositivo y navegador. Desde la pantalla de estadísticas se pueden **exportar** a un archivo e **importar** en otro dispositivo.

## Jugar online con GitHub Pages

Es una web estática (HTML, CSS y JavaScript sin dependencias), así que GitHub Pages la sirve tal cual:

1. En GitHub, abre el repositorio → **Settings** → **Pages**.
2. En **Build and deployment**, elige **Deploy from a branch**, la rama donde esté la app y la carpeta **/ (root)**. Guarda.
3. En uno o dos minutos estará en `https://<usuario>.github.io/<repositorio>/`.

Con el plan gratuito de GitHub, Pages solo funciona en repositorios **públicos**; en uno privado hace falta GitHub Pro o superior. En cualquier caso, la web publicada es pública.

## Instalarla como app

- **Android / Chrome / Edge**: botón «Instalar» en la pantalla de inicio de la app (o «Instalar aplicación» en el menú del navegador). Se abre a pantalla completa.
- **iPhone / iPad (Safari)**: Compartir → «Añadir a pantalla de inicio». iOS no permite pantalla completa total: se abre sin barra del navegador, pero con la barra de estado.
- **Ordenador**: icono de instalar en la barra de direcciones de Chrome o Edge. El botón «Pantalla completa» también funciona sin instalar.

Una vez abierta, funciona sin conexión.

La vibración al fallar solo funciona en los navegadores que la permiten (Chrome en Android, por ejemplo). En iPhone y iPad no hay vibración: solo tiembla la pantalla.

## Estructura

| Archivo | Contenido |
| --- | --- |
| `index.html` | Página base |
| `manifest.webmanifest` | Manifiesto de la PWA (nombre, iconos, pantalla completa) |
| `sw.js` | Service worker: guarda la app para usarla sin conexión |
| `css/app.css` | Estilos y animaciones |
| `fonts/` | Tipografía Fredoka (licencia SIL OFL) |
| `js/app.js` | Pantallas, partidas y estadísticas |
| `js/regions.js` | Comunidades, costumbres y temáticas |
| `js/flags.js` | Banderas en SVG |
| `js/drawings.js` | Dibujos de platos, fiestas, personajes y obras en SVG |
| `js/map.js` | Componente del mapa |
| `js/map-data.js` | Siluetas del mapa, países vecinos y rótulos (generado) |
| `js/stats.js` | Guardado de estadísticas en `localStorage` |
| `icons/` | Iconos de la app |
| `tools/` | Script que genera `js/map-data.js` |

Pages publica la rama `ccr-73336dc0-app8my`: cada cambio que llega a esa rama aparece online en uno o dos minutos. La app pide siempre la versión publicada cuando hay conexión, así que basta con recargar. Si se añaden o quitan archivos, hay que actualizar la lista `FILES` de `sw.js` y subir su `VERSION`.

### Regenerar el mapa

```sh
cd tools
npm install
npm run build-map
```

Para probarla en local sirve cualquier servidor estático, por ejemplo `npx http-server .` desde la raíz. Abrir `index.html` con doble clic no funciona, porque los módulos de JavaScript necesitan un servidor.

## Créditos

- Límites autonómicos: © Instituto Geográfico Nacional (CC BY 4.0), a través del paquete [es-atlas](https://github.com/martgnz/es-atlas).
- Países vecinos: [Natural Earth](https://www.naturalearthdata.com/) (dominio público), a través de [world-atlas](https://github.com/topojson/world-atlas).
- Proyección con Canarias en recuadro: [d3-composite-projections](https://github.com/rveciana/d3-composite-projections).
- Tipografía: [Fredoka](https://fonts.google.com/specimen/Fredoka) (SIL Open Font License 1.1, ver `fonts/OFL.txt`), a través de Fontsource.
- Banderas y dibujos: hechos a mano en SVG para esta app.
