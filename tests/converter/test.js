// Run with: node test/test.js
const fs = require('fs'), path = require('path');
const P = require('../../public/roas/parser.js');
let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log('FAIL: ' + msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), msg + ' | got ' + JSON.stringify(a) + ' expected ' + JSON.stringify(b));
const near = (a, b, msg) => ok(a !== null && Math.abs(a - b) < 0.005, msg + ' | got ' + a + ' expected ' + b);
const S = (n) => fs.readFileSync(path.join(__dirname, 'sample', n), 'utf8');

// ---- numbers ----
eq(P.parseNumber('$1,234.56', '.'), 1234.56, 'us number');
eq(P.parseNumber('1.234,56 \u20AC', ','), 1234.56, 'eu number');
eq(P.parseNumber('1 234,56', ','), 1234.56, 'space thousands');
eq(P.parseNumber('(12.00)', '.'), -12, 'parentheses negative');
eq(P.parseNumber('-45.00', '.'), -45, 'negative');
eq(P.parseNumber('$309.43 MXN', '.'), 309.43, 'trailing code');
eq(P.parseNumber('1,234', '.'), 1234, 'thousands comma');
eq(P.parseNumber('1,234', ','), 1.234, 'decimal comma hint');
eq(P.parseNumber('', '.'), null, 'empty');
eq(P.detectDecimal(['12,50', '1.234,00', '5,00']), ',', 'detect decimal comma');
eq(P.detectDecimal(['12.50', '1,234.00']), '.', 'detect decimal dot');

// ---- dates ----
eq(P.parseDate('10/04/2026', false), '2026-10-04', 'month first');
eq(P.parseDate('10/04/2026', true), '2026-04-10', 'day first');
eq(P.parseDate('2026-10-04'), '2026-10-04', 'iso');
eq(P.parseDate('04.10.2026', true), '2026-10-04', 'dotted day first');
eq(P.parseDate('46000'), '2025-12-09', 'excel serial');
eq(P.parseDate('31/12/2026', false), '2026-12-31', 'impossible month falls back to day first');
eq(P.parseDate('nonsense'), null, 'bad date');
eq(P.detectDayFirst(['13/01/2026', '05/02/2026']), true, 'detect day first');
eq(P.detectDayFirst(['01/13/2026', '05/02/2026']), false, 'detect month first');
eq(P.detectDayFirst(['01/02/2026']), null, 'ambiguous');

// ---- csv text ----
const q = P.parseCSV('a,b\r\n"x, y","line1\nline2"\r\n');
eq(q.rows, [['a', 'b'], ['x, y', 'line1\nline2']], 'quoted fields and newline');
eq(P.detectDelimiter('a;b;c\n1;2;3'), ';', 'semicolon');
eq(P.detectDelimiter('a\tb\tc\n'), '\t', 'tab');
eq(P.parseCSV('\uFEFFa,b\n1,2').rows[0], ['a', 'b'], 'BOM');

// ---- types ----
const types = { 'Reservation': 'reservation', 'Payout': 'payout', 'Adjustment': 'adjustment', 'Resolution Adjustment': 'resolution', 'Resolution Payout': 'resolution', 'Co-Host Payout': 'cohost', 'Tax Withholding': 'withholding', 'Pass Through Tax': 'tax', 'Reserva': 'reservation', 'Pago': 'payout', 'Ajuste': 'adjustment', 'Prenotazione': 'reservation', 'Pagamento': 'payout', '\u039A\u03C1\u03AC\u03C4\u03B7\u03C3\u03B7': 'reservation', 'Something new': 'other' };
Object.keys(types).forEach(k => eq(P.classifyType(k), types[k], 'type ' + k));

// ---- US sample ----
const us = P.readFile(S('sample-earnings-en.csv'));
eq(us.delimiter, ',', 'us delimiter'); eq(us.decimal, '.', 'us decimal'); eq(us.dayFirst, false, 'us month first detected (28/ style absent so dates use default)');
ok(us.mapping.code !== undefined && us.mapping.type !== undefined && us.mapping.hostFee !== undefined && us.mapping.gross !== undefined && us.mapping.taxes !== undefined && us.mapping.paidOut !== undefined, 'us mapping complete');
const A = P.aggregate([us]);
eq(A.reservations.length, 6, 'six reservations');
eq(A.payouts.length, 6, 'six payouts');
eq(A.others.length, 1, 'one row without a code');
const by = {}; A.reservations.forEach(r => by[r.code] = r);
let r = by.HMA1A2B3C4;
near(r.gross, 1000, 'A gross'); near(r.hostFee, 155, 'A fee'); near(r.cleaningFee, 120, 'A clean'); near(r.taxes, 96, 'A taxes'); near(r.cohost, -100, 'A cohost'); near(r.net, 745, 'A net');
eq([r.start, r.end, r.nights, r.listing, r.guest], ['2026-10-03', '2026-10-07', 4, 'Sunset Casita', 'Jordan Blake'], 'A details');
eq([r.payoutDate, r.payoutEstimated], ['2026-10-05', true], 'A payout date');
r = by.HMC5D6E7F8; near(r.taxes, 39.36, 'C taxes from pass through row'); near(r.net, 346.45, 'C net'); eq(r.payoutDate, '2026-10-12', 'C payout');
r = by.HMB9X8Y7Z6; near(r.gross, 742.5, 'B gross'); near(r.net, 627.41, 'B net'); eq(r.payoutDate, '2026-10-22', 'B payout');
r = by.HMD2K3L4M5; near(r.adjustments, 105, 'D adjustments (refund -45, resolution +150)'); near(r.net, 882.4, 'D net'); eq(r.payoutDate, '2026-11-16', 'D payout');
r = by.HME6N7P8Q9; near(r.withheld, -29.91, 'E withheld'); near(r.net, 967.19, 'E net'); eq(r.payoutDate, '2026-11-28', 'E payout');
r = by.HMF1R2S3T4; near(r.net, 540.8, 'F net'); eq(r.payoutDate, null, 'F not paid yet');
near(A.reservations.reduce((s, x) => s + x.net, 0), 4109.25, 'total net');
const M = P.monthlySummary(A.reservations, 'start');
const m1 = M.find(x => x.listing === 'Sunset Casita' && x.month === '2026-10');
eq([m1.count, m1.nights], [2, 7], 'monthly counts'); near(m1.gross, 1742.5, 'monthly gross'); near(m1.net, 1372.41, 'monthly net');
eq(M.length, 5, 'five listing-months');
const st = P.statementFor(A.reservations, 'Downtown Loft', '2026-11', 'USD', 'start');
eq(st.rows.length, 1, 'statement rows'); near(st.totals.net, 882.4, 'statement net');
// uploading the same file twice must not double count
const A2 = P.aggregate([us, P.readFile(S('sample-earnings-en.csv'))]);
eq(A2.reservations.length, 6, 'same file twice keeps six reservations'); ok(A2.crossDupes > 0, 'duplicates reported');
near(A2.reservations.reduce((s, x) => s + x.net, 0), 4109.25, 'total net unchanged after double upload');

// ---- Spanish semicolon sample ----
const es = P.readFile(S('sample-earnings-es-semicolon.csv'));
eq([es.delimiter, es.decimal, es.dayFirst], [';', ',', true], 'es detection');
['code', 'type', 'date', 'start', 'end', 'nights', 'guest', 'listing', 'details', 'currency', 'amount', 'paidOut', 'hostFee', 'cleaningFee', 'gross', 'taxes'].forEach(k => ok(es.mapping[k] !== undefined, 'es maps ' + k));
const E = P.aggregate([es]); const eb = {}; E.reservations.forEach(x => eb[x.code] = x);
eq(E.reservations.length, 3, 'es reservations');
near(eb.HZ1A2B3C4D.gross, 880, 'es gross'); near(eb.HZ1A2B3C4D.net, 743.6, 'es net'); eq(eb.HZ1A2B3C4D.start, '2026-11-03', 'es start'); eq(eb.HZ1A2B3C4D.payoutDate, '2026-11-05', 'es payout day first');
near(eb.HZ5E6F7G8H.net, 1043.15, 'es net 2'); near(eb.HZ9J1K2L3M.net, 760.5, 'es net 3'); eq(eb.HZ9J1K2L3M.payoutDate, null, 'es unpaid');
eq(eb.HZ1A2B3C4D.currency, 'EUR', 'es currency');

// ---- Legacy reservations file ----
const lg = P.readFile(S('sample-legacy-reservations.csv'));
ok(lg.legacy, 'legacy detected');
const L = P.aggregate([lg]);
eq(L.reservations.length, 2, 'legacy skips the canceled row with no earnings');
near(L.reservations[0].net, 845, 'legacy earnings'); eq(L.reservations[0].guest, 'Jordan Blake', 'legacy guest'); eq([L.reservations[0].adults, L.reservations[0].children], [2, 1], 'legacy guest counts'); eq(L.reservations[0].gross, null, 'legacy gross unknown');
eq(L.reservations[0].currency, '', 'legacy currency is blank when the file only has a symbol');

// ---- localized header mapping (best-guess wording, see SOURCES.md) ----
const pt = ['Data', 'Tipo', 'C\u00F3digo de confirma\u00E7\u00E3o', 'Data de in\u00EDcio', 'Data de t\u00E9rmino', 'Noites', 'H\u00F3spede', 'An\u00FAncio', 'Detalhes', 'Moeda', 'Valor', 'Pago', 'Taxa de servi\u00E7o', 'Taxa de limpeza', 'Ganhos brutos'];
const it = ['Data', 'Tipo', 'Codice di conferma', 'Data di inizio', 'Data di fine', 'Notti', 'Ospite', 'Annuncio', 'Dettagli', 'Valuta', 'Importo', 'Importo pagato', 'Costi del servizio', 'Costi di pulizia', 'Guadagni lordi'];
const el = ['\u0397\u03BC\u03B5\u03C1\u03BF\u03BC\u03B7\u03BD\u03AF\u03B1', '\u03A4\u03CD\u03C0\u03BF\u03C2', '\u039A\u03C9\u03B4\u03B9\u03BA\u03CC\u03C2 \u03B5\u03C0\u03B9\u03B2\u03B5\u03B2\u03B1\u03AF\u03C9\u03C3\u03B7\u03C2', '\u0397\u03BC\u03B5\u03C1\u03BF\u03BC\u03B7\u03BD\u03AF\u03B1 \u03AD\u03BD\u03B1\u03C1\u03BE\u03B7\u03C2', '\u0397\u03BC\u03B5\u03C1\u03BF\u03BC\u03B7\u03BD\u03AF\u03B1 \u03BB\u03AE\u03BE\u03B7\u03C2', '\u039D\u03CD\u03C7\u03C4\u03B5\u03C2', '\u03A6\u03B9\u03BB\u03BF\u03BE\u03B5\u03BD\u03BF\u03CD\u03BC\u03B5\u03BD\u03BF\u03C2', '\u039A\u03B1\u03C4\u03B1\u03C7\u03CE\u03C1\u03B9\u03C3\u03B7', '\u039B\u03B5\u03C0\u03C4\u03BF\u03BC\u03AD\u03C1\u03B5\u03B9\u03B5\u03C2', '\u039D\u03CC\u03BC\u03B9\u03C3\u03BC\u03B1', '\u03A0\u03BF\u03C3\u03CC', '\u03A0\u03BB\u03B7\u03C1\u03CE\u03B8\u03B7\u03BA\u03B5', '\u03A4\u03AD\u03BB\u03B7 \u03C5\u03C0\u03B7\u03C1\u03B5\u03C3\u03AF\u03B1\u03C2', '\u03A4\u03AD\u03BB\u03BF\u03C2 \u03BA\u03B1\u03B8\u03B1\u03C1\u03B9\u03C3\u03BC\u03BF\u03CD', '\u039C\u03B9\u03BA\u03C4\u03AC \u03AD\u03C3\u03BF\u03B4\u03B1'];
[['pt', pt], ['it', it], ['el', el]].forEach(([n, h]) => {
  const m = P.autoMap(h);
  ['date', 'type', 'code', 'start', 'end', 'nights', 'guest', 'listing', 'details', 'currency', 'amount', 'paidOut', 'hostFee', 'cleaningFee', 'gross'].forEach(k => ok(m[k] !== undefined, n + ' header maps ' + k));
});

// ---- csv output ----
const out = P.toCSV([['a', 'b;c', 1.5, null]], ';', true);
eq(out, 'a;"b;c";1,5;', 'csv output semicolon and decimal comma');

// ---- UI strings (if present) ----
const i18nPath = path.join(__dirname, '..', '..', 'public', 'roas', 'i18n.js');
if (fs.existsSync(i18nPath)) {
  global.window = {}; require(i18nPath); const T = global.window.I18N;
  const langs = Object.keys(T); eq(langs.sort(), ['el', 'en', 'es', 'it', 'pt'], 'five languages');
  const keys = Object.keys(T.en);
  langs.forEach(l => {
    const miss = keys.filter(k => T[l][k] === undefined), extra = Object.keys(T[l]).filter(k => T.en[k] === undefined);
    eq(miss, [], l + ' has every key'); eq(extra, [], l + ' has no extra keys');
    Object.keys(T[l]).forEach(k => { const v = JSON.stringify(T[l][k]); ok(!/\u2014|\u2013/.test(v), l + '.' + k + ' has no dash characters used as em or en dash'); ok(!/\$\s?\d|\u20AC\s?\d/.test(v), l + '.' + k + ' shows no price'); });
  });
  ok(/[\u0370-\u03ff]/.test(T.el.subtitle), 'greek subtitle is greek');
  eq([T.en.title, T.es.title, T.pt.title, T.it.title, T.el.title], ['ROAS', 'ROAS', 'ROAS', 'ROAS', 'ROAS'], 'title is ROAS in every language');
}
console.log((fail ? 'FAILED' : 'ALL PASSED') + ': ' + pass + ' checks passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
