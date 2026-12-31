const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const authRoutes = require("./routes/auth.routes");
const eventRoutes = require("./routes/event.routes");
const clubRoutes = require("./routes/club.routes");
const registrationRoutes = require("./routes/registration.routes");
const attendanceRoutes = require("./routes/attendance.routes"); // only ONCE
const studentRoutes = require("./routes/student.routes");
const clubDashboardRoutes = require("./routes/clubDashboard.routes");
const adminRoutes = require("./routes/admin.routes");

const app = express();

// -------------------- MIDDLEWARES --------------------
app.use(helmet());
const origins = (process.env.CORS_ORIGINS || 'http://localhost:5173').split(',').map(s=>s.trim());
app.use(cors({ origin(origin, cb) { cb(null, !origin || origins.includes(origin)); } }));
app.use(express.json({ limit: "5mb" }));

// -------------------- ROUTES --------------------
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/clubs", clubRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/club-dashboard", clubDashboardRoutes);
app.use("/api/admin", adminRoutes);

// Health check
app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use((req,res) => res.status(404).json({error:'Route not found'}));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || (err.name === 'SequelizeUniqueConstraintError' ? 409 : err.name === 'SequelizeValidationError' ? 400 : 500);
  if (status >= 500) console.error(err.name, err.message);
  res.status(status).json({error:status >= 500 ? 'Internal Server Error' : err.name === 'SequelizeUniqueConstraintError' ? 'Record already exists' : err.message});
});
module.exports = app;
