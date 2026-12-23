import type { Card, Pack, PackManifest } from '../../../src/engine/types';

import manifest from './pack.json';
// Every file in pack.json's cardFiles must be imported here
// (scripts/verify_cards.py checks this).
import os from './cards/01-os.json';
import files from './cards/02-files.json';
import processes from './cards/03-processes.json';
import signals from './cards/04-signals.json';
import scheduling from './cards/05-scheduling.json';
import threads from './cards/06-threads.json';
import memory from './cards/07-memory.json';
import paging from './cards/07-memory-paging.json';
import concurrency from './cards/08-concurrency.json';
import syscalls from './cards/09-syscalls.json';
import boot from './cards/10-boot.json';
import environment from './cards/11-environment.json';
import disk from './cards/12-disk.json';
import devices from './cards/13-devices.json';
import save from './cards/14-save.json';
import vms from './cards/15-vms.json';
import run from './cards/16-run.json';
import history from './cards/history.json';
import world from './cards/world.json';

const osPack: Pack = {
  manifest: manifest as PackManifest,
  cards: [...os, ...files, ...processes, ...signals, ...scheduling, ...threads, ...memory, ...paging, ...concurrency, ...syscalls, ...boot, ...environment, ...disk, ...devices, ...save, ...vms, ...run, ...history, ...world] as Card[],
};

export default osPack;
