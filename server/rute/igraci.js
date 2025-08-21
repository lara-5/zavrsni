const express = require("express");
const router = express.Router();
const { supabase } = require("../supabaseClient");

// DOHVACANJE SVIH ILI PRETRAŽIVANJE FILTRIRANIH IGRACA 
router.get("/pretraga", async (req, res) => {
  const kljucnaRijec = req.query.kljucna_rijec;

  try {
    let sviIgraci = [];
    let offset = 0;
    const pageSize = 1000;

    while (true) {
      const { data: igraci, error } = await supabase
        .from("igraci")
        .select("id, ime")
        .or(`id.ilike.%${kljucnaRijec}%,ime.ilike.%${kljucnaRijec}%`)
        .order("ime")
        .range(offset, offset + pageSize - 1)
        .order('id', { ascending: true });

      if (error) throw error;

      sviIgraci = sviIgraci.concat(igraci);

      if (igraci.length < pageSize) break;

      offset += pageSize;
    }

    res.json(sviIgraci);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška prilikom pretrage igrača." });
  }
});

// DOHVACANJE OSNOVNE STATISTIKE IGRACA
router.get("/osnovna_statistika/:igrac_id", async (req, res) => {
  const { igrac_id } = req.params;
  const pageSize = 500;

  const { count, error } = await supabase
    .from("dogadaji")
    .select("id", { count: "exact", head: true }) // head: true ne vraća podatke, samo count
    .eq("igrac", igrac_id);
  console.log(`Broj događaja za igrača ${igrac_id}: ${count}`);

  try {
    let allDogadaji = [];
    let from = 0;
    let hasMore = true;

    while (hasMore) {
      const { data, error } = await supabase
        .from("dogadaji")
        .select("vrsta_dogadaja, utakmica, created_at")
        .eq("igrac", igrac_id)
        .order("utakmica", { ascending: true })
        .order("id", { ascending: true })
        .range(from, from + pageSize - 1);

      if (error) throw error;

      allDogadaji.push(...data);
      from += pageSize;
      hasMore = data.length === pageSize; // ako manje od pageSize, došli smo do kraja
    }

    if (!allDogadaji.length) {
      return res.json({
        poeni_po_utakmici: 0,
        asistencije_po_utakmici: 0,
        izgubljene_lopte_po_utakmici: 0,
        blokade_po_utakmici: 0,
        postotak_suta_iz_igre: 0,
        postotak_slobodna_bacanja: 0,
        postotak_sut_za_3: 0,
      });
    }
    console.log(allDogadaji.length);

    const utakmiceSet = new Set(
      allDogadaji
        .map(d => d.utakmica?.toString().trim())
        .filter(Boolean)
    );
    const ukupnoUtakmica = utakmiceSet.size || 1;

    const count = (tipovi) => allDogadaji.filter(d => tipovi.includes(d.vrsta_dogadaja?.trim())).length;

    const poeni = 3 * count(["3pt pogodak"]) + 2 * count(["2pt pogodak"]) + count(["FT pogodak"]);
    const asistencije = count(["Asistencija"]);
    const izgubljeneLopte = count(["Izgubljena lopta"]);
    const blokade = count(["Blokada"]);

    const pogotciIzIgre = count(["2pt pogodak", "3pt pogodak"]);
    const pokusajiIzIgre = count(["2pt pogodak", "2pt promašaj", "3pt pogodak", "3pt promašaj"]);
    const postotakSutaIzIgre = pokusajiIzIgre ? pogotciIzIgre / pokusajiIzIgre : 0;

    const pogotciSlobodna = count(["FT pogodak"]);
    const pokusajiSlobodna = count(["FT pogodak", "FT promašaj"]);
    const postotakSlobodnaBacanja = pokusajiSlobodna ? pogotciSlobodna / pokusajiSlobodna : 0;

    const pogotciZa3 = count(["3pt pogodak"]);
    const pokusajiZa3 = count(["3pt pogodak", "3pt promašaj"]);
    const postotakSutaZa3 = pokusajiZa3 ? pogotciZa3 / pokusajiZa3 : 0;

    res.json({
      poeni_po_utakmici: +(poeni / ukupnoUtakmica).toFixed(2),
      asistencije_po_utakmici: +(asistencije / ukupnoUtakmica).toFixed(2),
      izgubljene_lopte_po_utakmici: +(izgubljeneLopte / ukupnoUtakmica).toFixed(2),
      blokade_po_utakmici: +(blokade / ukupnoUtakmica).toFixed(2),
      postotak_suta_iz_igre: +postotakSutaIzIgre.toFixed(2),
      postotak_slobodna_bacanja: +postotakSlobodnaBacanja.toFixed(2),
      postotak_sut_za_3: +postotakSutaZa3.toFixed(2),
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška prilikom dohvaćanja osnovne statistike igrača." });
  }
});

// DOHVACANJE NAPREDNE STATISTIKE IGRACA
router.get("/napredna_statistika/:igrac_id", async (req, res) => {
  const { igrac_id } = req.params;
  const pageSize = 500;

  try {
    let allDogadaji = [];
    let from = 0;
    let hasMore = true;

    while (hasMore) {
      const { data, error } = await supabase
        .from("dogadaji")
        .select("vrsta_dogadaja, utakmica, id")
        .eq("igrac", igrac_id)
        .order("utakmica", { ascending: true })
        .order("id", { ascending: true })
        .range(from, from + pageSize - 1);

      if (error) throw error;

      allDogadaji.push(...data);
      from += pageSize;
      hasMore = data.length === pageSize;
    }

    if (!allDogadaji.length) {
      return res.json({
        efektivnost: 0,
        ts_postotak: 0,
        postotak_izgubljenih_lopti: 0,
        iskoristivost: 0,
      });
    }

    // Broj utakmica
    const utakmiceSet = new Set(allDogadaji.map(d => d.utakmica).filter(Boolean));
    const ukupnoUtakmica = utakmiceSet.size || 1;

    const count = (tipovi) => allDogadaji.filter(d => tipovi.includes(d.vrsta_dogadaja)).length;

    const poeni = 3 * count(["3pt pogodak"]) + 2 * count(["2pt pogodak"]) + count(["FT pogodak"]);
    const skokovi = count(["Skok"]);
    const asistencije = count(["Asistencija"]);
    const blokade = count(["Blokada"]);
    const promašaji = count(["3pt promašaj", "2pt promašaj", "FT promašaj"]);
    const izgubljeneLopte = count(["Izgubljena lopta"]);

    const efektivnost = poeni + skokovi + asistencije + blokade - (promašaji + izgubljeneLopte);

    const pokusaji2 = count(["2pt pogodak", "2pt promašaj"]);
    const pokusaji3 = count(["3pt pogodak", "3pt promašaj"]);
    const pokusajiSlobodna = count(["FT pogodak", "FT promašaj"]);
    const tsNazivnik = 2 * (pokusaji2 + pokusaji3 + 0.44 * pokusajiSlobodna);
    const ts_postotak = tsNazivnik ? poeni / tsNazivnik : 0;

    const ukupniPokusaji = pokusaji2 + pokusaji3;
    const postotak_izgubljenih_lopti = (izgubljeneLopte / (ukupniPokusaji + 0.44 * ukupniPokusaji + izgubljeneLopte)) || 0;

    const iskoristivost = ukupnoUtakmica
      ? count([
        "2pt pogodak", "2pt promašaj", "3pt pogodak", "3pt promašaj",
        "FT pogodak", "FT promašaj", "Izgubljena lopta"
      ]) / allDogadaji.length
      : 0;

    res.json({
      efektivnost: +efektivnost.toFixed(2),
      ts_postotak: +ts_postotak.toFixed(3),
      postotak_izgubljenih_lopti: +postotak_izgubljenih_lopti.toFixed(3),
      iskoristivost: +iskoristivost.toFixed(3),
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Greška prilikom dohvaćanja napredne statistike igrača." });
  }
});

// DOHVACANJE UTAKMICA KOJE JE IGRAC ODIGRAO
router.get('/utakmice/:igracId', async (req, res) => {
  const { igracId } = req.params;

  try {
    let dogadaji = [];
    let offset = 0;
    const pageSize = 1000;

    while (true) {
      const { data, error } = await supabase
        .from('dogadaji')
        .select('utakmica')
        .eq('igrac', igracId)
        .range(offset, offset + pageSize - 1)
        .order('id', { ascending: true });

      if (error) throw error;

      dogadaji = dogadaji.concat(data);

      if (data.length < pageSize) break;
      offset += pageSize;
    }

    const utakmicaIds = [...new Set(dogadaji.map(d => d.utakmica))];

    if (!utakmicaIds.length) return res.json([]);

    let utakmice = [];
    offset = 0;
    while (true) {
      const { data, error } = await supabase
        .from('utakmice')
        .select('id, datum, lokacija, domaci_tim, gostujuci_tim, rezultat')
        .in('id', utakmicaIds)
        .range(offset, offset + pageSize - 1)
        .order('id', { ascending: true });

      if (error) throw error;

      utakmice = utakmice.concat(data);

      if (data.length < pageSize) break;
      offset += pageSize;
    }

    const { data: timovi, error: timoviError } = await supabase
      .from('timovi')
      .select('id, ime');

    if (timoviError) throw timoviError;

    const timoviMap = Object.fromEntries(timovi.map(t => [t.id, t.ime]));

    const rezultat = utakmice.map(u => ({
      utakmica_id: u.id,
      datum: u.datum,
      lokacija: u.lokacija,
      domaci_tim: u.domaci_tim,
      gostujuci_tim: u.gostujuci_tim,
      domaci_tim_ime: timoviMap[u.domaci_tim] || 'Nepoznato',
      gostujuci_tim_ime: timoviMap[u.gostujuci_tim] || 'Nepoznato',
      rezultat: u.rezultat
    }));
    console.log(rezultat);

    res.json(rezultat);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Greška pri dohvaćanju utakmica igrača.' });
  }
});


module.exports = router;

