require('dotenv').config();
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { parsePlayer, formatDate, safeTrim } = require('./utils');

const INPUT_PATH = path.join(__dirname, './NBA_PBP_2015-16.csv');
const OUTPUT_DIR = path.join(__dirname, 'output');

if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR);

const TEAM_MAP = {
  ATL: "Atlanta Hawks", BOS: "Boston Celtics", BRK: "Brooklyn Nets", CHO: "Charlotte Hornets",
  CHI: "Chicago Bulls", CLE: "Cleveland Cavaliers", DAL: "Dallas Mavericks", DEN: "Denver Nuggets",
  DET: "Detroit Pistons", GSW: "Golden State Warriors", HOU: "Houston Rockets", IND: "Indiana Pacers",
  LAC: "Los Angeles Clippers", LAL: "Los Angeles Lakers", MEM: "Memphis Grizzlies", MIA: "Miami Heat",
  MIL: "Milwaukee Bucks", MIN: "Minnesota Timberwolves", NOP: "New Orleans Pelicans", NYK: "New York Knicks",
  OKC: "Oklahoma City Thunder", ORL: "Orlando Magic", PHI: "Philadelphia 76ers", PHO: "Phoenix Suns",
  POR: "Portland Trail Blazers", SAC: "Sacramento Kings", SAS: "San Antonio Spurs",
  TOR: "Toronto Raptors", UTA: "Utah Jazz", WAS: "Washington Wizards"
};

const EVENT_TYPE_MAP = {
  '2pt_make': '2pt pogodak', '2pt_miss': '2pt promašaj',
  '3pt_make': '3pt pogodak', '3pt_miss': '3pt promašaj',
  'ft_make': 'FT pogodak', 'ft_miss': 'FT promašaj',
  'Assister': 'Asistencija', 'Blocker': 'Blokada',
  'Fouler': 'Faul', 'Rebounder': 'Skok',
  'TurnoverPlayer': 'Izgubljena lopta'
};

const teams = new Map();
const players = new Map();
const games = new Map();
const events = [];

function addPlayer(playerStr) {
  const parsed = parsePlayer(playerStr);
  if (parsed?.id) players.set(parsed.id, parsed.ime);
}

function addTeam(code) {
  if (!TEAM_MAP[code]) return;
  teams.set(code, TEAM_MAP[code]);
}

function getGameId(row) {
  const datum = formatDate(row.Date);
  const lokacija = safeTrim(row.Location);
  return `${datum}-${lokacija}`;
}

fs.createReadStream(INPUT_PATH)
  .pipe(csv())
  .on('data', (row) => {
    // --- Timovi
    addTeam(row.HomeTeam);
    addTeam(row.AwayTeam);

    // --- Igrači
    addPlayer(row.Shooter);
    addPlayer(row.Assister);
    addPlayer(row.Blocker);
    addPlayer(row.Fouler);
    addPlayer(row.Fouled);
    addPlayer(row.Rebounder);
    addPlayer(row.TurnoverPlayer);
    addPlayer(row.FreeThrowShooter);

    // --- Utakmica
    const gameId = getGameId(row);
    if (!games.has(gameId)) {
      games.set(gameId, {
        id: gameId,
        datum: formatDate(row.Date),
        lokacija: safeTrim(row.Location),
        domaci: row.HomeTeam,
        gost: row.AwayTeam,
        pobijedio: safeTrim(row.WinningTeam),
        rezultat: `${parseInt(row.HomeScore)}:${parseInt(row.AwayScore)}`
      });
    }

    // --- Događaji
    const utakmica = gameId;
    const cetvrtina = parseInt(row.Quarter);
    const shotTypeRaw = row.ShotType?.toLowerCase() || '';
    const shotOutcomeRaw = row.ShotOutcome?.toLowerCase() || '';
    const shooter = parsePlayer(row.Shooter)?.id;

    if (shooter && shotTypeRaw && shotOutcomeRaw) {
      let tip = shotTypeRaw.includes('3-pt') ? '3pt' : (shotTypeRaw.includes('2-pt') ? '2pt' : null);
      if (tip) {
        const key = `${tip}_${shotOutcomeRaw}`;
        const vrsta = EVENT_TYPE_MAP[key];
        if (vrsta) events.push({ igrac: shooter, vrsta_dogadaja: vrsta, cetvrtina, utakmica });
      }
    }

    // FT
    const ftShooter = parsePlayer(row.FreeThrowShooter)?.id;
    const ftOutcome = row.FreeThrowOutcome?.toLowerCase();
    if (ftShooter && ftOutcome) {
      const key = `ft_${ftOutcome}`;
      const vrsta = EVENT_TYPE_MAP[key];
      if (vrsta) events.push({ igrac: ftShooter, vrsta_dogadaja: vrsta, cetvrtina, utakmica });
    }

    // Kraj utakmice i računanje rezultata
    const eventDesc = safeTrim(row.AwayPlay);
    if (eventDesc.toLowerCase().includes('end of game')) {
      const game = games.get(gameId);
      if (game) {
        game.rezultat = `${parseInt(row.HomeScore)}:${parseInt(row.AwayScore)}`;
        games.set(gameId, game);
      }
    }

    // Ostali događaji
    for (const key of ['Assister', 'Blocker', 'Fouler', 'Rebounder', 'TurnoverPlayer']) {
      const id = parsePlayer(row[key])?.id;
      if (id && EVENT_TYPE_MAP[key]) {
        events.push({ igrac: id, vrsta_dogadaja: EVENT_TYPE_MAP[key], cetvrtina, utakmica });
      }
    }
  })
  .on('end', () => {
    console.log('CSV parsiran. Pišem izlazne datoteke...');

    // --- TIMOVI
    const teamRows = [...teams.entries()].map(([id, ime]) => `${id},"${ime}"`).join('\n');
    fs.writeFileSync(`${OUTPUT_DIR}/timovi.csv`, 'id,ime\n' + teamRows);

    // --- IGRAČI
    const playerRows = [...players.entries()].map(([id, ime]) => `${id},"${ime}"`).join('\n');
    fs.writeFileSync(`${OUTPUT_DIR}/igraci.csv`, 'id,ime\n' + playerRows);

    // --- UTAKMICE
    const gameRows = [...games.values()].map(g =>
      `"${g.datum}","${g.lokacija}",${g.domaci},${g.gost},${g.pobijedio},"${g.rezultat}"`
    ).join('\n');
    fs.writeFileSync(`${OUTPUT_DIR}/utakmice.csv`, 'datum,lokacija,domaci_tim,gostujuci_tim,pobijedio,rezultat\n' + gameRows);

    // --- DOGAĐAJI
    const eventRows = events.map(e =>
      `${e.igrac},${e.vrsta_dogadaja},${e.cetvrtina},${e.utakmica}`
    ).join('\n');
    fs.writeFileSync(`${OUTPUT_DIR}/dogadaji.csv`, 'igrac,vrsta_dogadaja,cetvrtina,utakmica\n' + eventRows);

    console.log('Završeno. CSV-ovi su spremljeni u ./output/');
  });
