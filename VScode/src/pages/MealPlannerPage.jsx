import { useEffect, useState } from 'react';
import { AddProductDialog } from '../components/AddProductDialog';
import { MealPlanCard } from '../components/MealPlanCard';
import { PantryRow } from '../components/PantryRow';
import { PlanAnalysis } from '../components/PlanAnalysis';
import { requestJson } from '../lib/api';
import { goalLabels } from '../lib/labels';

const allergenOptions = [
  ['gluten', 'Gluten'],
  ['milk', 'Milk'],
  ['eggs', 'Eggs'],
  ['fish', 'Fish'],
  ['peanuts', 'Peanuts'],
  ['nuts', 'Tree nuts']
];
const allergenHelpText = 'Allergen tags are inferred from product names and categories. Check product labels before eating.';

function PlanComparison({ comparison, weekly = false }) {
  const selectedMethodLabel = {
    algorithm: 'Original algorithm',
    variety: 'Variety algorithm',
    ai: 'AI plan'
  }[comparison.selectedMethod] || 'Original algorithm';
  return (
    <section className="rounded-2xl border border-forest/10 bg-white p-5">
      <h3 className="mb-2 font-display text-xl text-forest">Three-way plan comparison</h3>
      <p className="mb-3 text-sm text-ink/70">{comparison.explanation}</p>
      <div className="grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl bg-cream/70 p-3"><span className="block text-xs text-ink/50">Selected result</span><strong className="text-forest">{selectedMethodLabel}</strong></div>
        <div className="rounded-xl bg-cream/70 p-3"><span className="block text-xs text-ink/50">Algorithm score</span><strong className="text-forest">{comparison.algorithmScore ?? 'Not available'}</strong></div>
        <div className="rounded-xl bg-cream/70 p-3"><span className="block text-xs text-ink/50">Variety score</span><strong className="text-forest">{comparison.varietyScore ?? 'Not available'}</strong></div>
        <div className="rounded-xl bg-cream/70 p-3"><span className="block text-xs text-ink/50">AI score</span><strong className="text-forest">{comparison.aiScore ?? 'Not available'}</strong></div>
      </div>
      <p className="mt-2 mb-0 text-xs text-ink/50">
        {weekly
          ? 'Lower score is better. The score combines calorie and protein target deviation, budget use, and recipe variety.'
          : 'Lower score is better. The score combines calorie and protein target deviation, meal coverage, and ingredient variety.'}
      </p>
    </section>
  );
}

function PlanCandidates({ candidates, selectedMethod, weekly = false }) {
  if (!candidates?.length) return null;

  const methodLabels = {
    algorithm: 'Original algorithm',
    variety: 'Variety algorithm',
    ai: 'AI plan'
  };

  return (
    <section className="rounded-2xl border border-forest/10 bg-white p-5">
      <h3 className="mb-2 font-display text-xl text-forest">All generated plans</h3>
      <p className="mb-4 text-sm text-ink/60">The selected plan is displayed separately; expand any candidate to inspect its meals.</p>
      <div className="grid gap-3">
        {candidates.map((candidate) => (
          <details key={candidate.method} className="rounded-xl border border-forest/10 bg-cream/40 p-4">
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 font-semibold text-forest">
              <span>
                {methodLabels[candidate.method] || candidate.method}
                {candidate.method === selectedMethod && <span className="ml-2 rounded-full bg-sage/60 px-2 py-1 text-xs">Selected</span>}
              </span>
              <span className="text-sm text-ink/60">
                Score: {candidate.score}
                {weekly
                  ? ` · €${candidate.plan.estimatedCostEur} · ${candidate.plan.averageDailyKcal} kcal/day`
                  : ` · ${candidate.plan.totalKcal} kcal · ${candidate.plan.totalProtein} g protein`}
              </span>
            </summary>
            {weekly ? (
              <div className="mt-4 grid gap-5">
                {candidate.plan.days?.map((day) => (
                  <section key={day.day} className="grid gap-3">
                    <div className="flex items-baseline justify-between border-b border-forest/15 pb-2">
                      <h4 className="mb-0 font-display text-xl text-forest">Day {day.day}</h4>
                      <span className="text-sm font-semibold text-ink/60">{day.totalKcal} kcal</span>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      {day.meals.map((meal, index) => <MealPlanCard key={`${day.day}-${meal.type}-${index}`} meal={meal} />)}
                    </div>
                  </section>
                ))}
                <div>
                  <h4 className="mb-2 font-display text-lg text-forest">Shopping list</h4>
                  <ul className="mb-0 grid gap-1 sm:grid-cols-2">
                    {candidate.plan.shoppingList?.map((item) => (
                      <li key={item.foodItemId} className="flex justify-between gap-3 border-b border-forest/5 py-2 text-sm">
                        <span>{item.name} · {item.grams} g</span><strong className="text-forest">€{item.costEur.toFixed(2)}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {candidate.plan.meals?.map((meal, index) => <MealPlanCard key={`${meal.type}-${index}`} meal={meal} />)}
              </div>
            )}
          </details>
        ))}
      </div>
    </section>
  );
}

export function MealPlannerPage({ user }) {
  const [target, setTarget] = useState(null);
  const [targetError, setTargetError] = useState('');
  const [pantry, setPantry] = useState([]);
  const [productSearch, setProductSearch] = useState('');
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [addingDemoProducts, setAddingDemoProducts] = useState(false);
  const [status, setStatus] = useState({ message: '', error: false });
  const [plan, setPlan] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [dailyDiet, setDailyDiet] = useState(user?.diet === 'vegetarian' ? 'vegetarian' : 'standard');
  const [dailyAllergens, setDailyAllergens] = useState([]);
  const [weeklyBudget, setWeeklyBudget] = useState('50');
  const [weeklyDiet, setWeeklyDiet] = useState(user?.diet === 'vegetarian' ? 'vegetarian' : 'standard');
  const [weeklyAllergens, setWeeklyAllergens] = useState([]);
  const [savedPlans, setSavedPlans] = useState([]);
  const [saving, setSaving] = useState(false);
  const [planSaved, setPlanSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    setDailyDiet(user.diet === 'vegetarian' ? 'vegetarian' : 'standard');
    setWeeklyDiet(user.diet === 'vegetarian' ? 'vegetarian' : 'standard');
    requestJson('/api/nutrition/target').then(setTarget).catch((error) => setTargetError(error.message));
    requestJson('/api/pantry').then((result) => setPantry(result.pantry)).catch(() => {});
    requestJson('/api/meal-plans').then((result) => setSavedPlans(result.plans.filter((saved) => saved.plan?.meals))).catch(() => {});
  }, [user]);

  async function updatePantryAmount(foodItemId, grams) {
    setStatus({ message: '', error: false });
    try {
      const result = await requestJson(`/api/pantry/${encodeURIComponent(foodItemId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grams })
      });
      setPantry(result.pantry);
    } catch (error) {
      setStatus({ message: error.message, error: true });
    }
  }

  async function add100Grams(foodItemId) {
    setStatus({ message: '', error: false });
    try {
      const result = await requestJson(`/api/pantry/${encodeURIComponent(foodItemId)}/add-100g`, { method: 'POST' });
      const updatedEntry = result.pantry.find((entry) => entry.foodItemId === foodItemId);
      if (!updatedEntry) throw new Error('The updated product was not returned by the server.');
      setPantry(result.pantry);
      return updatedEntry.grams;
    } catch (error) {
      setStatus({ message: error.message, error: true });
      return null;
    }
  }

  async function addDemoProducts() {
    setAddingDemoProducts(true);
    setStatus({ message: '', error: false });
    try {
      const result = await requestJson('/api/pantry/demo-products', { method: 'POST' });
      setPantry(result.pantry);
      setStatus({
        message: result.added
          ? `Added ${result.added} shared products at 0 g each. Existing amounts were unchanged.`
          : 'Shared products are already in your list. Existing amounts were unchanged.',
        error: false
      });
    } catch (error) {
      setStatus({ message: error.message, error: true });
    } finally {
      setAddingDemoProducts(false);
    }
  }

  async function removeFromPantry(foodItemId) {
    try {
      const result = await requestJson(`/api/pantry/${encodeURIComponent(foodItemId)}`, { method: 'DELETE' });
      setPantry(result.pantry);
    } catch (error) {
      setStatus({ message: error.message, error: true });
    }
  }

  async function generatePlan() {
    setGenerating(true);
    setStatus({ message: '', error: false });
    try {
      const result = await requestJson('/api/meal-plan/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ diet: dailyDiet, allergens: dailyAllergens })
      });
      setPlan(result);
      setPlanSaved(false);
    } catch (error) {
      setStatus({ message: error.message, error: true });
    } finally {
      setGenerating(false);
    }
  }

  async function generateWeeklyPlan() {
    setGenerating(true);
    setStatus({ message: '', error: false });
    try {
      const result = await requestJson('/api/meal-plan/generate-week', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budget: Number(weeklyBudget), diet: weeklyDiet, allergens: weeklyAllergens })
      });
      setPlan(result);
      setPlanSaved(false);
    } catch (error) {
      setStatus({ message: error.message, error: true });
    } finally {
      setGenerating(false);
    }
  }

  async function savePlan() {
    setSaving(true);
    setStatus({ message: '', error: false });
    try {
      const result = await requestJson('/api/meal-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan })
      });
      setSavedPlans((current) => [result.plan, ...current]);
      setPlanSaved(true);
      setStatus({ message: 'Meal plan saved.', error: false });
    } catch (error) {
      setStatus({ message: error.message, error: true });
    } finally {
      setSaving(false);
    }
  }

  async function deleteSavedPlan(id) {
    if (!window.confirm('Delete this saved meal plan?')) return;
    try {
      await requestJson(`/api/meal-plans/${encodeURIComponent(id)}`, { method: 'DELETE' });
      setSavedPlans((current) => current.filter((saved) => saved.id !== id));
    } catch (error) {
      setStatus({ message: error.message, error: true });
    }
  }

  function openSavedPlan(saved) {
    setPlan(saved.plan);
    setPlanSaved(true);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-16 text-sm text-ink/60">
        <a className="font-bold text-terracotta" href="/login">Log in</a> to plan your meals.
      </main>
    );
  }

  const inputClass = 'mt-2 w-full rounded-xl border border-forest/15 bg-cream/60 px-4 py-3 text-sm text-ink outline-none transition focus:border-forest focus:ring-4 focus:ring-forest/10';
  const normalizedProductSearch = productSearch.trim().toLocaleLowerCase();
  const filteredPantry = pantry.filter((entry) => entry.name.toLocaleLowerCase().includes(normalizedProductSearch));

  return (
    <main className="mx-auto grid max-w-5xl gap-8 px-5 py-14">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-terracotta">Meal planner</p>
        <h1 className="font-display text-4xl text-forest sm:text-5xl">Plan affordable meals for today or your whole week.</h1>
      </div>
      <AddProductDialog open={productDialogOpen} onClose={() => setProductDialogOpen(false)} onSaved={(nextPantry) => nextPantry && setPantry(nextPantry)} />

      <section className="rounded-3xl border border-forest/10 bg-white p-7 shadow-sm">
        <h2 className="mb-4 font-display text-2xl text-forest">Your daily target</h2>
        {targetError ? (
          <p className="mb-0 text-sm text-terracotta-dark">{targetError} <a className="font-bold text-terracotta" href="/profile">Complete your profile</a>.</p>
        ) : target ? (
          <dl className="mb-0 grid gap-5 sm:grid-cols-3">
            <div><dt className="text-xs font-bold uppercase tracking-wider text-ink/45">Calories</dt><dd className="mb-0 mt-1 text-2xl font-semibold text-forest">{target.dailyKcal} kcal</dd></div>
            <div><dt className="text-xs font-bold uppercase tracking-wider text-ink/45">Protein</dt><dd className="mb-0 mt-1 text-2xl font-semibold text-forest">{target.proteinGrams} g</dd></div>
            <div><dt className="text-xs font-bold uppercase tracking-wider text-ink/45">Goal</dt><dd className="mb-0 mt-1 text-2xl font-semibold text-forest">{goalLabels[target.goal]}</dd></div>
          </dl>
        ) : <p className="mb-0 text-sm text-ink/60">Loading…</p>}
      </section>

      <section className="rounded-3xl border border-forest/10 bg-white p-7 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="mb-0 font-display text-2xl text-forest">My products</h2>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={addDemoProducts} disabled={addingDemoProducts}
              className="rounded-xl border border-forest/20 px-5 py-3 text-sm font-bold text-forest transition hover:bg-cream disabled:opacity-60">
              {addingDemoProducts ? 'Adding…' : 'Add Shared products'}
            </button>
            <button type="button" onClick={() => setProductDialogOpen(true)} className="rounded-xl bg-forest px-5 py-3 text-sm font-bold text-white transition hover:bg-forest-light">Add product +</button>
          </div>
        </div>
        <label className="mb-4 block">
          <span className="sr-only">Search your products</span>
          <span className="relative block">
            <input
              type="search"
              value={productSearch}
              onChange={(event) => setProductSearch(event.target.value)}
              placeholder="Search your products…"
              className="pantry-search-input w-full rounded-xl border border-forest/15 bg-white px-4 py-3 pr-12 text-sm text-ink outline-none transition placeholder:text-ink/40 focus:border-forest focus:ring-4 focus:ring-forest/10"
            />
            {productSearch && (
              <button
                type="button"
                onClick={() => setProductSearch('')}
                aria-label="Clear product search"
                title="Clear search"
                className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-cream text-lg leading-none text-terracotta transition hover:bg-terracotta hover:text-white"
              >
                ×
              </button>
            )}
          </span>
        </label>
        <p className="mb-4 text-xs text-ink/50">Products you add are private to your account.</p>
        {filteredPantry.length ? (
          <ul className="mb-0 grid gap-2">
            {filteredPantry.map((entry) => (
              <PantryRow key={entry.foodItemId} entry={entry} onUpdate={updatePantryAmount} onAdd100g={add100Grams} onRemove={removeFromPantry}
                excluded={user.diet === 'vegetarian' && entry.vegetarian === false} />
            ))}
          </ul>
        ) : pantry.length && normalizedProductSearch ? (
          <p className="mb-0 text-sm text-ink/60">No products match “{productSearch.trim()}”.</p>
        ) : <p className="mb-0 text-sm text-ink/60">Add the products you have at home, with the nutrition values from the package.</p>}
        {pantry.length > 0 && pantry.every((entry) => entry.grams === 0) && (
          <p className="mt-3 mb-0 text-sm text-ink/60">All product amounts are 0 g. Use +100 g or edit an amount before generating a daily plan.</p>
        )}
      </section>

      {savedPlans.length > 0 && (
        <section className="rounded-3xl border border-forest/10 bg-white p-7 shadow-sm">
          <h2 className="mb-4 font-display text-2xl text-forest">Saved meal plans</h2>
          <ul className="mb-0 grid gap-2">
            {savedPlans.map((saved) => (
              <li key={saved.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-cream/60 px-4 py-3 text-sm">
                <span className="font-semibold text-forest">
                  {new Date(saved.createdAt).toLocaleString('lv-LV', { dateStyle: 'medium', timeStyle: 'short' })}
                  <span className="ml-2 font-normal text-ink/60">{saved.plan?.totalKcal ?? 0} kcal · {saved.plan?.meals?.length ?? 0} meals</span>
                </span>
                <span className="flex items-center gap-4">
                  <button type="button" onClick={() => openSavedPlan(saved)} className="font-bold text-forest hover:text-terracotta">View</button>
                  <button type="button" onClick={() => deleteSavedPlan(saved.id)} className="font-bold text-terracotta hover:text-terracotta-dark" aria-label="Delete saved plan">×</button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-3xl border border-forest/10 bg-white p-7 shadow-sm">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-terracotta">New feature</p>
        <h2 className="mb-2 font-display text-2xl text-forest">Plan your whole week by budget</h2>
        <p className="mb-5 text-sm text-ink/60">Enter your full grocery budget for seven days. The planner builds a new shopping list from the product catalogue; it does not depend on what is currently in your fridge.</p>
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-40 flex-1 text-sm font-semibold text-forest">
            Weekly budget (€)
            <input type="number" min="5" max="1000" step="1" value={weeklyBudget}
              onChange={(event) => setWeeklyBudget(event.target.value)} className={inputClass} />
          </label>
          <label className="min-w-40 flex-1 text-sm font-semibold text-forest">
            Diet
            <select value={weeklyDiet} onChange={(event) => setWeeklyDiet(event.target.value)} className={inputClass}>
              <option value="standard">No vegetarian restriction</option>
              <option value="vegetarian">Vegetarian</option>
            </select>
          </label>
          <button type="button" onClick={generateWeeklyPlan}
            disabled={generating || !target || Number(weeklyBudget) < 5 || Number(weeklyBudget) > 1000}
            className="rounded-xl bg-terracotta px-6 py-3.5 text-sm font-bold text-white transition hover:bg-terracotta-dark disabled:opacity-60">
            {generating ? 'Generating… (up to 1 min)' : 'Generate 7-day plan'}
          </button>
          <div className="w-full pt-2">
            <p className="mb-2 text-sm font-semibold text-forest">Exclude allergens</p>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink/70">
              {allergenOptions.map(([value, label]) => (
                <label key={value} className="flex items-center gap-2">
                  <input type="checkbox" checked={weeklyAllergens.includes(value)} onChange={(event) => setWeeklyAllergens((current) => event.target.checked ? [...current, value] : current.filter((item) => item !== value))} />
                  {label}
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-ink/50">{allergenHelpText}</p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-forest/10 bg-white p-7 shadow-sm">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-terracotta">Daily meal plan</p>
        <h2 className="mb-2 font-display text-2xl text-forest">Plan meals for today</h2>
        <p className="mb-5 text-sm text-ink/60">Build a plan from the products and amounts in My products. Choose dietary restrictions for this plan.</p>
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-40 flex-1 text-sm font-semibold text-forest">
            Diet
            <select value={dailyDiet} onChange={(event) => setDailyDiet(event.target.value)} className={inputClass}>
              <option value="standard">No vegetarian restriction</option>
              <option value="vegetarian">Vegetarian</option>
            </select>
          </label>
          <button type="button" onClick={generatePlan} disabled={generating || !pantry.some((entry) => entry.grams > 0) || !target}
            className="rounded-xl bg-terracotta px-6 py-3.5 text-sm font-bold text-white transition hover:bg-terracotta-dark disabled:opacity-60">
            {generating ? 'Generating… (up to 1 min)' : 'Generate Meal Plan for Today'}
          </button>
          <div className="w-full pt-2">
            <p className="mb-2 text-sm font-semibold text-forest">Exclude allergens</p>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink/70">
              {allergenOptions.map(([value, label]) => (
                <label key={value} className="flex items-center gap-2">
                  <input type="checkbox" checked={dailyAllergens.includes(value)} onChange={(event) => setDailyAllergens((current) => event.target.checked ? [...current, value] : current.filter((item) => item !== value))} />
                  {label}
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-ink/50">{allergenHelpText}</p>
          </div>
        </div>
      </section>
      <p className={`mb-0 min-h-5 text-sm ${status.error ? 'text-red-700' : 'text-forest/70'}`} role="status" aria-live="polite">{status.message}</p>

      {plan && (
        <section className="grid gap-5">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-forest/15 pb-4">
            <h2 className="mb-0 font-display text-3xl text-forest">
              {plan.mode === 'weekly' ? 'Your 7-day meal plan' : plan.mode === 'plan' ? 'Your meal plan for the day' : plan.incomplete ? 'Part of your meal plan' : 'Recipes you can make'}
            </h2>
            <div className="flex items-center gap-4">
              <p className="mb-0 text-sm font-semibold text-ink/60">{plan.mode === 'weekly' ? `${plan.averageDailyKcal} kcal/day · €${plan.estimatedCostEur} / €${plan.budgetEur}` : `${plan.totalKcal} / ${plan.target?.dailyKcal} kcal · ${plan.totalProtein} g protein`}</p>
              <button type="button" onClick={() => setPlan(null)} className="rounded-xl border border-forest/15 px-4 py-2 text-sm font-bold text-forest transition hover:bg-cream">
                Close
              </button>
            </div>
          </div>
          {plan.mode === 'weekly' ? (
            <div className="grid gap-6">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-cream/70 p-4"><p className="mb-1 text-xs font-bold uppercase tracking-wider text-ink/45">Estimated shopping</p><p className="mb-0 text-2xl font-semibold text-forest">€{plan.estimatedCostEur}</p></div>
                <div className="rounded-2xl bg-cream/70 p-4"><p className="mb-1 text-xs font-bold uppercase tracking-wider text-ink/45">Budget left</p><p className="mb-0 text-2xl font-semibold text-forest">€{plan.remainingBudgetEur}</p></div>
                <div className="rounded-2xl bg-cream/70 p-4"><p className="mb-1 text-xs font-bold uppercase tracking-wider text-ink/45">Daily average</p><p className="mb-0 text-2xl font-semibold text-forest">{plan.averageDailyKcal} kcal</p></div>
              </div>
              {plan.comparison && <PlanComparison comparison={plan.comparison} weekly />}
              <PlanCandidates candidates={plan.candidates} selectedMethod={plan.comparison?.selectedMethod} weekly />
              <section className="rounded-2xl border border-forest/10 bg-white p-5">
                <h3 className="mb-3 font-display text-xl text-forest">Shopping list</h3>
                {plan.shoppingList?.length ? (
                  <ul className="mb-0 grid gap-2 sm:grid-cols-2">
                    {plan.shoppingList.map((item) => (
                      <li key={item.foodItemId} className="flex justify-between gap-3 border-b border-forest/5 py-2 text-sm">
                        <span>{item.name} · {item.grams} g</span><strong className="text-forest">€{item.costEur.toFixed(2)}</strong>
                      </li>
                    ))}
                  </ul>
                ) : <p className="mb-0 text-sm text-ink/60">All planned ingredients are already available in your products.</p>}
              </section>
              {plan.days?.map((day) => (
                <section key={day.day} className="grid gap-3">
                  <div className="flex items-baseline justify-between border-b border-forest/15 pb-2">
                    <h3 className="mb-0 font-display text-2xl text-forest">Day {day.day}</h3>
                    <span className="text-sm font-semibold text-ink/60">{day.totalKcal} kcal</span>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {day.meals.map((meal, index) => <MealPlanCard key={`${day.day}-${meal.type}-${index}`} meal={meal} />)}
                  </div>
                  {day.analysis && <PlanAnalysis analysis={day.analysis} />}
                </section>
              ))}
            </div>
          ) : null}
          {plan.mode !== 'weekly' && plan.incomplete ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-terracotta/20 bg-terracotta/5 px-5 py-4 text-sm text-terracotta-dark">
              <span>You have enough products for a full day, but the planner could not fill every meal this time.</span>
              {!planSaved && (
                <button type="button" onClick={generatePlan} disabled={generating}
                  className="rounded-lg bg-terracotta px-4 py-2 text-xs font-bold text-white transition hover:bg-terracotta-dark disabled:opacity-60">
                  {generating ? 'Generating…' : 'Try again'}
                </button>
              )}
            </div>
          ) : plan.mode !== 'weekly' && plan.mode !== 'plan' && <p className="mb-0 text-sm text-ink/60">Your products are not enough for a full day, so here are recipes you can make now.</p>}
          {plan.mode !== 'weekly' && (
            <div className="grid gap-5 md:grid-cols-2">
              {(plan.meals || []).map((meal, index) => <MealPlanCard key={`${meal.type}-${index}`} meal={meal} />)}
            </div>
          )}
          {plan.mode !== 'weekly' && plan.comparison && <PlanComparison comparison={plan.comparison} />}
          {plan.mode !== 'weekly' && <PlanCandidates candidates={plan.candidates} selectedMethod={plan.comparison?.selectedMethod} />}
          {plan.note && <p className="mb-0 text-sm italic text-ink/60">{plan.note}</p>}
          {plan.analysis && <PlanAnalysis analysis={plan.analysis} />}
          <button type="button" onClick={savePlan} disabled={saving || planSaved}
            className="justify-self-start rounded-xl bg-forest px-5 py-3 text-sm font-bold text-white transition hover:bg-forest-light disabled:opacity-60">
            {planSaved ? 'Saved' : saving ? 'Saving…' : 'Save this plan'}
          </button>
          <p className="mb-0 text-xs text-ink/45">
            Generated by {plan.comparison?.selectedMethod === 'variety'
              ? 'our variety-focused algorithm'
              : plan.comparison?.selectedMethod === 'algorithm'
                ? 'our original deterministic algorithm'
                : 'AI'}.
            {' '}Nutrition values are calculated from our database and are for guidance only, not medical advice. Shopping costs are estimated by ingredient weight; actual package prices may differ.
          </p>
        </section>
      )}
    </main>
  );
}
