import type { Card, Pack, PackManifest } from '../../../src/engine/types';

import manifest from './pack.json';
// Every file in pack.json's cardFiles must be imported here
// (scripts/verify_cards.py checks this).
import basics from './cards/01-basics.json';
import variables from './cards/02-variables.json';
import numbers from './cards/03-numbers.json';
import strings from './cards/04-strings.json';
import history from './cards/history.json';
import world from './cards/world.json';
import web from './cards/web.json';

const javascriptPack: Pack = {
  manifest: manifest as PackManifest,
  cards: [...basics, ...variables, ...numbers, ...strings, ...history, ...world, ...web] as Card[],
};

export default javascriptPack;
