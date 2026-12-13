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

## Deploy to Vercel with PostgreSQL

1. Push this folder to GitHub (or run `npx vercel`).
2. Import it into Vercel.
3. Optional: add a Neon Postgres database under Storage so `DATABASE_URL` is set. Also set `AUTH_SECRET` to a long random string.
4. Deploy. Tables are created on first load and any missing built in recipes are added automatically, so existing databases receive the new recipes too.

## Recipes

Run `npm run import:recipes` to fetch the latest recipes from TheMealDB.

## Health note

Recipes and nutrition values are general guidance and approximate. People with kidney disease, diabetes or other conditions should check meals with their doctor or dietitian.

## Photos and estimates

- `npm run check-photos` (not used at the moment, so all recipes are shown) hides recipes with missing, small, dark or blurry photos. Open `/photo-review.html` to hide others by hand.
- Cooking time, servings and nutrition are estimates made in `lib/nutrition.js`.

## Removed recipes and display rules

- Algerian Kefta and every built in recipe without nutrition values are hidden (`lib/removed-recipes.js`; any built in recipe without nutrition is also hidden automatically in `lib/db.js`).
- Times of 60 minutes or more are shown as hours, for example `1 hour` or `2 hours 45 min` (`formatTime` in `public/app.js`).
- Recipe titles always start with a capital letter.
- The "Watch a video" button opens a YouTube search for the recipe (`videoLink` in `public/app.js`). A recipe with a `videoUrl` starting with `https://` opens that link instead.

## Accounts

New passwords need at least 8 characters, a capital letter, a small letter and a number, and must be typed twice. The rules tick off while the person types (`PASSWORD_RULES` in `public/app.js`) and are checked again on the server (`passwordProblems` in `lib/auth.js`). Existing accounts with older passwords can still sign in. The eye icon is open while the password is showing and closed while it is hidden.

## My recipes

Recipes a person added are shown only from the home screen "My recipes" tile (or the profile). That view has no category filters, so a category can never be combined with "My own", and these recipes have no video link.

## Browser back and forward

Each new screen is added to the browser history (`syncHistory` and the `popstate` listener at the end of `public/app.js`), so the browser back and forward buttons move between screens and close any open pop-up. The My recipes page also has its own Back button.

## Built in recipes are loaded once

On first load the database loads the built in recipes once, even when several requests arrive together. A unique index (`ec_recipes_builtin_source_uniq`) stops a second copy, and any copies from earlier loads are removed automatically at startup.
