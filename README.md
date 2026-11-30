# Lodge Crawlers — Stage 1

An original VR game prototype: lobby, cosmetic shop, The Lodge map, and arm-based movement.
No installs and no build step. All files sit side by side in one folder.

## Files
| File | What it does | Edit it to... |
|---|---|---|
| index.html | Start page and on-screen controls; loads Three.js 0.170.0 | change the menu |
| config.js | Movement tuning, colours, saved settings | change how movement feels |
| levels.js | Lobby, shop, Lodge, furniture, characters | change or add rooms |
| mesher.js | Builds room geometry with baked light and shadows | change lighting style |
| physics.js | Collisions, arm locomotion, preview walking | change movement logic |
| scene.js | Three.js objects, signs, buttons, arms | change visuals |
| sound.js | Tap, button and door sounds | change sounds |
| main.js | Game loop, VR and touch input, area changes | add features |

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
(lobby settings terminal) and stop if you feel unwell.

## Check list for your first headset test
- Do the hands line up with your controllers?
- Can you move, leap, and climb the Lodge stairs?
- Is arm length comfortable? (settings terminal)
- Do all three areas load, and do you return to the lobby?
- Is motion smooth in the Lodge (the largest room)?

## Updating
Upload the changed file with the same name and commit. Reload the page after a minute.
If you still see the old version, clear the browser cache or add `?v=2` to the address.
GitHub keeps every older version under the file's History.

## Saved data
Colour and settings are stored in the browser on that device only.

## Not in this stage
Monsters, rounds, full sound design (Stage 2); coins, buying, inventory (Stage 3);
online multiplayer, room codes, voice (Stage 4). Those doors and signs say so in game.
