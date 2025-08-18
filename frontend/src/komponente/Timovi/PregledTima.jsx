import React, { useState, useContext } from 'react';
import PrikazStatistike from '../PrikazStatistike';
import PopisUtakmicaTima from './PopisUtakmicaTima';
import ApiModeContext from '../../ApiModeContext';
import { useDohvatiStatistikuTima as useDohvatiStatistikuTimaRpc } from '../../hookovi/rpc_api/timovi';
import { useDohvatiStatistikuTima as useDohvatiStatistikuTimaRest } from '../../hookovi/rest_only_api/timovi';
import { useDohvatiStatistikuTima as useDohvatiStatistikuTimaScalability } from '../../hookovi/skalabilnost/timovi';

const PregledTima = ({ tim, onNatrag }) => {
  const [statistika, setStatistika] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { apiMode } = useContext(ApiModeContext);

  const { dohvatiStatistikuTima: dohvatiStatistikuRpc } = useDohvatiStatistikuTimaRpc();
  const { dohvatiStatistikuTima: dohvatiStatistikuRest } = useDohvatiStatistikuTimaRest();
  const { dohvatiStatistikuTima: dohvatiStatistikuTimaScalability } = useDohvatiStatistikuTimaScalability();

  const fetchStatistika = async () => {
    if (!tim?.id) return;

    setLoading(true);
    setError(null);
    try {
      const fetchFunc = apiMode === 'rpc' ? dohvatiStatistikuRpc : dohvatiStatistikuRest;
      const data = await fetchFunc(tim.id);
      setStatistika(data);
    } catch (err) {
      console.error('Greška pri dohvaćanju statistike:', err);
      setError('Dogodila se greška');
    } finally {
      setLoading(false);
    }
  };

  const testStatistika = async () => {
    if (!tim?.id) return;

    setLoading(true);
    setError(null);
    try {
      await dohvatiStatistikuTimaScalability(tim.id);
    } catch (err) {
      console.error('Greška pri testu statistike tima (skalabilnost):', err);
      setError('Dogodila se greška');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <button onClick={onNatrag}>← Natrag</button>
      <h3>Pregled tima: {tim.ime}</h3>

      <div className="red">
        <h4>Statistika tima</h4>
        <div>
          <button onClick={fetchStatistika}>Dohvati statistiku</button>
          <button onClick={testStatistika}>Test skalabilnosti</button>
        </div>
      </div>

      {loading && <p>Učitavanje...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {!loading && !error && !statistika && <p>Podaci nisu dohvaćeni</p>}
      {statistika && (
        <PrikazStatistike
          statistike={{
            'Broj pobjeda': statistika.pobjeda,
            'Broj poraza': statistika.poraza,
            'Prosjek ostvarenih poena': Math.round(statistika.pp_ostvareno),
            'Prosjek primljenih poena': Math.round(statistika.pp_primljeno),
          }}
        />
      )}

      <h4>Popis svih utakmica</h4>
      <PopisUtakmicaTima timId={tim.id} />
    </div>
  );
};

export default PregledTima;
