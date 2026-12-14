/* ---- Luogo «Case dei fratelli» (v0.79.1): luogo della comunità senza indirizzo ----
   Il luogo ha `casa: true`: niente geocodifica né pin. Nel campo luogo dell'evento si scrive il suo nome,
   seguito da «: » e dalla casa del singolo incontro, se indicata (es. «Case dei fratelli: Casa Bianchi»).
   Solo function: chiamate anche da moduli precedenti. */
function luogoTesto(l) {
  return l.nome + (l.ind && !l.casa ? ', ' + l.ind : '');
}
function luogoCasaDi(t) {
  t = String(t || '');
  const pre = n => n && (t === n || t.startsWith(n + ': '));
  return (
    (S.luoghi || []).find(l => l.casa && (pre(l.nome) || pre('Case dei fratelli'))) || null
  );
}
/* v0.84: il luogo «Nelle case» c'è sempre (identificativo fisso 9999 se manca) e non si elimina;
   «Case dei fratelli» (v0.79.1) si rinomina. Restituisce 1 se ha aggiunto o rinominato. */
function luoghiCasaNorm(lu) {
  const c = lu.filter(l => l.casa);
  if (c.length) {
    if (c[0].nome === 'Case dei fratelli' || !c[0].nome.trim()) {
      c[0].nome = 'Nelle case';
      return 1;
    }
    return 0;
  }
  lu.unshift({ id: 9999, nome: 'Nelle case', ind: '', lat: null, lng: null, casa: true });
  return 1;
}
function luogoCasaTesto(t) {
  const l = luogoCasaDi(t);
  if (!l) return '';
  const n = t === l.nome || t.startsWith(l.nome + ': ') ? l.nome : 'Case dei fratelli';
  return t.length > n.length ? t.slice(n.length + 2) : '';
}
/* opzioni del menu dei luoghi: il luogo «Case» resta scelto anche con la casa scritta */
function luoghiOpzioni(sel) {
  const lc = luogoCasaDi(sel);
  return (S.luoghi || [])
    .map(l => {
      const v = luogoTesto(l),
        on = v === sel || l === lc;
      return `<option value="${esc(v)}"${on ? ' selected' : ''}>${esc(l.nome)}</option>`;
    })
    .join('');
}
function luogoInElenco(t) {
  return !t || !!luogoCasaDi(t) || (S.luoghi || []).some(l => luogoTesto(l) === t);
}
function luogoCasaHtml(pre, val) {
  const on = !!luogoCasaDi(val);
  return `<div class="fld" id="${pre}-casa-w"${on ? '' : ' hidden'}><input type="text" id="${pre}-casa" placeholder="Casa dell'incontro (facoltativo, es. Casa Bianchi)" value="${esc(luogoCasaTesto(val))}"></div>`;
}
/* mostra il campo giusto dopo la scelta nel menu: «Altro luogo…» o la casa */
function luogoSceltaAgg(pre, root) {
  const v = $('#' + pre + '-luogo', root).value,
    alt = $('#' + pre + '-alt-w', root),
    cw = $('#' + pre + '-casa-w', root);
  if (alt) alt.hidden = v !== '__alt';
  if (cw) cw.hidden = !luogoCasaDi(v);
}
function luogoLeggi(pre, root) {
  const v = $('#' + pre + '-luogo', root).value;
  if (v === '__alt') return $('#' + pre + '-alt', root).value.trim();
  const l = luogoCasaDi(v),
    c = $('#' + pre + '-casa', root);
  const tx = l && c ? c.value.trim().replace(/\s+/g, ' ') : '';
  return l ? l.nome + (tx ? ': ' + tx : '') : v;
}
function luogoCasaAggiungi() {
  if ((S.luoghi || []).some(l => l.casa)) {
    toast('Il luogo «Nelle case» esiste già.');
    return null;
  }
  const l = {
    id: S.luoghi.reduce((m, x) => Math.max(m, x.id), 0) + 1,
    nome: 'Nelle case',
    ind: '',
    lat: null,
    lng: null,
    casa: true
  };
  S.luoghi.push(l);
  modificato("Luogo d'incontro aggiunto: Nelle case");
  return l;
}
if (window.__tesseract)
  Object.assign(window.__tesseract, {
    luogoCasaDi,
    luogoCasaTesto,
    luogoLeggi,
    luogoTesto,
    luogoCasaAggiungi,
    luoghiCasaNorm,
    daFile
  });
