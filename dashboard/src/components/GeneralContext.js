import React, { useState } from "react";

import OrderWindow from "./BuyActionWindow";

const GeneralContext = React.createContext({
  openBuyWindow: (uid, price) => {},
  openSellWindow: (uid, price) => {},
  closeOrderWindow: () => {},
});

export const GeneralContextProvider = ({ children }) => {
  const [orderWindow, setOrderWindow] = useState(null);

  const handleOpenBuyWindow = (uid, price = 0, product = "CNC") => {
    setOrderWindow({ uid, mode: "BUY", price, product });
  };

  const handleOpenSellWindow = (uid, price = 0, product = "CNC") => {
    setOrderWindow({ uid, mode: "SELL", price, product });
  };

  const handleCloseOrderWindow = () => {
    setOrderWindow(null);
  };

  return (
    <GeneralContext.Provider
      value={{
        openBuyWindow: handleOpenBuyWindow,
        openSellWindow: handleOpenSellWindow,
        closeOrderWindow: handleCloseOrderWindow,
      }}
    >
      {children}
      {orderWindow && (
        <OrderWindow
          uid={orderWindow.uid}
          mode={orderWindow.mode}
          price={orderWindow.price}
          product={orderWindow.product}
        />
      )}
    </GeneralContext.Provider>
  );
};

export default GeneralContext;
