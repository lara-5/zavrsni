const express = require("express");
const router = express.Router();
const { supabase } = require("../supabaseClient");

// DOHVACANJE SVIH ILI PRETRAŽIVANJE FILTRIRANIH TIMOVA 
router.get("/pretraga", async (req, res) => {
  const kljucnaRijec = req.query.kljucna_rijec;

  try {
    const { data: timovi, error } = await supabase
      .from("timovi")
      .select("id, ime")
      .or(`id.ilike.%${kljucnaRijec}%,ime.ilike.%${kljucnaRijec}%`)
      .order("ime");

    if (error) throw error;

    res.json(timovi);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška prilikom pretrage timova." });
  }
});

// DOHVACANJE STATISTIKE TIMA
router.get("/statistika/:tim_id", async (req, res) => {
  const timId = req.params.tim_id;

  try {
    const { data: utakmice, error } = await supabase
      .from("utakmice")
      .select("domaci_tim, gostujuci_tim, rezultat, pobijedio")
      .or(`domaci_tim.eq.${timId},gostujuci_tim.eq.${timId}`);

    if (error) throw error;

    let pobjeda = 0;
    let ukupno = 0;
    let sumaOstvarenih = 0;
    let sumaPrimljenih = 0;

    utakmice.forEach(({ domaci_tim, gostujuci_tim, rezultat, pobijedio }) => {
      if (pobijedio === timId) pobjeda++;

      if (rezultat) {
        const [rez1, rez2] = rezultat.split(":").map(Number);

        if (domaci_tim === timId) {
          sumaOstvarenih += rez1;
          sumaPrimljenih += rez2;
        } else if (gostujuci_tim === timId) {
          sumaOstvarenih += rez2;
          sumaPrimljenih += rez1;
        }
      }

      ukupno++;
    });

    const poraza = ukupno - pobjeda;
    const pp_ostvareno = ukupno > 0 ? sumaOstvarenih / ukupno : 0;
    const pp_primljeno = ukupno > 0 ? sumaPrimljenih / ukupno : 0;

    res.json({
      pobjeda,
      poraza,
      pp_ostvareno: pp_ostvareno.toFixed(2),
      pp_primljeno: pp_primljeno.toFixed(2),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška prilikom dohvaćanja statistike." });
  }
});

// DOHVACANJE UTAKMICA TIMA
router.get("/utakmice/:tim_id", async (req, res) => {
  const timId = req.params.tim_id;

  try {
    const { data: utakmice, error: utakmiceError } = await supabase
      .from("utakmice")
      .select("domaci_tim, gostujuci_tim, rezultat, datum")
      .or(`domaci_tim.eq.${timId},gostujuci_tim.eq.${timId}`)
      .order("datum", { ascending: false });

    if (utakmiceError) throw utakmiceError;

    const protivnickiTimoviIds = utakmice.map(u =>
      u.domaci_tim === timId ? u.gostujuci_tim : u.domaci_tim
    );

    const { data: timovi, error: timoviError } = await supabase
      .from("timovi")
      .select("id, ime")
      .in("id", protivnickiTimoviIds);

    if (timoviError) throw timoviError;

    const idToIme = Object.fromEntries(timovi.map(t => [t.id, t.ime]));

    const rezultat = utakmice.map((u) => {
      const domaci = u.domaci_tim === timId;
      const protivnikId = domaci ? u.gostujuci_tim : u.domaci_tim;
      return {
        protivnik: idToIme[protivnikId] || "(nepoznat tim)",
        domaci,
        rezultat: u.rezultat,
      };
    });

    res.json(rezultat);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška prilikom dohvaćanja utakmica tima." });
  }
});

module.exports = router;