import './App.css'
import { useState } from 'react'
import PopisTimova from './komponente/Timovi/PopisTimova.jsx'
import PopisIgraca from './komponente/Igraci/PopisIgraca.jsx'
import Metrike from './komponente/Metrike/Metrike.jsx'
import { ApiModeProvider } from './ApiModeContext.jsx'
import ApiSelect from './komponente/ApiSelect.jsx';
import { MetricsProvider } from './MetricsContext.jsx'

function App() {
  const [odabrano, setOdabrano] = useState('timovi')

  return (
    <div className="main-layout" style={{ display: 'flex', gap: '2rem' }}>
      <ApiModeProvider>
        <MetricsProvider>
          {/* Lijevi dio */}
          <div className='section'>

            <ApiSelect />
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
              <div className="header-izbor">
                <button onClick={() => setOdabrano('timovi')}>Timovi</button>
                <button onClick={() => setOdabrano('igraci')}>Igrači</button>
              </div>

            </div>

            {odabrano === 'timovi' && <PopisTimova />}
            {odabrano === 'igraci' && <PopisIgraca />}
          </div>

          {/* Desni dio */}

          <div className='section'>
            <Metrike />
          </div>
        </MetricsProvider>
      </ApiModeProvider>
    </div>
  )
}

export default App
