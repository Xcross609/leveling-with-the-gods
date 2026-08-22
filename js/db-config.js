/* ==========================================================
   LWG — Conexión a la base de datos (Google Sheets)
   ==========================================================
   1. Pega aquí abajo la URL de tu Apps Script ya desplegado
      (Implementar → Nueva implementación → Aplicación web).
   2. Este archivo crea "dbStorage", un reemplazo de
      "window.storage" con la misma forma (get/set/delete/list),
      así que el resto del kit de jugador no necesita cambios,
      solo hay que llamar a dbStorage en vez de window.storage.
   ========================================================== */

const APPS_SCRIPT_URL = 'PEGA_AQUI_TU_URL_DE_APPS_SCRIPT';

const dbStorage = {
  async get(key /*, shared */) {
    if (APPS_SCRIPT_URL.includes('PEGA_AQUI')) {
      console.warn('LWG: configura APPS_SCRIPT_URL en js/db-config.js');
      return null;
    }
    const url = `${APPS_SCRIPT_URL}?action=get&key=${encodeURIComponent(key)}`;
    const res = await fetch(url);
    const data = await res.json();
    return data; // {key, value, shared} o null
  },

  async set(key, value /*, shared */) {
    if (APPS_SCRIPT_URL.includes('PEGA_AQUI')) {
      console.warn('LWG: configura APPS_SCRIPT_URL en js/db-config.js');
      return null;
    }
    // Content-Type text/plain evita el preflight CORS que Apps Script no maneja.
    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'set', key, value })
    });
    return await res.json();
  },

  async delete(key /*, shared */) {
    if (APPS_SCRIPT_URL.includes('PEGA_AQUI')) {
      console.warn('LWG: configura APPS_SCRIPT_URL en js/db-config.js');
      return null;
    }
    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'delete', key })
    });
    return await res.json();
  },

  async list(prefix /*, shared */) {
    if (APPS_SCRIPT_URL.includes('PEGA_AQUI')) {
      console.warn('LWG: configura APPS_SCRIPT_URL en js/db-config.js');
      return { keys: [] };
    }
    const url = `${APPS_SCRIPT_URL}?action=list&prefix=${encodeURIComponent(prefix || '')}`;
    const res = await fetch(url);
    const data = await res.json();
    return data; // {keys: [...]}
  }
};
