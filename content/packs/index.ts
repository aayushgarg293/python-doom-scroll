import type { Pack } from '../../src/engine/types';

import python from './python';

/** All packs that ship inside the app. The first one opens by default. */
export const packs: Pack[] = [python];
