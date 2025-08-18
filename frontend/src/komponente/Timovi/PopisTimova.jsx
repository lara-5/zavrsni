import React, { useState, useContext } from 'react';
import Popis from '../Popis';
import PregledTima from './PregledTima';
import ApiModeContext from '../../ApiModeContext';
import { useDohvatiTimove as useDohvatiTimoveRpc } from '../../hookovi/rpc_api/timovi';
import { useDohvatiTimove as useDohvatiTimoveRest } from '../../hookovi/rest_only_api/timovi';
import { useDohvatiTimove as useDohvatiTimoveScalability } from '../../hookovi/skalabilnost/timovi';

const PopisTimova = () => {
  const [timovi, setTimovi] = useState([]);
  const [odabraniTim, setOdabraniTim] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { apiMode } = useContext(ApiModeContext);

  const { dohvatiTimove: dohvatiTimoveRpc } = useDohvatiTimoveRpc();
  const { dohvatiTimove: dohvatiTimoveRest } = useDohvatiTimoveRest();

  const fetchTimovi = async (kljucnaRijec = '') => {
    setLoading(true);
    setError(null);
    try {
      const fetchFunction = apiMode === 'rpc' ? dohvatiTimoveRpc : dohvatiTimoveRest;
      const data = await fetchFunction(kljucnaRijec);
      setTimovi(data);
    } catch (error) {
      console.error('Greška pri dohvaćanju timova:', error);
      setError('Dogodila se greška');
    } finally {
      setLoading(false);
    }
  };

  const { dohvatiTimove: dohvatiTimoveScalability } = useDohvatiTimoveScalability();

  const handleTest = async (kljucnaRijec = '') => { 
    setLoading(true);
    setError(null);
    try {
      await dohvatiTimoveScalability(kljucnaRijec);
    } catch (error) {
      console.error('Greška pri testu timova (skalabilnost):', error);
      setError('Dogodila se greška');
    } finally {
      setLoading(false);
    }
  };

  const handlePregledaj = (id) => {
    const tim = timovi.find((t) => t.id === id);
    setOdabraniTim(tim);
  };

  const handlePretrazi = (vrijednostPretrage) => {
    fetchTimovi(vrijednostPretrage);
  };

  const handleNatrag = () => {
    setOdabraniTim(null);
  };

  if (odabraniTim !== null) {
    return <PregledTima tim={odabraniTim} onNatrag={handleNatrag} />;
  }

  return (
    <Popis
      naslov="Popis timova"
      podaci={loading ? [] : timovi}
      onPregledaj={handlePregledaj}
      placeholder="Pretraži timove"
      onPretrazi={handlePretrazi}
      onDohvati={fetchTimovi}
      onTest={handleTest}
      loading={loading}
      error={error}
    />
  );
};

export default PopisTimova;