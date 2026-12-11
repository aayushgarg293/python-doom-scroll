import type { Card, Pack, PackManifest } from '../../../src/engine/types';

import manifest from './pack.json';
// Every file in pack.json's cardFiles must be imported here
// (scripts/verify_cards.py checks this).
import basics from './cards/01-basics.json';
import variables from './cards/02-variables.json';
import numbers from './cards/03-numbers.json';
import strings from './cards/04-strings.json';
import input from './cards/05-input.json';
import comparisons from './cards/06-comparisons.json';
import ifelse from './cards/07-ifelse.json';
import history from './cards/history.json';
import world from './cards/world.json';

const pythonPack: Pack = {
  manifest: manifest as PackManifest,
  cards: [...basics, ...variables, ...numbers, ...strings, ...input, ...comparisons, ...ifelse, ...history, ...world] as Card[],
};

export default pythonPack;
