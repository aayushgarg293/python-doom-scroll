import type { Card, Pack, PackManifest } from '../../../src/engine/types';

import manifest from './pack.json';
// Every file in pack.json's cardFiles must be imported here
// (scripts/verify_cards.py checks this). The proofs/ folder is the checker's
// alone: its Python never ships in the app.
import network from './cards/01-network.json';
import binary from './cards/02-binary.json';
import ip from './cards/03-ip.json';
import subnets from './cards/04-subnets.json';
import ports from './cards/05-ports.json';
import tcpudp from './cards/06-tcpudp.json';
import dns from './cards/07-dns.json';
import http from './cards/08-http.json';
import https from './cards/09-https.json';
import routing from './cards/10-routing.json';
import wifi from './cards/11-wifi.json';
import tools from './cards/12-tools.json';
import url from './cards/13-url.json';
import speed from './cards/14-speed.json';
import api from './cards/15-api.json';
import email from './cards/16-email.json';
import safety from './cards/17-safety.json';
import cache from './cards/18-cache.json';
import encoding from './cards/19-encoding.json';
import hashes from './cards/20-hashes.json';
import chat from './cards/21-chat.json';
import history from './cards/history.json';

const networkingPack: Pack = {
  manifest: manifest as PackManifest,
  cards: [...network, ...binary, ...ip, ...subnets, ...ports, ...tcpudp, ...dns, ...http, ...https, ...routing, ...wifi, ...tools, ...url, ...speed, ...api, ...email, ...safety, ...cache, ...encoding, ...hashes, ...chat, ...history] as Card[],
};

export default networkingPack;
