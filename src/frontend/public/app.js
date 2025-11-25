const API_BASE = 'http://localhost:3000';

// Comprobación simple de salud de la API
async function checkApiHealth() {
  const badge = document.getElementById('api-status');
  if (!badge) return;
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    if (!res.ok) throw new Error('Sin respuesta OK');
    const data = await res.json();
    badge.textContent = `API OK - entorno: ${data.entorno || 'desconocido'}`;
    badge.className = 'badge badge-success';
  } catch (err) {
    console.error('Error en checkApiHealth:', err);
    badge.textContent = 'API no disponible';
    badge.className = 'badge badge-error';
  }
}

/* =========================
 *        USUARIOS (SQL)
 * ========================= */

async function cargarUsuarios() {
  const tbody = document.querySelector('#tabla-usuarios tbody');
  if (!tbody) return;
  try {
    const res = await fetch(`${API_BASE}/api/usuarios`);
    const usuarios = await res.json();
    tbody.innerHTML = '';
    usuarios.forEach((u) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${u.id}</td>
        <td>${u.nombre}</td>
        <td>${u.correo}</td>
        <td>${u.rol || ''}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error('Error cargando usuarios', err);
  }
}

async function crearUsuario(e) {
  e.preventDefault();
  const nombre = document.getElementById('usuario-nombre').value;
  const correo = document.getElementById('usuario-correo').value;
  const rol = document.getElementById('usuario-rol').value;
  const contrasena = document.getElementById('usuario-contrasena').value;

  try {
    await fetch(`${API_BASE}/api/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, correo, rol, contrasena }),
    });
    e.target.reset();
    cargarUsuarios();
  } catch (err) {
    console.error('Error creando usuario', err);
  }
}

/* =========================
 *        DOCTORES (SQL)
 * ========================= */

async function cargarDoctores() {
  const tbody = document.querySelector('#tabla-doctores tbody');
  if (!tbody) return;

  try {
    const res = await fetch(`${API_BASE}/api/doctores`);
    const doctores = await res.json();

    tbody.innerHTML = '';
    doctores.forEach((d) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${d.id}</td>
        <td>${d.nombre}</td>
        <td>${d.especialidad}</td>
        <td>${d.correo}</td>
        <td>${d.telefono || ''}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error('Error cargando doctores', err);
  }
}

async function crearDoctor(e) {
  e.preventDefault();
  const nombre = document.getElementById('doctor-nombre').value;
  const especialidad = document.getElementById('doctor-especialidad').value;
  const correo = document.getElementById('doctor-correo').value;
  const telefono = document.getElementById('doctor-telefono').value;

  try {
    await fetch(`${API_BASE}/api/doctores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, especialidad, correo, telefono }),
    });
    e.target.reset();
    cargarDoctores();
  } catch (err) {
    console.error('Error creando doctor', err);
  }
}

/* =========================
 *          CITAS (SQL)
 * ========================= */

async function cargarCitas() {
  const tbody = document.querySelector('#tabla-citas tbody');
  if (!tbody) return;
  try {
    const res = await fetch(`${API_BASE}/api/citas`);
    const citas = await res.json();
    tbody.innerHTML = '';

    citas.forEach((c) => {
      const tr = document.createElement('tr');
      const fecha = c.fecha ? new Date(c.fecha).toLocaleString() : '';

      // Si el backend incluye asociaciones, mostramos nombre; si no, mostramos ID
      const nombreUsuario = c.usuario ? c.usuario.nombre : (c.usuarioId || '');
      const nombreDoctor = c.doctor ? c.doctor.nombre : (c.doctorId || '');

      tr.innerHTML = `
        <td>${c.id}</td>
        <td>${fecha}</td>
        <td>${c.motivo || ''}</td>
        <td>${c.estado || ''}</td>
        <td>${nombreUsuario}</td>
        <td>${nombreDoctor}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error('Error cargando citas', err);
  }
}

async function crearCita(e) {
  e.preventDefault();
  const usuarioId = Number(document.getElementById('cita-usuarioId').value);
  const doctorId = Number(document.getElementById('cita-doctorId').value);
  const fecha = document.getElementById('cita-fecha').value;
  const motivo = document.getElementById('cita-motivo').value;

  try {
    await fetch(`${API_BASE}/api/citas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuarioId, doctorId, fecha, motivo }),
    });
    e.target.reset();
    cargarCitas();
  } catch (err) {
    console.error('Error creando cita', err);
  }
}

/* =========================
 *        INICIO
 * ========================= */

document.addEventListener('DOMContentLoaded', () => {
  checkApiHealth();
  cargarUsuarios();
  cargarDoctores();
  cargarCitas();

  const formUsuario = document.getElementById('form-usuario');
  if (formUsuario) formUsuario.addEventListener('submit', crearUsuario);

  const formDoctor = document.getElementById('form-doctor');
  if (formDoctor) formDoctor.addEventListener('submit', crearDoctor);

  const formCita = document.getElementById('form-cita');
  if (formCita) formCita.addEventListener('submit', crearCita);
});
