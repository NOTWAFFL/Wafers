# Lodge Crawlers v1.4 — Connected World + Room Codes

This is an upgrade of the supplied v1.3 browser project. The lobby, cosmetic shop, and Lodge are merged into one continuous collision/render world. Monster Mode is a separate arena. The game still uses Three.js from jsDelivr.

## Run locally (required for room-code multiplayer)

1. Install Node.js 18 or newer.
2. Open a terminal in this folder.
3. Run `npm install`.
4. Run `npm start`.
5. Open `http://localhost:8080` in a browser.

For friends to join over the internet, host this folder on a server that supports Node.js and WebSockets, then share the hosted URL and the six-character room code. Static-only hosting such as GitHub Pages cannot run `server.js`, so room codes will not work there.

## Multiplayer

Choose **Create private room** to get a six-character code. Friends open the same hosted game URL and enter that code under **Join room**. The included WebSocket server supports up to eight players per room and synchronizes player position, rotation, and character color. This is a prototype transport; it does not yet synchronize purchases, monster AI, voice, or authoritative anti-cheat.

## World and gameplay

- Lobby, shop, and Lodge geometry/colliders are merged into one scene. There is no shop teleport button; walk through the physical doorway.
- Moonlit Forest is an added connected extension.
- Monster Mode is a separate arena available from the start menu.
- The lobby spawn area is a safe zone. The stalker will not enter it.
- Three checkpoint regions are marked: Warehouse Run, Lodge Climb, and Moonlit Forest. Step on the glowing pads to complete checkpoints.
- A real-time reflective mirror surface is included in the lobby avatar area.
- The settings computer has an on-screen clickable keyboard overlay. Press its green OPEN KEYBOARD plate in the main hall.
- Movement tuning now includes acceleration, ground friction, and reduced air control.
- Hit feedback is non-graphic: being tagged sends the player back to spawn.

## Controls

**Desktop / phone preview:** WASD or arrow keys to move, Space or the Jump button to jump. Drag the right side of the screen to look around; tap 3D buttons to interact.

**Meta Quest:** Enter VR in Quest Browser. Push your hands against floors/walls to move; right stick turns; hold B or Y to respawn. Touch 3D buttons with your hand.

## Important limitations

This is still an early browser prototype. Room codes and basic remote avatar position syncing work only when the included Node server is running and reachable. There is no persistent account system, secure owner room, voice chat, advanced network prediction, full monster/player role selection, or complete Quest headset QA yet. Browser-local coins and cosmetics remain stored only on that device.
