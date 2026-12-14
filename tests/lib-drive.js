// Drive simulato per i test del salvataggio (v0.74): cartelle, file, cestino, spostamenti, rinomina.
// Gestisce le richieste che Tesseract invia a Drive; le altre richieste a googleapis ricevono una risposta vuota.
'use strict';

function driveSimulato() {
  const D = { file: new Map(), n: 0, richieste: [] };
  D.cartella = (nome, padre) => {
    const id = 'C' + ++D.n;
    D.file.set(id, { id, name: nome, mime: 'folder', parents: [padre || 'root'], trashed: false });
    return id;
  };
  D.crea = (nome, dati, padre) => {
    const id = 'F' + ++D.n;
    D.file.set(id, {
      id,
      name: nome,
      mime: 'application/json',
      parents: [padre],
      trashed: false,
      mod: 'T' + D.n,
      body: typeof dati === 'string' ? dati : JSON.stringify(dati)
    });
    return id;
  };
  D.percorso = p => {
    let id = 'root';
    for (const s of p.split('/')) {
      const f = [...D.file.values()].find(x => x.mime === 'folder' && !x.trashed && x.name === s && x.parents.includes(id));
      id = f ? f.id : D.cartella(s, id);
    }
    return id;
  };
  D.json = id => JSON.parse(D.file.get(id).body);
  D.inCartella = (c, tutti) => [...D.file.values()].filter(f => f.parents.includes(c) && f.mime !== 'folder' && (tutti || !f.trashed));
  const meta = f => ({ id: f.id, name: f.name, modifiedTime: f.mod, parents: f.parents, trashed: f.trashed, size: f.body ? String(f.body.length) : undefined });
  D.rete = r => {
    const rq = r.request(), u = rq.url(), m = rq.method();
    if (!/googleapis\.com/.test(u)) return false;
    const js = (o, st) => { r.fulfill({ status: st || 200, contentType: 'application/json', body: JSON.stringify(o) }); return true; };
    const url = new URL(u), q = url.searchParams;
    D.richieste.push(m + ' ' + decodeURIComponent(url.pathname + url.search));
    if (!/\/drive\/v3\/files/.test(url.pathname)) return js({ items: [], files: [] });
    const idm = /\/files\/([^/?]+)$/.exec(url.pathname), id = idm && idm[1];
    if (m === 'GET' && !id) {
      const qq = q.get('q') || '';
      let l = [...D.file.values()];
      if (/trashed=false/.test(qq)) l = l.filter(f => !f.trashed);
      const nm = /name='((?:[^'\\]|\\.)*)'/.exec(qq);
      if (nm) l = l.filter(f => f.name === nm[1].replace(/\\(.)/g, '$1'));
      const nc = /name contains '([^']*)'/.exec(qq);
      if (nc) l = l.filter(f => f.name.includes(nc[1]));
      const pa = /'([^']+)' in parents/.exec(qq);
      if (pa) l = l.filter(f => f.parents.includes(pa[1]));
      if (/mimeType='application\/vnd.google-apps.folder'/.test(qq)) l = l.filter(f => f.mime === 'folder');
      if (/mimeType='application\/json'/.test(qq)) l = l.filter(f => f.mime === 'application/json');
      return js({ files: l.map(meta) });
    }
    if (m === 'POST' && /\/upload\//.test(url.pathname)) {
      const b = rq.postData() || '';
      const mt = JSON.parse(b.split('\r\n\r\n')[1].split('\r\n--')[0]);
      const corpo = b.split('\r\n\r\n').slice(2).join('\r\n\r\n').replace(/\r\n--[^\r\n]*--$/, '');
      const nid = D.crea(mt.name, corpo, (mt.parents || ['root'])[0]);
      return js(meta(D.file.get(nid)));
    }
    if (m === 'POST' && !id) {
      const mt = JSON.parse(rq.postData() || '{}');
      return js({ id: D.cartella(mt.name, (mt.parents || ['root'])[0]) });
    }
    const f = id && D.file.get(id);
    if (!f) return js({ error: { code: 404, message: 'File not found: ' + id } }, 404);
    if (m === 'GET' && q.get('alt') === 'media') { r.fulfill({ status: 200, contentType: 'application/json', body: f.body }); return true; }
    if (m === 'GET') return js(meta(f));
    if (m === 'PATCH' && /\/upload\//.test(url.pathname)) { f.body = rq.postData(); f.mod = 'T' + ++D.n; return js(meta(f)); }
    if (m === 'PATCH') {
      const b = JSON.parse(rq.postData() || '{}');
      if (b.name) f.name = b.name;
      if (b.trashed !== undefined) f.trashed = b.trashed;
      if (q.get('removeParents')) f.parents = f.parents.filter(p => !q.get('removeParents').split(',').includes(p));
      if (q.get('addParents')) f.parents.push(q.get('addParents'));
      f.mod = 'T' + ++D.n;
      return js(meta(f));
    }
    if (m === 'DELETE') { D.file.delete(id); r.fulfill({ status: 204, body: '' }); return true; }
    return js({});
  };
  return D;
}

// Simula l'accesso con Google (token valido) e apre il file dati come all'avvio.
async function accediSimulato(page) {
  await page.evaluate(async () => {
    const T = window.__tesseract;
    Object.assign(T.G, { tok: 't', exp: Date.now() + 3600e3, email: 'prova@example.com' });
    await T.avviaGoogle();
  });
}

module.exports = { driveSimulato, accediSimulato };
