const sesijaMetrike = [];

export const dodajMetrikeUSesiju = ({ singleRPC, singleREST, scalabilityRPC, scalabilityREST }) => {
  // SINGLE DIO
  const singleAreEqual =
    singleRPC.name === singleREST.name &&
    singleRPC.name !== "-" &&
    singleREST.name !== "-";

  if (singleAreEqual) {
    const singleZapis = {
      type: "single",
      rpc: singleRPC,
      rest: singleREST,
    };

    const zadnjiSingle = [...sesijaMetrike].reverse().find(m => m.type === "single");
    if (!zadnjiSingle || JSON.stringify(zadnjiSingle) !== JSON.stringify(singleZapis)) {
      sesijaMetrike.push(singleZapis);
    }
  }

  // SCALABILITY DIO
  const scalabilityAreEqual =
    scalabilityRPC.name === scalabilityREST.name &&
    scalabilityRPC.name !== "-" &&
    scalabilityREST.name !== "-";

  if (scalabilityAreEqual) {
    const scalabilityZapis = {
      type: "scalability",
      rpc: scalabilityRPC,
      rest: scalabilityREST,
    };

    const zadnjiScalability = [...sesijaMetrike].reverse().find(m => m.type === "scalability");
    if (!zadnjiScalability || JSON.stringify(zadnjiScalability) !== JSON.stringify(scalabilityZapis)) {
      sesijaMetrike.push(scalabilityZapis);
    }
  }

};

export const downloadCSV = () => {
  if (sesijaMetrike.length === 0) return;

  const rows = [];

  sesijaMetrike.forEach((m) => {
    if (m.type === "single") {
      rows.push([
        "single",
        m.rpc.name || m.rest.name || "",
        m.rpc.latency || "",
        m.rpc.responseSize || "",
        m.rpc.success || "",
        m.rpc.callCount || "",
        m.rest.latency || "",
        m.rest.responseSize || "",
        m.rest.success || "",
        m.rest.callCount || "",
        "", "", "", "", "", "", "", "", "", "", "", ""
      ].join(","));
    } else if (m.type === "scalability") {
      rows.push([
        "scalability",
        m.rpc.name || m.rest.name || "",
        "", "", "", "", "", "", "", "",
        m.rpc.minLatency || "",
        m.rpc.maxLatency || "",
        m.rpc.avgLatency || "",
        m.rpc.successRate || "",
        m.rpc.totalCalls || "",
        m.rpc.successfulCalls || "",
        m.rest.minLatency || "",
        m.rest.maxLatency || "",
        m.rest.avgLatency || "",
        m.rest.successRate || "",
        m.rest.totalCalls || "",
        m.rest.successfulCalls || ""
      ].join(","));
    }
  });

  const header = [
    "type",
    "name",
    "latencyRPC",
    "responseSizeRPC",
    "successRPC",
    "callCountRPC",
    "latencyREST",
    "responseSizeREST",
    "successREST",
    "callCountREST",
    "minLatencyRPC",
    "maxLatencyRPC",
    "avgLatencyRPC",
    "successRateRPC",
    "totalCallsRPC",
    "successfulCallsRPC",
    "minLatencyREST",
    "maxLatencyREST",
    "avgLatencyREST",
    "successRateREST",
    "totalCallsREST",
    "successfulCallsREST"
  ].join(",");

  const csvContent = "\uFEFF" + [header, ...rows].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "metrike.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
