# Base de datos LWG — Google Sheets

Todo lo que guarda el kit de jugador (personajes, PT, inventario, iniciativa
del DM, jefes personalizados, etc.) se guarda ahora en una Google Sheet, en
lugar de `window.storage` (que solo funciona dentro de los Artifacts de
Claude, no en una web real). Cero comandos, todo desde el navegador.

## 1. Crear la hoja de cálculo

1. Ve a [sheets.google.com](https://sheets.google.com) → hoja en blanco.
2. Ponle nombre, por ejemplo **"LWG - Base de Datos"**.
3. Cambia el nombre de la pestaña de abajo (por defecto "Hoja 1") a **`Storage`**
   (clic derecho en la pestaña → Cambiar nombre). El nombre debe ser exacto.
4. En la fila 1 escribe las cabeceras, una por celda: `key`, `value`, `updated_at`.

Esta única hoja guardará **todos** los personajes y datos del DM como filas.
No hace falta crear una hoja por personaje: cada fila es un registro
(por ejemplo `character:zephiel-korr` en la columna `key`).

## 2. Instalar el script que la convierte en API

1. En la misma hoja: menú **Extensiones → Apps Script**.
2. Se abre un editor con un archivo `Code.gs` vacío o con una función `myFunction`.
   Borra todo su contenido.
3. Abre el archivo `database/Code.gs` de este paquete, copia todo su contenido
   y pégalo en el editor de Apps Script.
4. Guarda (icono del disquete o `Ctrl+S`).

## 3. Publicar como aplicación web

1. Arriba a la derecha del editor de Apps Script: **Implementar → Nueva implementación**.
2. En "Selecciona el tipo", el icono del engranaje → **Aplicación web**.
3. Configura:
   - **Ejecutar como**: Yo (tu cuenta)
   - **Quién tiene acceso**: Cualquier usuario
4. Pulsa **Implementar**. La primera vez te pedirá autorizar permisos — acepta
   (es tu propio script accediendo a tu propia hoja).
5. Te dará una **URL de aplicación web** parecida a:
   `https://script.google.com/macros/s/AKfycb.../exec`
   Cópiala entera.

## 4. Conectar la web con esa URL

1. Abre `js/db-config.js` en tu proyecto.
2. Sustituye:
   ```js
   const APPS_SCRIPT_URL = 'PEGA_AQUI_TU_URL_DE_APPS_SCRIPT';
   ```
   por tu URL real, entre comillas.
3. Guarda el archivo y vuelve a subirlo a GitHub (sube de nuevo `js/db-config.js`,
   no hace falta tocar nada más).

## 5. Probar que funciona

1. Abre tu web publicada, entra como Jugador, crea un personaje.
2. Ve a tu Google Sheet y refresca — debería aparecer una fila nueva con
   `key = character:nombre-del-personaje` y el `value` con todo el JSON del
   personaje.
3. Si quieres, puedes **editar el JSON de esa celda a mano** desde la propia
   hoja (por ejemplo, para dar PT extra sin usar el panel del DM) y se
   reflejará la próxima vez que ese personaje se cargue en la web.

## Cómo funciona por dentro

- `database/Code.gs` es el "backend": expone la hoja como una pequeña API con
  4 acciones (`get`, `set`, `delete`, `list`), igual que hacía `window.storage`.
- `js/db-config.js` es el "puente": crea un objeto `dbStorage` con exactamente
  la misma forma que `window.storage`, así que el resto del kit de jugador
  no tuvo que reescribirse — solo se cambiaron las llamadas
  `window.storage.xxx` por `dbStorage.xxx` en todo el archivo.
- Cada personaje se guarda como una fila con clave `character:<slug-del-nombre>`.
  Los datos del DM (encuentro activo, jefes personalizados, iniciativa) se
  guardan con claves `dm:encounter`, `dm:custom_bosses`, `dm:initiative`.

## Límites a tener en cuenta

- Google Apps Script tiene cuotas gratuitas generosas para un grupo de juego
  (miles de peticiones al día), pero no está pensado para muchísimos usuarios
  simultáneos — para una mesa de rol es más que suficiente.
- No hay actualización "en vivo" automática entre pantallas (el jugador de al
  lado no ve el cambio sin recargar/reabrir esa sección) — cada acción hace
  una petición nueva a la hoja, pero no hay "push" en tiempo real. Si más
  adelante quieres eso (ver el PT subir en pantalla sin tocar nada), sería el
  momento de migrar a Firebase, que sí lo soporta de forma nativa.
- Si algún día cambias de opinión y quieres pasar a Firebase o Supabase, no
  hace falta tocar el resto del kit: basta con reescribir `js/db-config.js`
  para que `dbStorage` hable con el nuevo servicio, manteniendo la misma
  forma (`get/set/delete/list`).
