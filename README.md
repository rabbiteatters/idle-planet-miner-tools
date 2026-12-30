# Planet Balance — Idle Planet Miner calculator v1.5.6

App version: **1.5.6**. Static GitHub Pages site. Copy `index.html` and the `assets/` folder into the root of your existing repository, then commit and push. Progress is stored in your browser under `planetGalaxyV2` for the same site address.

## Production

The floating material list starts collapsed and closes after focus leaves it. Its compact view always shows every unlocked ore and unlocked production recipe by name, including those with zero current output, with Auto-sell or Keep status, including reserved purchase steps. Expand it for sale price per item, production rate, and estimated gross income.

The Smelter and Crafter cards each have an **Unlock next slot** button with its known price, and an **Unlock next recipe** button with the recipe name and price. Unlocking the first machine grants its first recipe. Each unlocked slot adds one blank production line; select from unlocked recipes on that line. The small × on a line asks for confirmation, then removes that line and its slot. Later slot prices without reliable data show **enter price** until you provide an in-game price in that card's settings. Preferred Vendor changes estimated slot prices.

Best N accepts a custom 1–50 step count and can include slots and recipes and can suggest assigning a recipe to a line. Best N estimates spare ore from your unlocked planet levels, subtracts ingredients used by active production lines, and compares the new product sale value with the sale value of its inputs. You can enter measured spare ingredient rates in production settings to override those rate estimates. Blank production lines are available for a recipe unlock without buying another slot. Forecasts use the correct line number within each machine and count a new slot’s income once, after selecting its recommended recipe. First smelter or crafter research includes its first recipe; research materials are valued at their estimated sale price for ranking. Game prices and recommendations are estimates; check the displayed price in your game when it differs.

The optional combined view includes every selected step. It groups planned upgrades of the same stat on the same planet even when other purchases occur between them. A summary at the top shows total estimated cost for all planned steps, split into cash purchases and the estimated sale value of research materials. Each group shows the number of upgrades, cumulative levels, cash price and projected value gain. In combined mode, individual purchases keep the current plan on screen until you press Refresh plan. Upgrade all records all remaining valid upgrades for that planet and stat, provided available cash covers them. Expand a group to record individual purchases. Plan borders indicate the upgrade type; the shade alternates whenever the displayed groups switch planets.

## Other controls

Galaxy settings starts collapsed; click its heading to edit planet count, Telescope, cash, bonuses, or reset controls. Galaxy settings and Smelter & crafter stack into one column whenever either card is collapsed; when both are open on a wide screen, they appear side by side. Best N purchases and planets appear in separate cards. Number display supports compact suffixes and scientific notation. Planet mining, ship speed, and cargo purchases can be marked independently when they are the next level on an owned planet. **Sell Galaxy** asks for confirmation and resets the current run, preserving display and bonus settings.

Older saves with multiple slots on one line are split into individual lines when loaded. Later planets have placeholder art where no image is available.
