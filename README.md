# Leveling With the Gods — La Torre (sitio web)

Sourcebook digital de la campaña homebrew D&D "Leveling With the Gods", listo
para subir a GitHub / desplegar con GitHub Pages.

## Estructura

```
index.html          → Portada pública + login (jugador / DM)
css/style.css        → Estilos del shell
js/app.js            → Lógica de sesión y del panel del DM (fetch + JSON)
data/territorios.json→ Mapa oficial de la Torre + índice de documentos
data/manifest.json    → Metadatos generales del proyecto
html/                → Todos los documentos originales (rankings, tiendas,
                        NPCs, capítulos del manual, guía del DM, kit de
                        jugador) sin alterar su contenido
assets/               → Recursos estáticos (vacío por ahora)
```

## Comportamiento

- **Sin sesión iniciada**: la portada (`index.html`) solo muestra el botón
  **"Entrar en la interfaz"**. No hay nada más visible.
- Al pulsar el botón se muestra un formulario de acceso con nombre y rol
  (Jugador / DM). El rol DM pide una palabra clave (`adminTw`, coherente con
  la palabra clave ya usada en el kit de jugador).
- **Rol Jugador** → carga directamente `html/lwg_kit_jugador_interfaz.html`
  (registro de personaje, tienda, inventario, etc.)
- **Rol DM** → carga el **panel del DM**, con un índice lateral que agrupa
  todo el contenido de pisos/capítulos **por Tutorial y territorios**, según
  el mapa oficial de la Torre (`data/territorios.json`). Cada documento se
  carga dinámicamente vía `fetch`/iframe al hacer clic, sin recargar la
  página.
- Además del agrupado territorial, el panel del DM incluye secciones
  separadas para el **Buró de Clasificación** (ranking 100→1), la **Guía
  General del DM** (capítulos 1–8, no ligados a un territorio concreto), el
  **Manual del Jugador** (capítulos 1–9) y **otros documentos** de referencia.

> Nota de seguridad: la palabra clave del DM es una verificación puramente
> del lado del cliente (JavaScript), pensada para separar los flujos de
> Jugador/DM en una mesa de juego, **no** para proteger contenido sensible.
> Si en el futuro se necesita una protección real, habría que mover la
> autenticación a un backend.

## Cómo subirlo a GitHub

```bash
git add .
git commit -m "Reestructura del sitio: portada con login, panel del DM por territorios, migración a html/css/js/data"
git push
```

Todas las rutas del proyecto son **relativas** (`css/style.css`,
`js/app.js`, `data/territorios.json`, `html/archivo.html`), por lo que el
sitio funciona igual en local, en GitHub Pages, o en cualquier hosting
estático, sin configuración adicional.

## Activar GitHub Pages (opcional)

1. Repositorio → **Settings → Pages**.
2. Source: rama actual, carpeta `/ (root)`.
3. Guardar. El sitio quedará publicado en
   `https://<usuario>.github.io/<repositorio>/`.

## Añadir contenido nuevo

- Nuevos documentos de piso/territorio: añade el archivo a `html/` y
  regístralo en el grupo correspondiente dentro de
  `data/territorios.json` (array `grupos_dm`, `buro_clasificacion`,
  `guia_general_dm`, `manual_del_jugador` u `otros_documentos`). No hace
  falta tocar `js/app.js`: el panel del DM se construye dinámicamente a
  partir de ese JSON.
