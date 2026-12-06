const express = require('express');
const FoodItem = require('../models/FoodItem');
const { calculateNutritionTarget } = require('../services/nutrition');
const { askGemini } = require('../services/ai');
const { requireUser } = require('../middleware/requireUser');
const { asyncRoute } = require('../middleware/asyncRoute');
const { chooseProducts, buildAlgorithmPlan, evaluatePlan, buildWeeklyComparisonPrompt, allergenLabels } = require('../services/weeklyPlanner');

const router = express.Router();
const lastGenerationByUser = new Map();

router.post('/api/meal-plan/generate-week', requireUser, asyncRoute(async (request, response) => {
  const budget = Number(request.body?.budget);
  if (!Number.isFinite(budget) || budget < 5 || budget > 1000) return response.status(400).json({ error: 'Nedēļas budžetam jābūt no 5 līdz 1000 EUR.' });
  const userKey = `week:${String(request.user._id)}`, now = Date.now();
  if (now - (lastGenerationByUser.get(userKey) || 0) < 10000) return response.status(429).json({ error: 'Pagaidi 10 sekundes pirms nākamās ģenerēšanas.' });
  lastGenerationByUser.set(userKey, now);

  const target = calculateNutritionTarget(request.user);
  if (target.error) return response.status(400).json({ error: target.error });
  const vegetarian = request.body?.diet === 'vegetarian' || (request.body?.diet !== 'standard' && request.user.diet === 'vegetarian');
  const allergens = Array.isArray(request.body?.allergens) ? request.body.allergens.filter((a) => allergenLabels.includes(a)) : [];
  const catalog = await FoodItem.find({ type: 'food-item' }).lean();
  const selection = chooseProducts(catalog, vegetarian, allergens);
  if (selection.error) return response.status(422).json({ error: selection.error });

  const algorithmRaw = buildAlgorithmPlan(selection.groups, target);
  const algorithmResult = evaluatePlan(algorithmRaw, catalog, budget, target, vegetarian, allergens, 'algorithm');
  if (!algorithmResult.ok) return response.status(422).json({ error: `Ar šo budžetu algoritms nevar izveidot pilnvērtīgu nedēļas plānu. ${algorithmResult.error} Palielini budžetu.` });

  // MI saņem algoritma izvēlēto produktu sarakstu un tā plāna daudzumus kā stingrus griestus.
  const allowedGrams = new Map();
  for (const day of algorithmRaw.days) for (const meal of day.meals) for (const item of meal.ingredients) {
    allowedGrams.set(item.foodItemId, (allowedGrams.get(item.foodItemId) || 0) + item.grams);
  }
  const selectedProducts = selection.products.map((p) => ({ ...p, weeklyGrams: allowedGrams.get(p.id) || 0 }));
  let aiResult = null;
  try {
    const aiRaw = await askGemini(buildWeeklyComparisonPrompt(target, selectedProducts, budget, vegetarian, allergens));
    aiResult = evaluatePlan(aiRaw, catalog, budget, target, vegetarian, allergens, 'ai');
    if (aiResult.ok) {
      for (const item of aiResult.plan.shoppingList) {
        if (item.grams > (allowedGrams.get(item.foodItemId) || 0)) {
          aiResult = { ok: false, error: `MI pārsniedza produkta ${item.name} nedēļas daudzumu.` };
          break;
        }
      }
    }
  } catch (error) {
    console.warn(`MI nedēļas plāna kandidāts nav pieejams: ${error.message}`);
  }

  const useAi = aiResult?.ok && aiResult.score < algorithmResult.score;
  const chosen = useAi ? aiResult : algorithmResult;
  chosen.plan.comparison = {
    selectedMethod: useAi ? 'ai' : 'algorithm',
    algorithmScore: algorithmResult.score,
    aiScore: aiResult?.ok ? aiResult.score : null,
    explanation: aiResult?.ok
      ? (useAi ? 'MI variants ieguva labāku kopējo vērtējumu pēc kaloriju atbilstības, izmaksām un ēdienreižu dažādības.' : 'Algoritma variants ieguva labāku kopējo vērtējumu pēc kaloriju atbilstības, izmaksām un ēdienreižu dažādības.')
      : 'MI kandidātu neizdevās validēt, tāpēc izmantots algoritma variants.'
  };
  chosen.plan.note = `${chosen.plan.note} Produktu saraksts veidots no kataloga, nevis no mājās esošajiem produktiem.`;
  return response.json(chosen.plan);
}));

module.exports = router;
