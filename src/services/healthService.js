const express = require('express');
const router = express.Router();

// Servicio de estado de la API
router.get('/api/health', (req, res) => {
  res.json({
    estado: 'ok',
    entorno: process.env.NODE_ENV || 'development',
    tiempoActivo: process.uptime(),
  });
});

module.exports = router;
