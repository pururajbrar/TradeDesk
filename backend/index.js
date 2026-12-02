const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
dns.setDefaultResultOrder("ipv4first");
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const marketRoutes = require("./routes/market");
const portfolioRoutes = require("./routes/portfolio");
const fundsRoutes = require("./routes/funds");
const watchlistRoutes = require("./routes/watchlist");
const aiRoutes = require("./routes/ai");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const PORT = process.env.PORT || 3002;
const MONGO_URL =
  process.env.MONGO_URL || "mongodb://127.0.0.1:27017/stock_trading";

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
  })
);
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "TradeDesk API is running." });
});

app.use("/auth", authRoutes);
app.use("/", marketRoutes);
app.use("/", portfolioRoutes);
app.use("/", fundsRoutes);
app.use("/", watchlistRoutes);
app.use("/", aiRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  if (!process.env.MONGO_URL) {
    console.warn(
      "MONGO_URL is not set. Falling back to mongodb://127.0.0.1:27017/stock_trading"
    );
  }

  try {
    await mongoose.connect(MONGO_URL, { family: 4 });
    console.log("DB connected!");

    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

    const shutdown = async () => {
      await mongoose.connection.close();
      server.close(() => process.exit(0));
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
}

start();

module.exports = app;
