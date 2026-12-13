
import { dishPhoto } from "./photos.js";

function parseIngredient(raw) {
  const [amount, unit, ...rest] = raw.split("|");

  return {
    amount: Number(amount) || 0,
    unit: unit || "",
    item: rest.join("|").trim()
  };
}

function parseStep(raw) {
  const idx = raw.indexOf(": ");

  if (idx < 0) {
    return {
      title: "Prepare",
      instruction: raw.trim()
    };
  }

  return {
    title: raw.slice(0, idx).trim(),
    instruction: raw.slice(idx + 2).trim()
  };
}

export async function withStepPhotos(recipe) {
  const imageUrl = recipe.imageUrl || await dishPhoto(recipe.title);

  return {
    ...recipe,
    imageUrl,
    steps: (recipe.steps || []).map((s) => ({
      ...s,
      image: ""
    }))
  };
}

export async function buildRecipes(category, rows) {
  return Promise.all(
    rows.map(async (row, rowIndex) => {
      const [
        title,
        description,
        prepTime,
        servings,
        dietaryNotes,
        tags,
        ings,
        steps,
        nutri
      ] = row;

      const [
        calories,
        protein,
        carbs,
        fat,
        fiber,
        sodium
      ] = nutri.split(",").map(Number);

      const imageUrl = await dishPhoto(title);

      const recipe = {
        title,
        description,
        category,
        prepTime,
        servings,
        difficulty: prepTime <= 45 ? "Easy" : "Medium",
        dietaryNotes,
        tags: tags.split(","),
        isPopular: rowIndex === 0,

        ingredients: ings.split("~").map(parseIngredient),
        steps: steps.split("^").map(parseStep),

        nutrition: {
          calories,
          protein: `${protein}g`,
          carbs: `${carbs}g`,
          fat: `${fat}g`,
          fiber: `${fiber}g`,
          sodium: `${sodium}mg`
        },

        imageUrl
      };

      return withStepPhotos(recipe);
    })
  );
}
