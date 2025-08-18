import React, { createContext, useState } from "react";

const ApiModeContext = createContext(null);

export const ApiModeProvider = ({ children }) => {
  const [apiMode, setApiMode] = useState("rpc");

  const toggleApiMode = () => {
    setApiMode((prev) => (prev === "rest" ? "rpc" : "rest"));
    console.log("apiMode", apiMode);
  };

  return (
    <ApiModeContext.Provider value={{ apiMode, toggleApiMode }}>
      {children}
    </ApiModeContext.Provider>
  );
};

export default ApiModeContext;

