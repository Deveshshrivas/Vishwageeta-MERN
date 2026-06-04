const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
const morgan = require("morgan");

const env = require("./config/env");
const { sequelize } = require("./database/models");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

const allowedOrigins = env.CORS_ORIGINS.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Middleware
app.use(
  cors({
    origin: function (origin, callback) {
      // allow requests with no origin (mobile apps, curl, Postman)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    exposedHeaders: ["X-Captcha-Token"],
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(env.APP_SECRET));
app.use(morgan("dev"));

// Serve uploaded files as static assets
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use("/api", require("./routes"));

// Health check endpoint
app.get("/api/health", (_req, res) =>
  res.json({ success: true, message: "Server is running" }),
);

// 404 and global error handlers
app.use(notFound);
app.use(errorHandler);

// Connect to database and start server
const start = async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected successfully");

    // Sync models without dropping existing columns
    await sequelize.sync();

    app.listen(env.PORT, () =>
      console.log(`Server running on port ${env.PORT}`),
    );
  } catch (err) {
    console.error("Unable to connect to database:", err);
    process.exit(1);
  }
};

start();
