import { useContext } from 'react';
import MetricsContext from '../MetricsContext';
import { getCallMapping } from "./utils";

export const useApiWrapper = () => {
    const { updateSingleCallMetrics, updateScalabilityMetrics } = useContext(MetricsContext);

    const wrapApiCall = async (fn, mode, testType = 'singleCall', name = '') => {
        let data;

        if (testType === 'singleCall') {
            const latencyStart = performance.now();
            let latency;
            let responseSize = 0;
            let success = false;
            let callCount;

            try {

                const response = await fn();
                latency = performance.now() - latencyStart;
                data = response.data;

                let contentLength = response.headers?.['content-length'];
                responseSize = contentLength ? parseInt(contentLength) : "response.headers['content-length'] nije dostupan";


                if (mode === 'rest') {
                    success = response.status >= 200 && response.status < 300 ? 'uspjeh' : 'neuspijeh';
                } else if (mode === 'rpc') {
                    success = !response.error ? 'uspjeh' : 'neuspijeh';
                }

                callCount = getCallMapping(mode, name);


                const metricData = { latency, responseSize, success, callCount, name };
                updateSingleCallMetrics(mode, metricData);

            } catch (e) {
                latency = performance.now() - latencyStart;

                const metricData = { latency, responseSize, success, callCount, name };

                updateSingleCallMetrics(mode, metricData);

                console.error('API call failed:', e);
                throw e;
            }
        }

        return data;

    };

    const runScalabilityTest = async ({ restFn, rpcFn, name = '', repetitions = 50 }) => {

        const runForMode = async (mode, fn) => {
            const promises = [];
            for (let i = 0; i < repetitions; i++) {
                const latencyStart = performance.now();
                const p = fn()
                    .then(response => {
                        const latency = performance.now() - latencyStart;
                        return { latency, success: mode === 'rest' ? (response.status >= 200 && response.status < 300) : !response.error };
                    })
                    .catch(() => {
                        const latency = performance.now() - latencyStart;
                        return { latency, success: false };
                    });
                promises.push(p);
            }

            const resultsArray = await Promise.all(promises);

            const totalLatency = resultsArray.reduce((sum, r) => sum + r.latency, 0);
            const totalCalls = resultsArray.length;
            const successfulCalls = resultsArray.filter(r => r.success).length;
            const minLatency = Math.min(...resultsArray.map(r => r.latency));
            const maxLatency = Math.max(...resultsArray.map(r => r.latency));
            const avgLatency = totalLatency / totalCalls;
            const successRate = successfulCalls / totalCalls;

            updateScalabilityMetrics(mode, {
                minLatency,
                maxLatency,
                avgLatency,
                successRate,
                totalCalls,
                successfulCalls,
                name,
            });
        };


        await Promise.all([
            runForMode('rest', restFn),
            runForMode('rpc', rpcFn),
        ]);

    };

    return { wrapApiCall, runScalabilityTest };


};

