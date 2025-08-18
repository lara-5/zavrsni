import axios from '../../axiosInstance';
import { supabase } from '../../supabaseClient';
import { useApiWrapper } from '../../metrike/apiWrapper';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// DOHVACANJE SVIH ILI PRETRAZIVANJE FILTRIRANIH TIMOVA 
export const useDohvatiTimove = () => {
    const { runScalabilityTest } = useApiWrapper();

    const dohvatiTimove = async (kljucnaRijec = '') => {
        const restCall = () =>
            axios.get(`${API_BASE_URL}/timovi/pretraga`, {
                params: { kljucna_rijec: kljucnaRijec || '' },
            });

        const rpcCall = () =>
            supabase.rpc('dohvati_timove', {
                p_kljucna_rijec: kljucnaRijec || '',
            });

        return await runScalabilityTest({
            restFn: restCall,
            rpcFn: rpcCall,
            name: 'Dohvat svih ili pretraživanje filtriranih timova',
        });
    };
    return { dohvatiTimove };
};

// DOHVACANJE STATISTIKE TIMA
export const useDohvatiStatistikuTima = () => {
    const { runScalabilityTest } = useApiWrapper();

    const dohvatiStatistikuTima = async (timId) => {
        const restCall = () =>
            axios.get(`${API_BASE_URL}/timovi/statistika/${timId}`);

        const rpcCall = () =>
            supabase.rpc('dohvati_statistiku_tima', { p_tim_id: timId });

        return await runScalabilityTest({
            restFn: restCall,
            rpcFn: rpcCall,
            name: 'Dohvat statistike tima',
        });
    };

    return { dohvatiStatistikuTima };
};

// DOHVACANJE UTAKIMCA TIMA
export const useDohvatiUtakmiceTima = () => {
    const { runScalabilityTest } = useApiWrapper();

    const dohvatiUtakmiceTima = async (timId) => {
        const restCall = () =>
            axios.get(`${API_BASE_URL}/timovi/utakmice/${timId}`);

        const rpcCall = () =>
             supabase.rpc('dohvati_utakmice_tima', { p_tim_id: timId });

        return await runScalabilityTest({
            restFn: restCall,
            rpcFn: rpcCall,
            name: 'Dohvat utakmica tima',
        });
    };

    return { dohvatiUtakmiceTima };
};
