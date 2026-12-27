const { round } = require('../utils');

const mealDefinitions = [
  {
    type: 'breakfast',
    name: 'Brokastis',
    roles: [['grains', 0.5], ['dairy-or-eggs', 0.2], ['fruits', 0.3]]
  },
  {
    type: 'lunch',
    name: 'Pusdienas',
    roles: [['protein', 0.45], ['grains', 0.35], ['vegetables', 0.2]]
  },
  {
    type: 'dinner',
    name: 'Vakariņas',
    roles: [['protein', 0.45], ['grains', 0.35], ['vegetables', 0.2]]
  },
  {
    type: 'snack',
    name: 'Uzkoda',
    roles: [['fruits', 0.6], ['dairy-or-eggs', 0.4]]
  }
];

function matchesRole(product, role) {
  switch (role) {
    case 'grains':
      return product.category === 'grains';
    case 'dairy-or-eggs':
      return ['dairy', 'eggs'].includes(product.category);
    case 'fruits':
      return product.category === 'fruits';
    case 'vegetables':
      return product.category === 'vegetables';
    case 'protein':
      return ['meat', 'fish', 'eggs', 'dairy', 'nuts'].includes(product.category)
        || Number(product.protein_100g) >= 8;
    default:
      return false;
  }
}

function addCalories(meal, pantry, remaining, targetKcal, role, usageCounts = null) {
  let caloriesLeft = targetKcal;
  const selectedIds = new Set(meal.ingredients.map((ingredient) => ingredient.id));
  const candidates = pantry
    .filter((product) => !selectedIds.has(product.foodItemId)
      && remaining.get(product.foodItemId) > 0
      && Number(product.kcal_100g) > 0
      && (!role || matchesRole(product, role)))
    .sort((a, b) => {
      if (usageCounts) {
        const usageDifference = (usageCounts.get(a.foodItemId) || 0) - (usageCounts.get(b.foodItemId) || 0);
        if (usageDifference) return usageDifference;
      }
      const availableCaloriesA = Number(a.kcal_100g) * remaining.get(a.foodItemId) / 100;
      const availableCaloriesB = Number(b.kcal_100g) * remaining.get(b.foodItemId) / 100;
      return availableCaloriesB - availableCaloriesA || a.name.localeCompare(b.name, 'lv');
    });

  for (const product of candidates) {
    if (caloriesLeft <= 1 || meal.ingredients.length >= 5) break;
    const kcalPer100g = Number(product.kcal_100g);
    const desiredGrams = Math.ceil(caloriesLeft / kcalPer100g * 100);
    const grams = Math.min(remaining.get(product.foodItemId), desiredGrams, 500);
    if (grams < 1) continue;
    meal.ingredients.push({ id: product.foodItemId, grams });
    remaining.set(product.foodItemId, remaining.get(product.foodItemId) - grams);
    if (usageCounts) usageCounts.set(product.foodItemId, (usageCounts.get(product.foodItemId) || 0) + 1);
    caloriesLeft -= kcalPer100g * grams / 100;
  }
}

function buildDailyPlan(pantry, target, varietyFirst) {
  const remaining = new Map(pantry.map((product) => [product.foodItemId, Math.max(0, Number(product.grams) || 0)]));
  const usageCounts = varietyFirst ? new Map() : null;
  const meals = [];

  for (const definition of mealDefinitions) {
    const meal = { type: definition.type, name: definition.name, steps: ['Sagatavo sastāvdaļas atbilstoši to iepakojuma norādēm.', 'Pasniedz gatavo ēdienu.'], ingredients: [] };
    const mealTarget = target.meals[definition.type];
    for (const [role, share] of definition.roles) {
      addCalories(meal, pantry, remaining, mealTarget * share, role, usageCounts);
    }
    const caloriesUsed = meal.ingredients.reduce((sum, ingredient) => {
      const product = pantry.find((item) => item.foodItemId === ingredient.id);
      return sum + Number(product.kcal_100g) * ingredient.grams / 100;
    }, 0);
    addCalories(meal, pantry, remaining, Math.max(0, mealTarget - caloriesUsed), null, usageCounts);
    if (meal.ingredients.length) {
      // A descriptive name ("Pusdienas: Vistas gaļa, Rīsi, Burkāni"): saved meals become recipes keyed
      // by name, so a generic "Pusdienas" would merge different users' meals into one recipe
      const names = meal.ingredients.map((ingredient) => pantry.find((item) => item.foodItemId === ingredient.id).name);
      meal.name = `${definition.name}: ${names.join(', ')}`.slice(0, 100);
      meals.push(meal);
    }
  }

  const fullDay = mealDefinitions.every((definition) => meals.some((meal) => meal.type === definition.type));
  return {
    mode: fullDay ? 'plan' : 'recipes',
    meals,
    note: varietyFirst
      ? 'This deterministic plan prioritises ingredient variety, using the products and quantities you have at home.'
      : 'This deterministic plan is built from the products and quantities you have at home.'
  };
}

function buildDailyAlgorithmPlan(pantry, target) {
  return buildDailyPlan(pantry, target, false);
}

function buildDailyVarietyPlan(pantry, target) {
  return buildDailyPlan(pantry, target, true);
}

function scoreDailyPlan(plan, target, { enoughForFullDay, warnings = [] }) {
  const calorieDeviation = Math.abs(plan.totalKcal - target.dailyKcal) / Math.max(1, target.dailyKcal);
  const proteinDeviation = Math.abs(plan.totalProtein - target.proteinGrams) / Math.max(1, target.proteinGrams);
  const mealTypes = new Set(plan.meals.map((meal) => meal.type));
  const ingredients = plan.meals.flatMap((meal) => meal.ingredients);
  const ingredientIds = new Set(ingredients.map((ingredient) => ingredient.foodItemId));
  const missingMealPenalty = enoughForFullDay ? (mealDefinitions.length - mealTypes.size) * 15 : 0;
  const varietyPenalty = Math.max(0, 8 - ingredientIds.size) * 2 + (ingredients.length - ingredientIds.size) * 1.5;
  return round(calorieDeviation * 60 + proteinDeviation * 20 + missingMealPenalty + varietyPenalty + warnings.length * 8, 2);
}

module.exports = { buildDailyAlgorithmPlan, buildDailyVarietyPlan, scoreDailyPlan };
