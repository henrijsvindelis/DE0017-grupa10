const express = require('express');

const { diacriticInsensitivePattern } = require('../services/productNames');
const { visibleFoodItemFilter } = require('../services/foodItemVisibility');
const FoodItem = require('../models/FoodItem');
const { requireUser } = require('../middleware/requireUser');
const { asyncRoute } = require('../middleware/asyncRoute');

const router = express.Router();

router.get('/api/products', requireUser, asyncRoute(async (request, response) => {
  const query = String(request.query.q || '').trim().slice(0, 50);
  const filter = { type: 'food-item', ...visibleFoodItemFilter(request.user._id) };
  // Meklēšana neņem vērā garumzīmes, lai ieteikumos parādās arī "Tomāti", ja ieraksta "tomati"
  if (query) filter.name = { $regex: diacriticInsensitivePattern(query), $options: 'i' };
  const products = await FoodItem.find(filter).sort({ verified: -1, name: 1 }).limit(50).lean();
  return response.json({ products: products.map((p) => ({
    id: p.id, name: p.name, kcal_100g: p.kcal_100g, kj_100g: p.kj_100g, protein_100g: p.protein_100g,
    fat_100g: p.fat_100g, carbohydrates_100g: p.carbohydrates_100g, verified: p.verified !== false
  })) });
}));

module.exports = router;
