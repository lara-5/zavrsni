import React from 'react';

const PrikazScalabilityMetrika = ({ metrics }) => {
    return (
        <div>
            <h3>Metrike skalabilnosti</h3>

            <table className="statistika-tablica">
                <thead>
                    <tr>
                        <th>Metrika</th>
                        <th>RPC</th>
                        <th>REST</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Naziv</td>
                        <td>{metrics.name.rpc}</td>
                        <td>{metrics.name.rest}</td>
                    </tr>
                    <tr>
                        <td>Minimalna latencija (ms)</td>
                        <td>{metrics.minLatency.rpc}</td>
                        <td>{metrics.minLatency.rest}</td>
                    </tr>
                    <tr>
                        <td>Maksimalna latencija (ms)</td>
                        <td>{metrics.maxLatency.rpc}</td>
                        <td>{metrics.maxLatency.rest}</td>
                    </tr>
                    <tr>
                        <td>Prosječna latencija (ms)</td>
                        <td>{metrics.avgLatency.rpc}</td>
                        <td>{metrics.avgLatency.rest}</td>
                    </tr>
                    <tr>
                        <td>Broj poziva</td>
                        <td>{metrics.totalCalls.rpc}</td>
                        <td>{metrics.totalCalls.rest}</td>
                    </tr>
                    <tr>
                        <td>Broj usješnih poziva</td>
                        <td>{metrics.successfulCalls.rpc}</td>
                        <td>{metrics.successfulCalls.rest}</td>
                    </tr>
                    <tr>
                        <td>Postotak uspješnosti (%)</td>
                        <td>
                            {typeof metrics.successRate.rpc === 'number'
                                ? metrics.successRate.rpc * 100
                                : metrics.successRate.rpc}
                        </td>
                        <td>
                            {typeof metrics.successRate.rest === 'number'
                                ? metrics.successRate.rest * 100
                                : metrics.successRate.rest}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    );
};

export default PrikazScalabilityMetrika;
