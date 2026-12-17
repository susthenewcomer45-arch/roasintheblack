/* Airbnb earnings CSV parser. Plain script: works in the browser (window.EarningsParser) and in node (module.exports). */
(function (root) {
  'use strict';

  function stripAccents(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function normHeader(s) {
    return stripAccents(String(s || '').replace(/^\uFEFF/, '').toLowerCase())
      .replace(/[#_\-\/\\().:]+/g, ' ').replace(/[^a-z0-9\u0370-\u03ff ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /* ---------- CSV text ---------- */
  function detectDelimiter(text) {
    var line = '', inQ = false, i, c;
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (c === '"') inQ = !inQ;
      if (!inQ && (c === '\n' || c === '\r')) { if (line.length) break; else continue; }
      line += c;
    }
    var best = ',', bestN = -1, cands = [',', ';', '\t'];
    cands.forEach(function (d) {
      var n = 0, q = false, k;
      for (k = 0; k < line.length; k++) { if (line[k] === '"') q = !q; else if (!q && line[k] === d) n++; }
      if (n > bestN) { bestN = n; best = d; }
    });
    return best;
  }
  function parseCSV(text, delimiter) {
    text = String(text || '').replace(/^\uFEFF/, '');
    var d = delimiter || detectDelimiter(text);
    var rows = [], row = [], field = '', inQ = false, i, c, n = text.length;
    for (i = 0; i < n; i++) {
      c = text[i];
      if (inQ) {
        if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQ = false; }
        else field += c;
      } else if (c === '"') inQ = true;
      else if (c === d) { row.push(field); field = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(field); field = '';
        if (row.length > 1 || (row.length === 1 && row[0].trim() !== '')) rows.push(row);
        row = [];
      } else field += c;
    }
    if (field !== '' || row.length) { row.push(field); if (row.length > 1 || row[0].trim() !== '') rows.push(row); }
    return { rows: rows, delimiter: d };
  }

  /* ---------- Column dictionary (normalized, accents removed) ---------- */
  var SYN = {
    date: ['date', 'fecha', 'data', 'datum', 'ημερομηνια'],
    arrivingBy: ['arriving by date', 'arriving by', 'fecha de llegada', 'data de chegada', 'data di arrivo', 'ημερομηνια αφιξης'],
    type: ['type', 'tipo', 'tipologia', 'τυπος'],
    code: ['confirmation code', 'confirmation', 'codigo de confirmacion', 'codigo de confirmacao', 'codice di conferma', 'codice conferma', 'κωδικος επιβεβαιωσης'],
    bookingDate: ['booking date', 'booked', 'fecha de reserva', 'reservado', 'data da reserva', 'data di prenotazione', 'ημερομηνια κρατησης'],
    start: ['start date', 'check in', 'checkin', 'fecha de inicio', 'fecha de entrada', 'data de inicio', 'data de check in', 'data di inizio', 'data di check in', 'ημερομηνια εναρξης', 'ημερομηνια check in', 'ημερομηνια αφιξης'],
    end: ['end date', 'check out', 'checkout', 'fecha de finalizacion', 'fecha de fin', 'fecha de salida', 'data de termino', 'data de fim', 'data de check out', 'data di fine', 'data di check out', 'ημερομηνια ληξης', 'ημερομηνια λήξης', 'ημερομηνια check out', 'ημερομηνια αναχωρησης'],
    nights: ['nights', 'of nights', 'number of nights', 'noches', 'numero de noches', 'noites', 'numero de noites', 'notti', 'numero di notti', 'νυχτες', 'αριθμος νυχτων'],
    guest: ['guest', 'guest name', 'huesped', 'nombre del huesped', 'hospede', 'nome do hospede', 'ospite', 'nome dell ospite', 'φιλοξενουμενος', 'επισκεπτης', 'ονομα επισκεπτη'],
    listing: ['listing', 'listing name', 'property', 'space', 'espacio', 'anuncio', 'alojamiento', 'propiedad', 'anuncio', 'imovel', 'propriedade', 'annuncio', 'struttura', 'καταχωριση', 'καταλυμα'],
    details: ['details', 'detalles', 'detalhes', 'dettagli', 'λεπτομερειες'],
    reference: ['reference', 'reference code', 'referencia', 'referencia', 'riferimento', 'αναφορα'],
    currency: ['currency', 'divisa', 'moneda', 'moeda', 'valuta', 'νομισμα'],
    amount: ['amount', 'importe', 'monto', 'valor', 'importo', 'ποσο'],
    paidOut: ['paid out', 'payout amount', 'pagado', 'importe pagado', 'pago recibido', 'valor pago', 'pago', 'pagato', 'importo pagato', 'πληρωθηκε', 'ποσο πληρωμης'],
    hostFee: ['host fee', 'service fee', 'host service fee', 'tarifa de servicio', 'tarifa por servicio', 'tarifa por servicio para anfitriones', 'tarifa de servicio para anfitriones', 'taxa de servico', 'taxa de servico do anfitriao', 'commissione', 'costi del servizio', 'costi di servizio per l ospite', 'tariffa del servizio', 'costi del servizio per l host', 'τελη υπηρεσιας', 'προμηθεια'],
    cleaningFee: ['cleaning fee', 'tarifa de limpieza', 'taxa de limpeza', 'costi di pulizia', 'tariffa di pulizia', 'τελη καθαρισμου', 'τελος καθαρισμου'],
    gross: ['gross earnings', 'gross', 'ingresos brutos', 'ganancias brutas', 'ganhos brutos', 'guadagni lordi', 'μικτα εσοδα', 'μικτα κερδη'],
    taxes: ['occupancy taxes', 'occupancy tax', 'taxes', 'impuestos de ocupacion', 'impuestos', 'taxas de ocupacao', 'impostos', 'imposta di soggiorno', 'imposte', 'φορος διαμονης', 'φοροι'],
    withheld: ['tax withheld', 'taxes withheld', 'withholding tax', 'retencion de impuestos', 'imposto retido', 'ritenuta fiscale', 'παρακρατηση φορου'],
    earningsYear: ['earnings year', 'ano de ganancias', 'ano de ganhos', 'anno dei guadagni', 'ετος εσοδων'],
    status: ['status', 'estado', 'stato', 'κατασταση'],
    adults: ['of adults', 'adults', 'adultos', 'adulti', 'ενηλικες'],
    children: ['of children', 'children', 'ninos', 'criancas', 'bambini', 'παιδια'],
    infants: ['of infants', 'infants', 'bebes', 'bebes', 'neonati', 'βρεφη'],
    legacyEarnings: ['earnings', 'ganancias', 'ingresos', 'ganhos', 'guadagni', 'εσοδα', 'κερδη']
  };
  var FIELD_ORDER = ['code', 'type', 'date', 'arrivingBy', 'bookingDate', 'start', 'end', 'nights', 'guest', 'listing', 'details', 'reference', 'currency', 'amount', 'paidOut', 'hostFee', 'cleaningFee', 'gross', 'taxes', 'withheld', 'earningsYear', 'status', 'adults', 'children', 'infants', 'legacyEarnings'];
  var DATE_FIELDS = ['date', 'arrivingBy', 'bookingDate', 'start', 'end'];
  var MONEY_FIELDS = ['amount', 'paidOut', 'hostFee', 'cleaningFee', 'gross', 'taxes', 'withheld', 'legacyEarnings'];

  function autoMap(headers) {
    var norm = headers.map(normHeader), map = {}, usedCol = {}, f, j, s;
    var synN = {};
    FIELD_ORDER.forEach(function (k) { synN[k] = SYN[k].map(normHeader); });
    // 1) exact
    FIELD_ORDER.forEach(function (k) {
      for (j = 0; j < norm.length; j++) {
        if (usedCol[j]) continue;
        if (synN[k].indexOf(norm[j]) !== -1) { map[k] = j; usedCol[j] = true; break; }
      }
    });
    // 2) contains (longest synonym, length >= 6), only for fields still missing
    FIELD_ORDER.forEach(function (k) {
      if (map[k] !== undefined || k === 'date') return;
      var bestJ = -1, bestLen = 0;
      for (j = 0; j < norm.length; j++) {
        if (usedCol[j]) continue;
        synN[k].forEach(function (syn) {
          if (syn.length >= 6 && (' ' + norm[j] + ' ').indexOf(' ' + syn + ' ') !== -1 && syn.length > bestLen) { bestLen = syn.length; bestJ = j; }
        });
      }
      if (bestJ !== -1) { map[k] = bestJ; usedCol[bestJ] = true; }
    });
    return map;
  }

  /* ---------- Numbers ---------- */
  function cleanNumStr(s) {
    s = String(s == null ? '' : s).trim();
    if (!s) return '';
    var neg = false;
    if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
    if (/-\s*$/.test(s)) { neg = true; s = s.replace(/-\s*$/, ''); }
    if (/^[\u2212\u2013-]/.test(s) || /^[^\d]*[\u2212-]\s*\d/.test(s)) neg = true;
    s = s.replace(/[^\d.,]/g, '');
    return (neg ? '-' : '') + s;
  }
  function parseNumber(str, decimalHint) {
    var s = cleanNumStr(str);
    if (!s || s === '-') return null;
    var neg = s[0] === '-'; if (neg) s = s.slice(1);
    if (!/\d/.test(s)) return null;
    var hasDot = s.indexOf('.') !== -1, hasCom = s.indexOf(',') !== -1, dec;
    if (hasDot && hasCom) dec = s.lastIndexOf('.') > s.lastIndexOf(',') ? '.' : ',';
    else if (hasCom) {
      if (decimalHint === ',') dec = ',';
      else if (/^\d{1,3}(,\d{3})+$/.test(s)) dec = null; else dec = ',';
    } else if (hasDot) {
      if (decimalHint === ',' && /^\d{1,3}(\.\d{3})+$/.test(s)) dec = null;
      else if (/^\d{1,3}(\.\d{3}){2,}$/.test(s)) dec = null; else dec = '.';
    } else dec = null;
    var out;
    if (dec === null) out = s.replace(/[.,]/g, '');
    else {
      var idx = s.lastIndexOf(dec);
      out = s.slice(0, idx).replace(/[.,]/g, '') + '.' + s.slice(idx + 1).replace(/[.,]/g, '');
    }
    var v = parseFloat(out);
    if (isNaN(v)) return null;
    return neg ? -v : v;
  }
  function detectDecimal(values) {
    var comma = 0, dot = 0;
    values.forEach(function (v) {
      var s = cleanNumStr(v).replace(/^-/, '');
      if (/,\d{1,2}$/.test(s) && !/\.\d{1,2}$/.test(s)) comma++;
      else if (/\.\d{1,2}$/.test(s) && !/,\d{1,2}$/.test(s)) dot++;
      else if (/\.\d{1,2},\d{3}$|,\d{1,2}\.\d{3}$/.test(s)) { /* ambiguous mixed */ }
      if (/^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(s)) comma += 2;
      if (/^\d{1,3}(,\d{3})+\.\d{1,2}$/.test(s)) dot += 2;
    });
    return comma > dot ? ',' : '.';
  }
  function currencyFromString(s) {
    var m = String(s || '').match(/\b([A-Z]{3})\b/);
    if (m) return m[1];
    if (/€/.test(s)) return 'EUR';
    if (/£/.test(s)) return 'GBP';
    return '';
  }

  /* ---------- Dates ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function validYMD(y, m, d) {
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    var dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }
  function fixYear(y) { if (y < 100) return y + (y > 69 ? 1900 : 2000); return y; }
  function parseDate(str, dayFirst) {
    var s = String(str == null ? '' : str).trim();
    if (!s) return null;
    var m;
    if ((m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?:[T\s].*)?$/))) {
      var y1 = +m[1], mo1 = +m[2], d1 = +m[3];
      return validYMD(y1, mo1, d1) ? y1 + '-' + pad(mo1) + '-' + pad(d1) : null;
    }
    if ((m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})(?:[T\s].*)?$/))) {
      var a = +m[1], b = +m[2], y = fixYear(+m[3]), mo, d;
      if (dayFirst === true) { d = a; mo = b; } else { mo = a; d = b; }
      if (!validYMD(y, mo, d)) { var t = mo; mo = d; d = t; if (!validYMD(y, mo, d)) return null; }
      return y + '-' + pad(mo) + '-' + pad(d);
    }
    if (/^\d{5}(\.\d+)?$/.test(s)) {
      var serial = Math.floor(parseFloat(s));
      var dt = new Date(Date.UTC(1899, 11, 30) + serial * 86400000);
      return dt.getUTCFullYear() + '-' + pad(dt.getUTCMonth() + 1) + '-' + pad(dt.getUTCDate());
    }
    if (/[A-Za-z]/.test(s)) {
      var p = Date.parse(s + ' UTC');
      if (!isNaN(p)) { var q = new Date(p); return q.getUTCFullYear() + '-' + pad(q.getUTCMonth() + 1) + '-' + pad(q.getUTCDate()); }
    }
    return null;
  }
  function detectDayFirst(values) {
    var first = false, second = false;
    values.forEach(function (v) {
      var m = String(v || '').trim().match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);
      if (!m) return;
      if (+m[1] > 12) first = true;
      if (+m[2] > 12) second = true;
    });
    if (first && !second) return true;
    if (second && !first) return false;
    return null; // unknown or conflicting
  }
  function daysBetween(a, b) {
    if (!a || !b) return null;
    var x = a.split('-'), y = b.split('-');
    return Math.round((Date.UTC(+y[0], +y[1] - 1, +y[2]) - Date.UTC(+x[0], +x[1] - 1, +x[2])) / 86400000);
  }
  function addDays(iso, n) {
    var x = iso.split('-'), dt = new Date(Date.UTC(+x[0], +x[1] - 1, +x[2]) + n * 86400000);
    return dt.getUTCFullYear() + '-' + pad(dt.getUTCMonth() + 1) + '-' + pad(dt.getUTCDate());
  }

  /* ---------- Row types ---------- */
  function classifyType(raw) {
    var t = normHeader(raw);
    if (!t) return 'other';
    if (/co host|cohost|coanfitrion|co anfitriao|coanfitriao|coospite|co ospite|συνδιοργανωτ|συν διοργανωτ/.test(t)) return 'cohost';
    if (/resolution|resolucion|resolucao|risoluzione|επιλυση|επιλυσης/.test(t)) return 'resolution';
    if (/adjust|ajuste|rettifica|aggiustamento|προσαρμογ/.test(t)) return 'adjustment';
    if (/withh|retencion|retencao|retido|ritenuta|παρακρατ/.test(t)) return 'withholding';
    if (/pass through|tax|impuesto|imposto|imposta|φορος|φορου/.test(t)) return 'tax';
    if (/payout|transfer|pago|pagamento|payment|bonifico|versamento|εκκαθαρ|πληρωμ|μεταφορα/.test(t)) return 'payout';
    if (/reservation|reserva|prenotazione|κρατηση|booking/.test(t)) return 'reservation';
    return 'other';
  }

  /* ---------- Build records from one file ---------- */
  var ALL_FIELDS = FIELD_ORDER;
  function readFile(text, opts) {
    opts = opts || {};
    var parsed = parseCSV(text, opts.delimiter);
    var rows = parsed.rows;
    var warnings = [];
    if (!rows.length) return { headers: [], mapping: {}, records: [], warnings: ['empty'], delimiter: parsed.delimiter, decimal: '.', dayFirst: null, dayFirstUsed: false, rowCount: 0 };
    var headers = rows[0].map(function (h) { return String(h).replace(/^\uFEFF/, '').trim(); });
    var auto = autoMap(headers);
    var mapping = {}; Object.keys(auto).forEach(function (k) { mapping[k] = auto[k]; });
    if (opts.overrides) Object.keys(opts.overrides).forEach(function (k) {
      var v = opts.overrides[k];
      if (v === null || v === undefined || v === '' || v === -1) delete mapping[k]; else mapping[k] = +v;
    });
    var body = rows.slice(1);
    function cell(r, k) { var j = mapping[k]; return j === undefined ? '' : (r[j] === undefined ? '' : String(r[j]).trim()); }

    var decimal = opts.decimal || detectDecimal([].concat.apply([], MONEY_FIELDS.map(function (k) { return body.map(function (r) { return cell(r, k); }); })).filter(Boolean));
    var dateVals = [].concat.apply([], DATE_FIELDS.map(function (k) { return body.map(function (r) { return cell(r, k); }); })).filter(Boolean);
    var detected = detectDayFirst(dateVals);
    var dayFirst = opts.dayFirst === true || opts.dayFirst === false ? opts.dayFirst : detected;
    var ambiguous = dayFirst === null && dateVals.some(function (v) { return /^\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}/.test(v); });
    var legacy = mapping.type === undefined;
    var records = [], badDates = 0, seen = {}, dupes = 0;

    body.forEach(function (r, i) {
      var key = r.join('\u0001');
      if (seen[key]) { dupes++; return; }
      seen[key] = true;
      if (r.every(function (c) { return String(c).trim() === ''; })) return;
      var rec = { rowNo: i + 2, raw: r };
      var rawType = cell(r, 'type');
      rec.typeRaw = rawType;
      rec.kind = legacy ? 'reservation' : classifyType(rawType);
      rec.code = cell(r, 'code');
      DATE_FIELDS.forEach(function (k) {
        var v = cell(r, k);
        rec[k] = v ? parseDate(v, dayFirst === true) : null;
        if (v && !rec[k]) badDates++;
      });
      rec.nights = cell(r, 'nights') ? parseNumber(cell(r, 'nights'), '.') : null;
      rec.guest = cell(r, 'guest');
      rec.listing = cell(r, 'listing');
      rec.details = cell(r, 'details');
      rec.reference = cell(r, 'reference');
      rec.status = cell(r, 'status');
      rec.adults = cell(r, 'adults') ? parseNumber(cell(r, 'adults'), '.') : null;
      rec.children = cell(r, 'children') ? parseNumber(cell(r, 'children'), '.') : null;
      rec.infants = cell(r, 'infants') ? parseNumber(cell(r, 'infants'), '.') : null;
      var cur = cell(r, 'currency');
      MONEY_FIELDS.forEach(function (k) {
        var v = cell(r, k);
        rec[k] = v ? parseNumber(v, decimal) : null;
        if (!cur && v) cur = currencyFromString(v);
      });
      if (legacy) { if (rec.amount === null && rec.legacyEarnings !== null) rec.amount = rec.legacyEarnings; }
      else if (rec.amount === null && mapping.amount === undefined && rec.legacyEarnings !== null) rec.amount = rec.legacyEarnings;
      rec.currency = (cur || '').toUpperCase();
      if (!rec.start && rec.date && legacy) rec.start = rec.date;
      if (rec.start && rec.end && rec.nights === null) rec.nights = daysBetween(rec.start, rec.end);
      if (rec.start && rec.nights && !rec.end) rec.end = addDays(rec.start, rec.nights);
      if (legacy && /cancel|annull|ακυρ/i.test(stripAccents(rec.status || '')) && !rec.amount) return;
      records.push(rec);
    });

    if (mapping.code === undefined) warnings.push('noCode');
    if (mapping.amount === undefined && mapping.gross === undefined && mapping.paidOut === undefined && mapping.legacyEarnings === undefined) warnings.push('noAmount');
    if (badDates) warnings.push('badDates');
    if (ambiguous) warnings.push('ambiguousDates');
    if (legacy) warnings.push('legacyFormat');
    return { headers: headers, mapping: mapping, records: records, warnings: warnings, delimiter: parsed.delimiter, decimal: decimal, dayFirst: dayFirst, dayFirstDetected: detected, ambiguous: ambiguous, legacy: legacy, rowCount: body.length, dupes: dupes, badDates: badDates };
  }

  /* ---------- Aggregate many files ---------- */
  function sum(a, f) { var t = 0, any = false; a.forEach(function (x) { var v = f(x); if (v !== null && v !== undefined && !isNaN(v)) { t += v; any = true; } }); return any ? round2(t) : null; }
  function round2(n) { return Math.round((n + (n < 0 ? -1e-9 : 1e-9)) * 100) / 100; }
  function abs(v) { return v === null ? null : Math.abs(v); }

  function aggregate(fileResults) {
    var records = [], seen = {}, crossDupes = 0;
    fileResults.forEach(function (fr, fi) {
      fr.records.forEach(function (rec) {
        var k = rec.raw.join('\u0001') + '|' + (fr.headers.join('|'));
        if (seen[k]) { crossDupes++; return; }
        seen[k] = true;
        rec.fileIndex = fi; records.push(rec);
      });
    });
    var payouts = [], others = [], groups = {}, order = [];
    var payoutRows = records.filter(function (r) { return r.kind === 'payout'; });
    records.forEach(function (rec) {
      if (rec.kind === 'payout') {
        payouts.push({ date: rec.date, amount: rec.paidOut !== null ? rec.paidOut : rec.amount, currency: rec.currency, details: rec.details, reference: rec.reference });
        return;
      }
      if (!rec.code) { others.push(rec); return; }
      var key = rec.code + '|' + rec.currency;
      if (!groups[key]) { groups[key] = []; order.push(key); }
      groups[key].push(rec);
    });
    payouts.sort(function (a, b) { return (a.date || '').localeCompare(b.date || ''); });

    var reservations = order.map(function (key) {
      var rows = groups[key];
      var res = rows.filter(function (r) { return r.kind === 'reservation'; });
      var base = res[0] || rows[0];
      var pick = function (f) { for (var i = 0; i < res.length; i++) if (res[i][f]) return res[i][f]; for (var j = 0; j < rows.length; j++) if (rows[j][f]) return rows[j][f]; return ''; };
      var resOrAll = res.length ? res : rows;
      var fee = sum(resOrAll, function (r) { return abs(r.hostFee); });
      var cleaning = sum(resOrAll, function (r) { return abs(r.cleaningFee); });
      var gross = sum(resOrAll, function (r) { return r.gross; });
      var amountRes = sum(res, function (r) { return r.amount; });
      if (gross === null && fee !== null) gross = round2((amountRes || 0) + fee);
      var taxes = sum(resOrAll, function (r) { return r.taxes; });
      var passTax = sum(rows.filter(function (r) { return r.kind === 'tax'; }), function (r) { return r.amount; });
      if (taxes === null && passTax !== null) taxes = passTax;
      var adjustments = sum(rows.filter(function (r) { return r.kind === 'adjustment' || r.kind === 'resolution'; }), function (r) { return r.amount !== null ? r.amount : r.paidOut; });
      var cohost = sum(rows.filter(function (r) { return r.kind === 'cohost'; }), function (r) { return r.amount !== null ? r.amount : r.paidOut; });
      var withheld = sum(rows.filter(function (r) { return r.kind === 'withholding'; }), function (r) { return r.amount; });
      var net = round2((amountRes || 0) + (adjustments || 0) + (cohost || 0) + (withheld || 0));
      if (amountRes === null && adjustments === null && cohost === null && withheld === null) net = null;
      var paidRows = rows.filter(function (r) { return r.paidOut !== null && r.paidOut !== 0; });
      var paidOut = sum(rows, function (r) { return r.paidOut; });
      var earnDates = res.map(function (r) { return r.date; }).filter(Boolean).sort();
      var earnDate = earnDates.length ? earnDates[0] : (rows.map(function (r) { return r.date; }).filter(Boolean).sort()[0] || null);
      var payoutDate = null, payoutEstimated = false;
      if (paidRows.length) { payoutDate = paidRows.map(function (r) { return r.date; }).filter(Boolean).sort().slice(-1)[0] || null; }
      else if (earnDate) {
        for (var i = 0; i < payoutRows.length; i++) {
          var p = payoutRows[i];
          if ((!p.currency || !base.currency || p.currency === base.currency) && p.date && p.date >= earnDate) {
            if (!payoutDate || p.date < payoutDate) payoutDate = p.date;
          }
        }
        if (payoutDate) payoutEstimated = true;
      }
      var start = pick('start'), end = pick('end'), nights = base.nights;
      for (var q = 0; q < resOrAll.length; q++) if (resOrAll[q].nights) { nights = resOrAll[q].nights; break; }
      return {
        code: base.code, currency: base.currency, listing: pick('listing'), guest: pick('guest'),
        start: start || null, end: end || null, nights: nights === undefined ? null : nights, bookingDate: pick('bookingDate') || null,
        adults: pick('adults') === '' ? null : pick('adults'), children: pick('children') === '' ? null : pick('children'), infants: pick('infants') === '' ? null : pick('infants'),
        gross: gross, hostFee: fee, cleaningFee: cleaning, taxes: taxes, adjustments: adjustments, cohost: cohost, withheld: withheld,
        net: net, paidOut: paidOut, earnDate: earnDate, payoutDate: payoutDate, payoutEstimated: payoutEstimated,
        status: pick('status'), rowCount: rows.length, hasReservationRow: res.length > 0
      };
    });
    reservations.sort(function (a, b) { return (a.start || a.earnDate || '').localeCompare(b.start || b.earnDate || '') || a.code.localeCompare(b.code); });
    return { reservations: reservations, payouts: payouts, others: others, crossDupes: crossDupes, totalRecords: records.length };
  }

  function monthOf(res, basis) {
    var d = basis === 'end' ? (res.end || res.start || res.earnDate) : basis === 'earn' ? (res.payoutDate && !res.payoutEstimated ? res.payoutDate : (res.earnDate || res.start)) : (res.start || res.earnDate);
    return d ? d.slice(0, 7) : '';
  }
  function monthlySummary(reservations, basis) {
    var map = {}, keys = [];
    reservations.forEach(function (r) {
      var m = monthOf(r, basis), k = (r.listing || '') + '|' + m + '|' + r.currency;
      if (!map[k]) { map[k] = { listing: r.listing || '', month: m, currency: r.currency, count: 0, nights: 0, gross: 0, hostFee: 0, cleaningFee: 0, taxes: 0, adjustments: 0, cohost: 0, withheld: 0, net: 0, paidOut: 0 }; keys.push(k); }
      var s = map[k]; s.count++;
      ['nights', 'gross', 'hostFee', 'cleaningFee', 'taxes', 'adjustments', 'cohost', 'withheld', 'net', 'paidOut'].forEach(function (f) { s[f] = round2(s[f] + (r[f] || 0)); });
    });
    return keys.map(function (k) { return map[k]; }).sort(function (a, b) { return a.listing.localeCompare(b.listing) || a.month.localeCompare(b.month) || a.currency.localeCompare(b.currency); });
  }
  function statementFor(reservations, listing, month, currency, basis) {
    var rows = reservations.filter(function (r) { return (r.listing || '') === listing && monthOf(r, basis) === month && (r.currency || '') === (currency || ''); });
    var t = { count: rows.length, nights: 0, gross: 0, hostFee: 0, cleaningFee: 0, taxes: 0, adjustments: 0, cohost: 0, withheld: 0, net: 0 };
    rows.forEach(function (r) { ['nights', 'gross', 'hostFee', 'cleaningFee', 'taxes', 'adjustments', 'cohost', 'withheld', 'net'].forEach(function (f) { t[f] = round2(t[f] + (r[f] || 0)); }); });
    return { rows: rows, totals: t };
  }

  function toCSV(rows, delimiter, decimalComma) {
    var d = delimiter || ',';
    return rows.map(function (r) {
      return r.map(function (v) {
        if (v === null || v === undefined) return '';
        if (typeof v === 'number') { var s = String(v); return decimalComma ? s.replace('.', ',') : s; }
        var t = String(v);
        if (t.indexOf('"') !== -1 || t.indexOf(d) !== -1 || /[\r\n]/.test(t)) return '"' + t.replace(/"/g, '""') + '"';
        return t;
      }).join(d);
    }).join('\r\n');
  }

  var api = { parseCSV: parseCSV, detectDelimiter: detectDelimiter, autoMap: autoMap, parseNumber: parseNumber, detectDecimal: detectDecimal, parseDate: parseDate, detectDayFirst: detectDayFirst,
    classifyType: classifyType, readFile: readFile, aggregate: aggregate, monthlySummary: monthlySummary, statementFor: statementFor, monthOf: monthOf, toCSV: toCSV, normHeader: normHeader, FIELD_ORDER: FIELD_ORDER, round2: round2 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.EarningsParser = api;
})(typeof window !== 'undefined' ? window : this);
