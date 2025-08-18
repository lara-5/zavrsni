import React from 'react';
const format = (value) =>
    value === null || value === undefined || Number.isNaN(value) ? '-' : value;

const PrikazSingleMetrika = ({ metrics }) => {
    return (
        <div>
            <h3>Metrike pojedinačnih poziva</h3>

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
                        <td>Latency (ms)</td>
                        <td>{format(metrics.latency.rpc)}</td>
                        <td>{format(metrics.latency.rest)}</td>
                    </tr>
                    <tr>
                        <td>Response Size (bytes)</td>
                        <td>{format(metrics.responseSize.rpc)}</td>
                        <td>{format(metrics.responseSize.rest)}</td>
                    </tr>
                    <tr>
                        <td>Call Count</td>
                        <td>{format(metrics.callCount.rpc)}</td>
                        <td>{format(metrics.callCount.rest)}</td>
                    </tr>
                    <tr>
                        <td>Success</td>
                        <td>{format(metrics.success.rpc)}</td>
                        <td>{format(metrics.success.rest)}</td>
                    </tr>
                    <tr>
                        <td>Name</td>
                        <td>{format(metrics.name.rpc)}</td>
                        <td>{format(metrics.name.rest)}</td>
                    </tr>
                </tbody>
            </table>

        </div>
    );
};

export default PrikazSingleMetrika;