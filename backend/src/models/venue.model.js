const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/mysql');

const Venue = sequelize.define('Venue', {
  id: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false, unique: true }, // e.g., "Auditorium A"
  capacity: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), allowNull: false, defaultValue: 0 },
  location: { type: DataTypes.STRING, allowNull: true },
  createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  updatedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
});

module.exports = Venue;
