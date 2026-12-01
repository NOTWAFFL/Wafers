# Lodge Crawlers — version 1.3 (local prototype upgrade)

An original VR game prototype: lobby, cosmetic shop, The Lodge map, and arm-based movement.
No installs and no build step. All files sit side by side in one folder. This remains a browser prototype; it is not online multiplayer.

## Files
| File | What it does |
|---|---|
| index.html | Start page and on-screen controls; loads Three.js 0.170.0 |
| config.js | Movement tuning, colours, saved settings |
| levels.js | Picks which area to load |
| lobby.js | Spawn room, main hall and warehouse |
| shop.js | Shop, limited alcove, fitting room, bundle room |
| lodge.js | The Lodge gameplay map |
| kit.js | Shared building blocks: walls, lights, furniture |
| characters.js | Original characters, cosmetics and monsters |
| mesher.js | Builds geometry with baked light and shadows |
| physics.js | Collisions, arm locomotion, preview walking |
| scene.js | Three.js objects, signs, buttons, arms |
| sound.js | Tap, button and door sounds |
| main.js | Game loop, VR and touch input, area changes |

## Update an existing upload to version 1.2
In your repository choose **Add file > Upload files**, select **all 14 files**, and commit.
Same-named files are replaced. Wait about 10 minutes (browsers cache the old files), then reload.

## Finding your way
Spawn room: the shop doorway is straight ahead (walk in). The wide openings on the left lead
to the main hall (screens, settings computer, monsters). From the hall, the hazard-striped
opening leads to the warehouse, where the Lodge door is.

## Put it online from your iPhone (GitHub Pages, free)
1. Save the files: download each one (or the zip, then tap it in the Files app to unzip).
2. In Safari, sign in or sign up at github.com.
3. Create a new repository: name `lodge-crawlers`, **Public**, tick "Add a README".
4. In the repository: **Add file > Upload files**. Choose all the game files from the Files app
   (not the zip). Tap **Commit changes**. Replacing the new repository's README.md is fine.
5. **Settings > Pages**. Source: "Deploy from a branch". Branch: `main`, folder `/ (root)`. Save.
6. Wait a minute or two. The address is `https://YOUR-USERNAME.github.io/lodge-crawlers/`
   If GitHub's menus are hidden on the phone, use Safari's "Request Desktop Website".

File names must stay exactly as they are (lowercase) and all sit in the top level.

## Test on iPhone
Open your address in Safari, tap **Preview on screen**. Landscape works best.
Left half: walk. Right half: look. Tap a 3D button to press it. **Jump** is bottom right.
The preview uses normal walking. Arm movement only works in the headset.

## Test on Quest 2
1. Connect the headset to Wi-Fi and open **Meta Quest Browser**.
2. Type your GitHub Pages address (bookmark it).
3. Tap **Enter VR** and allow immersive access.
4. Set up your boundary and clear the space around you before swinging your arms.

Controls: push hands on floor or walls to move; flick down and back to leap; right stick turns;
touch a button with your hand; hold **B** or **Y** for one second to respawn;
press the Meta button to leave. Seated play is possible, standing is better.

Comfort: arm movement can cause motion sickness. Start with snap turning
(settings computer in the main hall) and stop if you feel unwell.

## Check list for your first headset test
- Do the hands line up with your controllers?
- Can you move, leap, and climb the Lodge stairs?
- Is arm length comfortable? (settings computer)
- Do the lobby, shop and Lodge load, and can you get back?
- Is motion smooth in the lobby, shop and Lodge?

## Updating
Upload the changed file with the same name and commit. Reload the page after a minute.
If you still see the old version, clear the browser cache or add `?v=2` to the address.
GitHub keeps every older version under the file's History.

## Saved data
Colour, settings, Crawler Coins, and purchased cosmetic IDs are stored in browser localStorage on that device only. The prototype starts with 1,800 Crawler Coins. A once-per-calendar-day +250 reward is available from the lobby board. This is local device storage, not a server account; clearing browser data resets it. Purchases equip the cosmetic immediately and retain its owned ID locally.

## Version 1.3 changes
- Player models redesigned with spider-monkey-inspired faces, long arms, gripping fingers, long legs, toes, and curled tails.
- Added a local Crawler Coins balance HUD and saved local economy.
- Shop item plates now purchase/equip cosmetics and check affordability.
- Added a once-daily 250-coin lobby reward.

## Still not implemented
The lobby, shop, and Lodge still load as separate areas. There is no server-backed multiplayer, account verification, secure owner room/mod menu, network moderation, synchronized ragdoll system, or fully interactive computer keyboard. The existing computer still has its original settings buttons. Do not treat localStorage or client-side permissions as secure owner authentication.

## Not in this stage
Monsters, rounds, full sound design (Stage 2); coins, buying, inventory (Stage 3);
online multiplayer, room codes, voice (Stage 4). Those doors and signs say so in game.
