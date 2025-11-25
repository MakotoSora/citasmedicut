const morgan = require('morgan');

// Middleware de logging de peticiones HTTP
module.exports = morgan('dev');
