require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
const { parseCSV } = require('./utils');
const { execSync } = require('child_process');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
const BATCH_SIZE = 500;

async function batchInsert(table, rows) {
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const chunk = rows.slice(i, i + BATCH_SIZE);
    const { error } = await supabase.from(table).insert(chunk);
    if (error) {
      console.error(`Greška pri unosu u tablicu ${table}:`, error.message);
      throw error;
    }
    console.log(`Ubačeno ${chunk.length} redaka u ${table}`);
  }
}

async function importCSVFiles() {
  try {
    const timovi = await parseCSV(path.join(__dirname, 'output/timovi.csv'));
    const igraci = await parseCSV(path.join(__dirname, 'output/igraci.csv'));
    const utakmice = await parseCSV(path.join(__dirname, 'output/utakmice.csv'));
    const dogadaji = await parseCSV(path.join(__dirname, 'output/dogadaji.csv'));

    console.log('Unos timova...');
    await batchInsert('timovi', timovi);

    console.log('Unos igrača...');
    await batchInsert('igraci', igraci);

    console.log('Unos utakmica...');
    await batchInsert('utakmice', utakmice);

    console.log('Resolving utakmica ID-jeve...');
    execSync('node resolveGameIds.js', { stdio: 'inherit' });
    
    const noviDogadaji = await parseCSV(path.join(__dirname, 'output/dogadaji.csv'));

    console.log('Unos događaja...');
    await batchInsert('dogadaji', noviDogadaji);


    console.log('Uvoz završen uspješno!');
  } catch (error) {
    console.error('Uvoz prekinut zbog greške:', error.message);
  }
}

importCSVFiles();
