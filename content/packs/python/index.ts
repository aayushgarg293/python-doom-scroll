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
import lists from './cards/08-lists.json';
import forloops from './cards/09-forloops.json';
import whileloops from './cards/10-whileloops.json';
import functions from './cards/11-functions.json';
import dictionaries from './cards/12-dictionaries.json';
import tuplessets from './cards/13-tuplessets.json';
import errors from './cards/14-errors.json';
import files from './cards/15-files.json';
import modules from './cards/16-modules.json';
import history from './cards/history.json';
import stories from './cards/stories.json';
import world from './cards/world.json';

const pythonPack: Pack = {
  manifest: manifest as PackManifest,
  cards: [...basics, ...variables, ...numbers, ...strings, ...input, ...comparisons, ...ifelse, ...lists, ...forloops, ...whileloops, ...functions, ...dictionaries, ...tuplessets, ...errors, ...files, ...modules, ...history, ...world, ...stories] as Card[],
};

export default pythonPack;
