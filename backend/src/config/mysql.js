const { Sequelize, Transaction } = require('sequelize');
const options = {
  logging: false,
  isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED,
  pool: { max: 5, min: 0, idle: 10000 },
};
const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, {
      ...options, dialect: 'postgres',
      ...(process.env.DB_SSL === 'true' ? { dialectOptions: { ssl: { rejectUnauthorized: true } } } : {})
    })
  : new Sequelize(process.env.MYSQL_DB || 'campushub', process.env.MYSQL_USER || 'root', process.env.MYSQL_PASS || '', {
      ...options, dialect: 'mysql', host: process.env.MYSQL_HOST || '127.0.0.1', port: Number(process.env.MYSQL_PORT || 3306)
    });
module.exports = { sequelize };
