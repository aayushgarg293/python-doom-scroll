import { BricolageGrotesque_500Medium, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import { JetBrainsMono_400Regular, JetBrainsMono_700Bold, useFonts } from '@expo-google-fonts/jetbrains-mono';
import { Kalam_700Bold } from '@expo-google-fonts/kalam';
import { PressStart2P_400Regular } from '@expo-google-fonts/press-start-2p';
import { RozhaOne_400Regular } from '@expo-google-fonts/rozha-one';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { packs } from './content/packs';
import { FeedScreen } from './src/components/FeedScreen';
import { colors } from './src/theme';

export default function App() {
  const [fontsLoaded] = useFonts({
    BricolageGrotesque_500Medium,
    BricolageGrotesque_800ExtraBold,
    JetBrainsMono_400Regular,
    JetBrainsMono_700Bold,
    Kalam_700Bold,
    PressStart2P_400Regular,
    RozhaOne_400Regular,
  });

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => undefined);
  }, []);

  const pack = packs[0];
  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {fontsLoaded && pack ? <FeedScreen pack={pack} /> : null}
      </View>
    </SafeAreaProvider>
  );
}
