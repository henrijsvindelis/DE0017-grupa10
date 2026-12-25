const { round } = require('../utils');
const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];
const allergenLabels = ['gluten', 'milk', 'eggs', 'fish', 'peanuts', 'nuts'];

function productAllergens(product) {
  const name = String(product.name || '').toLocaleLowerCase('lv');
  const category = String(product.category || '').toLowerCase();
  const tags = new Set();
  if (category === 'dairy' || /piens|biezpiens|kefīr|krēj|siers|sviests|rūgušpiens/.test(name)) tags.add('milk');
  if (category === 'eggs' || /ol(a|u|as)/.test(name)) tags.add('eggs');
  if (category === 'fish' || /menca|karpa|līdaka|zandarts|lasis|siļķ|ķilav|šprot|kaviār/.test(name)) tags.add('fish');
  if (category === 'nuts') { tags.add('nuts'); if (/zemesriekst/.test(name)) tags.add('peanuts'); }
  if (category === 'grains' && !/rīsi|zirņi/.test(name)) tags.add('gluten');
  if (/kvie|rudzu|miež|grūb|auzu|makaron|milti|maize/.test(name)) tags.add('gluten');
  return [...tags];
}
function productScore(p) {
  const price = Number(p.price_eur_per_kg), protein = Number(p.protein_100g || 0), kcal = Number(p.kcal_100g || 0);
  return price / Math.max(1, protein * 2 + kcal / 100);
}
function chooseProducts(products, vegetarian, allergens) {
  const allowed = products.filter((p) => (!vegetarian || p.vegetarian !== false)
    && !productAllergens(p).some((tag) => allergens.includes(tag))
    && Number.isFinite(Number(p.price_eur_per_kg)) && Number(p.price_eur_per_kg) > 0);
  const best = (items, n) => [...items].sort((a, b) => productScore(a) - productScore(b)).slice(0, n);
  const groups = {
    grains: best(allowed.filter((p) => p.category === 'grains' && !/zirņi|milti|maize/i.test(p.name)), 2),
    vegetables: best(allowed.filter((p) => p.category === 'vegetables'), 3),
    fruits: best(allowed.filter((p) => p.category === 'fruits'), 2),
    dairy: best(allowed.filter((p) => p.category === 'dairy').length ? allowed.filter((p) => p.category === 'dairy') : allowed.filter((p) => ['eggs', 'nuts', 'fruits'].includes(p.category)), 2),
    proteins: best(allowed.filter((p) => (vegetarian ? (['eggs', 'dairy'].includes(p.category) || (p.category === 'grains' && /zirņi/i.test(p.name))) : ['meat', 'fish', 'eggs', 'dairy'].includes(p.category)) && !/aknas|smadzenes|speķ|tauki|desa|cīsiņi/i.test(p.name) && Number(p.protein_100g || 0) >= 8), 2),
    fats: best(allowed.filter((p) => p.category === 'fats'), 1)
  };
  if (!groups.grains.length || groups.vegetables.length < 2 || !groups.fruits.length || !groups.dairy.length || !groups.proteins.length) {
    return { error: 'Ar izvēlēto uztura veidu un alergēnu ierobežojumiem produktu katalogā nepietiek produktu pilnai nedēļai. Noņem kādu ierobežojumu vai sazinies ar administratoru.' };
  }
  const unique = new Map();
  Object.values(groups).flat().forEach((p) => unique.set(p.id, p));
  return { products: [...unique.values()], groups };
}
function makeIngredient(product, grams) {
  grams = Math.max(1, Math.round(grams));
  return { foodItemId: product.id, id: product.id, name: product.name, grams,
    kcal: round(product.kcal_100g * grams / 100), protein: round(product.protein_100g * grams / 100, 1),
    fat: round(product.fat_100g * grams / 100, 1), carbohydrates: round(product.carbohydrates_100g * grams / 100, 1) };
}
function buildAlgorithmPlan(groups, target) {
  const days = [];
  const allProducts = Object.values(groups).flat();
  for (let d = 0; d < 7; d += 1) {
    const g1 = groups.grains[d % groups.grains.length], g2 = groups.grains[(d + 1) % groups.grains.length];
    const p1 = groups.proteins[d % groups.proteins.length], p2 = groups.proteins[(d + 1) % groups.proteins.length];
    const v1 = groups.vegetables[d % groups.vegetables.length], v2 = groups.vegetables[(d + 1) % groups.vegetables.length];
    const fruit = groups.fruits[d % groups.fruits.length], dairy = groups.dairy[d % groups.dairy.length];
    const rawMeals = [
      { type: 'breakfast', name: `${g1.name} putra ar ${dairy.name} un ${fruit.name}`, parts: [[g1, 75], [dairy, 180], [fruit, 100]], steps: ['Sagatavo graudaugu putru atbilstoši produkta pagatavošanas norādēm.', `Pievieno ${dairy.name.toLocaleLowerCase('lv')} un sagrieztus ${fruit.name.toLocaleLowerCase('lv')}.`] },
      { type: 'lunch', name: `${p1.name} ar ${g2.name} un ${v1.name}`, parts: [[p1, 140], [g2, 75], [v1, 150]], steps: [`Pagatavo ${g2.name.toLocaleLowerCase('lv')} līdz mīksti.`, `Termiski apstrādā ${p1.name.toLocaleLowerCase('lv')} un pasniedz ar ${v1.name.toLocaleLowerCase('lv')}.`] },
      { type: 'dinner', name: `${p2.name} ar ${g1.name} un ${v2.name}`, parts: [[p2, 120], [g1, 65], [v2, 180]], steps: [`Pagatavo ${g1.name.toLocaleLowerCase('lv')} atbilstoši norādēm.`, `Sautē vai cep ${p2.name.toLocaleLowerCase('lv')} kopā ar ${v2.name.toLocaleLowerCase('lv')}.`] },
      { type: 'snack', name: `${fruit.name} un ${dairy.name}`, parts: [[fruit, 100], [dairy, 120]], steps: [`Sagriez ${fruit.name.toLocaleLowerCase('lv')} un pasniedz kopā ar ${dairy.name.toLocaleLowerCase('lv')}.`] }
    ];
    days.push({ day: d + 1, meals: rawMeals.map((m) => ({ type: m.type, name: m.name, steps: m.steps, ingredients: m.parts.map(([p, g]) => makeIngredient(p, g)) })) });
  }
  for (const day of days) {
    const baseDayKcal = day.meals.reduce((s, m) => s + m.ingredients.reduce((x, i) => x + i.kcal, 0), 0);
    const scale = target.dailyKcal / Math.max(1, baseDayKcal);
    for (const meal of day.meals) {
      meal.ingredients = meal.ingredients.map((item) => makeIngredient(allProducts.find((p) => p.id === item.id), item.grams * scale));
      meal.kcal = meal.ingredients.reduce((s, i) => s + i.kcal, 0);
      meal.protein = round(meal.ingredients.reduce((s, i) => s + i.protein, 0), 1);
    }
    day.totalKcal = day.meals.reduce((s, m) => s + m.kcal, 0);
  }
  return { days, note: 'Izveidots ar deterministisku produktu atlases un porciju optimizācijas algoritmu.' };
}
function evaluatePlan(raw, products, budget, target, vegetarian, allergens, method) {
  if (!Array.isArray(raw?.days) || raw.days.length !== 7) return { ok: false, error: 'Plānā nav tieši 7 dienas.' };
  const byId = new Map(products.map((p) => [p.id, p])), used = new Map(), days = [];
  for (let d = 1; d <= 7; d += 1) {
    const source = raw.days.find((day) => Number(day.day) === d);
    if (!source || !Array.isArray(source.meals)) return { ok: false, error: `Trūkst ${d}. dienas ēdienreižu.` };
    const meals = [];
    for (const sourceMeal of source.meals) {
      const type = String(sourceMeal?.type || '').toLowerCase();
      if (!mealTypes.includes(type) || meals.some((m) => m.type === type)) continue;
      const ingredients = [];
      for (const item of Array.isArray(sourceMeal.ingredients) ? sourceMeal.ingredients : []) {
        const product = byId.get(String(item?.id || item?.foodItemId || '')), grams = Math.round(Number(item?.grams));
        if (!product || !Number.isFinite(grams) || grams <= 0) continue;
        if ((vegetarian && product.vegetarian === false) || productAllergens(product).some((tag) => allergens.includes(tag))) return { ok: false, error: `Produkts "${product.name}" neatbilst uztura ierobežojumiem.` };
        used.set(product.id, (used.get(product.id) || 0) + grams);
        ingredients.push(makeIngredient(product, grams));
      }
      if (!ingredients.length) continue;
      const steps = Array.isArray(sourceMeal.steps) ? sourceMeal.steps.map(String).map((s) => s.trim()).filter(Boolean).slice(0, 12) : [];
      meals.push({ type, name: String(sourceMeal.name || 'Ēdiens').slice(0, 100), steps, ingredients,
        kcal: ingredients.reduce((s, i) => s + i.kcal, 0), protein: round(ingredients.reduce((s, i) => s + i.protein, 0), 1) });
    }
    if (mealTypes.some((type) => !meals.some((m) => m.type === type))) return { ok: false, error: `${d}. dienā trūkst kādas no 4 ēdienreizēm.` };
    days.push({ day: d, meals, totalKcal: meals.reduce((s, m) => s + m.kcal, 0) });
  }
  const shoppingList = []; let totalCost = 0;
  for (const [id, grams] of used) {
    const p = byId.get(id), price = Number(p.price_eur_per_kg);
    if (!Number.isFinite(price) || price <= 0) return { ok: false, error: `Produktam ${p.name} nav derīgas cenas.` };
    const cost = price * grams / 1000; totalCost += cost;
    shoppingList.push({ foodItemId: id, name: p.name, grams, priceEurPerKg: price, costEur: round(cost, 2) });
  }
  totalCost = round(totalCost, 2);
  if (totalCost > budget + 0.005) return { ok: false, error: `Plāna izmaksas ${totalCost.toFixed(2)} EUR pārsniedz budžetu.` };
  const meals = days.flatMap((day) => day.meals.map((m) => ({ ...m, day: day.day })));
  const avgKcal = days.reduce((s, d) => s + d.totalKcal, 0) / 7;
  const kcalDeviation = days.reduce((sum, day) => sum + Math.abs(day.totalKcal - target.dailyKcal) / target.dailyKcal, 0) / 7;
  const uniqueMeals = new Set(meals.map((m) => m.name)).size;
  const averageDailyProtein = meals.reduce((sum, meal) => sum + meal.protein, 0) / 7;
  const proteinDeviation = Math.abs(averageDailyProtein - target.proteinGrams) / Math.max(1, target.proteinGrams);
  const score = round(kcalDeviation * 60 + proteinDeviation * 20 + (totalCost / budget) * 15 + (28 - uniqueMeals) * 0.35, 2);
  return { ok: true, score, plan: { mode: 'weekly', days, meals, budgetEur: budget, estimatedCostEur: totalCost,
    remainingBudgetEur: round(budget - totalCost, 2), shoppingList, averageDailyKcal: Math.round(avgKcal),
    totalKcal: Math.round(avgKcal * 7), totalProtein: round(meals.reduce((s, m) => s + m.protein, 0), 1),
    note: String(raw.note || '').slice(0, 300), comparison: { selectedMethod: method, score, algorithmScore: null, aiScore: null } } };
}
function buildWeeklyComparisonPrompt(target, products, budget, vegetarian, allergens) {
  const catalog = products.map((p) => ({ id: p.id, name: p.name, category: p.category, gramsAvailable: p.weeklyGrams,
    kcal_100g: p.kcal_100g, protein_100g: p.protein_100g, price_eur_per_kg: p.price_eur_per_kg }));
  return `Tu esi uztura plānotājs Latvijā. Izveido 7 dienu ēdienkarti latviešu valodā, izmantojot TIKAI zemāk dotos iepērkamos produktus un nepārsniedzot katra produkta gramsAvailable. Budžets ir ${budget.toFixed(2)} EUR. Dienas mērķis ${target.dailyKcal} kcal un ${target.proteinGrams} g olbaltumvielu. Veģetārs: ${vegetarian ? 'jā' : 'nē'}. Izslēgtie alergēni: ${allergens.join(', ') || 'nav'}. Produktu katalogs: ${JSON.stringify(catalog)}. Katrai dienai vajag tieši breakfast, lunch, dinner, snack. Plāno daudzveidīgi, izmanto produktu atkārtotu lietošanu un neizdomā produktus. Katrā sastāvdaļā norādi id un gramus. Kalorijas dienā centies turēt ±15% robežās no mērķa. Atbildi tikai JSON: {"days":[{"day":1,"meals":[{"type":"breakfast","name":"...","steps":["..."],"ingredients":[{"id":"...","grams":100}]}]}],"note":"..."}`;
}
module.exports = { allergenLabels, productAllergens, chooseProducts, buildAlgorithmPlan, evaluatePlan, buildWeeklyComparisonPrompt };
