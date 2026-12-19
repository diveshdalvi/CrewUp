const express = require("express");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const path = require("node:path");
const authRoutes = require("./routes/auth");
const eventRoutes = require("./routes/events");
const applicationRoutes = require("./routes/applications");
const meRoutes = require("./routes/me");
const errorHandler = require("./middleware/error-handler");

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(helmet());

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/me", meRoutes);

if (process.env.NODE_ENV === "production") {
  const clientDist = path.resolve(__dirname, "../../client/dist");
  app.use(express.static(clientDist));
  app.get("/{*path}", (req, res, next) => {
    if (req.path === "/api" || req.path.startsWith("/api/")) return next();
    return res.sendFile(path.join(clientDist, "index.html"), (error) => {
      if (error) next(error);
    });
  });
}

app.use((req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.status = 404;
  next(error);
});

app.use(errorHandler);

module.exports = app;
