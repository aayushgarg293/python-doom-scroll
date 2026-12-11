import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useCallback, useEffect, useState } from 'react';

import bell from '../assets/sounds/bell.wav';
import blip from '../assets/sounds/blip.wav';
import coin from '../assets/sounds/coin.wav';
import hit from '../assets/sounds/hit.wav';
import levelup from '../assets/sounds/levelup.wav';
import manjira from '../assets/sounds/manjira.wav';
import pop from '../assets/sounds/pop.wav';
import tabla from '../assets/sounds/tabla.wav';
import thump from '../assets/sounds/thump.wav';
import whoosh from '../assets/sounds/whoosh.wav';

// Made by scripts/make_sounds.py.
const SOURCES = { bell, blip, coin, hit, levelup, manjira, pop, tabla, thump, whoosh };

export type SoundName = keyof typeof SOURCES;

const players = new Map<SoundName, AudioPlayer>();
let soundOn = true;
let started = false;

/** Loads every sound once, so the first tap plays without a delay. */
function start() {
  if (started) return;
  started = true;
  // Short effects that never pause the user's music. They follow the media volume, like
  // reels do, so they still play with the ringer on vibrate; the mute switch on every card
  // turns them off.
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => undefined);
  for (const [name, source] of Object.entries(SOURCES) as [SoundName, number][]) {
    try {
      players.set(name, createAudioPlayer(source));
    } catch (e) {
      console.warn('Could not load sound', name, e);
    }
  }
}

export function playSound(name: SoundName, delayMs = 0) {
  if (!soundOn) return;
  const play = () => {
    const player = players.get(name);
    if (!player) return;
    try {
      player.seekTo(0).catch(() => undefined);
      player.play();
    } catch {
      // A sound effect is never worth a crash.
    }
  };
  if (delayMs > 0) setTimeout(play, delayMs);
  else play();
}

const SETTINGS_KEY = 'settings/v1';

/** The sound on/off switch, remembered on the phone. */
export function useSoundSetting() {
  const [on, setOn] = useState(true);

  useEffect(() => {
    start();
    AsyncStorage.getItem(SETTINGS_KEY)
      .then((raw) => {
        const saved = raw ? (JSON.parse(raw) as { sound?: unknown }) : {};
        if (saved.sound === false) {
          soundOn = false;
          setOn(false);
        }
      })
      .catch(() => undefined);
  }, []);

  const toggle = useCallback(() => {
    const next = !on;
    soundOn = next;
    setOn(next);
    AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ sound: next })).catch(() => undefined);
    if (next) playSound('pop');
  }, [on]);

  return { soundOn: on, toggleSound: toggle };
}
