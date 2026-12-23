import type { Card, Pack, PackManifest } from '../../../src/engine/types';

import stage2Cover from './art/stage2-cover.png';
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
import projectPassword from './cards/17-projects-1-password.json';
import projectChaiBill from './cards/17-projects-2-chaibill.json';
import projectScorecard from './cards/17-projects-3-scorecard.json';
import projectGuess from './cards/17-projects-4-guess.json';
import projectTodo from './cards/17-projects-5-todo.json';
import comprehensions from './cards/18-comprehensions.json';
import functions2 from './cards/19-functions2.json';
import classes from './cards/20-classes.json';
import classes2 from './cards/21-classes2.json';
import recursion from './cards/22-recursion.json';
import algorithms from './cards/23-algorithms.json';
import packages from './cards/24-packages.json';
import bank2 from './cards/25-projects2-1-bank.json';
import reverseguess from './cards/25-projects2-2-reverseguess.json';
import quizgame from './cards/25-projects2-3-quizgame.json';
import foldersize from './cards/25-projects2-4-foldersize.json';
import contacts from './cards/25-projects2-5-contacts.json';
import tracebacks from './cards/26-tracebacks.json';
import debugging from './cards/27-debugging.json';
import handling from './cards/28-handling.json';
import style from './cards/29-style.json';
import cleancode from './cards/30-cleancode.json';
import testing from './cards/31-testing.json';
import typehints from './cards/32-typehints.json';
import fixbill from './cards/33-projects3-1-fixbill.json';
import tidyscore from './cards/33-projects3-2-tidyscore.json';
import tipcalc from './cards/33-projects3-3-tipcalc.json';
import asknumber from './cards/33-projects3-4-asknumber.json';
import objects from './cards/34-objects.json';
import mutability from './cards/35-mutability.json';
import copies from './cards/36-copies.json';
import memory from './cards/37-memory.json';
import iterators from './cards/38-iterators.json';
import magicmethods from './cards/39-magicmethods.json';
import numtext from './cards/40-numtext.json';
import running from './cards/41-running.json';
import seatchart from './cards/42-projects4-1-seatchart.json';
import money from './cards/42-projects4-2-money.json';
import myrange from './cards/42-projects4-3-myrange.json';
import logreader from './cards/42-projects4-4-logreader.json';
import numpy from './cards/43-numpy.json';
import masks from './cards/44-masks.json';
import pandas from './cards/45-pandas.json';
import cleaning from './cards/46-cleaning.json';
import questions from './cards/47-questions.json';
import jsonCards from './cards/48-json.json';
import charts from './cards/49-charts.json';
import plots from './cards/50-plots.json';
import salesReport from './cards/51-projects5-1-salesreport.json';
import season from './cards/51-projects5-2-season.json';
import monsoon from './cards/51-projects5-3-monsoon.json';
import marksSheet from './cards/51-projects5-4-markssheet.json';
import history from './cards/history.json';
import stories from './cards/stories.json';
import world from './cards/world.json';

const pythonPack: Pack = {
  manifest: manifest as PackManifest,
  cards: [
    ...basics,
    ...variables,
    ...numbers,
    ...strings,
    ...input,
    ...comparisons,
    ...ifelse,
    ...lists,
    ...forloops,
    ...whileloops,
    ...functions,
    ...dictionaries,
    ...tuplessets,
    ...errors,
    ...files,
    ...modules,
    ...projectPassword,
    ...projectChaiBill,
    ...projectScorecard,
    ...projectGuess,
    ...projectTodo,
    ...comprehensions,
    ...functions2,
    ...classes,
    ...classes2,
    ...recursion,
    ...algorithms,
    ...packages,
    ...bank2,
    ...reverseguess,
    ...quizgame,
    ...foldersize,
    ...contacts,
    ...tracebacks,
    ...debugging,
    ...handling,
    ...style,
    ...cleancode,
    ...testing,
    ...typehints,
    ...fixbill,
    ...tidyscore,
    ...tipcalc,
    ...asknumber,
    ...objects,
    ...mutability,
    ...copies,
    ...memory,
    ...iterators,
    ...magicmethods,
    ...numtext,
    ...running,
    ...seatchart,
    ...money,
    ...myrange,
    ...logreader,
    ...numpy,
    ...masks,
    ...pandas,
    ...cleaning,
    ...questions,
    ...jsonCards,
    ...charts,
    ...plots,
    ...salesReport,
    ...season,
    ...monsoon,
    ...marksSheet,
    ...history,
    ...world,
    ...stories,
  ] as Card[],
  images: { 'stage2-cover': stage2Cover },
};

export default pythonPack;
