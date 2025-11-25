const express = require('express');
const router = express.Router();
const Patient = require('../models/patient');

// Servicio: listado de pacientes
router.get('/api/pacientes', async (req, res, next) => {
  try {
    const pacientes = await Patient.find().select('-password -__v');
    res.json(pacientes);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
