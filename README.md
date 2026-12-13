# EasyCook: Your Friendly Cooking Companion

A warm, accessible recipe, meal planner and shopping list web app built with plain JavaScript, Vampiro One and Poppins fonts, and a PostgreSQL or JSON file database. It deploys straight to Vercel.

## What is included

- **782 recipes** imported from TheMealDB, sorted into health groups by ingredients (see `lib/recipe-categories.js`). This is a general guide, not medical advice.
- A photo for every recipe (dish photo only; step photos appear only when the person who added the recipe uploaded them), a link to a video for each recipe, plus a guided step by step cooking mode with scalable servings and a nutrition breakdown.
- **Suggested for your health needs** on the home screen, based on the needs chosen after creating an account (editable in the profile), plus **Browse by health need** tiles and category filters on the recipes screen.
- **Guided Add recipe form** with four short screens: basics, details (sliders for time, servings and calories), tap to pick ingredients with plus and minus amounts, and tap to add steps with an optional photo for each step (this is the only place step photos come from).
- Accounts, favorites, weekly meal planner with shopping list export, personal notes, language switcher and a text size slider.

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:3000`. Without a `DATABASE_URL` the app stores data in `data/easycook-db.json`.

## Recipes

Run `npm run import:recipes` to fetch the latest recipes from TheMealDB.

## Health note

Recipes and nutrition values are general guidance and approximate. People with kidney disease, diabetes or other conditions should check meals with their doctor or dietitian.
