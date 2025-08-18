import React, { useState, useContext } from 'react';
import ApiModeContext from '../../ApiModeContext';
import PopisUtakmica from '../PopisUtakmica';
import { useDohvatiUtakmiceTima as useDohvatiUtakmiceTimaRpc } from '../../hookovi/rpc_api/timovi';
import { useDohvatiUtakmiceTima as useDohvatiUtakmiceTimaRest } from '../../hookovi/rest_only_api/timovi';
import { useDohvatiUtakmiceTima as useDohvatiUtakmiceTimaScalability } from '../../hookovi/skalabilnost/timovi';

const PopisUtakmicaTima = ({ timId }) => {
  const [utakmice, setUtakmice] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { apiMode } = useContext(ApiModeContext);

  const { dohvatiUtakmiceTima: dohvatiUtakmiceTimaRpc } = useDohvatiUtakmiceTimaRpc();
  const { dohvatiUtakmiceTima: dohvatiUtakmiceTimaRest } = useDohvatiUtakmiceTimaRest();

  const fetchUtakmice = async () => {
    if (!timId) return;
    setLoading(true);
    setError(null);
    try {
      const fetchFunc = apiMode === 'rpc' ? dohvatiUtakmiceTimaRpc : dohvatiUtakmiceTimaRest;
      const podaci = await fetchFunc(timId);
      setUtakmice(podaci);
    } catch (err) {
      console.error('Greška pri dohvaćanju utakmica:', err);
      setError('Dogodila se greška');
    } finally {
      setLoading(false);
    }
  };

  const { dohvatiUtakmiceTima: dohvatiUtakmiceTimaScalability } = useDohvatiUtakmiceTimaScalability();

  const testUtakmiceTima = async (timId) => {

    setLoading(true);
    setError(null);
    try {
      await dohvatiUtakmiceTimaScalability(timId);
    } catch (err) {
      console.error('Greška pri dohvaćanju utakmica (skalabilnost):', err);
      setError('Dogodila se greška');
    } finally {
      setLoading(false);
    }
  };

  const handleTest = () => {
    testUtakmiceTima(timId);
  };

  return (
    <div>
      <div className="red">
        <h3>Utakmice tima</h3>
        <div>
          <button onClick={fetchUtakmice}>Dohvati sve</button>
          <button onClick={handleTest}>Test skalabilnosti</button>
        </div>
      </div>
      {loading && <p>Učitavanje...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {!loading && !error && utakmice.length === 0 && <p>Podaci nisu dohvaćeni</p>}
      {!loading && !error && utakmice.length > 0 && <PopisUtakmica utakmice={utakmice} />}
    </div>
  );
};

export default PopisUtakmicaTima;
