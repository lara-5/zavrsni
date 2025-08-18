import axios from '../../axiosInstance';
import { useApiWrapper } from '../../metrike/apiWrapper';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// DOHVACANJE SVIH ILI PRETRAZIVANJE FILTRIRANIH TIMOVA 
export const useDohvatiTimove = () => {
  const { wrapApiCall } = useApiWrapper();
  
  const dohvatiTimove = async (kljucnaRijec = '') => {
    const url = `${import.meta.env.VITE_API_BASE_URL}/timovi/pretraga`;
    return await wrapApiCall(
      () => axios.get(url, { params: { kljucna_rijec: kljucnaRijec || '' } }),
      'rest',
      'singleCall',
      'Dohvat svih ili pretraživanje filtriranih timova'
    );
  };

  return { dohvatiTimove };
};

// DOHVACANJE STATISTIKE TIMA
export const useDohvatiStatistikuTima = () => {
  const { wrapApiCall } = useApiWrapper();

  const dohvatiStatistikuTima = async(timId) => {
    const url = `${API_BASE_URL}/timovi/statistika/${timId}`;
    return await wrapApiCall(
      () => axios.get(url),
      'rest',
      'singleCall',
      'Dohvat statistike tima'
    );
  };

  return { dohvatiStatistikuTima };
};

// DOHVACANJE UTAKMICA TIMA

export const useDohvatiUtakmiceTima = () => {
  const { wrapApiCall } = useApiWrapper();

  const dohvatiUtakmiceTima = async(timId) => {
    const url = `${API_BASE_URL}/timovi/utakmice/${timId}`;
    return await wrapApiCall(
      () => axios.get(url),
      'rest',
      'singleCall',
      'Dohvat utakmica tima'
    );
  };

  return { dohvatiUtakmiceTima };
};