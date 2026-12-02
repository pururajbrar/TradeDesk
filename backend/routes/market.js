const express = require("express");

const { stocks, indices, findStock } = require("../data/stocks");

const router = express.Router();

// GET /market
router.get("/market", (req, res) => {
  res.json({ indices, stocks });
});

// GET /market/:name
router.get("/market/:name", (req, res) => {
  const stock = findStock(req.params.name);

  if (!stock) {
    return res.status(404).json({ message: "Stock not found." });
  }

  return res.json(stock);
});

module.exports = router;
