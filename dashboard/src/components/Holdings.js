import React, { useContext, useEffect, useState } from "react";

import api, { getErrorMessage } from "../api";
import { formatMoney, formatSignedPercent } from "../utils/format";
import { useData } from "./DataContext";
import GeneralContext from "./GeneralContext";
import { VerticalGraph } from "./VerticalGraph";

const Holdings = () => {
  const { refreshKey } = useData();
  const { openSellWindow } = useContext(GeneralContext);
  const [allHoldings, setAllHoldings] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    api
      .get("/allHoldings")
      .then(({ data }) => {
        if (active) {
          setAllHoldings(data);
          setError("");
        }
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

  const totals = allHoldings.reduce(
    (result, stock) => {
      result.investment += stock.avg * stock.qty;
      result.currentValue += stock.price * stock.qty;
      return result;
    },
    { investment: 0, currentValue: 0 }
  );

  const pnl = totals.currentValue - totals.investment;
  const pnlPercent = totals.investment
    ? (pnl / totals.investment) * 100
    : 0;
  const isProfit = pnl >= 0;

  const labels = allHoldings.map((stock) => stock.name);
  const data = {
    labels,
    datasets: [
      {
        label: "Stock Price",
        data: allHoldings.map((stock) => stock.price),
        backgroundColor: "rgba(165, 188, 214, 0.85)",
        borderColor: "#4A6E96",
        borderWidth: 1,
      },
    ],
  };

  return (
    <>
      <h3 className="title">Holdings ({allHoldings.length})</h3>

      {error && <div className="page-error">{error}</div>}

      {loading ? (
        <div className="page-loader">Loading holdings...</div>
      ) : allHoldings.length === 0 ? (
        <div className="empty-state">
          <p>You do not have any holdings yet.</p>
          <span>Buy a stock from your watchlist to get started.</span>
        </div>
      ) : (
        <>
          <div className="order-table">
            <table>
              <thead>
                <tr>
                  <th>Instrument</th>
                  <th>Qty.</th>
                  <th>Avg. cost</th>
                  <th>LTP</th>
                  <th>Cur. val</th>
                  <th>P&amp;L</th>
                  <th>Net chg.</th>
                  <th>Day chg.</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {allHoldings.map((stock) => {
                  const curValue = stock.price * stock.qty;
                  const stockPnl = curValue - stock.avg * stock.qty;
                  const profClass = stockPnl >= 0 ? "profit" : "loss";
                  const dayClass = stock.isLoss ? "loss" : "profit";

                  return (
                    <tr key={stock._id || stock.name}>
                      <td>{stock.name}</td>
                      <td>{stock.qty}</td>
                      <td>{stock.avg.toFixed(2)}</td>
                      <td>{stock.price.toFixed(2)}</td>
                      <td>{curValue.toFixed(2)}</td>
                      <td className={profClass}>{stockPnl.toFixed(2)}</td>
                      <td className={profClass}>{stock.net}</td>
                      <td className={dayClass}>{stock.day}</td>
                      <td>
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() => openSellWindow(stock.name, stock.price)}
                        >
                          Sell
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="row">
            <div className="col">
              <h5>{formatMoney(totals.investment)}</h5>
              <p>Total investment</p>
            </div>
            <div className="col">
              <h5>{formatMoney(totals.currentValue)}</h5>
              <p>Current value</p>
            </div>
            <div className="col">
              <h5 className={isProfit ? "profit" : "loss"}>
                {formatMoney(pnl)} ({formatSignedPercent(pnlPercent)})
              </h5>
              <p>P&amp;L</p>
            </div>
          </div>

          <VerticalGraph data={data} />
        </>
      )}
    </>
  );
};

export default Holdings;
