import React, { useEffect, useState } from "react";

import api, { getErrorMessage } from "../api";
import { formatMoney } from "../utils/format";
import { useData } from "./DataContext";

const Funds = () => {
  const { refreshKey, refresh } = useData();
  const [funds, setFunds] = useState(null);
  const [formMode, setFormMode] = useState(null);
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);

    api
      .get("/funds")
      .then(({ data }) => {
        if (active) {
          setFunds(data);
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

  const openForm = (mode) => {
    setFormMode(mode);
    setAmount("");
    setMessage("");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const { data } = await api.post(`/funds/${formMode}`, {
        amount: Number(amount),
      });
      setFunds(data.funds);
      setMessage(data.message);
      setAmount("");
      setFormMode(null);
      refresh();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="page-loader">Loading funds...</div>;
  }

  return (
    <>
      <div className="funds">
        <p>Instant, zero-cost fund transfers with UPI</p>
        <button
          type="button"
          className="btn btn-green"
          onClick={() => openForm("deposit")}
        >
          Add funds
        </button>
        <button
          type="button"
          className="btn btn-blue"
          onClick={() => openForm("withdraw")}
        >
          Withdraw
        </button>
      </div>

      {formMode && (
        <form className="fund-form" onSubmit={handleSubmit}>
          <h4>{formMode === "deposit" ? "Add funds" : "Withdraw funds"}</h4>
          <div className="fund-form-row">
            <input
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Enter amount"
              required
            />
            <button type="submit" className="btn btn-blue" disabled={submitting}>
              {submitting
                ? "Processing..."
                : formMode === "deposit"
                ? "Add"
                : "Withdraw"}
            </button>
            <button
              type="button"
              className="btn btn-grey"
              onClick={() => setFormMode(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {message && <div className="page-success">{message}</div>}
      {error && <div className="page-error">{error}</div>}

      <div className="row">
        <div className="col">
          <span>
            <p>Equity</p>
          </span>

          <div className="table">
            <div className="data">
              <p>Available margin</p>
              <p className="imp colored">{formatMoney(funds?.available)}</p>
            </div>
            <div className="data">
              <p>Used margin</p>
              <p className="imp">{formatMoney(funds?.used)}</p>
            </div>
            <div className="data">
              <p>Available cash</p>
              <p className="imp">{formatMoney(funds?.available)}</p>
            </div>
            <hr />
            <div className="data">
              <p>Opening Balance</p>
              <p>{formatMoney(funds?.openingBalance)}</p>
            </div>
            <div className="data">
              <p>Payin</p>
              <p>{formatMoney(funds?.openingBalance)}</p>
            </div>
            <div className="data">
              <p>SPAN</p>
              <p>0.00</p>
            </div>
            <div className="data">
              <p>Delivery margin</p>
              <p>0.00</p>
            </div>
            <div className="data">
              <p>Exposure</p>
              <p>0.00</p>
            </div>
            <div className="data">
              <p>Options premium</p>
              <p>0.00</p>
            </div>
            <hr />
            <div className="data">
              <p>Collateral (Liquid funds)</p>
              <p>0.00</p>
            </div>
            <div className="data">
              <p>Collateral (Equity)</p>
              <p>0.00</p>
            </div>
            <div className="data">
              <p>Total Collateral</p>
              <p>0.00</p>
            </div>
          </div>
        </div>

        <div className="col">
          <div className="commodity">
            <p>You don't have a commodity account</p>
            <button type="button" className="btn btn-blue">
              Open Account
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Funds;
