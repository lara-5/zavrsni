import React, { useContext } from "react";
import ApiModeContext from "../ApiModeContext";
import SliderButton from "./SliderButton"; 

export default function ApiSelect() {
  const { apiMode, toggleApiMode } = useContext(ApiModeContext);

  return (
    <div style={{backgroundColor: "white", borderRadius: "8px", boxShadow:" 0 2px 6px rgba(0, 0, 0, 0.08)", display: "flex", flexDirection: "row", padding: "1rem", gap: "1rem", justifyContent: "center", alignItems: "center"}}>
      <span>RPC</span>
      <SliderButton>
        <input
          type="checkbox"
          checked={apiMode === "rest"}
          onChange={toggleApiMode}
        />
        <span className="slider" />
      </SliderButton>
      <span>REST</span>
    </div>
  );
}