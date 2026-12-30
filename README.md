# Planet Balance — Idle Planet Miner calculator

Static GitHub Pages site. Copy `index.html` and `assets/` to the root of your existing repository; commit and push. Browser progress is stored in localStorage under `planetGalaxyV2` on the same site origin.

## Production

The floating material panel is collapsed initially. Click its heading for base sale prices, estimated production per second and estimated gross income per second. It closes when focus moves away or you click outside it. Compact chips show auto-sell and reserved status.

Use Add smelter / Add crafter or Unlock new slot to record ownership. Each new slot creates an unassigned line. Unlock new recipe lists locked recipes; only the next recipe can be unlocked in order. Production lines list only unlocked recipes. Best N can suggest switching or assigning a recipe when spare ingredient rates are entered in production settings. Estimates require your supply and unlock information and are not guaranteed in-game prices.

Some later planets use placeholder art and planet data remains limited to the recovered model.

## Display and recommendation fixes

Settings → Number display offers compact suffixes and scientific notation (for example 1.23e6). Researching the first smelter or crafter does not grant a recipe. Auto-sell is reserved for materials in the planned purchases or ingredients consumed by active lines. A later mining, cargo, or speed upgrade can be recorded independently if it is the next level on a planet already owned and its price fits the current budget; its projected income gain still assumes earlier plan steps.

## Display and slot corrections

This script also works if an older cached index.html lacks the number-format selector. Smelter and crafter controls start expanded. The visible Remove buttons undo a recorded slot; removing the first slot with no unlocked recipes clears that accidental research state. Removing slots preserves any recipes already unlocked.

## Cards and selling a galaxy

Galaxy settings, Smelter & crafter, Best N purchases, and planet levels are separate dashboard cards. The production material bar stays at the top and can expand for details. Sell Galaxy confirms before resetting this run to Balor level 1, no telescope research, no cash, and no smelter/crafter slots, recipes, or lines. It keeps number display and global bonus multipliers. Cancelling preserves the current run.

## One line per slot

Every owned smelter or crafter slot has one production line. Removing a line also removes that purchased slot, and the slot count updates immediately. Older saved lines with a quantity greater than one are split into individual lines when loaded. Use Unlock new slot or the quick Add button to add a new blank line.
