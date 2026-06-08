const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const authRoutes = require("./routes/auth.routes");
const musicRoutes = require("./routes/music.routes");
const playlistRoutes = require("./routes/playlist.routes");
const jamendoRoutes = require("./routes/jamendo.routes");
const errorMiddleware = require("./middlewares/error.middleware");

const app = express();

// CORS — must be before all other middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
}));

// Security headers
app.use(helmet());

// HTTP request logging
app.use(morgan("dev"));

// Body parsing
app.use(express.json());
app.use(cookieParser());

// Rate limiting on auth routes — only active in production
if (process.env.NODE_ENV === "production") {
    const authLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 20,
        message: { message: "Too many requests, please try again later" }
    });
    app.use("/api/auth", authLimiter);
}

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/music", musicRoutes);
app.use("/api/playlist", playlistRoutes);
app.use("/api/jamendo", jamendoRoutes);

// Global error handler — must be last
app.use(errorMiddleware);

module.exports = app;
