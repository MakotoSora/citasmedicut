const path = require('path');
const LocalStrategy = require('passport-local');
const methodOverride = require('method-override');
const bodyParser = require('body-parser');
const passport = require('passport');
const express = require('express');
const session = require('cookie-session');

const Patient = require('./models/patient');
const Doctor = require('./models/doctor');
const AmbulanceRegistration = require('./models/ambulanceregistration');

const IndexRoutes = require('./routes/index');
const PatientRoutes = require('./routes/patient');
const DoctorRoutes = require('./routes/doctor');
const AmbulanceRoutes = require('./routes/ambulance');
const SqlRoutes = require('./routes/sql');

// Middlewares individuales
const compressionMiddleware = require('./middlewares/compressionMiddleware');
const loggingMiddleware = require('./middlewares/loggingMiddleware');
const securityMiddleware = require('./middlewares/securityMiddleware');
const corsMiddleware = require('./middlewares/corsMiddleware');

// Servicios (API)
const healthService = require('./services/healthService');
const patientService = require('./services/patientService');
//const doctorService = require('./services/doctorService');
const ambulanceService = require('./services/ambulanceService');

const sequelize = require('./config/database');

const app = express();

// ====== PARSEO DEL BODY ======
// JSON (para Postman, fetch, axios, etc.)
app.use(express.json());
// Formularios HTML (para las vistas)
app.use(bodyParser.urlencoded({ extended: true }));

// ====== MIDDLEWARES (aplicados por separado) ======
app.use(compressionMiddleware);
app.use(securityMiddleware);
app.use(loggingMiddleware);
app.use(corsMiddleware);

// ====== CONEXIÓN A MYSQL (Sequelize) ======
if (process.env.NODE_ENV !== 'test') {
  sequelize
    .authenticate()
    .then(async () => {
      console.log('✅ Conectado a MySQL (base de datos cut)');
      try {
        await sequelize.sync();
        console.log('✅ Modelos sincronizados con la base de datos');
      } catch (syncErr) {
        console.error('❌ Error al sincronizar modelos:', syncErr.message);
      }
    })
    .catch((err) => {
      console.error('❌ Error al conectar a MySQL:', err.message);
    });
}

// ====== ARCHIVOS ESTÁTICOS (FRONTEND) ======
app.use(
  express.static(path.join(__dirname, 'frontend', 'public'), {
    maxAge: 86400000,
    setHeaders(res) {
      res.setHeader(
        'Expires',
        new Date(Date.now() + 2592000000 * 30).toUTCString()
      );
    },
  })
);

// Motor de vistas y carpeta de vistas (EJS en frontend)
app.set('views', path.join(__dirname, 'frontend', 'views'));
app.set('view engine', 'ejs');

app.use(methodOverride('_method'));

//  ====== CONFIGURACIÓN DE SESIÓN Y PASSPORT ======
app.use(
  session({
    secret: 'Proyecto MedBuddy es increíble',
    resave: false,
    saveUninitialized: false,
  })
);

app.use(passport.initialize());
app.use(passport.session());

passport.use('doctorlocal', new LocalStrategy(Doctor.authenticate()));
passport.use('patientlocal', new LocalStrategy(Patient.authenticate()));
passport.use(
  'ambulancereglocal',
  new LocalStrategy(AmbulanceRegistration.authenticate())
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser((id, done) => {
  Patient.findById(id, (err, patient) => {
    if (err) return done(err, null);
    if (patient) return done(null, patient);
    Doctor.findById(id, (error, doctor) => {
      if (error) return done(error, null);
      if (doctor) return done(null, doctor);
      AmbulanceRegistration.findById(id, (e, ambulanceRegistration) => {
        if (e) return done(e, null);
        if (ambulanceRegistration) return done(null, ambulanceRegistration);
        return done(null, null);
      });
    });
  });
});

// ====== HOME: http://localhost:3000 ======
// Tenemos home.ejs, así que lo usamos como pantalla principal
app.get('/', (req, res) => {
  try {
    return res.render('home');
  } catch (err) {
    console.error('Error al renderizar home:', err.message);
    return res.send('Servidor CitasMediCut activo en http://localhost:3000');
  }
});

// Ruta de prueba rápida para saber si el servidor vive
app.get('/ping', (req, res) => {
  res.json({ ok: true, message: 'Servidor CitasMediCut activo' });
});

// ====== RUTAS DE SERVICIOS (API REST, tipo /api/...) ======
app.use(healthService);
app.use(patientService);
//app.use(doctorService);
app.use(ambulanceService);

// ====== RUTAS SQL (usuarios, doctores, citas – MySQL) ======
app.use(SqlRoutes);

// ====== RUTAS EXISTENTES DE LA APLICACIÓN WEB ======
app.use(IndexRoutes);
app.use(PatientRoutes);
app.use(DoctorRoutes);
app.use(AmbulanceRoutes);

// ====== 404 (NO usa vista 404.ejs, porque no existe) ======
app.use((req, res) => {
  if (req.originalUrl && req.originalUrl.startsWith('/api/')) {
    return res.status(404).json({ error: 'Recurso no encontrado' });
  }
  return res.status(404).send('404 - Página no encontrada');
});

// ====== MANEJO DE ERRORES (500) ======
app.use((err, req, res, next) => {
  console.error(err.stack || err);

  // Errores de Sequelize con más info
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: 'Error de validación',
      detalles: err.errors.map((e) => e.message),
    });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      error: 'Dato duplicado',
      detalles: err.errors.map((e) => e.message),
    });
  }

  if (req.xhr || (req.originalUrl && req.originalUrl.startsWith('/api/'))) {
    return res.status(500).json({
      error: 'Error interno del servidor',
      detalle: err.message,
    });
  }

  // Para el navegador, mientras desarrollas, ayuda ver el mensaje:
  return res
    .status(500)
    .send(`Error interno del servidor: ${err.message || 'Desconocido'}`);
});

module.exports = app;
