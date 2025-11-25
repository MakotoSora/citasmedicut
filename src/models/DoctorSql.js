const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DoctorSql = sequelize.define('DoctorSql', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  especialidad: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  correo: {
    type: DataTypes.STRING(150),
    allowNull: false,
    validate: {
      isEmail: true,
    },
  },
  telefono: {
    type: DataTypes.STRING(30),
    allowNull: true,
  },
}, {
  tableName: 'Doctores',
  timestamps: true,
});

module.exports = DoctorSql;
