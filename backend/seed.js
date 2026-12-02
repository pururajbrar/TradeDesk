const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
dns.setDefaultResultOrder("ipv4first");
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const { UserModel } = require("./model/UserModel");
const { HoldingsModel } = require("./model/HoldingsModel");
const { PositionsModel } = require("./model/PositionsModel");
const { OrdersModel } = require("./model/OrdersModel");
const { findStock } = require("./data/stocks");

const MONGO_URL =
  process.env.MONGO_URL || "mongodb://127.0.0.1:27017/stock_trading";
const DEMO_EMAIL = (process.env.DEMO_EMAIL || "demo@example.com").toLowerCase();
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "demo1234";

const seedHoldings = [
  { name: "BHARTIARTL", qty: 2, avg: 538.05 },
  { name: "HDFCBANK", qty: 2, avg: 1383.4 },
  { name: "HINDUNILVR", qty: 1, avg: 2335.85 },
  { name: "INFY", qty: 1, avg: 1350.5 },
  { name: "ITC", qty: 5, avg: 202.0 },
  { name: "KPITTECH", qty: 5, avg: 250.3 },
  { name: "M&M", qty: 2, avg: 809.9 },
  { name: "RELIANCE", qty: 1, avg: 2193.7 },
  { name: "SBIN", qty: 4, avg: 324.35 },
  { name: "TATAPOWER", qty: 5, avg: 104.2 },
  { name: "TCS", qty: 1, avg: 3041.7 },
  { name: "WIPRO", qty: 4, avg: 489.3 },
];

const seedPositions = [
  { product: "MIS", name: "EVEREADY", qty: 2, avg: 316.27 },
  { product: "MIS", name: "JUBLFOOD", qty: 1, avg: 3124.75 },
];

async function seed() {
  if (!process.env.MONGO_URL) {
    console.warn(
      "MONGO_URL is not set. Falling back to mongodb://127.0.0.1:27017/stock_trading"
    );
  }

  await mongoose.connect(MONGO_URL, { family: 4 });
  console.log("DB connected. Seeding demo data...");

  const password = await bcrypt.hash(DEMO_PASSWORD, 10);

  const user = await UserModel.findOneAndUpdate(
    { email: DEMO_EMAIL },
    {
      name: "Demo Trader",
      email: DEMO_EMAIL,
      password,
      funds: { available: 100000, used: 0 },
      watchlist: [
        "INFY",
        "ONGC",
        "TCS",
        "KPITTECH",
        "QUICKHEAL",
        "WIPRO",
        "M&M",
        "RELIANCE",
        "HUL",
      ],
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await Promise.all([
    HoldingsModel.deleteMany({ userId: user._id }),
    PositionsModel.deleteMany({ userId: user._id }),
    OrdersModel.deleteMany({ userId: user._id }),
  ]);

  const holdings = seedHoldings
    .filter((holding) => findStock(holding.name))
    .map((holding) => ({
      userId: user._id,
      name: holding.name,
      qty: holding.qty,
      avg: holding.avg,
      price: findStock(holding.name).price,
    }));

  const positions = seedPositions
    .filter((position) => findStock(position.name))
    .map((position) => ({
      userId: user._id,
      product: position.product,
      name: position.name,
      qty: position.qty,
      avg: position.avg,
      price: findStock(position.name).price,
    }));

  const orders = [
    { name: "INFY", qty: 1, price: 1350.5, mode: "BUY" },
    { name: "ITC", qty: 5, price: 202.0, mode: "BUY" },
    { name: "WIPRO", qty: 4, price: 489.3, mode: "BUY" },
    { name: "EVEREADY", qty: 2, price: 316.27, mode: "BUY" },
  ].map((order) => ({
    ...order,
    userId: user._id,
    product: "CNC",
    status: "COMPLETED",
  }));

  await HoldingsModel.insertMany(holdings);
  await PositionsModel.insertMany(positions);
  await OrdersModel.insertMany(orders);

  console.log("Seed complete.");
  console.log(`Demo login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(
    `Holdings: ${holdings.length}, positions: ${positions.length}, orders: ${orders.length}`
  );

  await mongoose.connection.close();
  process.exit(0);
}

seed().catch(async (error) => {
  console.error("Seed failed:", error.message);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
