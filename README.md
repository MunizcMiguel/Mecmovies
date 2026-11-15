# MecMovies Lab

Herramienta interactiva de resistencia de materiales, en castellano y en inglés.
Interactive mechanics of materials tool, in Spanish and English.

- 16 capítulos / chapters: tensión, deformación, propiedades mecánicas, diseño, deformación axial, torsión, vigas (V, M, flecha, hiperestáticas), flexión, cortante, círculo de Mohr, rosetas, depósitos a presión, cargas combinadas y pandeo.
- Cada capítulo: ideas clave, fórmulas, laboratorio que calcula y dibuja en tiempo real, y ejercicios con datos aleatorios.
- Glosario técnico ES ↔ EN.

## Uso / Usage

Abre `index.html` en un navegador. No necesita servidor, compilación ni dependencias (solo carga tipografías de Google Fonts, con alternativa del sistema).
Open `index.html` in a browser. No server, build step or dependencies (it only loads Google Fonts, with system fallbacks).

## Estructura / Structure

| Archivo | Contenido |
| --- | --- |
| `index.html` | Página / page shell |
| `assets/app.css` | Estilos, tema claro y oscuro / styles, light and dark theme |
| `assets/core.js` | Idioma, formato, SVG, solver de vigas / language, formatting, SVG, beam solver |
| `assets/labs.js` | Los 16 laboratorios / the 16 labs |
| `assets/content.js` | Textos bilingües, ejercicios, glosario / bilingual text, problems, glossary |
| `assets/main.js` | Navegación y vistas / navigation and views |

## Origen / Background

La organización en capítulos sigue la de MecMovies (Timothy A. Philpot, Missouri S&T). Todo el texto, el código y los gráficos de este repositorio son nuevos; no se ha copiado material del sitio original.
The chapter layout follows MecMovies (Timothy A. Philpot, Missouri S&T). All text, code and graphics in this repository are new; no material was copied from the original site.
