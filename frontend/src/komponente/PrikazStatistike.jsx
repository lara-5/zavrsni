import React from 'react'

const PrikazStatistike = ({ statistike }) => {
  const kljucevi = Object.keys(statistike)
  const vrijednosti = Object.values(statistike)

  return (
    <table className="statistika-tablica">
      <thead>
        <tr>
          {kljucevi.map((kljuc, idx) => (
            <th key={idx}>{kljuc}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          {vrijednosti.map((vrijednost, idx) => (
            <td key={idx}>{vrijednost}</td>
          ))}
        </tr>
      </tbody>
    </table>
  )
}

export default PrikazStatistike
