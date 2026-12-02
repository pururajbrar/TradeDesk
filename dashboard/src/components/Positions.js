import React, { useContext, useEffect, useState } from "react";

import api, { getErrorMessage } from "../api";
import { formatMoney } from "../utils/format";
import { useData } from "./DataContext";
import GeneralContext from "./GeneralContext";

const Positions = () => {
  const { refreshKey } = useData();
  const { openSellWindow } = useContext(GeneralContext);
  const [positions, setPositions] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    api
      .get("/allPositions")
      .then(({ data }) => {
        if (active) {
          setPositions(data);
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

  const totalPnl = positions.reduce(
    (total, stock) => total + (stock.price - stock.avg) * stock.qty,
    0
  );

  return (
    <>
      <h3 className="title">Positions ({positions.length})</h3>

      {error && <div className="page-error">{error}</div>}

      {loading ? (
        <div className="page-loader">Loading positions...</div>
      ) : positions.length === 0 ? (
        <div className="empty-state">
          <p>You do not have any open positions.</p>
          <span>Intraday and delivery positions will appear here.</span>
        </div>
      ) : (
        <>
          <div className="order-table">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Instrument</th>
                  <th>Qty.</th>
                  <th>Avg.</th>
                  <th>LTP</th>
                  <th>P&amp;L</th>
                  <th>Chg.</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((stock) => {
                  const curValue = stock.price * stock.qty;
                  const stockPnl = curValue - stock.avg * stock.qty;
                  const profClass = stockPnl >= 0 ? "profit" : "loss";
                  const dayClass = stock.isLoss ? "loss" : "profit";

                  return (
                    <tr key={stock._id || stock.name}>
                      <td>{stock.product}</td>
                      <td>{stock.name}</td>
                      <td>{stock.qty}</td>
                      <td>{stock.avg.toFixed(2)}</td>
                      <td>{stock.price.toFixed(2)}</td>
                      <td className={profClass}>{stockPnl.toFixed(2)}</td>
                      <td className={dayClass}>{stock.day}</td>
                      <td>
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() =>
                            openSellWindow(
                              stock.name,
                              stock.price,
                              stock.product || "MIS"
                            )
                          }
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
              <h5>{positions.length}</h5>
              <p>Open positions</p>
            </div>
            <div className="col">
              <h5 className={totalPnl >= 0 ? "profit" : "loss"}>
                {formatMoney(totalPnl)}
              </h5>
              <p>Total P&amp;L</p>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Positions;
