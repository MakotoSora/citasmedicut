const express = require('express');
const router = express.Router();
const Patient = require('../models/patient');
const Doctor = require('../models/doctor');
const AmbulanceRegistration = require('../models/ambulanceregistration');

// Servicio 1: healthcheck
router.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    env: process.env.NODE_ENV || 'development',
    uptime: process.uptime(),
  });
});

// Servicio 2: listado de pacientes (sin contraseñas ni metadatos internos)
router.get('/api/patients', async (req, res, next) => {
  try {
    const patients = await Patient.find().select('-password -__v');
    res.json(patients);
  } catch (err) {
    next(err);
  }
});

// Servicio 3: listado de doctores
router.get('/api/doctors', async (req, res, next) => {
  try {
    const doctors = await Doctor.find().select('-password -__v');
    res.json(doctors);
  } catch (err) {
    next(err);
  }
});

// Servicio 4: listado de ambulancias registradas
router.get('/api/ambulances', async (req, res, next) => {
  try {
    const ambulances = await AmbulanceRegistration.find().select('-password -__v');
    res.json(ambulances);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
