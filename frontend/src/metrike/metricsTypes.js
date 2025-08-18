export const metricsStructure = {
  singleCall: {
    latency: "-",
    responseSize: "-",
    callCount: "-",
    success: "-",
    name: "-"
  },
  scalability: {
    minLatency: "-",
    maxLatency: "-",
    avgLatency: "-",
    successRate: "-",
    totalCalls: "-",
    successfulCalls: "-",
    name: "-"
  }
};

export const createSingleCallMetrics = () => ({
  ...metricsStructure.singleCall
});

export const createScalabilityMetrics = () => ({
  ...metricsStructure.scalability
});
