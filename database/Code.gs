/**
 * LWG — Leveling With the Gods
 * API de almacenamiento sobre Google Sheets (sustituye a window.storage)
 *
 * INSTRUCCIONES DE INSTALACIÓN (resumen — ver README_BASE_DE_DATOS.md):
 * 1. Crea una Google Sheet nueva. Cambia el nombre de la primera pestaña a "Storage".
 * 2. En la fila 1 pon las cabeceras: key | value | updated_at
 * 3. Extensiones → Apps Script. Borra el contenido de Code.gs y pega este archivo entero.
 * 4. Implementar → Nueva implementación → Tipo: Aplicación web.
 *    - Ejecutar como: Yo
 *    - Quién tiene acceso: Cualquier usuario
 * 5. Copia la URL que te da ("URL de la aplicación web") y pégala en
 *    js/db-config.js dentro de APPS_SCRIPT_URL.
 */

const SHEET_NAME = 'Storage';

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['key', 'value', 'updated_at']);
  }
  return sheet;
}

// Devuelve {rowIndex, key, value} de la primera fila que coincida con la key, o null.
function findRow_(sheet, key) {
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === key) {
      return { rowIndex: i + 1, key: data[i][0], value: data[i][1] };
    }
  }
  return null;
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ---------------- LECTURAS (GET) ----------------
   ?action=get&key=character:zephiel
   ?action=list&prefix=character:
--------------------------------------------------- */
function doGet(e) {
  const action = e.parameter.action;
  const sheet = getSheet_();

  if (action === 'get') {
    const key = e.parameter.key;
    if (!key) return jsonOut_({ error: 'Falta el parámetro key' });
    const found = findRow_(sheet, key);
    if (!found) return jsonOut_(null);
    return jsonOut_({ key: found.key, value: found.value, shared: true });
  }

  if (action === 'list') {
    const prefix = e.parameter.prefix || '';
    const data = sheet.getDataRange().getValues();
    const keys = [];
    for (let i = 1; i < data.length; i++) {
      const k = data[i][0];
      if (typeof k === 'string' && k.indexOf(prefix) === 0) keys.push(k);
    }
    return jsonOut_({ keys: keys, prefix: prefix, shared: true });
  }

  return jsonOut_({ error: 'Acción GET no reconocida' });
}

/* ---------------- ESCRITURAS (POST) ----------------
   Body JSON: {"action":"set","key":"...","value":"..."}
   Body JSON: {"action":"delete","key":"..."}
   Nota: se envía como text/plain desde el navegador para evitar
   el preflight CORS de Apps Script (ver js/db-config.js).
------------------------------------------------------ */
function doPost(e) {
  let payload;
  try {
    payload = JSON.parse(e.postData.contents);
  } catch (err) {
    return jsonOut_({ error: 'JSON inválido en el body' });
  }

  const sheet = getSheet_();
  const action = payload.action;

  if (action === 'set') {
    const key = payload.key;
    const value = payload.value;
    if (!key) return jsonOut_({ error: 'Falta key' });
    const now = new Date().toISOString();
    const found = findRow_(sheet, key);
    if (found) {
      sheet.getRange(found.rowIndex, 2).setValue(value);
      sheet.getRange(found.rowIndex, 3).setValue(now);
    } else {
      sheet.appendRow([key, value, now]);
    }
    return jsonOut_({ key: key, value: value, shared: true });
  }

  if (action === 'delete') {
    const key = payload.key;
    if (!key) return jsonOut_({ error: 'Falta key' });
    const found = findRow_(sheet, key);
    if (found) sheet.deleteRow(found.rowIndex);
    return jsonOut_({ key: key, deleted: true, shared: true });
  }

  return jsonOut_({ error: 'Acción POST no reconocida' });
}
