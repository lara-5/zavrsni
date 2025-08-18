import React, { createContext, useState, useCallback } from 'react';
import {createSingleCallMetrics, createScalabilityMetrics} from './metrike/metricsTypes';

const initialMetrics = {
  rest: {
    singleCall: createSingleCallMetrics(),
    scalability: createScalabilityMetrics()
  },
  rpc: {
    singleCall: createSingleCallMetrics(),
    scalability: createScalabilityMetrics()
  }
};

const MetricsContext = createContext();

export const MetricsProvider = ({ children }) => {
  const [metrics, setMetrics] = useState(initialMetrics);

  const resetMetrics = useCallback((mode, type) => {
    setMetrics((prev) => ({
      ...prev,
      [mode]: {
        ...prev[mode],
        [type]:
          type === 'singleCall'
            ? createSingleCallMetrics()
            : createScalabilityMetrics()
      }
    }));
  }, []);

  const updateSingleCallMetrics = useCallback((mode, data) => {
    setMetrics((prev) => {
      const updated = { ...prev[mode].singleCall };
      updated.latency = data.latency;
      updated.responseSize = data.responseSize;
      updated.callCount = data.callCount;
      updated.success = data.success;
      updated.name = data.name;

      return {
        ...prev,
        [mode]: {
          ...prev[mode],
          singleCall: updated
        }
      };
    });
  }, []);

  const updateScalabilityMetrics = useCallback((mode, data) => {
    setMetrics((prev) => {
        const updated = {
            ...prev[mode].scalability,
            minLatency: data.minLatency,
            maxLatency: data.maxLatency,
            avgLatency: data.avgLatency,
            successRate: data.successRate,
            totalCalls: data.totalCalls,
            successfulCalls: data.successfulCalls,
            name: data.name,
            timestamp: Date.now(),
        };
        console.log('Updateane metrike skalabilnosti za', mode, updated);

        return {
            ...prev,
            [mode]: {
                ...prev[mode],
                scalability: updated,
            },
        };
    });
}, []);


  return (
    <MetricsContext.Provider
      value={{
        metrics,
        updateSingleCallMetrics,
        updateScalabilityMetrics,
        resetMetrics
      }}
    >
      {children}
    </MetricsContext.Provider>
  );
};

export default MetricsContext;