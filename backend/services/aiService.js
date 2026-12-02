const { HoldingsModel } = require("../model/HoldingsModel");
const { PositionsModel } = require("../model/PositionsModel");
const { OrdersModel } = require("../model/OrdersModel");
const { UserModel } = require("../model/UserModel");
const { stocks, indices, findStock } = require("../data/stocks");
const {
  round2,
  serializeHolding,
  serializePosition,
  serializeOrder,
} = require("../utils/serializers");

const AI_TIMEOUT_MS = 20000;
const SECTORS = [...new Set(stocks.map((stock) => stock.sector))];

function money(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function signedMoney(value) {
  const amount = Number(value) || 0;
  const formatted = Math.abs(amount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `${amount >= 0 ? "+" : "-"}₹${formatted}`;
}

function signedPercent(value) {
  const amount = Number(value) || 0;
  return `${amount >= 0 ? "+" : ""}${amount.toFixed(2)}%`;
}

function parsePercent(value) {
  return Number(String(value || "0").replace(/[^0-9.-]/g, "")) || 0;
}

function dayPercent(stock) {
  const value = String(stock.percent || "0.00%");
  return value.startsWith("-") ? value : `+${value}`;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function withMetrics(item) {
  const pnl = round2((item.price - item.avg) * item.qty);
  const pnlPercent = item.avg
    ? ((item.price - item.avg) / item.avg) * 100
    : 0;

  return {
    ...item,
    value: round2(item.price * item.qty),
    pnl,
    pnlPercent,
  };
}

function plural(count, singular, pluralForm) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

function mentionedStocks(text) {
  return stocks.filter((stock) => {
    const pattern = new RegExp(
      `(^|[^A-Za-z0-9])${escapeRegExp(stock.name)}([^A-Za-z0-9]|$)`,
      "i"
    );
    return pattern.test(text);
  });
}

function mentionedSector(text) {
  const lower = text.toLowerCase();

  return SECTORS.find((sector) => {
    if (sector === "IT") {
      return (
        /\bIT\b/.test(text) ||
        /\bit\s+(stocks?|sector)\b/.test(lower) ||
        lower.includes("information technology")
      );
    }

    return new RegExp(`\\b${escapeRegExp(sector)}\\b`, "i").test(text);
  });
}

function findHolding(context, name) {
  return context.holdings.find((holding) => holding.name === name);
}

function findPosition(context, name) {
  return context.positions.find((position) => position.name === name);
}

async function buildContext(userId) {
  const [user, holdings, positions, orders, orderCount] = await Promise.all([
    UserModel.findById(userId),
    HoldingsModel.find({ userId }),
    PositionsModel.find({ userId }),
    OrdersModel.find({ userId }).sort({ createdAt: -1 }).limit(15),
    OrdersModel.countDocuments({ userId }),
  ]);

  if (!user) return null;

  const serializedHoldings = holdings
    .map(serializeHolding)
    .map(withMetrics)
    .sort((a, b) => b.value - a.value);

  const serializedPositions = positions
    .map(serializePosition)
    .map(withMetrics)
    .sort((a, b) => b.value - a.value);

  const investment = round2(
    serializedHoldings.reduce((total, holding) => total + holding.avg * holding.qty, 0)
  );
  const currentValue = round2(
    serializedHoldings.reduce((total, holding) => total + holding.price * holding.qty, 0)
  );
  const pnl = round2(currentValue - investment);
  const pnlPercent = investment ? (pnl / investment) * 100 : 0;
  const positionPnl = round2(
    serializedPositions.reduce((total, position) => total + position.pnl, 0)
  );

  const watchlist = (user.watchlist || [])
    .map((name) => findStock(name))
    .filter(Boolean);

  return {
    user: { name: user.name },
    funds: {
      available: round2(user.funds.available),
      used: round2(user.funds.used),
      openingBalance: round2(user.funds.available + user.funds.used),
    },
    totals: {
      investment,
      currentValue,
      pnl,
      pnlPercent,
      positionPnl,
      holdingsCount: serializedHoldings.length,
      positionsCount: serializedPositions.length,
      ordersCount: orderCount,
    },
    holdings: serializedHoldings,
    positions: serializedPositions,
    orders: orders.map(serializeOrder),
    watchlist,
    market: { indices, stocks },
  };
}

function buildSystemPrompt(context) {
  const snapshot = {
    user: context.user.name,
    funds: context.funds,
    totals: context.totals,
    holdings: context.holdings.map((holding) => ({
      name: holding.name,
      qty: holding.qty,
      avg: holding.avg,
      price: holding.price,
      pnl: holding.pnl,
      day: holding.day,
    })),
    positions: context.positions.map((position) => ({
      name: position.name,
      product: position.product,
      qty: position.qty,
      avg: position.avg,
      price: position.price,
      pnl: position.pnl,
      day: position.day,
    })),
    recentOrders: context.orders.slice(0, 8),
    watchlist: context.watchlist.map((stock) => ({
      name: stock.name,
      price: stock.price,
      percent: stock.percent,
      sector: stock.sector,
    })),
    indices: context.market.indices,
    stocks: context.market.stocks,
  };

  return [
    "You are TradeDesk AI Coach, a friendly assistant inside a demo stock-trading dashboard.",
    "Rules:",
    "- Answer in 2-5 short sentences or a short bullet list. Stay under 180 words.",
    "- Use only the supplied portfolio and market data. Never invent prices, holdings or orders.",
    "- Amounts are Indian rupees. Format them like ₹1,23,456.78 and signed changes like +₹1,234.00.",
    "- You cannot place, modify or cancel orders. If asked, explain how the user can trade from the watchlist or holdings pages.",
    "- Do not give personalised investment advice. You may explain concepts and general risk management, and add a brief 'educational only' note when relevant.",
    "- If the user asks about something not in the data, say so and suggest what you can answer.",
    "- Use plain text with simple bullet points (•). Do not use markdown headings, bold or tables.",
    "- Be clear and specific. Use the user's name occasionally.",
    "",
    "Portfolio and market data (JSON):",
    JSON.stringify(snapshot),
  ].join("\n");
}

async function callProvider(messages, context) {
  const apiKey = (process.env.AI_API_KEY || "").trim();

  if (!apiKey) return null;

  const baseUrl = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(
    /\/+$/,
    ""
  );
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_tokens: 500,
        messages: [
          { role: "system", content: buildSystemPrompt(context) },
          ...messages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      throw new Error(
        `AI provider returned ${response.status}: ${body.slice(0, 200)}`
      );
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content;

    return typeof reply === "string" && reply.trim() ? reply.trim() : null;
  } finally {
    clearTimeout(timer);
  }
}

function helpReply() {
  return [
    "I'm your TradeDesk AI Coach. I can:",
    "• Summarise your portfolio, funds and P&L",
    "• List holdings, positions, orders and your watchlist",
    "• Quote a stock and show market movers",
    "• Explain CNC vs MIS and how orders work",
    "• Share general risk and diversification tips",
    "",
    "I can't place orders or give personalised investment advice.",
  ].join("\n");
}

function greetingReply(context) {
  const name = context.user.name ? context.user.name.split(" ")[0] : "there";
  const holdingsText = plural(
    context.totals.holdingsCount,
    "holding",
    "holdings"
  );

  return [
    `Hi ${name}! You have ${money(context.funds.available)} available and ${holdingsText}.`,
    "Ask me about your portfolio, a stock quote, market movers, or trading basics.",
  ].join("\n");
}

function stockReply(mentioned, lower, context) {
  const wantsHolding = ["holding", "hold", "own", "position", "invested"].some(
    (term) => lower.includes(term)
  );
  const wantsTrade = ["buy", "sell", "should i", "worth buying", "trade"].some(
    (term) => lower.includes(term)
  );

  const lines = mentioned.slice(0, 4).map((stock) => {
    const holding = findHolding(context, stock.name);
    const position = findPosition(context, stock.name);
    let line = `${stock.name}: ${money(stock.price)} (${dayPercent(stock)} today, ${
      stock.sector
    })`;

    if (holding) {
      line += ` · holding ${holding.qty} @ avg ${money(holding.avg)} (${signedPercent(
        holding.pnlPercent
      )})`;
    } else if (position) {
      line += ` · ${position.product} position ${position.qty} @ avg ${money(
        position.avg
      )} (${signedPercent(position.pnlPercent)})`;
    }

    return line;
  });

  let reply = lines.join("\n");

  if (mentioned.length > 4) {
    reply += `\n…and ${mentioned.length - 4} more matches.`;
  }

  if (wantsHolding && !mentioned.some((stock) => findHolding(context, stock.name))) {
    reply += "\n\nYou don't currently hold this stock in holdings or positions.";
  }

  if (wantsTrade) {
    reply +=
      "\n\nI can't place orders or give personalised advice. You can trade it from the watchlist or holdings page and choose CNC (delivery) or MIS (intraday).";
  }

  return reply;
}

function holdingsReply(context, lower) {
  const holdings = context.holdings;

  if (!holdings.length) {
    return "You don't have any CNC holdings yet. Buy a stock with the CNC product and it will appear on the Holdings page.";
  }

  const sortedByPnl = [...holdings].sort((a, b) => b.pnl - a.pnl);
  const wantsBest = ["best", "top", "winner"].some((term) =>
    lower.includes(term)
  );
  const wantsWorst = ["worst", "bottom", "loser", "weakest"].some((term) =>
    lower.includes(term)
  );

  if (wantsBest || wantsWorst) {
    const pick = wantsBest ? sortedByPnl[0] : sortedByPnl[sortedByPnl.length - 1];
    return `${wantsBest ? "Best" : "Weakest"} holding: ${pick.name} · ${plural(
      pick.qty,
      "share",
      "shares"
    )} @ avg ${money(pick.avg)} · LTP ${money(pick.price)} · P&L ${signedMoney(
      pick.pnl
    )} (${signedPercent(pick.pnlPercent)}).`;
  }

  const lines = holdings
    .slice(0, 6)
    .map(
      (holding) =>
        `• ${holding.name}: ${plural(holding.qty, "share", "shares")} @ ${money(
          holding.avg
        )} → ${money(holding.price)} · ${signedMoney(holding.pnl)} (${signedPercent(
          holding.pnlPercent
        )})`
    );

  const more =
    holdings.length > 6 ? `\n…plus ${holdings.length - 6} more.` : "";

  return [
    `You hold ${plural(holdings.length, "stock", "stocks")} in CNC holdings:`,
    lines.join("\n") + more,
    "",
    `Invested ${money(context.totals.investment)} · current value ${money(
      context.totals.currentValue
    )} · unrealised P&L ${signedMoney(context.totals.pnl)} (${signedPercent(
      context.totals.pnlPercent
    )}).`,
  ].join("\n");
}

function positionsReply(context) {
  const positions = context.positions;

  if (!positions.length) {
    return "You have no open MIS positions. Intraday (MIS) buys and sells appear on the Positions page.";
  }

  const lines = positions
    .slice(0, 6)
    .map(
      (position) =>
        `• ${position.name} (${position.product}): ${position.qty} @ ${money(
          position.avg
        )} → ${money(position.price)} · ${signedMoney(position.pnl)} (${signedPercent(
          position.pnlPercent
        )})`
    );

  const more =
    positions.length > 6 ? `\n…plus ${positions.length - 6} more.` : "";

  return [
    `You have ${plural(positions.length, "open position", "open positions")}:`,
    lines.join("\n") + more,
    "",
    `Total position P&L: ${signedMoney(context.totals.positionPnl)}.`,
  ].join("\n");
}

function ordersReply(context) {
  if (!context.orders.length) {
    return "You haven't placed any orders yet. Use Buy or Sell from the watchlist to place your first demo order.";
  }

  const lines = context.orders.slice(0, 5).map((order) => {
    const date = order.createdAt
      ? new Date(order.createdAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        })
      : "—";

    return `• ${date} · ${order.mode} ${order.qty} ${order.name} @ ${money(
      order.price
    )} (${order.product}) · ${order.status}`;
  });

  return [
    `You've placed ${plural(context.totals.ordersCount, "order", "orders")}. Recent activity:`,
    lines.join("\n"),
    "",
    "Open the Orders page for the full history.",
  ].join("\n");
}

function fundsReply(context, lower) {
  const { available, used, openingBalance } = context.funds;
  const lines = [
    `Available margin: ${money(available)}`,
    `Margins used: ${money(used)}`,
    `Opening balance: ${money(openingBalance)}`,
  ];

  if (["deposit", "add", "top up"].some((term) => lower.includes(term))) {
    lines.push("", "To add virtual funds, open the Funds page and use “Add funds”.");
  } else if (["withdraw", "take out"].some((term) => lower.includes(term))) {
    lines.push(
      "",
      "To withdraw, open the Funds page and use “Withdraw”. You can only withdraw available margin."
    );
  } else {
    lines.push(
      "",
      "You can add or withdraw virtual funds from the Funds page."
    );
  }

  return lines.join("\n");
}

function watchlistReply(context) {
  if (!context.watchlist.length) {
    return "Your watchlist is empty. Add stocks from the dashboard watchlist panel using the “Add a stock” dropdown.";
  }

  const lines = context.watchlist
    .slice(0, 10)
    .map(
      (stock) =>
        `• ${stock.name}: ${money(stock.price)} (${dayPercent(stock)} today)`
    );

  const more =
    context.watchlist.length > 10
      ? `\n…plus ${context.watchlist.length - 10} more.`
      : "";

  return [
    `Your watchlist has ${plural(
      context.watchlist.length,
      "stock",
      "stocks"
    )}:`,
    lines.join("\n") + more,
  ].join("\n");
}

function productReply() {
  return [
    "CNC (delivery): you buy shares to hold in your account. Buys reduce available margin and appear under Holdings.",
    "",
    "MIS (intraday): a leveraged intraday position. It appears under Positions and is meant to be squared off the same day.",
    "",
    "Both use the same Buy/Sell window — choose Delivery or Intraday at the top before confirming.",
  ].join("\n");
}

function howToTradeReply() {
  return [
    "To place an order:",
    "1. Find the stock in your watchlist, or add it with the “Add a stock” dropdown.",
    "2. Hover over the stock and choose Buy or Sell.",
    "3. Pick CNC (delivery) or MIS (intraday), enter quantity and price, then confirm.",
    "4. CNC orders update Holdings; MIS orders update Positions. Everything appears on the Orders page.",
    "",
    "Tip: the order window shows the total value and the funds required before you confirm.",
  ].join("\n");
}

function marketReply(text, lower, context) {
  const sector = mentionedSector(text);

  if (sector) {
    const sectorStocks = stocks
      .filter((stock) => stock.sector === sector)
      .sort((a, b) => parsePercent(b.percent) - parsePercent(a.percent));

    if (!sectorStocks.length) {
      return `I don't have any ${sector} stocks in the demo market feed.`;
    }

    const lines = sectorStocks
      .slice(0, 8)
      .map(
        (stock) =>
          `• ${stock.name}: ${money(stock.price)} (${dayPercent(stock)})`
      );

    return [
      `${sector} stocks in the demo feed:`,
      lines.join("\n"),
      "",
      "These are static demo prices, not live market data.",
    ].join("\n");
  }

  const indexMatch = context.market.indices.find((index) =>
    lower.includes(index.name.toLowerCase().split(" ")[0])
  );

  if (indexMatch && (lower.includes("nifty") || lower.includes("sensex"))) {
    return `${indexMatch.name}: ${indexMatch.points.toLocaleString("en-IN")} points (${dayPercent(
      indexMatch
    )} today). This is static demo data.`;
  }

  const gainers = [...stocks]
    .sort((a, b) => parsePercent(b.percent) - parsePercent(a.percent))
    .slice(0, 3);
  const losers = [...stocks]
    .sort((a, b) => parsePercent(a.percent) - parsePercent(b.percent))
    .slice(0, 3);

  const indexLine = context.market.indices
    .map(
      (index) =>
        `${index.name} ${index.points.toLocaleString("en-IN")} (${dayPercent(index)})`
    )
    .join(" · ");

  return [
    `Market snapshot: ${indexLine}.`,
    "",
    `Top gainers: ${gainers
      .map((stock) => `${stock.name} ${dayPercent(stock)}`)
      .join(", ")}.`,
    `Top losers: ${losers
      .map((stock) => `${stock.name} ${dayPercent(stock)}`)
      .join(", ")}.`,
    "",
    "Prices in this demo are static, so movers won't change between requests.",
  ].join("\n");
}

function bestWorstReply(context, lower) {
  const holdings = [...context.holdings].sort((a, b) => b.pnl - a.pnl);
  const positions = [...context.positions].sort((a, b) => b.pnl - a.pnl);
  const pool = holdings.length ? holdings : positions;

  if (!pool.length) {
    return "You don't have any holdings or positions yet, so there's nothing to rank. Buy a stock to start tracking P&L.";
  }

  const wantsWorst = ["worst", "bottom", "loser", "weakest"].some((term) =>
    lower.includes(term)
  );
  const pick = wantsWorst ? pool[pool.length - 1] : pool[0];
  const kind = holdings.length ? "holding" : "position";

  return `Your ${wantsWorst ? "weakest" : "best"} ${kind} is ${pick.name}: ${signedMoney(
    pick.pnl
  )} (${signedPercent(pick.pnlPercent)}) at ${money(
    pick.price
  )} versus an average of ${money(pick.avg)}.`;
}

function portfolioReply(context) {
  const { funds, totals } = context;
  const lines = [
    "Here's your portfolio snapshot:",
    `• Available margin: ${money(funds.available)}`,
    `• Holdings: ${plural(totals.holdingsCount, "stock", "stocks")} · invested ${money(
      totals.investment
    )} · current value ${money(totals.currentValue)}`,
    `• Unrealised P&L: ${signedMoney(totals.pnl)} (${signedPercent(
      totals.pnlPercent
    )})`,
    `• Open positions: ${totals.positionsCount} · P&L ${signedMoney(
      totals.positionPnl
    )}`,
    `• Orders placed: ${totals.ordersCount}`,
  ];

  if (context.holdings.length > 1) {
    const sorted = [...context.holdings].sort((a, b) => b.pnl - a.pnl);
    const best = sorted[0];
    const worst = sorted[sorted.length - 1];
    lines.push(
      "",
      `Best holding: ${best.name} ${signedMoney(best.pnl)} · weakest: ${
        worst.name
      } ${signedMoney(worst.pnl)}.`
    );
  } else if (context.holdings.length === 1) {
    const only = context.holdings[0];
    lines.push(
      "",
      `Your only holding is ${only.name} at ${signedMoney(only.pnl)} P&L.`
    );
  } else {
    lines.push(
      "",
      "You have no CNC holdings yet. A delivery (CNC) buy will show up here."
    );
  }

  return lines.join("\n");
}

function riskReply(context) {
  const exposure = new Map();

  context.holdings.forEach((holding) => {
    const stock = findStock(holding.name);
    const sector = stock?.sector || "Other";
    exposure.set(sector, (exposure.get(sector) || 0) + holding.value);
  });

  const total = [...exposure.values()].reduce((sum, value) => sum + value, 0);

  if (!total) {
    return [
      "You don't have holdings yet, so there's no concentration to review.",
      "",
      "General risk basics: size positions so one loss can't wipe out your account, spread exposure across sectors, decide your exit before entering, and avoid over-leveraging with MIS.",
      "",
      "Educational only — not personalised investment advice.",
    ].join("\n");
  }

  const sortedExposure = [...exposure.entries()].sort((a, b) => b[1] - a[1]);
  const ranked = sortedExposure
    .slice(0, 4)
    .map(
      ([sector, value]) =>
        `• ${sector}: ${((value / total) * 100).toFixed(1)}%`
    );
  const topShare = (sortedExposure[0][1] / total) * 100;

  return [
    "Sector exposure in your holdings:",
    ranked.join("\n"),
    "",
    topShare > 50
      ? `Your largest sector is ${topShare.toFixed(
          1
        )}% of holdings, which is fairly concentrated. Consider whether that matches your risk appetite.`
      : "Your holdings are spread across multiple sectors, which helps reduce single-sector risk.",
    "",
    "General risk basics: size positions carefully, keep a stop-loss plan, and avoid over-leveraging with MIS.",
    "",
    "Educational only — not personalised investment advice.",
  ].join("\n");
}

function fallbackReply() {
  return [
    "I can help with your portfolio, funds, holdings, positions, orders, watchlist, stock quotes, market movers and trading basics.",
    "",
    'Try: "How is my portfolio doing?", "Show my holdings", "What are today\'s top gainers?", or "Explain CNC vs MIS".',
  ].join("\n");
}

function localReply(message, context) {
  const text = String(message || "").trim();
  const lower = text.toLowerCase();

  if (!text) {
    return "Ask me anything about your portfolio, a stock, or the demo market.";
  }

  if (
    /^(hi|hello|hey|yo|namaste|good (morning|afternoon|evening))\b/.test(
      lower
    ) &&
    text.length <= 40
  ) {
    return greetingReply(context);
  }

  if (["thank", "thanks", "thx"].some((term) => lower.includes(term))) {
    return "You're welcome! Ask me anything else about your portfolio or the market.";
  }

  if (/^(bye|goodbye|see you)\b/.test(lower)) {
    return "Happy trading! Remember this is a demo with virtual money.";
  }

  if (
    [
      "what can you do",
      "who are you",
      "help",
      "capabilities",
      "what do you do",
    ].some((term) => lower.includes(term))
  ) {
    return helpReply();
  }

  const mentioned = mentionedStocks(text);

  if (mentioned.length) {
    return stockReply(mentioned, lower, context);
  }

  if (
    ["holding", "holdings", "stocks i own", "what do i own"].some((term) =>
      lower.includes(term)
    )
  ) {
    return holdingsReply(context, lower);
  }

  if (
    ["position", "positions", "open positions", "intraday position"].some(
      (term) => lower.includes(term)
    )
  ) {
    return positionsReply(context);
  }

  if (
    ["order", "orders", "trade history", "transactions", "recent trades"].some(
      (term) => lower.includes(term)
    )
  ) {
    return ordersReply(context);
  }

  if (
    ["fund", "funds", "margin", "cash", "balance", "deposit", "withdraw"].some(
      (term) => lower.includes(term)
    )
  ) {
    return fundsReply(context, lower);
  }

  if (
    ["watchlist", "watch list", "watchlisted"].some((term) =>
      lower.includes(term)
    )
  ) {
    return watchlistReply(context);
  }

  if (
    ["cnc", "mis", "delivery", "intraday", "product type"].some((term) =>
      lower.includes(term)
    )
  ) {
    return productReply();
  }

  if (
    [
      "how do i buy",
      "how to buy",
      "how do i sell",
      "how to sell",
      "place order",
      "place a trade",
      "place an order",
    ].some((term) => lower.includes(term))
  ) {
    return howToTradeReply();
  }

  if (
    [
      "market",
      "nifty",
      "sensex",
      "index",
      "indices",
      "gainer",
      "loser",
      "mover",
      "sector",
      "it stocks",
      "banking stocks",
    ].some((term) => lower.includes(term))
  ) {
    return marketReply(text, lower, context);
  }

  if (
    [
      "best",
      "worst",
      "top performer",
      "biggest winner",
      "biggest loser",
      "weakest",
    ].some((term) => lower.includes(term))
  ) {
    return bestWorstReply(context, lower);
  }

  if (
    [
      "portfolio",
      "net worth",
      "overall",
      "performance",
      "performing",
      "p&l",
      "profit",
      "loss",
      "how am i doing",
      "summary",
      "account",
    ].some((term) => lower.includes(term))
  ) {
    return portfolioReply(context);
  }

  if (
    ["risk", "diversif", "advice", "suggest", "allocate", "concentration"].some(
      (term) => lower.includes(term)
    )
  ) {
    return riskReply(context);
  }

  return fallbackReply();
}

async function generateReply({ messages, context }) {
  const lastUserMessage = [...messages]
    .reverse()
    .find((message) => message.role === "user");

  try {
    const providerReply = await callProvider(messages, context);

    if (providerReply) {
      return { reply: providerReply, source: "ai" };
    }
  } catch (error) {
    console.warn("AI provider unavailable, using local coach:", error.message);
  }

  return {
    reply: localReply(lastUserMessage?.content, context),
    source: "local",
  };
}

module.exports = {
  buildContext,
  generateReply,
  localReply,
  buildSystemPrompt,
};
