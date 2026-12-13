
const BASE_URL = "https://www.themealdb.com/api/json/v1/1";

async function request(endpoint) {
  const response = await fetch(`${BASE_URL}/${endpoint}`);

  if (!response.ok) {
    throw new Error(`TheMealDB request failed: ${response.status}`);
  }

  return response.json();
}

export async function fetchMealCategories() {
  const data = await request("categories.php");
  return data.categories || [];
}

export async function fetchMealsByCategory(category) {
  const endpoint = `filter.php?c=${encodeURIComponent(category)}`;
  const data = await request(endpoint);

  return data.meals || [];
}

export async function fetchMealDetails(id) {
  const endpoint = `lookup.php?i=${encodeURIComponent(id)}`;
  const data = await request(endpoint);

  return data.meals?.[0] || null;
}
