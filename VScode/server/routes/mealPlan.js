const express = require('express');

const { loadPantry } = require('../services/pantry');
const { calculateNutritionTarget, withAnalysis } = require('../services/nutrition');
const { validateMealPlan } = require('../services/mealPlanValidation');
const { askGemini, buildMealPlanPrompt } = require('../services/ai');
const { requireUser } = require('../middleware/requireUser');
const { asyncRoute } = require('../middleware/asyncRoute');
const { buildDailyAlgorithmPlan, buildDailyVarietyPlan, scoreDailyPlan } = require('../services/dailyPlanner');
const { allergenLabels, productAllergens } = require('../services/weeklyPlanner');

const router = express.Router();

const lastGenerationByUser = new Map();

router.post('/api/meal-plan/generate', requireUser, asyncRoute(async (request, response) => {
  const userKey = String(request.user._id);
  const now = Date.now();
  if (now - (lastGenerationByUser.get(userKey) || 0) < 10000) {
    return response.status(429).json({ error: 'Wait 10 seconds before generating another plan.' });
  }
  lastGenerationByUser.set(userKey, now);

  const target = calculateNutritionTarget(request.user);
  if (target.error) return response.status(400).json({ error: target.error });

  const pantry = await loadPantry(request.user._id);
  if (!pantry.length) {
    return response.status(400).json({ error: 'Add products to My products before generating a plan.' });
  }
  if (!pantry.some((product) => product.grams > 0)) {
    return response.status(400).json({ error: 'Increase the quantity of at least one product before generating a meal plan.' });
  }

  const vegetarian = request.body?.diet === 'vegetarian'
    || (request.body?.diet !== 'standard' && request.user.diet === 'vegetarian');
  const allergens = Array.isArray(request.body?.allergens)
    ? request.body.allergens.filter((allergen) => allergenLabels.includes(allergen))
    : [];
  // Only products the user actually has (more than 0 g) and that match the diet and allergen choices
  const usablePantry = pantry.filter((product) => product.grams > 0
    && (!vegetarian || product.vegetarian !== false)
    && !productAllergens(product).some((allergen) => allergens.includes(allergen)));
  if (!usablePantry.length) {
    return response.status(400).json({ error: 'None of the products you have (quantity above 0 g) meet the selected diet and allergen restrictions. Adjust your selections or add products.' });
  }

  const availableKcal = usablePantry.reduce((sum, p) => sum + p.kcal_100g * p.grams / 100, 0);
  const enoughForFullDay = availableKcal >= target.dailyKcal * 0.9;

  const evaluateCandidate = (raw, method) => {
    const checked = validateMealPlan(raw, usablePantry, target, { vegetarian });
    if (!checked.ok) return { candidate: null, issues: [checked.error] };
    const issues = [...checked.warnings];
    if (method === 'ai' && checked.plan.mode !== 'plan' && enoughForFullDay) {
      issues.push(`There are enough products for the full day (${Math.round(availableKcal)} kcal); include all four meals.`);
    }
    return {
      candidate: {
        method,
        plan: checked.plan,
        score: scoreDailyPlan(checked.plan, target, { enoughForFullDay, warnings: issues })
      },
      issues
    };
  };

  const algorithmCandidate = evaluateCandidate(buildDailyAlgorithmPlan(usablePantry, target), 'algorithm').candidate;
  const varietyCandidate = evaluateCandidate(buildDailyVarietyPlan(usablePantry, target), 'variety').candidate;

  const prompt = buildMealPlanPrompt(target, usablePantry, vegetarian, allergens);
  let aiCandidate = null;
  let aiFailure = '';
  let aiFailureStatus = 0;
  let lastError = 'Unable to generate a meal plan.';
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const attemptPrompt = attempt === 1 ? prompt
        : `${prompt}\n\nTava iepriekšējā atbilde bija nederīga: ${lastError} Izlabo to un raksti latviešu valodā.`;
      const raw = await askGemini(attemptPrompt);
      console.log(`AI response (attempt ${attempt}): ${(raw?.meals || []).length} meals`, (raw?.meals || []).map((meal) => meal?.type));
      const { candidate, issues } = evaluateCandidate(raw, 'ai');
      if (!candidate) {
        lastError = issues.join(' ');
        continue;
      }
      if (!aiCandidate || candidate.score < aiCandidate.score) aiCandidate = candidate;
      if (!issues.length) break;
      lastError = issues.join(' ');
    } catch (error) {
      if (error.retryable && attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, 3000));
        continue;
      }
      if (error.status) {
        aiFailure = error.message;
        aiFailureStatus = error.status;
        break;
      }
      lastError = 'The AI response was invalid.';
    }
  }

  if (!aiCandidate && !aiFailure) aiFailure = lastError;
  if (!aiCandidate && aiFailure) console.warn(`Daily AI candidate unavailable; using deterministic candidates: ${aiFailure}`);
  const candidates = [algorithmCandidate, varietyCandidate, aiCandidate].filter(Boolean);
  if (!candidates.length) {
    return response.status(aiFailureStatus || 422).json({ error: `${aiFailure || lastError} Please try again.` });
  }

  const chosen = candidates.reduce((best, candidate) => candidate.score < best.score ? candidate : best);
  const methodNames = { algorithm: 'The original deterministic algorithm', variety: 'The variety-focused algorithm', ai: 'The AI' };
  const comparison = {
    selectedMethod: chosen.method,
    algorithmScore: algorithmCandidate?.score ?? null,
    aiScore: aiCandidate?.score ?? null,
    varietyScore: varietyCandidate?.score ?? null,
    explanation: aiCandidate
      ? `${methodNames[chosen.method]} selected based on calorie and protein targets, meal coverage, and ingredient variety. Lower scores are better.`
      : `AI was unavailable or invalid. ${methodNames[chosen.method]} was selected based on the same scoring criteria.`
  };
  const incomplete = enoughForFullDay && chosen.plan.mode !== 'plan';
  return response.json(await withAnalysis({
    ...chosen.plan,
    ...(incomplete ? { incomplete: true } : {}),
    comparison,
    candidates: candidates.map(({ method, score, plan }) => ({ method, score, plan }))
  }));
}));

module.exports = router;
