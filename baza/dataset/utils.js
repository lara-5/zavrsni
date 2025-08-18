const fs = require('fs');
const csv = require('csv-parser');

function parsePlayer(str) {
  if (!str || !str.includes(' - ')) return null;
  const [ime, id] = str.split(' - ').map(s => s.trim());
  return { ime, id };
}

function parseCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', reject);
  });
}

function formatDate(dateStr) {
  const [monthStr, day, year] = dateStr.split(' ');
  const months = {
    January: '01', February: '02', March: '03', April: '04',
    May: '05', June: '06', July: '07', August: '08',
    September: '09', October: '10', November: '11', December: '12'
  };

  const month = months[monthStr];
  if (!month) return null;

  const dayStr = day.padStart(2, '0');
  
  return `${year}-${month}-${dayStr}`;
}


function safeTrim(value) {
  return typeof value === 'string' ? value.trim() : '';
}

module.exports = {
  parseCSV,
  parsePlayer,
  formatDate,
  safeTrim
};
