import { supabase } from '../../supabaseClient';
import { useApiWrapper } from '../../metrike/apiWrapper';

// DOHVACANJE SVIH ILI PRETRAZIVANJE FILTRIRANIH TIMOVA 
export const useDohvatiTimove = () => {
  const { wrapApiCall } = useApiWrapper();

  const dohvatiTimove = async (kljucnaRijec = '') => {
    return await wrapApiCall(
      () => supabase.rpc('dohvati_timove', { p_kljucna_rijec: kljucnaRijec || '' }),
      'rpc',
      'singleCall',
      'Dohvat svih ili pretraživanje filtriranih timova'
    );
  };

  return { dohvatiTimove };
};

// DOHVACANJE STATISTIKE TIMA
export const useDohvatiStatistikuTima = () => {
  const { wrapApiCall } = useApiWrapper();

  const dohvatiStatistikuTima = async (timId) => {
    const data = await wrapApiCall(
      () => supabase.rpc('dohvati_statistiku_tima', { p_tim_id: timId }),
      'rpc',
      'singleCall',
      'Dohvat statistike tima'
    );
    return data[0];
  };

  return { dohvatiStatistikuTima };
};

// DOHVACANJE UTAKMICA TIMA
export const useDohvatiUtakmiceTima = () => {
  const { wrapApiCall } = useApiWrapper();

  const dohvatiUtakmiceTima = async (timId) => {
    return await wrapApiCall(
      () => supabase.rpc('dohvati_utakmice_tima', { p_tim_id: timId }),
      'rpc',
      'singleCall',
      'Dohvat utakmica tima'
    );
  };

  return { dohvatiUtakmiceTima };
};



