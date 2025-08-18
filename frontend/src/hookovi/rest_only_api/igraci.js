import axios from '../../axiosInstance';
import { useApiWrapper } from '../../metrike/apiWrapper';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// DOHVACANJE SVIH ILI PRETRAZIVANJE FILTRIRANIH IGRACA 
export const useDohvatiIgrace = () => {
  const { wrapApiCall } = useApiWrapper();

  const dohvatiIgrace = async (kljucnaRijec = '') => {
    const url = `${API_BASE_URL}/igraci/pretraga`;
    return await wrapApiCall(
      () => axios.get(url, { params: { kljucna_rijec: kljucnaRijec || '' } }),
      'rest',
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
    const url = `${API_BASE_URL}/igraci/osnovna_statistika/${igracId}`;
    return await wrapApiCall(
      () => axios.get(url),
      'rest',
      'singleCall',
      'Dohvat osnovne statistike igrača'
    );
  };

  return { dohvatiOsnovnuStatistiku };
};

// DOHVACANJE NAPREDNE STATISTIKE IGRACA
export const useDohvatiNaprednuStatistiku = () => {
  const { wrapApiCall } = useApiWrapper();

  const dohvatiNaprednuStatistiku = async (igracId) => {
    const url = `${API_BASE_URL}/igraci/napredna_statistika/${igracId}`;
    return await wrapApiCall(
      () => axios.get(url),
      'rest',
      'singleCall',
      'Dohvat napredne statistike igrača'
    );
  };

  return { dohvatiNaprednuStatistiku };
};

// DOHVACANJE UTAKMICA KOJE JE IGRAC ODIGRAO
export const useDohvatiUtakmiceIgraca = () => {
  const { wrapApiCall } = useApiWrapper();

  const dohvatiUtakmiceIgraca = async (igracId) => {
    const url = `${API_BASE_URL}/igraci/utakmice/${igracId}`;
    return await wrapApiCall(
      () => axios.get(url),
      'rest',
      'singleCall',
      'Dohvat utakmica koje je igrač odigrao'
    );
  };

  return { dohvatiUtakmiceIgraca };
};


