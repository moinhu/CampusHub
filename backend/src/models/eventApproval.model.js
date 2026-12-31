const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/mysql');

const EventApproval = sequelize.define('EventApproval', {
  id: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), primaryKey: true, autoIncrement: true },
  eventId: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), allowNull: false },
  approvedBy: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), allowNull: true }, // faculty/admin user id
  status: { type: DataTypes.ENUM('approved','rejected','pending'), defaultValue: 'pending' },
  comment: { type: DataTypes.TEXT, allowNull: true },
  createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  updatedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { indexes: [{ unique: true, fields: ['eventId'] }] });

module.exports = EventApproval;
