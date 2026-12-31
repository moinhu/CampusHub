require('dotenv').config();
const { sequelize } = require('./models');
const app = require('./app');
const PORT = Number(process.env.PORT || 4000);
async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be at least 32 characters');
  if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL && (!process.env.MYSQL_HOST || ['localhost','127.0.0.1'].includes(process.env.MYSQL_HOST))) throw new Error('Configure DATABASE_URL or a remote MYSQL_HOST for production');
  await sequelize.authenticate();
  await sequelize.sync({ alter: process.env.DB_SYNC_ALTER === 'true' });
  await require("./services/bootstrap.service").bootstrapAdmin();
  const server = app.listen(PORT, '0.0.0.0', () => console.log('CampusHub listening on port ' + PORT));
  for (const signal of ['SIGTERM','SIGINT']) process.on(signal, () => server.close(async () => { await sequelize.close(); process.exit(0); }));
}
start().catch(err => { console.error('Startup failed:',err.message); process.exit(1); });
