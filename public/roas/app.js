/* ROAS page logic. Everything runs in the browser. No network calls, no storage of your data.
   Exposed as window.ROASMount(root) so the Next.js page can mount it on the converter markup.
   Returns a cleanup function. Event listeners live on root, so they go away with the markup. */
window.ROASMount = function (root) {
  'use strict';
  if (!root) return function () {};
  var P = window.EarningsParser, T = window.I18N;
  var LANGS = [['en', 'English'], ['es', 'Español'], ['pt', 'Português'], ['it', 'Italiano'], ['el', 'Ελληνικά']];
  var LOCALES = { en: 'en-US', es: 'es-ES', pt: 'pt-BR', it: 'it-IT', el: 'el-GR' };
  var state = { lang: 'en', files: [], basis: 'start', tab: 'res', csvEu: null, agg: null, stmt: { listing: null, month: null, currency: null, guests: true, owner: '', notes: '' } };
  var $ = function (id) { return document.getElementById(id); };

  function t(key, vars) {
    var s = (T[state.lang] && T[state.lang][key] !== undefined) ? T[state.lang][key] : T.en[key];
    if (s === undefined) return key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---------- formatting ----------
  function fmtMoney(v, cur) {
    if (v === null || v === undefined || isNaN(v)) return '';
    var loc = LOCALES[state.lang];
    try { if (cur && /^[A-Z]{3}$/.test(cur)) return new Intl.NumberFormat(loc, { style: 'currency', currency: cur }).format(v); } catch (e) { /* fall through */ }
    return new Intl.NumberFormat(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
  }
  function fmtDate(iso) {
    if (!iso) return '';
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso); if (!m) return iso;
    return new Intl.DateTimeFormat(LOCALES[state.lang], { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])));
  }
  function fmtMonth(ym) {
    var m = /^(\d{4})-(\d{2})$/.exec(ym || ''); if (!m) return ym || '';
    return new Intl.DateTimeFormat(LOCALES[state.lang], { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(+m[1], +m[2] - 1, 1)));
  }

  // ---------- reading files ----------
  function decodeBuffer(buf) {
    var b = new Uint8Array(buf);
    try {
      if (b[0] === 0xFF && b[1] === 0xFE) return new TextDecoder('utf-16le').decode(b);
      if (b[0] === 0xFE && b[1] === 0xFF) return new TextDecoder('utf-16be').decode(b);
      return new TextDecoder('utf-8', { fatal: true }).decode(b);
    } catch (e) {
      try { return new TextDecoder('windows-1252').decode(b); } catch (e2) { return new TextDecoder('utf-8').decode(b); }
    }
  }
  function addText(name, text) {
    var entry = { name: name, text: text, overrides: {}, decimal: null, dayFirst: null, result: null, error: null };
    state.files.push(entry);
    recompute(entry);
  }
  function recompute(entry) {
    try {
      entry.result = P.readFile(entry.text, { overrides: entry.overrides, decimal: entry.decimal || undefined, dayFirst: entry.dayFirst === null ? undefined : entry.dayFirst });
      entry.error = null;
    } catch (e) { entry.result = null; entry.error = 'wReadFail'; }
  }
  function handleFiles(list) {
    var arr = Array.prototype.slice.call(list), pending = arr.length;
    if (!pending) return;
    arr.forEach(function (f) {
      var fr = new FileReader();
      fr.onload = function () { addText(f.name, decodeBuffer(fr.result)); if (--pending === 0) update(); };
      fr.onerror = function () { state.files.push({ name: f.name, text: '', overrides: {}, result: null, error: 'wReadFail' }); if (--pending === 0) update(); };
      fr.readAsArrayBuffer(f);
    });
  }

  // ---------- derived data ----------
  function recalcAgg() {
    var good = state.files.filter(function (f) { return f.result; }).map(function (f) { return f.result; });
    state.agg = good.length ? P.aggregate(good) : null;
    if (state.csvEu === null) state.csvEu = good.some(function (r) { return r.decimal === ','; });
  }
  function currencies() { var o = {}; (state.agg ? state.agg.reservations : []).forEach(function (r) { o[r.currency || ''] = 1; }); return Object.keys(o); }
  function summaryList() { return state.agg ? P.monthlySummary(state.agg.reservations, state.basis) : []; }
  function ensureStmt() {
    var ms = summaryList(); if (!ms.length) return;
    var s = state.stmt;
    var listings = []; ms.forEach(function (m) { if (listings.indexOf(m.listing) < 0) listings.push(m.listing); });
    if (s.listing === null || listings.indexOf(s.listing) < 0) s.listing = listings[0];
    var months = ms.filter(function (m) { return m.listing === s.listing; }).map(function (m) { return m.month; });
    months = months.filter(function (m, i) { return months.indexOf(m) === i; }).sort();
    if (s.month === null || months.indexOf(s.month) < 0) s.month = months[months.length - 1];
    var curs = ms.filter(function (m) { return m.listing === s.listing && m.month === s.month; }).map(function (m) { return m.currency; });
    if (s.currency === null || curs.indexOf(s.currency) < 0) s.currency = curs[0];
  }

  // ---------- html helpers ----------
  function table(cols, rows, foot) {
    if (!rows.length) return '<p class="muted">' + esc(t('noRows')) + '</p>';
    var h = '<div class="tablewrap"><table><thead><tr>' + cols.map(function (c) { return '<th' + (c.num ? ' class="num"' : '') + '>' + esc(c.label) + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r) { h += '<tr>' + cols.map(function (c) { return '<td' + (c.num ? ' class="num"' : '') + '>' + esc(c.get(r)) + '</td>'; }).join('') + '</tr>'; });
    h += '</tbody>' + (foot || '') + '</table></div>';
    return h;
  }
  function money(f) { return function (r) { return fmtMoney(r[f], r.currency); }; }
  function resCols(withGuest) {
    var c = [
      { label: t('colCode'), get: function (r) { return r.code; } },
      { label: t('colListing'), get: function (r) { return r.listing; } }
    ];
    if (withGuest) c.push({ label: t('colGuest'), get: function (r) { return r.guest; } });
    return c.concat([
      { label: t('colStart'), get: function (r) { return fmtDate(r.start); } },
      { label: t('colEnd'), get: function (r) { return fmtDate(r.end); } },
      { label: t('colNights'), num: true, get: function (r) { return r.nights === null ? '' : r.nights; } },
      { label: t('colGross'), num: true, get: money('gross') },
      { label: t('colHostFee'), num: true, get: money('hostFee') },
      { label: t('colCleaning'), num: true, get: money('cleaningFee') },
      { label: t('colTaxes'), num: true, get: money('taxes') },
      { label: t('colAdjust'), num: true, get: money('adjustments') },
      { label: t('colCohost'), num: true, get: money('cohost') },
      { label: t('colWithheld'), num: true, get: money('withheld') },
      { label: t('colNet'), num: true, get: money('net') },
      { label: t('colPayout'), get: function (r) { return r.payoutDate ? (r.payoutEstimated ? '~ ' : '') + fmtDate(r.payoutDate) : ''; } }
    ]);
  }
  function basisName() { return t(state.basis === 'start' ? 'basisStart' : state.basis === 'end' ? 'basisEnd' : 'basisEarn'); }

  // ---------- CSV downloads ----------
  function download(name, rows) {
    var csv = '\uFEFF' + P.toCSV(rows, state.csvEu ? ';' : ',', !!state.csvEu);
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function dlReservations() {
    var head = [t('colCode'), t('colListing'), t('colGuest'), t('colStart'), t('colEnd'), t('colNights'), t('colBooked'), t('colGross'), t('colHostFee'), t('colCleaning'), t('colTaxes'), t('colAdjust'), t('colCohost'), t('colWithheld'), t('colNet'), t('colPayout'), t('colStatus'), t('colCurrency')];
    var rows = state.agg.reservations.map(function (r) { return [r.code, r.listing, r.guest, r.start, r.end, r.nights, r.bookingDate, r.gross, r.hostFee, r.cleaningFee, r.taxes, r.adjustments, r.cohost, r.withheld, r.net, r.payoutDate, r.status, r.currency]; });
    download('reservations.csv', [head].concat(rows));
  }
  function dlMonthly() {
    var head = [t('colListing'), t('colMonth'), t('colCount'), t('colNights'), t('colGross'), t('colHostFee'), t('colCleaning'), t('colTaxes'), t('colAdjust'), t('colCohost'), t('colWithheld'), t('colNet'), t('colCurrency')];
    var rows = summaryList().map(function (m) { return [m.listing, m.month, m.count, m.nights, m.gross, m.hostFee, m.cleaningFee, m.taxes, m.adjustments, m.cohost, m.withheld, m.net, m.currency]; });
    download('monthly-summary.csv', [head].concat(rows));
  }

  // ---------- panels ----------
  function filesPanel() {
    var h = '';
    state.files.forEach(function (f, i) {
      var r = f.result;
      h += '<details class="file" ' + (r && r.warnings.length ? 'open' : '') + '><summary><strong>' + esc(f.name) + '</strong>';
      if (r) {
        var delim = r.delimiter === ';' ? t('delimSemicolon') : r.delimiter === '\t' ? t('delimTab') : t('delimComma');
        var order = r.dayFirst === true ? t('orderDay') : r.dayFirst === false ? t('orderMonth') : t('orderUnclear');
        h += ' <span class="muted">' + esc(t('detected', { rows: r.rowCount, delim: delim, dec: r.decimal === ',' ? t('decComma') : t('decDot'), order: order })) + '</span>';
        if (r.dupes) h += ' <span class="muted">' + esc(t('dupes', { n: r.dupes })) + '</span>';
      }
      h += '</summary>';
      if (f.error) h += '<p class="warn">' + esc(t(f.error)) + '</p>';
      if (r) {
        r.warnings.forEach(function (w) {
          var key = { noCode: 'wNoCode', noAmount: 'wNoAmount', badDates: 'wBadDates', ambiguousDates: 'wAmbiguous', legacyFormat: 'wLegacy', empty: 'wEmpty' }[w];
          if (key) h += '<p class="warn">' + esc(t(key, { n: r.badDates })) + '</p>';
        });
        h += '<p class="muted">' + esc(t('mapTitle')) + '</p><div class="mapgrid">';
        var fields = [['code', 'colCode'], ['type', 'colType'], ['date', 'colDate'], ['start', 'colStart'], ['end', 'colEnd'], ['nights', 'colNights'], ['guest', 'colGuest'], ['listing', 'colListing'], ['currency', 'colCurrency'], ['amount', 'colAmount'], ['paidOut', 'colPaidOut'], ['hostFee', 'colHostFee'], ['cleaningFee', 'colCleaning'], ['gross', 'colGross'], ['taxes', 'colTaxes']];
        fields.forEach(function (fd) {
          h += '<label>' + esc(t(fd[1])) + '<select data-file="' + i + '" data-field="' + fd[0] + '"><option value="-1">' + esc(t('notMapped')) + '</option>';
          r.headers.forEach(function (hd, j) { h += '<option value="' + j + '"' + (r.mapping[fd[0]] === j ? ' selected' : '') + '>' + esc(hd) + '</option>'; });
          h += '</select></label>';
        });
        h += '<label>' + esc(t('decLabel')) + '<select data-file="' + i + '" data-opt="decimal"><option value="">' + esc(t('autoOpt')) + '</option><option value=".">' + esc(t('decDotOpt')) + '</option><option value=",">' + esc(t('decCommaOpt')) + '</option></select></label>';
        h += '<label>' + esc(t('orderLabel')) + '<select data-file="' + i + '" data-opt="dayFirst"><option value="">' + esc(t('autoOpt')) + '</option><option value="day">' + esc(t('orderDayOpt')) + '</option><option value="month">' + esc(t('orderMonthOpt')) + '</option></select></label>';
        h += '</div>';
      }
      h += '</details>';
    });
    if (state.agg && state.agg.crossDupes) h += '<p class="muted">' + esc(t('crossDupes', { n: state.agg.crossDupes })) + '</p>';
    return h;
  }
  function summaryCards() {
    var R = state.agg.reservations, nights = 0, byCur = {};
    R.forEach(function (r) { nights += r.nights || 0; byCur[r.currency || ''] = P.round2((byCur[r.currency || ''] || 0) + (r.net || 0)); });
    var h = '<div class="cards"><div class="card"><span>' + esc(t('sumRes')) + '</span><b>' + R.length + '</b></div><div class="card"><span>' + esc(t('sumNights')) + '</span><b>' + nights + '</b></div>';
    Object.keys(byCur).forEach(function (c) { h += '<div class="card"><span>' + esc(t('sumNet')) + (c ? ' (' + esc(c) + ')' : '') + '</span><b>' + esc(fmtMoney(byCur[c], c)) + '</b></div>'; });
    return h + '</div>';
  }
  function tabResPanel() {
    var R = state.agg.reservations;
    var hasGuest = R.some(function (r) { return r.guest; });
    var cols = resCols(hasGuest);
    if (currencies().length > 1 || (currencies()[0] || '')) cols.push({ label: t('colCurrency'), get: function (r) { return r.currency; } });
    if (R.some(function (r) { return r.status; })) cols.push({ label: t('colStatus'), get: function (r) { return r.status; } });
    return '<div class="toolbar no-print"><button type="button" class="btn" id="dlRes">' + esc(t('dlRes')) + '</button></div>' + table(cols, R) + '<p class="muted small">' + esc(t('estNote')) + '</p><p class="muted small">' + esc(t('netNote')) + '</p>';
  }
  function tabMonthPanel() {
    var cols = [
      { label: t('colListing'), get: function (r) { return r.listing; } }, { label: t('colMonth'), get: function (r) { return fmtMonth(r.month); } },
      { label: t('colCount'), num: true, get: function (r) { return r.count; } }, { label: t('colNights'), num: true, get: function (r) { return r.nights; } },
      { label: t('colGross'), num: true, get: money('gross') }, { label: t('colHostFee'), num: true, get: money('hostFee') }, { label: t('colCleaning'), num: true, get: money('cleaningFee') },
      { label: t('colTaxes'), num: true, get: money('taxes') }, { label: t('colAdjust'), num: true, get: money('adjustments') }, { label: t('colCohost'), num: true, get: money('cohost') },
      { label: t('colWithheld'), num: true, get: money('withheld') }, { label: t('colNet'), num: true, get: money('net') }
    ];
    return '<div class="toolbar no-print"><button type="button" class="btn" id="dlMonth">' + esc(t('dlMonth')) + '</button></div>' + table(cols, summaryList()) + '<p class="muted small">' + esc(t('netNote')) + '</p>';
  }
  function opt(v, label, sel) { return '<option value="' + esc(v) + '"' + (sel ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  function tabStmtPanel() {
    ensureStmt();
    var ms = summaryList(), s = state.stmt, h = '';
    var listings = []; ms.forEach(function (m) { if (listings.indexOf(m.listing) < 0) listings.push(m.listing); });
    var months = ms.filter(function (m) { return m.listing === s.listing; }).map(function (m) { return m.month; }); months = months.filter(function (m, i) { return months.indexOf(m) === i; }).sort();
    var curs = ms.filter(function (m) { return m.listing === s.listing && m.month === s.month; }).map(function (m) { return m.currency; });
    h += '<div class="controls no-print">';
    h += '<label>' + esc(t('stmtListing')) + '<select id="stListing">' + listings.map(function (l) { return opt(l, l || '-', l === s.listing); }).join('') + '</select></label>';
    h += '<label>' + esc(t('stmtMonth')) + '<select id="stMonth">' + months.map(function (m) { return opt(m, fmtMonth(m), m === s.month); }).join('') + '</select></label>';
    if (curs.length > 1) h += '<label>' + esc(t('stmtCurrency')) + '<select id="stCur">' + curs.map(function (c) { return opt(c, c || '-', c === s.currency); }).join('') + '</select></label>';
    h += '<label>' + esc(t('stmtOwner')) + '<input id="stOwner" type="text" value="' + esc(s.owner) + '"></label>';
    h += '<label>' + esc(t('stmtNotes')) + '<input id="stNotes" type="text" value="' + esc(s.notes) + '"></label>';
    h += '<label class="check"><input id="stGuests" type="checkbox"' + (s.guests ? ' checked' : '') + '> ' + esc(t('stmtGuests')) + '</label>';
    h += '<div><button type="button" class="btn primary" id="stPrint">' + esc(t('stmtPrint')) + '</button><p class="muted small">' + esc(t('stmtTip')) + '</p></div></div>';
    var st = P.statementFor(state.agg.reservations, s.listing, s.month, s.currency, state.basis);
    var cur = s.currency, showG = s.guests && st.rows.some(function (r) { return r.guest; });
    h += '<article class="statement print-area"><h2>' + esc(t('stmtTitle')) + '</h2><dl class="meta">';
    h += '<dt>' + esc(t('stmtListing')) + '</dt><dd>' + esc(s.listing) + '</dd>';
    h += '<dt>' + esc(t('stmtPeriod')) + '</dt><dd>' + esc(fmtMonth(s.month)) + '</dd>';
    if (s.owner) h += '<dt>' + esc(t('stmtOwnerLine')) + '</dt><dd>' + esc(s.owner) + '</dd>';
    h += '<dt>' + esc(t('stmtPrepared')) + '</dt><dd>' + esc(new Intl.DateTimeFormat(LOCALES[state.lang], { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date())) + '</dd></dl>';
    if (!st.rows.length) h += '<p>' + esc(t('stmtNone')) + '</p>';
    else {
      var cols = [{ label: t('colCode'), get: function (r) { return r.code; } }];
      if (showG) cols.push({ label: t('colGuest'), get: function (r) { return r.guest; } });
      cols = cols.concat([
        { label: t('colStart'), get: function (r) { return fmtDate(r.start); } }, { label: t('colEnd'), get: function (r) { return fmtDate(r.end); } },
        { label: t('colNights'), num: true, get: function (r) { return r.nights === null ? '' : r.nights; } },
        { label: t('colGross'), num: true, get: money('gross') }, { label: t('colHostFee'), num: true, get: money('hostFee') }, { label: t('colCleaning'), num: true, get: money('cleaningFee') },
        { label: t('colAdjust'), num: true, get: function (r) { return fmtMoney((r.adjustments || 0) + (r.cohost || 0) + (r.withheld || 0) || null, r.currency); } },
        { label: t('colNet'), num: true, get: money('net') }
      ]);
      var T0 = st.totals, span = showG ? 4 : 3;
      var foot = '<tfoot><tr><th colspan="' + span + '">' + esc(t('stmtTotals')) + '</th><th class="num">' + T0.nights + '</th><th class="num">' + esc(fmtMoney(T0.gross, cur)) + '</th><th class="num">' + esc(fmtMoney(T0.hostFee, cur)) + '</th><th class="num">' + esc(fmtMoney(T0.cleaningFee, cur)) + '</th><th class="num">' + esc(fmtMoney(P.round2(T0.adjustments + T0.cohost + T0.withheld), cur)) + '</th><th class="num">' + esc(fmtMoney(T0.net, cur)) + '</th></tr></tfoot>';
      h += table(cols, st.rows, foot);
      h += '<p class="muted small">' + esc(t('stmtAdjNote')) + '</p>';
    }
    if (s.notes) h += '<p class="notes">' + esc(s.notes) + '</p>';
    h += '<p class="muted small">' + esc(t('stmtBasis', { basis: basisName() })) + '</p><p class="muted small">' + esc(t('stmtFoot')) + '</p></article>';
    return h;
  }
  function tabOtherPanel() {
    var A = state.agg;
    var payRows = A.payouts.map(function (p) { return { date: p.date, type: '', details: p.details, ref: p.reference, amount: p.amount, currency: p.currency }; });
    var oth = A.others.map(function (o) { return { date: o.date, type: o.typeRaw, details: o.details, ref: o.reference, amount: o.amount !== null ? o.amount : o.paidOut, currency: o.currency }; });
    var all = payRows.map(function (p) { p.type = ''; return p; }).concat(oth);
    var cols = [{ label: t('colDate'), get: function (r) { return fmtDate(r.date); } }, { label: t('colType'), get: function (r) { return r.type; } }, { label: t('colDetails'), get: function (r) { return r.details; } }, { label: t('colReference'), get: function (r) { return r.ref; } }, { label: t('colAmount'), num: true, get: function (r) { return fmtMoney(r.amount, r.currency); } }];
    return table(cols, all);
  }

  // ---------- main render ----------
  function render() {
    document.documentElement.lang = state.lang;
    document.title = t('title') + ' - ' + t('subtitle');
    var el = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < el.length; i++) el[i].textContent = t(el[i].getAttribute('data-i18n'));
    var has = state.files.length > 0;
    $('results').hidden = !has;
    $('clearBtn').hidden = !has;
    if (!has) return;
    $('filesList').innerHTML = filesPanel();
    if (!state.agg) { $('summary').innerHTML = ''; $('panel').innerHTML = ''; $('tabs').hidden = true; return; }
    $('tabs').hidden = false;
    $('summary').innerHTML = summaryCards();
    var tabs = [['res', 'tabRes'], ['month', 'tabMonth'], ['stmt', 'tabStmt'], ['other', 'tabOther']];
    $('tabbar').innerHTML = tabs.map(function (x) { return '<button type="button" role="tab" class="tab' + (state.tab === x[0] ? ' active' : '') + '" data-tab="' + x[0] + '" aria-selected="' + (state.tab === x[0]) + '">' + esc(t(x[1])) + '</button>'; }).join('');
    var basisSel = '<label class="inline">' + esc(t('basisLabel')) + ' <select id="basisSel">' + [['start', 'basisStart'], ['end', 'basisEnd'], ['earn', 'basisEarn']].map(function (b) { return opt(b[0], t(b[1]), state.basis === b[0]); }).join('') + '</select></label>';
    var csvSel = '<label class="inline">' + esc(t('csvFormat')) + ' <select id="csvSel">' + opt('std', t('csvStd'), !state.csvEu) + opt('eu', t('csvEu'), !!state.csvEu) + '</select></label>';
    $('options').innerHTML = (state.tab === 'month' || state.tab === 'stmt' ? basisSel : '') + (state.tab === 'res' || state.tab === 'month' ? csvSel : '');
    $('panel').innerHTML = state.tab === 'res' ? tabResPanel() : state.tab === 'month' ? tabMonthPanel() : state.tab === 'stmt' ? tabStmtPanel() : tabOtherPanel();
  }
  function update() { recalcAgg(); render(); }

  // ---------- events ----------
  root.addEventListener('change', function (e) {
    var el = e.target, d = el.dataset || {};
    if (d.file !== undefined) {
      var f = state.files[+d.file];
      if (d.field) { f.overrides[d.field] = +el.value; }
      else if (d.opt === 'decimal') { f.decimal = el.value || null; }
      else if (d.opt === 'dayFirst') { f.dayFirst = el.value === 'day' ? true : el.value === 'month' ? false : null; }
      recompute(f); update(); return;
    }
    if (el.id === 'langSel') { setLang(el.value); return; }
    if (el.id === 'basisSel') { state.basis = el.value; state.stmt.month = null; state.stmt.listing = state.stmt.listing; render(); return; }
    if (el.id === 'csvSel') { state.csvEu = el.value === 'eu'; return; }
    if (el.id === 'stListing') { state.stmt.listing = el.value; state.stmt.month = null; state.stmt.currency = null; render(); return; }
    if (el.id === 'stMonth') { state.stmt.month = el.value; state.stmt.currency = null; render(); return; }
    if (el.id === 'stCur') { state.stmt.currency = el.value; render(); return; }
    if (el.id === 'stGuests') { state.stmt.guests = el.checked; render(); return; }
    if (el.id === 'fileInput') { handleFiles(el.files); el.value = ''; }
  });
  root.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id === 'stOwner' || id === 'stNotes') { state.stmt[id === 'stOwner' ? 'owner' : 'notes'] = e.target.value; var pos = e.target.selectionStart; render(); var n = $(id); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { /* ignore */ } } }
  });
  root.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('button') : null; if (!el) return;
    if (el.dataset.tab) { state.tab = el.dataset.tab; render(); }
    else if (el.id === 'dlRes') dlReservations();
    else if (el.id === 'dlMonth') dlMonthly();
    else if (el.id === 'stPrint') window.print();
    else if (el.id === 'clearBtn') { state.files = []; state.agg = null; state.csvEu = null; state.stmt = { listing: null, month: null, currency: null, guests: true, owner: '', notes: '' }; render(); }
    else if (el.dataset.sample) { var S = window.SAMPLES || {}; var names = { en: 'sample-earnings-en.csv', es: 'sample-earnings-es-semicolon.csv', legacy: 'sample-legacy-reservations.csv' }; if (S[el.dataset.sample]) { addText(names[el.dataset.sample], S[el.dataset.sample]); update(); } }
    else if (el.id === 'pickBtn') $('fileInput').click();
  });
  var dz = $('dropzone');
  ['dragenter', 'dragover'].forEach(function (n) { dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.add('over'); }); });
  ['dragleave', 'drop'].forEach(function (n) { dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.remove('over'); }); });
  dz.addEventListener('drop', function (e) { if (e.dataTransfer && e.dataTransfer.files) handleFiles(e.dataTransfer.files); });
  // Keep a dropped file that misses the drop zone from replacing the page
  if (!window.__roasDropGuard) {
    window.__roasDropGuard = true;
    window.addEventListener('dragover', function (e) { e.preventDefault(); });
    window.addEventListener('drop', function (e) { e.preventDefault(); });
  }

  function setLang(l) { if (!T[l]) l = 'en'; state.lang = l; try { localStorage.setItem('roas-lang', l); } catch (e) { /* storage may be off */ } $('langSel').value = l; render(); }

  // ---------- start ----------
  $('langSel').innerHTML = LANGS.map(function (l) { return '<option value="' + l[0] + '">' + l[1] + '</option>'; }).join('');
  var q = new URLSearchParams(location.search), saved = null;
  try { saved = localStorage.getItem('roas-lang'); } catch (e) { /* ignore */ }
  var nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
  state.lang = T[q.get('lang')] ? q.get('lang') : (saved && T[saved] ? saved : (T[nav] ? nav : 'en'));
  $('langSel').value = state.lang;
  // Optional preview links: ?sample=en&tab=stmt loads fake sample data on open
  if (q.get('tab') && ['res', 'month', 'stmt', 'other'].indexOf(q.get('tab')) >= 0) state.tab = q.get('tab');
  if (q.get('sample') && window.SAMPLES && window.SAMPLES[q.get('sample')]) addText('sample-' + q.get('sample') + '.csv', window.SAMPLES[q.get('sample')]);
  if (q.get('listing')) state.stmt.listing = q.get('listing');
  if (q.get('month')) state.stmt.month = q.get('month');
  update();
  return function () { document.documentElement.lang = 'en'; };
};
