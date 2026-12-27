const { round } = require('../utils');
const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];
const allergenLabels = ['gluten', 'milk', 'eggs', 'fish', 'peanuts', 'nuts'];

// Allergens are matched by word stems so that inflected forms ("Piena šokolāde", "Siera nūjiņas")
// and user products without a category are recognised too
const allergenPatterns = {
  milk: /pien|kefīr|krējum|sier|sviest|jogurt|saldējum|mocarell|skyr|kazein|laktoz/,
  eggs: /(^|[^\p{L}])ol(a|as|u|ām|ās|e|i)?([^\p{L}]|$)|olu |majonēz/u,
  fish: /menc|karp|līdak|zandart|lasis|laša|lasī|siļķ|ķilav|šprot|kaviār|tunz|forel|zivs|zivj|zivi/,
  peanuts: /zemesriekst/,
  nuts: /riekst|mandel|pistāc|kešj|pekan|makadām/,
  gluten: /kvie|rudz|miež|grūb|auz|makaron|milt|maiz|cepum|pankūk|spagett|kuskus|bulgur|mann/
};

function productAllergens(product) {
  const name = String(product.name || '').toLocaleLowerCase('lv');
  const category = String(product.category || '').toLowerCase();
  const tags = new Set();
  // Peanut butter, nut butters and coconut milk do not contain milk
  const nutButter = /riekstu sviest|kokosriekstu piens|mandeļu piens/.test(name);
  if (category === 'dairy' || (!nutButter && allergenPatterns.milk.test(name))) tags.add('milk');
  if (category === 'eggs' || allergenPatterns.eggs.test(name)) tags.add('eggs');
  if (category === 'fish' || allergenPatterns.fish.test(name)) tags.add('fish');
  if (allergenPatterns.peanuts.test(name)) tags.add('peanuts');
  if (category === 'nuts' || allergenPatterns.nuts.test(name.replace(/zemesriekst\p{L}*/gu, ''))) tags.add('nuts');
  if (category === 'grains' && !/rīs|zirņ|griķ|kukurūz/.test(name)) tags.add('gluten');
  if (allergenPatterns.gluten.test(name)) tags.add('gluten');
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
    return { error: 'The catalogue does not contain enough products for a full week with the selected diet and allergen restrictions. Remove a restriction or contact an administrator.' };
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
function buildWeeklyAlgorithmPlan(groups, target, varietyFirst) {
  const days = [];
  const allProducts = Object.values(groups).flat();
  for (let d = 0; d < 7; d += 1) {
    const g1 = groups.grains[(varietyFirst ? d + Math.floor(d / 2) : d) % groups.grains.length];
    const g2 = groups.grains[(varietyFirst ? Math.floor(d / 2) : d + 1) % groups.grains.length];
    const p1 = groups.proteins[d % groups.proteins.length];
    const p2 = groups.proteins[(varietyFirst ? Math.floor(d / 2) + 1 : d + 1) % groups.proteins.length];
    const v1 = groups.vegetables[d % groups.vegetables.length];
    const v2 = groups.vegetables[(varietyFirst ? d + 2 : d + 1) % groups.vegetables.length];
    const fruit = groups.fruits[(varietyFirst ? Math.floor(d / 2) : d) % groups.fruits.length];
    const dairy = groups.dairy[(varietyFirst ? d + 1 : d) % groups.dairy.length];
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
  return {
    days,
    note: varietyFirst
      ? 'Created by the variety algorithm, which changes ingredient combinations throughout the week.'
      : 'Created by the deterministic product selection and portion optimisation algorithm.'
  };
}

function buildAlgorithmPlan(groups, target) {
  return buildWeeklyAlgorithmPlan(groups, target, false);
}

function buildVarietyAlgorithmPlan(groups, target) {
  return buildWeeklyAlgorithmPlan(groups, target, true);
}
function evaluatePlan(raw, products, budget, target, vegetarian, allergens, method) {
  if (!Array.isArray(raw?.days) || raw.days.length !== 7) return { ok: false, error: 'The plan must contain exactly 7 days.' };
  const byId = new Map(products.map((p) => [p.id, p])), used = new Map(), days = [];
  for (let d = 1; d <= 7; d += 1) {
    const source = raw.days.find((day) => Number(day.day) === d);
    if (!source || !Array.isArray(source.meals)) return { ok: false, error: `Meals are missing for day ${d}.` };
    const meals = [];
    for (const sourceMeal of source.meals) {
      const type = String(sourceMeal?.type || '').toLowerCase();
      if (!mealTypes.includes(type) || meals.some((m) => m.type === type)) continue;
      const ingredients = [];
      for (const item of Array.isArray(sourceMeal.ingredients) ? sourceMeal.ingredients : []) {
        const product = byId.get(String(item?.id || item?.foodItemId || '')), grams = Math.round(Number(item?.grams));
        if (!product || !Number.isFinite(grams) || grams <= 0) continue;
        if ((vegetarian && product.vegetarian === false) || productAllergens(product).some((tag) => allergens.includes(tag))) return { ok: false, error: `Product "${product.name}" does not meet the selected dietary restrictions.` };
        used.set(product.id, (used.get(product.id) || 0) + grams);
        ingredients.push(makeIngredient(product, grams));
      }
      if (!ingredients.length) continue;
      const steps = Array.isArray(sourceMeal.steps) ? sourceMeal.steps.map(String).map((s) => s.trim()).filter(Boolean).slice(0, 12) : [];
      meals.push({ type, name: String(sourceMeal.name || 'Ēdiens').slice(0, 100), steps, ingredients,
        kcal: ingredients.reduce((s, i) => s + i.kcal, 0), protein: round(ingredients.reduce((s, i) => s + i.protein, 0), 1) });
    }
    if (mealTypes.some((type) => !meals.some((m) => m.type === type))) return { ok: false, error: `Day ${d} is missing one or more of the four required meals.` };
    days.push({ day: d, meals, totalKcal: meals.reduce((s, m) => s + m.kcal, 0) });
  }
  const shoppingList = []; let totalCost = 0;
  for (const [id, grams] of used) {
    const p = byId.get(id), price = Number(p.price_eur_per_kg);
    if (!Number.isFinite(price) || price <= 0) return { ok: false, error: `Product "${p.name}" has no valid price.` };
    const cost = price * grams / 1000; totalCost += cost;
    shoppingList.push({ foodItemId: id, name: p.name, grams, priceEurPerKg: price, costEur: round(cost, 2) });
  }
  totalCost = round(totalCost, 2);
  if (totalCost > budget + 0.005) return { ok: false, error: `The plan costs €${totalCost.toFixed(2)}, which exceeds the budget.` };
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
  return `Tu esi uztura plānotājs. Izveido pilnu 7 dienu ēdienkarti, izmantojot TIKAI zemāk norādītos pērkamos produktus un nepārsniedzot katra produkta gramsAvailable. Ēdienu nosaukumus, pagatavošanas soļus un piezīmes raksti latviešu valodā; produktu nosaukumus saglabā precīzi tādus, kādi tie norādīti katalogā. Nedēļas budžets: ${budget.toFixed(2)} EUR. Dienas mērķis: ${target.dailyKcal} kcal un aptuveni ${target.proteinGrams} g olbaltumvielu. Veģetārs uzturs: ${vegetarian ? 'jā' : 'nē'}. Izslēgtie alergēni: ${allergens.join(', ') || 'nav'}. Katalogs: ${JSON.stringify(catalog)}. Katrā dienā iekļauj tieši breakfast, lunch, dinner un snack. Plāno daudzveidīgi, atkārtoti izmanto produktus, lai iekļautos budžetā un mazinātu atlikumus. Izmanto tikai katalogā norādītos produktus un katrai sastāvdaļai norādi precīzu ID un gramus. Dienas kalorijas centies turēt ±15% robežās no mērķa. Atbildi tikai JSON formātā: {"days":[{"day":1,"meals":[{"type":"breakfast","name":"...","steps":["..."],"ingredients":[{"id":"...","grams":100}]}]}],"note":"..."}`;
}
module.exports = {
  allergenLabels, productAllergens, chooseProducts, buildAlgorithmPlan,
  buildVarietyAlgorithmPlan, evaluatePlan, buildWeeklyComparisonPrompt
};
