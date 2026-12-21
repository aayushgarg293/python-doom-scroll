import type { Pack } from '../../src/engine/types';

import git from './git';
import os from './os';
import python from './python';
import sql from './sql';

/**
 * All packs that ship inside the app, in the order the pack picker shows them.
 * With only one pack the app skips the picker and opens it straight away.
 */
export const packs: Pack[] = [python, sql, git, os];
