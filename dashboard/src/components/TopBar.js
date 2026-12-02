import React, { useEffect, useState } from "react";

import api from "../api";
import { formatNumber } from "../utils/format";
import Menu from "./Menu";

const FALLBACK_INDICES = [
  { name: "NIFTY 50", points: 0, percent: "0.00%", isDown: false },
  { name: "SENSEX", points: 0, percent: "0.00%", isDown: false },
];

const TopBar = () => {
  const [indices, setIndices] = useState(FALLBACK_INDICES);

  useEffect(() => {
    let active = true;

    api
      .get("/market")
      .then(({ data }) => {
        if (active && data.indices?.length) setIndices(data.indices);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="topbar-container">
      <div className="indices-container">
        {indices.map((index) => (
          <div
            className={index.name.toLowerCase().includes("nifty") ? "nifty" : "sensex"}
            key={index.name}
          >
            <p className="index">{index.name}</p>
            <p className={`index-points ${index.isDown ? "down" : "up"}`}>
              {formatNumber(index.points)}
            </p>
            <p className={`percent ${index.isDown ? "down" : "up"}`}>
              {index.percent}
            </p>
          </div>
        ))}
      </div>

      <Menu />
    </div>
  );
};

export default TopBar;
