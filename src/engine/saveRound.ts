import AsyncStorage from '@react-native-async-storage/async-storage';

import { addRound, parseRounds, roundsKey, type RoundRecord } from './mock';

/** Adds a finished round to the pack's rounds on the phone. */
export async function saveRound(packId: string, round: RoundRecord): Promise<void> {
  try {
    const rounds = parseRounds(await AsyncStorage.getItem(roundsKey(packId)));
    await AsyncStorage.setItem(roundsKey(packId), JSON.stringify(addRound(rounds, round)));
  } catch (e) {
    console.warn('Could not save the round', e);
  }
}
