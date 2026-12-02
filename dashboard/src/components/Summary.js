import React, { useEffect, useState } from "react";

import api, { getErrorMessage } from "../api";
import { formatMoney, formatSignedPercent } from "../utils/format";
import { useAuth } from "./AuthContext";
import { useData } from "./DataContext";

const Summary = () => {
  const { user } = useAuth();
  const { refreshKey } = useData();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    api
      .get("/summary")
      .then(({ data }) => {
        if (active) {
          setSummary(data);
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

  if (loading) {
    return <div className="page-loader">Loading summary...</div>;
  }

  if (error) {
    return <div className="page-error">{error}</div>;
  }

  const { funds, holdings, positions, orders } = summary;
  const isProfit = holdings.pnl >= 0;

  return (
    <>
      <div className="username">
        <h6>Hi, {user?.name || "Trader"}!</h6>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <p>Equity</p>
        </span>

        <div className="data">
          <div className="first">
            <h3>{formatMoney(funds.available)}</h3>
            <p>Margin available</p>
          </div>
          <hr />

          <div className="second">
            <p>
              Margins used <span>{formatMoney(funds.used)}</span>
            </p>
            <p>
              Opening balance <span>{formatMoney(funds.openingBalance)}</span>
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <p>Holdings ({holdings.count})</p>
        </span>

        <div className="data">
          <div className="first">
            <h3 className={isProfit ? "profit" : "loss"}>
              {formatMoney(holdings.pnl)}{" "}
              <small className={isProfit ? "profit" : "loss"}>
                {formatSignedPercent(holdings.pnlPercent)}
              </small>
            </h3>
            <p>P&amp;L</p>
          </div>
          <hr />

          <div className="second">
            <p>
              Current value <span>{formatMoney(holdings.currentValue)}</span>
            </p>
            <p>
              Investment <span>{formatMoney(holdings.investment)}</span>
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <p>Activity</p>
        </span>

        <div className="data summary-activity">
          <div className="second">
            <p>
              Positions <span>{positions.count}</span>
            </p>
            <p>
              Position P&amp;L <span>{formatMoney(positions.pnl)}</span>
            </p>
            <p>
              Orders placed <span>{orders.count}</span>
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>
    </>
  );
};

export default Summary;
