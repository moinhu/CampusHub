const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/mysql');

const Attendance = sequelize.define('Attendance', {
  id: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), primaryKey: true, autoIncrement: true },

  userId: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), allowNull: false },
  eventId: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), allowNull: false },

  scannedBy: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), allowNull: false }, // club user id
  timestamp: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { indexes: [{ unique: true, fields: ['userId', 'eventId'] }] });

module.exports = Attendance;
