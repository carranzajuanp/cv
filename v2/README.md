# CV v2

Sitio principal: estático, de una página (HTML/CSS/JS, sin dependencias). Se publica en
`https://carranzajuanp.github.io/cv/` (GitHub Pages sirve la carpeta `docs/`).

## De dónde sale el contenido

No hay que editar nada acá para cambiar el contenido: `build.py` lo lee de las mismas
fuentes que el sitio Quarto (carpeta `CONTENT_DIR`, hoy `_v2/`):

- `index.qmd` → bio, formación y experiencia, de los bloques `.lang-es` y `.lang-en`.
  Cada cargo es una línea `(2020 - 2025) **Título** contexto: descripción`.
  El tipo (Gestión, Docencia o Consultoría) se deduce del título: "Consultor…",
  "Profesor…" y "…Académico…"; el resto cuenta como Gestión.
- `publicaciones/journals.bib`, `congresos/congresos.bib`, `divulgacion/reportes.bib`.

## Actualizar

```bash
python v2/build.py    # genera v2/data/source.js y copia v2/ -> docs/ (+ redirecciones)
```

Después commit + push.

**Ojo:** no corras `quarto render` en la raíz ni en `_v2/`: los dos proyectos Quarto
escriben en `docs/` y pisarían este sitio. Si pasa, `python v2/build.py` lo restaura.

Las direcciones del sitio anterior (`/publicaciones/`, `/congresos/`, `/v2/`, etc.)
redirigen a la sección correspondiente; se generan en `build.py` (`REDIRECTS`).

## Archivos

- `index.html` estructura · `styles.css` diseño (incluye la hoja de impresión del PDF)
- `app.js` render, ES/EN, filtros, búsqueda, citas y botón volver arriba
- `assets/foto.jpg` retrato en blanco y negro (recorte de `foto2.png`)
