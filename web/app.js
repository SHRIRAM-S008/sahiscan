const $ = id => document.getElementById(id);
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
const rs = n => '₹' + (Number.isInteger(n) ? n : n.toFixed(2));
const val = id => { const n = parseFloat($(id).value.replace(/,/g, '')); return n > 0 ? n : null; };
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
let lang = store.get('lang', 'en');

const NUT = { protein: { en: 'protein', ta: 'புரதம்', hi: 'प्रोटीन' }, fibre: { en: 'fibre', ta: 'நார்ச்சத்து', hi: 'फ़ाइबर' } };
const SAY = {
  over: { en: x => `The bill is ${x} above MRP. Ask for a correction.`, ta: x => `பில்லில் MRP-ஐ விட ${x} அதிகம். திருத்தச் சொல்லுங்கள்.`, hi: x => `बिल में MRP से ${x} ज़्यादा लगे हैं। बिल ठीक करवाइए।` },
  tag: { en: x => `The bill is ${x} more than the shelf tag, but within MRP. Ask which price is right.`, ta: x => `பில்லில் அலமாரி விலையை விட ${x} அதிகம். ஆனால் MRP-க்குள் உள்ளது. எது சரி என்று கேளுங்கள்.`, hi: x => `बिल शेल्फ़ की कीमत से ${x} ज़्यादा है, पर MRP के अंदर है। सही कीमत पूछिए।` },
  shelfover: { en: x => `The shelf tag is ${x} above the MRP on the pack.`, ta: x => `அலமாரி விலை, பாக்கெட்டில் உள்ள MRP-ஐ விட ${x} அதிகம்.`, hi: x => `शेल्फ़ की कीमत पैक के MRP से ${x} ज़्यादा है।` },
  ok: { en: () => 'The bill checks out.', ta: () => 'பில் சரியாக உள்ளது.', hi: () => 'बिल सही है।' },
  need: { en: () => 'Scan or type the MRP and the billed price to get an answer.', ta: () => 'MRP மற்றும் பில் விலையை ஸ்கேன் செய்யுங்கள் அல்லது உள்ளிடுங்கள்.', hi: () => 'MRP और बिल की कीमत स्कैन करें या लिखें।' },
  value: { en: (a, b, n, k) => `For ₹10, ${a.toLowerCase()} gives the most ${k}: ${n} times as much as ${b.toLowerCase()}.`, ta: (a, b, n, k) => `₹10-க்கு அதிக ${k} தருவது ${a}. ${b} உடன் ஒப்பிட்டால் ${n} மடங்கு.`, hi: (a, b, n, k) => `₹10 में सबसे ज़्यादा ${k} ${a} से मिलता है: ${b} का ${n} गुना।` },
  food: { en: (f, g, c, s, i) => `${g} g of ${f.toLowerCase()} has ${c} g of carbs, ${s} g of it sugar, and ${i} g of fibre.`, ta: (f, g, c, s, i) => `${g} கிராம் ${f}: மாவுச்சத்து ${c} கிராம், அதில் சர்க்கரை ${s} கிராம், நார்ச்சத்து ${i} கிராம்.`, hi: (f, g, c, s, i) => `${g} ग्राम ${f}: कार्ब ${c} ग्राम, उसमें चीनी ${s} ग्राम, और फ़ाइबर ${i} ग्राम।` }
};
const say = (id, text) => { const e = $(id); if (e.textContent !== text) e.textContent = text; e.lang = lang; };

/* Tabs */
const tabs = [...document.querySelectorAll('[role=tab]')];
function openTab(t, focus) {
  tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $(x.getAttribute('aria-controls')).hidden = !on; });
  if (focus) t.focus();
  // Start fetching the text reader early, unless the phone is saving data.
  if (t.id === 't-price' && !navigator.connection?.saveData) getEngine().catch(() => {});
}
tabs.forEach((t, i) => {
  t.onclick = () => openTab(t);
  t.onkeydown = e => {
    const to = { ArrowRight: (i + 1) % 3, ArrowLeft: (i + 2) % 3, Home: 0, End: 2 }[e.key];
    if (to != null) { e.preventDefault(); openTab(tabs[to], true); }
  };
});

/* Best value */
let basket = FOODS.filter(f => f.price).map(f => ({ ...f }));
function drawPrices() {
  $('prices').replaceChildren(...basket.map(f => {
    const li = el('li'), box = el('span', null, 'priceunit'), inp = el('input'), x = el('button', '×');
    li.append(el('span', f[lang]));
    inp.inputMode = 'decimal'; inp.value = f.price ?? ''; inp.setAttribute('aria-label', `${f.en} price, rupees per kg`);
    inp.placeholder = '₹';
    inp.oninput = () => { f.price = parseFloat(inp.value) || null; drawRank(); };
    box.append(inp, el('span', '/kg'));
    x.setAttribute('aria-label', `Remove ${f.en}`);
    x.onclick = () => { basket = basket.filter(b => b !== f); drawPrices(); drawRank(); $('addfood').focus(); };
    li.append(box, x); return li;
  }));
  $('addfood').replaceChildren(...FOODS.filter(f => !basket.some(b => b.code === f.code)).map(f => { const o = el('option', f[lang]); o.value = f.code; return o; }));
}
function drawRank() {
  const key = document.querySelector('[name=nutrient]:checked').value, r = rankValue(basket, key);
  $('rank').replaceChildren(...r.map(f => {
    const li = el('li'), row = el('div', null, 'r'), bar = el('div', null, 'bar');
    row.append(el('span', f[lang]), el('b', `${f.per10.toFixed(1)} g`));
    bar.style.transform = `scaleX(${r[0].per10 ? f.per10 / r[0].per10 : 0})`;
    li.append(row, bar); return li;
  }));
  const a = r[0], b = r[r.length - 1], waiting = basket.filter(f => !(f.price > 0)).length;
  say('v-say', r.length > 1 && b.per10 > 0 ? SAY.value[lang](a[lang], b[lang], (a.per10 / b.per10).toFixed(1), NUT[key][lang]) : 'Enter prices for two or more foods to compare them.');
  $('v-note').textContent = `Grams of ${key} for ₹10, raw weight.` + (waiting ? ` ${waiting} food${waiting > 1 ? 's need' : ' needs'} a price.` : '');
}
document.querySelectorAll('[name=nutrient]').forEach(x => x.onchange = drawRank);
$('add').onclick = () => {
  const f = FOODS.find(x => x.code === $('addfood').value); if (!f) return;
  basket.push({ ...f }); drawPrices(); drawRank(); $('prices').lastElementChild.querySelector('input').focus();
};

/* Check a bill */
let usp = null, rows = [];
function drawPrice() {
  const v = { mrp: val('mrp'), shelf: val('shelf'), billed: val('billed'), qty: val('qty'), usp, prevPrice: val('prevPrice'), prevQty: val('prevQty') };
  const r = checkPrice(v), bad = r.status === 'over' || r.status === 'shelfover';
  $('ptag').className = 'tag ' + (bad ? 'over' : r.status === 'ok' ? 'ok' : '');
  $('big').textContent = r.status === 'need' ? '₹?' : r.status === 'ok' ? rs(v.billed) : '+' + rs(r.diff);
  say('p-say', SAY[r.status][lang](rs(r.diff)));
  const facts = [];
  if (v.mrp) facts.push(['MRP on pack', rs(v.mrp)]);
  if (v.shelf) facts.push(['Shelf tag', rs(v.shelf)]);
  if (v.billed) facts.push(['Billed', rs(v.billed)]);
  if (r.unit) facts.push(['MRP for 100 g or ml', rs(r.unit)]);
  if (usp && r.unit) facts.push(['Printed unit price', r.uspMismatch ? 'Does not match MRP' : 'Matches MRP']);
  if (r.shrink) facts.push([r.shrink.smaller ? `Pack is ${r.shrink.lost} g or ml smaller, cost per gram` : 'Cost per gram since last pack', (r.shrink.rise > 0 ? '+' : '') + r.shrink.rise + '%']);
  $('facts').replaceChildren(...facts.map(([k, x]) => { const d = el('div'); d.append(el('dt', k), el('dd', x)); return d; }));
  $('next').hidden = r.status !== 'over';
}
['mrp', 'shelf', 'billed', 'qty', 'prevPrice', 'prevQty'].forEach(id => $(id).oninput = () => { if (id === 'mrp' || id === 'qty') usp = null; drawPrice(); });
$('line').onchange = () => { $('billed').value = rows[$('line').value].price; drawPrice(); };

const packs = () => store.get('packs', {});
function recall() {
  const p = packs()[$('name').value.trim().toLowerCase()];
  if (p) { $('prevPrice').value = p.price; $('prevQty').value = p.qty; $('prev').open = true; drawPrice(); }
}
$('name').onchange = recall;
$('save').onclick = () => {
  const n = $('name').value.trim().toLowerCase(), price = val('billed') || val('shelf') || val('mrp'), qty = val('qty');
  if (!n || !price || !qty) { $('saved').textContent = 'Add the product, a price and the pack size first.'; return; }
  const p = packs(); p[n] = { price, qty };
  $('saved').textContent = store.set('packs', p) ? 'Saved on this phone. Next time you scan it, the old size and price fill in.' : 'This browser is blocking storage, so the pack was not saved.';
};

let engine;
function loadScript(src) { return new Promise((ok, no) => { const s = el('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('load')); }; document.head.append(s); }); }
const CACHE = 'sahiscan-v3';   // same name as in sw.js
const PARTS = ['tesseract.min.js', 'worker.min.js', 'tesseract-core-simd-lstm.wasm.js', 'eng.traineddata.gz'].map(f => new URL('vendor/' + f, location.href).href);
const TOTAL = 7026613;         // bytes of the four files, unpacked
let fetched = 0, showProgress = false;
const progress = () => { if (showProgress && fetched < TOTAL) $('ocr').textContent = `Getting the text reader, one time only: ${Math.min(99, Math.floor(fetched / TOTAL * 100))}%. You can type the numbers below meanwhile.`; };
// Download with progress and keep a copy, so scanning works with no signal next time.
async function getPart(url) {
  const cache = 'caches' in window ? await caches.open(CACHE) : null;
  if (cache && await cache.match(url)) return;
  const r = await fetch(url); if (!r.ok) throw new Error(url);
  const type = r.headers.get('content-type') || '', chunks = [], rd = r.body.getReader();
  let mine = 0;
  try {
    for (let x; !(x = await rd.read()).done;) { chunks.push(x.value); mine += x.value.length; fetched += x.value.length; progress(); }
  } catch (e) { fetched -= mine; throw e; }
  if (cache) await cache.put(url, new Response(new Blob(chunks), { headers: { 'content-type': type } }));
}
function getEngine() {
  return engine ??= (async () => {
    await Promise.all(PARTS.map(getPart));
    if (!window.Tesseract) await loadScript(PARTS[0]);
    const w = await Tesseract.createWorker('eng', 1, { workerPath: PARTS[1], corePath: PARTS[2], langPath: new URL('vendor', location.href).href, workerBlobURL: false });
    await w.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
    return w;
  })().catch(e => { engine = null; throw e; });
}
// Shrink big photos, turn them grey and stretch contrast, which helps dim aisles.
async function prep(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 1800 / Math.max(img.width, img.height));
  const c = el('canvas'); c.width = img.width * k; c.height = img.height * k;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data, h = new Uint32Array(256);
  for (let i = 0; i < p.length; i += 4) { p[i] = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11; h[p[i]]++; }
  const cut = p.length / 4 * .02; let lo = 0, hi = 255, s = 0;
  while (lo < 254 && (s += h[lo]) < cut) lo++; s = 0;
  while (hi > lo + 1 && (s += h[hi]) < cut) hi--;
  for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = (p[i] - lo) * 255 / (hi - lo);
  g.putImageData(d, 0, 0); return c;
}
function thumb(file, kind) {
  $('thumbs').querySelector(`[data-k=${kind}]`)?.remove();
  const i = el('img'); i.dataset.k = kind; i.alt = kind === 'label' ? 'Your photo of the pack label' : 'Your photo of the bill';
  i.src = URL.createObjectURL(file); i.onload = () => URL.revokeObjectURL(i.src);
  kind === 'label' ? $('thumbs').prepend(i) : $('thumbs').append(i);
}
async function scan(file, kind) {
  if (!file) return;
  thumb(file, kind);
  const what = kind === 'label' ? 'pack label' : 'bill';
  $('ocr').textContent = `Reading the ${what}.`;
  let text;
  try { showProgress = true; progress(); const w = await getEngine(); showProgress = false; $('ocr').textContent = `Reading the ${what}.`; text = (await w.recognize(await prep(file))).data.text; }
  catch { showProgress = false; $('ocr').textContent = navigator.onLine ? `Could not read that photo. Try again, or type the numbers below.` : 'The text reader is not saved on this phone yet. Connect once and scan, or type the numbers below.'; return; }
  if (kind === 'label') {
    const r = parseLabel(text); usp = r.usp;
    if (r.name) $('name').value = r.name;
    $('mrp').value = r.mrp ?? ''; $('qty').value = r.qty ?? '';
    const miss = [!r.mrp && 'MRP', !r.qty && 'pack size'].filter(Boolean);
    $('ocr').textContent = miss.length ? `Could not find the ${miss.join(' or ')}. Hold the camera closer to the printed panel, or type it below.` : r.corrected ? 'Pack read. The MRP was cross-checked with the unit price and corrected.' : 'Pack read. Check the numbers below.';
    recall();
  } else {
    rows = parseReceipt(text); $('linewrap').hidden = !rows.length;
    if (!rows.length) { $('billed').value = ''; $('ocr').textContent = 'Could not find any item lines. Flatten the bill and fill the frame, or type the billed price below.'; }
    else {
      $('line').replaceChildren(...rows.map((r, i) => { const o = el('option', `${r.item}, ${rs(r.price)}`); o.value = i; return o; }));
      const b = bestLine(rows, $('name').value); $('line').value = b; $('billed').value = rows[b].price;
      $('ocr').textContent = `Found ${rows.length} item${rows.length > 1 ? 's' : ''} on the bill. Check that the right line is chosen.`;
    }
  }
  drawPrice();
}
let queue = Promise.resolve();
const enqueue = (f, k) => queue = queue.then(() => scan(f, k));
$('f-label').onchange = e => { enqueue(e.target.files[0], 'label'); e.target.value = ''; };
$('f-bill').onchange = e => { enqueue(e.target.files[0], 'bill'); e.target.value = ''; };
$('sample').onclick = async e => {
  const b = e.currentTarget; b.disabled = true;
  try {
    const [l, r] = await Promise.all(['label', 'bill'].map(n => fetch(`samples/${n}.png`).then(x => x.blob())));
    $('shelf').value = 245;
    await enqueue(l, 'label'); await enqueue(r, 'bill');
  } catch { $('ocr').textContent = 'The samples did not load. Check your connection and try again.'; }
  b.disabled = false;
};

/* Loose produce */
function drawFoodList() {
  const cur = $('food').value || 'E028';
  $('food').replaceChildren(...[['f', 'Fruit and vegetables'], ['p', 'Dals, grains and more']].map(([k, name]) => {
    const g = el('optgroup'); g.label = name;
    g.append(...FOODS.filter(f => f.kind === k).map(f => { const o = el('option', f[lang]); o.value = f.code; return o; })); return g;
  }));
  $('food').value = cur;
}
function drawFood() {
  const f = FOODS.find(x => x.code === $('food').value), g = val('grams');
  $('macros').replaceChildren();
  $('f-src').textContent = `IFCT 2017 entry ${f.code}, ${f.ifct}. Edible portion, raw.`;
  if (!g) { say('f-say', 'Enter a weight in grams.'); return; }
  const a = k => (f[k] * g / 100).toFixed(1);
  say('f-say', SAY.food[lang](f[lang], g, a('carbs'), a('sugar'), a('fibre')));
  for (const [k, n] of [['protein', 'Protein'], ['fibre', 'Fibre'], ['carbs', 'Carbs'], ['sugar', 'Sugar within carbs']]) { const d = el('div'); d.append(el('dt', n), el('dd', a(k) + ' g')); $('macros').append(d); }
  const d = el('div'); d.append(el('dt', 'Energy'), el('dd', Math.round(f.kcal * g / 100) + ' kcal')); $('macros').append(d);
}
$('food').onchange = $('grams').oninput = drawFood;

/* Read aloud, with a voice stored on the phone where there is one */
document.querySelectorAll('.speak').forEach(b => {
  if (!('speechSynthesis' in window)) { b.hidden = true; return; }
  b.onclick = () => {
    const tag = { en: 'en-IN', ta: 'ta-IN', hi: 'hi-IN' }[lang], vs = speechSynthesis.getVoices().filter(v => v.lang.slice(0, 2) === lang);
    const u = new SpeechSynthesisUtterance($(b.dataset.for).textContent);
    u.lang = tag; u.voice = vs.find(v => v.localService && v.lang.replace('_', '-') === tag) || vs.find(v => v.localService) || vs[0] || null;
    if (!vs.length && speechSynthesis.getVoices().length) { b.textContent = 'No voice for this language on this phone'; setTimeout(() => b.textContent = 'Read aloud', 3000); return; }
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  };
});

/* Language, connection, start */
const drawAll = () => { drawPrices(); drawRank(); drawPrice(); drawFoodList(); drawFood(); };
$('lang').value = lang;
$('lang').onchange = e => { lang = e.target.value; store.set('lang', lang); drawAll(); };
const net = () => $('net').textContent = navigator.onLine ? '' : 'No signal. Still working.';
addEventListener('online', net); addEventListener('offline', net); net();
drawAll();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
