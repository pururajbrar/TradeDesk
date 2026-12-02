import React from "react";
import { Link } from "react-router-dom";
import {
  AccountBalance,
  CurrencyExchange,
  Description,
  ShowChart,
} from "@mui/icons-material";

const APPS = [
  {
    title: "Console",
    description: "View orders, holdings, positions and your complete portfolio.",
    icon: <ShowChart />,
    to: "/",
  },
  {
    title: "Funds",
    description: "Add or withdraw virtual funds and track your margins.",
    icon: <AccountBalance />,
    to: "/funds",
  },
  {
    title: "Orders",
    description: "Review every buy and sell order you have placed.",
    icon: <Description />,
    to: "/orders",
  },
  {
    title: "Markets",
    description: "Explore the market watchlist and place new trades.",
    icon: <CurrencyExchange />,
    to: "/",
  },
];

const Apps = () => {
  return (
    <>
      <h3 className="title">Apps</h3>
      <div className="apps-grid">
        {APPS.map((app) => (
          <Link to={app.to} className="app-card" key={app.title}>
            <div className="app-icon">{app.icon}</div>
            <h4>{app.title}</h4>
            <p>{app.description}</p>
          </Link>
        ))}
      </div>
    </>
  );
};

export default Apps;
