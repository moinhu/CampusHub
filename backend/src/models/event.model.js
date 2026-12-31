const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/mysql');

const Event = sequelize.define('Event', {
  id: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  venueId: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), allowNull: false },
  clubId: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), allowNull: false },
  startTime: { type: DataTypes.DATE, allowNull: false },
  endTime: { type: DataTypes.DATE, allowNull: false },
  registrationDeadline: { type: DataTypes.DATE, allowNull: true },
  maxRegistrations: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), allowNull: true },
  posterUrl: { type: (sequelize.getDialect() === "mysql" ? DataTypes.TEXT("long") : DataTypes.TEXT), allowNull: true }, // later can be stored in Mongo
  registrationFields: { type: DataTypes.JSON, allowNull: true },
  mode: { type: DataTypes.ENUM('Technical','Cultural','Sports','Fest','Workshop'), defaultValue: 'Technical' },
  status: { type: DataTypes.ENUM('pending','approved','rejected','cancelled'), defaultValue: 'pending' },
  createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  updatedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
});

module.exports = Event;
