import React, { useContext, useEffect, useState } from "react";
import { Tooltip, Grow } from "@mui/material";
import {
  BarChartOutlined,
  Close,
  KeyboardArrowDown,
  KeyboardArrowUp,
} from "@mui/icons-material";

import api, { getErrorMessage } from "../api";
import { useData } from "./DataContext";
import GeneralContext from "./GeneralContext";
import { DoughnutChart } from "./DoughnoutChart";

const COLORS = [
  "rgba(77, 14, 18, 0.85)",
  "rgba(165, 188, 214, 0.9)",
  "rgba(74, 46, 39, 0.8)",
  "rgba(35, 24, 21, 0.82)",
  "rgba(245, 239, 198, 0.95)",
  "rgba(122, 92, 83, 0.8)",
  "rgba(74, 110, 150, 0.88)",
  "rgba(109, 42, 46, 0.85)",
];

const WatchList = () => {
  const { refreshKey, refresh } = useData();
  const [stocks, setStocks] = useState([]);
  const [market, setMarket] = useState([]);
  const [search, setSearch] = useState("");
  const [addName, setAddName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.all([api.get("/watchlist"), api.get("/market")])
      .then(([watchlistResponse, marketResponse]) => {
        if (!active) return;
        setStocks(watchlistResponse.data);
        setMarket(marketResponse.data.stocks || []);
        setError("");
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const filteredStocks = stocks.filter((stock) =>
    stock.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const availableStocks = market.filter(
    (stock) => !stocks.some((item) => item.name === stock.name)
  );

  const handleAddStock = async (event) => {
    event.preventDefault();

    if (!addName) return;

    try {
      await api.post("/watchlist", { name: addName });
      setAddName("");
      setError("");
      refresh();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleRemoveStock = async (name) => {
    try {
      await api.delete(`/watchlist/${encodeURIComponent(name)}`);
      setError("");
      refresh();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const chartData = {
    labels: stocks.map((stock) => stock.name),
    datasets: [
      {
        label: "Price",
        data: stocks.map((stock) => stock.price),
        backgroundColor: stocks.map(
          (_stock, index) => COLORS[index % COLORS.length]
        ),
        borderColor: "#FFFFFF",
        borderWidth: 2,
      },
    ],
  };

  return (
    <div className="watchlist-container">
      <div className="search-container">
        <input
          type="text"
          name="search"
          id="search"
          placeholder="Search eg: infy, bse, nifty, gold"
          className="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <span className="counts"> {stocks.length} / 50</span>
      </div>

      <form className="add-stock" onSubmit={handleAddStock}>
        <select
          value={addName}
          onChange={(event) => setAddName(event.target.value)}
          aria-label="Add stock to watchlist"
        >
          <option value="">Add a stock...</option>
          {availableStocks.map((stock) => (
            <option value={stock.name} key={stock.name}>
              {stock.name}
            </option>
          ))}
        </select>
        <button type="submit" disabled={!addName}>
          Add
        </button>
      </form>

      {error && <p className="watchlist-error">{error}</p>}

      {loading ? (
        <p className="watchlist-empty">Loading watchlist...</p>
      ) : filteredStocks.length === 0 ? (
        <p className="watchlist-empty">
          {stocks.length === 0
            ? "Your watchlist is empty. Add a stock above."
            : "No stocks match your search."}
        </p>
      ) : (
        <ul className="list">
          {filteredStocks.map((stock) => (
            <WatchListItem
              stock={stock}
              key={stock.name}
              onRemove={handleRemoveStock}
            />
          ))}
        </ul>
      )}

      {stocks.length > 0 && <DoughnutChart data={chartData} />}
    </div>
  );
};

export default WatchList;

const WatchListItem = ({ stock, onRemove }) => {
  const [showWatchlistActions, setShowWatchlistActions] = useState(false);
  const generalContext = useContext(GeneralContext);

  return (
    <li
      onMouseEnter={() => setShowWatchlistActions(true)}
      onMouseLeave={() => setShowWatchlistActions(false)}
    >
      <div className="item">
        <p className={stock.isDown ? "down" : "up"}>{stock.name}</p>
        <div className="item-info">
          <span className={stock.isDown ? "down" : "up"}>{stock.percent}</span>
          {stock.isDown ? (
            <KeyboardArrowDown className="down" />
          ) : (
            <KeyboardArrowUp className="up" />
          )}
          <span className={stock.isDown ? "down" : "up"}>
            {Number(stock.price).toFixed(2)}
          </span>
        </div>
      </div>

      {showWatchlistActions && (
        <span className="actions">
          <Tooltip title="Buy" placement="top" arrow TransitionComponent={Grow}>
            <button
              className="buy"
              onClick={() => generalContext.openBuyWindow(stock.name, stock.price)}
            >
              Buy
            </button>
          </Tooltip>
          <Tooltip title="Sell" placement="top" arrow TransitionComponent={Grow}>
            <button
              className="sell"
              onClick={() =>
                generalContext.openSellWindow(stock.name, stock.price)
              }
            >
              Sell
            </button>
          </Tooltip>
          <Tooltip
            title="Analytics"
            placement="top"
            arrow
            TransitionComponent={Grow}
          >
            <button className="action" type="button">
              <BarChartOutlined className="icon" />
            </button>
          </Tooltip>
          <Tooltip
            title="Remove from watchlist"
            placement="top"
            arrow
            TransitionComponent={Grow}
          >
            <button
              className="action remove"
              type="button"
              onClick={() => onRemove(stock.name)}
            >
              <Close className="icon" />
            </button>
          </Tooltip>
        </span>
      )}
    </li>
  );
};
