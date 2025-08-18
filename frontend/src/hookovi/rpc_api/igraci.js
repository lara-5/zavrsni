import { supabase } from '../../supabaseClient';
import { useApiWrapper } from '../../metrike/apiWrapper';

// DOHVACANJE SVIH ILI PRETRAZIVANJE FILTRIRANIH IGRACA 
export const useDohvatiIgrace = () => {
  const { wrapApiCall } = useApiWrapper();

  const dohvatiIgrace = async (kljucnaRijec = '') => {
    return await wrapApiCall(
      () => supabase.rpc('dohvati_igrace', { p_kljucna_rijec: kljucnaRijec || '' }),
      'rpc',
      'singleCall',
      'Dohvat svih ili pretraživanje filtriranih igrača'
    );
  };

  return { dohvatiIgrace };
};

// DOHVACANJE OSNOVNE STATISTIKE IGRACA
export const useDohvatiOsnovnuStatistiku = () => {
  const { wrapApiCall } = useApiWrapper();

  const dohvatiOsnovnuStatistiku = async (igracId) => {
    const data = await wrapApiCall(
      () => supabase.rpc('dohvati_osnovnu_statistiku_igraca', { p_igrac_id: igracId }),
      'rpc',
      'singleCall',
      'Dohvat osnovne statistike igrača'
    );
    return data[0];
  };

  return { dohvatiOsnovnuStatistiku };
};

// DOHVACANJE NAPREDNE STATISTIKE IGRACA
export const useDohvatiNaprednuStatistiku = () => {
  const { wrapApiCall } = useApiWrapper();

  const dohvatiNaprednuStatistiku = async (igracId) => {
    const data = await wrapApiCall(
      () => supabase.rpc('dohvati_naprednu_statistiku_igraca', { p_igrac_id: igracId }),
      'rpc',
      'singleCall',
      'Dohvat napredne statistike igrača'
    );
    return data[0];
  };

  return { dohvatiNaprednuStatistiku };
};

// DOHVACANJE UTAKMICA KOJE JE IGRAC ODIGRAO
export const useDohvatiUtakmiceIgraca = () => {
  const { wrapApiCall } = useApiWrapper();

  const dohvatiUtakmiceIgraca = async (igracId) => {
    return await wrapApiCall(
      () => supabase.rpc('dohvati_utakmice_igraca', { p_igrac_id: igracId }),
      'rpc',
      'singleCall',
      'Dohvat utakmica koje je igrač odigrao'
    );
  };

  return { dohvatiUtakmiceIgraca };
};