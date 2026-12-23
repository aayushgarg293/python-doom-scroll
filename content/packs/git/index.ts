import type { Card, Pack, PackManifest } from '../../../src/engine/types';

import manifest from './pack.json';
// Every file in pack.json's cardFiles must be imported here
// (scripts/verify_cards.py checks this).
import pwd from './cards/01-pwd.json';
import ls from './cards/02-ls.json';
import cd from './cards/03-cd.json';
import mkdir from './cards/04-mkdir.json';
import touch from './cards/05-touch.json';
import cat from './cards/06-cat.json';
import echo from './cards/07-echo.json';
import cp from './cards/08-cp.json';
import mv from './cards/09-mv.json';
import rm from './cards/10-rm.json';
import paths from './cards/11-paths.json';
import why from './cards/12-why.json';
import init from './cards/13-init.json';
import status from './cards/14-status.json';
import add from './cards/15-add.json';
import commit from './cards/16-commit.json';
import log from './cards/17-log.json';
import diff from './cards/18-diff.json';
import ignore from './cards/19-ignore.json';
import branches from './cards/20-branches.json';
import merge from './cards/21-merge.json';
import conflicts from './cards/22-conflicts.json';
import undo from './cards/23-undo.json';
import remotes from './cards/24-remotes.json';
import prs from './cards/25-prs.json';
import teamday from './cards/26-teamday.json';
import headtail from './cards/27-headtail.json';
import wildcards from './cards/28-wildcards.json';
import grep from './cards/29-grep.json';
import pipes from './cards/30-pipes.json';
import sort from './cards/31-sort.json';
import streams from './cards/32-streams.json';
import find from './cards/33-find.json';
import scripts from './cards/34-scripts.json';
import shortcuts from './cards/35-shortcuts.json';
import report from './cards/36-report.json';
import stash from './cards/37-stash.json';
import show from './cards/38-show.json';
import tags from './cards/39-tags.json';
import fetch from './cards/40-fetch.json';
import rebase from './cards/41-rebase.json';
import habits from './cards/42-habits.json';
import github from './cards/43-github.json';
import contrib from './cards/44-contrib.json';
import loops from './cards/45-loops.json';
import tests from './cards/46-tests.json';
import whileLoops from './cards/47-while.json';
import text from './cards/48-text.json';
import difftar from './cards/49-difftar.json';
import env from './cards/50-env.json';
import perms from './cards/51-perms.json';
import procs from './cards/52-procs.json';
import closeup from './cards/53-closeup.json';
import reflog from './cards/54-reflog.json';
import cherry from './cards/55-cherry.json';
import tidy from './cards/56-tidy.json';
import bisect from './cards/57-bisect.json';
import history from './cards/history.json';
import world from './cards/world.json';

const gitPack: Pack = {
  manifest: manifest as PackManifest,
  cards: [...pwd, ...ls, ...cd, ...mkdir, ...touch, ...cat, ...echo, ...cp, ...mv, ...rm, ...paths, ...why, ...init, ...status, ...add, ...commit, ...log, ...diff, ...ignore, ...branches, ...merge, ...conflicts, ...undo, ...remotes, ...prs, ...teamday, ...headtail, ...wildcards, ...grep, ...pipes, ...sort, ...streams, ...find, ...scripts, ...shortcuts, ...report, ...stash, ...show, ...tags, ...fetch, ...rebase, ...habits, ...github, ...contrib, ...loops, ...tests, ...whileLoops, ...text, ...difftar, ...env, ...perms, ...procs, ...closeup, ...reflog, ...cherry, ...tidy, ...bisect, ...history, ...world] as Card[],
};

export default gitPack;
