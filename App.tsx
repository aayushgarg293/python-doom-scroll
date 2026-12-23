import { BricolageGrotesque_500Medium, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import { Kalam_700Bold } from '@expo-google-fonts/kalam';
import { PressStart2P_400Regular } from '@expo-google-fonts/press-start-2p';
import { RozhaOne_400Regular } from '@expo-google-fonts/rozha-one';
import { useFonts } from 'expo-font';
import * as SystemUI from 'expo-system-ui';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { packs } from './content/packs';
import { FeedScreen } from './src/components/FeedScreen';
import { MockRound, type RoundMode } from './src/components/MockRound';
import { PackPicker } from './src/components/PackPicker';
import type { Pack } from './src/engine/types';
import { colors } from './src/theme';

export default function App() {
  const [fontsLoaded] = useFonts({
    BricolageGrotesque_500Medium,
    BricolageGrotesque_800ExtraBold,
    // JetBrains Mono without ligatures, so >= never turns into ≥ (scripts/make_code_font.py).
    JetBrainsMonoNL_Regular: require('./assets/fonts/JetBrainsMonoNL-Regular.ttf'),
    JetBrainsMonoNL_Bold: require('./assets/fonts/JetBrainsMonoNL-Bold.ttf'),
    Kalam_700Bold,
    PressStart2P_400Regular,
    RozhaOne_400Regular,
  });

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => undefined);
  }, []);

  // The app opens on the pack picker; with a single pack, straight on its feed.
  const single = packs.length === 1 ? packs[0] : undefined;
  const [open, setOpen] = useState<Pack | undefined>(single);
  // A mock round or a mistakes round of a pack, opened from its poster on the picker.
  const [round, setRound] = useState<{ pack: Pack; mode: RoundMode } | undefined>(undefined);
  const openRound = useCallback((pack: Pack, mode: RoundMode) => setRound({ pack, mode }), []);
  const backToPicker = useCallback(() => {
    setOpen(undefined);
    setRound(undefined);
  }, []);

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {!fontsLoaded ? null : round ? (
          <MockRound key={round.pack.manifest.id} pack={round.pack} mode={round.mode} onExit={backToPicker} />
        ) : open ? (
          // Keyed by pack, so each pack loads its own progress and resume point.
          <FeedScreen key={open.manifest.id} pack={open} onExit={single ? undefined : backToPicker} />
        ) : (
          <PackPicker packs={packs} onPick={setOpen} onRound={openRound} />
        )}
      </View>
    </SafeAreaProvider>
  );
}
