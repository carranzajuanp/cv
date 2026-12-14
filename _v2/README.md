# _v2 — mismo sitio, diseño refinado

Copia del proyecto Quarto con la misma estructura (páginas, menú y contenido).
Solo cambia el diseño. Se publica en `https://carranzajuanp.github.io/cv/v2/`.

## Renderizar

```bash
cd _v2
quarto render        # escribe en ../docs/v2/
```

**Importante:** un `quarto render` del sitio principal (en la raíz) vacía `docs/`
completo, incluido `docs/v2/`. Si renderizás el principal, después volvé a correr
`quarto render` dentro de `_v2`.

La carpeta empieza con `_` para que el render del sitio principal la ignore.

## Qué cambia respecto del sitio actual

- `theme-light.scss` / `theme-dark.scss`: tipografía (Source Serif 4 para títulos,
  Source Sans 3 para texto), colores y fondo, sobre cosmo/darkly.
- `styles.css`: navbar, bloque de inicio, títulos de sección, fechas de experiencia
  en columna, listas de referencias y footer.
- `refs-enhance.html`: pone en negrita "Carranza, J. P." en las referencias.
- `index.qmd`: las fechas de experiencia van como `[2025 – actualmente]{.cv-date}`.
- `.bib`: corregidas algunas erratas ("and and", "Finazas", "inmbuebles",
  "Salomon, Renzo").
