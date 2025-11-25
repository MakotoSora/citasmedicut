const express = require('express');
const router = express.Router();

// Usamos el modelo SQL (MySQL) en lugar de Mongoose
const DoctorSql = require('../models/DoctorSql');

/**
 * Servicio: listado de doctores
 * 
 * GET /api/doctores
 * Devuelve los doctores almacenados en la tabla `Doctores` de MySQL.
 */
router.get('/api/doctores', async (req, res, next) => {
  try {
    const doctores = await DoctorSql.findAll({
      attributes: ['id', 'nombre', 'especialidad', 'correo', 'telefono'],
    });
    res.json(doctores);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
