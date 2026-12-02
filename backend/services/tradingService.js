const { HoldingsModel } = require("../model/HoldingsModel");
const { PositionsModel } = require("../model/PositionsModel");
const { OrdersModel } = require("../model/OrdersModel");
const { findStock } = require("../data/stocks");
const { round2 } = require("../utils/serializers");

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

async function executeOrder(user, payload) {
  const stock = findStock(payload.name);

  if (!stock) {
    throw badRequest("Unknown stock. Please select a stock from the market list.");
  }

  const qty = Number(payload.qty);
  const price = Number(payload.price ?? stock.price);
  const mode = String(payload.mode || "").toUpperCase();
  const product = String(payload.product || "CNC").toUpperCase();

  if (!Number.isInteger(qty) || qty <= 0) {
    throw badRequest("Quantity must be a positive whole number.");
  }

  if (!Number.isFinite(price) || price <= 0) {
    throw badRequest("Price must be greater than zero.");
  }

  if (!["BUY", "SELL"].includes(mode)) {
    throw badRequest("Order mode must be BUY or SELL.");
  }

  if (!["CNC", "MIS"].includes(product)) {
    throw badRequest("Product must be CNC (delivery) or MIS (intraday).");
  }

  // Delivery orders affect holdings; intraday orders affect positions.
  const PortfolioModel = product === "MIS" ? PositionsModel : HoldingsModel;
  const total = round2(qty * price);
  const portfolioFilter = { userId: user._id, name: stock.name };

  if (mode === "BUY") {
    if (user.funds.available < total) {
      throw badRequest("Insufficient funds for this order.");
    }

    const existing = await PortfolioModel.findOne(portfolioFilter);

    if (existing) {
      const newQty = existing.qty + qty;
      existing.avg = round2((existing.avg * existing.qty + price * qty) / newQty);
      existing.qty = newQty;
      existing.price = stock.price;
      if (product === "MIS") existing.product = product;
      await existing.save();
    } else {
      await PortfolioModel.create({
        userId: user._id,
        product,
        name: stock.name,
        qty,
        avg: price,
        price: stock.price,
      });
    }

    user.funds.available = round2(user.funds.available - total);
  } else {
    const existing = await PortfolioModel.findOne(portfolioFilter);

    if (!existing || existing.qty < qty) {
      throw badRequest(
        product === "MIS"
          ? "You do not have enough intraday quantity to sell."
          : "You do not hold enough shares to sell."
      );
    }

    existing.qty -= qty;
    existing.price = stock.price;

    if (existing.qty === 0) {
      await existing.deleteOne();
    } else {
      await existing.save();
    }

    user.funds.available = round2(user.funds.available + total);
  }

  await user.save();

  const order = await OrdersModel.create({
    userId: user._id,
    name: stock.name,
    qty,
    price,
    mode,
    product,
    status: "COMPLETED",
  });

  return order;
}

module.exports = { executeOrder };
