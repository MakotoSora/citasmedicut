const express = require('express');
const router = express.Router();
const AmbulanceRegistration = require('../models/ambulanceregistration');

// Servicio: listado de servicios de ambulancia
router.get('/api/ambulancias', async (req, res, next) => {
  try {
    const ambulancias = await AmbulanceRegistration.find().select('-password -__v');
    res.json(ambulancias);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
