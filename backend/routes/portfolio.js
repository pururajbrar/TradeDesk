const express = require("express");

const { HoldingsModel } = require("../model/HoldingsModel");
const { PositionsModel } = require("../model/PositionsModel");
const { OrdersModel } = require("../model/OrdersModel");
const { UserModel } = require("../model/UserModel");
const { auth } = require("../middleware/auth");
const { executeOrder } = require("../services/tradingService");
const {
  round2,
  serializeHolding,
  serializePosition,
  serializeOrder,
} = require("../utils/serializers");

const router = express.Router();

router.use(auth);

// GET /allHoldings
router.get("/allHoldings", async (req, res) => {
  const holdings = await HoldingsModel.find({ userId: req.userId }).sort({
    name: 1,
  });
  res.json(holdings.map(serializeHolding));
});

// GET /allPositions
router.get("/allPositions", async (req, res) => {
  const positions = await PositionsModel.find({ userId: req.userId }).sort({
    name: 1,
  });
  res.json(positions.map(serializePosition));
});

// GET /allOrders
router.get("/allOrders", async (req, res) => {
  const orders = await OrdersModel.find({ userId: req.userId }).sort({
    createdAt: -1,
  });
  res.json(orders.map(serializeOrder));
});

// GET /summary
router.get("/summary", async (req, res) => {
  const [user, holdings, positions, orderCount] = await Promise.all([
    UserModel.findById(req.userId),
    HoldingsModel.find({ userId: req.userId }),
    PositionsModel.find({ userId: req.userId }),
    OrdersModel.countDocuments({ userId: req.userId }),
  ]);

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  const investment = round2(
    holdings.reduce((total, holding) => total + holding.avg * holding.qty, 0)
  );
  const currentValue = round2(
    holdings.reduce((total, holding) => total + holding.price * holding.qty, 0)
  );
  const pnl = round2(currentValue - investment);
  const pnlPercent = investment
    ? round2((pnl / investment) * 100)
    : 0;

  const positionPnl = round2(
    positions.reduce(
      (total, position) =>
        total + (position.price - position.avg) * position.qty,
      0
    )
  );

  res.json({
    funds: {
      available: round2(user.funds.available),
      used: round2(user.funds.used),
      openingBalance: round2(user.funds.available + user.funds.used),
    },
    holdings: {
      count: holdings.length,
      investment,
      currentValue,
      pnl,
      pnlPercent,
    },
    positions: {
      count: positions.length,
      pnl: positionPnl,
    },
    orders: {
      count: orderCount,
    },
  });
});

// POST /newOrder
router.post("/newOrder", async (req, res) => {
  const user = await UserModel.findById(req.userId);

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  const order = await executeOrder(user, req.body);

  res.status(201).json({
    message: `${order.mode === "BUY" ? "Buy" : "Sell"} order placed successfully.`,
    order: serializeOrder(order),
    funds: {
      available: round2(user.funds.available),
      used: round2(user.funds.used),
    },
  });
});

module.exports = router;
