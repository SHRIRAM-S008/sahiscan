// node --test
const test = require('node:test'), a = require('node:assert/strict');
const L = require('./logic.js'), { FOODS } = require('./data.js');
test('billed above MRP is flagged', () => {
  const r = L.checkPrice({ mrp: 260, shelf: 245, billed: 268, qty: 5000 });
  a.equal(r.status, 'over'); a.equal(r.diff, 8); a.equal(r.unit, 5.2);
});
test('billed above shelf tag but within MRP', () => a.deepEqual([L.checkPrice({ mrp: 260, shelf: 245, billed: 255 }).status, L.checkPrice({ mrp: 260, shelf: 245, billed: 255 }).diff], ['tag', 10]));
test('equal to MRP is fine', () => a.equal(L.checkPrice({ mrp: 260, billed: 260 }).status, 'ok'));
test('no bill yet means no verdict', () => a.equal(L.checkPrice({ mrp: 260 }).status, 'need'));
test('same price, smaller pack', () => {
  const r = L.checkPrice({ mrp: 50, billed: 50, qty: 180, prevPrice: 50, prevQty: 200 });
  a.equal(r.shrink.smaller, true); a.equal(r.shrink.rise, 11.1);
});
test('label fields', () => {
  const r = L.parseLabel('Whole Wheat Atta\nNet Qty: 5 kg\nMRP Rs. 260.00 (incl. of all taxes)\nUSP Rs. 52.00 per kg');
  a.equal(r.mrp, 260); a.equal(r.qty, 5000); a.equal(r.name, 'Whole Wheat Atta'); a.ok(Math.abs(r.usp - 0.052) < 1e-9);
});
test('rupee sign misread as a digit is corrected by unit price', () => {
  const r = L.parseLabel('Atta\nNet Wt 5 kg\nMRP 2260.00\nUSP 52.00 per kg');
  a.equal(r.mrp, 260); a.equal(r.corrected, true);
});
test('receipt lines, rate not line total', () => {
  const r = L.parseReceipt('WW ATTA 5KG 1 268.00 268.00\nMILK 500ML 2 30.00 60.00\nTOTAL 328.00');
  a.deepEqual(r.map(x => x.price), [268, 30]); a.equal(L.bestLine(r, 'Whole Wheat Atta'), 0);
});
test('masoor gives most protein per rupee at 30 Nov 2026 averages', () => {
  const r = L.rankValue(FOODS, 'protein');
  a.deepEqual(r.map(x => x.en), ['Masoor dal', 'Chana dal', 'Moong dal', 'Urad dal', 'Toor dal']);
  a.equal(r[0].per10.toFixed(1), '27.3'); a.equal(r[4].per10.toFixed(1), '15.9');
});
