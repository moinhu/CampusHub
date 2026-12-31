const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/mysql');

const Registration = sequelize.define('Registration', {
  id: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), primaryKey: true, autoIncrement: true },

  userId: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), allowNull: false },
  eventId: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), allowNull: false },

  status: {
    type: DataTypes.ENUM('confirmed', 'waitlisted', 'cancelled'),
    defaultValue: 'confirmed'
  },

  answers: { type: DataTypes.JSON, allowNull: true },
  qrCode: { type: DataTypes.TEXT, allowNull: true }, // base64 QR

  createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  updatedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { indexes: [{ unique: true, fields: ['userId', 'eventId'] }] });

module.exports = Registration;
