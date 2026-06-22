require("dotenv").config();
require("express-async-errors");

const express  = require("express");
const cors     = require("cors");
const helmet   = require("helmet");
const morgan   = require("morgan");
const rateLimit = require("express-rate-limit");

const connectDB    = require("./config/db");
const authRoutes   = require("./routes/auth");
const productRoutes= require("./routes/products");
const orderRoutes  = require("./routes/orders");
const carbonRoutes = require("./routes/carbon");
const userRoutes   = require("./routes/users");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// ─── Connect DB ───────────────────────────────────────────────────────────────
connectDB();

// ─── Global Middleware ────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 200,
  message: { success: false, message: "Too many requests, please try again later." },
});
app.use("/api", limiter);

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/auth",     authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders",   orderRoutes);
app.use("/api/carbon",   carbonRoutes);
app.use("/api/users",    userRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Carbon Tracker API running 🌿", timestamp: new Date() });
});

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Error handler
app.use(errorHandler);

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🌱 Carbon Tracker API started`);
  console.log(`   ➜ http://localhost:${PORT}/api/health\n`);
});

module.exports = app;
