const express = require("express");
const router = express.Router();
const { supabase } = require("../supabaseClient");

// DOHVACANJE SVIH ILI PRETRAŽIVANJE FILTRIRANIH TIMOVA
router.get("/pretraga", async (req, res) => {
  const kljucnaRijec = req.query.kljucna_rijec || "";

  try {
    let sviTimovi = [];
    let offset = 0;
    const pageSize = 1000;

    while (true) {
      const { data: timovi, error } = await supabase
        .from("timovi")
        .select("id, ime")
        .or(`id.ilike.%${kljucnaRijec}%,ime.ilike.%${kljucnaRijec}%`)
        .range(offset, offset + pageSize - 1)
        .order("id", { ascending: true });

      if (error) throw error;

      sviTimovi = sviTimovi.concat(timovi);

      if (timovi.length < pageSize) break;
      offset += pageSize;
    }

    res.json(sviTimovi);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška prilikom pretrage timova." });
  }
});

// DOHVACANJE STATISTIKE TIMA
router.get("/statistika/:tim_id", async (req, res) => {
  const timId = req.params.tim_id;

  try {
    let utakmice = [];
    let offset = 0;
    const pageSize = 1000;

    while (true) {
      const { data, error } = await supabase
        .from("utakmice")
        .select("domaci_tim, gostujuci_tim, rezultat, pobijedio")
        .or(`domaci_tim.eq.${timId},gostujuci_tim.eq.${timId}`)
        .range(offset, offset + pageSize - 1)
        .order("id", { ascending: true });

      if (error) throw error;

      utakmice = utakmice.concat(data);

      if (data.length < pageSize) break;
      offset += pageSize;
    }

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

// DOHVACANJE UTAKMICA KOJE JE TIM ODIGRAO
router.get("/utakmice/:timId", async (req, res) => {
  const { timId } = req.params;

  try {
    let utakmice = [];
    let offset = 0;
    const pageSize = 1000;

    while (true) {
      const { data, error } = await supabase
        .from("utakmice")
        .select("id, datum, lokacija, domaci_tim, gostujuci_tim, rezultat")
        .or(`domaci_tim.eq.${timId},gostujuci_tim.eq.${timId}`)
        .range(offset, offset + pageSize - 1)
        .order("id", { ascending: true });

      if (error) throw error;

      utakmice = utakmice.concat(data);

      if (data.length < pageSize) break;
      offset += pageSize;
    }

    const { data: timovi, error: timoviError } = await supabase
      .from("timovi")
      .select("id, ime");

    if (timoviError) throw timoviError;

    const timoviMap = Object.fromEntries(timovi.map(t => [t.id, t.ime]));

    const rezultat = utakmice.map(u => ({
      utakmica_id: u.id,
      datum: u.datum,
      lokacija: u.lokacija,
      domaci_tim: u.domaci_tim,
      gostujuci_tim: u.gostujuci_tim,
      domaci_tim_ime: timoviMap[u.domaci_tim] || "Nepoznato",
      gostujuci_tim_ime: timoviMap[u.gostujuci_tim] || "Nepoznato",
      rezultat: u.rezultat,
      protivnik: u.domaci_tim === timId
        ? timoviMap[u.gostujuci_tim] || "Nepoznato"
        : timoviMap[u.domaci_tim] || "Nepoznato",
    }));


    res.json(rezultat);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška pri dohvaćanju utakmica tima." });
  }
});

module.exports = router;
