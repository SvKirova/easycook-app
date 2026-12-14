const state = {
  user: null,
  recipes: [],
  favorites: [],
  mealPlans: [],
  shoppingItems: [],
  screen: "onboarding", // onboarding | login | register | home | recipes | planner | favorites | profile | detail | cook | shopping
  prevScreen: "recipes",
  searchQuery: "",
  activeCategory: "All",
  onlyMine: false,
  visibleCount: 24,
  selectedRecipeId: null,
  detailTab: "ingredients", // ingredients | steps | nutrition
  detailServings: null,
  checkedIngredients: {},
  cookStepIndex: 0,
  weekOffset: 0,
  selectedDate: formatDateISO(new Date())
};

const I18N = {
  English: {
    goodMorning: "Good morning",
    goodAfternoon: "Good afternoon",
    goodEvening: "Good evening",
    whatToCook: "What would you like to cook today?",
    searchPlaceholder: "Search recipes, ingredients...",
    recommendedForYou: "Recommended for you",
    healthyEasyRecipes: "Healthy & easy recipes",
    recipes: "Recipes",
    myRecipes: "My recipes",
    mealPlanner: "Meal planner",
    shoppingList: "Shopping list",
    favorites: "Favorites",
    addRecipe: "Add recipe",
    popularRecipes: "Popular recipes",
    suggestedForNeeds: "Suggested for your health needs",
    seeAll: "See all",
    home: "Home",
    planner: "Planner",
    profile: "Profile",
    browseByType: "Browse by type",
    all: "All",
    healthy: "Healthy",
    quick: "Quick",
    traditional: "Traditional"
  },
  "Български": {
    goodMorning: "Добро утро",
    goodAfternoon: "Добър ден",
    goodEvening: "Добър вечер",
    whatToCook: "Какво ви се готви днес?",
    searchPlaceholder: "Търсене на рецепти, съставки...",
    recommendedForYou: "Препоръчано за вас",
    healthyEasyRecipes: "Здравословни и лесни рецепти",
    recipes: "Рецепти",
    myRecipes: "Моите рецепти",
    mealPlanner: "Седмично меню",
    shoppingList: "Списък за пазар",
    favorites: "Любими",
    addRecipe: "Добави рецепта",
    popularRecipes: "Популярни рецепти",
    suggestedForNeeds: "Предложения за вашите здравни нужди",
    seeAll: "Виж всички",
    home: "Начало",
    planner: "Меню",
    profile: "Профил",
    browseByType: "Категории",
    all: "Всички",
    healthy: "Здравословни",
    quick: "Бързи",
    traditional: "Традиционни"
  },
  Polski: {
    goodMorning: "Dzień dobry",
    goodAfternoon: "Dzień dobry",
    goodEvening: "Dobry wieczór",
    whatToCook: "Co masz dziś ochotę ugotować?",
    searchPlaceholder: "Szukaj przepisów, składników...",
    recommendedForYou: "Polecane dla Ciebie",
    healthyEasyRecipes: "Zdrowe i proste przepisy",
    recipes: "Przepisy",
    myRecipes: "Moje przepisy",
    mealPlanner: "Planer posiłków",
    shoppingList: "Lista zakupów",
    favorites: "Ulubione",
    addRecipe: "Dodaj przepis",
    popularRecipes: "Popularne przepisy",
    suggestedForNeeds: "Propozycje dla Twoich potrzeb zdrowotnych",
    seeAll: "Zobacz wszystkie",
    home: "Start",
    planner: "Planer",
    profile: "Profil",
    browseByType: "Kategorie",
    all: "Wszystkie",
    healthy: "Zdrowe",
    quick: "Szybkie",
    traditional: "Tradycyjne"
  },
  "Español": {
    goodMorning: "Buenos días",
    goodAfternoon: "Buenas tardes",
    goodEvening: "Buenas noches",
    whatToCook: "¿Qué te gustaría cocinar hoy?",
    searchPlaceholder: "Buscar recetas, ingredientes...",
    recommendedForYou: "Recomendado para ti",
    healthyEasyRecipes: "Recetas saludables y fáciles",
    recipes: "Recetas",
    myRecipes: "Mis recetas",
    mealPlanner: "Planificador",
    shoppingList: "Lista de compras",
    favorites: "Favoritos",
    addRecipe: "Añadir receta",
    popularRecipes: "Recetas populares",
    suggestedForNeeds: "Sugeridas para tus necesidades de salud",
    seeAll: "Ver todas",
    home: "Inicio",
    planner: "Plan",
    profile: "Perfil",
    browseByType: "Explorar por tipo",
    all: "Todas",
    healthy: "Saludables",
    quick: "Rápidas",
    traditional: "Tradicionales"
  }
};

const HEALTH_CATEGORIES = [
  { id: "Heart Healthy", icon: "❤️", help: "Looking after your heart", how: "Vegetables, fish or pulses, without processed meat, butter or cream." },
  { id: "Cholesterol Lowering", icon: "🥣", help: "High cholesterol", how: "Fibre rich foods, with very little saturated fat." },
  { id: "Lower Salt", icon: "🧂", help: "Watching salt intake", how: "No salty ready made ingredients. Leave out any added salt." },
  { id: "Diabetes Friendly", icon: "🥗", help: "Blood sugar control", how: "No added sugar and no white flour, rice, pasta, bread or potato." },
  { id: "Brain Health", icon: "🧠", help: "Memory and concentration", how: "Oily fish, leafy greens, walnuts or berries." },
  { id: "Joint & Anti-Inflammatory", icon: "🧡", help: "Stiff or sore joints", how: "Oily fish, or several foods such as ginger, turmeric and greens." },
  { id: "Bone Health", icon: "🦴", help: "Weak bones and osteoporosis", how: "Calcium or vitamin D foods such as dairy, sardines, tofu and greens." },
  { id: "Eye Health", icon: "👁️", help: "Looking after eyesight", how: "Colourful vegetables, leafy greens, eggs." },
  { id: "Digestive Friendly", icon: "🌿", help: "Slow digestion and constipation", how: "High in fibre, not spicy and not deep fried." },
  { id: "Soft & Easy to Chew", icon: "🥄", help: "Difficulty chewing", how: "Soups, stews, mashes and soft puddings without nuts. Check the texture first." },
  { id: "High Protein", icon: "💪", help: "Keeping muscle strength", how: "Meat, fish, eggs or pulses as a main ingredient." },
  { id: "Gluten Free", icon: "🌾", help: "Avoiding gluten", how: "No obvious gluten ingredients. Always check packet labels." },
  { id: "Vegetarian", icon: "🥕", help: "Meat free eating", how: "No meat or fish." },
  { id: "Sweet Treats", icon: "🍰", help: "An occasional treat", how: "Desserts. Enjoy in small portions." },
  { id: "Everyday Meals", icon: "🍽️", help: "No particular health need", how: "Tasty dishes to enjoy in moderation." }
];

const CATEGORY_NOTES = {
  "Diabetes Friendly": "Portions matter. Please check with your doctor or dietitian about what suits you.",
  "Lower Salt": "Always follow the salt limit your doctor has given you.",
  "Gluten Free": "If you have coeliac disease, check every packet label before cooking."
};

const PAGE_SIZE = 24;

function healthOf(recipe) {
  return recipe.healthCategories || [recipe.category];
}

function categoryCount(id) {
  return state.recipes.filter((r) => healthOf(r).includes(id)).length;
}

// Shows minutes the friendly way: 45 min, 1 hour, 1 hour 45 min, 2 hours 15 min.
function formatTime(minutes) {
  const m = Math.round(Number(minutes) || 0);
  if (m < 60) return `${m} min`;
  const hours = Math.floor(m / 60);
  const rest = m % 60;
  return `${hours} ${hours === 1 ? "hour" : "hours"}${rest ? ` ${rest} min` : ""}`;
}

// Links to a video for the recipe: its own link if it has one, otherwise a YouTube search.
function videoLink(recipe) {
  if (/^https:\/\//i.test(recipe.videoUrl || "")) return recipe.videoUrl;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${recipe.title} recipe`)}`;
}

// A step photo is shown only when the person who wrote the recipe added one.
function ownStepPhoto(step, recipe) {
  const image = step && step.image;
  return image && image !== recipe.imageUrl && !image.startsWith("/images/") ? image : "";
}

function recipeMeta(recipe) {
  const group = state.activeCategory !== "All" && healthOf(recipe).includes(state.activeCategory)
    ? state.activeCategory
    : healthOf(recipe)[0];
  return [recipe.prepTime ? formatTime(recipe.prepTime) : "", escapeHtml(group)].filter(Boolean).join(" · ");
}

function t(key) {
  const lang = state.user?.language || "English";
  return (I18N[lang] && I18N[lang][key]) || I18N.English[key] || key;
}

function selectedHealthGoals(user = state.user) {
  return String(user?.healthGoals || "").split(/[,;|]/).map(v => v.trim()).filter(Boolean);
}

// Picks recipes for the health needs the person chose: recipes that fit the most needs
// come first, and every need gets a turn so the list is not all about one need.
function suggestedRecipes(limit = 6) {
  const goals = selectedHealthGoals()
    .map((goal) => HEALTH_CATEGORIES.find((c) => c.id.toLowerCase() === goal.toLowerCase())?.id)
    .filter(Boolean);
  if (!goals.length) return { goals, list: [] };

  const scored = state.recipes
    .map((recipe) => ({ recipe, fits: goals.filter((g) => healthOf(recipe).includes(g)) }))
    .filter((item) => item.fits.length)
    .sort((a, b) => b.fits.length - a.fits.length);

  const chosen = [];
  const used = new Set();
  for (let round = 0; chosen.length < limit && round < limit; round += 1) {
    for (const goal of goals) {
      const next = scored.find((item) => item.fits.includes(goal) && !used.has(item.recipe.id));
      if (next) {
        used.add(next.recipe.id);
        chosen.push(next.recipe);
        if (chosen.length >= limit) break;
      }
    }
  }
  return { goals, list: chosen };
}

function formatDateISO(d) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function applyTextScale(percent) {
  const safe = Math.min(145, Math.max(90, Number(percent || 100)));
  document.documentElement.style.setProperty("--text-scale", String(safe / 100));
}

async function api(path, options = {}) {
  const token = localStorage.getItem("ec_token");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };
  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

// If a step photo fails to load, show the dish photo; if that fails too, show a soft placeholder.
window.__imgFallback = (img) => {
  const recipe = state.recipes.find((r) => String(r.id) === img.dataset.recipeId);
  if (recipe && !img.dataset.triedDish && img.src !== recipe.imageUrl) {
    img.dataset.triedDish = "1";
    img.src = recipe.imageUrl;
    return;
  }
  img.onerror = null;
  img.src = fallbackFoodSvgDataUri(recipe ? recipe.title : "Recipe");
};

// ---------- SVG BRAND ASSETS ----------
function logoBadgeSvg(size = 42) {
  return `<img class="brand-logo" src="/images/logo-crop.png" width="${size}" height="${size}" alt="EasyCook logo" />`;
}

function onboardingIllustrationSvg() {
  return `<img class="welcome-photo" src="/images/welcome.png" alt="A smiling older couple sharing warm drinks" />`;
}

// ---------- ICON HELPERS ----------
const ICONS = {
  search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>`,
  clock: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>`,
  heart: (filled) =>
    filled
      ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="#C94A38" stroke="#C94A38" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.7-7.6 1.1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`
      : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.7-7.6 1.1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
  book: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 4h7a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-7a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h8z"/></svg>`,
  notes: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="3" width="14" height="18" rx="2"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></svg>`,
  calendar: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><line x1="16" y1="3" x2="16" y2="7"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  basket: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 10h14l-1.5 9h-11z"/><path d="M9 10l3-5 3 5"/></svg>`,
  plus: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  home: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>`,
  user: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.8-3.8 5-5.5 8-5.5s6.2 1.7 8 5.5"/></svg>`,
  utensils: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 3v7a3 3 0 0 0 6 0V3"/><line x1="7" y1="13" x2="7" y2="21"/><path d="M16 3v18"/><path d="M16 3c3 0 4 3 4 6s-1 5-4 5"/></svg>`,
  sliders: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="7" x2="20" y2="7"/><circle cx="9" cy="7" r="2.5" fill="#FAF6EE"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="15" cy="17" r="2.5" fill="#FAF6EE"/></svg>`,
  logout: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`
};

function fallbackFoodSvgDataUri(title = "Recipe") {
  const safe = encodeURIComponent(title.slice(0, 22));
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='400' height='300' fill='%23E9EFE2'/><circle cx='200' cy='140' r='72' fill='%23FFFDF9' stroke='%234F6A2E' stroke-width='4'/><text x='200' y='148' text-anchor='middle' font-family='sans-serif' font-size='16' fill='%234A3728'>${safe}</text></svg>`;
}

// ---------- RENDER HEADER & NAVIGATION ----------
function renderTopBar(activeTab = state.screen) {
  const initial = escapeHtml((state.user?.name || "E").charAt(0).toUpperCase());
  const navItems = [
    { id: "home", label: t("home"), icon: ICONS.home },
    { id: "recipes", label: t("recipes"), icon: ICONS.book },
    { id: "planner", label: t("mealPlanner"), icon: ICONS.calendar },
    { id: "shopping", label: t("shoppingList"), icon: ICONS.basket },
    { id: "favorites", label: t("favorites"), icon: ICONS.heart(false) }
  ];

  return `
    <header class="top-bar">
      <button class="brand-lockup" data-nav="home" aria-label="EasyCook Home">
        ${logoBadgeSvg(40)}
        <span class="brand-title">EasyCook</span>
      </button>

      <nav class="desktop-nav" aria-label="Desktop navigation">
        ${navItems
          .map(
            (item) => `
            <button class="desktop-nav-link ${activeTab === item.id ? "active" : ""}" data-nav="${item.id}">
              ${item.icon}
              <span>${escapeHtml(item.label)}</span>
            </button>
          `
          )
          .join("")}
      </nav>

      <div class="top-bar-actions">
        <button class="desktop-add-btn" data-open-add-recipe>
          ${ICONS.plus}
          <span>${escapeHtml(t("addRecipe"))}</span>
        </button>
        <button class="avatar-circle" data-nav="profile" aria-label="My Profile">${initial}</button>
      </div>
    </header>
  `;
}

function renderBottomNav(activeTab) {
  const items = [
    { id: "home", label: t("home"), icon: ICONS.home },
    { id: "recipes", label: t("recipes"), icon: ICONS.book },
    { id: "planner", label: t("planner"), icon: ICONS.calendar },
    { id: "favorites", label: t("favorites"), icon: ICONS.heart(false) },
    { id: "profile", label: t("profile"), icon: ICONS.user }
  ];
  return `
    <nav class="bottom-nav" aria-label="Primary navigation">
      ${items
        .map(
          (item) => `
          <button class="nav-item ${activeTab === item.id ? "active" : ""}" data-nav="${item.id}">
            ${item.icon}
            <span>${escapeHtml(item.label)}</span>
          </button>
        `
        )
        .join("")}
    </nav>
  `;
}

function renderRecipeCard(recipe) {
  const isFav = state.favorites.includes(recipe.id);
  return `
    <article class="recipe-card" data-open-recipe="${recipe.id}" role="button" tabindex="0" aria-label="Open recipe: ${escapeHtml(recipe.title)}">
      <img
        class="recipe-thumb"
        src="${escapeHtml(recipe.imageUrl)}"
        alt="${escapeHtml(recipe.title)}"
        loading="lazy"
        data-recipe-id="${recipe.id}" onerror="window.__imgFallback(this)"
      />
      <div class="recipe-card-info">
        <h3 class="recipe-card-title">${escapeHtml(recipe.title)}</h3>
        <div class="recipe-card-meta">
          ${ICONS.clock}
          <span>${recipeMeta(recipe)}</span>
        </div>
      </div>
      <button
        class="heart-btn ${isFav ? "active" : ""}"
        data-toggle-fav="${recipe.id}"
        aria-label="${isFav ? "Remove" : "Add"} ${escapeHtml(recipe.title)} ${isFav ? "from" : "to"} favorites"
      >
        ${ICONS.heart(isFav)}
      </button>
    </article>
  `;
}

// ---------- SCREENS ----------
function renderOnboarding() {
  return `
    <main class="onboarding-screen">
      <div class="onboarding-brand">
        <img class="onboarding-logo" src="/images/logo.png" width="170" height="170" alt="EasyCook: your recipes, your needs" />
      </div>

      <div class="hero-illustration">
        ${onboardingIllustrationSvg()}
      </div>

      <div class="onboarding-copy">
        <h1>Your friendly cooking companion</h1>
        <p>Healthy, simple and delicious recipes, made easy, one step at a time.</p>
        <button class="btn-primary" data-nav="register">
          Create an account &nbsp;&rsaquo;
        </button>
        <div class="auth-switch-text">
          Already have an account? <button data-nav="login">Sign in</button>
        </div>
      </div>
    </main>
  `;
}

function renderAuthScreen(mode) {
  const isLogin = mode === "login";
  return `
    <main class="auth-screen">
      <div class="auth-card">
        <button class="circle-back-btn" data-nav="onboarding" aria-label="Back">&larr;</button>
        <h1 class="display-heading olive">${isLogin ? "Welcome back." : "Create an account."}</h1>
        <p class="subtitle">
          ${
            isLogin
              ? "Sign in to pick up where your kitchen left off."
              : "Save your favorite recipes and meal plans."
          }
        </p>

        <form id="auth-form" data-mode="${mode}">
          ${
            isLogin
              ? ""
              : `
            <div class="form-group">
              <label class="form-label" for="auth-name">Your name</label>
              <input class="form-input" id="auth-name" name="name" type="text" placeholder="e.g. Helen" autocomplete="name" required />
            </div>
          `
          }
          <div class="form-group">
            <label class="form-label" for="auth-email">Email address</label>
            <input class="form-input" id="auth-email" name="email" type="email" placeholder="helen@example.com" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="auth-password">Password</label>
            <div class="password-row">
              <input class="form-input" id="auth-password" name="password" type="password" placeholder="${isLogin ? "Your password" : "Create a password"}" autocomplete="${isLogin ? "current-password" : "new-password"}" required />
              <button type="button" class="eye-btn" data-eye="auth-password" aria-label="Show password" aria-pressed="false">${eyeIcon(true)}</button>
            </div>
          </div>
          ${isLogin ? "" : `
          <div class="form-group">
            <label class="form-label" for="auth-confirm">Repeat your password</label>
            <div class="password-row">
              <input class="form-input" id="auth-confirm" name="confirmPassword" type="password" placeholder="Type the password again" autocomplete="new-password" required />
              <button type="button" class="eye-btn" data-eye="auth-confirm" aria-label="Show password" aria-pressed="false">${eyeIcon(true)}</button>
            </div>
          </div>
          <ul class="pw-rules" id="pw-rules" aria-live="polite">
            ${PASSWORD_RULES.map((rule) => `<li data-rule="${rule.id}" class="pw-rule"><span class="pw-mark" aria-hidden="true">○</span><span>${rule.text}</span></li>`).join("")}
          </ul>`}
          <button type="submit" class="btn-primary">
            ${isLogin ? "Sign in" : "Create account"}
          </button>
        </form>

        <div class="auth-switch-text green" style="text-align:center;">
          ${
            isLogin
              ? `New to EasyCook? <button data-nav="register">Create an account</button>`
              : `Already have an account? <button data-nav="login">Sign in</button>`
          }
        </div>
      </div>
    </main>
  `;
}

// Open eye = the password is showing. Closed eye (with a line through it) = the password is hidden.
function eyeIcon(crossed) {
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>${crossed ? '<line x1="3" y1="3" x2="21" y2="21"/>' : ""}</svg>`;
}

// Rules for a new password, checked while the person types.
const PASSWORD_RULES = [
  { id: "length", text: "At least 8 characters", test: (pw) => pw.length >= 8 },
  { id: "upper", text: "One capital letter (A, B, C)", test: (pw) => /[A-Z]/.test(pw) },
  { id: "lower", text: "One small letter (a, b, c)", test: (pw) => /[a-z]/.test(pw) },
  { id: "number", text: "One number (1, 2, 3)", test: (pw) => /[0-9]/.test(pw) },
  { id: "match", text: "Both passwords are the same", test: (pw, again) => pw.length > 0 && pw === again }
];

function updatePasswordRules() {
  const pw = document.getElementById("auth-password")?.value || "";
  const again = document.getElementById("auth-confirm")?.value || "";
  let allMet = true;
  PASSWORD_RULES.forEach((rule) => {
    const met = rule.test(pw, again);
    if (!met) allMet = false;
    const row = document.querySelector(`#pw-rules [data-rule="${rule.id}"]`);
    if (!row) return;
    row.classList.toggle("met", met);
    row.querySelector(".pw-mark").textContent = met ? "✓" : "○";
  });
  return allMet;
}

// ---------- PREFERENCES WIZARD (shown after creating an account) ----------
const SETUP_GOALS = HEALTH_CATEGORIES.filter((c) => !["Vegetarian", "Gluten Free", "Sweet Treats", "Everyday Meals"].includes(c.id));
const SETUP_DIETS = ["No restriction", "Vegetarian", "Vegan", "Gluten-free", "Dairy-free"];

function renderSetup() {
  const setup = state.setup;
  const pages = [
    {
      title: "What can we help with?",
      hint: "Tap all that apply, or none.",
      body: `<div class="preference-check-grid one-col">${SETUP_GOALS.map((c) => `<label class="preference-check"><input type="checkbox" name="setup-goal" value="${escapeHtml(c.id)}" ${setup.healthGoals.includes(c.id) ? "checked" : ""}><span>${c.icon} ${escapeHtml(c.help)}</span></label>`).join("")}</div>`
    },
    {
      title: "How do you like to eat?",
      hint: "Choose one.",
      body: `<div class="preference-check-grid one-col">${SETUP_DIETS.map((d) => `<label class="preference-check"><input type="radio" name="setup-diet" value="${escapeHtml(d)}" ${setup.dietPreference === d ? "checked" : ""}><span>${escapeHtml(d)}</span></label>`).join("")}</div>`
    },
    {
      title: "Any foods to avoid?",
      hint: "Optional. Separate them with commas.",
      body: `<input class="form-input" id="setup-restrictions" value="${escapeHtml(setup.foodRestrictions)}" placeholder="e.g. peanuts, shellfish" aria-label="Foods to avoid" />`
    }
  ];
  const page = pages[setup.step];
  return `
    <main class="auth-screen">
      <div class="auth-card">
        <p class="hint">Step ${setup.step + 1} of ${pages.length}</p>
        <div class="step-progress-track"><div class="step-progress-fill" style="width:${((setup.step + 1) / pages.length) * 100}%;"></div></div>
        <h1 class="display-heading olive">${page.title}</h1>
        <p class="subtitle">${page.hint}</p>
        ${page.body}
        <div class="setup-actions">
          ${setup.step ? `<button type="button" class="btn-secondary" id="setup-back">Back</button>` : ""}
          <button type="button" class="btn-primary" id="setup-next">${setup.step === pages.length - 1 ? "Finish" : "Next"}</button>
        </div>
        <button type="button" class="section-link setup-skip" id="setup-skip">Skip for now</button>
      </div>
    </main>`;
}

function bindSetup() {
  if (state.screen !== "setup") return;
  const setup = state.setup;
  const input = document.getElementById("setup-restrictions");
  if (input) input.oninput = () => { setup.foodRestrictions = input.value; };
  document.querySelectorAll("input[name='setup-goal']").forEach((box) => {
    box.onchange = () => {
      setup.healthGoals = [...document.querySelectorAll("input[name='setup-goal']:checked")].map((el) => el.value);
    };
  });
  document.querySelectorAll("input[name='setup-diet']").forEach((radio) => {
    radio.onchange = () => { setup.dietPreference = radio.value; };
  });
  const finish = () => { state.screen = "home"; render(); window.scrollTo(0, 0); };
  const back = document.getElementById("setup-back");
  if (back) back.onclick = () => { setup.step -= 1; render(); };
  document.getElementById("setup-skip").onclick = finish;
  document.getElementById("setup-next").onclick = async () => {
    if (setup.step < 2) { setup.step += 1; render(); return; }
    try {
      const data = await api("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({
          healthGoals: setup.healthGoals.join(", "),
          dietPreference: setup.dietPreference,
          foodRestrictions: setup.foodRestrictions.trim() || "None"
        })
      });
      state.user = data.user;
      finish();
    } catch (err) {
      showToast(err.message);
    }
  };
}

function renderHome() {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? t("goodMorning") : hour < 18 ? t("goodAfternoon") : t("goodEvening");
  const firstName = (state.user?.name || "Friend").split(" ")[0];
  const suggested = suggestedRecipes(6);
  const bannerImg =
    state.recipes[3]?.imageUrl ||
    "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=80";

  return `
    ${renderTopBar("home")}
    <main class="screen-body">
      <h1 class="display-heading">${escapeHtml(greeting)},<br/>${escapeHtml(firstName)}</h1>
      <p class="subtitle">${escapeHtml(t("whatToCook"))}</p>

      <div class="featured-banner" id="hero-healthy-banner">
        <img src="${escapeHtml(bannerImg)}" alt="Healthy and easy recipes" />
        <div class="featured-banner-content">
          <div class="featured-banner-tag">${escapeHtml(t("recommendedForYou"))}</div>
          <div class="featured-banner-title">${escapeHtml(t("healthyEasyRecipes"))}</div>
        </div>
        <div class="featured-banner-arrow">&rsaquo;</div>
      </div>

      <div class="search-box">
        ${ICONS.search}
        <input
          type="search"
          id="home-search-input"
          placeholder="${escapeHtml(t("searchPlaceholder"))}"
          value="${escapeHtml(state.searchQuery)}"
        />
      </div>

      <div class="quick-grid">
        <button class="quick-tile" data-action="all-recipes">
          <div class="quick-icon-box">${ICONS.book}</div>
          <span>${escapeHtml(t("recipes"))}</span>
        </button>
        <button class="quick-tile" data-action="my-recipes">
          <div class="quick-icon-box rose">${ICONS.notes}</div>
          <span>${escapeHtml(t("myRecipes"))}</span>
        </button>
        <button class="quick-tile" data-nav="planner">
          <div class="quick-icon-box">${ICONS.calendar}</div>
          <span>${escapeHtml(t("mealPlanner"))}</span>
        </button>
        <button class="quick-tile" data-nav="shopping">
          <div class="quick-icon-box">${ICONS.basket}</div>
          <span>${escapeHtml(t("shoppingList"))}</span>
        </button>
        <button class="quick-tile" data-nav="favorites">
          <div class="quick-icon-box rose">${ICONS.heart(false)}</div>
          <span>${escapeHtml(t("favorites"))}</span>
        </button>
        <button class="quick-tile" id="open-add-recipe-btn" data-open-add-recipe>
          <div class="quick-icon-box sage">${ICONS.plus}</div>
          <span>${escapeHtml(t("addRecipe"))}</span>
        </button>
      </div>

      <div class="section-row">
        <h2 class="section-title">Browse by health need</h2>
        <span class="section-count">${state.recipes.length} RECIPES</span>
      </div>
      <div class="need-grid">
        ${HEALTH_CATEGORIES.filter((c) => categoryCount(c.id)).map(
          (c) => `
          <button class="need-tile" data-need="${escapeHtml(c.id)}">
            <span class="need-icon" aria-hidden="true">${c.icon}</span>
            <span class="need-name">${escapeHtml(c.id)}</span>
            <span class="need-help">${escapeHtml(c.help)}</span>
            <span class="need-count">${categoryCount(c.id)} recipes</span>
          </button>`
        ).join("")}
      </div>

      <div class="eyebrow">${suggested.goals.length ? `Based on: ${escapeHtml(suggested.goals.join(", "))}` : "A good place to start"}</div>
      <div class="section-row">
        <h2 class="section-title">${escapeHtml(t("suggestedForNeeds"))}</h2>
        ${suggested.goals.length === 1
          ? `<button class="section-link" data-need="${escapeHtml(suggested.goals[0])}">${escapeHtml(t("seeAll"))}</button>`
          : `<button class="section-link" data-action="all-recipes">${escapeHtml(t("seeAll"))}</button>`}
      </div>

      ${suggested.list.length
        ? `<div class="recipe-list">${suggested.list.map(renderRecipeCard).join("")}</div>`
        : `<div class="empty-state">
             <p>Tell us your health needs and we will suggest recipes that suit you.</p>
             <button class="btn-secondary" data-nav="profile">Choose my health needs</button>
           </div>`}
    </main>
    ${renderBottomNav("home")}
  `;
}

function getFilteredRecipes(onlyFavorites = false) {
  const q = state.searchQuery.trim().toLowerCase();
  return state.recipes.filter((r) => {
    if (onlyFavorites && !state.favorites.includes(r.id)) return false;
    if (state.onlyMine && r.userId !== state.user?.id) return false;
    if (state.activeCategory !== "All" && !healthOf(r).includes(state.activeCategory)) return false;
    if (q) {
      const inTitle = r.title.toLowerCase().includes(q);
      const inDesc = r.description.toLowerCase().includes(q);
      const inNotes = (r.dietaryNotes || "").toLowerCase().includes(q);
      const inIng = (r.ingredients || []).some((i) => i.item.toLowerCase().includes(q));
      return inTitle || inDesc || inNotes || inIng;
    }
    return true;
  });
}

function renderRecipesScreen(onlyFavorites = false) {
  const list = getFilteredRecipes(onlyFavorites);
  const categories = [
    { id: "All", label: t("all") },
    ...HEALTH_CATEGORIES.filter((c) => categoryCount(c.id)).map((c) => ({ id: c.id, label: `${c.icon} ${c.id}` }))
  ];
  const group = HEALTH_CATEGORIES.find((c) => c.id === state.activeCategory);
  const note = CATEGORY_NOTES[state.activeCategory] || "";
  const activeTab = onlyFavorites ? "favorites" : "recipes";

  return `
    ${renderTopBar(activeTab)}
    <main class="screen-body">
      ${state.onlyMine ? `<button type="button" class="section-link back-link" id="mine-back-btn">&lsaquo; Back</button>` : ""}
      <div class="page-header-row">
        <div>
          <h1 class="display-heading">
            ${onlyFavorites ? "Your favorites" : state.onlyMine ? "My recipes" : escapeHtml(t("recipes"))}
          </h1>
          <p class="subtitle">
            ${
              onlyFavorites
                ? "The recipes you love, close at hand."
                : state.onlyMine
                ? "Custom recipes created in your kitchen."
                : "Find something delicious to make."
            }
          </p>
        </div>

        <div class="search-box">
          ${ICONS.search}
          <input
            type="search"
            id="recipes-search-input"
            aria-label="Search recipes and ingredients"
            autocomplete="off"
            placeholder="${escapeHtml(t("searchPlaceholder"))}"
            value="${escapeHtml(state.searchQuery)}"
          />
        </div>
      </div>

      <div class="section-row">
        <h2 class="section-title">${onlyFavorites ? "Saved with love" : state.onlyMine ? "Made in your kitchen" : escapeHtml(t("browseByType"))}</h2>
        <span class="section-count">${list.length} RECIPES</span>
      </div>

      ${state.onlyMine ? "" : `<div class="filter-pills">
        ${categories
          .map(
            (c) => `
            <button class="pill-btn ${state.activeCategory === c.id ? "active" : ""}" data-filter-cat="${c.id}">
              ${escapeHtml(c.label)}
            </button>
          `
          )
          .join("")}
      </div>`}

      ${group && !state.onlyMine ? `
      <div class="health-note" role="note">
        <strong>Good for: ${escapeHtml(group.help)}</strong><br />
        ${escapeHtml(group.how)} ${escapeHtml(note)}
      </div>` : ""}

      ${
        list.length === 0
          ? `
        <div class="empty-state">
          ${ICONS.book}
          <p>No recipes yet. Try a different filter.</p>
        </div>
      `
          : `<div class="recipe-list four-col">${list.slice(0, state.visibleCount).map(renderRecipeCard).join("")}</div>
          ${list.length > state.visibleCount ? `<button class="btn-secondary show-more" id="show-more-btn">Show more recipes</button>` : ""}`
      }
    </main>
    ${renderBottomNav(activeTab)}
  `;
}

function getWeekDays(offsetWeeks = 0) {
  const now = new Date();
  const day = now.getDay();
  const diffToMon = (day === 0 ? -6 : 1 - day) + offsetWeeks * 7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon);
  const days = [];
  const dowNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    days.push({
      iso: formatDateISO(d),
      dow: dowNames[i],
      dom: d.getDate(),
      monthShort: d.toLocaleDateString("en-US", { month: "short" })
    });
  }
  return days;
}

function renderPlannerScreen() {
  const days = getWeekDays(state.weekOffset);
  if (!days.some((d) => d.iso === state.selectedDate)) {
    state.selectedDate = days[0].iso;
  }
  const activeDay = days.find((d) => d.iso === state.selectedDate) || days[0];
  const weekRangeLabel = `${days[0].monthShort} ${days[0].dom} to ${days[6].monthShort} ${days[6].dom}`;
  const dayPlans = state.mealPlans.filter((p) => p.planDate === activeDay.iso);

  const slots = [
    { key: "breakfast", label: "BREAKFAST", btnLabel: "+ Add breakfast" },
    { key: "lunch", label: "LUNCH", btnLabel: "+ Add lunch" },
    { key: "dinner", label: "DINNER", btnLabel: "+ Add dinner" }
  ];

  return `
    ${renderTopBar("planner")}
    <main class="screen-body">
      <div class="planner-header-bar">
        <div>
          <div class="eyebrow">Make the week yours</div>
          <h1 class="display-heading">${escapeHtml(t("mealPlanner"))}</h1>
          <p class="subtitle">Plan ahead, one lovely meal at a time.</p>
        </div>

        <div class="week-nav">
          <button id="prev-week-btn" aria-label="Previous week">&lsaquo;</button>
          <span>${escapeHtml(weekRangeLabel)}</span>
          <button id="next-week-btn" aria-label="Next week">&rsaquo;</button>
        </div>
      </div>

      <div class="day-strip">
        ${days
          .map(
            (d) => `
            <button class="day-pill ${d.iso === activeDay.iso ? "active" : ""}" data-select-date="${d.iso}">
              <span class="dow">${d.dow}</span>
              <span class="dom">${d.dom}</span>
            </button>
          `
          )
          .join("")}
      </div>

      <div class="eyebrow" style="margin-bottom:14px;">
        ${activeDay.dow.toUpperCase()}, ${activeDay.monthShort.toUpperCase()} ${activeDay.dom}
      </div>

      <div class="planner-slots-grid">
        ${slots
          .map((slot) => {
            const items = dayPlans.filter((p) => p.mealType === slot.key);
            return `
              <div class="meal-slot-group">
                <div class="meal-slot-label">${slot.label}</div>
                ${items
                  .map((item) => {
                    const recipe = state.recipes.find((r) => r.id === item.recipeId);
                    if (!recipe) return "";
                    return `
                      <div class="planned-meal-card">
                        <img src="${escapeHtml(recipe.imageUrl)}" alt="${escapeHtml(recipe.title)}" data-open-recipe="${recipe.id}" />
                        <div style="flex:1;min-width:0;cursor:pointer;" data-open-recipe="${recipe.id}">
                          <div style="font-weight:600;font-size:0.92rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                            ${escapeHtml(recipe.title)}
                          </div>
                          <div style="font-size:0.78rem;color:var(--brown-muted);">${recipeMeta(recipe)}</div>
                        </div>
                        <button data-remove-plan="${item.id}" style="color:var(--danger);font-weight:700;padding:4px 8px;" aria-label="Remove meal">&times;</button>
                      </div>
                    `;
                  })
                  .join("")}
                <button class="add-meal-dashed" data-open-meal-picker="${slot.key}">
                  ${slot.btnLabel}
                </button>
              </div>
            `;
          })
          .join("")}
      </div>

      ${
        dayPlans.length > 0
          ? `<button class="btn-secondary" style="width:100%;max-width:420px;margin:20px auto 0;display:flex;" id="export-day-shopping-btn">
              Add day's ingredients to Shopping List
            </button>`
          : ""
      }
    </main>
    ${renderBottomNav("planner")}
  `;
}

function renderShoppingScreen() {
  return `
    ${renderTopBar("shopping")}
    <main class="screen-body">
      <div class="shopping-container">
        <div class="detail-topbar">
          <button class="section-link" data-nav="home">&lsaquo; Back to Home</button>
          ${
            state.shoppingItems.some((i) => i.checked)
              ? `<button class="section-link" id="clear-checked-btn" style="color:var(--danger);">Clear checked</button>`
              : ""
          }
        </div>
        <h1 class="display-heading">${escapeHtml(t("shoppingList"))}</h1>
        <p class="subtitle">Check off ingredients as you shop.</p>

        <form id="add-shopping-form" class="search-box" style="padding:6px 8px 6px 16px;">
          <input type="text" id="new-shopping-input" placeholder="Add grocery item (e.g. 2 lemons)..." required />
          <button type="submit" class="pill-btn active" style="padding:8px 14px;">Add</button>
        </form>

        ${
          state.shoppingItems.length === 0
            ? `<div class="empty-state">${ICONS.basket}<p>Your shopping list is empty.</p></div>`
            : `
          <div class="shopping-list-grid">
            ${state.shoppingItems
              .map(
                (item) => `
                <label class="shopping-item-card">
                  <input
                    type="checkbox"
                    data-toggle-shop="${item.id}"
                    ${item.checked ? "checked" : ""}
                    style="width:18px;height:18px;accent-color:var(--green-primary);flex-shrink:0;"
                  />
                  <span style="font-size:0.94rem;${
                    item.checked ? "text-decoration:line-through;color:var(--brown-muted);" : ""
                  }">
                    ${escapeHtml(item.text)}
                  </span>
                </label>
              `
              )
              .join("")}
          </div>
        `
        }
      </div>
    </main>
    ${renderBottomNav("home")}
  `;
}

function formatScaledAmount(amount, ratio, item = "", unit = "") {
  if (amount === null || amount === undefined || amount === "" || Number(amount) === 0) return "";
  const value = Number(amount) * ratio;
  if (!Number.isFinite(value)) return String(amount);
  const isCountable = /egg|fillet|breast|zucchini|potato|carrot|tomato|onion|pepper|lemon|lime|apple|banana|pear|clove|slice|tortilla|garlic/i.test(item) || /^(piece|pieces|clove|cloves|fillet|fillets|egg|eggs)$/i.test(unit);
  const measuredUnit = /^(g|kg|ml|l|cup|cups|tbsp|tsp)$/i.test(unit);
  if (isCountable && !measuredUnit) return String(Math.max(1, Math.round(value)));
  const fractions = [[0,""],[0.25,"¼"],[1/3,"⅓"],[0.5,"½"],[2/3,"⅔"],[0.75,"¾"],[1,""]];
  const whole = Math.floor(value + 1e-8);
  const fraction = value - whole;
  let nearest = fractions.reduce((best, f) => Math.abs(fraction-f[0]) < Math.abs(fraction-best[0]) ? f : best, fractions[0]);
  if (Math.abs(fraction-nearest[0]) > 0.045) {
    const rounded = Math.round(value * 4) / 4;
    return Number.isInteger(rounded) ? String(rounded) : String(rounded);
  }
  if (nearest[0] === 1) return String(whole + 1);
  return `${whole || ""}${nearest[1]}` || "0";
}

function scaleInstructionText(instruction, ratio) {
  return String(instruction || "").replace(/\b(\d+(?:\.\d+)?)(\s*)(cups?|tbsp|tsp|tablespoons?|teaspoons?|grams?|g|ml|milliliters?|cloves?|eggs?)\b/gi, (match, amount, space, rawUnit) => {
    const unit = rawUnit.toLowerCase();
    const displayUnit = ({ tablespoons: "tbsp", tablespoon: "tbsp", teaspoons: "tsp", teaspoon: "tsp", grams: "g", gram: "g", milliliters: "ml", milliliter: "ml" })[unit] || unit;
    return `${formatScaledAmount(Number(amount), ratio, "", displayUnit)}${space}${rawUnit}`;
  });
}

function renderRecipeDetail() {
  const recipe = state.recipes.find((r) => r.id === state.selectedRecipeId) || state.recipes[0];
  if (!recipe) return renderRecipesScreen(false);

  const isFav = state.favorites.includes(recipe.id);
  const activeServings = state.detailServings || recipe.servings || 4;
  const ratio = activeServings / (recipe.servings || 4);
  const checkedSet = state.checkedIngredients[recipe.id] || {};

  let tabContent = "";
  if (state.detailTab === "ingredients") {
    tabContent = `
      <div class="section-row">
        <h2 class="section-title">Ingredients</h2>
        <span style="font-size:0.84rem;color:var(--brown-muted);">For ${activeServings} servings</span>
      </div>
      <div class="ingredients-grid">
        ${recipe.ingredients
          .map((ing, idx) => {
            const amt = formatScaledAmount(ing.amount, ratio, ing.item, ing.unit);
            const label = [amt, ing.unit, ing.item].filter(Boolean).join(" ");
            const isChecked = Boolean(checkedSet[idx]);
            return `
              <label class="ingredient-check ${isChecked ? "checked" : ""}">
                <input type="checkbox" data-check-ing="${idx}" ${isChecked ? "checked" : ""} />
                <span>${escapeHtml(label)}</span>
              </label>
            `;
          })
          .join("")}
      </div>
      <button class="btn-secondary" style="width:100%;" id="add-recipe-to-shop-btn">
        + Add ingredients to Shopping List
      </button>
    `;
  } else if (state.detailTab === "steps") {
    tabContent = `
      <div class="section-row">
        <h2 class="section-title">Preparation steps</h2>
        <span style="font-size:0.84rem;color:var(--brown-muted);">${recipe.steps.length} steps</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:16px;">
        ${recipe.steps
          .map(
            (st, idx) => `
            <article class="step-card">
              ${ownStepPhoto(st, recipe) ? `<img
                class="step-photo"
                src="${escapeHtml(ownStepPhoto(st, recipe))}"
                alt="Step ${idx + 1}: ${escapeHtml(st.title)}"
                loading="lazy"
                data-recipe-id="${recipe.id}" onerror="window.__imgFallback(this)"
              />` : ""}
              <div class="step-card-body">
                <div class="step-number">${idx + 1}</div>
                <div>
                  <div class="step-card-title">${escapeHtml(st.title)}</div>
                  <div class="step-card-text">${escapeHtml(scaleInstructionText(st.instruction, ratio))}</div>
                </div>
              </div>
            </article>
          `
          )
          .join("")}
      </div>
      <button class="btn-primary" id="start-cooking-btn">
        Start step-by-step cooking &nbsp;&rsaquo;
      </button>
    `;
  } else {
    const n = recipe.nutrition || {};
    const val = (v, suffix = "") => (v === undefined || v === null || v === "" ? "Not added" : `${v}${suffix}`);
    const stats = [
      { lbl: "Calories", val: val(n.calories, " kcal") },
      { lbl: "Protein", val: val(n.protein) },
      { lbl: "Carbs", val: val(n.carbs) },
      { lbl: "Fat", val: val(n.fat) },
      { lbl: "Fiber", val: val(n.fiber) },
      { lbl: "Sodium", val: val(n.sodium) }
    ];
    tabContent = `
      <div class="section-row">
        <h2 class="section-title">Nutrition per serving</h2>
      </div>
      ${n.estimated ? `<p class="hint">Estimated from the ingredients, so real values can differ. Salt added "to taste" is not counted.</p>` : ""}
      <div class="nutrition-grid">
        ${stats
          .map(
            (s) => `
            <div class="nutri-card">
              <div class="nutri-val">${escapeHtml(s.val)}</div>
              <div class="nutri-lbl">${escapeHtml(s.lbl)}</div>
            </div>
          `
          )
          .join("")}
      </div>
    `;
  }

  return `
    ${renderTopBar("recipes")}
    <main class="screen-body no-bottom-nav">
      <div class="detail-topbar">
        <button id="detail-back-btn" style="font-size:1.1rem;font-weight:600;padding:4px 8px;" aria-label="Back">&lsaquo; Back</button>
        <button class="heart-btn ${isFav ? "active" : ""}" data-toggle-fav="${recipe.id}" aria-label="Favorite">
          ${ICONS.heart(isFav)}
        </button>
      </div>

      <div class="detail-layout">
        <div class="detail-media-col">
          <img
            class="detail-hero-img"
            src="${escapeHtml(recipe.imageUrl)}"
            alt="${escapeHtml(recipe.title)}"
            data-recipe-id="${recipe.id}" onerror="window.__imgFallback(this)"
          />

          <div class="dietary-box">
            <div class="dietary-box-label">May be suitable for</div>
            <ul class="why-list">
              ${healthOf(recipe).map((id) => {
                const c = HEALTH_CATEGORIES.find((x) => x.id === id);
                return `<li><strong>${c ? `${c.icon} ` : ""}${escapeHtml(id)}</strong>: ${escapeHtml(recipe.healthReasons?.[id] || "")}</li>`;
              }).join("")}
            </ul>
            <p class="hint">General guide only. Ask your doctor about your own diet.</p>
          </div>

          <div class="meta-strip">
            ${recipe.prepTime ? `<span class="meta-item">${ICONS.clock} About ${formatTime(recipe.prepTime)}</span>` : ""}
            <span class="meta-item">
              ${ICONS.utensils} Servings
              <select id="servings-select" class="servings-select" aria-label="Servings">
                ${[...new Set([1, 2, 3, 4, 5, 6, 8, recipe.servings || 4])]
                  .sort((x, y) => x - y)
                  .map(
                    (num) =>
                      `<option value="${num}" ${activeServings === num ? "selected" : ""}>${num} ${
                        num === 1 ? "serving" : "servings"
                      }</option>`
                  )
                  .join("")}
              </select>
            </span>
            ${recipe.difficulty !== "Not provided" ? `<span style="font-weight:600;">${escapeHtml(recipe.difficulty)}</span>` : ""}
          </div>

          <button class="notes-pill-btn" id="open-notes-btn">
            ${ICONS.notes} Open personal notes
          </button>
        </div>

        <div class="detail-content-col">
          <h1 class="detail-title">${escapeHtml(recipe.title)}</h1>
          <p class="detail-desc">${escapeHtml(recipe.description)}</p>
          ${recipe.userId == null ? `<a class="video-link" href="${escapeHtml(videoLink(recipe))}" target="_blank" rel="noopener noreferrer">▶ Watch a video of this recipe</a>` : ""}

          <div class="segmented-tabs">
            <button class="seg-tab ${state.detailTab === "ingredients" ? "active" : ""}" data-detail-tab="ingredients">
              Ingredients
            </button>
            <button class="seg-tab ${state.detailTab === "steps" ? "active" : ""}" data-detail-tab="steps">
              Steps
            </button>
            <button class="seg-tab ${state.detailTab === "nutrition" ? "active" : ""}" data-detail-tab="nutrition">
              Nutrition
            </button>
          </div>

          ${tabContent}
        </div>
      </div>
    </main>
  `;
}

function renderCookScreen() {
  const recipe = state.recipes.find((r) => r.id === state.selectedRecipeId) || state.recipes[0];
  if (!recipe) return renderRecipesScreen(false);
  const steps = recipe.steps || [];
  const idx = Math.min(Math.max(0, state.cookStepIndex), Math.max(0, steps.length - 1));
  const step = steps[idx] || { title: "Enjoy your meal", instruction: "Serve warm and enjoy!" };
  const pct = Math.round(((idx + 1) / Math.max(1, steps.length)) * 100);
  const isLast = idx >= steps.length - 1;

  return `
    ${renderTopBar("recipes")}
    <main class="screen-body no-bottom-nav">
      <div class="cook-container">
        <button class="section-link" id="back-to-detail-btn" style="display:inline-flex;align-items:center;gap:4px;">
          &lsaquo; Back to recipe
        </button>

        <div class="step-progress-track">
          <div class="step-progress-fill" style="width:${pct}%;"></div>
        </div>

        <div class="cook-layout ${ownStepPhoto(step, recipe) ? "" : "no-photo"}">
          ${ownStepPhoto(step, recipe) ? `<img
            class="detail-hero-img"
            src="${escapeHtml(ownStepPhoto(step, recipe))}"
            alt="Step ${idx + 1}: ${escapeHtml(step.title)}"
            data-recipe-id="${recipe.id}" onerror="window.__imgFallback(this)"
          />` : ""}

          <div>
            <div class="eyebrow" style="margin-bottom:8px;">STEP ${idx + 1} of ${steps.length}</div>
            <h1 class="step-title">${escapeHtml(step.title)}</h1>
            <p class="step-body-text">${escapeHtml(step.instruction)}</p>

            <div class="step-nav-row">
              <button class="btn-prev" id="cook-prev-btn" ${idx === 0 ? "disabled" : ""}>
                &lsaquo; Previous
              </button>
              <button class="btn-primary" id="cook-next-btn">
                ${isLast ? "Finish cooking ✓" : "Next step &nbsp;&rsaquo;"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  `;
}

function renderProfileScreen() {
  const user = state.user || {};
  const initial = escapeHtml((user.name || "S").charAt(0).toUpperCase());
  const scale = Number(user.textScale || 100);

  return `
    ${renderTopBar("profile")}
    <main class="screen-body">
      <div class="eyebrow">Your kitchen, your way</div>
      <h1 class="display-heading">My profile</h1>
      <p class="subtitle">Make EasyCook feel like yours.</p>

      <div class="profile-layout">
        <div class="profile-card-box">
          <div class="profile-center">
            <div class="avatar-circle large">${initial}</div>
            <div class="profile-name">${escapeHtml(user.name || "Friend")}</div>
            <div class="profile-email">${escapeHtml(user.email || "")}</div>
          </div>

          <button class="profile-action-row" data-action="my-recipes">
            <span class="profile-action-left">${ICONS.book} ${escapeHtml(t("myRecipes"))}</span>
            <span>&rsaquo;</span>
          </button>

          <button class="profile-action-row" id="open-add-recipe-btn-2" data-open-add-recipe>
            <span class="profile-action-left">${ICONS.plus} Add your own recipe</span>
            <span>&rsaquo;</span>
          </button>

          <button class="logout-btn" id="logout-btn">
            <span class="profile-action-left">${ICONS.logout} Log out</span>
            <span>&rsaquo;</span>
          </button>
        </div>

        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="profile-card-box">
            <h2 class="section-title" style="margin-bottom:6px;">Your preferences</h2>
            <div class="pref-list">
              <div class="pref-row">
                <span>Health goals</span>
                <span class="pref-val">${escapeHtml(user.healthGoals || "Heart healthy")}</span>
              </div>
              <div class="pref-row">
                <span>Diet preference</span>
                <span class="pref-val">${escapeHtml(user.dietPreference || "Dairy-free")}</span>
              </div>
              <div class="pref-row">
                <span>Food restrictions</span>
                <span class="pref-val">${escapeHtml(user.foodRestrictions || "Lactose")}</span>
              </div>
            </div>
            <button class="btn-secondary" style="width:100%;" id="open-edit-prefs-btn">
              ${ICONS.sliders} Edit preferences
            </button>
          </div>

          <div class="profile-card-box">
            <h2 class="section-title" style="margin-bottom:14px;">Language &amp; Accessibility</h2>
            <div class="form-group">
              <label class="form-label" for="profile-lang-select">Language</label>
              <select class="form-select" id="profile-lang-select">
                ${["English", "Български", "Polski", "Español"]
                  .map(
                    (lang) =>
                      `<option value="${lang}" ${user.language === lang ? "selected" : ""}>${lang}</option>`
                  )
                  .join("")}
              </select>
            </div>

            <div class="slider-block">
              <div class="slider-header">
                <span>Text size</span>
                <span class="pref-val" id="text-scale-label">${scale}%</span>
              </div>
              <input
                type="range"
                id="text-scale-slider"
                class="range-input"
                min="90"
                max="145"
                step="5"
                value="${scale}"
              />
            </div>
          </div>
        </div>
      </div>
    </main>
    ${renderBottomNav("profile")}
  `;
}

// ---------- MODALS ----------
function closeModal() {
  document.getElementById("modal-root").innerHTML = "";
}

function openPreferencesModal() {
  const user = state.user || {};
  const root = document.getElementById("modal-root");
  root.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-sheet">
        <div class="modal-header">
          <h3 class="modal-title">Edit preferences</h3>
          <button id="modal-close-btn" style="font-size:1.4rem;">&times;</button>
        </div>
        <form id="prefs-form">
          <fieldset class="form-group preference-fieldset">
            <legend class="form-label">Health goals (select any that apply)</legend>
            <div class="preference-check-grid">
              ${HEALTH_CATEGORIES.map(({id}) => `<label class="preference-check"><input type="checkbox" name="healthGoals" value="${escapeHtml(id)}" ${selectedHealthGoals(user).includes(id) ? "checked" : ""}><span>${escapeHtml(id)}</span></label>`).join("")}
            </div>
          </fieldset>
          <div class="form-group">
            <label class="form-label">Diet preference</label>
            <select class="form-select" name="dietPreference">
              ${["Dairy-free", "Vegetarian", "Vegan", "Gluten-free", "Balanced / No restriction"]
                .map((opt) => `<option value="${opt}" ${user.dietPreference === opt ? "selected" : ""}>${opt}</option>`)
                .join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Food restrictions</label>
            <input class="form-input" type="text" name="foodRestrictions" value="${escapeHtml(user.foodRestrictions || "")}" placeholder="e.g. Lactose, Nuts, Shellfish" />
          </div>
          <button type="submit" class="btn-primary">Save preferences</button>
        </form>
      </div>
    </div>
  `;
  document.getElementById("modal-close-btn").onclick = closeModal;
  document.getElementById("modal-backdrop").onclick = (e) => {
    if (e.target.id === "modal-backdrop") closeModal();
  };
  document.getElementById("prefs-form").onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const data = await api("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({
          healthGoals: fd.getAll("healthGoals").join(", "),
          dietPreference: fd.get("dietPreference"),
          foodRestrictions: fd.get("foodRestrictions")
        })
      });
      state.user = data.user;
      closeModal();
      render();
      showToast("Preferences saved!");
    } catch (err) {
      showToast(err.message);
    }
  };
}

async function openNotesModal(recipeId) {
  const root = document.getElementById("modal-root");
  root.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-sheet">
        <div class="modal-header">
          <h3 class="modal-title">Personal cooking notes</h3>
          <button id="modal-close-btn" style="font-size:1.4rem;">&times;</button>
        </div>
        <form id="notes-form">
          <div class="form-group">
            <label class="form-label">Your tweaks, spice reminders, or serving tips</label>
            <textarea class="form-textarea" id="recipe-note-textarea" rows="5" placeholder="Write your personal note here..."></textarea>
          </div>
          <button type="submit" class="btn-primary">Save note</button>
        </form>
      </div>
    </div>
  `;
  document.getElementById("modal-close-btn").onclick = closeModal;
  document.getElementById("modal-backdrop").onclick = (e) => {
    if (e.target.id === "modal-backdrop") closeModal();
  };

  try {
    const res = await api(`/api/notes/${recipeId}`);
    const ta = document.getElementById("recipe-note-textarea");
    if (ta) ta.value = res.note || "";
  } catch {
    // ignore
  }

  document.getElementById("notes-form").onsubmit = async (e) => {
    e.preventDefault();
    const note = document.getElementById("recipe-note-textarea").value;
    try {
      await api(`/api/notes/${recipeId}`, {
        method: "POST",
        body: JSON.stringify({ note })
      });
      closeModal();
      showToast("Personal note saved!");
    } catch (err) {
      showToast(err.message);
    }
  };
}

function openMealPickerModal(mealType) {
  const root = document.getElementById("modal-root");
  let pickerSearch = "";

  const drawPicker = () => {
    const filtered = state.recipes.filter((r) =>
      r.title.toLowerCase().includes(pickerSearch.toLowerCase())
    );
    root.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-sheet">
          <div class="modal-header">
            <h3 class="modal-title">Choose ${escapeHtml(mealType)}</h3>
            <button id="modal-close-btn" style="font-size:1.4rem;">&times;</button>
          </div>
          <div class="search-box">
            ${ICONS.search}
            <input type="search" id="picker-search-input" placeholder="Search recipes..." value="${escapeHtml(pickerSearch)}" />
          </div>
          <div class="recipe-list">
            ${filtered
              .map(
                (r) => `
                <div class="recipe-card" data-pick-recipe="${r.id}">
                  <img class="recipe-thumb" src="${escapeHtml(r.imageUrl)}" alt="${escapeHtml(r.title)}" />
                  <div class="recipe-card-info">
                    <div class="recipe-card-title">${escapeHtml(r.title)}</div>
                    <div class="recipe-card-meta">${recipeMeta(r)}</div>
                  </div>
                  <span style="color:var(--green-primary);font-weight:700;flex-shrink:0;">+ Add</span>
                </div>
              `
              )
              .join("")}
          </div>
        </div>
      </div>
    `;
    document.getElementById("modal-close-btn").onclick = closeModal;
    document.getElementById("modal-backdrop").onclick = (e) => {
      if (e.target.id === "modal-backdrop") closeModal();
    };
    const inp = document.getElementById("picker-search-input");
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
    inp.oninput = (e) => {
      pickerSearch = e.target.value;
      drawPicker();
    };
    root.querySelectorAll("[data-pick-recipe]").forEach((el) => {
      el.onclick = async () => {
        const recipeId = Number(el.getAttribute("data-pick-recipe"));
        try {
          const data = await api("/api/planner", {
            method: "POST",
            body: JSON.stringify({
              planDate: state.selectedDate,
              mealType,
              recipeId
            })
          });
          state.mealPlans = data.mealPlans;
          closeModal();
          render();
          showToast(`Added to ${mealType}!`);
        } catch (err) {
          showToast(err.message);
        }
      };
    });
  };

  drawPicker();
}

// ---------- ADD RECIPE (guided, mostly taps and sliders) ----------
const COMMON_INGREDIENTS = [
  ["carrots", 2, ""], ["onion", 1, ""], ["garlic", 2, "cloves"], ["olive oil", 1, "tbsp"],
  ["potatoes", 2, ""], ["tomatoes", 2, ""], ["spinach", 2, "cup"], ["broccoli", 1, "head"],
  ["zucchini", 1, ""], ["bell pepper", 1, ""], ["mushrooms", 200, "g"], ["cauliflower", 1, "head"],
  ["sweet potato", 2, ""], ["cabbage", 2, "cup"], ["lemon", 1, ""], ["apple", 1, ""],
  ["banana", 1, ""], ["blueberries", 1, "cup"], ["eggs", 2, ""], ["milk", 1, "cup"],
  ["yogurt", 1, "cup"], ["chicken breast", 300, "g"], ["salmon", 2, "fillets"], ["cod", 2, "fillets"],
  ["rice", 1, "cup"], ["oats", 1, "cup"], ["pasta", 200, "g"], ["quinoa", 1, "cup"],
  ["lentils", 1, "cup"], ["beans", 1, "can"], ["chickpeas", 1, "can"], ["bread", 2, "slices"],
  ["vegetable broth", 4, "cup"], ["walnuts", 2, "tbsp"], ["honey", 1, "tbsp"], ["cinnamon", 1, "tsp"],
  ["dried herbs", 1, "tsp"], ["black pepper", 1, "pinch"]
];

const STEP_ACTIONS = [
  { label: "Chop", text: "Wash and chop the ingredients into small, easy pieces." },
  { label: "Mix", text: "Mix everything together in a large bowl." },
  { label: "Cook gently", text: "Cook gently over low heat, stirring now and then." },
  { label: "Simmer", text: "Add water or broth and simmer until everything is tender." },
  { label: "Bake", text: "Bake in a preheated oven until golden and cooked through." },
  { label: "Fry", text: "Warm a little oil in a pan and cook until lightly browned." },
  { label: "Blend", text: "Blend until smooth." },
  { label: "Serve", text: "Let it rest for a few minutes, then serve warm." }
];

const DIET_TAGS = ["Low salt", "Lower sugar", "Dairy-free", "Gluten-free", "Vegetarian", "Vegan", "Easy to chew", "High protein"];
const UNIT_OPTIONS = ["", "g", "ml", "tsp", "tbsp", "cup", "pinch", "slices", "cloves", "can", "head", "fillets"];
const WIZARD_STEPS = ["Basics", "Details", "Ingredients", "Steps"];

function readImageFile(file, maxSize = 900, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that photo."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("That file is not a photo."));
      img.onload = () => {
        const ratio = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * ratio));
        canvas.height = Math.max(1, Math.round(img.height * ratio));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function formatAmount(n) {
  const v = Math.round(Number(n || 0) * 100) / 100;
  return Number.isInteger(v) ? String(v) : String(v);
}

function openAddRecipeModal() {
  const root = document.getElementById("modal-root");
  const draft = {
    title: "",
    description: "",
    image: "",
    category: "Everyday",
    prepTime: 30,
    servings: 4,
    difficulty: "Easy",
    calories: 0,
    tags: [],
    ingredients: [],
    steps: []
  };
  let wizardStep = 0;

  const photoBlock = (id, image, label) => `
    <div class="photo-pick">
      ${image ? `<img class="photo-pick-preview" src="${escapeHtml(image)}" alt="Chosen photo" />` : `<div class="photo-pick-empty">No photo yet</div>`}
      <div class="photo-pick-actions">
        <label class="btn-chip-action">
          ${image ? "Change photo" : label}
          <input type="file" accept="image/*" data-photo="${id}" hidden />
        </label>
        ${image ? `<button type="button" class="btn-chip-action subtle" data-act="photo-remove" data-id="${id}">Remove</button>` : ""}
      </div>
    </div>`;

  const sliderRow = (key, label, min, max, step, valueText) => `
    <div class="slider-row">
      <div class="slider-head">
        <label class="form-label" for="wz-${key}">${label}</label>
        <span class="slider-value" id="wz-${key}-out">${escapeHtml(valueText)}</span>
      </div>
      <input class="range-input" type="range" id="wz-${key}" data-slider="${key}" min="${min}" max="${max}" step="${step}" value="${draft[key]}" />
    </div>`;

  const timeText = formatTime;
  const calText = (c) => (c ? `About ${c} kcal` : "Not set");

  function stepBasics() {
    return `
      <div class="form-group">
        <label class="form-label" for="wz-title">What is your recipe called?</label>
        <input class="form-input" id="wz-title" data-field="title" value="${escapeHtml(draft.title)}" placeholder="e.g. Grandma's lentil soup" maxlength="80" />
      </div>
      <div class="form-group">
        <label class="form-label" for="wz-desc">A few words about it (optional)</label>
        <input class="form-input" id="wz-desc" data-field="description" value="${escapeHtml(draft.description)}" placeholder="A warm, comforting bowl" maxlength="140" />
      </div>
      <div class="form-group">
        <div class="form-label">Photo of the finished dish (optional)</div>
        ${photoBlock("dish", draft.image, "Add a photo")}
      </div>`;
  }

  function stepDetails() {
    const cats = ["Everyday", ...HEALTH_CATEGORIES.map((c) => c.id).filter((id) => id !== "Everyday Meals")];
    return `
      <div class="form-group">
        <div class="form-label">What is it good for?</div>
        <div class="chip-grid">
          ${cats.map((c) => `<button type="button" class="chip ${draft.category === c ? "on" : ""}" data-act="category" data-value="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("")}
        </div>
      </div>
      ${sliderRow("prepTime", "How long does it take?", 5, 180, 5, timeText(draft.prepTime))}
      ${sliderRow("servings", "How many servings?", 1, 12, 1, `${draft.servings} ${draft.servings === 1 ? "serving" : "servings"}`)}
      <div class="form-group">
        <div class="form-label">How easy is it?</div>
        <div class="segmented-row">
          ${["Easy", "Medium", "Hard"].map((d) => `<button type="button" class="seg ${draft.difficulty === d ? "on" : ""}" data-act="difficulty" data-value="${d}">${d}</button>`).join("")}
        </div>
      </div>
      ${sliderRow("calories", "Calories per serving (optional)", 0, 900, 10, calText(draft.calories))}
      <div class="form-group">
        <div class="form-label">Tap anything that applies</div>
        <div class="chip-grid">
          ${DIET_TAGS.map((t2) => `<button type="button" class="chip ${draft.tags.includes(t2) ? "on" : ""}" data-act="tag" data-value="${escapeHtml(t2)}">${escapeHtml(t2)}</button>`).join("")}
        </div>
      </div>`;
  }

  function stepIngredients() {
    const has = (name) => draft.ingredients.some((i) => i.item === name);
    return `
      <div class="form-group">
        <div class="form-label">Tap the ingredients you use</div>
        <div class="chip-grid">
          ${COMMON_INGREDIENTS.map(([name]) => `<button type="button" class="chip ${has(name) ? "on" : ""}" data-act="ing-toggle" data-value="${escapeHtml(name)}">${escapeHtml(name)}</button>`).join("")}
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" for="wz-custom-ing">Something else?</label>
        <div class="inline-add">
          <input class="form-input" id="wz-custom-ing" placeholder="e.g. fresh parsley" maxlength="60" />
          <button type="button" class="btn-chip-action" data-act="ing-custom">Add</button>
        </div>
      </div>
      ${draft.ingredients.length ? `<div class="form-label">Set the amounts</div>` : `<p class="hint">Your chosen ingredients will appear here.</p>`}
      <div class="ing-list">
        ${draft.ingredients.map((ing, i) => `
          <div class="ing-row">
            <div class="ing-name">${escapeHtml(ing.item)}</div>
            <div class="stepper" role="group" aria-label="Amount of ${escapeHtml(ing.item)}">
              <button type="button" data-act="amt-minus" data-i="${i}" aria-label="Less">&minus;</button>
              <span>${formatAmount(ing.amount)}</span>
              <button type="button" data-act="amt-plus" data-i="${i}" aria-label="More">+</button>
            </div>
            <select class="form-select unit-select" data-unit="${i}" aria-label="Unit">
              ${UNIT_OPTIONS.map((u) => `<option value="${u}" ${ing.unit === u ? "selected" : ""}>${u || "pieces"}</option>`).join("")}
            </select>
            <button type="button" class="icon-remove" data-act="ing-remove" data-i="${i}" aria-label="Remove ${escapeHtml(ing.item)}">&times;</button>
          </div>`).join("")}
      </div>`;
  }

  function stepSteps() {
    return `
      <div class="form-group">
        <div class="form-label">Tap to add a step, then adjust it if you like</div>
        <div class="chip-grid">
          ${STEP_ACTIONS.map((a, i) => `<button type="button" class="chip plus" data-act="step-add" data-i="${i}">+ ${a.label}</button>`).join("")}
          <button type="button" class="chip plus" data-act="step-add" data-i="-1">+ My own step</button>
        </div>
      </div>
      ${draft.steps.length ? "" : `<p class="hint">Your steps will appear here, in order.</p>`}
      ${draft.steps.map((st, i) => `
        <div class="step-edit">
          <div class="step-edit-head">
            <strong>Step ${i + 1}</strong>
            <span class="step-edit-tools">
              <button type="button" data-act="step-remove" data-i="${i}" aria-label="Remove step">&times;</button>
            </span>
          </div>
          <input class="form-input" data-step-field="title" data-i="${i}" value="${escapeHtml(st.title)}" placeholder="Short name, e.g. Chop" maxlength="50" />
          <textarea class="form-textarea" data-step-field="instruction" data-i="${i}" rows="2" placeholder="What to do">${escapeHtml(st.instruction)}</textarea>
          <div class="slider-row compact">
            <div class="slider-head"><span class="form-label">Time for this step</span><span class="slider-value" id="wz-stepmin-${i}">${st.minutes ? timeText(st.minutes) : "No timing"}</span></div>
            <input class="range-input" type="range" min="0" max="90" step="5" value="${st.minutes || 0}" data-step-minutes="${i}" aria-label="Minutes for step ${i + 1}" />
          </div>
          ${photoBlock(`step-${i}`, st.image, "Add a photo of this step")}
        </div>`).join("")}`;
  }

  function paint(keepScroll = true) {
    const sheetOld = root.querySelector(".modal-sheet");
    const scroll = keepScroll && sheetOld ? sheetOld.scrollTop : 0;
    const bodies = [stepBasics, stepDetails, stepIngredients, stepSteps];
    root.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-sheet" id="wizard-sheet">
          <div class="modal-header">
            <h3 class="modal-title">Add your own recipe</h3>
            <button id="modal-close-btn" style="font-size:1.6rem;" aria-label="Close">&times;</button>
          </div>
          <ol class="wizard-progress" aria-label="Progress">
            ${WIZARD_STEPS.map((n, i) => `<li class="${i === wizardStep ? "current" : i < wizardStep ? "done" : ""}"><span>${i + 1}</span>${n}</li>`).join("")}
          </ol>
          <div class="wizard-body">${bodies[wizardStep]()}</div>
          <div class="wizard-footer">
            ${wizardStep > 0 ? `<button type="button" class="btn-prev" data-act="back">&lsaquo; Back</button>` : `<span></span>`}
            ${wizardStep < WIZARD_STEPS.length - 1
              ? `<button type="button" class="btn-primary wz-next" data-act="next">Next &rsaquo;</button>`
              : `<button type="button" class="btn-primary wz-next" data-act="save">Save recipe</button>`}
          </div>
        </div>
      </div>`;
    document.getElementById("modal-close-btn").onclick = closeModal;
    document.getElementById("modal-backdrop").onclick = (e) => {
      if (e.target.id === "modal-backdrop") closeModal();
    };
    const sheet = document.getElementById("wizard-sheet");
    if (sheet) sheet.scrollTop = scroll;
  }

  function validate(stepIndex) {
    if (stepIndex === 0 && !draft.title.trim()) return "Please give your recipe a name.";
    if (stepIndex === 2 && draft.ingredients.length === 0) return "Please tap at least one ingredient.";
    if (stepIndex === 3 && draft.steps.length === 0) return "Please add at least one step.";
    return "";
  }

  async function save() {
    const problem = validate(0) || validate(2) || validate(3);
    if (problem) return showToast(problem);
    const tags = [...new Set([...(draft.category !== "Everyday" ? [draft.category] : []), ...draft.tags])];
    const steps = draft.steps.map((st, i) => ({
      title: st.title.trim() || `Step ${i + 1}`,
      instruction: (st.instruction.trim() || "Continue with the recipe.") + (st.minutes ? ` This takes about ${st.minutes} minutes.` : ""),
      image: st.image || ""
    }));
    try {
      const data = await api("/api/recipes", {
        method: "POST",
        body: JSON.stringify({
          title: draft.title.trim(),
          description: draft.description.trim(),
          category: draft.category,
          prepTime: draft.prepTime,
          servings: draft.servings,
          difficulty: draft.difficulty,
          dietaryNotes: tags.join(" · ") || "Homemade",
          tags,
          imageUrl: draft.image,
          ingredients: draft.ingredients,
          steps,
          nutrition: draft.calories ? { calories: draft.calories } : {}
        })
      });
      state.recipes.push(data.recipe);
      closeModal();
      state.selectedRecipeId = data.recipe.id;
      state.detailTab = "ingredients";
      state.screen = "detail";
      render();
      showToast("Recipe saved!");
    } catch (err) {
      showToast(err.message);
    }
  }

  root.onclick = (e) => {
    if (!document.getElementById("wizard-sheet")) return;
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const act = btn.dataset.act;
    const i = Number(btn.dataset.i);
    switch (act) {
      case "back": wizardStep -= 1; paint(false); break;
      case "next": {
        const problem = validate(wizardStep);
        if (problem) return showToast(problem);
        wizardStep += 1;
        paint(false);
        break;
      }
      case "save": save(); break;
      case "category": draft.category = btn.dataset.value; paint(); break;
      case "difficulty": draft.difficulty = btn.dataset.value; paint(); break;
      case "tag": {
        const v = btn.dataset.value;
        draft.tags = draft.tags.includes(v) ? draft.tags.filter((x) => x !== v) : [...draft.tags, v];
        paint();
        break;
      }
      case "ing-toggle": {
        const name = btn.dataset.value;
        if (draft.ingredients.some((x) => x.item === name)) {
          draft.ingredients = draft.ingredients.filter((x) => x.item !== name);
        } else {
          const [, amount, unit] = COMMON_INGREDIENTS.find((c) => c[0] === name);
          draft.ingredients.push({ amount, unit, item: name });
        }
        paint();
        break;
      }
      case "ing-custom": {
        const input = document.getElementById("wz-custom-ing");
        const name = (input.value || "").trim();
        if (!name) return showToast("Type an ingredient first.");
        draft.ingredients.push({ amount: 1, unit: "", item: name });
        paint();
        break;
      }
      case "ing-remove": draft.ingredients.splice(i, 1); paint(); break;
      case "amt-plus":
      case "amt-minus": {
        const ing = draft.ingredients[i];
        const stepSize = ing.unit === "g" || ing.unit === "ml" ? 50 : 0.5;
        ing.amount = Math.max(0, Math.round((Number(ing.amount) + (act === "amt-plus" ? stepSize : -stepSize)) * 100) / 100);
        paint();
        break;
      }
      case "step-add": {
        const action = STEP_ACTIONS[i];
        draft.steps.push({ title: action ? action.label : "", instruction: action ? action.text : "", minutes: 0, image: "" });
        paint();
        break;
      }
      case "step-remove": draft.steps.splice(i, 1); paint(); break;
      case "photo-remove": {
        if (btn.dataset.id === "dish") draft.image = "";
        else draft.steps[Number(btn.dataset.id.split("-")[1])].image = "";
        paint();
        break;
      }
    }
  };

  root.oninput = (e) => {
    if (!document.getElementById("wizard-sheet")) return;
    const el = e.target;
    if (el.dataset.field) draft[el.dataset.field] = el.value;
    if (el.dataset.stepField) draft.steps[Number(el.dataset.i)][el.dataset.stepField] = el.value;
    if (el.dataset.slider) {
      const key = el.dataset.slider;
      draft[key] = Number(el.value);
      const out = document.getElementById(`wz-${key}-out`);
      if (out) {
        out.textContent =
          key === "prepTime" ? timeText(draft.prepTime)
          : key === "servings" ? `${draft.servings} ${draft.servings === 1 ? "serving" : "servings"}`
          : calText(draft.calories);
      }
    }
    if (el.dataset.stepMinutes !== undefined) {
      const idx = Number(el.dataset.stepMinutes);
      draft.steps[idx].minutes = Number(el.value);
      const out = document.getElementById(`wz-stepmin-${idx}`);
      if (out) out.textContent = draft.steps[idx].minutes ? timeText(draft.steps[idx].minutes) : "No timing";
    }
  };

  root.onchange = async (e) => {
    if (!document.getElementById("wizard-sheet")) return;
    const el = e.target;
    if (el.dataset.unit !== undefined) {
      draft.ingredients[Number(el.dataset.unit)].unit = el.value;
    }
    if (el.dataset.photo && el.files && el.files[0]) {
      try {
        const dataUrl = await readImageFile(el.files[0]);
        if (el.dataset.photo === "dish") draft.image = dataUrl;
        else draft.steps[Number(el.dataset.photo.split("-")[1])].image = dataUrl;
        paint();
      } catch (err) {
        showToast(err.message);
      }
    }
  };

  paint(false);
}

// ---------- EVENT BINDING ----------
function bindEvents() {
  bindSetup();
  document.querySelectorAll("[data-eye]").forEach((eye) => {
    eye.onclick = () => {
      const input = document.getElementById(eye.dataset.eye);
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      eye.innerHTML = eyeIcon(!show);
      eye.setAttribute("aria-label", show ? "Hide password" : "Show password");
      eye.setAttribute("aria-pressed", String(show));
    };
  });

  if (document.getElementById("pw-rules")) {
    ["auth-password", "auth-confirm"].forEach((id) => {
      document.getElementById(id).addEventListener("input", updatePasswordRules);
    });
    updatePasswordRules();
  }

  const showMore = document.getElementById("show-more-btn");
  if (showMore) {
    showMore.onclick = () => {
      const top = window.scrollY;
      state.visibleCount += PAGE_SIZE;
      render();
      window.scrollTo(0, top);
    };
  }

  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.onclick = () => {
      const target = el.getAttribute("data-nav");
      if (target === "recipes" || target === "favorites") {
        state.onlyMine = false;
        state.searchQuery = "";
        state.activeCategory = "All";
        state.screen = target === "favorites" ? "favorites" : "recipes";
      } else {
        state.screen = target;
      }
      render();
      window.scrollTo(0, 0);
    };
  });

  document.querySelectorAll("[data-action='all-recipes']").forEach((el) => {
    el.onclick = () => {
      state.onlyMine = false;
      state.searchQuery = "";
      state.activeCategory = "All";
      state.screen = "recipes";
      render();
    };
  });

  document.querySelectorAll("[data-action='my-recipes']").forEach((el) => {
    el.onclick = () => {
      state.onlyMine = true;
      state.activeCategory = "All";
      state.screen = "recipes";
      render();
    };
  });

  document.querySelectorAll("[data-need]").forEach((el) => {
    el.onclick = () => {
      state.onlyMine = false;
      state.searchQuery = "";
      state.activeCategory = el.getAttribute("data-need");
      state.visibleCount = PAGE_SIZE;
      state.screen = "recipes";
      render();
      window.scrollTo(0, 0);
    };
  });

  const heroBanner = document.getElementById("hero-healthy-banner");
  if (heroBanner) {
    heroBanner.onclick = () => {
      state.onlyMine = false;
      state.activeCategory = "Heart Healthy";
      state.screen = "recipes";
      render();
    };
  }

  // Auth form
  const authForm = document.getElementById("auth-form");
  if (authForm) {
    authForm.onsubmit = async (e) => {
      e.preventDefault();
      const mode = authForm.getAttribute("data-mode");
      const fd = new FormData(authForm);
      if (mode !== "login" && !updatePasswordRules()) {
        showToast("Please follow the password rules and type the same password twice.");
        return;
      }
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      try {
        const res = await api(endpoint, {
          method: "POST",
          body: JSON.stringify({
            name: fd.get("name"),
            email: fd.get("email"),
            password: fd.get("password"),
            confirmPassword: mode === "login" ? undefined : fd.get("confirmPassword")
          })
        });
        if (res.token) localStorage.setItem("ec_token", res.token);
        await bootstrap();
        if (mode === "login") {
          state.screen = "home";
        } else {
          state.setup = { step: 0, healthGoals: [], dietPreference: "No restriction", foodRestrictions: "" };
          state.screen = "setup";
        }
        render();
      } catch (err) {
        showToast(err.message);
      }
    };
  }

  // Search inputs
  const homeSearch = document.getElementById("home-search-input");
  if (homeSearch) {
    homeSearch.onkeydown = (e) => {
      if (e.key === "Enter") {
        state.searchQuery = e.target.value;
        state.screen = "recipes";
        render();
      }
    };
  }

  const recipesSearch = document.getElementById("recipes-search-input");
  if (recipesSearch) {
    recipesSearch.oninput = (e) => {
      state.searchQuery = e.target.value;
      render();
    };
  }

  // Category filter pills
  document.querySelectorAll("[data-filter-cat]").forEach((btn) => {
    btn.onclick = () => {
      state.activeCategory = btn.getAttribute("data-filter-cat");
      state.visibleCount = PAGE_SIZE;
      render();
    };
  });

  // Open recipe detail
  document.querySelectorAll("[data-open-recipe]").forEach((card) => {
    const openCard = () => {
      state.selectedRecipeId = Number(card.getAttribute("data-open-recipe"));
      const recipe = state.recipes.find((r) => r.id === state.selectedRecipeId);
      state.detailServings = recipe?.servings || 4;
      state.detailTab = "ingredients";
      state.screen = "detail";
      render();
      window.scrollTo(0, 0);
    };
    card.onkeydown = (e) => {
      if ((e.key === "Enter" || e.key === " ") && !e.target.closest("[data-toggle-fav]")) {
        e.preventDefault();
        openCard();
      }
    };
    card.onclick = (e) => {
      if (e.target.closest("[data-toggle-fav]")) return;
      const rid = Number(card.getAttribute("data-open-recipe"));
      const recipe = state.recipes.find((r) => r.id === rid);
      state.prevScreen = state.screen;
      state.selectedRecipeId = rid;
      state.detailTab = "ingredients";
      state.detailServings = recipe?.servings || 4;
      state.screen = "detail";
      render();
      window.scrollTo(0, 0);
    };
  });

  // Toggle favorite
  document.querySelectorAll("[data-toggle-fav]").forEach((btn) => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      const recipeId = Number(btn.getAttribute("data-toggle-fav"));
      try {
        const res = await api("/api/favorites/toggle", {
          method: "POST",
          body: JSON.stringify({ recipeId })
        });
        state.favorites = res.favorites;
        render();
      } catch (err) {
        showToast(err.message);
      }
    };
  });

  // Recipe detail controls
  const detailBack = document.getElementById("detail-back-btn");
  if (detailBack) {
    detailBack.onclick = () => {
      state.screen = state.prevScreen || "recipes";
      render();
    };
  }

  const mineBack = document.getElementById("mine-back-btn");
  if (mineBack) {
    mineBack.onclick = () => {
      state.onlyMine = false;
      state.screen = "home";
      render();
      window.scrollTo(0, 0);
    };
  }

  const servingsSelect = document.getElementById("servings-select");
  if (servingsSelect) {
    servingsSelect.onchange = (e) => {
      state.detailServings = Number(e.target.value);
      render();
    };
  }

  document.querySelectorAll("[data-detail-tab]").forEach((tab) => {
    tab.onclick = () => {
      state.detailTab = tab.getAttribute("data-detail-tab");
      render();
    };
  });

  document.querySelectorAll("[data-check-ing]").forEach((cb) => {
    cb.onchange = () => {
      const idx = cb.getAttribute("data-check-ing");
      const rid = state.selectedRecipeId;
      state.checkedIngredients[rid] = state.checkedIngredients[rid] || {};
      state.checkedIngredients[rid][idx] = cb.checked;
      render();
    };
  });

  const addShopBtn = document.getElementById("add-recipe-to-shop-btn");
  if (addShopBtn) {
    addShopBtn.onclick = async () => {
      const recipe = state.recipes.find((r) => r.id === state.selectedRecipeId);
      if (!recipe) return;
      const ratio = (state.detailServings || recipe.servings || 4) / (recipe.servings || 4);
      const lines = recipe.ingredients.map((ing) =>
        [formatScaledAmount(ing.amount, ratio, ing.item, ing.unit), ing.unit, ing.item].filter(Boolean).join(" ")
      );
      try {
        const res = await api("/api/shopping", {
          method: "POST",
          body: JSON.stringify({ items: lines })
        });
        state.shoppingItems = res.shoppingItems;
        showToast("Ingredients added to Shopping List!");
      } catch (err) {
        showToast(err.message);
      }
    };
  }

  const openNotes = document.getElementById("open-notes-btn");
  if (openNotes) {
    openNotes.onclick = () => openNotesModal(state.selectedRecipeId);
  }

  const startCook = document.getElementById("start-cooking-btn");
  if (startCook) {
    startCook.onclick = () => {
      state.cookStepIndex = 0;
      state.screen = "cook";
      render();
      window.scrollTo(0, 0);
    };
  }

  // Step-by-step guided cooking
  const backDetail = document.getElementById("back-to-detail-btn");
  if (backDetail) {
    backDetail.onclick = () => {
      state.screen = "detail";
      render();
    };
  }

  const prevStep = document.getElementById("cook-prev-btn");
  if (prevStep) {
    prevStep.onclick = () => {
      if (state.cookStepIndex > 0) {
        state.cookStepIndex--;
        render();
      }
    };
  }

  const nextStep = document.getElementById("cook-next-btn");
  if (nextStep) {
    nextStep.onclick = () => {
      const recipe = state.recipes.find((r) => r.id === state.selectedRecipeId);
      const total = recipe?.steps?.length || 1;
      if (state.cookStepIndex < total - 1) {
        state.cookStepIndex++;
        render();
      } else {
        state.screen = "detail";
        render();
        showToast("Great job! Enjoy your meal!");
      }
    };
  }

  // Meal planner
  const prevWeek = document.getElementById("prev-week-btn");
  if (prevWeek) {
    prevWeek.onclick = () => {
      state.weekOffset--;
      render();
    };
  }

  const nextWeek = document.getElementById("next-week-btn");
  if (nextWeek) {
    nextWeek.onclick = () => {
      state.weekOffset++;
      render();
    };
  }

  document.querySelectorAll("[data-select-date]").forEach((btn) => {
    btn.onclick = () => {
      state.selectedDate = btn.getAttribute("data-select-date");
      render();
    };
  });

  document.querySelectorAll("[data-open-meal-picker]").forEach((btn) => {
    btn.onclick = () => {
      openMealPickerModal(btn.getAttribute("data-open-meal-picker"));
    };
  });

  document.querySelectorAll("[data-remove-plan]").forEach((btn) => {
    btn.onclick = async () => {
      const id = btn.getAttribute("data-remove-plan");
      try {
        const res = await api(`/api/planner/${id}`, { method: "DELETE" });
        state.mealPlans = res.mealPlans;
        render();
      } catch (err) {
        showToast(err.message);
      }
    };
  });

  const exportDayShop = document.getElementById("export-day-shopping-btn");
  if (exportDayShop) {
    exportDayShop.onclick = async () => {
      const dayPlans = state.mealPlans.filter((p) => p.planDate === state.selectedDate);
      const items = [];
      for (const p of dayPlans) {
        const r = state.recipes.find((rec) => rec.id === p.recipeId);
        if (r) {
          for (const ing of r.ingredients) {
            items.push([ing.amount, ing.unit, ing.item].filter(Boolean).join(" "));
          }
        }
      }
      try {
        const res = await api("/api/shopping", {
          method: "POST",
          body: JSON.stringify({ items })
        });
        state.shoppingItems = res.shoppingItems;
        showToast("Day's ingredients sent to Shopping List!");
      } catch (err) {
        showToast(err.message);
      }
    };
  }

  // Shopping list
  const addShopForm = document.getElementById("add-shopping-form");
  if (addShopForm) {
    addShopForm.onsubmit = async (e) => {
      e.preventDefault();
      const inp = document.getElementById("new-shopping-input");
      const text = inp.value.trim();
      if (!text) return;
      try {
        const res = await api("/api/shopping", {
          method: "POST",
          body: JSON.stringify({ text })
        });
        state.shoppingItems = res.shoppingItems;
        render();
      } catch (err) {
        showToast(err.message);
      }
    };
  }

  document.querySelectorAll("[data-toggle-shop]").forEach((cb) => {
    cb.onchange = async () => {
      const id = cb.getAttribute("data-toggle-shop");
      try {
        const res = await api(`/api/shopping/${id}`, { method: "PATCH" });
        state.shoppingItems = res.shoppingItems;
        render();
      } catch (err) {
        showToast(err.message);
      }
    };
  });

  const clearChecked = document.getElementById("clear-checked-btn");
  if (clearChecked) {
    clearChecked.onclick = async () => {
      try {
        const res = await api("/api/shopping/clear-checked", { method: "POST" });
        state.shoppingItems = res.shoppingItems;
        render();
      } catch (err) {
        showToast(err.message);
      }
    };
  }

  // Add Recipe triggers (mobile tiles, profile row, desktop top bar button)
  document.querySelectorAll("[data-open-add-recipe]").forEach((btn) => {
    btn.onclick = openAddRecipeModal;
  });

  // Profile controls
  const editPrefs = document.getElementById("open-edit-prefs-btn");
  if (editPrefs) editPrefs.onclick = openPreferencesModal;

  const langSelect = document.getElementById("profile-lang-select");
  if (langSelect) {
    langSelect.onchange = async (e) => {
      try {
        const res = await api("/api/profile", {
          method: "PATCH",
          body: JSON.stringify({ language: e.target.value })
        });
        state.user = res.user;
        render();
      } catch (err) {
        showToast(err.message);
      }
    };
  }

  const scaleSlider = document.getElementById("text-scale-slider");
  if (scaleSlider) {
    scaleSlider.oninput = (e) => {
      const val = Number(e.target.value);
      applyTextScale(val);
      const lbl = document.getElementById("text-scale-label");
      if (lbl) lbl.textContent = `${val}%`;
    };
    scaleSlider.onchange = async (e) => {
      const val = Number(e.target.value);
      try {
        const res = await api("/api/profile", {
          method: "PATCH",
          body: JSON.stringify({ textScale: val })
        });
        state.user = res.user;
      } catch {
        // ignore
      }
    };
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.onclick = async () => {
      await api("/api/auth/logout", { method: "POST" }).catch(() => {});
      localStorage.removeItem("ec_token");
      state.user = null;
      state.favorites = [];
      state.mealPlans = [];
      state.shoppingItems = [];
      applyTextScale(100);
      state.screen = "onboarding";
      render();
    };
  }
}

let lastRenderedScreen = null;

function render() {
  const app = document.getElementById("app");
  if (!app) return;

  if (!state.user && !["onboarding", "login", "register"].includes(state.screen)) {
    state.screen = "onboarding";
  }

  let html = "";
  switch (state.screen) {
    case "onboarding":
      html = renderOnboarding();
      break;
    case "login":
      html = renderAuthScreen("login");
      break;
    case "register":
      html = renderAuthScreen("register");
      break;
    case "setup":
      html = renderSetup();
      break;
    case "home":
      html = renderHome();
      break;
    case "recipes":
      html = renderRecipesScreen(false);
      break;
    case "favorites":
      html = renderRecipesScreen(true);
      break;
    case "planner":
      html = renderPlannerScreen();
      break;
    case "shopping":
      html = renderShoppingScreen();
      break;
    case "detail":
      html = renderRecipeDetail();
      break;
    case "cook":
      html = renderCookScreen();
      break;
    case "profile":
      html = renderProfileScreen();
      break;
    default:
      html = renderHome();
  }

  // Remember scroll position and whether the user is typing in the search box,
  // because replacing innerHTML would otherwise reset both.
  const prevScrollY = window.scrollY;
  const sameScreen = lastRenderedScreen === state.screen;
  const searchEl = document.activeElement;
  const hadSearchFocus = Boolean(searchEl && searchEl.id === "recipes-search-input");
  const selStart = hadSearchFocus ? searchEl.selectionStart : null;
  const selEnd = hadSearchFocus ? searchEl.selectionEnd : null;

  app.innerHTML = html;
  bindEvents();
  syncHistory();

  // Same screen re-render (favourite, filter, typing...): stay where you were.
  if (sameScreen) window.scrollTo(0, prevScrollY);

  // Only keep focus in the search box if it already had focus.
  if (hadSearchFocus) {
    const input = document.getElementById("recipes-search-input");
    if (input) {
      input.focus();
      try { input.setSelectionRange(selStart, selEnd); } catch (e) {}
    }
  }
  lastRenderedScreen = state.screen;
}

// ---------- BROWSER BACK AND FORWARD ----------
// Every new screen is added to the browser history, so the back and forward buttons work.
let lastHistoryKey = null;
let restoringHistory = false;

function historySnapshot() {
  return {
    screen: state.screen,
    selectedRecipeId: state.selectedRecipeId,
    onlyMine: state.onlyMine,
    prevScreen: state.prevScreen
  };
}

function syncHistory() {
  const snapshot = historySnapshot();
  const key = JSON.stringify(snapshot);
  if (key === lastHistoryKey) return;
  if (lastHistoryKey === null || restoringHistory) history.replaceState(snapshot, "");
  else history.pushState(snapshot, "");
  lastHistoryKey = key;
}

window.addEventListener("popstate", (event) => {
  const snapshot = event.state;
  if (!snapshot) return;
  closeModal();
  state.screen = snapshot.screen;
  state.selectedRecipeId = snapshot.selectedRecipeId;
  state.onlyMine = Boolean(snapshot.onlyMine);
  state.prevScreen = snapshot.prevScreen || "recipes";
  if (state.onlyMine) { state.activeCategory = "All"; state.searchQuery = ""; }
  if (state.user && ["onboarding", "login", "register"].includes(state.screen)) state.screen = "home";
  if (state.screen === "setup" && !state.setup) state.screen = "home";
  if ((state.screen === "detail" || state.screen === "cook") && !state.recipes.some((r) => r.id === state.selectedRecipeId)) {
    state.screen = "recipes";
  }
  restoringHistory = true;
  render();
  restoringHistory = false;
  window.scrollTo(0, 0);
});

async function bootstrap() {
  try {
    const data = await api("/api/auth/me");
    state.user = data.user || null;
    state.recipes = data.recipes || [];
    state.favorites = data.favorites || [];
    state.mealPlans = data.mealPlans || [];
    state.shoppingItems = data.shoppingItems || [];
    if (state.user) {
      applyTextScale(state.user.textScale || 100);
      if (["onboarding", "login", "register"].includes(state.screen)) {
        state.screen = "home";
      }
    }
  } catch (err) {
    console.error("Bootstrap error:", err);
  }
  render();
}

bootstrap();