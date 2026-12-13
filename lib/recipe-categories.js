// Sorts recipes into health groups by looking at their ingredients.
// This is a general guide only. It is not a medical or nutritional analysis.

const re = (words) => new RegExp(`\\b(${words})\\b`, "i");

const PROCESSED = re("bacon|sausages?|chorizo|ham|salami|pepperoni|prosciutto|pancetta|hot ?dogs?|corned beef|spam|black pudding|kielbasa|jam[oó]n|morcilla|kabanos|salumi|mortadella");
const RED_MEAT = re("beef|pork|lamb|goat|mutton|veal|venison|oxtail|meat|shanks?|shin|chuck|sirloin|rump|short loin|pork loin|lamb loin|chops|flank|hock|gammon|trotters|rabbit|frogs?|venison|quail|pheasant|partridge|liver|kidneys(?! beans)|tripe|ribs|brisket|duck|goose|steaks?(?! (of )?(tuna|salmon|cod))|mince");
const POULTRY = re("chicken|turkey");
const OILY_FISH = re("salmon|mackerel|sardines?|trout|herring|anchov(y|ies)|tuna|pilchards?|kippers?");
const SEAFOOD = re("fish|cod|haddock|hake|pollock|sea ?bass|bream|prawns?|shrimps?|mussels|squid|crab|lobster|clams|scallops|oysters|monkfish|codfish|conchs?|prahok|seafood|whitebait|basa|tilapia|swordfish|snails?|escargots?|octopus|eels?|herrings?|snapper|catfish|carp|pike|perch|barramundi|ackee and saltfish|saltfish|roe|caviar|crayfish|langoustines?");
const LEGUMES = re("lentils?|chickpeas?|kidney beans|black beans|cannellini|haricot|butter beans|broad beans|borlotti|pinto beans|fava|split peas|tofu|tempeh|edamame");
const VEG = re("onions?|shallots?|leeks?|carrots?|celery|tomato(es)?|peppers?|courgettes?|zucchini|aubergines?|eggplant|spinach|kale|chard|cabbage|broccoli|cauliflower|peas|green beans|mushrooms?|squash|pumpkin|sweet potato(es)?|beetroot|cucumber|lettuce|rocket|asparagus|okra|parsnips?|turnips?|swede|pak choi|bok choy|bean ?sprouts|fennel|radish(es)?|sprouts");
const GREENS = re("spinach|kale|chard|broccoli|collard|pak choi|bok choy|rocket|watercress|cabbage");
const EYE = re("spinach|kale|chard|carrots?|sweet potato(es)?|pumpkin|butternut|red pepper|yellow pepper|broccoli|peas|eggs?|apricots?|mango");
const WHOLE = re("oats?|oatmeal|barley|quinoa|bulgur|buckwheat|brown rice|wholemeal|whole ?wheat|whole ?grain|flax|linseed|chia");
const NUTS = re("walnuts?|almonds?|pecans?|hazelnuts?|pistachios?|cashews?|peanuts?|pine nuts|nuts");
const BERRIES = re("blueberr(y|ies)|strawberr(y|ies)|raspberr(y|ies)|blackberr(y|ies)");
const SATURATED = re("lard|ghee|suet|dripping|double cream|heavy cream|clotted cream|sour cream|creme fraiche|mascarpone|cream cheese|coconut cream|coconut milk|puff pastry|shortcrust pastry|shortening|cream|cheddar|gruyere|brie|stilton");
const BUTTER = /(?<!peanut |almond )\bbutter\b(?! ?(beans?|nut|milk|squash|lettuce))/i;
const SWEET = re("sugar|honey|syrup|treacle|molasses|jam|marmalade|chocolate|condensed milk|custard|caramel|icing|marshmallows?|nutella|ice ?cream|juice(?! of (a )?(lemon|lime))");
const REFINED = re("flour|pasta|spaghetti|penne|macaroni|fettuccine|tagliatelle|linguine|lasagne( sheets)?|noodles|bread|breadcrumbs|buns?|rolls|tortillas?|pastry|white rice|basmati rice|jasmine rice|potato(es)?|cassava|cassaba|yautia|yams?|yuca|plantains?|taro|couscous|gnocchi|rice|semolina|toast");
const SALTY = re("soy sauce|fish sauce|oyster sauce|stock|bouillon|feta|parmesan|halloumi|olives|capers|anchov(y|ies)|miso|gravy|pickles?|worcestershire|salted|smoked|teriyaki|ketchup|cheese|shrimp paste|dried shrimps?|mustard|saltfish|sauce");
const GLUTEN = re("flour|bread|breadcrumbs|pasta|spaghetti|penne|macaroni|fettuccine|tagliatelle|linguine|lasagne|noodles|couscous|bulgur|barley|rye|wheat|semolina|pastry|tortillas?|pitta|naan|buns?|rolls|biscuits?|crackers|soy sauce|beer|ale|stock|bouillon|gnocchi|wraps?|filo|digestives|toast|knafeh|farfalle|fusilli|rigatoni|cookies|taco shells|phyllo|pita|grape nut|krispies|christmas pudding|gravy|challah|matzo|pretzels|wafers|farro|spelt|freekeh|vermicelli|orzo|panko|malt|roti|muffins?|sponge|suet|dumplings?|wonton|egg roll|baguette|brioche|croissants?|ciabatta|focaccia|bagels?|worcestershire|sausages?|oats?");
const DAIRY_CALCIUM = re("(?<!coconut )milk|yogh?urt|cheese|parmesan|mozzarella|ricotta|paneer|sardines?|tofu");
const SPICY = re("chill?i(es)?|cayenne|jalapenos?|scotch bonnet|harissa|sriracha|hot sauce|curry paste|gochujang|wasabi");
const ANTI_INFLAM = re("turmeric|ginger|olive oil|walnuts?|blueberr(y|ies)|spinach|kale|broccoli|garlic");
const TOUGH = re("steaks?|ribs|brisket|nuts|walnuts?|almonds?|peanuts?|pecans?|hazelnuts?|cashews?|popcorn|baguette|crusty|bacon|squid|corn on the cob|seeds");

export const HEALTH_INFO = [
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

const KNOWN = new Set(HEALTH_INFO.map((c) => c.id));

export function categorizeRecipe(recipe) {
  const items = (recipe.ingredients || []).map((i) => String(i.item || ""));
  const title = String(recipe.title || "");
  const method = (recipe.steps || []).map((s) => s.instruction || "").join(" ");
  const meal = String(recipe.category || "");

  const found = (rx) => items.filter((i) => rx.test(i));
  const has = (rx) => found(rx).length > 0;
  const count = (rx) => new Set(found(rx).map((i) => i.toLowerCase())).size;
  const names = (rx) => [...new Set(found(rx).map((i) => i.toLowerCase()))].slice(0, 3).join(", ");

  const stockFree = items.filter((i) => !/stock|sauce|seasoning/i.test(i));
  const meatIn = (rx) => stockFree.some((i) => rx.test(i));
  const processed = meatIn(PROCESSED);
  const redMeat = meatIn(RED_MEAT);
  const meatOrFish = processed || redMeat || meatIn(POULTRY) || meatIn(OILY_FISH) || meatIn(SEAFOOD) ||
    has(/gelatine?|fish sauce|oyster sauce|chicken stock|beef stock|fish stock/i);

  const dessert = meal === "Dessert" || /\b(cake|pudding|cookies?|brownies?|tart|ice cream|cheesecake|fudge|crumble|doughnuts?)\b/i.test(title);
  const deepFried = /deep.?fr|deep fat fryer|\bfryer\b|inch(es)? of (\w+ )?oil|oil (to|reaches) \d{3}|heat (the )?oil to \d{3}/i.test(method) ||
    (/\b(fried|fritters?|chips|chick.?fil)\b/i.test(title) && !/stir|rice|air/i.test(title));
  const saturated = has(SATURATED) || has(BUTTER);
  const sweet = has(SWEET);
  const vegCount = count(VEG);
  const heavySalt = (recipe.ingredients || []).some((i) =>
    /\bsalt\b/i.test(i.item) && !/unsalted/i.test(i.item) &&
    !/taste|pinch|dash|sprinkl|season/i.test(i.unit || "") &&
    !(Number(i.amount) <= 0.5 && /^(tsp|teaspoon)?s?$/i.test(String(i.unit || "").trim())));

  const reasons = {};
  const add = (id, why) => { reasons[id] = why; };

  const light = !dessert && !processed && !saturated && !deepFried;
  const lean = light && !redMeat;

  const saltySauce = has(/soy sauce|fish sauce|oyster sauce|bouillon|stock cube/i);
  if (lean && !heavySalt && !saltySauce && (vegCount >= 3 || has(OILY_FISH) || has(LEGUMES))) {
    add("Heart Healthy", `Contains ${names(OILY_FISH) || names(LEGUMES) || names(VEG)} and no butter, cream or red meat.`);
  }
  if (lean && !has(/egg yolks?/i) && (has(LEGUMES) || has(WHOLE) || has(NUTS) || vegCount >= 4)) {
    add("Cholesterol Lowering", `Fibre from ${names(LEGUMES) || names(WHOLE) || names(NUTS) || names(VEG)}, with little saturated fat.`);
  }
  if (!dessert && !processed && !heavySalt && !has(SALTY) && !has(/seasoning|curry paste|salt fish/i)) {
    add("Lower Salt", "No salty ready made ingredients. Leave out any added salt.");
  }
  if (lean && !sweet && !has(REFINED) && (vegCount >= 2 || has(LEGUMES))) {
    add("Diabetes Friendly", "No added sugar, white flour, rice, pasta, bread or potato.");
  }
  const brain = new RegExp(`${OILY_FISH.source}|${GREENS.source}|\\bwalnuts?\\b|${BERRIES.source}`, "i");
  if (light && has(brain)) add("Brain Health", `Contains ${names(brain)}.`);
  if (lean && !sweet && (has(OILY_FISH) || count(ANTI_INFLAM) >= 3)) {
    add("Joint & Anti-Inflammatory", `Contains ${names(OILY_FISH) || names(ANTI_INFLAM)}.`);
  }
  if (light && (has(DAIRY_CALCIUM) || count(GREENS) >= 2)) {
    add("Bone Health", `Calcium from ${names(DAIRY_CALCIUM) || names(GREENS)}.`);
  }
  if (light && count(EYE) >= 2) add("Eye Health", `Contains ${names(EYE)}.`);
  if (lean && !has(SPICY) && (has(LEGUMES) || has(WHOLE) || vegCount >= 4)) {
    add("Digestive Friendly", `Fibre from ${names(LEGUMES) || names(WHOLE) || names(VEG)}.`);
  }
  if (/\b(soup|stew|mash|porridge|smoothie|mousse|risotto|puree|pur[ée]e|custard|rice pudding|dahl?|congee|chowder|broth|casserole)\b/i.test(title) && !has(TOUGH)) {
    add("Soft & Easy to Chew", "A soft style of dish without nuts or tough cuts. Check the texture first.");
  }
  const protein = new RegExp(`${RED_MEAT.source}|${POULTRY.source}|${OILY_FISH.source}|${SEAFOOD.source}|${LEGUMES.source}`, "i");
  const eggMain = found(/\beggs?\b/i).length && (recipe.ingredients || []).some((i) => /\beggs?\b/i.test(i.item) && Number(i.amount) >= 4);
  if (!dessert && (meatIn(protein) || eggMain)) add("High Protein", `Protein from ${names(protein) || "eggs"}.`);
  const gluten = items.some((i) => GLUTEN.test(i) && !/gluten.?free|rice (flour|noodles)|corn ?(flour|tortilla)|almond flour|gram flour/i.test(i));
  if (items.length && !gluten) add("Gluten Free", "No obvious gluten ingredients. Check packet labels.");
  if (items.length && !meatOrFish) add("Vegetarian", "No meat or fish.");
  if (dessert) add("Sweet Treats", "A dessert, best enjoyed in small portions.");

  // Keep the group a person chose when adding their own recipe.
  if (recipe.userId != null && KNOWN.has(meal) && !reasons[meal]) add(meal, "Chosen by the person who added this recipe.");

  // Remove groups that the estimated numbers clearly contradict.
  const value = (key) => parseFloat(recipe.nutrition?.[key]);
  if (recipe.userId == null) {
    if (value("sodium") > 500) delete reasons["Lower Salt"];
    if (value("sodium") > 800) delete reasons["Heart Healthy"];
    if (value("carbs") > 45) delete reasons["Diabetes Friendly"];
    if (value("fat") > 30) { delete reasons["Heart Healthy"]; delete reasons["Cholesterol Lowering"]; }
    if (value("protein") < 15) delete reasons["High Protein"];
  }
  if (!Object.keys(reasons).length) add("Everyday Meals", "A tasty dish to enjoy in moderation.");

  const order = HEALTH_INFO.map((c) => c.id).filter((id) => reasons[id]);
  return { healthCategories: order, healthReasons: reasons };
}
