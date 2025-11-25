const compression = require('compression');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');

module.exports = function (app) {
  // Compresión de respuestas
  app.use(compression());

  // Seguridad básica con Helmet
  app.use(helmet());

  // Logs de peticiones HTTP
  app.use(morgan('dev'));

  // Habilitar CORS
  app.use(cors());
};
