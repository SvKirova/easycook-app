
import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { SEED_RECIPES } from "../data/seed-recipes.js";
import { dishPhoto } from "./photos.js";
import { categorizeRecipe } from "./recipe-categories.js";
import { estimateNutrition, estimateServings, estimateTime, perServing } from "./nutrition.js";
import { HIDDEN_BY_HAND, HIDDEN_BY_CHECK } from "./hidden-photos.js";
import { REMOVED_RECIPES } from "./removed-recipes.js";

const HIDDEN = new Set([...HIDDEN_BY_HAND, ...HIDDEN_BY_CHECK, ...REMOVED_RECIPES].map(String));

// Makes the first letter of a title or sentence a capital.
const capitalize = (text) => String(text || "").replace(/^(\P{L}*)(\p{L})/u, (_, lead, letter) => lead + letter.toUpperCase());

const DATABASE_URL = process.env.DATABASE_URL || "";
const isVercel = Boolean(process.env.VERCEL);

const LOCAL_DB_PATH = isVercel
  ? "/tmp/easycook-db.json"
  : path.join(process.cwd(), "data", "easycook-db.json");

let pgReady = false;

function getSql() {
  if (!DATABASE_URL) return null;
  return neon(DATABASE_URL);
}

// ---------- USER NORMALIZATION ----------

function sanitizeUser(row) {
  if (!row) return null;

  return {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    healthGoals: row.health_goals ?? row.healthGoals ?? "Heart healthy",
    dietPreference: row.diet_preference ?? row.dietPreference ?? "Dairy-free",
    foodRestrictions: row.food_restrictions ?? row.foodRestrictions ?? "Lactose",
    language: row.language ?? "English",
    textScale: Number(row.text_scale ?? row.textScale ?? 100)
  };
}

// ---------- RECIPE NORMALIZATION ----------

// Removes long dashes that arrive inside imported text.
const tidy = (text) => String(text || "").replace(/\s*[\u2013\u2014]\s*/g, " - ");

// Ends a cut off description at a full sentence or word.
function tidyDescription(text) {
  const clean = tidy(text).trim();
  if (clean.length < 175) return clean;
  const sentence = clean.lastIndexOf(". ");
  if (sentence > 50) return clean.slice(0, sentence + 1);
  return `${clean.slice(0, clean.lastIndexOf(" "))}...`;
}

// Hides old built in recipes left over from earlier versions, removed recipes,
// and built in recipes that have no nutrition values.
function isCurrent(recipe) {
  if (recipe.userId != null) return true;
  return Boolean(recipe.sourceId) &&
    !HIDDEN.has(String(recipe.sourceId)) &&
    Boolean(recipe.nutrition && recipe.nutrition.protein);
}

function normalizeRecipe(row) {
  const recipe = {
    id: Number(row.id),
    userId: row.user_id ?? row.userId ?? null,

    title: capitalize(String(row.title || "").trim()),
    description: capitalize(tidyDescription(row.description)),

    category: row.category || "General",

    prepTime: Number(row.prep_time ?? row.prepTime ?? 0),
    servings: Number(row.servings ?? 0),

    difficulty: row.difficulty || "Not provided",
    dietaryNotes: row.dietary_notes ?? row.dietaryNotes ?? "",

    tags:
      typeof row.tags === "string"
        ? JSON.parse(row.tags)
        : row.tags || [],

    imageUrl: row.image_url ?? row.imageUrl ?? "",

    ingredients:
      typeof row.ingredients === "string"
        ? JSON.parse(row.ingredients)
        : row.ingredients || [],

    steps:
      typeof row.steps === "string"
        ? JSON.parse(row.steps)
        : row.steps || [],

    nutrition:
      typeof row.nutrition === "string"
        ? JSON.parse(row.nutrition)
        : row.nutrition || {},

    isPopular: Boolean(row.is_popular ?? row.isPopular ?? false),

    source: row.source_name ?? row.source ?? "",
    sourceId: row.source_id ?? row.sourceId ?? "",
    sourceUrl: row.source_url ?? row.sourceUrl ?? ""
  };

  recipe.steps = recipe.steps.map((step) => ({ ...step, instruction: tidy(step.instruction) }));

    const estimate = estimateNutrition(recipe);
  if (!recipe.prepTime) recipe.prepTime = estimateTime(recipe);
  if (!recipe.servings) recipe.servings = estimateServings(recipe, estimate);
  if (!recipe.nutrition.protein) {
    const values = perServing(estimate, recipe.servings);
    // A calorie figure typed by the person is kept.
    if (values) recipe.nutrition = { ...values, ...recipe.nutrition };
  }

  return { ...recipe, ...categorizeRecipe(recipe) };
}

// ---------- LOCAL JSON STORE ----------

function readLocalStore() {
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const dir = path.dirname(LOCAL_DB_PATH);

    fs.mkdirSync(dir, { recursive: true });

    const initial = {
      nextIds: {
        users: 1,
        recipes: SEED_RECIPES.length + 1,
        mealPlans: 1,
        shopping: 1
      },

      users: [],

      recipes: SEED_RECIPES.map((recipe, index) => ({
        id: index + 1,
        userId: null,
        ...recipe
      })),

      favorites: [],
      mealPlans: [],
      shoppingItems: [],
      notes: []
    };

    fs.writeFileSync(
      LOCAL_DB_PATH,
      JSON.stringify(initial, null, 2),
      "utf8"
    );

    return initial;
  }

  const store = JSON.parse(
    fs.readFileSync(LOCAL_DB_PATH, "utf8")
  );

  if (syncLocalSeed(store)) {
    writeLocalStore(store);
  }

  return store;
}

// ---------- SYNCHRONIZE BUILT-IN RECIPES ----------

function syncLocalSeed(store) {
  const builtInBySourceId = new Map(
    store.recipes
      .filter((recipe) => recipe.userId == null && recipe.sourceId)
      .map((recipe) => [String(recipe.sourceId), recipe])
  );

  const builtInByTitle = new Map(
    store.recipes
      .filter((recipe) => recipe.userId == null)
      .map((recipe) => [recipe.title, recipe])
  );

  let changed = false;

  for (const recipe of SEED_RECIPES) {
    const existing =
      (recipe.sourceId
        ? builtInBySourceId.get(String(recipe.sourceId))
        : null) || builtInByTitle.get(recipe.title);

    if (!existing) {
      const created = {
        id: store.nextIds.recipes++,
        userId: null,
        ...recipe
      };

      store.recipes.push(created);

      if (recipe.sourceId) {
        builtInBySourceId.set(String(recipe.sourceId), created);
      }

      builtInByTitle.set(recipe.title, created);

      changed = true;
      continue;
    }

    const refreshed = {
      ...recipe,
      id: existing.id,
      userId: null
    };

    if (JSON.stringify(existing) !== JSON.stringify(refreshed)) {
      Object.assign(existing, refreshed);
      changed = true;
    }
  }

  return changed;
}

function writeLocalStore(data) {
  const dir = path.dirname(LOCAL_DB_PATH);

  fs.mkdirSync(dir, { recursive: true });

  fs.writeFileSync(
    LOCAL_DB_PATH,
    JSON.stringify(data, null, 2),
    "utf8"
  );
}

// ---------- DATABASE INITIALIZATION ----------

let pgStarting = null;

export async function ensureDatabase() {
  const sql = getSql();

  if (!sql) {
    readLocalStore();
    return { mode: "local-json" };
  }

  if (pgReady) {
    return { mode: "postgres" };
  }

  // Requests that arrive together share one startup, so recipes are not loaded twice.
  if (!pgStarting) {
    pgStarting = setUpPostgres(sql).finally(() => { pgStarting = null; });
  }
  return pgStarting;
}

async function setUpPostgres(sql) {

  await sql`
    CREATE TABLE IF NOT EXISTS ec_users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      health_goals TEXT DEFAULT 'Heart healthy',
      diet_preference TEXT DEFAULT 'Dairy-free',
      food_restrictions TEXT DEFAULT 'Lactose',
      language TEXT DEFAULT 'English',
      text_scale INTEGER DEFAULT 100,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS ec_recipes (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES ec_users(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'General',
      prep_time INTEGER NOT NULL DEFAULT 0,
      servings INTEGER NOT NULL DEFAULT 0,
      difficulty TEXT NOT NULL DEFAULT 'Not provided',
      dietary_notes TEXT DEFAULT '',
      tags JSONB NOT NULL DEFAULT '[]'::jsonb,
      image_url TEXT NOT NULL DEFAULT '',
      ingredients JSONB NOT NULL DEFAULT '[]'::jsonb,
      steps JSONB NOT NULL DEFAULT '[]'::jsonb,
      nutrition JSONB NOT NULL DEFAULT '{}'::jsonb,
      is_popular BOOLEAN DEFAULT FALSE,
      source_id TEXT,
      source_name TEXT,
      source_url TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  // Support databases created before source fields were added.
  await sql`
    ALTER TABLE ec_recipes
    ADD COLUMN IF NOT EXISTS source_id TEXT
  `;

  await sql`
    ALTER TABLE ec_recipes
    ADD COLUMN IF NOT EXISTS source_name TEXT
  `;

  await sql`
    ALTER TABLE ec_recipes
    ADD COLUMN IF NOT EXISTS source_url TEXT
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS ec_favorites (
      user_id INTEGER NOT NULL REFERENCES ec_users(id) ON DELETE CASCADE,
      recipe_id INTEGER NOT NULL REFERENCES ec_recipes(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      PRIMARY KEY (user_id, recipe_id)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS ec_meal_plans (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES ec_users(id) ON DELETE CASCADE,
      plan_date TEXT NOT NULL,
      meal_type TEXT NOT NULL,
      recipe_id INTEGER NOT NULL REFERENCES ec_recipes(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS ec_shopping_items (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES ec_users(id) ON DELETE CASCADE,
      text TEXT NOT NULL,
      checked BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS ec_recipe_notes (
      user_id INTEGER NOT NULL REFERENCES ec_users(id) ON DELETE CASCADE,
      recipe_id INTEGER NOT NULL REFERENCES ec_recipes(id) ON DELETE CASCADE,
      note TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      PRIMARY KEY (user_id, recipe_id)
    )
  `;

  // Remove built in recipes that were loaded twice (keeps the oldest copy of each).
  await sql`
    DELETE FROM ec_recipes a
    USING ec_recipes b
    WHERE a.user_id IS NULL AND b.user_id IS NULL
      AND a.source_id IS NOT NULL AND a.source_id = b.source_id
      AND a.id > b.id
  `;

  // From now on the database itself refuses a second copy of a built in recipe.
  try {
    await sql`
      CREATE UNIQUE INDEX IF NOT EXISTS ec_recipes_builtin_source_uniq
      ON ec_recipes (source_id)
      WHERE user_id IS NULL AND source_id IS NOT NULL
    `;
  } catch (error) {
    console.warn("Could not create the unique recipe index:", error.message);
  }

  // Add any missing built in recipes, 100 at a time, so the first load stays fast.
  const existingRows = await sql`
    SELECT source_id FROM ec_recipes WHERE user_id IS NULL AND source_id IS NOT NULL
  `;
  const existing = new Set(existingRows.map((row) => String(row.source_id)));
  const missing = SEED_RECIPES.filter((recipe) => !existing.has(String(recipe.sourceId)));

  for (let start = 0; start < missing.length; start += 100) {
    const batch = JSON.stringify(missing.slice(start, start + 100));

    await sql`
      INSERT INTO ec_recipes (
        title, description, category, prep_time, servings, difficulty, tags,
        image_url, ingredients, steps, nutrition, source_id, source_name, source_url
      )
      SELECT
        r.title, r.description, r.category, r."prepTime", r.servings, r.difficulty, r.tags,
        r."imageUrl", r.ingredients, r.steps, r.nutrition, r."sourceId", r.source, r."sourceUrl"
      FROM jsonb_to_recordset(${batch}::jsonb) AS r(
        title TEXT, description TEXT, category TEXT, "prepTime" INTEGER, servings INTEGER,
        difficulty TEXT, tags JSONB, "imageUrl" TEXT, ingredients JSONB, steps JSONB,
        nutrition JSONB, "sourceId" TEXT, source TEXT, "sourceUrl" TEXT
      )
      ON CONFLICT (source_id) WHERE user_id IS NULL AND source_id IS NOT NULL DO NOTHING
    `;
  }

  pgReady = true;

  return { mode: "postgres" };
}

// ---------- USERS ----------

export async function findUserByEmail(email) {
  await ensureDatabase();

  const normalized = email.trim().toLowerCase();
  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();

    return store.users.find(
      (user) => user.email.toLowerCase() === normalized
    ) || null;
  }

  const rows = await sql`
    SELECT *
    FROM ec_users
    WHERE LOWER(email) = ${normalized}
    LIMIT 1
  `;

  return rows[0] || null;
}

export async function findUserById(id) {
  await ensureDatabase();

  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();

    const user = store.users.find(
      (user) => user.id === Number(id)
    );

    return sanitizeUser(user);
  }

  const rows = await sql`
    SELECT *
    FROM ec_users
    WHERE id = ${Number(id)}
    LIMIT 1
  `;

  return sanitizeUser(rows[0]);
}

export async function createUser({
  name,
  email,
  passwordHash,
  healthGoals = "Heart Healthy",
  dietPreference = "No restriction",
  foodRestrictions = "None"
}) {
  await ensureDatabase();

  const normalized = email.trim().toLowerCase();
  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();

    const user = {
      id: store.nextIds.users++,
      name: name.trim(),
      email: normalized,
      passwordHash,
      healthGoals,
      dietPreference,
      foodRestrictions,
      language: "English",
      textScale: 100
    };

    store.users.push(user);
    writeLocalStore(store);

    return sanitizeUser(user);
  }

  const rows = await sql`
    INSERT INTO ec_users (
      name,
      email,
      password_hash,
      health_goals,
      diet_preference,
      food_restrictions
    )
    VALUES (
      ${name.trim()},
      ${normalized},
      ${passwordHash},
      ${healthGoals},
      ${dietPreference},
      ${foodRestrictions}
    )
    RETURNING *
  `;

  return sanitizeUser(rows[0]);
}

export async function updateUserProfile(userId, updates) {
  await ensureDatabase();

  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();

    const user = store.users.find(
      (item) => item.id === Number(userId)
    );

    if (!user) return null;

    if (updates.name !== undefined) user.name = updates.name;
    if (updates.healthGoals !== undefined) user.healthGoals = updates.healthGoals;
    if (updates.dietPreference !== undefined) user.dietPreference = updates.dietPreference;
    if (updates.foodRestrictions !== undefined) user.foodRestrictions = updates.foodRestrictions;
    if (updates.language !== undefined) user.language = updates.language;
    if (updates.textScale !== undefined) user.textScale = Number(updates.textScale);

    writeLocalStore(store);

    return sanitizeUser(user);
  }

  const current = await findUserById(userId);

  if (!current) return null;

  const rows = await sql`
    UPDATE ec_users
    SET
      name = ${updates.name ?? current.name},
      health_goals = ${updates.healthGoals ?? current.healthGoals},
      diet_preference = ${updates.dietPreference ?? current.dietPreference},
      food_restrictions = ${updates.foodRestrictions ?? current.foodRestrictions},
      language = ${updates.language ?? current.language},
      text_scale = ${Number(updates.textScale ?? current.textScale)}
    WHERE id = ${Number(userId)}
    RETURNING *
  `;

  return sanitizeUser(rows[0]);
}

// ---------- RECIPES ----------

export async function listRecipes() {
  await ensureDatabase();

  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();
    return store.recipes.map(normalizeRecipe).filter(isCurrent);
  }

  const rows = await sql`
    SELECT *
    FROM ec_recipes
    ORDER BY id ASC
  `;

  return rows.map(normalizeRecipe).filter(isCurrent);
}

function cleanImage(value) {
  const image = String(value || "").trim();

  if (/^https:\/\//i.test(image) && image.length < 600) {
    return image;
  }

  if (
    /^data:image\/(jpeg|png|webp);base64,/i.test(image) &&
    image.length < 900000
  ) {
    return image;
  }

  if (image.startsWith("/images/")) {
    return image;
  }

  return "";
}

export async function createRecipe(userId, payload) {
  await ensureDatabase();

  const sql = getSql();

  const cleanRecipe = {
    userId: Number(userId),

    title: capitalize(payload.title.trim()),

    description:
      String(payload.description || "").trim() ||
      `A homemade ${payload.category || "family"} recipe.`,

    category: payload.category || "General",

    prepTime: Number(payload.prepTime || 0),
    servings: Number(payload.servings || 0),

    difficulty: payload.difficulty || "Not provided",

    dietaryNotes: payload.dietaryNotes || "",

    tags: Array.isArray(payload.tags) ? payload.tags : [],

    imageUrl:
      cleanImage(payload.imageUrl) ||
      dishPhoto(payload.title),

    ingredients: Array.isArray(payload.ingredients)
      ? payload.ingredients.slice(0, 40)
      : [],

    steps: Array.isArray(payload.steps)
      ? payload.steps.slice(0, 20).map((step, index, all) => ({
          ...step,
          // Only a photo the person added themselves is kept.
          image: cleanImage(step.image)
        }))
      : [],

    nutrition:
      payload.nutrition && typeof payload.nutrition === "object"
        ? payload.nutrition
        : {},

    isPopular: false
  };

  if (!sql) {
    const store = readLocalStore();

    const created = {
      id: store.nextIds.recipes++,
      ...cleanRecipe
    };

    store.recipes.push(created);
    writeLocalStore(store);

    return normalizeRecipe(created);
  }

  const rows = await sql`
    INSERT INTO ec_recipes (
      user_id,
      title,
      description,
      category,
      prep_time,
      servings,
      difficulty,
      dietary_notes,
      tags,
      image_url,
      ingredients,
      steps,
      nutrition,
      is_popular
    ) VALUES (
      ${cleanRecipe.userId},
      ${cleanRecipe.title},
      ${cleanRecipe.description},
      ${cleanRecipe.category},
      ${cleanRecipe.prepTime},
      ${cleanRecipe.servings},
      ${cleanRecipe.difficulty},
      ${cleanRecipe.dietaryNotes},
      ${JSON.stringify(cleanRecipe.tags)}::jsonb,
      ${cleanRecipe.imageUrl},
      ${JSON.stringify(cleanRecipe.ingredients)}::jsonb,
      ${JSON.stringify(cleanRecipe.steps)}::jsonb,
      ${JSON.stringify(cleanRecipe.nutrition)}::jsonb,
      FALSE
    )
    RETURNING *
  `;

  return normalizeRecipe(rows[0]);
}

// ---------- FAVORITES ----------

export async function getUserFavoriteIds(userId) {
  await ensureDatabase();

  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();

    return store.favorites
      .filter((item) => item.userId === Number(userId))
      .map((item) => Number(item.recipeId));
  }

  const rows = await sql`
    SELECT recipe_id
    FROM ec_favorites
    WHERE user_id = ${Number(userId)}
  `;

  return rows.map((row) => Number(row.recipe_id));
}

export async function toggleUserFavorite(userId, recipeId) {
  await ensureDatabase();

  const uid = Number(userId);
  const rid = Number(recipeId);

  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();

    const index = store.favorites.findIndex(
      (item) => item.userId === uid && item.recipeId === rid
    );

    if (index >= 0) {
      store.favorites.splice(index, 1);
    } else {
      store.favorites.push({
        userId: uid,
        recipeId: rid
      });
    }

    writeLocalStore(store);

    return getUserFavoriteIds(uid);
  }

  const existing = await sql`
    SELECT 1
    FROM ec_favorites
    WHERE user_id = ${uid} AND recipe_id = ${rid}
  `;

  if (existing.length > 0) {
    await sql`
      DELETE FROM ec_favorites
      WHERE user_id = ${uid} AND recipe_id = ${rid}
    `;
  } else {
    await sql`
      INSERT INTO ec_favorites (user_id, recipe_id)
      VALUES (${uid}, ${rid})
    `;
  }

  return getUserFavoriteIds(uid);
}

// ---------- MEAL PLANNER ----------

export async function getUserMealPlans(userId) {
  await ensureDatabase();

  const uid = Number(userId);
  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();

    return store.mealPlans.filter(
      (item) => item.userId === uid
    );
  }

  const rows = await sql`
    SELECT id, user_id, plan_date, meal_type, recipe_id
    FROM ec_meal_plans
    WHERE user_id = ${uid}
    ORDER BY id ASC
  `;

  return rows.map((row) => ({
    id: Number(row.id),
    userId: Number(row.user_id),
    planDate: row.plan_date,
    mealType: row.meal_type,
    recipeId: Number(row.recipe_id)
  }));
}

export async function addUserMealPlan(
  userId,
  { planDate, mealType, recipeId }
) {
  await ensureDatabase();

  const uid = Number(userId);
  const rid = Number(recipeId);
  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();

    const item = {
      id: store.nextIds.mealPlans++,
      userId: uid,
      planDate,
      mealType,
      recipeId: rid
    };

    store.mealPlans.push(item);
    writeLocalStore(store);

    return item;
  }

  const rows = await sql`
    INSERT INTO ec_meal_plans (
      user_id,
      plan_date,
      meal_type,
      recipe_id
    )
    VALUES (${uid}, ${planDate}, ${mealType}, ${rid})
    RETURNING id, user_id, plan_date, meal_type, recipe_id
  `;

  const row = rows[0];

  return {
    id: Number(row.id),
    userId: Number(row.user_id),
    planDate: row.plan_date,
    mealType: row.meal_type,
    recipeId: Number(row.recipe_id)
  };
}

export async function removeUserMealPlan(userId, planId) {
  await ensureDatabase();

  const uid = Number(userId);
  const pid = Number(planId);
  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();

    store.mealPlans = store.mealPlans.filter(
      (item) => !(item.userId === uid && item.id === pid)
    );

    writeLocalStore(store);

    return true;
  }

  await sql`
    DELETE FROM ec_meal_plans
    WHERE user_id = ${uid} AND id = ${pid}
  `;

  return true;
}

// ---------- SHOPPING LIST ----------

export async function getUserShoppingItems(userId) {
  await ensureDatabase();

  const uid = Number(userId);
  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();

    return store.shoppingItems.filter(
      (item) => item.userId === uid
    );
  }

  const rows = await sql`
    SELECT id, user_id, text, checked
    FROM ec_shopping_items
    WHERE user_id = ${uid}
    ORDER BY id ASC
  `;

  return rows.map((row) => ({
    id: Number(row.id),
    userId: Number(row.user_id),
    text: row.text,
    checked: Boolean(row.checked)
  }));
}

export async function addUserShoppingItems(userId, items) {
  await ensureDatabase();

  const uid = Number(userId);

  const cleanItems = items
    .map((item) => String(item).trim())
    .filter(Boolean);

  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();

    for (const text of cleanItems) {
      store.shoppingItems.push({
        id: store.nextIds.shopping++,
        userId: uid,
        text,
        checked: false
      });
    }

    writeLocalStore(store);

    return getUserShoppingItems(uid);
  }

  for (const text of cleanItems) {
    await sql`
      INSERT INTO ec_shopping_items (user_id, text, checked)
      VALUES (${uid}, ${text}, FALSE)
    `;
  }

  return getUserShoppingItems(uid);
}

export async function toggleUserShoppingItem(userId, itemId) {
  await ensureDatabase();

  const uid = Number(userId);
  const sid = Number(itemId);
  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();

    const item = store.shoppingItems.find(
      (entry) => entry.userId === uid && entry.id === sid
    );

    if (item) {
      item.checked = !item.checked;
    }

    writeLocalStore(store);

    return getUserShoppingItems(uid);
  }

  await sql`
    UPDATE ec_shopping_items
    SET checked = NOT checked
    WHERE user_id = ${uid} AND id = ${sid}
  `;

  return getUserShoppingItems(uid);
}

export async function clearCheckedShoppingItems(userId) {
  await ensureDatabase();

  const uid = Number(userId);
  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();

    store.shoppingItems = store.shoppingItems.filter(
      (item) => !(item.userId === uid && item.checked)
    );

    writeLocalStore(store);

    return getUserShoppingItems(uid);
  }

  await sql`
    DELETE FROM ec_shopping_items
    WHERE user_id = ${uid} AND checked = TRUE
  `;

  return getUserShoppingItems(uid);
}

// ---------- PERSONAL RECIPE NOTES ----------

export async function getUserRecipeNote(userId, recipeId) {
  await ensureDatabase();

  const uid = Number(userId);
  const rid = Number(recipeId);
  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();

    const found = store.notes.find(
      (item) => item.userId === uid && item.recipeId === rid
    );

    return found ? found.note : "";
  }

  const rows = await sql`
    SELECT note
    FROM ec_recipe_notes
    WHERE user_id = ${uid} AND recipe_id = ${rid}
    LIMIT 1
  `;

  return rows[0]?.note || "";
}

export async function saveUserRecipeNote(userId, recipeId, note) {
  await ensureDatabase();

  const uid = Number(userId);
  const rid = Number(recipeId);
  const text = String(note || "");

  const sql = getSql();

  if (!sql) {
    const store = readLocalStore();

    const found = store.notes.find(
      (item) => item.userId === uid && item.recipeId === rid
    );

    if (found) {
      found.note = text;
    } else {
      store.notes.push({
        userId: uid,
        recipeId: rid,
        note: text
      });
    }

    writeLocalStore(store);

    return text;
  }

  await sql`
    INSERT INTO ec_recipe_notes (
      user_id,
      recipe_id,
      note,
      updated_at
    )
    VALUES (${uid}, ${rid}, ${text}, NOW())
    ON CONFLICT (user_id, recipe_id)
    DO UPDATE SET
      note = EXCLUDED.note,
      updated_at = NOW()
  `;

  return text;
}
