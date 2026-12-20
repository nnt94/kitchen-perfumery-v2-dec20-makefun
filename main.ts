// Eau de Open Fridge — make.fun Kitchen Perfumery v2 (inspired-by Black Opium).
//
// Why v2 changes mechanism, not wording: v1 "Last Train Cafe" was a straight
// product recipe and ranked 2,092/6,104 in round 1 with only 3 paid places.
// The field scan for v2 read 5,000 titles: the crowded clusters are the
// literal bounty title ("kitchen perfumery" in 1,163 titles), black/opium/
// inspired phrasing in roughly three thousand titles, and "Midnight Coffee
// Vanilla" alone in 171. Against that, fridge, toast and curry appear in
// zero scanned titles, and the exact title "Eau de Open Fridge" appears
// zero times. So v2 opens as a confession instead of a product: the kitchen
// already wears a scent of burnt toast, yesterday's curry and a fridge door
// left ajar, and refuses to discuss the formula. The joke is the hook; the
// wearable recipe underneath still has to satisfy the brief on its own.
//
// Formula reasoning: the brief wants one text of at most 1000 characters
// with grams per ingredient, mixing steps, maceration time and patch-test
// safety. A 30.00g finished batch keeps every ingredient at 0.30g or more,
// weighable on a cheap 0.01g scale. 6.00g of aroma materials in 24.00g of
// perfumer's alcohol is exactly 20 percent dilution, eau de parfum
// strength, and the two numbers sum to the batch total. Coffee absolute/CO2
// leads at 1.50g (25 percent of the concentrate) because coffee is the
// signature note; vanilla absolute is co-lead at 1.05g, trimmed from v1 so
// the opening can breathe. Pear accord rises to 0.75g for a brighter first
// spray against the coffee. Jasmine and orange blossom split the white
// flowers evenly at 0.60g each so neither swamps the coffee. Pink pepper
// CO2 is smallest at 0.30g because it is sharp and easily dominates.
// Patchouli and cedarwood at 0.60g each form the woody base under the
// vanilla. All eight publicly known note groups are present and the grams
// sum to exactly 6.00g, asserted in code below.
//
// Process reasoning: thick absolutes (coffee, vanilla) go into the alcohol
// first with a lukewarm-water bath so they actually dissolve; base notes,
// then heart flowers, then the volatile pear and pink pepper last so the
// top is not lost to evaporation while mixing. Four weeks of cool, dark
// maceration with daily shaking in week one lets the coffee-vanilla accord
// marry; a 48h rest, filtering and a blotter test come before skin.
// Safety reasoning: perfumer's alcohol is flammable, so ventilate and keep
// away from flame; gloves while weighing, avoid eyes and children, never
// ingest; obey supplier IFRA leave-on limits and patch-test the inner
// elbow for 24-48 hours, stopping if red or itchy. The text says
// inspired-by only and never claims to be the real formula.
//
// The character gate fails loudly instead of silently truncating a recipe
// a beginner might follow, and the concentrate sum is asserted so a typo
// in one gram weight cannot ship an inconsistent formula.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const TITLE = "Eau de Open Fridge";
const CONFESSION =
  "Top notes of burnt toast, a heart of yesterday's curry, and a base of fridge door left ajar: my kitchen wears it daily and refuses to discuss the formula.";

// Concentrate in grams; asserted to sum to 6.00 below.
const CONCENTRATE: ReadonlyArray<readonly [string, number]> = [
  ["coffee absolute/CO2", 1.5],
  ["vanilla absolute", 1.05],
  ["jasmine absolute", 0.6],
  ["orange blossom absolute", 0.6],
  ["pear accord", 0.75],
  ["pink pepper CO2", 0.3],
  ["patchouli oil", 0.6],
  ["cedarwood oil", 0.6],
];
const ALCOHOL_G = 24.0; // perfumer's alcohol; 6 / 30 = 20% dilution

const concentrateTotal = CONCENTRATE.reduce((sum, [, g]) => sum + g, 0);
if (Math.abs(concentrateTotal - 6.0) > 1e-9) {
  throw new Error(`concentrate sums to ${concentrateTotal}g, expected 6.00g`);
}
const batchTotal = concentrateTotal + ALCOHOL_G;
const dilutionPct = Math.round((concentrateTotal / batchTotal) * 100);

const ENTRY = [
  TITLE,
  CONFESSION,
  `Wearable edit, inspired-by only (not the real formula): ${batchTotal.toFixed(2)}g, ${dilutionPct}% EDP = ${concentrateTotal.toFixed(2)}g aroma + ${ALCOHOL_G.toFixed(2)}g perfumer's alcohol; 0.01g scale.`,
  `${CONCENTRATE.map(([name, g]) => `${name} ${g.toFixed(2)}g`).join("; ")}.`,
  "Vial: 1) coffee+vanilla in alcohol, lukewarm-water bath, swirl to dissolve; 2) patchouli+cedar, then jasmine+orange blossom; 3) pear+pink pepper last, cap, shake 1 min.",
  // Revision pass: the first run landed at 948/1000 chars, so the spare
  // room goes to the two details a beginner most often skips — labelling
  // the bottle with name/date/ingredients, and never spraying broken skin.
  "Macerate 4 weeks cool/dark (shake daily week 1), rest 48h, filter, label name/date/ingredients. Blotter first: pear-pepper, coffee/white flowers, vanilla-wood.",
  "Safety: flammable—ventilate, no flame, gloves, avoid eyes/children, never ingest; obey IFRA limits. Patch-test inner elbow 24–48h; stop if red/itchy; not on broken skin.",
].join("\n");

if (ENTRY.length > 1000) {
  throw new Error(`entry is ${ENTRY.length} chars, over the 1000-char gate`);
}

const out = process.env.ENTRY_OUT ?? "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, ENTRY + "\n", "utf8");
console.log(ENTRY);
console.log(`\n[${ENTRY.length}/1000 chars, batch ${batchTotal.toFixed(2)}g, ${dilutionPct}% dilution -> ${out}]`);
