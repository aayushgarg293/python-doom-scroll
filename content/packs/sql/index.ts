import type { Card, Pack, PackManifest } from '../../../src/engine/types';

// The dataset every card's query runs on, as result tables: built from
// data/*.sql by scripts/verify_cards.py --write-tables (the checker makes
// sure it stays in step).
import tables from './data/tables.json';
import manifest from './pack.json';
// Every file in pack.json's cardFiles must be imported here
// (scripts/verify_cards.py checks this).
import meet from './cards/01-meet.json';
import select from './cards/02-select.json';
import where from './cards/03-where.json';
import orderby from './cards/04-orderby.json';
import aggregates from './cards/05-aggregates.json';
import groupby from './cards/06-groupby.json';
import nullCards from './cards/07-null.json';
import joins from './cards/08-joins.json';
import changing from './cards/09-changing.json';
import create from './cards/10-create.json';
import subqueries from './cards/11-subqueries.json';
import caseCards from './cards/12-case.json';
import combining from './cards/13-combining.json';
import morejoins from './cards/14-morejoins.json';
import withCards from './cards/15-with.json';
import ranking from './cards/16-ranking.json';
import running from './cards/17-running.json';
import text from './cards/18-text.json';
import design from './cards/19-design.json';
import transactions from './cards/20-transactions.json';
import results from './cards/21-projects-1-results.json';
import bill from './cards/21-projects-2-bill.json';
import league from './cards/21-projects-3-league.json';
import health from './cards/21-projects-4-health.json';
import pivot from './cards/22-pivot.json';
import dates from './cards/23-dates.json';
import moving from './cards/24-moving.json';
import streaks from './cards/25-streaks.json';
import trees from './cards/26-trees.json';
import bulk from './cards/27-bulk.json';
import corners from './cards/28-corners.json';
import inside from './cards/29-inside.json';
import camp from './cards/30-projects-1-camp.json';
import wallet from './cards/30-projects-2-wallet.json';
import orgchart from './cards/30-projects-3-orgchart.json';
import cleanup from './cards/30-projects-4-cleanup.json';
import totals from './cards/31-totals.json';
import percentiles from './cards/32-percentiles.json';
import manytomany from './cards/33-manytomany.json';
import interview1 from './cards/34-interview1.json';
import history from './cards/history.json';
import world from './cards/world.json';

const sqlPack: Pack = {
  manifest: manifest as PackManifest,
  cards: [...meet, ...select, ...where, ...orderby, ...aggregates, ...groupby, ...nullCards, ...joins, ...changing, ...create, ...subqueries, ...caseCards, ...combining, ...morejoins, ...withCards, ...ranking, ...running, ...text, ...design, ...transactions, ...results, ...bill, ...league, ...health, ...pivot, ...dates, ...moving, ...streaks, ...trees, ...bulk, ...corners, ...inside, ...camp, ...wallet, ...orgchart, ...cleanup, ...totals, ...percentiles, ...manytomany, ...interview1, ...history, ...world] as Card[],
  tables,
};

export default sqlPack;
