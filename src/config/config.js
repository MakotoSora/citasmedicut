require('dotenv').config()

// Puerto de la aplicación
const Port = process.env.NODE_ENV === 'test' ? 4001 : (process.env.PORT || 3000);

module.exports = {
  Port,
};
