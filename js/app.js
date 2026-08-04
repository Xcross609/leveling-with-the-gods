/* ==========================================================
   LWG — Leveling With the Gods
   Shell de la aplicación: portada pública, login por rol,
   y panel del DM cargado dinámicamente vía fetch + JSON.
   ========================================================== */

const APP = document.getElementById('app');
const SESSION_KEY = 'lwg_session';

// Passcode simbólico para el rol de DM (coherente con el "adminTw"
// ya usado como palabra clave de administrador en el kit de jugador).
const DM_PASSCODE = 'adminTw';

function getSession(){
  try{ return JSON.parse(sessionStorage.getItem(SESSION_KEY)); }
  catch(e){ return null; }
}
function setSession(data){ sessionStorage.setItem(SESSION_KEY, JSON.stringify(data)); }
function clearSession(){ sessionStorage.removeItem(SESSION_KEY); }

function render(){
  const session = getSession();
  if(!session){
    renderPortada();
  } else if(session.rol === 'dm'){
    renderPanelDM(session);
  } else {
    renderInterfazJugador(session);
  }
}

/* ---------------- PORTADA PÚBLICA ---------------- */
function renderPortada(){
  APP.innerHTML = `
    <div class="portada" id="vistaPortada">
      <h1>LEVELING WITH THE GODS</h1>
      <p class="subtitulo">Compendio de la Torre — Campaña D&D homebrew</p>
      <button class="btn-entrar" id="btnEntrar">Entrar en la interfaz</button>
    </div>
  `;
  document.getElementById('btnEntrar').addEventListener('click', renderLogin);
}

/* ---------------- LOGIN ---------------- */
function renderLogin(){
  APP.innerHTML = `
    <div class="portada">
      <div class="login-box">
        <h2>Acceso a la Torre</h2>
        <form id="formLogin">
          <label for="nombre">Nombre</label>
          <input id="nombre" type="text" placeholder="Tu nombre" required />

          <label for="rol">Rol</label>
          <select id="rol">
            <option value="jugador">Jugador</option>
            <option value="dm">DM / Administrador</option>
          </select>

          <div id="campoPasscode" style="display:none;">
            <label for="passcode">Palabra clave de administrador</label>
            <input id="passcode" type="password" placeholder="••••••••" />
          </div>

          <button type="submit">Entrar</button>
          <p class="login-error" id="loginError"></p>
        </form>
        <button class="login-volver" id="btnVolver">← Volver</button>
      </div>
    </div>
  `;

  const rolSelect = document.getElementById('rol');
  const campoPasscode = document.getElementById('campoPasscode');
  rolSelect.addEventListener('change', () => {
    campoPasscode.style.display = rolSelect.value === 'dm' ? 'block' : 'none';
  });

  document.getElementById('btnVolver').addEventListener('click', renderPortada);

  document.getElementById('formLogin').addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = document.getElementById('nombre').value.trim() || 'Aventurero';
    const rol = rolSelect.value;
    const passcode = document.getElementById('passcode').value;
    const errorEl = document.getElementById('loginError');

    if(rol === 'dm' && passcode !== DM_PASSCODE){
      errorEl.textContent = 'Palabra clave incorrecta.';
      return;
    }
    setSession({ nombre, rol });
    render();
  });
}

/* ---------------- BARRA SUPERIOR COMÚN ---------------- */
function topbarHTML(session){
  return `
    <div class="topbar">
      <div class="marca">LWG · La Torre</div>
      <div class="acciones">
        <span class="rol">${session.nombre} — ${session.rol === 'dm' ? 'DM' : 'Jugador'}</span>
        <button id="btnSalir">Salir</button>
      </div>
    </div>
  `;
}
function bindLogout(){
  document.getElementById('btnSalir').addEventListener('click', () => {
    clearSession();
    render();
  });
}

/* ---------------- INTERFAZ DEL JUGADOR ---------------- */
function renderInterfazJugador(session){
  APP.innerHTML = `
    <div id="app-shell" style="display:flex; flex-direction:column; height:100vh;">
      ${topbarHTML(session)}
      <div class="jugador-frame">
        <iframe src="html/lwg_kit_jugador_interfaz.html" title="Kit de Jugador"></iframe>
      </div>
    </div>
  `;
  bindLogout();
}

/* ---------------- PANEL DEL DM ---------------- */
async function renderPanelDM(session){
  APP.innerHTML = `
    <div id="app-shell" style="display:flex; flex-direction:column; height:100vh;">
      ${topbarHTML(session)}
      <div class="layout">
        <nav class="sidebar" id="sidebarDM">Cargando índice de la Torre…</nav>
        <section class="contenido" id="contenidoDM">
          <div class="placeholder">Selecciona un documento en el panel lateral para cargarlo.</div>
        </section>
      </div>
    </div>
  `;
  bindLogout();

  try{
    const res = await fetch('data/territorios.json');
    if(!res.ok) throw new Error('No se pudo cargar data/territorios.json');
    const datos = await res.json();
    construirSidebarDM(datos);
  } catch(err){
    document.getElementById('sidebarDM').innerHTML =
      `<p style="color:#ff5f6d; font-size:.85rem;">Error cargando el índice: ${err.message}</p>`;
  }
}

function cargarDocumento(archivo, linkEl){
  document.querySelectorAll('.archivo-link.activo').forEach(a => a.classList.remove('activo'));
  if(linkEl) linkEl.classList.add('activo');
  document.getElementById('contenidoDM').innerHTML =
    `<iframe src="html/${archivo}" title="${archivo}"></iframe>`;
}

function crearGrupo(nombre, pisosTag, archivos){
  const details = document.createElement('details');
  details.className = 'territorio-grupo';

  const summary = document.createElement('summary');
  summary.textContent = nombre;
  if(pisosTag){
    const tag = document.createElement('span');
    tag.className = 'pisos-tag';
    tag.textContent = `(Pisos ${pisosTag})`;
    summary.appendChild(tag);
  }
  details.appendChild(summary);

  archivos.forEach(a => {
    const link = document.createElement('a');
    link.className = 'archivo-link';
    link.textContent = a.titulo;
    link.href = '#';
    link.addEventListener('click', (e) => {
      e.preventDefault();
      cargarDocumento(a.file, link);
    });
    details.appendChild(link);
  });

  return details;
}

function construirSidebarDM(datos){
  const sidebar = document.getElementById('sidebarDM');
  sidebar.innerHTML = '';

  // Mapa de pisos por id de territorio (para las etiquetas del acordeón)
  const pisosPorId = {};
  (datos.mapa_oficial || []).forEach(t => { pisosPorId[t.id] = t.pisos; });

  // --- Tutorial y Territorios (mapa oficial) ---
  const h1 = document.createElement('h3');
  h1.textContent = 'Tutorial y Territorios';
  sidebar.appendChild(h1);

  (datos.grupos_dm || []).forEach(grupo => {
    sidebar.appendChild(crearGrupo(grupo.nombre, pisosPorId[grupo.territorio], grupo.archivos));
  });

  // --- Buró de Clasificación ---
  const h2 = document.createElement('h3');
  h2.textContent = 'Buró de Clasificación (Ranking)';
  sidebar.appendChild(h2);
  sidebar.appendChild(crearGrupo('Los 100 puestos de la Torre', null, datos.buro_clasificacion || []));

  // --- Guía General del DM ---
  const h3 = document.createElement('h3');
  h3.textContent = 'Guía General del DM';
  sidebar.appendChild(h3);
  sidebar.appendChild(crearGrupo('Capítulos 1–8', null, datos.guia_general_dm || []));

  // --- Manual del Jugador ---
  const h4 = document.createElement('h3');
  h4.textContent = 'Manual del Jugador';
  sidebar.appendChild(h4);
  sidebar.appendChild(crearGrupo('Capítulos del manual', null, datos.manual_del_jugador || []));

  // --- Otros documentos ---
  const h5 = document.createElement('h3');
  h5.textContent = 'Otros documentos';
  sidebar.appendChild(h5);
  sidebar.appendChild(crearGrupo('Referencias adicionales', null, datos.otros_documentos || []));

  // --- Interfaz de jugador (acceso directo desde el DM) ---
  if(datos.interfaz_jugador){
    const h6 = document.createElement('h3');
    h6.textContent = 'Herramientas';
    sidebar.appendChild(h6);
    sidebar.appendChild(crearGrupo('Interfaz interactiva', null, [datos.interfaz_jugador]));
  }
}

/* ---------------- INICIO ---------------- */
render();
