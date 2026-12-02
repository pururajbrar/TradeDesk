import React, { useContext, useEffect, useState } from "react";

import api, { getErrorMessage } from "../api";
import { formatMoney } from "../utils/format";
import { useData } from "./DataContext";
import GeneralContext from "./GeneralContext";

import "./BuyActionWindow.css";

const OrderWindow = ({
  uid,
  mode = "BUY",
  price: initialPrice = 0,
  product: initialProduct = "CNC",
}) => {
  const { closeOrderWindow } = useContext(GeneralContext);
  const { refresh } = useData();

  const [stockQuantity, setStockQuantity] = useState(1);
  const [stockPrice, setStockPrice] = useState(Number(initialPrice) || 0);
  const [product, setProduct] = useState(initialProduct);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isBuy = mode === "BUY";

  useEffect(() => {
    if (Number(initialPrice) > 0) return undefined;

    let active = true;
    api
      .get(`/market/${encodeURIComponent(uid)}`)
      .then(({ data }) => {
        if (active) setStockPrice(data.price);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [uid, initialPrice]);

  const total = (Number(stockQuantity) || 0) * (Number(stockPrice) || 0);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!Number.isInteger(Number(stockQuantity)) || Number(stockQuantity) <= 0) {
      setError("Quantity must be a positive whole number.");
      return;
    }

    if (!Number(stockPrice) || Number(stockPrice) <= 0) {
      setError("Price must be greater than zero.");
      return;
    }

    setSubmitting(true);

    try {
      await api.post("/newOrder", {
        name: uid,
        qty: Number(stockQuantity),
        price: Number(stockPrice),
        mode,
        product,
      });
      refresh();
      closeOrderWindow();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="container" id="order-window" onSubmit={handleSubmit}>
      <div className={`header ${isBuy ? "header-buy" : "header-sell"}`}>
        <h3>
          {isBuy ? "Buy" : "Sell"} {uid}{" "}
          <span>
            {isBuy ? "BUY" : "SELL"} · {product}
          </span>
        </h3>
        <div className="market-options">
          <label>
            <input
              type="radio"
              name="product"
              value="CNC"
              checked={product === "CNC"}
              onChange={() => setProduct("CNC")}
            />
            Delivery
          </label>
          <label>
            <input
              type="radio"
              name="product"
              value="MIS"
              checked={product === "MIS"}
              onChange={() => setProduct("MIS")}
            />
            Intraday
          </label>
        </div>
      </div>

      <div className="regular-order">
        <div className="inputs">
          <fieldset>
            <legend>Qty.</legend>
            <input
              type="number"
              name="qty"
              id="qty"
              min="1"
              step="1"
              onChange={(event) => setStockQuantity(event.target.value)}
              value={stockQuantity}
            />
          </fieldset>
          <fieldset>
            <legend>Price</legend>
            <input
              type="number"
              name="price"
              id="price"
              step="0.05"
              min="0.05"
              onChange={(event) => setStockPrice(event.target.value)}
              value={stockPrice}
            />
          </fieldset>
        </div>

        {error && <div className="order-error">{error}</div>}

        <div className="order-summary">
          <span>Order value</span>
          <strong>{formatMoney(total)}</strong>
        </div>
      </div>

      <div className="buttons">
        <span>{isBuy ? "Funds required" : "Credit on execution"} {formatMoney(total)}</span>
        <div>
          <button
            type="submit"
            className={`btn ${isBuy ? "btn-blue" : "btn-red"}`}
            disabled={submitting}
          >
            {submitting ? "Placing..." : isBuy ? "Buy" : "Sell"}
          </button>
          <button
            type="button"
            className="btn btn-grey"
            onClick={closeOrderWindow}
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
};

export default OrderWindow;
