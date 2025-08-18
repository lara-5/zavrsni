import axios from '../../axiosInstance';
import { supabase } from '../../supabaseClient';
import { useApiWrapper } from '../../metrike/apiWrapper';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


// DOHVACANJE SVIH ILI PRETRAZIVANJE FILTRIRANIH IGRACA
export const useDohvatiIgrace = () => {
    const { runScalabilityTest } = useApiWrapper();

    const dohvatiIgrace = async (scalability, kljucnaRijec = '') => {
        const restCall = () =>
            axios.get(`${API_BASE_URL}/igraci/pretraga`, {
                params: { kljucna_rijec: kljucnaRijec || '' },
            });

        const rpcCall = () =>
            supabase.rpc('dohvati_igrace', {
                p_kljucna_rijec: kljucnaRijec || '',
            });

        return await runScalabilityTest({
            restFn: restCall,
            rpcFn: rpcCall,
            name: 'Dohvat svih ili pretraživanje filtriranih igrača'
        });
    };
    return { dohvatiIgrace };
};

// DOHVACANJE OSNOVNE STATISTIKE IGRACA
export const useDohvatiOsnovnuStatistiku = () => {
    const { runScalabilityTest } = useApiWrapper();

    const dohvatiOsnovnuStatistiku = async (igracId) => {
        const restCall = () =>
            axios.get(`${API_BASE_URL}/igraci/osnovna_statistika/${igracId}`);

        const rpcCall = () =>
            supabase.rpc('dohvati_osnovnu_statistiku_igraca', { p_igrac_id: igracId });

        return await runScalabilityTest({
            restFn: restCall,
            rpcFn: rpcCall,
            name: 'Dohvat osnovne statistike igrača',
        });
    };

    return { dohvatiOsnovnuStatistiku };
};

// DOHVACANJE NAPREDNE STATISTIKE IGRACA
export const useDohvatiNaprednuStatistiku = () => {
    const { runScalabilityTest } = useApiWrapper();

    const dohvatiNaprednuStatistiku = async (igracId) => {
        const restCall = () =>
            axios.get(`${API_BASE_URL}/igraci/napredna_statistika/${igracId}`);

        const rpcCall = () =>
            supabase.rpc('dohvati_naprednu_statistiku_igraca', { p_igrac_id: igracId });

        return await runScalabilityTest({
            restFn: restCall,
            rpcFn: rpcCall,
            name: 'Dohvat napredne statistike igrača'
        });
    };

    return { dohvatiNaprednuStatistiku };
};


// DOHVACANJE UTAKMICA KOJE JE IGRAC ODIGRAO
export const useDohvatiUtakmiceIgraca = () => {
    const { runScalabilityTest } = useApiWrapper();

    const dohvatiUtakmiceIgraca = async (igracId) => {
        console.log('Dohvaćanje utakmica igrača:', igracId);
        const restCall = () =>
            axios.get(`${API_BASE_URL}/igraci/utakmice/${igracId}`);

        const rpcCall = () =>
            supabase.rpc('dohvati_utakmice_igraca', { p_igrac_id: igracId });

        return await runScalabilityTest({
            restFn: restCall,
            rpcFn: rpcCall,
            name: 'Dohvat utakmica koje je igrač odigrao',
        });
    };

    return { dohvatiUtakmiceIgraca };
};

