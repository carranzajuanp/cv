# CV v2

Sitio estático de una página (HTML/CSS/JS, sin dependencias). Se publica en
`https://carranzajuanp.github.io/cv/v2/`.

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
python v2/build.py    # genera v2/data/source.js y copia v2/ -> docs/v2/
```

Después commit + push.

**Ojo:** un `quarto render` del sitio principal vacía `docs/` (incluido `docs/v2/`).
Después de renderizar el principal, volvé a correr `python v2/build.py`.

## Archivos

- `index.html` estructura · `styles.css` diseño (incluye la hoja de impresión del PDF)
- `app.js` render, ES/EN, filtros, búsqueda, citas y curvas de nivel del encabezado
- `assets/foto.jpg` retrato en blanco y negro (recorte de `foto2.png`)
