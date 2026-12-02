const express = require("express");

const { UserModel } = require("../model/UserModel");
const { auth } = require("../middleware/auth");
const { round2 } = require("../utils/serializers");

const router = express.Router();

router.use(auth);

const fundsPayload = (user) => ({
  available: round2(user.funds.available),
  used: round2(user.funds.used),
  openingBalance: round2(user.funds.available + user.funds.used),
});

// GET /funds
router.get("/funds", async (req, res) => {
  const user = await UserModel.findById(req.userId);

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  res.json(fundsPayload(user));
});

// POST /funds/deposit
router.post("/funds/deposit", async (req, res) => {
  const amount = Number(req.body.amount);

  if (!Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({ message: "Enter a valid deposit amount." });
  }

  const user = await UserModel.findById(req.userId);

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  user.funds.available = round2(user.funds.available + amount);
  await user.save();

  res.json({
    message: "Funds added successfully.",
    funds: fundsPayload(user),
  });
});

// POST /funds/withdraw
router.post("/funds/withdraw", async (req, res) => {
  const amount = Number(req.body.amount);

  if (!Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({ message: "Enter a valid withdrawal amount." });
  }

  const user = await UserModel.findById(req.userId);

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  if (user.funds.available < amount) {
    return res.status(400).json({ message: "Insufficient available funds." });
  }

  user.funds.available = round2(user.funds.available - amount);
  await user.save();

  res.json({
    message: "Funds withdrawn successfully.",
    funds: fundsPayload(user),
  });
});

module.exports = router;
