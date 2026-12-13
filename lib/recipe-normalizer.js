
function parseQuantity(measure) {
  const value = String(measure || "").trim();

  if (!value) {
    return { amount: 0, unit: "" };
  }

  // Handles fractions such as 1/2 cup.
  const fraction = value.match(/^(\d+)\s*\/\s*(\d+)\s*(.*)$/);

  if (fraction) {
    const denominator = Number(fraction[2]);

    return {
      amount: denominator
        ? Number(fraction[1]) / denominator
        : 0,
      unit: fraction[3].trim()
    };
  }

  // Handles whole numbers and decimals.
  const number = value.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);

  if (number) {
    return {
      amount: Number(number[1]),
      unit: number[2].trim()
    };
  }

  return {
    amount: 0,
    unit: value
  };
}

function parseIngredient(measure, ingredient) {
  const item = String(ingredient || "").trim();

  if (!item) return null;

  const quantity = parseQuantity(measure);

  return {
    amount: quantity.amount,
    unit: quantity.unit,
    item
  };
}

function parseInstructions(instructions) {
  if (!instructions) return [];

  return instructions
    .split(/\r?\n/)
    .map((instruction) => instruction.trim())
    .filter(Boolean)
    .map((instruction, index) => ({
      title: `Step ${index + 1}`,
      instruction,
      image: ""
    }));
}

export function normalizeMeal(meal) {
  const ingredients = [];

  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];

    const parsed = parseIngredient(measure, ingredient);

    if (parsed) {
      ingredients.push(parsed);
    }
  }

  const tags = [];

  if (meal.strArea) {
    tags.push(`Cuisine: ${meal.strArea}`);
  }

  if (meal.strCategory) {
    tags.push(`Meal type: ${meal.strCategory}`);
  }

  return {
    title: meal.strMeal || "Untitled recipe",

    description: meal.strInstructions
      ? meal.strInstructions.replace(/\s+/g, " ").slice(0, 180)
      : "A homemade recipe.",

    // TheMealDB does not consistently provide these values.
    prepTime: 0,
    servings: 0,
    difficulty: "Not provided",

    // Keep the original API category. It is not a medical category.
    category: meal.strCategory || "General",

    dietaryNotes: "",
    tags,

    imageUrl: meal.strMealThumb || "",

    ingredients,
    steps: parseInstructions(meal.strInstructions),

    // Recipe-level nutritional information is not supplied consistently.
    nutrition: {},

    isPopular: false,

    source: "TheMealDB",
    sourceId: meal.idMeal,
    sourceUrl: meal.strSource || ""
  };
}
