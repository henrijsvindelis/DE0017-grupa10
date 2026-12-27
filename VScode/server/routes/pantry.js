const express = require('express');

const { escapeRegex } = require('../utils');
const { products: defaultProducts } = require('../../seed/products.json');
const { loadPantry } = require('../services/pantry');
const { cleanProductName, findSameProduct, findSimilarProduct, foldName, productNameError } = require('../services/productNames');
const { visibleFoodItemFilter } = require('../services/foodItemVisibility');
const { nutritionFields, parseNutrition } = require('../services/nutrition');
const Pantry = require('../models/Pantry');
const FoodItem = require('../models/FoodItem');
const { requireUser } = require('../middleware/requireUser');
const { asyncRoute } = require('../middleware/asyncRoute');

const router = express.Router();

router.get('/api/pantry', requireUser, asyncRoute(async (request, response) => {
  return response.json({ pantry: await loadPantry(request.user._id) });
}));

// Adds the shared default products that are in the catalogue (0 g); products an admin
// deleted or renamed are skipped. The catalogue itself is synchronised only at server start.
router.post('/api/pantry/demo-products', requireUser, asyncRoute(async (request, response) => {
  const defaultNames = new Set(defaultProducts.map((product) => foldName(product.name)));
  const products = await FoodItem.find({ type: 'food-item', verified: { $ne: false } }, { id: 1, name: 1 }).lean();
  const byName = new Map();
  for (const product of products) {
    const name = foldName(product.name);
    if (defaultNames.has(name) && !byName.has(name)) byName.set(name, product);
  }
  if (!byName.size) {
    return response.status(503).json({ error: 'Default products are still loading. Please try again shortly.' });
  }

  const result = await Pantry.bulkWrite([...byName.values()].map((product) => ({
    updateOne: {
      filter: { user: request.user._id, foodItemId: product.id },
      update: { $setOnInsert: { grams: 0 } },
      upsert: true
    }
  })));
  return response.json({
    pantry: await loadPantry(request.user._id),
    added: result.upsertedCount
  });
}));

router.post('/api/pantry', requireUser, asyncRoute(async (request, response) => {
  const productFilter = { type: 'food-item', ...visibleFoodItemFilter(request.user._id) };
  const grams = Number(request.body.grams);
  if (!Number.isFinite(grams) || grams < 0 || grams > 100000) {
    return response.status(400).json({ error: 'Quantity must be between 0 g and 100 kg.' });
  }

  let nutrition = null;
  if (request.body.nutrition) {
    const parsed = parseNutrition(request.body.nutrition);
    if (parsed.error) return response.status(400).json({ error: parsed.error });
    nutrition = parsed.values;
  }

  const name = cleanProductName(request.body.name);
  let product = null;
  if (request.body.foodItemId) {
    product = await FoodItem.findOne({ ...productFilter, id: String(request.body.foodItemId) }).lean();
  }
  if (!product && name) {
    product = await FoodItem.findOne({
      ...productFilter,
      name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' }
    }).sort({ verified: -1 }).lean();
  }
  if (!product && name) {
    // "kartupeli" = "Kartupeļi": atšķiras tikai garumzīmes, lielie burti vai atstarpes
    const existing = await FoodItem.find(productFilter, { id: 1, name: 1, verified: 1 })
      .sort({ verified: -1 }).lean();
    const same = findSameProduct(name, existing);
    if (same) {
      product = await FoodItem.findOne({ ...productFilter, id: same.id }).lean();
    } else {
      const nameError = productNameError(name);
      if (nameError) return response.status(400).json({ error: nameError });
      // Iespējama drukas kļūda: piedāvā esošo produktu, ja lietotājs nav apstiprinājis, ka tas ir jauns
      const similar = request.body.confirmNew === true ? null : findSimilarProduct(name, existing);
      if (similar) {
        return response.status(409).json({
          error: `Did you mean "${similar.name}"?`,
          suggestion: { id: similar.id, name: similar.name }
        });
      }
    }
  }
  if (!product) {
    if (!name) return response.status(400).json({ error: 'Enter a product name.' });
    if (!nutrition) return response.status(400).json({ error: 'Enter the new product nutrition values per 100 g.' });
    const created = await FoodItem.create({
      type: 'food-item', name, ...nutrition, verified: false, source: 'user', createdBy: request.user._id
    });
    product = created.toObject();
  }

  const update = nutrition
    ? { $set: { grams: Math.round(grams), ...nutrition } }
    : { $set: { grams: Math.round(grams) }, $unset: Object.fromEntries(nutritionFields.map((f) => [f, 1])) };
  await Pantry.findOneAndUpdate({ user: request.user._id, foodItemId: product.id }, update, { upsert: true });
  return response.status(201).json({ pantry: await loadPantry(request.user._id) });
}));

router.patch('/api/pantry/:foodItemId', requireUser, asyncRoute(async (request, response) => {
  const grams = Number(request.body.grams);
  if (!Number.isFinite(grams) || grams < 0 || grams > 100000) {
    return response.status(400).json({ error: 'Quantity must be between 0 g and 100 kg.' });
  }
  const result = await Pantry.updateOne(
    { user: request.user._id, foodItemId: request.params.foodItemId },
    { $set: { grams: Math.round(grams) } }
  );
  if (!result.matchedCount) return response.status(404).json({ error: 'Product not found in your list.' });
  return response.json({ pantry: await loadPantry(request.user._id) });
}));

router.post('/api/pantry/:foodItemId/add-100g', requireUser, asyncRoute(async (request, response) => {
  const filter = {
    user: request.user._id,
    foodItemId: request.params.foodItemId,
    grams: { $lte: 99900 }
  };
  const result = await Pantry.updateOne(filter, { $inc: { grams: 100 } });
  if (!result.matchedCount) {
    const exists = await Pantry.exists({ user: request.user._id, foodItemId: request.params.foodItemId });
    if (!exists) return response.status(404).json({ error: 'Product not found in your list.' });
    return response.status(400).json({ error: 'Quantity cannot exceed 100 kg.' });
  }
  return response.json({ pantry: await loadPantry(request.user._id) });
}));

router.delete('/api/pantry/:foodItemId', requireUser, asyncRoute(async (request, response) => {
  await Pantry.deleteOne({ user: request.user._id, foodItemId: request.params.foodItemId });
  return response.json({ pantry: await loadPantry(request.user._id) });
}));

module.exports = router;
