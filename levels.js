// Picks which area to build. Each area lives in its own file.
import { lobby } from './lobby.js';
import { shop } from './shop.js';
import { lodge } from './lodge.js';
export { INFO_PAGES, settingsLines } from './lobby.js';
export { critter, handParts, ITEMS } from './characters.js';

export function buildArea(id, settings, look) {
  return { lobby, shop, lodge }[id](settings, look);
}
