import React, { useState } from 'react';

const Popis = ({ naslov, podaci, onPregledaj, placeholder, onPretrazi, onDohvati, onTest, loading, error }) => {
  const [inputVrijednost, setInputVrijednost] = useState('');
  const handleUnos = (e) => {
    setInputVrijednost(e.target.value);
  };

  const handleUnosEnter = (e) => {
    if (e.key === 'Enter') {
      onPretrazi(inputVrijednost);
    }
  };

  const handlePretrazi = () => {
    onPretrazi(inputVrijednost);
  };

  const handleDohvati = () => {
    onDohvati();
  };

  const handleTest = () => {
    onTest();
  }

  return (
    <div className="card">
      <div className='red'>
        <h3>{naslov}</h3>
        <div>
        <button onClick={handleDohvati}>Dohvati sve</button>
        <button onClick={handleTest}>Test skalabilnosti</button>
        </div>
      </div>
      <div className='red'>
        <input
          type="search"
          placeholder={placeholder || "Pretraga..."}
          value={inputVrijednost}
          onChange={handleUnos}
          onKeyDown={handleUnosEnter}
        />
        <button onClick={handlePretrazi}>Pretraži</button>
      </div>
      {loading && <p>Učitavanje...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {!loading && !error && podaci.length === 0 && <p>Nema podataka.</p>}
      {podaci && podaci.length > 0 && (
        <ul>
          {podaci.map(item => (
            <li key={item.id} className="popis-item">
              <a href="#" onClick={(e) => { e.preventDefault(); onPregledaj(item.id); }}>
                {item.ime}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Popis;