// Estimates cooking time, servings and nutrition from ingredients and method.
// All results are approximate and are labelled as estimates in the app.

// Per 100 g: [words, kcal, protein, carbs, fat, fibre, sodium mg, grams per piece, grams per cup]
// Order matters: the first match wins, so specific names come first.
const TABLE = `
stock cube|bouillon|stock pot|240,12,18,13,0,17000,10,150
stock|broth|7,1,0.5,0.2,0,250,240,240
water|ice cubes|boiling water|0,0,0,0,0,0,100,240
peanut butter|590,25,20,50,6,430,30,258
coconut milk|coconut cream|200,2,4,20,1,15,400,240
condensed milk|dulce de leche|caramel|320,8,55,8,0,130,397,306
evaporated milk|134,7,10,8,0,105,170,250
ice cream|205,4,24,11,1,80,70,140
sour cream|creme fraiche|soured cream|200,3,5,19,0,50,30,230
cream cheese|mascarpone|350,6,4,35,0,310,30,230
cream of tartar|baking powder|bicarbonate|baking soda|yeast|100,8,20,1,5,8000,4,150
creamed corn|80,2,19,0.5,1,250,400,240
ice cream|cream|custard|300,3,7,30,0,40,30,240
buttermilk|40,3,5,1,0,100,240,240
butter beans|butterbeans|115,8,20,0.5,6,250,400,180
butternut|45,1,12,0.1,2,4,900,140
butter|margarine|ghee|lard|suet|dripping|shortening|fat$|740,1,0,82,0,500,14,227
milk|55,3.4,5,2,0,45,240,240
yogh?urt|fromage|quark|malai|80,5,6,4,0,50,125,245
parmesan|parmigiano|grana|400,36,3,27,0,1500,30,100
feta|halloumi|roquefort|stilton|blue cheese|300,18,3,24,0,1100,200,150
cottage cheese|ricotta|paneer|queso fresco|farmers cheese|140,11,4,9,0,330,250,240
cheese|cheddar|mozzarella|gruy|brie|gouda|emmental|manchego|monterey|350,23,2,28,0,650,30,115
egg noodle|noodle|vermicelli|udon|sevaiiya|355,11,72,2,3,200,70,100
egg white|52,11,1,0,0,165,33,240
egg yolk|320,16,4,27,0,50,17,240
eggplant|egg plant|aubergine|25,1,6,0.2,3,2,280,90
egg|143,13,1,10,0,140,55,240
chicken breast|turkey|130,25,0,3,0,70,180,140
chicken|duck|quail|goose|poultry|200,19,0,13,0,80,150,140
bacon|pancetta|lardons|400,14,1,38,0,1300,25,150
chorizo|salami|pepperoni|kabanos|sausage|kielbasa|morcilla|black pudding|300,14,3,26,0,900,70,150
\bham|gammon|prosciutto|jam[oó]n|corned beef|doner|150,20,2,7,0,1100,30,140
beef|steak|veal|oxtail|shank|brisket|chuck|sirloin|rump|venison|meat$|shredded meat|220,20,0,15,0,70,200,140
lamb|mutton|goat meat|goat$|250,18,0,20,0,70,150,140
pork|ribs|trotters|rabbit|240,18,0,18,0,65,150,140
liver|kidney(?! beans)|tripe|130,19,3,4,0,90,100,140
salmon|mackerel|herring|sardine|pilchard|trout|sledz|190,21,0,12,0,80,140,150
anchov|210,29,0,10,0,3700,4,140
salt cod|saltfish|bulljaw|140,32,0,1,0,3500,150,140
prawn|shrimp|crab|lobster|mussel|squid|clam|conch|seafood|crayfish|scallop|oyster(?! sauce| mushroom)|80,16,2,1,0,300,15,150
fish sauce|prahok|35,5,4,0,0,7800,15,255
fish|cod|haddock|snapper|barramundi|basa|tilapia|monkfish|hake|octopus|frog|snail|95,20,0,1.5,0,80,150,150
soy sauce|teriyaki|maggi|60,8,6,0,0,5600,15,255
oyster sauce|hoisin|bean paste|miso|shrimp paste|130,4,28,1,1,3000,15,280
worcestershire|sweet chilli|ketchup|hot ?sauce|tabasco|tobasco|sriracha|bbq|barbecue|chilli sauce|130,1,30,0.3,1,1200,15,250
curry paste|harissa|achiote paste|sazon|seasoning|gravy|salsa lizano|150,3,15,8,4,3000,15,250
mayonnaise|aioli|aïoli|dressing|sesame sauce|garlic sauce|600,1,3,65,0,600,15,230
mustard powder|mustard seed|500,26,28,36,12,10,3,150
mustard|140,6,8,9,4,1200,10,250
vinegar|20,0,1,0,0,5,15,240
oil|880,0,0,100,0,0,14,216
salt$|sea salt|kosher salt|coarse salt|celery salt|0,0,0,0,0,38000,3,280
sugar snap|40,3,7,0.2,2,4,3,100
icing sugar|sugar|sweetener|390,0,100,0,0,2,4,200
honey|syrup|molasses|treacle|stroop|320,0,80,0,0,20,20,340
jam|jelly|marmalade|mincemeat|260,0.5,65,0.2,1,30,20,320
chocolate|nutella|mars bar|cacao|cocoa|500,8,55,29,7,40,50,170
marshmallow|meringue|turkish delight|350,3,85,0,0,50,7,50
pastry|phyllo|filo|400,6,40,24,2,350,320,150
wrapper|rice paper|pancake|330,7,70,2,2,300,10,100
biscuit|cookie|digestive|cracker|wafer|sponge|brioche|croissant|ladyfinger|450,7,66,17,3,350,15,110
breadcrumb|panko|360,12,72,4,4,600,15,110
tortilla|taco|wrap|pitt?a|naan|roti|flatbread|310,8,52,7,3,600,50,100
bread|baguette|bun|roll|bagel|ciabatta|challah|toast|casabe|muffin|270,9,50,4,3,480,60,45
flour|cornstarch|starch|semolina|farine|masarepa|matzo|350,10,73,1.5,3,5,30,125
pasta|spaghetti|penne|macaroni|linguine|fettuccine|tagliatelle|lasagne|farfalle|fusilli|rigatoni|orzo|360,13,73,1.5,3,6,100,100
rice krispies|cereal|pretzel|popcorn|cornflakes|380,8,80,3,4,500,30,40
rice|risotto|355,7,79,1,1,5,100,190
oats?|oatmeal|porridge|380,13,67,7,10,5,40,90
couscous|bulg|barley|quinoa|buckwheat|rye|grain|grits|cornmeal|polenta|wheat|360,12,72,3,8,8,50,170
chickpea|lentil|beans?$|black beans|kidney beans|cannellini|borlotti|pinto|broad bean|haricot|split pea|toor dal|dal|ful|120,8,20,1,7,200,400,190
green bean|runner bean|long bean|sprout|35,2,7,0.1,3,5,100,110
tofu|tempeh|130,13,3,8,2,10,280,250
soya milk|almond milk|vegetable milk|millk|40,2,3,2,0.5,45,240,240
falafel|330,13,32,18,5,300,17,100
hummus|170,8,14,10,6,380,200,240
tahini|sesame seed|seeds?$|poppy|khus|flax|linseed|chia|590,18,20,52,10,40,10,140
almond|walnut|cashew|peanut|pecan|pistachio|hazel|hazlen|nuts?$|marzipan|praline|nougat|590,18,22,50,8,10,2,130
coconut|400,4,15,35,10,20,400,90
raisin|sultana|currant|date|prune|dried|candied|mixed peel|glace|fruit mix|290,2,75,0.4,6,20,8,150
olive(?! oil)|caper|pickle|sauerkraut|vine leaves|120,1,5,11,3,1500,4,135
tomato puree|tomato pur|tomato paste|80,4,17,0.5,4,60,15,260
tomato sauce|passata|tinned|canned tomato|chopped tomato|diced tomato|salsa|pico|30,1.5,6,0.3,2,200,400,245
tomato|20,1,4,0.2,1,5,110,180
sweet potato|yam|cassav|cassaba|yautia|taro|yuca|breadfruit|plantain|130,1.5,31,0.3,3,15,200,150
potato|fries|chips|80,2,17,0.1,2,8,170,150
spring onion|scallion|shallot|chives?|30,2,7,0.2,2,15,20,100
onion|leek|challot|40,1,9,0.1,2,4,150,160
garlic|140,6,30,0.5,2,17,4,140
ginger|galangal|lemongrass|lemon grass|horseradish|wasabi|70,2,16,0.8,2,13,10,100
chill?i powder|chill?i flake|cayenne|paprika|curry|cumin|coriander seed|turmeric|cinnamon|nutmeg|masala|spice|oregano|thyme|rosemary|sumac|saffron|clove$|cloves$|cardamom|allspice|bay|fenugreek|caraway|pul biber|mahleb|ras el|anise|peppercorn|za'?atar|herbs?|savoury|granules|300,11,55,10,30,50,2,100
black pepper|white pepper|^pepper$|sichuan|250,10,60,3,25,20,1,100
chill?i|jalape|scotch bonnet|habanero|40,2,9,0.4,2,9,15,90
pepper|30,1,6,0.3,2,4,150,150
carrot|parsnip|beet|swede|turnip|celeriac|radish|daikon|45,1,10,0.2,3,60,80,130
mushroom|22,3,3,0.3,1,5,20,80
peas?$|petit pois|frozen peas|sweetcorn|corn|80,4,16,1,4,20,150,150
pumpkin|squash|zapallo|courgette|zucchini|25,1,5,0.2,1,3,200,130
spinach|kale|chard|callaloo|mulukh|greens|morning glory|chinese broccoli|broccoli|cauliflower|cabbage|pak|bok|chinese leaf|leaf|lettuce|rocket|asparagus|okra|celery|cucumber|fennel|artichoke|palm heart|raw veg|roasted veg|vegetable|papaya salad|25,2,4,0.3,2,30,200,90
parsley|coriander|cilantro|basil|mint|dill|tarragon|pandan|banana leaf|banana leaves|lime leaves|30,3,4,0.5,3,40,20,30
avocado|160,2,9,15,7,7,170,150
zest|extract|essence|vanilla|colouring|rose water|blossom|50,0,5,0,0,5,5,240
juice|cordial|nectar|40,0.5,10,0,0,5,35,240
lemon|lime|30,1,9,0.3,3,2,60,210
banana|90,1,23,0.3,3,1,120,150
apple|pear|peach|apricot|plum|mango|orange|pineapple|papaya|grape|berr|cherr|fig|pomegranate|rhubarb|passion|longan|quince|kiwi|melon|fruit|55,0.7,13,0.3,2,2,130,150
wine|beer|ale|sherry|brandy|rum|mirin|sake|marnier|liqueur|vodka|whisk|cider|shaoxing|cooking wine|100,0,5,0,0,8,30,240
gelatin|340,85,0,0,0,100,5,150
tamarind|pomegranate molasses|240,3,62,0.6,5,30,15,240
`.trim().split("\n").map((line) => {
  const cut = line.lastIndexOf("|");
  const [kcal, protein, carbs, fat, fibre, sodium, piece, cup] = line.slice(cut + 1).split(",").map(Number);
  return { rx: new RegExp(`(${line.slice(0, cut)})`, "i"), per: [kcal, protein, carbs, fat, fibre, sodium], piece, cup };
});

const FRACTIONS = { "¼": ".25", "½": ".5", "¾": ".75", "⅓": ".33", "⅔": ".67", "⅛": ".125" };

// Rebuilds the number from text such as amount 1, unit "1/2 cups".
function quantity(ing) {
  let text = `${Number(ing.amount) || ""} ${ing.unit || ""}`.toLowerCase()
    .replace(/(\d)?\s*([¼½¾⅓⅔⅛])/g, (_, n, f) => String(Number(n || 0) + Number(FRACTIONS[f])));
  text = text.replace(/(\d+)\s+(\d)\/(\d)/, (_, w, a, b) => String(Number(w) + a / b))
    .replace(/(\d)\/(\d)/, (_, a, b) => String(a / b)).trim();
  const match = text.match(/(\d*\.?\d+)/);
  let number = match ? Number(match[1]) : 0;
  // amount 1 with unit "1/2 cups" means one and a half
  const extra = String(ing.unit || "").match(/^\s*(\d)\/(\d)/);
  if (extra && Number(ing.amount) >= 1) number = Number(ing.amount) + extra[1] / extra[2];
  return { number, text };
}

function grams(ing, food) {
  const { number, text } = quantity(ing);
  const n = number || 1;
  const item = String(ing.item).toLowerCase();
  if (/for frying|deep fry/.test(text)) return 60;
  if (/to taste|to serve|garnish|sprink|spink|dusting|brushing|drizzle|glaz|topping|as required/.test(text)) {
    return /salt/.test(item) ? 0 : 10;
  }
  if (/\d\s*kg|\bkg\b/.test(text)) return n * 1000;
  if (/\d\s*g\b|\bg\/|\bgrams?\b|^g\b|\d g$/.test(text)) return n;
  if (/\bml\b|\d\s*ml/.test(text)) return n;
  if (/\b(l|litres?|liters?)\b|\d\s*l\b/.test(text)) return n * 1000;
  if (/\b(lbs?|pounds?)\b/.test(text)) return n * 454;
  if (/\boz\b|ounce/.test(text)) return n * 28;
  if (/\bcups?\b/.test(text)) return n * food.cup;
  if (/tbsp|tbs\b|tblsp|tbls|tablespoon/.test(text)) return n * 15;
  if (/tsp|teaspoon/.test(text)) return n * 5;
  if (/pinch|dash/.test(text)) return n * 0.5;
  if (/handful|handfull/.test(text)) return n * 30;
  if (/bunch/.test(text)) return n * 40;
  if (/sprig|leaves/.test(text)) return n * 2;
  if (/clove/.test(text)) return n * 4;
  if (/splash/.test(text)) return n * 15;
  if (/knob/.test(text)) return n * 15;
  if (/can|tin|jar|packet|bag|pot/.test(text)) return n * 400;
  if (!number) return Math.min(food.piece, 30);
  // A large bare number is almost always grams.
  return number > 20 ? number : number * food.piece;
}

export function estimateNutrition(recipe) {
  const list = recipe.ingredients || [];
  const total = [0, 0, 0, 0, 0, 0];
  let weight = 0;
  let unknown = 0;

  for (const ing of list) {
    const food = TABLE.find((f) => f.rx.test(String(ing.item).trim()));
    if (!food) { unknown += 1; continue; }
    let g = grams(ing, food);
    // Large amounts of oil are for frying and mostly stay in the pan.
    if (food.per[2] === 0 && food.per[3] === 100 && g > 120) g = 80;
    const water = food.per[0] === 0 && food.per[5] === 0;
    if (!water && !/stock|broth/i.test(ing.item)) weight += g;
    food.per.forEach((value, i) => { total[i] += (value * g) / 100; });
  }

  // Too many unknown ingredients would make the numbers misleading.
  if (!list.length || unknown / list.length > 0.15) return null;
  return { total, weight };
}

export function estimateServings(recipe, estimate) {
  if (!estimate) return 4;
  const portion = recipe.category === "Dessert" ? 130 : /Side|Starter|Breakfast/.test(recipe.category) ? 250 : 380;
  return Math.min(12, Math.max(2, Math.round(estimate.weight / portion)));
}

export function perServing(estimate, servings) {
  if (!estimate || !servings) return null;
  const [kcal, protein, carbs, fat, fibre, sodium] = estimate.total.map((v) => v / servings);
  if (kcal < 20 || kcal > 1500) return null;
  return {
    calories: Math.round(kcal / 10) * 10,
    protein: `${Math.round(protein)}g`,
    carbs: `${Math.round(carbs)}g`,
    fat: `${Math.round(fat)}g`,
    fiber: `${Math.round(fibre)}g`,
    sodium: `${Math.round(sodium / 10) * 10}mg`,
    estimated: true
  };
}

// Adds up the times written in the method, plus time for preparation.
export function estimateTime(recipe) {
  const text = (recipe.steps || []).map((s) => s.instruction || "").join(" ");
  let cooking = 0;
  const rx = /(\d+(?:\.\d+)?)(?:\s*(?:-|to|or)\s*(\d+))?\s*(hours?|hrs?|minutes?|mins?)\b/gi;
  for (const m of text.matchAll(rx)) {
    const value = Number(m[2] || m[1]);
    cooking += /^h/i.test(m[3]) ? value * 60 : value;
  }
  const prep = 10 + (recipe.ingredients || []).length;
  const total = prep + (cooking || (recipe.steps || []).length * 4);
  return Math.min(480, Math.round(total / 5) * 5);
}
