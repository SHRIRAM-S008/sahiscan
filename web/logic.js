// Pure functions: no DOM, no network. Tested in logic.test.js.
const num = s => parseFloat(String(s).replace(/,/g, ''));
const toBase = (v, u) => {
  u = u.toLowerCase();
  if (u === 'kg' || u === 'l') return { qty: v * 1000, unit: u === 'kg' ? 'g' : 'ml' };
  return { qty: v, unit: u.startsWith('m') ? 'ml' : 'g' };
};

// Read MRP, net quantity and unit sale price from OCR text of a pack label.
function parseLabel(text) {
  const t = text.replace(/[|]/g, ' ');
  const out = { name: '', mrp: null, qty: null, unit: null, usp: null, corrected: false };
  const m = t.match(/(?:M\.?\s?R\.?\s?P\.?|retail\s+price)[^0-9\n]{0,30}([\d,]+(?:\.\d{1,2})?)/i);
  if (m) out.mrp = num(m[1]);
  const q = t.match(/net\s*(?:wt|weight|qty|quantity|contents?|vol(?:ume)?)?[^0-9\n]{0,15}([\d.]+)\s*(kg|gm|g|ml|l)\b/i);
  if (q) Object.assign(out, toBase(num(q[1]), q[2]));
  const u = t.match(/(?:U\.?S\.?P\.?|unit\s+sale\s+price)[^0-9\n]{0,20}([\d,]+(?:\.\d+)?)\s*(?:\/|per)\s*(kg|gm|g|ml|l)\b/i);
  if (u) out.usp = num(u[1]) / toBase(1, u[2]).qty;            // rupees per g or ml
  // The rupee sign is often misread as a leading digit ("₹260" becomes "2260").
  // The printed unit sale price works as a checksum to catch that.
  if (out.mrp && out.qty && out.usp) {
    const near = p => Math.abs(p / out.qty - out.usp) / out.usp < 0.02;
    const cut = num(String(out.mrp).slice(1));
    if (!near(out.mrp) && cut > 0 && near(cut)) { out.mrp = cut; out.corrected = true; }
  }
  out.name = (t.split('\n').map(s => s.trim()).find(s => /[a-z]{3}/i.test(s) && !/mrp|net|price|sample/i.test(s)) || '').replace(/[^\w &'-]/g, '').trim();
  return out;
}

// Read item lines from OCR text of a bill. Returns the per-unit price of each line.
function parseReceipt(text) {
  const rows = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (/total|gst|cash|change|round|date|bill|phone|items|upi/i.test(line)) continue;
    const m = line.match(/^(.*?[a-z].*?)\s+((?:[\d,]+(?:\.\d{1,3})?\s*)+)$/i);
    if (!m) continue;
    const n = m[2].trim().split(/\s+/).map(num).filter(x => !isNaN(x));
    const last = n[n.length - 1];
    if (!/\.\d{2}\s*$/.test(line)) continue;
    let price = last, qty = 1;
    if (n.length >= 3 && Math.abs(n[n.length - 3] * n[n.length - 2] - last) < 0.05) { qty = n[n.length - 3]; price = n[n.length - 2]; }
    else if (n.length === 2 && Number.isInteger(n[0]) && n[0] > 0 && n[0] < 100) { qty = n[0]; price = last / qty; }
    rows.push({ item: m[1].trim(), qty, price: Math.round(price * 100) / 100 });
  }
  return rows;
}

const bestLine = (rows, name) => {
  const words = (name || '').toLowerCase().match(/[a-z]{3,}/g) || [];
  let best = 0, score = 0;
  rows.forEach((r, i) => {
    const s = words.filter(w => r.item.toLowerCase().includes(w)).length;
    if (s > score) { score = s; best = i; }
  });
  return best;
};

const r2 = x => Math.round(x * 100) / 100;

// mrp, shelf, billed in rupees; qty in g or ml; prev* describe the last pack bought.
function checkPrice({ mrp, shelf, billed, qty, usp, prevPrice, prevQty }) {
  const out = { status: 'need', diff: 0, unit: null, uspMismatch: false, shrink: null };
  if (mrp > 0 && qty > 0) out.unit = r2(mrp / qty * 100);
  if (usp > 0 && out.unit) out.uspMismatch = Math.abs(mrp / qty - usp) / usp > 0.02;
  const now = billed > 0 ? billed : shelf > 0 ? shelf : mrp;
  if (prevPrice > 0 && prevQty > 0 && qty > 0 && now > 0) {
    const rise = (now / qty) / (prevPrice / prevQty) - 1;
    out.shrink = { smaller: qty < prevQty, lost: prevQty - qty, rise: Math.round(rise * 1000) / 10 };
  }
  if (billed > 0 && mrp > 0 && billed > mrp) { out.status = 'over'; out.diff = r2(billed - mrp); }
  else if (billed > 0 && shelf > 0 && billed > shelf) { out.status = 'tag'; out.diff = r2(billed - shelf); }
  else if (shelf > 0 && mrp > 0 && shelf > mrp) { out.status = 'shelfover'; out.diff = r2(shelf - mrp); }
  else if (billed > 0 && (mrp > 0 || shelf > 0)) { out.status = 'ok'; out.diff = mrp > 0 ? r2(mrp - billed) : 0; }
  return out;
}

// grams of a nutrient that ten rupees buys, highest first. price is Rs per kg.
const rankValue = (foods, key) => foods.filter(f => f.price > 0)
  .map(f => ({ ...f, per10: f[key] * 100 / f.price })).sort((a, b) => b.per10 - a.per10);

if (typeof module !== 'undefined') module.exports = { parseLabel, parseReceipt, bestLine, checkPrice, rankValue };
