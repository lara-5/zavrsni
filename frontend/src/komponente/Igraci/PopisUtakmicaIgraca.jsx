import React, { useState, useContext } from 'react';
import ApiModeContext from '../../ApiModeContext';
import { useDohvatiUtakmiceIgraca as useDohvatiUtakmiceRpc } from '../../hookovi/rpc_api/igraci';
import { useDohvatiUtakmiceIgraca as useDohvatiUtakmiceRest } from '../../hookovi/rest_only_api/igraci';
import { useDohvatiUtakmiceIgraca as useDohvatiUtakmiceIgracaScalability } from '../../hookovi/skalabilnost/igraci';


const PopisUtakmicaIgraca = ({ igracId }) => {
  const [utakmice, setUtakmice] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { apiMode } = useContext(ApiModeContext);

  const { dohvatiUtakmiceIgraca: dohvatiUtakmiceRpc } = useDohvatiUtakmiceRpc();
  const { dohvatiUtakmiceIgraca: dohvatiUtakmiceRest } = useDohvatiUtakmiceRest();


  const fetchUtakmice = async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchFunction = apiMode === 'rpc' ? dohvatiUtakmiceRpc : dohvatiUtakmiceRest;
      const data = await fetchFunction(igracId);
      setUtakmice(data);
    } catch (err) {
      console.error('Greška pri dohvaćanju utakmica igrača:', err);
      setError('Dogodila se greška');
    } finally {
      setLoading(false);
    }
  };

  const handleDohvati = () => {
    fetchUtakmice();
  };

  const { dohvatiUtakmiceIgraca: dohvatiUtakmiceIgracaScalability } = useDohvatiUtakmiceIgracaScalability();

  const testUtakmiceIgraca = async (igracId = '') => {
    setLoading(true);
    setError(null);
    try {
      await dohvatiUtakmiceIgracaScalability(igracId);
    } catch (error) {
      console.error('Greška pri dohvaćanju igrača:', error);
      setError('Dogodila se greška');
    } finally {
      setLoading(false);
    }
  };

  const handleTest = () => {
    testUtakmiceIgraca(igracId);
  }

  return (
    <div>
      <div className='red'>
        <h3>Utakmice koje je igrač odigrao</h3>
        <div>
          <button onClick={handleDohvati}>Dohvati sve</button>
          <button onClick={handleTest}>Test skalabilnosti</button>
        </div>
      </div>
      {loading && <p>Učitavanje...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {!loading && !error && utakmice.length === 0 && <p>Podaci nisu dohvaćeni</p>}
      {!loading && !error && utakmice.length > 0 && (
        <table className="statistika-tablica">
          <thead>
            <tr>
              <th>Datum</th>
              <th>Lokacija</th>
              <th>Domaći tim</th>
              <th>Gostujući tim</th>
              <th>Rezultat</th>
            </tr>
          </thead>
          <tbody>
            {utakmice.map((utakmica) => (
              <tr key={utakmica.utakmica_id}>
                <td>{utakmica.datum}</td>
                <td>{utakmica.lokacija}</td>
                <td>{utakmica.domaci_tim_ime}</td>
                <td>{utakmica.gostujuci_tim_ime}</td>
                <td>{utakmica.rezultat || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default PopisUtakmicaIgraca;