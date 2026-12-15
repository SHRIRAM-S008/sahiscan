# SahiScan — scan the shelf. know the truth.

**iQOO Builders Cup · India Edition · Open Innovation track · Round 1 (idea)**

> One camera. Three truths — price, nutrition, value — all computed on-device, in your language, with zero internet.

## The problem

Every Indian shopper is lied to twice:

1. **Price lies** — the shelf tag, the printed MRP and the billed price often disagree; shoppers notice only after paying, if ever. Charging above MRP is illegal under the Legal Metrology Act — but almost nobody can verify at the counter. Shrinkflation hides the rest: same price, smaller pack.
2. **Nutrition blindness** — India has 100M+ diabetics/prediabetics and a wave of health-conscious families, yet loose fruits and vegetables carry no label at all, and label math ("per 100g") is designed to confuse. Existing apps need internet, English and patience — basement supermarkets have none of the three.

## What SahiScan does

- **Price truth** — scan a shelf tag, barcode or receipt → instant flag when billed ≠ shelf ≠ MRP, plus pack-size (shrinkflation) detection against your scan history.
- **Nutrition truth** — scan loose produce (no barcode needed) → an on-device vision model names the item and a bundled Indian Food Composition Tables (IFCT) database shows protein, fibre, carbs and sugar.
- **Value truth ★** — the differentiator: **nutrition-per-rupee**. Rank the shelf by protein/₹10, fibre/₹, sugar-per-rupee, and get the healthier swap that is also cheaper.
- **Ask it anything** — an on-device voice agent (Tamil, Hindi, English): *"idhu diabetes-ku sariya?"*, *"cheaper protein option?"*.

## Why the phone is the product

- **Camera**: 50MP 1/1.3" main for dim-aisle OCR, macro ultrawide for 6pt MRP print, periscope for far shelf tags.
- **On-device AI**: a quantised vision LLM (Gemma-class, ~4GB) runs on the Snapdragon 8 Elite Extreme Gen 6 NPU — classify, read, reason, all <1s.
- **Offline by design**: supermarkets are signal dead zones; OCR + vision + LLM + nutrition DB are bundled. Nothing leaves the phone — private by default.
- **16GB LPDDR5X + 8300mAh**: model + DB + scan history stay resident; scan an entire cart on one charge.
- **Voice-first**: no typing, no English literacy required — built for Bharat, not just metro India.

## Feasibility

Every component exists today: ML Kit OCR/barcode, open small VLMs (llama.cpp / MediaPipe LLM Inference), public IFCT nutrition data, on-device ASR/TTS. Zero cloud required for the core demo — a phone is the whole stack.

**30-hour finale scope**: shelf-tag → mismatch flag; 20 produce items → macros; protein-per-rupee ranking; Tamil+English voice Q&A; receipt re-scan audit.

## Impact

500M+ Indian shoppers face shelf-vs-bill ambiguity; 100M+ diabetics choose food blind; SahiScan sends 0 bytes to the cloud. A consumer-protection tool, a nutrition coach and a value engine — running entirely on the iQOO 16 in your pocket.

**Sahi price. Sahi plate. Sahi choice.**

---

📄 **Deck**: [SahiScan-Deck.pdf](./SahiScan-Deck.pdf) (6 slides: problem · product · iQOO angle · feasibility · impact)

🌐 **Live mock**: https://sahiscan.vercel.app (animated preview of the three scan modes)
