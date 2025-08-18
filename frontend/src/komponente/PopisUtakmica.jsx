const PopisUtakmica = ({ utakmice }) => {
  if (!utakmice || utakmice.length === 0) {
    return <p>Nije pronađena nijedna utakmica</p>;
  }

  return (
    <table className="statistika-tablica">
      <thead>
        <tr>
          <th>Protivnik</th>
          <th>Domaći/Na gostovanju</th>
          <th>Rezultat</th>
        </tr>
      </thead>
      <tbody>
        {utakmice.map((utakmica, index) => (
          <tr key={index}>
            <td>{utakmica.protivnik}</td>
            <td>{utakmica.domaci ? 'Domaći' : 'Gostujući'}</td>
            <td>{utakmica.rezultat}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default PopisUtakmica;