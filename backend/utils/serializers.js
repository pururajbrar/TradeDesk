const { findStock } = require("../data/stocks");

const round2 = (value) => Math.round((Number(value) || 0) * 100) / 100;

function percentChange(current, base) {
  if (!base) return "0.00%";
  const change = ((current - base) / base) * 100;
  return `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`;
}

function serializeHolding(holding) {
  const stock = findStock(holding.name);
  const price = round2(holding.price || stock?.price || 0);
  const net = percentChange(price, holding.avg);

  return {
    _id: holding._id,
    name: holding.name,
    qty: holding.qty,
    avg: round2(holding.avg),
    price,
    net,
    day: stock?.percent || "0.00%",
    isLoss: stock ? stock.isDown : price < holding.avg,
  };
}

function serializePosition(position) {
  const stock = findStock(position.name);
  const price = round2(position.price || stock?.price || 0);
  const net = percentChange(price, position.avg);

  return {
    _id: position._id,
    product: position.product || "CNC",
    name: position.name,
    qty: position.qty,
    avg: round2(position.avg),
    price,
    net,
    day: stock?.percent || "0.00%",
    isLoss: stock ? stock.isDown : price < position.avg,
  };
}

function serializeOrder(order) {
  return {
    _id: order._id,
    name: order.name,
    qty: order.qty,
    price: round2(order.price),
    amount: round2(order.price * order.qty),
    mode: order.mode,
    product: order.product || "CNC",
    status: order.status || "COMPLETED",
    createdAt: order.createdAt,
  };
}

module.exports = {
  round2,
  serializeHolding,
  serializePosition,
  serializeOrder,
};
