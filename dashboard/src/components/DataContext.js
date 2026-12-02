import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

const DataContext = createContext({ refreshKey: 0, refresh: () => {} });

export function DataProvider({ children }) {
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  const value = useMemo(() => ({ refreshKey, refresh }), [refreshKey, refresh]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  return useContext(DataContext);
}

export default DataContext;
