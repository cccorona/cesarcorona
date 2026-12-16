# Cesar Corona — personal page

Portafolio personal (mobile + gamedev). Fuente: React en `frontend/`. GitHub Pages sirve el build en la raíz del repo.

## Desarrollo

```bash
cd frontend
yarn install
yarn start
```

Abre `http://localhost:3000/PersonalPage`.

## Publicar en GitHub Pages

```bash
cd frontend
yarn build
cd ..
rm -f index.html asset-manifest.json
rm -rf static
cp -a frontend/build/. .
```

Commit y push. El sitio queda en `/PersonalPage` (`homepage` en `frontend/package.json`).
