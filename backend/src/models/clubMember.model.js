const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/mysql');

const ClubMember = sequelize.define('ClubMember', {
  id: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), primaryKey: true, autoIncrement: true },
  userId: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), allowNull: false },
  clubId: { type: (sequelize.getDialect() === 'mysql' ? DataTypes.INTEGER.UNSIGNED : DataTypes.INTEGER), allowNull: false },
  role: { 
    type: DataTypes.ENUM('president', 'secretary', 'member'), 
    defaultValue: 'member' 
  },
  createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  updatedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
});

module.exports = ClubMember;
