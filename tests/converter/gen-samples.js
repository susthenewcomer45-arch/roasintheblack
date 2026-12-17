// Generates fake sample CSV files. All names, codes and amounts are invented.
const fs = require('fs'), path = require('path');
const out = path.join(__dirname, 'sample');
const q = (v) => { const s = String(v); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const f2 = (n) => n.toFixed(2);

// ---- US style file (comma, MM/DD/YYYY, dot decimal). Header order is the format described in SOURCES.md ----
const H = ['Date','Arriving by Date','Type','Confirmation Code','Booking Date','Start Date','End Date','Nights','Guest','Listing','Details','Reference','Currency','Amount','Paid Out','Host Fee','Cleaning Fee','Gross Earnings','Occupancy Taxes','Earnings Year'];
const rows = [];
const add = (o) => rows.push(H.map(h => o[h] === undefined ? '' : o[h]));
const res = (date, code, booked, start, end, nights, guest, listing, gross, clean, fee, taxes, year) =>
  add({ 'Date': date, 'Arriving by Date': '', 'Type': 'Reservation', 'Confirmation Code': code, 'Booking Date': booked, 'Start Date': start, 'End Date': end, 'Nights': nights, 'Guest': guest, 'Listing': listing, 'Details': '', 'Reference': '', 'Currency': 'USD', 'Amount': f2(gross - fee), 'Paid Out': '', 'Host Fee': f2(fee), 'Cleaning Fee': f2(clean), 'Gross Earnings': f2(gross), 'Occupancy Taxes': taxes === null ? '' : f2(taxes), 'Earnings Year': year });
const pay = (date, amount, last4) => add({ 'Date': date, 'Type': 'Payout', 'Details': 'Transfer to bank account ending ' + last4, 'Reference': 'PAY' + date.replace(/\//g, ''), 'Currency': 'USD', 'Paid Out': f2(amount) });

res('10/04/2026', 'HMA1A2B3C4', '08/15/2026', '10/03/2026', '10/07/2026', 4, 'Jordan Blake', 'Sunset Casita', 1000.00, 120.00, 155.00, 96.00, 2026);
add({ 'Date': '10/04/2026', 'Type': 'Co-Host Payout', 'Confirmation Code': 'HMA1A2B3C4', 'Listing': 'Sunset Casita', 'Details': 'Co-host share', 'Currency': 'USD', 'Amount': '-100.00', 'Earnings Year': 2026 });
pay('10/05/2026', 745.00, '4401');
res('10/11/2026', 'HMC5D6E7F8', '09/02/2026', '10/10/2026', '10/12/2026', 2, 'Maria Delgado', 'Downtown Loft', 410.00, 80.00, 63.55, null, 2026);
add({ 'Date': '10/11/2026', 'Type': 'Pass Through Tax', 'Confirmation Code': 'HMC5D6E7F8', 'Listing': 'Downtown Loft', 'Currency': 'USD', 'Amount': '39.36', 'Earnings Year': 2026 });
pay('10/12/2026', 346.45, '4401');
res('10/21/2026', 'HMB9X8Y7Z6', '09/20/2026', '10/20/2026', '10/23/2026', 3, 'Chen Wei', 'Sunset Casita', 742.50, 120.00, 115.09, 71.28, 2026);
pay('10/22/2026', 627.41, '4401');
res('11/15/2026', 'HMD2K3L4M5', '10/01/2026', '11/14/2026', '11/18/2026', 4, 'Priya Nair', 'Downtown Loft', 920.00, 80.00, 142.60, 88.32, 2026);
add({ 'Date': '11/16/2026', 'Type': 'Adjustment', 'Confirmation Code': 'HMD2K3L4M5', 'Listing': 'Downtown Loft', 'Details': 'Early check-out refund', 'Currency': 'USD', 'Amount': '-45.00', 'Earnings Year': 2026 });
pay('11/16/2026', 732.40, '4401');
add({ 'Date': '11/20/2026', 'Type': 'Resolution Payout', 'Confirmation Code': 'HMD2K3L4M5', 'Listing': 'Downtown Loft', 'Details': 'Resolution Center: damaged item', 'Currency': 'USD', 'Amount': '150.00', 'Earnings Year': 2026 });
pay('11/21/2026', 150.00, '4401');
res('11/27/2026', 'HME6N7P8Q9', '10/15/2026', '11/26/2026', '11/30/2026', 4, 'Tom Fischer', 'Sunset Casita', 1180.00, 120.00, 182.90, 113.28, 2026);
add({ 'Date': '11/27/2026', 'Type': 'Tax Withholding', 'Confirmation Code': 'HME6N7P8Q9', 'Listing': 'Sunset Casita', 'Details': 'Tax withheld 3%', 'Currency': 'USD', 'Amount': '-29.91', 'Earnings Year': 2026 });
pay('11/28/2026', 967.19, '4401');
add({ 'Date': '12/01/2026', 'Type': 'Adjustment', 'Details': 'Referral bonus', 'Currency': 'USD', 'Amount': '25.00', 'Earnings Year': 2026 });
res('12/06/2026', 'HMF1R2S3T4', '11/10/2026', '12/05/2026', '12/08/2026', 3, 'Aisha Khan', 'Downtown Loft', 640.00, 80.00, 99.20, 61.44, 2026);

fs.writeFileSync(path.join(out, 'sample-earnings-en.csv'), [H.join(',')].concat(rows.map(r => r.map(q).join(','))).join('\r\n') + '\r\n');

// ---- Spanish style file (semicolon, decimal comma, DD/MM/YYYY, EUR, localized headers) ----
const HE = ['Fecha','Tipo','Código de confirmación','Fecha de inicio','Fecha de finalización','Noches','Huésped','Anuncio','Detalles','Divisa','Importe','Pagado','Tarifa de servicio','Tarifa de limpieza','Ingresos brutos','Impuestos de ocupación'];
const fe = (n) => n.toFixed(2).replace('.', ',');
const e = [];
const eres = (date, code, start, end, nights, guest, listing, gross, clean, fee, tax) => e.push([date, 'Reserva', code, start, end, nights, guest, listing, '', 'EUR', fe(gross - fee), '', fe(fee), fe(clean), fe(gross), fe(tax)]);
const epay = (date, amount) => e.push([date, 'Pago', '', '', '', '', '', '', 'Transferencia a cuenta terminada en 7788', 'EUR', '', fe(amount), '', '', '', '']);
eres('04/11/2026', 'HZ1A2B3C4D', '03/11/2026', '07/11/2026', 4, 'Lucía Ferrer', 'Apartamento Plaza', 880.00, 60.00, 136.40, 88.00);
epay('05/11/2026', 743.60);
eres('19/11/2026', 'HZ5E6F7G8H', '18/11/2026', '21/11/2026', 3, 'Marco Rossi', 'Apartamento Plaza', 1234.50, 60.00, 191.35, 123.45);
epay('20/11/2026', 1043.15);
eres('26/11/2026', 'HZ9J1K2L3M', '25/11/2026', '28/11/2026', 3, 'Inês Duarte', 'Estudio Mar', 1.5 * 600, 40.00, 139.50, 90.00);
fs.writeFileSync(path.join(out, 'sample-earnings-es-semicolon.csv'), '\uFEFF' + [HE.join(';')].concat(e.map(r => r.map(q).join(';'))).join('\r\n') + '\r\n');

// ---- Legacy reservations file (the report Airbnb removed). Header names follow the format hosts describe in the forum threads ----
const HL = ['Confirmation Code','Status','Guest name','Contact','# of adults','# of children','# of infants','Start Date','End Date','# of nights','Booked','Listing','Earnings'];
const L = [
  ['HQ1A2B3C4D','Confirmed','Jordan Blake','(555) 010-0101',2,1,0,'2026-10-03','2026-10-07',4,'2026-08-15','Sunset Casita','$845.00'],
  ['HQ5E6F7G8H','Confirmed','Maria Delgado','(555) 010-0102',2,0,0,'2026-10-10','2026-10-12',2,'2026-09-02','Downtown Loft','$346.45'],
  ['HQ9J1K2L3M','Canceled by guest','Chen Wei','(555) 010-0103',1,0,0,'2026-10-20','2026-10-23',3,'2026-09-20','Sunset Casita','$0.00'],
];
fs.writeFileSync(path.join(out, 'sample-legacy-reservations.csv'), [HL.join(',')].concat(L.map(r => r.map(q).join(','))).join('\r\n') + '\r\n');

// ---- Embed samples for the page so it works when opened from disk ----
const read = (n) => fs.readFileSync(path.join(out, n), 'utf8');
fs.writeFileSync(path.join(__dirname, '..', '..', 'public', 'roas', 'sample-data.js'), 'window.SAMPLES = ' + JSON.stringify({ en: read('sample-earnings-en.csv'), es: read('sample-earnings-es-semicolon.csv'), legacy: read('sample-legacy-reservations.csv') }) + ';\n');
console.log('samples written');
