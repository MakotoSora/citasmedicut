const express = require('express');
const Usuario = require('../models/Usuario');
const DoctorSql = require('../models/DoctorSql');
const Cita = require('../models/Cita');

const router = express.Router();

/* =========================
 *        USUARIOS
 * ========================= */

router.get('/api/usuarios', async (req, res, next) => {
  try {
    const usuarios = await Usuario.findAll({
      attributes: ['id', 'nombre', 'correo', 'rol', 'createdAt'],
    });
    res.json(usuarios);
  } catch (err) {
    next(err);
  }
});

router.get('/api/usuarios/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const usuario = await Usuario.findByPk(id, {
      attributes: ['id', 'nombre', 'correo', 'rol', 'createdAt'],
    });

    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json(usuario);
  } catch (err) {
    next(err);
  }
});

router.post('/api/usuarios', async (req, res, next) => {
  try {
    console.log('BODY /api/usuarios:', req.body);

    const { nombre, correo, contrasena, rol } = req.body;

    if (!nombre || !correo || !contrasena) {
      return res.status(400).json({
        error: 'Faltan campos obligatorios: nombre, correo y contrasena',
      });
    }

    const nuevoUsuario = await Usuario.create({
      nombre,
      correo,
      contrasena,
      rol: rol || 'usuario',
    });

    return res.status(201).json(nuevoUsuario);
  } catch (err) {
    next(err);
  }
});

router.put('/api/usuarios/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nombre, correo, contrasena, rol } = req.body;

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    if (nombre !== undefined) usuario.nombre = nombre;
    if (correo !== undefined) usuario.correo = correo;
    if (contrasena !== undefined) usuario.contrasena = contrasena;
    if (rol !== undefined) usuario.rol = rol;

    await usuario.save();

    res.json(usuario);
  } catch (err) {
    next(err);
  }
});

router.delete('/api/usuarios/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    await usuario.destroy();

    res.json({ success: true, mensaje: 'Usuario eliminado' });
  } catch (err) {
    next(err);
  }
});

/* =========================
 *      DOCTORES SQL
 * ========================= */

router.get('/api/doctores-sql', async (req, res, next) => {
  try {
    const doctores = await DoctorSql.findAll();
    res.json(doctores);
  } catch (err) {
    next(err);
  }
});

router.get('/api/doctores-sql/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const doctor = await DoctorSql.findByPk(id);

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor no encontrado' });
    }

    res.json(doctor);
  } catch (err) {
    next(err);
  }
});

router.post('/api/doctores-sql', async (req, res, next) => {
  try {
    const { nombre, especialidad, correo, telefono } = req.body;

    if (!nombre || !especialidad || !correo) {
      return res.status(400).json({
        error: 'Faltan campos obligatorios: nombre, especialidad, correo',
      });
    }

    const nuevoDoctor = await DoctorSql.create({
      nombre,
      especialidad,
      correo,
      telefono: telefono || null,
    });

    res.status(201).json(nuevoDoctor);
  } catch (err) {
    next(err);
  }
});

router.put('/api/doctores-sql/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nombre, especialidad, correo, telefono } = req.body;

    const doctor = await DoctorSql.findByPk(id);
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor no encontrado' });
    }

    if (nombre !== undefined) doctor.nombre = nombre;
    if (especialidad !== undefined) doctor.especialidad = especialidad;
    if (correo !== undefined) doctor.correo = correo;
    if (telefono !== undefined) doctor.telefono = telefono;

    await doctor.save();

    res.json(doctor);
  } catch (err) {
    next(err);
  }
});

router.delete('/api/doctores-sql/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const doctor = await DoctorSql.findByPk(id);
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor no encontrado' });
    }

    await doctor.destroy();

    res.json({ success: true, mensaje: 'Doctor eliminado' });
  } catch (err) {
    next(err);
  }
});

/* =========================
 *          CITAS
 * ========================= */

router.get('/api/citas', async (req, res, next) => {
  try {
    const citas = await Cita.findAll({
      include: [
        { model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'correo'] },
        { model: DoctorSql, as: 'doctor', attributes: ['id', 'nombre', 'especialidad'] },
      ],
    });
    res.json(citas);
  } catch (err) {
    next(err);
  }
});

router.get('/api/citas/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const cita = await Cita.findByPk(id, {
      include: [
        { model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'correo'] },
        { model: DoctorSql, as: 'doctor', attributes: ['id', 'nombre', 'especialidad'] },
      ],
    });

    if (!cita) {
      return res.status(404).json({ error: 'Cita no encontrada' });
    }

    res.json(cita);
  } catch (err) {
    next(err);
  }
});

router.post('/api/citas', async (req, res, next) => {
  try {
    const { usuarioId, doctorId, fecha, motivo } = req.body;

    if (!usuarioId || !doctorId || !fecha || !motivo) {
      return res.status(400).json({
        error: 'Faltan campos obligatorios: usuarioId, doctorId, fecha, motivo',
      });
    }

    const cita = await Cita.create({
      usuarioId,
      doctorId,
      fecha,
      motivo,
      estado: 'pendiente',
    });

    res.status(201).json(cita);
  } catch (err) {
    next(err);
  }
});

router.put('/api/citas/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { usuarioId, doctorId, fecha, motivo, estado } = req.body;

    const cita = await Cita.findByPk(id);
    if (!cita) {
      return res.status(404).json({ error: 'Cita no encontrada' });
    }

    if (usuarioId !== undefined) cita.usuarioId = usuarioId;
    if (doctorId !== undefined) cita.doctorId = doctorId;
    if (fecha !== undefined) cita.fecha = fecha;
    if (motivo !== undefined) cita.motivo = motivo;
    if (estado !== undefined) cita.estado = estado;

    await cita.save();

    res.json(cita);
  } catch (err) {
    next(err);
  }
});

router.delete('/api/citas/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const cita = await Cita.findByPk(id);
    if (!cita) {
      return res.status(404).json({ error: 'Cita no encontrada' });
    }

    await cita.destroy();

    res.json({ success: true, mensaje: 'Cita eliminada' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
