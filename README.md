# CV — Juan Pablo Carranza

Sitio: **https://carranzajuanp.github.io/cv/**

```
contenido/      lo que se edita
  cv.qmd            bio, formación y trayectoria (ES / EN)
  articulos.bib     artículos en revistas
  congresos.bib     publicaciones en congresos
  divulgacion.bib   divulgación (charlas, notas, radio, video)
  foto-original.png foto de origen del retrato
sitio/          diseño y generador
  index.html · styles.css · app.js · assets/foto.jpg
  build.py          arma el sitio desde contenido/
  data/source.js    generado, no editar
docs/           generado: lo que publica GitHub Pages
```

## Actualizar el CV

1. Editar `contenido/cv.qmd` o los `.bib`.
2. Desde la raíz del repo: `python sitio/build.py`
3. Commit y push.

`build.py` usa solo Python estándar: no hace falta instalar nada.

### Formato de `cv.qmd`

- Cada idioma va en su bloque `::: {.lang-es}` / `::: {.lang-en}`. Si cambiás algo
  en español, actualizá también el inglés.
- Trayectoria, una línea por cargo, en el orden en que debe aparecer:
  `(2020 - actualmente) **Cargo** contexto opcional: descripción`.
  El rubro sale del título: *Consultor/Consultant* → Consultoría;
  *Profesor/Académico/Academic* → Docencia; el resto → Gestión.

### Publicaciones

Entradas BibTeX normales. Si tienen `doi`, el sitio muestra el botón DOI; si no, usa `url`.
Los trabajos nuevos se pueden ver en ORCID (https://orcid.org/0000-0003-4793-1323)
y copiar a `articulos.bib`.

## Notas

- Las direcciones del sitio anterior (`/publicaciones/`, `/congresos/`, `/divulgacion/`,
  `/recursos/`, `/v2/`) redirigen a la sección correspondiente (`REDIRECTS` en `build.py`).
- El sitio anterior, hecho con Quarto, quedó en el historial de git (commit `d0a51a3` y anteriores).
- Para probar en local: abrir `docs/index.html`, o `python -m http.server -d docs`.
