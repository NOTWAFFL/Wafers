# Lodge Crawlers 2.0 — Single-player edition

A mobile-friendly browser horror adventure built with Three.js. Multiplayer has been removed so the project can focus on the single-player experience and its companion character.

## What changed
- Hatsune Miku-inspired companion NPC with teal twin-tails, headset, outfit, name tag, idle animation, and follow behavior.
- Miku follows the player through the connected Lodge and Monster Mode arena, catches up if she gets too far away, and changes her dialogue when a monster is close.
- Removed room codes, remote player syncing, and the WebSocket dependency.
- Kept the connected Lodge, shop, mirror, safe zone, checkpoints, Monster Mode arena, mobile touch controls, and VR support.
- Added a companion HUD and simplified the start menu.

## Run it
You need Node.js 18 or newer on the computer or online coding host that runs the project. On an iPhone, you can edit/upload the files in a browser coding host, then open its running web preview in Safari.

1. Upload/extract the project files.
2. Run `npm start` (there are no extra npm packages to install).
3. Open the provided web preview URL.
4. Tap **Preview on screen**. On iPhone, drag on the left side to move, drag on the right side to look, and tap **Jump** to jump.

## Notes
- This is a fan-made, unofficial Hatsune Miku-inspired character; it is not affiliated with Crypton Future Media.
- The character and world are procedural 3D models made from Three.js geometry.
- The project has been syntax-checked, but it has not been fully play-tested in Safari or on a Quest headset.
