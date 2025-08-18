import React, { useState, useContext } from 'react';
import Popis from '../Popis';
import PregledIgraca from './PregledIgraca';
import ApiModeContext from '../../ApiModeContext';
import { useDohvatiIgrace as useDohvatiIgraceRpc } from '../../hookovi/rpc_api/igraci';
import { useDohvatiIgrace as useDohvatiIgraceRest } from '../../hookovi/rest_only_api/igraci';
import { useDohvatiIgrace as useDohvatiIgraceScalability } from '../../hookovi/skalabilnost/igraci';

const PopisIgraca = () => {
  const [igraci, setIgraci] = useState([]);
  const [odabraniIgrac, setOdabraniIgrac] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { apiMode } = useContext(ApiModeContext);

  const { dohvatiIgrace: dohvatiIgraceRpc } = useDohvatiIgraceRpc();
  const { dohvatiIgrace: dohvatiIgraceRest } = useDohvatiIgraceRest();

  const fetchIgraci = async (kljucnaRijec = '') => {
    setLoading(true);
    setError(null);
    try {
      const fetchFunction = apiMode === 'rpc' ? dohvatiIgraceRpc : dohvatiIgraceRest; 
      const data = await fetchFunction(kljucnaRijec);
      setIgraci(data);
    } catch (error) {
      console.error('Greška pri dohvaćanju igrača:', error);
      setError('Dogodila se greška');
    } finally {
      setLoading(false);
    }
  };

  const { dohvatiIgrace: dohvatiIgraceScalability } = useDohvatiIgraceScalability();

    const testIgraci = async (kljucnaRijec = '') => {
    setLoading(true);
    setError(null);
    try {
      await dohvatiIgraceScalability(kljucnaRijec);
    } catch (error) {
      console.error('Greška pri dohvaćanju igrača:', error);
      setError('Dogodila se greška');
    } finally {
      setLoading(false);
    }
  };

  const handlePregledaj = (id) => {
    const igrac = igraci.find(i => i.id === id);
    setOdabraniIgrac(igrac);
  };

  const handleNatrag = () => {
    setOdabraniIgrac(null);
  };

  const handlePretrazi = (vrijednostPretrage) => {
    fetchIgraci(vrijednostPretrage);
  };

  const handleTest = () => {
    testIgraci();
  }

  if (odabraniIgrac !== null) {
    return <PregledIgraca igrac={odabraniIgrac} onNatrag={handleNatrag} />;
  }

  return (
    <Popis
      naslov="Popis igrača"
      podaci={loading ? [] : igraci}
      onPregledaj={handlePregledaj}
      placeholder="Pretraži igrače"
      onPretrazi={handlePretrazi}
      onDohvati={fetchIgraci}
      onTest={handleTest}
      loading={loading}
      error={error}
    />
  );
};

export default PopisIgraca;