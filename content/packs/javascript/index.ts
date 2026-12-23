import type { Card, Pack, PackManifest } from '../../../src/engine/types';

import manifest from './pack.json';
// Every file in pack.json's cardFiles must be imported here
// (scripts/verify_cards.py checks this).
import basics from './cards/01-basics.json';
import variables from './cards/02-variables.json';
import numbers from './cards/03-numbers.json';
import strings from './cards/04-strings.json';
import comparisons from './cards/05-comparisons.json';
import truthy from './cards/06-truthy.json';
import ifelse from './cards/07-ifelse.json';
import arrays from './cards/08-arrays.json';
import loops from './cards/09-loops.json';
import functions from './cards/10-functions.json';
import objects from './cards/11-objects.json';
import arraymethods from './cards/12-arraymethods.json';
import errors from './cards/13-errors.json';
import classes from './cards/14-classes.json';
import asyncCards from './cards/15-async.json';
import password from './cards/16-projects-1-password.json';
import chaibill from './cards/16-projects-2-chaibill.json';
import scorecard from './cards/16-projects-3-scorecard.json';
import guess from './cards/16-projects-4-guess.json';
import orders from './cards/16-projects-5-orders.json';
import page from './cards/17-page.json';
import find from './cards/18-find.json';
import change from './cards/19-change.json';
import events from './cards/20-events.json';
import fetchCards from './cards/21-fetch.json';
import tipcalc from './cards/22-builds-1-tipcalc.json';
import todo from './cards/22-builds-2-todo.json';
import menupage from './cards/22-builds-3-menupage.json';
import history from './cards/history.json';
import world from './cards/world.json';
import web from './cards/web.json';

const javascriptPack: Pack = {
  manifest: manifest as PackManifest,
  cards: [...basics, ...variables, ...numbers, ...strings, ...comparisons, ...truthy, ...ifelse, ...arrays, ...loops, ...functions, ...objects, ...arraymethods, ...errors, ...classes, ...asyncCards, ...password, ...chaibill, ...scorecard, ...guess, ...orders, ...page, ...find, ...change, ...events, ...fetchCards, ...tipcalc, ...todo, ...menupage, ...history, ...world, ...web] as Card[],
};

export default javascriptPack;
