/* ================= Dati fittizi ================= */
function rng(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function genera(n) {
  const f = rng(20261208); /* casualità ripetibile, solo per la cronologia del calendario */
  const sh = a => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(f() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  /* Dati dimostrativi (v0.52): 5 famiglie e 10 singoli, elenco fisso e leggibile. Dati completi, salvo alcuni difetti voluti
     (commentati «DIFETTO»), per provare «Completezza dei dati». Solo dati inventati: telefoni +39 000…, email @example.com. */
  const out = [];
  let id = 1;
  const R = s => Object.fromEntries((s ? s.split(' ') : []).map(k => [k, true]));
  const per = (x, c) => {
    const p = Object.assign(
      {
        id: id++,
        coppiaId: c || null,
        casa: false,
        auto: false,
        escludi: false,
        forza: false,
        idoneo: false,
        dispS: true,
        dispM: true,
        livello: 3,
        email: '',
        figli: '',
        carismaNota: ''
      },
      x
    );
    p.ruoli = R(x.ruoli);
    out.push(p);
    return p;
  };
  const fam = (c, ind, ll, comuni, M, F) => {
    [M, F].forEach(x =>
      per(Object.assign({ indirizzo: ind, lat: ll && ll[0], lng: ll && ll[1] }, comuni, x), c)
    );
  };
  fam(
    1,
    'Via Padova 112, 20127 Milano',
    [45.4985, 9.229],
    { casa: true, auto: true, figli: 'Luca (12/03/2015), Sara (05/09/2018)', livello: 4 },
    {
      nome: 'Marco',
      cognome: 'Rossi',
      sesso: 'M',
      tel: '+39 000 0000 101',
      nasc: '14/02/1979',
      email: 'marco.rossi@example.com',
      ruoli: 'resp cat',
      idoneo: true
    },
    {
      nome: 'Giulia',
      cognome: 'Bianchi',
      sesso: 'F',
      tel: '+39 000 0000 102',
      nasc: '03/06/1981',
      email: 'giulia.bianchi@example.com',
      ruoli: 'cat cant'
    }
  );
  fam(
    2,
    'Viale Monza 45, 20125 Milano',
    [45.4945, 9.218],
    { casa: true, auto: true, figli: 'Pietro (21/01/2012), Anna' } /* DIFETTO: figlia senza data */,
    {
      nome: 'Paolo',
      cognome: 'Colombo',
      sesso: 'M',
      tel: '+39 000 0000 103',
      nasc: '22/11/1975',
      email: 'paolo.colombo@example.com',
      ruoli: 'corr',
      idoneo: true
    },
    {
      nome: 'Chiara',
      cognome: 'Colombo',
      sesso: 'F',
      tel: '+39 000 0000 104',
      nasc: '09/09/1977',
      email: 'chiara.colombo@example',
      ruoli: 'lett'
    }
  ); /* DIFETTO: email non valida */
  fam(
    3,
    '',
    null,
    { auto: true, figli: 'Tommaso (30/07/2020)' } /* DIFETTO: indirizzo mancante */,
    {
      nome: 'Stefano',
      cognome: 'Ferrari',
      sesso: 'M',
      tel: '+39 000 0000 105',
      nasc: '17/04/1984',
      email: 'stefano.ferrari@example.com',
      ruoli: 'vice'
    },
    {
      nome: 'Laura',
      cognome: 'Greco',
      sesso: 'F',
      tel: '+39 000 0000 106',
      nasc: '28/12/1986',
      email: 'laura.greco@example.com',
      ruoli: 'cant'
    }
  );
  fam(
    4,
    'Via Lorenteggio 210, 20147 Milano',
    [45.4508, 9.129],
    {
      casa: true,
      auto: true,
      figli: 'Matilde (02/05/2010), Giovanni (19/10/2013), Irene (07/01/2017)',
      livello: 4
    },
    {
      nome: 'Andrea',
      cognome: 'Ricci',
      sesso: 'M',
      tel: '+39 000 0000 107',
      nasc: '05/08/1972',
      email: 'andrea.ricci@example.com',
      ruoli: 'did',
      idoneo: true
    },
    {
      nome: 'Elena',
      cognome: 'Ricci',
      sesso: 'F',
      tel: '+39 000 0000 108',
      nasc: '14/03',
      email: 'elena.ricci@example.com',
      ruoli: 'did'
    }
  ); /* DIFETTO: anno di nascita mancante */
  fam(
    5,
    'Corso Buenos Aires 33, 20124 Milano',
    [45.479, 9.208],
    { casa: true, livello: 2 },
    {
      nome: 'Davide',
      cognome: 'Marino',
      sesso: 'M',
      tel: '+39 000 0000 109',
      nasc: '11/11/1988',
      email: 'davide.marino@example.com',
      ruoli: 'ost',
      forza: true
    },
    { nome: 'Paola', cognome: 'Conti', sesso: 'F', tel: '+39 000 0000 110', nasc: '25/02/1990' }
  ); /* email assente: facoltativa, non è un difetto */
  per({
    nome: 'Francesca',
    cognome: 'Bruno',
    sesso: 'F',
    tel: '+39 000 0000 111',
    nasc: '19/05/1983',
    email: 'francesca.bruno@example.com',
    indirizzo: 'Via Solari 15, 20144 Milano',
    lat: 45.456,
    lng: 9.168,
    casa: true,
    ruoli: 'carisma',
    carismaNota: 'Monastero'
  });
  per({
    nome: 'Matteo',
    cognome: 'Gallo',
    sesso: 'M',
    tel: '',
    nasc: '02/10/1992',
    email: 'matteo.gallo@example.com',
    indirizzo: 'Via Ripamonti 88, 20141 Milano',
    lat: 45.442,
    lng: 9.201,
    auto: true,
    ruoli: 'cant',
    idoneo: true
  }); /* DIFETTO: telefono mancante */
  per({
    nome: 'Silvia',
    cognome: 'Costa',
    sesso: 'F',
    tel: '12 34',
    nasc: '30/01/1995',
    email: 'silvia.costa@example.com',
    indirizzo: 'Via Washington 70, 20146 Milano',
    lat: 45.464,
    lng: 9.153,
    ruoli: 'cant',
    dispS: false
  }); /* DIFETTO: telefono non valido */
  per({
    nome: 'Giorgio',
    cognome: 'Fontana',
    sesso: 'M',
    tel: '+39 000 0000 114',
    nasc: '08/07/1969',
    email: 'giorgio.fontana@example.com',
    indirizzo: 'Via Farini 40, 20159 Milano',
    lat: null,
    lng: null,
    casa: true,
    auto: true,
    ruoli: 'capoc',
    dispM: false
  }); /* DIFETTO: indirizzo non sulla mappa */
  per({
    nome: 'Teresa',
    cognome: 'Moretti',
    sesso: 'F',
    tel: '+39 000 0000 115',
    nasc: '',
    indirizzo: 'Via Cenisio 22, 20154 Milano',
    lat: 45.487,
    lng: 9.164,
    ruoli: 'lett',
    livello: 1
  }); /* DIFETTO: data di nascita mancante */
  per({
    nome: 'Alex',
    cognome: 'Santoro',
    sesso: '',
    tel: '+39 000 0000 116',
    nasc: '16/09/1998',
    email: 'alex.santoro@example.com',
    indirizzo: 'Via Vigevano 9, 20144 Milano',
    lat: 45.455,
    lng: 9.172,
    ruoli: 'lett'
  }); /* DIFETTO: sesso non indicato */
  per({
    nome: 'Emanuele',
    cognome: 'Barbieri',
    sesso: 'M',
    tel: '+39 000 0000 117',
    nasc: '12/12/1965',
    email: 'emanuele.barbieri@example.com',
    indirizzo: 'Via Torino 51, 20123 Milano',
    lat: 45.46,
    lng: 9.185,
    ruoli: 'pres'
  });
  per({
    nome: 'Marta',
    cognome: 'Leone',
    sesso: 'F',
    tel: '+39 000 0000 118',
    nasc: '04/04/1987',
    email: 'marta.leone@example.com',
    indirizzo: 'Via Novara 160, 20153 Milano',
    lat: 45.48,
    lng: 9.135,
    ruoli: 'carisma',
    carismaNota: 'Missione in Asia'
  });
  per({
    nome: 'Roberto',
    cognome: 'Serra',
    sesso: 'M',
    tel: '',
    nasc: '21/03/1970',
    indirizzo: 'Viale Certosa 12, 20155 Milano',
    lat: 45.492,
    lng: 9.15,
    livello: -1
  }); /* non attivo (Ha lasciato): escluso dai controlli */
  per({
    nome: 'Rita',
    cognome: 'Villa',
    sesso: 'F',
    tel: '+39 000 0000 120',
    nasc: '10/10/1940',
    indirizzo: 'Via Palmanova 7, 20132 Milano',
    lat: 45.505,
    lng: 9.237,
    livello: 0
  }); /* Salita al Padre */
  if (n > out.length) aggiuntive(n, out, per, fam);
  out.sort((a, b) => a.cognome.localeCompare(b.cognome, 'it') || (a.sesso < b.sesso ? 1 : -1));
  /* cronologia di esempio nel calendario */
  const byId = new Map(out.map(p => [p.id, p]));
  const um = new Map();
  out.forEach(p => {
    const k = p.coppiaId != null ? 'c' + p.coppiaId : 's' + p.id;
    if (!um.has(k)) um.set(k, []);
    um.get(k).push(p.id);
  });
  const tutte = [...um.values()];
  const eventi = [];
  let eid = 1;
  const lastDow = (dow, k) => {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - 1);
    while (d.getDay() !== dow) d.setDate(d.getDate() - 1);
    d.setDate(d.getDate() - 7 * (k - 1));
    return d;
  };
  const gruppoS = sz => {
    const us = sh(
      tutte.filter(
        u =>
          !u.some(i => byId.get(i).escludi || byId.get(i).livello <= 1 || byId.get(i).ruoli.carisma)
      )
    );
    const g = [];
    let n = 0;
    for (const u of us) {
      if (n >= sz) break;
      if (n + u.length <= sz + 1) {
        g.push(u);
        n += u.length;
      }
    }
    return g;
  };
  for (let k = 1; k <= 26; k++) {
    const d = lastDow(6, k),
      g = gruppoS(7);
    eventi.push({
      id: 'e' + eid++,
      tipo: 'sabato',
      titolo: "Preparazione dell'Eucaristia",
      inizio: ymd(d) + 'T21:00',
      fine: ymd(d) + 'T23:00',
      luogo: 'Luogo A (esempio), Via Esempio 1, 20100 Milano',
      descrizione: '',
      unita: g,
      membri: g.flat()
    });
  }
  const attive = tutte.filter(
      u => !u.some(i => byId.get(i).livello < 1 || byId.get(i).ruoli.carisma)
    ),
    nG = Math.max(
      6,
      Math.round(attive.flat().length / 7)
    ); /* Parola: solo i fratelli attivi, gruppi da circa 7 */
  for (let k = 1; k <= 5; k++) {
    const d = lastDow(2, k),
      us = sh(attive),
      gr = Array.from({ length: nG }, () => ({ unita: [], n: 0, resp: null }));
    us.forEach(u => {
      const m = Math.min(...gr.map(g => g.n)),
        c = gr.filter(g => g.n === m),
        g = c[Math.floor(f() * c.length)];
      g.unita.push(u);
      g.n += u.length;
    });
    gr.forEach(g => {
      const r = g.unita
        .flat()
        .filter(i => ['resp', 'vice', 'corr'].some(x => byId.get(i).ruoli[x]));
      g.resp = r.length
        ? r[Math.floor(f() * r.length)]
        : Math.min(...g.unita[Math.floor(f() * g.unita.length)]);
    }); /* responsabile del gruppo: chi ha un ruolo di responsabilità, se c'è */
    eventi.push({
      id: 'e' + eid++,
      tipo: 'martedi',
      titolo: 'Gruppi nelle case',
      inizio: ymd(d) + 'T21:00',
      fine: ymd(d) + 'T23:00',
      luogo: '',
      descrizione: '',
      gruppi: gr.map(g => ({ unita: g.unita, resp: g.resp })),
      membri: us.flat()
    });
  }
  eventi
    .filter(e => e.tipo === 'sabato')
    .slice(0, 4)
    .forEach(e =>
      e.membri.forEach(id => {
        byId.get(id).ciclo = 1;
      })
    );
  return { persone: out, eventi };
}

/* v0.69.2: comunità dimostrativa di 70 fratelli (predefinita; ?demo=N per altre misure, da 20 a 200).
   I primi 20 sono quelli fissi di genera(); gli altri sono generati con una casualità ripetibile e separata da quella
   del calendario. Coerenza voluta: chi partecipa di più ha più ruoli (Assiduo: un servizio principale e spesso un
   secondo; Regolare: di norma uno; Saltuario: talvolta uno; Occasionale: nessuno). Didascali e catechisti sono
   coppie (RUOLI_COPPIA). Un presbitero, un carisma, un fratello che ha lasciato. Pochi difetti voluti, commentati
   «DIFETTO». Solo dati inventati: telefoni +39 000…, email @example.com, numeri civici casuali. */
function aggiuntive(n, out, per, fam) {
  const g = rng(70070),
    pick = a => a[Math.floor(g() * a.length)],
    tra = (a, b) => a + Math.floor(g() * (b - a + 1)),
    sì = p => g() < p;
  /* senza i nomi dei figli dei 20 fissi (Luca, Sara, Pietro, Anna, Tommaso, Matilde, Giovanni, Irene), cercati dai test */
  const NM = [
    'Alessandro',
    'Federico',
    'Simone',
    'Riccardo',
    'Lorenzo',
    'Filippo',
    'Nicola',
    'Enrico',
    'Michele',
    'Fabio',
    'Claudio',
    'Massimo',
    'Antonio',
    'Daniele',
    'Giacomo',
    'Alberto',
    'Gabriele',
    'Vincenzo',
    'Mattia',
    'Samuele'
  ];
  const NF = [
    'Valentina',
    'Federica',
    'Alessia',
    'Martina',
    'Ilaria',
    'Roberta',
    'Cristina',
    'Monica',
    'Barbara',
    'Lucia',
    'Elisa',
    'Beatrice',
    'Camilla',
    'Giorgia',
    'Caterina',
    'Veronica',
    'Benedetta',
    'Agnese',
    'Noemi',
    'Serena',
    'Daniela'
  ];
  const CG = [
    'Rinaldi',
    'Caruso',
    'Ferri',
    'Galli',
    'Martini',
    'Lombardi',
    'Testa',
    'Mariani',
    'Pellegrini',
    'Palumbo',
    'Sala',
    'Fabbri',
    'Bellini',
    'Benedetti',
    'Guerra',
    'Monti',
    'Parisi',
    'Cattaneo',
    'Sartori',
    'Longo',
    'Vitale',
    'Gentile',
    'Morelli',
    'Ferraro',
    "D'Amico",
    'Bernardi',
    'Rizzo',
    'Grassi',
    'Marchetti',
    'Orlando',
    'Villani',
    'Neri',
    'Mancini',
    'Lombardo',
    'Ruggiero',
    'Basile',
    'Fiore',
    'Coppola',
    'De Luca',
    'Valentini',
    'Silvestri',
    'Farina',
    'Piras',
    'Messina',
    'Bassi',
    'Riva',
    'Donati',
    'Pagano'
  ];
  const VIE = [
    'Via Mecenate',
    'Viale Lombardia',
    'Via Inganni',
    'Via Washington',
    'Via Novara',
    'Viale Fulvio Testi',
    'Via Ornato',
    'Via Tortona',
    'Via Bergognone',
    'Via Plana',
    'Via Ripamonti',
    'Viale Corsica',
    'Via Stradivari',
    'Via Gallarate',
    'Via Comasina',
    'Via dei Missaglia',
    'Via Lorenteggio',
    'Via Padova',
    'Via Pacini',
    'Via Imbonati',
    'Viale Zara',
    'Via Giambellino'
  ];
  const usati = new Set(out.map(p => p.cognome));
  const cogn = () => {
    let c,
      t = 0;
    do c = pick(CG);
    while (usati.has(c) && ++t < 60);
    usati.add(c);
    return c;
  }; /* esaurita la lista, i cognomi si ripetono */
  const data = (a, b) =>
    `${String(tra(1, 28)).padStart(2, '0')}/${String(tra(1, 12)).padStart(2, '0')}/${tra(a, b)}`;
  const posto = () => ({
    indirizzo: `${pick(VIE)} ${tra(1, 180)}, 201${String(tra(21, 62)).padStart(2, '0')} Milano`,
    lat: +(45.44 + g() * 0.08).toFixed(4),
    lng: +(9.12 + g() * 0.13).toFixed(4)
  });
  const liv = () => pick([4, 4, 4, 3, 3, 3, 3, 3, 2, 2, 1]); /* media vicina a 3 (Regolare) */
  let tel = 200,
    c = 100,
    k = 0,
    rot = 0,
    cop = 0;
  const T = () => '+39 000 0000 ' + tel++;
  const em = (no, co) => (no + '.' + co).toLowerCase().replace(/[^a-z.]/g, '') + '@example.com';
  /* servizio principale a rotazione, così le famiglie di ruoli restano bilanciate; il capo (capoc, capol) e la responsabilità
     (resp, vice, corr) vanno solo a chi partecipa sempre */
  const FAM = ['lett', 'cant', 'ost', 'lett', 'cant', 'resp'];
  const serv = (l, m) => {
    const f = FAM[rot++ % FAM.length];
    if (f === 'resp') return l >= 4 ? pick(['vice', 'corr', 'corr']) : m ? 'ost' : 'lett';
    if (f === 'cant') return l >= 4 && sì(0.35) ? 'capoc' : 'cant';
    if (f === 'lett') return l >= 4 && sì(0.35) ? 'capol' : 'lett';
    return f;
  };
  const ruoli = (l, m) => {
    if (l <= 1) return '';
    if (l === 2) return sì(0.4) ? pick(['lett', 'ost', 'cant']) : '';
    const r = [serv(l, m)];
    if (l >= 4 && sì(0.6)) {
      const x = serv(3, m);
      if (
        x !== r[0] &&
        !(['cant', 'capoc'].includes(x) && ['cant', 'capoc'].includes(r[0])) &&
        !(['lett', 'capol'].includes(x) && ['lett', 'capol'].includes(r[0]))
      )
        r.push(x);
    } else if (l === 3 && sì(0.15)) {
      const x = pick(['ost', 'lett', 'cant']);
      if (x !== r[0]) r.push(x);
    }
    return [...new Set(r)].join(' ');
  };
  const DIF = {
    4: 'ind',
    10: 'email',
    14: 'tel',
    22: 'nasc'
  }; /* DIFETTO: un caso per tipo, nei numeri di unità indicati */
  while (out.length < n) {
    k++;
    const dif = DIF[k] || '';
    if (k === 8 && out.length < n) {
      per(
        Object.assign(posto(), {
          nome: 'Ugo',
          cognome: cogn(),
          sesso: 'M',
          tel: T(),
          nasc: '02/03/1961',
          email: '',
          auto: true,
          ruoli: 'pres',
          livello: 4
        })
      );
      continue;
    } /* presbitero della comunità */
    if (k === 17 && out.length < n) {
      per(
        Object.assign(posto(), {
          nome: 'Lucia',
          cognome: cogn(),
          sesso: 'F',
          tel: T(),
          nasc: '11/06/1994',
          email: '',
          ruoli: 'carisma',
          carismaNota: 'Itinerante',
          livello: 3
        })
      );
      continue;
    }
    if (k === 26 && out.length < n) {
      per(
        Object.assign(posto(), {
          nome: 'Carlo',
          cognome: cogn(),
          sesso: 'M',
          tel: '',
          nasc: '09/09/1966',
          email: '',
          livello: -1
        })
      );
      continue;
    } /* ha lasciato */
    if (n - out.length >= 2 && k % 3 !== 0) {
      /* due famiglie ogni singolo */
      const co = cogn(),
        m = pick(NM),
        f = pick(NF),
        an = tra(1962, 1994),
        l = liv(),
        nf = l >= 3 ? tra(1, 5) : tra(0, 3),
        fig = Array.from(
          { length: nf },
          () => pick(NM.concat(NF)) + ' (' + data(Math.max(an + 24, 2000), 2024) + ')'
        ).join(', ');
      const pp = posto();
      if (dif === 'ind') {
        pp.indirizzo = '';
        pp.lat = null;
        pp.lng = null;
      } /* DIFETTO: indirizzo mancante */
      let rm = ruoli(l, true),
        rf = ruoli(l, false);
      if (l >= 4 && !/resp|vice|corr/.test(rm)) {
        rm = ('corr ' + rm).trim();
        rf = ('corr ' + rf).trim();
      } /* corresponsabili in coppia, tra gli assidui */
      if (l >= 3 && cop++ % 3 === 0) {
        const cp = sì(0.5) ? 'did' : 'cat';
        rm = (rm + ' ' + cp).trim();
        rf = (rf + ' ' + cp).trim();
      } /* didascali e catechisti in coppia */
      fam(
        ++c,
        pp.indirizzo,
        pp.lat == null ? null : [pp.lat, pp.lng],
        {
          casa: nf >= 2 || sì(0.5),
          auto: sì(0.85),
          figli: fig,
          livello: l,
          dispS: sì(0.92),
          dispM: sì(0.92)
        },
        {
          nome: m,
          cognome: co,
          sesso: 'M',
          tel: T(),
          nasc: data(an, an),
          email: dif === 'email' ? m.toLowerCase() + '@example' : em(m, co),
          ruoli: rm,
          idoneo: l >= 4 && sì(0.6)
        } /* DIFETTO: email non valida */,
        {
          nome: f,
          cognome: sì(0.4) ? co : cogn(),
          sesso: 'F',
          tel: dif === 'tel' ? '' : T(),
          nasc: dif === 'nasc' ? '' : data(an + tra(-3, 3), an + tra(-3, 3)),
          email: sì(0.7) ? em(f, co) : '',
          ruoli: rf,
          idoneo: l >= 4 && sì(0.3)
        }
      ); /* DIFETTO: telefono o data di nascita mancanti */
    } else {
      const s = sì(0.5) ? 'M' : 'F',
        no = pick(s === 'M' ? NM : NF),
        co = cogn(),
        pp = posto(),
        l = liv();
      per(
        Object.assign(pp, {
          nome: no,
          cognome: co,
          sesso: s,
          tel: dif === 'tel' ? '' : T(),
          nasc: data(1955, 2003),
          email: sì(0.8) ? em(no, co) : '',
          auto: sì(0.5),
          casa: sì(0.25),
          ruoli: ruoli(l, s === 'M'),
          livello: l,
          idoneo: l >= 4 && sì(0.3),
          dispS: sì(0.92),
          dispM: sì(0.92)
        })
      );
    }
  }
}
