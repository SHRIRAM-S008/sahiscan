# SahiScan

Check the shelf before you pay. SahiScan catches bills that go above MRP, shows what is in loose food, and finds the food that gives you the most for ₹10.

**[Try it](https://sahiscan.vercel.app)** | **[Read the deck (PDF)](./SahiScan-Deck.pdf)** | iQOO Builders Cup, Round 1, Open Innovation track

## The problem

**The bill.** Selling a packed item above its printed MRP is against the law ([Rule 18(2), Legal Metrology (Packaged Commodities) Rules 2011](https://www.khaitanco.com/sites/default/files/2026-03/Legal%20Metrology%20%28Packaged%20Commodities%29%20Rules%202011.pdf)). But the pack is in the bag and the bill is a long list, so an overcharge slips through. So does a pack that shrinks at the same price.

**The food.** About [101 million people in India live with diabetes](https://nmji.in/lessons-learnt-from-the-icmrindiab-study). Loose dal, fruit and vegetables carry no label, and no label says which food gives more nutrition for the money.

## What ₹10 buys

| Raw dal | Protein per 100 g | Price per kg | Protein for ₹10 |
|---|---|---|---|
| Masoor | 24.35 g | ₹89.35 | **27.3 g** |
| Chana | 21.55 g | ₹95.45 | 22.6 g |
| Moong | 23.88 g | ₹114.90 | 20.8 g |
| Urad | 23.06 g | ₹127.00 | 18.2 g |
| Toor | 21.70 g | ₹136.60 | 15.9 g |

The five dals are close in protein. Their prices are not, so masoor gives 1.7 times the protein of toor for the same money. Label apps such as TruthIn and FactsScan score what is in a pack. We have not found one that checks the bill or ranks food this way.

Protein is from the Indian Food Composition Tables 2017 (ICMR-NIN). Prices are all-India retail averages from consumer affairs ministry data, [reported on 30 November 2026](https://www.thehansindia.com/business/idli-dosa-batter-faces-a-pulse-problem-as-urad-has-no-substitute-1146985). In the app you type your own shop's prices.

## What works today

The [web version](./web) runs entirely in the browser:

- Reads the MRP, pack size and unit price from a photo of a pack, and item prices from a photo of a bill. Photos are not uploaded.
- Compares MRP, shelf tag and bill, then says what to do if the bill is too high.
- Checks the MRP against the printed unit price. This catches a common misread, where "₹260" is read as "2260".
- Compares a pack with the last one you saved, to catch a smaller pack at the same price.
- Shows nutrition for 37 everyday foods and ranks them by protein or fibre for ₹10.
- Gives its answers in English, Tamil or Hindi.
- Works with no signal after the first visit and first scan.

To see it in a minute, open **Check a bill** and tap **Try the sample pack and bill**. Then turn off your data and run it again.

**Limits.** The sample pack and bill are drawn, not real products. Scanning has been tested on those and on darkened, tilted, noisy copies, not yet on a range of real shop photos. You choose loose foods from a list, because naming them by camera is not built yet.

## What the iQOO 16 adds

| Phone part | Job |
|---|---|
| 50 MP main camera and periscope | Read small MRP print in a dim aisle, and tags out of reach |
| Snapdragon NPU | Run a small vision model that names loose food and answers questions |
| Microphone and speaker | Take questions in Tamil, Hindi and English, hands full |
| Memory and battery | Keep the model and food table ready for a whole shopping trip |

Our first model candidate is Gemma 4 E2B (about 2.6 GB) through [LiteRT-LM](https://developers.google.com/edge/litert-lm/overview). We have not measured it on the phone, so we make no speed claim.

## Plan

- **Round 2, 16 to 20 December:** Android app with live camera, ML Kit for text and barcodes, 20 loose foods named by the model, accuracy measured on our own shop photos.
- **Finale, 30 hours:** model on the NPU, voice in three languages, a whole-bill check in one scan, and tuning for speed, heat and battery.

SahiScan states food facts. It does not give medical advice.

## Run it

```sh
cd web
python3 -m http.server 8000   # then open http://localhost:8000
node --test                   # checks the price, scan and ranking logic
```

## Credits

[tesseract.js](https://github.com/naptha/tesseract.js) (Apache-2.0), [@ifct2017/compositions](https://www.npmjs.com/package/@ifct2017/compositions) (MIT) for the IFCT 2017 tables by Longvah and others at ICMR-NIN, Space Grotesk and Barlow Condensed (SIL OFL). Full list in [NOTICES](./web/vendor/NOTICES.txt).
