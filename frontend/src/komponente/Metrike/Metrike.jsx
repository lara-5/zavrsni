import React, { useState, useContext } from 'react';
import MetricsContext from '../../MetricsContext';
import ApiModeContext from '../../ApiModeContext';
import PrikazSingleMetrika from './PrikazSingleMetrika';
import PrikazScalabilityMetrika from './PrikazScalabilityMetrika';
import { dodajMetrikeUSesiju, downloadCSV} from '../../metrike/spremiMetrike';

const Metrike = () => {
  const [odabrano, setOdabrano] = useState('single')

  const { metrics } = useContext(MetricsContext);
  const { apiMode } = useContext(ApiModeContext);

  // SINGLE CALL METRIKE
  const rpcSingle = metrics.rpc.singleCall;
  const restSingle = metrics.rest.singleCall;

  const nazivi = Object.keys(rpcSingle);

  const areEqual = rpcSingle.name === restSingle.name || rpcSingle.name === "-" || restSingle.name === "-";

  const prikazMetrika = {};
  nazivi.forEach((naziv) => {
    prikazMetrika[naziv] = {
      rpc: areEqual || apiMode === 'rpc' ? rpcSingle[naziv] : "-",
      rest: areEqual || apiMode === 'rest' ? restSingle[naziv] : "-"
    };
  });

  // SCALABILITY METRIKE
  const rpcScalability = metrics.rpc.scalability;
  const restScalability = metrics.rest.scalability;
  const naziviScalability = Object.keys(rpcScalability);

  const prikazScalabilityMetrika = {};
  naziviScalability.forEach((naziv) => {
    prikazScalabilityMetrika[naziv] = {
      rpc: rpcScalability[naziv],
      rest: restScalability[naziv]
    };
  });

  dodajMetrikeUSesiju({
  singleRPC: rpcSingle,
  singleREST: restSingle,
  scalabilityRPC: rpcScalability,
  scalabilityREST: restScalability
});

  return (
    <>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
        <div className="header-izbor">
          <button onClick={() => setOdabrano('single')}>Pojedinačne</button>
          <button onClick={() => setOdabrano('scalability')}>Test skalabilnosti</button>
        </div>
      </div>

      {odabrano === 'single' && <PrikazSingleMetrika metrics={prikazMetrika} />}
      {odabrano === 'scalability' && <PrikazScalabilityMetrika metrics={prikazScalabilityMetrika} />}
      <button style={{ margin: 'auto', marginTop: '1rem' }} onClick={downloadCSV}>Spremi metrike</button>
    </>
  );
};

export default Metrike;
