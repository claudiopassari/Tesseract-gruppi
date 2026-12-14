/*
  RICEVITORE TESSERACT - raccolta anagrafica
  Versione 1 (per Tesseract v0.41)

  Programma da installare una sola volta nell'account Google della comunita'
  (https://script.google.com). Riceve i moduli compilati dalle persone, li salva
  nella cartella «Tesseract / Raccolta anagrafiche» del Drive e li consegna a
  Tesseract soltanto quando il responsabile preme «Controlla risposte».

  Istruzioni complete: in Tesseract, menu «Raccolta online».

  1. Sostituire il valore di CHIAVE_AMMINISTRATORE con una chiave a scelta
     (almeno 16 caratteri, lettere e cifre). Non e' una password di Google.
  2. Distribuisci > Nuova distribuzione > Applicazione web:
       Esegui come: Me
       Chi ha accesso: Chiunque
  3. Copiare l'URL che termina con /exec in Tesseract.

  Dopo ogni modifica al codice occorre una nuova distribuzione
  (Distribuisci > Gestisci distribuzioni > modifica > Nuova versione).
*/

var CHIAVE_AMMINISTRATORE = 'SCEGLI-UNA-CHIAVE-LUNGA';
var PERCORSO = ['Tesseract', 'Raccolta anagrafiche'];
var SOTTOCARTELLA_ELABORATE = 'Elaborate';
var MAX_IN_ATTESA = 300;
var MAX_CARATTERI = 8000;
var MAX_ELENCO = 100;
var FUSO = 'Europe/Rome';

function risposta_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function props_() {
  return PropertiesService.getScriptProperties();
}

function oggi_() {
  return Utilities.formatDate(new Date(), FUSO, 'yyyy-MM-dd');
}

/* Stato effettivo: la raccolta accetta dati solo se aperta e non scaduta. */
function stato_() {
  var p = props_();
  var aperta = p.getProperty('aperta') === '1';
  var scade = p.getProperty('scade') || '';
  var scaduta = !!scade && oggi_() > scade;
  return {
    aperta: aperta,
    scade: scade,
    scaduta: scaduta,
    attiva: aperta && !scaduta && !!p.getProperty('codice'),
    codice: p.getProperty('codice') || ''
  };
}

function amministratore_(adm) {
  if (!CHIAVE_AMMINISTRATORE || CHIAVE_AMMINISTRATORE === 'SCEGLI-UNA-CHIAVE-LUNGA' || CHIAVE_AMMINISTRATORE.length < 12) return false;
  if (String(adm || '') !== CHIAVE_AMMINISTRATORE) {
    Utilities.sleep(800);
    return false;
  }
  return true;
}

function cartella_(creare) {
  var f = DriveApp.getRootFolder();
  for (var i = 0; i < PERCORSO.length; i++) {
    var it = f.getFoldersByName(PERCORSO[i]);
    if (it.hasNext()) {
      f = it.next();
    } else if (creare) {
      f = f.createFolder(PERCORSO[i]);
    } else {
      return null;
    }
  }
  return f;
}

function sottocartella_(padre, nome) {
  var it = padre.getFoldersByName(nome);
  return it.hasNext() ? it.next() : padre.createFolder(nome);
}

function contaInAttesa_() {
  var c = cartella_(false);
  if (!c) return 0;
  var n = 0, it = c.getFiles();
  while (it.hasNext()) { it.next(); n++; }
  return n;
}

function inCartella_(file, cartella) {
  var it = file.getParents();
  while (it.hasNext()) {
    if (it.next().getId() === cartella.getId()) return true;
  }
  return false;
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.az === 'stato' && p.k) return risposta_(statoPubblico_(p.k));
  return risposta_({ ok: true, msg: 'Ricevitore Tesseract attivo.' });
}

function doPost(e) {
  var o;
  try {
    o = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (x) {
    return risposta_({ ok: false, err: 'richiesta' });
  }
  try {
    switch (o.az) {
      case 'stato': return risposta_(o.adm ? statoAmministratore_(o) : statoPubblico_(o.k));
      case 'invia': return risposta_(invia_(o));
      case 'elenco': return risposta_(elenco_(o));
      case 'esito': return risposta_(esito_(o));
      case 'imposta': return risposta_(imposta_(o));
      default: return risposta_({ ok: false, err: 'azione' });
    }
  } catch (x) {
    return risposta_({ ok: false, err: 'interno', dett: String(x && x.message || x).slice(0, 200) });
  }
}

/* Visibile al modulo: indica soltanto se si puo' inviare. */
function statoPubblico_(k) {
  var s = stato_();
  if (!s.codice || String(k || '') !== s.codice) return { ok: true, attiva: false, motivo: 'codice' };
  if (s.scaduta) return { ok: true, attiva: false, motivo: 'scaduta' };
  if (!s.aperta) return { ok: true, attiva: false, motivo: 'chiusa' };
  return { ok: true, attiva: true };
}

function statoAmministratore_(o) {
  if (!amministratore_(o.adm)) return { ok: false, err: 'chiave' };
  var s = stato_();
  return { ok: true, aperta: s.aperta, scade: s.scade, scaduta: s.scaduta, codice: s.codice, inAttesa: contaInAttesa_() };
}

function invia_(o) {
  var sp = statoPubblico_(o.k);
  if (!sp.attiva) return { ok: false, err: sp.motivo };
  var t = String(o.testo || '').replace(/\r\n?/g, '\n');
  if (t.length < 40 || t.length > MAX_CARATTERI) return { ok: false, err: 'formato' };
  if (t.indexOf('TESSERACT - RACCOLTA ANAGRAFICA') < 0 || !/^\s*DATI DELLA (FAMIGLIA|CASA)\s*$/m.test(t)) return { ok: false, err: 'formato' };
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (contaInAttesa_() >= MAX_IN_ATTESA) return { ok: false, err: 'piena' };
    var c = cartella_(true);
    var nome = 'R_' + Utilities.formatDate(new Date(), FUSO, 'yyyyMMdd_HHmmss') + '_' + Math.floor(Math.random() * 9000 + 1000) + '.txt';
    var f = c.createFile(nome, t, 'text/plain');
    f.setDescription('Ricevuto il ' + new Date().toISOString());
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

function elenco_(o) {
  if (!amministratore_(o.adm)) return { ok: false, err: 'chiave' };
  var c = cartella_(false);
  var r = [], totale = 0;
  if (c) {
    var it = c.getFiles();
    while (it.hasNext()) {
      var f = it.next();
      totale++;
      if (r.length < MAX_ELENCO) {
        r.push({ id: f.getId(), nome: f.getName(), ric: f.getDateCreated().toISOString(), testo: f.getBlob().getDataAsString('UTF-8') });
      }
    }
  }
  r.sort(function (a, b) { return a.ric < b.ric ? -1 : a.ric > b.ric ? 1 : 0; });
  return { ok: true, voci: r, totale: totale };
}

/* acc: spostate in «Elaborate»; scar: spostate nel cestino di Drive (recuperabili per 30 giorni). */
function esito_(o) {
  if (!amministratore_(o.adm)) return { ok: false, err: 'chiave' };
  var c = cartella_(false);
  if (!c) return { ok: true, acc: 0, scar: 0 };
  var acc = 0, scar = 0, el = null;
  (o.acc || []).slice(0, 500).forEach(function (id) {
    try {
      var f = DriveApp.getFileById(id);
      if (!inCartella_(f, c)) return;
      if (!el) el = sottocartella_(c, SOTTOCARTELLA_ELABORATE);
      f.moveTo(el);
      acc++;
    } catch (x) { }
  });
  (o.scar || []).slice(0, 500).forEach(function (id) {
    try {
      var f = DriveApp.getFileById(id);
      if (!inCartella_(f, c)) return;
      f.setTrashed(true);
      scar++;
    } catch (x) { }
  });
  return { ok: true, acc: acc, scar: scar };
}

function codiceNuovo_() {
  var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
  for (var i = 0; i < 8; i++) s += a.charAt(Math.floor(Math.random() * a.length));
  return s;
}

/* Campi facoltativi: aperta (true/false), scade ('AAAA-MM-GG' oppure ''), codice ('nuovo'). */
function imposta_(o) {
  if (!amministratore_(o.adm)) return { ok: false, err: 'chiave' };
  var p = props_();
  if (typeof o.aperta === 'boolean') p.setProperty('aperta', o.aperta ? '1' : '0');
  if (typeof o.scade === 'string') {
    if (o.scade && !/^\d{4}-\d{2}-\d{2}$/.test(o.scade)) return { ok: false, err: 'data' };
    p.setProperty('scade', o.scade);
  }
  if (o.codice === 'nuovo' || !p.getProperty('codice')) p.setProperty('codice', codiceNuovo_());
  cartella_(true);
  return statoAmministratore_(o);
}
