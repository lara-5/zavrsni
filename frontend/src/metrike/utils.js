export const getCallMapping = (mode, name) => {
    const restMap = {
        "Dohvat svih ili pretraživanje filtriranih igrača": "FE → BE → DB",
        "Dohvat osnovne statistike igrača": "FE → BE → DB",
        "Dohvat napredne statistike igrača": "FE → BE → DB",
        "Dohvat utakmica koje je igrač odigrao": "FE → BE → 3 x DB ",
        "Dohvat svih ili pretraživanje filtriranih timova": "FE → BE → DB",
        "Dohvat statistike tima": "FE → BE → DB",
        "Dohvat utakmica tima": "FE → BE → 2 x DB"
    };

    const rpcMap = {
        "Dohvat svih ili pretraživanje filtriranih igrača": "FE → RPC → DB",
        "Dohvat osnovne statistike igrača": "FE → RPC → DB",
        "Dohvat napredne statistike igrača": "FE → RPC → DB",
        "Dohvat utakmica koje je igrač odigrao": "FE → RPC → DB",
        "Dohvat svih ili pretraživanje filtriranih timova": "FE → RPC → DB",
        "Dohvat statistike tima": "FE → BE → 3 x DB",
        "Dohvat utakmica tima": "FE → BE → DB"
    };

    if (mode === "rest") {
        return restMap[name] || null;
    } else if (mode === "rpc") {
        return rpcMap[name] || null;
    }
    return null;
};
