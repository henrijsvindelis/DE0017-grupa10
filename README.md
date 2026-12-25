# Quality Food

A meal-planning web app built with React, Tailwind CSS, Express and MongoDB. It supports daily meal planning from products at home and a weekly affordable meal planner that starts from a grocery budget. Both workflows compare two deterministic algorithms with an AI-generated plan. Recipes are created from saved meal plans, and the most popular ones are shown on the home page.

## Run with Docker (recommended)

Docker runs the app and the database with fixed versions (Node.js 22, MongoDB 7), so nothing else needs to be installed.

### 1. Requirements

- [Docker Desktop](https://www.docker.com/products/docker-desktop/), started and showing "Engine running".
- Git.

### 2. Download the project

```
git clone https://github.com/henrijsvindelis/DE0017-grupa10.git
cd DE0017-grupa10/VScode
```

### 3. Add the AI keys

Copy `.env.example` to a new file named `.env` in the `VScode` folder and fill in at least one key. Both keys are free and need no payment card:

| Variable | Where to get it |
| --- | --- |
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com) → Get API key → Create API key |
| `GROQ_API_KEY` | [Groq Console](https://console.groq.com) → API Keys → Create API Key |

Gemini is used first. If it is busy or unavailable, the app automatically falls back to Groq.

`.env` is listed in `.gitignore`. Never commit it or share the keys.

The app works without AI keys too: daily planning can return either deterministic result, and weekly planning can compare both deterministic results. AI comparison requires at least one key.

### 4. Start

```
docker compose up --build --no-attach mongo
```

`--no-attach mongo` hides the database messages so the terminal only shows the app. The first start takes a few minutes. When the terminal shows `Connected to MongoDB`, open <http://localhost:3000>.

On startup the app adds missing shared defaults and synchronizes their spreadsheet-backed values without replacing private user products:

- **Products:** the 116 shared food items in `VScode/seed/products.json` are available to all accounts, including their spreadsheet nutrition per 100 g, energy in kJ/kcal, vitamins, minerals, price per kg, category and vegetarian values. New accounts start with an empty **My products** list; existing personal products and amounts are retained.
- **Demo accounts:** created only when there are no users yet.

### 5. Log in with a demo account

| Email | Password | Role |
| --- | --- | --- |
| `admin@qualityfood.lv` | `Demo12345` | Admin |
| `demo@qualityfood.lv` | `Demo12345` | User |

The demo user has a filled-in profile (30 years, male, 180 cm, 80 kg, moderately active, goal: lose weight), but **My products** starts empty. In the Meal planner, choose **Add shared products** to add all 116 catalogue products to the account at 0 g each; clicking again does not reset existing quantities. Use **+100 g** to add a quantity. You can also add individual products. If there are no saved meal plans yet, the demo user gets 2 saved one-day meal plans built from shared products, so **Popular recipes** on the home page is not empty.

These accounts are for local testing only. Change the passwords or remove the accounts before deploying anywhere public.

To make another account an Admin or Nutritionist, register it and change the role in the database (replace the email), then log out and log in again:

```
docker exec quality-food-mongo-1 mongosh qualityfood --eval 'db.users.updateOne({email:"you@example.com"},{$set:{role:"Admin"}})'
```

### 6. Stop and reset

| Command | What it does |
| --- | --- |
| `Ctrl+C` or `docker compose down` | Stops the app. Data is kept. |
| `docker compose up --no-attach mongo` | Starts it again with the same data. |
| `docker compose down -v` | Stops the app and **deletes all data** (fresh start). On the next start the products and demo accounts are loaded again. |

## Try the meal planner

1. Log in as `demo@qualityfood.lv` (the profile is filled in and the product list starts empty), or register your own account and fill in age, sex, height, weight, activity level and goal under **Profile**.
2. Open **Meal planner** and choose **Add shared products** to add the spreadsheet catalogue at 0 g each, or add the products you have and their quantities. Use **+100 g** next to a product amount to increase that product's existing quantity by 100 g. Pick a shared product or type a new name with the nutrition per 100 g from the package. User-created products are private to the account that added them unless an Admin or Nutritionist verifies them.
3. For daily planning, choose a diet and any allergens to exclude, then press **Generate Meal Plan for Today**. The planner compares the original deterministic algorithm, a variety-focused deterministic algorithm, and an AI candidate built from your allowed pantry quantities, then selects the best valid plan. If your products are enough for a full day, you get breakfast, lunch, dinner and a snack; otherwise you get recipes you can make right now. For weekly planning, enter a budget, choose diet/allergen filters and press **Generate 7-day plan**; it compares the same three candidate types, and each day includes nutrition graphs and estimated cost analysis.
   Generated recipe names, notes, and preparation steps are in Latvian; product names keep their catalogue names. Error messages are in English.
4. Press **Save this plan** to keep it. Saved plans appear under **Saved meal plans**, and their dishes become recipes on the home page, ranked by how many users saved them.

The server checks every AI answer against the selected diet and allergen restrictions: it may only use the user's allowed products, never more grams than available, and all calories and protein are recalculated from our own database. The daily deterministic candidates also respect pantry quantities; the weekly planner uses the shared catalogue.

Daily planning uses the quantities in **My products** and can optionally exclude gluten, milk, eggs, fish, peanuts and tree nuts. Its diet defaults to the profile setting but can be changed for an individual plan.

## Weekly budget meal planner

The Meal planner includes a **Generate 7-day plan** workflow. The user enters a total weekly grocery budget, selects a standard or vegetarian diet, and can exclude gluten, milk, eggs, fish, peanuts and tree nuts. The weekly workflow builds a new shopping list from the product catalogue; it does not read or subtract the user's `My products` / pantry list.

The weekly planner compares three candidates:

1. **The original deterministic algorithm** ranks catalogue products using a price-and-nutrition efficiency heuristic, selects a small set across food groups, and scales portions toward the user's calorie target.
2. **The variety-focused deterministic algorithm** uses a different rotation of those food groups to create more distinct meal combinations across the week.
3. **The AI candidate** receives the best valid deterministic candidate's selected products and planned weekly quantities. It must use only that basket and stay within the same product quantity limits.

All candidates are recalculated and checked by the server against catalogue nutrition, diet/allergen filters and the weekly budget. A multi-criteria score includes calorie-target deviation, protein-target deviation, proportion of budget used, and unique recipe count. A lower score is better; the lowest-scoring valid candidate is displayed. If an AI key is missing or the AI candidate fails validation, the best valid deterministic candidate is returned.

The shopping list aggregates ingredient grams across all seven days and estimates cost as `price_eur_per_kg × grams / 1000`. These are proportional ingredient costs, not full retail package checkout prices. Daily and weekly allergen classification is inferred from product names and categories; the catalogue does not yet contain a verified allergen declaration for every product. Users must still check packaging and should not rely on this feature as a medical allergy guarantee.

## Development mode

To have changes applied automatically while editing code:

```
docker compose up --build --watch --no-attach mongo
```

Changes in `server/` or `seed/` restart the server within seconds; changes in `src/` rebuild the app automatically.

## Run without Docker

1. Install Node.js 22 and MongoDB 7.
2. In the `VScode` folder, run `npm install` (`npm.cmd install` on Windows).
3. Copy `.env.example` to `.env` and set `MONGODB_URI` and the AI keys.
4. Run `npm run dev` and open <http://localhost:5173>.

## Project structure

All app code is in the `VScode` folder.

```
VScode/
├── server/                 Express API (started with node server/index.js)
│   ├── index.js            Connects middleware and routes, starts the server, runs startup tasks
│   ├── config.js           Paths to dist/ and seed/products.json
│   ├── db.js               MongoDB connection with retries
│   ├── utils.js            Small shared helpers
│   ├── models/             Mongoose models: User, Session, FoodItem, Pantry, MealPlan
│   ├── middleware/         requireUser (session check), asyncRoute
│   ├── routes/             auth, profile, health, foodItems, products, pantry, nutrition,
│   │                       daily/weekly plan generation, mealPlans (saved plans)
│   └── services/
│       ├── ai.js           Daily and weekly prompts, Gemini / Groq calls
│       ├── dailyPlanner.js Original and variety-focused deterministic daily plans
│       ├── weeklyPlanner.js Product selection, two deterministic candidates, scoring and validation
│       ├── mealPlanValidation.js  Validates generated candidates against the user's products
│       ├── nutrition.js    Daily target, nutrition checks, meal plan analysis
│       ├── pantry.js       Loads a user's product list
│       ├── recipes.js      Recipes created from saved meal plans and their popularity
│       ├── seed.js         Products, demo accounts and demo meal plans on first start
│       ├── auth.js         Passwords, sessions and the public user object
│       └── profile.js      Profile field validation
├── src/                    React app (built with Vite)
│   ├── main.jsx            App: user, routes and add/edit dialogs
│   ├── pages/              HomePage, MealPlannerPage, ProfilePage, AuthPage
│   ├── components/         Header, footer, menu cards, dialogs, pantry rows, meal plan cards, analysis
│   ├── lib/                requestJson and shared labels
│   ├── fonts/              Self-hosted Fraunces font (OFL license)
│   └── style.css           Tailwind theme and base styles
├── seed/products.json      Products and daily norms loaded on first start
├── Dockerfile
└── docker-compose.yml
```

## How the daily target is calculated

- Basal metabolic rate with the Mifflin–St Jeor formula, multiplied by the activity factor (1.2–1.9).
- Goal adjustment: lose −500 kcal, maintain ±0, gain +300 kcal, with a minimum of 1200 kcal (women) or 1500 kcal (men).
- Protein: 1.8 g/kg for lose and gain, 1.4 g/kg for maintain.
- Split across meals: breakfast 25 %, lunch 35 %, dinner 30 %, snack 10 %.
- If the user enters their own daily calorie goal in the profile, that value is used instead.

The values are guidance only and not medical advice.

## API

| Method and path | Description |
| --- | --- |
| `GET /api/food-items?type=recipe\|food-item` | Newest (or `sort=popular`) recipes or food items. Optional `q` searches by name; `vegetarian=true` shows only vegetarian food items and recipes whose ingredients are all vegetarian |
| `POST /api/food-items` | Add a food item (Admin, Nutritionist) or a recipe (Nutritionist) |
| `PATCH /api/food-items/:id` | Correct an item; an edited food item becomes verified (Admin, Nutritionist) |
| `DELETE /api/food-items/:id` | Delete an item (Admin, Nutritionist) |
| `GET /api/nutrition/target` | The logged-in user's daily calorie and protein target |
| `GET /api/products?q=` | Search food items |
| `GET /api/pantry` | The user's product list |
| `POST /api/pantry` | Add or update a product: `{ foodItemId, grams }` or `{ name, grams, nutrition }` for a new, unverified product |
| `POST /api/pantry/demo-products` | Add all 116 shared products to the user's list at 0 g each; existing quantities are unchanged |
| `POST /api/pantry/:foodItemId/add-100g` | Atomically add 100 g to an existing product quantity (up to 100 kg) |
| `DELETE /api/pantry/:foodItemId` | Remove a product from the list |
| `POST /api/meal-plan/generate` | Generate and compare two deterministic and one AI daily meal plan from the user's products |
| `POST /api/meal-plan/generate-week` | Generate and compare two deterministic and one AI weekly plan from a new catalogue shopping list (budget, diet, allergens) |
| `GET /api/meal-plans` | The user's saved meal plans |
| `POST /api/meal-plans` | Save a meal plan |
| `DELETE /api/meal-plans/:id` | Delete a saved meal plan |

## Accounts and roles

- Register at `/register` with an email, username and password (at least 8 characters).
- New accounts always get the `User` role.
- `User`: adds shared products or private products to **My products**. A product name that is not in the database yet is added as *Unverified* and visible only to its creator; recipes using private products are not published in the public recipe catalogue. Users do not write recipes; recipes come from saved meal plans.
- `Admin`: manages the product database. Adds, corrects and deletes food items; correcting a user-added product marks it as verified.
- `Nutritionist`: can do the same with food items and may also add and edit recipes.
- Permissions are enforced by the API, not only hidden in the interface.
- Roles can only be changed directly in the database. Demo accounts and the command are in step 5 above.
- Sessions use an HttpOnly cookie and expire after seven days.

## Troubleshooting

| Problem | Solution |
| --- | --- |
| `port is already allocated` | Another program uses port 3000. In `docker-compose.yml`, change `"3000:3000"` to `"3001:3000"` and open <http://localhost:3001>. |
| "MI pakalpojumi pašlaik nav pieejami" | The free AI service is busy. Wait a minute and try again, or add a `GROQ_API_KEY` as a fallback. |
| Code changes are not visible | Restart with `docker compose up --build --no-attach mongo` (or add `--watch`). |
| `.env` changes are not picked up | Stop with `Ctrl+C` and start again with `docker compose up --build --no-attach mongo`. |