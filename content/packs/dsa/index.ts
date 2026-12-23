import type { Card, Pack, PackManifest } from '../../../src/engine/types';

import manifest from './pack.json';
// Every file in pack.json's cardFiles must be imported here
// (scripts/verify_cards.py checks this).
import bigo from './cards/01-bigo.json';
import arrays from './cards/02-arrays.json';
import strings from './cards/03-strings.json';
import hashing from './cards/04-hashing.json';
import stacks from './cards/05-stacks.json';
import queues from './cards/06-queues.json';
import linkedlists from './cards/07-linkedlists.json';
import recursion from './cards/08-recursion.json';
import sorting from './cards/09-sorting.json';
import binarysearch from './cards/10-binarysearch.json';
import trees from './cards/11-trees.json';
import bfsdfs from './cards/12-bfsdfs.json';
import heaps from './cards/13-heaps.json';
import greedy from './cards/14-greedy.json';
import dp from './cards/15-dp.json';
import graphs from './cards/16-graphs.json';
import twosum from './cards/17-interview-1-twosum.json';
import brackets from './cards/17-interview-2-brackets.json';
import reverselist from './cards/17-interview-3-reverselist.json';
import mergelists from './cards/17-interview-4-mergelists.json';
import stock from './cards/17-interview-5-stock.json';
import kadane from './cards/17-interview-6-kadane.json';
import islands from './cards/17-interview-7-islands.json';
import stairs from './cards/17-interview-8-stairs.json';
import backtracking from './cards/18-backtracking.json';
import dp2 from './cards/19-dp2.json';
import bits from './cards/20-bits.json';
import tries from './cards/21-tries.json';
import intervals from './cards/22-intervals.json';
import unionfind from './cards/23-unionfind.json';
import ranges from './cards/24-ranges.json';
import maths from './cards/25-maths.json';
import grids from './cards/26-grids.json';
import textsearch from './cards/27-textsearch.json';
import design from './cards/28-design.json';
import history from './cards/history.json';
import world from './cards/world.json';

const dsaPack: Pack = {
  manifest: manifest as PackManifest,
  cards: [...bigo, ...arrays, ...strings, ...hashing, ...stacks, ...queues, ...linkedlists, ...recursion, ...sorting, ...binarysearch, ...trees, ...bfsdfs, ...heaps, ...greedy, ...dp, ...graphs, ...twosum, ...brackets, ...reverselist, ...mergelists, ...stock, ...kadane, ...islands, ...stairs, ...backtracking, ...dp2, ...bits, ...tries, ...intervals, ...unionfind, ...ranges, ...maths, ...grids, ...textsearch, ...design, ...history, ...world] as Card[],
};

export default dsaPack;
