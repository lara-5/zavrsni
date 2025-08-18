import React, { useState, useContext } from 'react';
import PrikazStatistike from '../PrikazStatistike';
import PopisUtakmicaIgraca from './PopisUtakmicaIgraca';
import ApiModeContext from '../../ApiModeContext';
import { useDohvatiOsnovnuStatistiku as useDohvatiOsnovnuRpc, useDohvatiNaprednuStatistiku as useDohvatiNaprednuRpc } from '../../hookovi/rpc_api/igraci';
import { useDohvatiOsnovnuStatistiku as useDohvatiOsnovnuRest, useDohvatiNaprednuStatistiku as useDohvatiNaprednuRest } from '../../hookovi/rest_only_api/igraci';
import { useDohvatiOsnovnuStatistiku as useDohvatiOsnovnuScalability, useDohvatiNaprednuStatistiku as useDohvatiNaprednuScalability } from '../../hookovi/skalabilnost/igraci';

const PregledIgraca = ({ igrac, onNatrag }) => {
  const [osnovna, setOsnovna] = useState(null);
  const [napredna, setNapredna] = useState(null);
  const [loadingOsnovna, setLoadingOsnovna] = useState(false);
  const [loadingNapredna, setLoadingNapredna] = useState(false);
  const [errorOsnovna, setErrorOsnovna] = useState(null);
  const [errorNapredna, setErrorNapredna] = useState(null);

  const formatPostotak = (value) => {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return '0%';
    }
    return `${(value * 100).toFixed(2)}%`;
  };

  const { apiMode } = useContext(ApiModeContext);

  const { dohvatiOsnovnuStatistiku: dohvatiOsnovnuRpc } = useDohvatiOsnovnuRpc();
  const { dohvatiNaprednuStatistiku: dohvatiNaprednuRpc } = useDohvatiNaprednuRpc();
  const { dohvatiOsnovnuStatistiku: dohvatiOsnovnuRest } = useDohvatiOsnovnuRest();
  const { dohvatiNaprednuStatistiku: dohvatiNaprednuRest } = useDohvatiNaprednuRest();

  const { dohvatiOsnovnuStatistiku: dohvatiOsnovnuScalability } = useDohvatiOsnovnuScalability();
  const { dohvatiNaprednuStatistiku: dohvatiNaprednuScalability } = useDohvatiNaprednuScalability();

  const fetchOsnovna = async () => {
    setLoadingOsnovna(true);
    setErrorOsnovna(null);
    try {
      const fetchFunc = apiMode === 'rpc' ? dohvatiOsnovnuRpc : dohvatiOsnovnuRest;
      const data = await fetchFunc(igrac.id);
      setOsnovna(data);
    } catch (err) {
      console.error('Greška pri dohvaćanju osnovne statistike:', err);
      setErrorOsnovna('Dogodila se greška');
    } finally {
      setLoadingOsnovna(false);
    }
  };

  const fetchNapredna = async () => {
    setLoadingNapredna(true);
    setErrorNapredna(null);
    try {
      const fetchFunc = apiMode === 'rpc' ? dohvatiNaprednuRpc : dohvatiNaprednuRest;
      const data = await fetchFunc(igrac.id);
      setNapredna(data);
    } catch (err) {
      console.error('Greška pri dohvaćanju napredne statistike:', err);
      setErrorNapredna('Dogodila se greška');
    } finally {
      setLoadingNapredna(false);
    }
  };

  const testOsnovna = async () => {
    setLoadingOsnovna(true);
    setErrorOsnovna(null);
    try {
      await dohvatiOsnovnuScalability(igrac.id);
    } catch (err) {
      console.error('Greška pri testu osnovne statistike (skalabilnost):', err);
      setErrorOsnovna('Dogodila se greška');
    } finally {
      setLoadingOsnovna(false);
    }
  };

  const testNapredna = async () => {
    setLoadingNapredna(true);
    setErrorNapredna(null);
    try {
      await dohvatiNaprednuScalability(igrac.id);
    } catch (err) {
      console.error('Greška pri testu napredne statistike (skalabilnost):', err);
      setErrorNapredna('Dogodila se greška');
    } finally {
      setLoadingNapredna(false);
    }
  };

  const osnovnaStatistika = osnovna && {
    Poeni: osnovna.poeni_po_utakmici?.toFixed(1) ?? 'N/A',
    Asistencije: osnovna.asistencije_po_utakmici?.toFixed(1) ?? 'N/A',
    'Izgubljene lopte': osnovna.izgubljene_lopte_po_utakmici?.toFixed(1) ?? 'N/A',
    Blokade: osnovna.blokade_po_utakmici?.toFixed(1) ?? 'N/A',
    'Postotak šuta iz igre': formatPostotak(osnovna.postotak_suta_iz_igre),
    'Postotak slobodnih bacanja': formatPostotak(osnovna.postotak_slobodna_bacanja),
    'Postotak šuta za 3': formatPostotak(osnovna.postotak_sut_za_3),
  };

  const naprednaStatistika = napredna && {
    Efektivnost: napredna.efektivnost?.toFixed(1) ?? 'N/A',
    'Pravi postotak šuta': formatPostotak(napredna.ts_postotak),
    'Postotak izgubljenih lopti': formatPostotak(napredna.postotak_izgubljenih_lopti),
    Iskoristivost: napredna.iskoristivost,
  };

  return (
    <div className="card">
      <button onClick={onNatrag}>← Natrag</button>
      <h3>Pregled igrača: {igrac.ime} {igrac.prezime}</h3>

      <div className="red">
        <h4>Osnovna statistika</h4>
        <div>
          <button onClick={fetchOsnovna} >Dohvati osnovnu</button>
          <button onClick={testOsnovna} disabled={loadingOsnovna}>Test skalabilnosti</button>
        </div>
      </div>
      {loadingOsnovna && <p>Učitavanje...</p>}
      {errorOsnovna && <p style={{ color: 'red' }}>{errorOsnovna}</p>}
      {!loadingOsnovna && !errorOsnovna && !osnovna && <p>Podaci nisu dohvaćeni</p>}
      {osnovnaStatistika && <PrikazStatistike statistike={osnovnaStatistika} />}

      <div className="red">
        <h4>Napredna statistika</h4>
        <div>
          <button onClick={fetchNapredna}>Dohvati naprednu</button>
          <button onClick={testNapredna}>Test skalabilnosti</button>
        </div>
      </div>
      {loadingNapredna && <p>Učitavanje...</p>}
      {errorNapredna && <p style={{ color: 'red' }}>{errorNapredna}</p>}
      {!loadingNapredna && !errorNapredna && !napredna && <p>Podaci nisu dohvaćeni</p>}
      {naprednaStatistika && <PrikazStatistike statistike={naprednaStatistika} />}

      <h4>Popis utakmica</h4>
      <PopisUtakmicaIgraca igracId={igrac.id} />
    </div>
  );
};

export default PregledIgraca;
