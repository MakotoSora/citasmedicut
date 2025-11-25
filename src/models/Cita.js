const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Usuario = require('./Usuario');
const DoctorSql = require('./DoctorSql');

const Cita = sequelize.define('Cita', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  fecha: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  motivo: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  estado: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: 'pendiente',
  },
  usuarioId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    references: {
      model: 'Usuarios',
      key: 'id',
    },
  },
  doctorId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    references: {
      model: 'Doctores',
      key: 'id',
    },
  },
}, {
  tableName: 'Citas',
  timestamps: true,
});

// Relaciones
Usuario.hasMany(Cita, { foreignKey: 'usuarioId', as: 'citas' });
Cita.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' });

DoctorSql.hasMany(Cita, { foreignKey: 'doctorId', as: 'citas' });
Cita.belongsTo(DoctorSql, { foreignKey: 'doctorId', as: 'doctor' });

module.exports = Cita;
