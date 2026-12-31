# Cesar Corona — personal page

Página personal en Blood. GitHub Pages sirve los archivos estáticos de la raíz del repo en [https://cccorona.github.io/cesarcorona/](https://cccorona.github.io/cesarcorona/).

El código Blood está en `site/`. `frontend/` se queda como historial de la página React anterior.

## Desarrollo

Hace falta Blood 0.0.28 y el clon de esa versión fuera del repo, porque `site/build.sh` usa `tools/ui-preview`.

```bash
site/build.sh
```

Eso escribe el build local en `site/target/`. Sírvelo bajo `/cesarcorona/`, por ejemplo:

```bash
python3 -m http.server 8080
```

con la raíz del servidor apuntando a un directorio donde `cesarcorona` sea `site/target`.

## Publicar

El build revisado se copia a la raíz: `index.html`, los archivos del host, `surface.wasm` y `ui.wgsl`. Un merge a `main` publica esa raíz en GitHub Pages.
