const express = require("express");

const { UserModel } = require("../model/UserModel");
const { auth } = require("../middleware/auth");
const { findStock } = require("../data/stocks");

const router = express.Router();

router.use(auth);

// GET /watchlist
router.get("/watchlist", async (req, res) => {
  const user = await UserModel.findById(req.userId);

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  const items = user.watchlist
    .map((name) => findStock(name))
    .filter(Boolean);

  res.json(items);
});

// POST /watchlist
router.post("/watchlist", async (req, res) => {
  const stock = findStock(req.body.name);

  if (!stock) {
    return res.status(400).json({ message: "Unknown stock." });
  }

  const user = await UserModel.findById(req.userId);

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  if (user.watchlist.includes(stock.name)) {
    return res.status(200).json(stock);
  }

  if (user.watchlist.length >= 50) {
    return res
      .status(400)
      .json({ message: "Watchlist limit of 50 stocks reached." });
  }

  user.watchlist.push(stock.name);
  await user.save();

  res.status(201).json(stock);
});

// DELETE /watchlist/:name
router.delete("/watchlist/:name", async (req, res) => {
  const user = await UserModel.findById(req.userId);

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  user.watchlist = user.watchlist.filter(
    (name) =>
      name.toLowerCase() !== String(req.params.name || "").trim().toLowerCase()
  );

  await user.save();

  res.json({ message: "Removed from watchlist." });
});

module.exports = router;
