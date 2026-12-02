import React from "react";

import AiHelper from "./AiHelper";
import Dashboard from "./Dashboard";
import TopBar from "./TopBar";
import { GeneralContextProvider } from "./GeneralContext";

const Home = () => {
  return (
    <GeneralContextProvider>
      <TopBar />
      <Dashboard />
      <AiHelper />
    </GeneralContextProvider>
  );
};

export default Home;
