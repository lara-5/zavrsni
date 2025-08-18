require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const { stringify } = require('csv-stringify/sync');
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
const INPUT_PATH = path.join(__dirname, 'output/dogadaji.csv');

function normalizeKey(key) {
  return key?.replace(/\s+/g, ' ').trim();
}

function logStringDiff(a, b) {
  console.log(`   A: "${a}"`);
  console.log(`   B: "${b}"`);
  if (a.length !== b.length) {
    console.log(`   🔎 Duljine se razlikuju: ${a.length} vs ${b.length}`);
  }
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const charA = a[i] || '';
    const charB = b[i] || '';
    if (charA !== charB) {
      console.log(`   🔸 Razlika na poziciji ${i}: "${charA}" vs "${charB}"`);
    }
  }
}

async function fetchAllGames() {
  const pageSize = 1000;
  let from = 0;
  let to = pageSize - 1;
  let allGames = [];
  let total = null;

  while (true) {
    const { data, error, count } = await supabase
      .from('utakmice')
      .select('id, datum, lokacija', { count: 'exact', head: false })
      .range(from, to);

    if (error) throw error;

    allGames.push(...data);

    if (total === null) total = count;
    if (allGames.length >= total) break;

    from += pageSize;
    to += pageSize;
  }

  console.log(`🧠 Učitano utakmica: ${allGames.length} / ukupno: ${total}`);
  return allGames;
}

(async () => {
  try {
    const games = await fetchAllGames();

    const gameMap = new Map();
    for (const game of games) {
      const key = normalizeKey(`${game.datum}-${game.lokacija}`);
      gameMap.set(key, game.id);
    }

    console.log('🔑 Primjeri ključeva iz baze (gameMap):');
    let count = 0;
    for (const [key, value] of gameMap) {
      console.log(`  ${key} → ${value}`);
      if (++count >= 10) break;
    }

    const input = fs.readFileSync(INPUT_PATH, 'utf-8');
    const records = parse(input, {
      columns: true,
      skip_empty_lines: true,
    });

    records.forEach((r, i) => {
      if (r.utakmica.includes('Centerr')) {
        console.log(`🚨 [Red ${i + 2}] Detektiran "Centerr": "${r.utakmica}"`);
      }
    });

    const updated = records.map((row, i) => {
      const rawKey = row.utakmica;
      const key = normalizeKey(rawKey);
      const resolvedId = gameMap.get(key);

      if (!resolvedId) {
        console.error(`\n❌ [Red ${i + 2}] Nema ID-a za utakmicu:`);
        console.error(`   Raw CSV:      "${rawKey}"`);
        console.error(`   Normaliziran: "${key}"`);

        // Pronađi slične ključeve
        const possibleMatches = [...gameMap.keys()].filter(k =>
          k.includes(key.split('-')[0]) || k.toLowerCase().includes('verizon')
        );

        console.log('🔍 Potencijalni slični ključevi u gameMap:');
        for (const match of possibleMatches) {
          logStringDiff(key, match);
        }

        throw new Error(`Neuspjeh: nema ID-a za utakmicu "${rawKey}"`);
      }

      return {
        ...row,
        utakmica: resolvedId,
      };
    });

    const output = stringify(updated, { header: true });
    fs.writeFileSync(INPUT_PATH, output);

    console.log('\n✅ Uspješno zamijenjeni ID-jevi utakmica u dogadaji.csv');
  } catch (err) {
    console.error('\n🚨 Greška pri rješavanju ID-jeva utakmica:', err.message);
    process.exit(1);
  }
})();
