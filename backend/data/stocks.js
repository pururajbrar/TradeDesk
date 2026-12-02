// Static stock master used by the demo market feed.
// Prices are intentionally fixed so that the demo behaves deterministically.
const stocks = [
  { name: "INFY", price: 1555.45, percent: "-1.60%", isDown: true, sector: "IT" },
  { name: "ONGC", price: 116.8, percent: "-0.09%", isDown: true, sector: "Energy" },
  { name: "TCS", price: 3194.8, percent: "-0.25%", isDown: true, sector: "IT" },
  { name: "KPITTECH", price: 266.45, percent: "3.54%", isDown: false, sector: "IT" },
  { name: "QUICKHEAL", price: 308.55, percent: "-0.15%", isDown: true, sector: "IT" },
  { name: "WIPRO", price: 577.75, percent: "0.32%", isDown: false, sector: "IT" },
  { name: "M&M", price: 779.8, percent: "-0.01%", isDown: true, sector: "Auto" },
  { name: "RELIANCE", price: 2112.4, percent: "1.44%", isDown: false, sector: "Energy" },
  { name: "HUL", price: 512.4, percent: "1.04%", isDown: false, sector: "FMCG" },
  { name: "BHARTIARTL", price: 541.15, percent: "2.99%", isDown: false, sector: "Telecom" },
  { name: "HDFCBANK", price: 1522.35, percent: "0.11%", isDown: false, sector: "Banking" },
  { name: "HINDUNILVR", price: 2417.4, percent: "0.21%", isDown: false, sector: "FMCG" },
  { name: "ITC", price: 207.9, percent: "0.80%", isDown: false, sector: "FMCG" },
  { name: "SBIN", price: 430.2, percent: "-0.34%", isDown: true, sector: "Banking" },
  { name: "SGBMAY29", price: 4719.0, percent: "0.15%", isDown: false, sector: "Gold" },
  { name: "TATAPOWER", price: 124.15, percent: "-0.24%", isDown: true, sector: "Energy" },
  { name: "EVEREADY", price: 312.35, percent: "-1.24%", isDown: true, sector: "Consumer" },
  { name: "JUBLFOOD", price: 3082.65, percent: "-1.35%", isDown: true, sector: "Consumer" },
  { name: "ADANIENT", price: 2894.1, percent: "1.12%", isDown: false, sector: "Conglomerate" },
  { name: "TATASTEEL", price: 142.65, percent: "0.48%", isDown: false, sector: "Metals" },
  { name: "ASIANPAINT", price: 2864.3, percent: "-0.62%", isDown: true, sector: "Consumer" },
  { name: "MARUTI", price: 10845.7, percent: "0.92%", isDown: false, sector: "Auto" },
  { name: "SUNPHARMA", price: 1128.5, percent: "-0.18%", isDown: true, sector: "Pharma" },
  { name: "BAJFINANCE", price: 7120.85, percent: "1.26%", isDown: false, sector: "Banking" },
];

const indices = [
  { name: "NIFTY 50", points: 22147.9, percent: "0.62%", isDown: false },
  { name: "SENSEX", points: 72831.94, percent: "0.75%", isDown: false },
];

const findStock = (name) =>
  stocks.find(
    (stock) => stock.name.toLowerCase() === String(name || "").trim().toLowerCase()
  );

module.exports = { stocks, indices, findStock };
