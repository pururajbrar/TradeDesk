import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api, { getErrorMessage } from "../api";
import { formatDateTime, formatMoney } from "../utils/format";
import { useData } from "./DataContext";

const Orders = () => {
  const { refreshKey } = useData();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    api
      .get("/allOrders")
      .then(({ data }) => {
        if (active) {
          setOrders(data);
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
    return <div className="page-loader">Loading orders...</div>;
  }

  if (error) {
    return <div className="page-error">{error}</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="orders">
        <div className="no-orders">
          <p>You haven't placed any orders yet</p>
          <Link to="/" className="btn">
            Get started
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <h3 className="title">Orders ({orders.length})</h3>

      <div className="order-table orders-table">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Instrument</th>
              <th>Type</th>
              <th>Product</th>
              <th>Qty.</th>
              <th>Price</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id}>
                <td>{formatDateTime(order.createdAt)}</td>
                <td>{order.name}</td>
                <td>
                  <span
                    className={`order-type ${
                      order.mode === "BUY" ? "buy-type" : "sell-type"
                    }`}
                  >
                    {order.mode}
                  </span>
                </td>
                <td>{order.product}</td>
                <td>{order.qty}</td>
                <td>{formatMoney(order.price)}</td>
                <td>{formatMoney(order.amount)}</td>
                <td>
                  <span className="status-badge">{order.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default Orders;
