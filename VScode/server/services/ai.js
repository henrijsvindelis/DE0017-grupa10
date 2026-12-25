

function buildMealPlanPrompt(target, pantry, vegetarian = false, allergens = []) {
  const products = pantry.map((p) => ({
    id: p.foodItemId, name: p.name,
    ...(p.category ? { category: p.category } : {}),
    availableGrams: p.grams,
    kcal_100g: p.kcal_100g, protein_100g: p.protein_100g
  }));
  return `Tu esi uztura plānotājs. Izveido vienas dienas ēdienkarti latviešu valodā.
Lietotāja mērķis: ${target.goal} (lose = zaudēt svaru, maintain = saglabāt svaru, gain = pieņemties svarā).${vegetarian ? '\nLietotājs ir veģetārietis: neizmanto un nemini gaļu vai zivis.' : ''}
${allergens.length ? `Izslēgtie alergēni (${allergens.join(', ')}): neizmanto un nemini produktus, kas tos satur.\n` : ''}Dienas kaloriju mērķis: ${target.dailyKcal} kcal; olbaltumvielu mērķis: aptuveni ${target.proteinGrams} g.
Ēdienreižu kaloriju mērķi: ${JSON.stringify(target.meals)}.

Pieejamie produkti (izmanto TIKAI šos produktus pēc precīza "id" un nepārsniedz availableGrams nevienam produktam; ja norādīta "category", izmanto to, lai izvēlētos ēdienreizēm piemērotus produktus). Produktu nosaukumus saglabā tieši tādus, kādi tie norādīti katalogā. Ēdienu nosaukumus, pagatavošanas soļus un piezīmes raksti latviski.
${JSON.stringify(products)}

Prasības:
- Veido reālistiskus, ikdienišķus ēdienus, ko gatavo Latvijā. Dabiskas produktu kombinācijas ir svarīgākas par precīzu kaloriju mērķi.
- Katrā ēdienreizē parasti izmanto 1–3 saderīgus produktus. Nekombinē produktus, kurus parasti kopā neēd.
- Brokastīs piedāvā vienkāršu ēdienu, piemēram, auzu putru VAI olu ēdienu (omleti vai vārītas olas).
- Pusdienās un vakariņās iekļauj olbaltumvielu avotu, piedevu un, ja pieejami, dārzeņus.
- Uzkodai izvēlies vienkāršu, nelielu ēdienu.
- Nav jāizmanto visi produkti; izvēlies katrai ēdienreizei piemērotākos.
- Ja pieejamo produktu pietiek dienas mērķim, norādi mode = "plan" un iekļauj visas četras ēdienreizes (breakfast, lunch, dinner, snack).
- Ja produktu nepietiek, norādi mode = "recipes" un piedāvā 1–3 pagatavojamas receptes.
- Dienas kopējās kalorijas centies turēt ±10% robežās no mērķa. Atsevišķa ēdienreize var atšķirties vairāk, ja tā ēdiens ir dabiskāks.
- Pielāgo porciju lielumus kaloriju mērķim, nevis kombinē nesaderīgus produktus.
- Katram produktam, kas minēts ēdiena nosaukumā vai pagatavošanas solī, jābūt norādītam arī "ingredients" sarakstā ar tā daudzumu gramos.
- Nemini alternatīvas vai produktus, kas netiek izmantoti.
- Sāli, piparus, ūdeni, eļļu un garšvielas drīkst minēt pagatavošanas soļos, bet ne sastāvdaļās.
- Grami norāda neapstrādāta produkta svaru. Olas norādi veselos gabalos (1 ola ir aptuveni 50 g).
- Dažādo ēdienreizes: ja pieejamas alternatīvas, vienu un to pašu ogļhidrātu avotu neizmanto vairāk kā divās ēdienreizēs.
- Saglabā produktu nosaukumus tieši tādus, kādi tie norādīti katalogā. Visu pārējo tekstu raksti latviešu valodā.

Atbildi TIKAI JSON formātā:
{"mode":"plan","meals":[{"type":"breakfast","name":"...","steps":["...","..."],"ingredients":[{"id":"...","name":"precīzs produkta nosaukums katalogā","grams":100}]}],"note":"īsa piezīme latviešu valodā"}
type jābūt vienam no: breakfast, lunch, dinner, snack.`;
}


function buildWeeklyMealPlanPrompt(target, products, pantry, budget, vegetarian = false) {
  const availableAtHome = Object.fromEntries(pantry.map((item) => [item.foodItemId, item.grams]));
  const catalog = products.map((p) => ({
    id: p.id, name: p.name, category: p.category || '',
    kcal_100g: p.kcal_100g, protein_100g: p.protein_100g,
    price_eur_per_kg: p.price_eur_per_kg,
    availableAtHomeGrams: availableAtHome[p.id] || 0
  }));
  return `Tu esi uztura plānotājs. Izveido pilnu 7 dienu ēdienkarti latviešu valodā.
Papildu nedēļas budžets produktiem, kas jānopērk, ir ${budget.toFixed(2)} EUR. Produkti, kas jau ir mājās, nerada papildu izmaksas.
Dienas uztura mērķis: ${target.dailyKcal} kcal un aptuveni ${target.proteinGrams} g olbaltumvielu.
Lietotāja mērķis: ${target.goal}.${vegetarian ? '\nLietotājs ir veģetārietis: neizmanto gaļu vai zivis.' : ''}
Produktu katalogs (izmanto tikai šos ID; cenas norādītas EUR/kg; availableAtHomeGrams produkti jau ir mājās). Saglabā produktu nosaukumus tieši tādus, kādi tie norādīti katalogā; pārējo tekstu raksti latviešu valodā.
${JSON.stringify(catalog)}
Prasības:
- Izveido tieši 7 dienas (1. līdz 7. diena), katrā tieši četras ēdienreizes: breakfast, lunch, dinner un snack.
- Iekļauj daudzveidīgus, vienkāršus Latvijā gatavotus ēdienus. Atkārtoti izmanto pērkamos produktus, lai iekļautos budžetā un mazinātu pārtikas atlikumus.
- Vispirms izmanto mājās pieejamos produktus. Pirkuma izmaksas aprēķini tikai daudzumam virs availableAtHomeGrams.
- Summa pēc formulas price_eur_per_kg × papildu grami / 1000 nedrīkst pārsniegt ${budget.toFixed(2)} EUR. Atstāj nelielu rezervi.
- Katrā ēdienreizē parasti iekļauj 1–5 sastāvdaļas. Tām jābūt no kataloga, norādot precīzu ID un gramus.
- Dienas kalorijas centies turēt ±15% robežās no mērķa. Pielāgo porciju lielumus, nevis pievieno nesaderīgus produktus.
- Pagatavošanas soļos nemini sastāvdaļas, kas nav iekļautas sastāvdaļu sarakstā. Sāli, piparus, ūdeni un garšvielas drīkst minēt.
- Grami norāda neapstrādāta produkta svaru.
- Saglabā produktu nosaukumus tieši tādus, kādi tie norādīti katalogā. Ēdienu nosaukumus, pagatavošanas soļus un piezīmes raksti latviešu valodā.
Atbildi tikai JSON formātā:
{"days":[{"day":1,"meals":[{"type":"breakfast","name":"...","steps":["..."],"ingredients":[{"id":"...","grams":100}]}]}],"note":"..."}`;
}

const aiProviders = [
  {
    name: 'Gemini',
    key: () => process.env.GEMINI_API_KEY,
    url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    model: () => process.env.GEMINI_MODEL || 'gemini-3.8-flash'
  },
  {
    name: 'Groq',
    key: () => process.env.GROQ_API_KEY,
    url: 'https://api.groq.com/openai/v1/chat/completions',
    model: () => process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
    // The default reasoning level can consume completion tokens and truncate the response.
    // "low" leaves enough tokens for a complete response.
    options: (model) => (model.includes('gpt-oss') ? { reasoning_effort: 'low', max_completion_tokens: 14000 } : {})
  }
];

async function callProvider(provider, prompt) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  try {
    const model = provider.model();
    const result = await fetch(provider.url, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${provider.key()}` },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        ...(provider.options ? provider.options(model) : {})
      })
    });
    if (!result.ok) {
      const details = await result.text();
      console.error(`${provider.name} error`, result.status, details.slice(0, 500));
      const error = new Error(`${provider.name} returned an error (${result.status}).`);
      error.status = result.status;
      throw error;
    }
    const data = await result.json();
    // A truncated response may be valid JSON while missing meals, so reject it.
    if (data.choices?.[0]?.finish_reason === 'length') {
      console.error(`${provider.name} response was truncated (completion token limit reached).`);
      const error = new Error(`${provider.name} returned an incomplete response.`);
      error.status = 502;
      throw error;
    }
    const text = data.choices?.[0]?.message?.content || '';
    return JSON.parse(text.replace(/```json|```/g, '').trim());
  } finally {
    clearTimeout(timer);
  }
}

async function askGemini(prompt) {
  const available = aiProviders.filter((provider) => provider.key());
  if (!available.length) {
    const error = new Error('No AI API key is configured (GEMINI_API_KEY or GROQ_API_KEY).');
    error.status = 503;
    throw error;
  }
  let lastError;
  for (const provider of available) {
    try {
      const answer = await callProvider(provider, prompt);
      console.log(`Meal plan generated with ${provider.name}.`);
      return answer;
    } catch (error) {
      lastError = error;
      if (error instanceof SyntaxError) throw error; 
    }
  }
  const error = new Error(lastError?.status === 429
    ? 'The AI request limit has been reached. Please try again shortly.'
    : 'AI services are currently unavailable. Please try again shortly.');
  error.status = lastError?.status === 429 ? 429 : 502;
  error.retryable = true;
  return Promise.reject(error);
}

module.exports = { askGemini, buildMealPlanPrompt, buildWeeklyMealPlanPrompt };
