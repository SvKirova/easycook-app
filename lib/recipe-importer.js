
import {
  fetchMealCategories,
  fetchMealsByCategory,
  fetchMealDetails
} from "./recipe-api.js";

import { normalizeMeal } from "./recipe-normalizer.js";

const delay = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

export async function importRecipesFromAPI() {
  console.log("Fetching recipe categories...");

  const categories = await fetchMealCategories();

  if (!categories.length) {
    throw new Error("No recipe categories were returned by TheMealDB.");
  }

  const imported = new Map();

  for (const category of categories) {
    console.log(`Fetching ${category.strCategory} recipes...`);

    const meals = await fetchMealsByCategory(category.strCategory);

    for (const meal of meals) {
      if (imported.has(meal.idMeal)) {
        continue;
      }

      try {
        const details = await fetchMealDetails(meal.idMeal);

        if (!details) {
          console.warn(`No details found for ${meal.strMeal}`);
          continue;
        }

        const recipe = normalizeMeal(details);

        imported.set(meal.idMeal, recipe);

        console.log(`Imported: ${recipe.title}`);

        // Avoid sending requests too quickly.
        await delay(250);
      } catch (error) {
        console.error(
          `Could not import ${meal.strMeal}:`,
          error.message
        );
      }
    }
  }

  const recipes = Array.from(imported.values());

  console.log(`Finished importing ${recipes.length} unique recipes.`);

  return recipes;
}
