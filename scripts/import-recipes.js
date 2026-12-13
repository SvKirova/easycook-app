
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { importRecipesFromAPI } from "../lib/recipe-importer.js";

const currentDir = path.dirname(fileURLToPath(import.meta.url));

const outputPath = path.join(
  currentDir,
  "../data/seed-recipes.js"
);

async function main() {
  console.log("================================");
  console.log("EasyCook recipe import started");
  console.log("================================");

  const recipes = await importRecipesFromAPI();

  if (!recipes.length) {
    throw new Error("No recipes were imported. Existing seed file was not changed.");
  }

  const output = `export const SEED_RECIPES = ${JSON.stringify(
    recipes,
    null,
    2
  )};\n`;

  fs.mkdirSync(path.dirname(outputPath), {
    recursive: true
  });

  fs.writeFileSync(outputPath, output, "utf8");

  console.log("--------------------------------");
  console.log(`${recipes.length} recipes saved successfully.`);
  console.log(`File: ${outputPath}`);
  console.log("--------------------------------");
}

main().catch((error) => {
  console.error("Recipe import failed:", error);
  process.exitCode = 1;
});
