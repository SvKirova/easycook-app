import {
  ensureDatabase,
  findUserByEmail,
  findUserById,
  createUser,
  updateUserProfile,
  listRecipes,
  createRecipe,
  getUserFavoriteIds,
  toggleUserFavorite,
  getUserMealPlans,
  addUserMealPlan,
  removeUserMealPlan,
  getUserShoppingItems,
  addUserShoppingItems,
  toggleUserShoppingItem,
  clearCheckedShoppingItems,
  getUserRecipeNote,
  saveUserRecipeNote
} from "../lib/db.js";
import { HIDDEN_BY_HAND } from "../lib/hidden-photos.js";
import {
  hashPassword,
  passwordProblems,
  verifyPassword,
  createSessionToken,
  getUserIdFromRequest,
  buildSessionCookie,
  buildClearCookie
} from "../lib/auth.js";

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export default async function handler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const routeParam = url.searchParams.get("route"); const rawPath = routeParam ? `/api/${routeParam.replace(/^\/+/, "")}` : url.pathname; const pathname = rawPath.replace(/\/+$/, "") || "/";
  const method = (req.method || "GET").toUpperCase();

  try {
    // Health & DB mode check
    if (pathname === "/api/health" && method === "GET") {
      const dbInfo = await ensureDatabase();
      return sendJson(res, 200, { ok: true, database: dbInfo.mode });
    }

    // Current session + bootstrap data
    if (pathname === "/api/auth/me" && method === "GET") {
      const uid = getUserIdFromRequest(req);
      const user = uid ? await findUserById(uid) : null;
      const recipes = await listRecipes();
      const favorites = user ? await getUserFavoriteIds(user.id) : [];
      const mealPlans = user ? await getUserMealPlans(user.id) : [];
      const shoppingItems = user ? await getUserShoppingItems(user.id) : [];
      return sendJson(res, 200, { user, recipes, favorites, mealPlans, shoppingItems });
    }

    // Register
    if (pathname === "/api/auth/register" && method === "POST") {
      const body = await readBody(req);
      const name = String(body.name || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const healthGoals = String(body.healthGoals || "").slice(0, 500);
      const dietPreference = String(body.dietPreference || "No restriction").slice(0, 100);
      const foodRestrictions = String(body.foodRestrictions || "None").slice(0, 300);

      if (!name || !email) {
        return sendJson(res, 400, { error: "Please enter your name and a valid email." });
      }

      const problems = passwordProblems(password);
      if (problems.length) {
        return sendJson(res, 400, { error: `Your password needs ${problems.join(", ")}.` });
      }

      if (body.confirmPassword !== undefined && String(body.confirmPassword) !== password) {
        return sendJson(res, 400, { error: "The two passwords do not match." });
      }

      const existing = await findUserByEmail(email);
      if (existing) {
        return sendJson(res, 409, { error: "An account with this email already exists." });
      }

      const user = await createUser({
        name,
        email,
        passwordHash: hashPassword(password),
        healthGoals,
        dietPreference,
        foodRestrictions
      });
      const token = createSessionToken(user.id);
      return sendJson(
        res,
        201,
        { user, token },
        { "Set-Cookie": buildSessionCookie(token) }
      );
    }

    // Login
    if (pathname === "/api/auth/login" && method === "POST") {
      const body = await readBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");

      const found = await findUserByEmail(email);
      const storedHash = found?.password_hash ?? found?.passwordHash;
      if (!found || !verifyPassword(password, storedHash)) {
        return sendJson(res, 401, { error: "Invalid email or password." });
      }

      const user = await findUserById(found.id);
      const token = createSessionToken(user.id);
      return sendJson(
        res,
        200,
        { user, token },
        { "Set-Cookie": buildSessionCookie(token) }
      );
    }

    // Logout
    if (pathname === "/api/auth/logout" && method === "POST") {
      return sendJson(res, 200, { ok: true }, { "Set-Cookie": buildClearCookie() });
    }

    if (pathname === "/api/hidden-photos" && method === "GET") {
      return sendJson(res, 200, { HIDDEN: HIDDEN_BY_HAND });
    }

    // Recipes list & create
    if (pathname === "/api/recipes" && method === "GET") {
      const recipes = await listRecipes();
      return sendJson(res, 200, { recipes });
    }

    if (pathname === "/api/recipes" && method === "POST") {
      const uid = getUserIdFromRequest(req);
      if (!uid) return sendJson(res, 401, { error: "Please sign in first." });
      const body = await readBody(req);
      if (!String(body.title || "").trim()) {
        return sendJson(res, 400, { error: "Please give your recipe a title." });
      }
      const recipe = await createRecipe(uid, body);
      return sendJson(res, 201, { recipe });
    }

    // Favorites toggle
    if (pathname === "/api/favorites/toggle" && method === "POST") {
      const uid = getUserIdFromRequest(req);
      if (!uid) return sendJson(res, 401, { error: "Please sign in first." });
      const body = await readBody(req);
      const favorites = await toggleUserFavorite(uid, body.recipeId);
      return sendJson(res, 200, { favorites });
    }

    // Meal planner
    if (pathname === "/api/planner" && method === "GET") {
      const uid = getUserIdFromRequest(req);
      if (!uid) return sendJson(res, 401, { error: "Please sign in first." });
      const mealPlans = await getUserMealPlans(uid);
      return sendJson(res, 200, { mealPlans });
    }

    if (pathname === "/api/planner" && method === "POST") {
      const uid = getUserIdFromRequest(req);
      if (!uid) return sendJson(res, 401, { error: "Please sign in first." });
      const body = await readBody(req);
      if (!body.planDate || !body.mealType || !body.recipeId) {
        return sendJson(res, 400, { error: "Missing planDate, mealType, or recipeId." });
      }
      await addUserMealPlan(uid, body);
      const mealPlans = await getUserMealPlans(uid);
      return sendJson(res, 201, { mealPlans });
    }

    if (pathname.startsWith("/api/planner/") && method === "DELETE") {
      const uid = getUserIdFromRequest(req);
      if (!uid) return sendJson(res, 401, { error: "Please sign in first." });
      const planId = pathname.split("/").pop();
      await removeUserMealPlan(uid, planId);
      const mealPlans = await getUserMealPlans(uid);
      return sendJson(res, 200, { mealPlans });
    }

    // Shopping list
    if (pathname === "/api/shopping" && method === "GET") {
      const uid = getUserIdFromRequest(req);
      if (!uid) return sendJson(res, 401, { error: "Please sign in first." });
      const shoppingItems = await getUserShoppingItems(uid);
      return sendJson(res, 200, { shoppingItems });
    }

    if (pathname === "/api/shopping" && method === "POST") {
      const uid = getUserIdFromRequest(req);
      if (!uid) return sendJson(res, 401, { error: "Please sign in first." });
      const body = await readBody(req);
      const items = Array.isArray(body.items) ? body.items : body.text ? [body.text] : [];
      const shoppingItems = await addUserShoppingItems(uid, items);
      return sendJson(res, 201, { shoppingItems });
    }

    if (pathname === "/api/shopping/clear-checked" && method === "POST") {
      const uid = getUserIdFromRequest(req);
      if (!uid) return sendJson(res, 401, { error: "Please sign in first." });
      const shoppingItems = await clearCheckedShoppingItems(uid);
      return sendJson(res, 200, { shoppingItems });
    }

    if (pathname.startsWith("/api/shopping/") && method === "PATCH") {
      const uid = getUserIdFromRequest(req);
      if (!uid) return sendJson(res, 401, { error: "Please sign in first." });
      const itemId = pathname.split("/").pop();
      const shoppingItems = await toggleUserShoppingItem(uid, itemId);
      return sendJson(res, 200, { shoppingItems });
    }

    // Personal recipe notes
    if (pathname.startsWith("/api/notes/") && method === "GET") {
      const uid = getUserIdFromRequest(req);
      if (!uid) return sendJson(res, 401, { error: "Please sign in first." });
      const recipeId = pathname.split("/").pop();
      const note = await getUserRecipeNote(uid, recipeId);
      return sendJson(res, 200, { note });
    }

    if (pathname.startsWith("/api/notes/") && method === "POST") {
      const uid = getUserIdFromRequest(req);
      if (!uid) return sendJson(res, 401, { error: "Please sign in first." });
      const recipeId = pathname.split("/").pop();
      const body = await readBody(req);
      const note = await saveUserRecipeNote(uid, recipeId, body.note || "");
      return sendJson(res, 200, { note });
    }

    // Profile preferences & accessibility
    if (pathname === "/api/profile" && method === "PATCH") {
      const uid = getUserIdFromRequest(req);
      if (!uid) return sendJson(res, 401, { error: "Please sign in first." });
      const body = await readBody(req);
      const user = await updateUserProfile(uid, body);
      return sendJson(res, 200, { user });
    }

    return sendJson(res, 404, { error: `Route not found: ${method} ${pathname}` });
  } catch (err) {
    console.error("API error:", err);
    return sendJson(res, 500, { error: err.message || "Internal server error" });
  }
}

