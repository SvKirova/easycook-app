// Finds missing, small, dark or blurry recipe photos and hides those recipes.
// Run: npm run check-photos           (hides the blurriest 5 percent)
//      npm run check-photos -- 15     (stricter: hides the blurriest 15 percent)
import fs from "node:fs";
import sharp from "sharp";
import { SEED_RECIPES } from "../data/seed-recipes.js";
import { HIDDEN_BY_HAND } from "../lib/hidden-photos.js";

const percent = Math.min(50, Math.max(0, Number(process.argv[2] ?? 5)));
const good = [];
const bad = [];
let networkErrors = 0;

async function check(recipe) {
  const id = String(recipe.sourceId);
  try {
    const response = await fetch(recipe.imageUrl, { signal: AbortSignal.timeout(20000) });
    if (response.status === 404) return bad.push({ id, title: recipe.title, why: "missing" });
    if (!response.ok) throw new Error(String(response.status));
    const image = sharp(Buffer.from(await response.arrayBuffer()));
    const { width } = await image.metadata();
    const stats = await image.stats();
    const brightness = stats.channels.slice(0, 3).reduce((a, c) => a + c.mean, 0) / 3;
    if (width < 500) bad.push({ id, title: recipe.title, why: "too small" });
    else if (brightness < 55) bad.push({ id, title: recipe.title, why: "too dark" });
    else good.push({ id, title: recipe.title, sharpness: stats.sharpness });
  } catch {
    networkErrors += 1; // never hide a recipe because of a connection problem
  }
}

for (let i = 0; i < SEED_RECIPES.length; i += 8) {
  await Promise.all(SEED_RECIPES.slice(i, i + 8).map(check));
  process.stdout.write(`\rChecked ${Math.min(i + 8, SEED_RECIPES.length)} of ${SEED_RECIPES.length}`);
}

good.sort((a, b) => a.sharpness - b.sharpness);
good.slice(0, Math.floor((good.length * percent) / 100)).forEach((r) => bad.push({ ...r, why: "blurry" }));

console.log("");
bad.forEach((r) => console.log(`Hidden (${r.why}): ${r.title}`));
console.log(`\n${bad.length} recipes hidden. ${networkErrors} photos could not be downloaded and were left alone.`);

if (bad.length > SEED_RECIPES.length * 0.6) {
  console.log("That is more than 60 percent of the recipes, so nothing was changed.");
  process.exit(1);
}

fs.writeFileSync(
  new URL("../lib/hidden-photos.js", import.meta.url),
  `// Recipes listed here are hidden because of their photo.
// MANUAL: paste the numbers from the /photo-review.html page.
export const HIDDEN_BY_HAND = ${JSON.stringify(HIDDEN_BY_HAND)};
// AUTOMATIC: written by "npm run check-photos". Do not edit.
export const HIDDEN_BY_CHECK = ${JSON.stringify(bad.map((r) => r.id))};
`
);
