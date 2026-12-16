import type { Card, Pack, PackManifest } from '../../../src/engine/types';

// The dataset every card's query runs on, as result tables: built from
// data/*.sql by scripts/verify_cards.py --write-tables (the checker makes
// sure it stays in step).
import tables from './data/tables.json';
import manifest from './pack.json';
// Every file in pack.json's cardFiles must be imported here
// (scripts/verify_cards.py checks this).
import samples from './cards/samples.json';

const sqlPack: Pack = {
  manifest: manifest as PackManifest,
  cards: [...samples] as Card[],
  tables,
};

export default sqlPack;
