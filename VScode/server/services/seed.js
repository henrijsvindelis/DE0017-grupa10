const fs = require('fs');

const { seedProductsFile } = require('../config');
const { recordPlanRecipes } = require('./recipes');
const { calculateNutritionTarget, withAnalysis } = require('./nutrition');
const { sanitizePlan, validateMealPlan } = require('./mealPlanValidation');
const { hashPassword } = require('./auth');
const User = require('../models/User');
const MealPlan = require('../models/MealPlan');
const FoodItem = require('../models/FoodItem');
const { foldName } = require('./productNames');

let seedProductsPromise;

function seedProductData(product) {
  return {
    type: 'food-item',
    name: product.name,
    kcal_100g: product.kcal_100g,
    kj_100g: product.kj_100g,
    protein_100g: product.protein_100g,
    fat_100g: product.fat_100g,
    carbohydrates_100g: product.carbohydrates_100g,
    category: product.category,
    vegetarian: product.vegetarian,
    vitamins: product.vitamins_mg_100g,
    minerals: product.minerals_mg_100g,
    price_eur_per_kg: product.price_eur_per_kg,
    source: 'user',
    verified: true
  };
}

function storedMapValue(values, key) {
  return values instanceof Map ? values.get(key) : values?.[key];
}

function matchesSeedProduct(existing, product) {
  const numberFields = ['kcal_100g', 'kj_100g', 'protein_100g', 'fat_100g', 'carbohydrates_100g', 'price_eur_per_kg'];
  if (existing.name !== product.name || existing.verified === false) return false;
  if (numberFields.some((field) => Number(existing[field]) !== Number(product[field]))) return false;
  if (existing.category !== product.category || existing.vegetarian !== product.vegetarian) return false;
  for (const [field, sourceField] of [['vitamins', 'vitamins_mg_100g'], ['minerals', 'minerals_mg_100g']]) {
    const expectedValues = product[sourceField] || {};
    const currentValues = existing[field] instanceof Map
      ? Object.fromEntries(existing[field].entries())
      : existing[field] || {};
    if (Object.keys(currentValues).length !== Object.keys(expectedValues).length) return false;
    for (const [key, value] of Object.entries(expectedValues)) {
      if (Number(storedMapValue(existing[field], key)) !== Number(value)) return false;
    }
  }
  return true;
}

async function syncSeedProducts() {
  const seedFile = seedProductsFile;
  if (!fs.existsSync(seedFile)) {
    console.warn(`Shared product seed file not found: ${seedFile}`);
    return;
  }
  const { products = [] } = JSON.parse(fs.readFileSync(seedFile, 'utf8'));
  const existing = await FoodItem.find({ type: 'food-item', verified: { $ne: false } }).lean();
  const existingByName = new Map(existing.map((product) => [foldName(product.name), product]));
  const missingProducts = [];
  const updateOperations = [];
  for (const product of products) {
    const name = foldName(product.name);
    const current = existingByName.get(name);
    if (!current) {
      missingProducts.push(product);
    } else if (!matchesSeedProduct(current, product)) {
      updateOperations.push({
        updateOne: {
          filter: { _id: current._id },
          update: { $set: seedProductData(product) }
        }
      });
    }
  }
  if (updateOperations.length) await FoodItem.bulkWrite(updateOperations);
  if (missingProducts.length) await FoodItem.insertMany(missingProducts.map(seedProductData));
  if (updateOperations.length || missingProducts.length) {
    console.log(`Shared products synchronized: added ${missingProducts.length}, updated ${updateOperations.length}.`);
  }
}

function seedProducts() {
  if (!seedProductsPromise) {
    seedProductsPromise = syncSeedProducts().finally(() => {
      seedProductsPromise = null;
    });
  }
  return seedProductsPromise;
}

const demoPassword = 'Demo12345';

// Create demo accounts only when the database has no users; their product lists start empty.
async function seedUsers() {
  if (await User.exists({})) return;

  await User.create({
    email: 'admin@qualityfood.lv',
    username: 'admin',
    usernameKey: 'admin',
    ...(await hashPassword(demoPassword)),
    role: 'Admin'
  });
  await User.create({
    email: 'demo@qualityfood.lv',
    username: 'demo',
    usernameKey: 'demo',
    age: 30,
    sex: 'male',
    height: 180,
    weight: 80,
    activityLevel: 'moderately-active',
    goal: 'lose',
    ...(await hashPassword(demoPassword)),
    role: 'User'
  });
  console.log('Created demo accounts admin@qualityfood.lv and demo@qualityfood.lv.');
}

// Demo meal plans use uncooked product weights; calories are calculated from database values.
const demoMealPlans = [
  {
    note: 'Demo ēdienkarte: ikdienas maltītes no produktiem mājās.',
    meals: [
      {
        type: 'breakfast',
        name: 'Auzu putra ar pienu un āboliem',
        steps: ['Uzvāri pienu, pievieno auzu pārslas un šķipsniņu sāls.', 'Vāri 5–7 minūtes, bieži maisot.', 'Pasniedz ar sagrieztu ābolu.'],
        ingredients: [['Auzu putraimi', 80], ['Govs piens', 250], ['Svaigi āboli', 150]]
      },
      {
        type: 'lunch',
        name: 'Vistas gaļa ar griķiem un burkānu salātiem',
        steps: ['Izvāri griķus sālītā ūdenī (1 daļa griķu, 2 daļas ūdens).', 'Vistas gaļu apcep pannā ar nedaudz eļļas, sāli un pipariem līdz gatavībai.', 'Burkānus sarīvē un sajauc ar skābo krējumu.', 'Pasniedz vistu ar griķiem un burkānu salātiem.'],
        ingredients: [['Vistas gaļa', 220], ['Griķu putraimi', 100], ['Burkāni', 150], ['Skābs krējums', 30]]
      },
      {
        type: 'dinner',
        name: 'Omlete ar sieru, vārītiem kartupeļiem un tomātiem',
        steps: ['Novāri kartupeļus sālītā ūdenī.', 'Sakul olas ar pienu, pievieno rīvētu sieru un cep pannā uz lēnas uguns.', 'Pasniedz ar kartupeļiem un sagrieztiem tomātiem.'],
        ingredients: [['Kartupeļi', 300], ['Vistas ola', 150], ['Govs piens', 50], ['Čederas siers', 30], ['Tomāti', 150]]
      },
      {
        type: 'snack',
        name: 'Kefīrs ar ābolu',
        steps: ['Ielej kefīru glāzē.', 'Pasniedz ar sagrieztu ābolu.'],
        ingredients: [['Kefīrs', 250], ['Svaigi āboli', 120]]
      }
    ]
  },
  {
    note: 'Demo ēdienkarte: vairāk olbaltumvielu no zivīm un biezpiena.',
    meals: [
      {
        type: 'breakfast',
        name: 'Olu kultenis ar rudzu maizi un gurķi',
        steps: ['Olas sakul ar sāli un cep pannā uz sviesta, maisot.', 'Pasniedz ar rudzu maizi un sagrieztu gurķi.'],
        ingredients: [['Vistas ola', 150], ['Nesālīts sviests', 10], ['Rudzu maize', 100], ['Svaigi gurķi', 100]]
      },
      {
        type: 'lunch',
        name: 'Vistas rīsi ar burkāniem un sīpoliem',
        steps: ['Vistas gaļu sagriez gabaliņos un apcep katlā ar nedaudz eļļas.', 'Pievieno sakapātu sīpolu un rīvētus burkānus, sautē 5 minūtes.', 'Pieber noskalotus rīsus, ielej divreiz vairāk ūdens, pievieno sāli un vāri zem vāka 20 minūtes.'],
        ingredients: [['Vistas gaļa', 220], ['Rīsi', 120], ['Burkāni', 100], ['Sīpoli', 60]]
      },
      {
        type: 'dinner',
        name: 'Cepta menca ar kartupeļu biezeni un kāpostu salātiem',
        steps: ['Novāri kartupeļus un saspaidi biezenī ar siltu pienu un sviestu.', 'Mencu pārkaisa ar sāli un pipariem un cep pannā 3–4 minūtes no katras puses.', 'Kāpostus smalki sagriez, pievieno sāli un nedaudz eļļas.', 'Pasniedz mencu ar biezeni un salātiem.'],
        ingredients: [['Menca', 200], ['Kartupeļi', 350], ['Govs piens', 100], ['Nesālīts sviests', 10], ['Svaigi kāposti', 150]]
      },
      {
        type: 'snack',
        name: 'Biezpiens ar mellenēm un medu',
        steps: ['Biezpienu liek bļodiņā.', 'Pārliek mellenes un pārlej ar medu.'],
        ingredients: [['Biezpiens (9% tauku)', 100], ['Mellenes', 80], ['Bišu medus', 10]]
      }
    ]
  }
];

// If there are no saved meal plans, create two demo plans as POST /api/meal-plans would.
async function seedMealPlans() {
  if (await MealPlan.exists({})) return;
  const demo = await User.findOne({ email: 'demo@qualityfood.lv' });
  if (!demo) return;
  const target = calculateNutritionTarget(demo);
  if (target.error) return;

  const names = [...new Set(demoMealPlans.flatMap((plan) => plan.meals.flatMap((meal) => meal.ingredients.map(([name]) => name))))];
  const products = await FoodItem.find({ type: 'food-item', verified: { $ne: false }, name: { $in: names } }).lean();
  // validateMealPlan expects a user product list; demo meal plans have no quantity limit.
  const available = products.map((product) => ({
    foodItemId: product.id, name: product.name, grams: Infinity,
    kcal_100g: product.kcal_100g, protein_100g: product.protein_100g,
    fat_100g: product.fat_100g, carbohydrates_100g: product.carbohydrates_100g
  }));

  let saved = 0;
  for (const demoPlan of demoMealPlans) {
    const raw = {
      mode: 'plan',
      note: demoPlan.note,
      meals: demoPlan.meals.map((meal) => ({
        ...meal,
        ingredients: meal.ingredients.map(([name, grams]) => ({ name, grams }))
      }))
    };
    const checked = validateMealPlan(raw, available, target);
    if (!checked.ok) {
      console.warn(`Skipped demo meal plan: ${checked.error}`);
      continue;
    }
    const plan = sanitizePlan(await withAnalysis(checked.plan));
    await MealPlan.create({ user: demo._id, plan });
    await recordPlanRecipes(plan, demo._id);
    saved += 1;
  }
  if (saved) console.log(`Saved ${saved} meal plans for the demo user.`);
}

module.exports = { seedMealPlans, seedProducts, seedUsers };
