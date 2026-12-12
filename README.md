# Mapa España

Aplicación web instalable (PWA) para aprender las 17 comunidades autónomas de España sobre un mapa mudo. No hace falta registrarse: se abre y se juega.

## Modos de juego

1. **Nombres**: contrarreloj de 60 segundos. Aparece el nombre de una comunidad y hay que tocarla en el mapa vacío.
2. **Banderas**: aparece una bandera regional (dibujada en SVG) y hay que encontrar su comunidad.
3. **Costumbres**: relacionar cada comunidad con su plato típico, su fiesta popular, un personaje histórico y una construcción u obra de arte. Se puede practicar una sola temática o todas mezcladas. Tras cada respuesta aparece una nota breve para aprender.

En cada partida salen las 17 comunidades una vez. El botón «No lo sé» enseña la respuesta y cuenta como fallo.

## Estadísticas

Se guardan en el `localStorage` del navegador:

- precisión por temática (nombres, banderas, platos, fiestas, personajes y obras);
- historial de partidas (fecha, modo, aciertos, precisión y tiempo);
- mapa de dominio: cada comunidad se colorea según tu porcentaje de aciertos, con filtro por temática;
- récord del contrarreloj.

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

## Estructura

| Archivo | Contenido |
| --- | --- |
| `index.html` | Página base |
| `manifest.webmanifest` | Manifiesto de la PWA (nombre, iconos, pantalla completa) |
| `sw.js` | Service worker: guarda la app para usarla sin conexión |
| `css/app.css` | Estilos |
| `js/app.js` | Pantallas, partidas y estadísticas |
| `js/regions.js` | Comunidades, costumbres y temáticas |
| `js/flags.js` | Banderas en SVG |
| `js/map.js` | Componente del mapa |
| `js/map-data.js` | Siluetas del mapa (generado) |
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

Límites autonómicos: © Instituto Geográfico Nacional (CC BY 4.0), a través del paquete [es-atlas](https://github.com/martgnz/es-atlas). Proyección con Canarias en recuadro de [d3-composite-projections](https://github.com/rveciana/d3-composite-projections).
