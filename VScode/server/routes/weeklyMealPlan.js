const express = require('express');
const FoodItem = require('../models/FoodItem');
const { calculateNutritionTarget, withDayAnalysis } = require('../services/nutrition');
const { askGemini } = require('../services/ai');
const { requireUser } = require('../middleware/requireUser');
const { asyncRoute } = require('../middleware/asyncRoute');
const {
  chooseProducts, buildAlgorithmPlan, buildVarietyAlgorithmPlan, evaluatePlan,
  buildWeeklyComparisonPrompt, allergenLabels
} = require('../services/weeklyPlanner');

const router = express.Router();
const lastGenerationByUser = new Map();

router.post('/api/meal-plan/generate-week', requireUser, asyncRoute(async (request, response) => {
  const budget = Number(request.body?.budget);
  if (!Number.isFinite(budget) || budget < 5 || budget > 1000) return response.status(400).json({ error: 'The weekly budget must be between €5 and €1,000.' });
  const userKey = `week:${String(request.user._id)}`, now = Date.now();
  if (now - (lastGenerationByUser.get(userKey) || 0) < 10000) return response.status(429).json({ error: 'Wait 10 seconds before generating another plan.' });
  lastGenerationByUser.set(userKey, now);

  const target = calculateNutritionTarget(request.user);
  if (target.error) return response.status(400).json({ error: target.error });
  const vegetarian = request.body?.diet === 'vegetarian' || (request.body?.diet !== 'standard' && request.user.diet === 'vegetarian');
  const allergens = Array.isArray(request.body?.allergens) ? request.body.allergens.filter((a) => allergenLabels.includes(a)) : [];
  const catalog = await FoodItem.find({ type: 'food-item', verified: { $ne: false } }).lean();
  const selection = chooseProducts(catalog, vegetarian, allergens);
  if (selection.error) return response.status(422).json({ error: selection.error });

  const algorithmRaw = buildAlgorithmPlan(selection.groups, target);
  const algorithmResult = evaluatePlan(algorithmRaw, catalog, budget, target, vegetarian, allergens, 'algorithm');
  const varietyRaw = buildVarietyAlgorithmPlan(selection.groups, target);
  const varietyResult = evaluatePlan(varietyRaw, catalog, budget, target, vegetarian, allergens, 'variety');
  const deterministicCandidates = [
    ...(algorithmResult.ok ? [{ ...algorithmResult, method: 'algorithm', raw: algorithmRaw }] : []),
    ...(varietyResult.ok ? [{ ...varietyResult, method: 'variety', raw: varietyRaw }] : [])
  ];
  if (!deterministicCandidates.length) {
    return response.status(422).json({
      error: `Neither deterministic algorithm could create a complete plan within this budget. ${algorithmResult.error || varietyResult.error} Increase the budget or remove a restriction.`
    });
  }
  const bestDeterministic = deterministicCandidates.reduce((best, candidate) => candidate.score < best.score ? candidate : best);

  const allowedGrams = new Map();
  for (const day of bestDeterministic.raw.days) for (const meal of day.meals) for (const item of meal.ingredients) {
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
          aiResult = { ok: false, error: `The AI exceeded the weekly quantity for "${item.name}".` };
          break;
        }
      }
    }
  } catch (error) {
    console.warn(`Weekly AI candidate unavailable: ${error.message}`);
  }

  const candidates = [
    ...deterministicCandidates,
    ...(aiResult?.ok ? [{ ...aiResult, method: 'ai' }] : [])
  ];
  const chosen = candidates.reduce((best, candidate) => candidate.score < best.score ? candidate : best);
  const methodNames = { algorithm: 'Sākotnējais deterministiskais algoritms', variety: 'Daudzveidības algoritms', ai: 'MI' };
  const days = await withDayAnalysis(chosen.plan.days);
  const comparison = {
    selectedMethod: chosen.method,
    algorithmScore: algorithmResult.ok ? algorithmResult.score : null,
    aiScore: aiResult?.ok ? aiResult.score : null,
    varietyScore: varietyResult.ok ? varietyResult.score : null,
    explanation: aiResult?.ok
      ? `${methodNames[chosen.method]} izvēlēts pēc kaloriju un olbaltumvielu mērķu atbilstības, budžeta izlietojuma un ēdienu dažādības. Zemāks vērtējums ir labāks.`
      : `MI kandidāts nebija pieejams vai bija nederīgs. ${methodNames[chosen.method]} izvēlēts pēc tiem pašiem vērtēšanas kritērijiem.`
  };
  const responsePlan = {
    ...chosen.plan,
    days,
    comparison,
    note: `${chosen.plan.note} Produktu saraksts veidots no kopīgā kataloga, nevis no mājās esošajiem produktiem.`,
    candidates: candidates.map(({ method, score, plan }) => ({ method, score, plan }))
  };
  return response.json(responsePlan);
}));

module.exports = router;
