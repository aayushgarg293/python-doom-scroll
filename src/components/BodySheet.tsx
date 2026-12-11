import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../theme';
import { RichText } from './RichText';

interface Props {
  visible: boolean;
  title: string;
  body: string;
  onClose: () => void;
}

/** "Tell me more" for answer cards: the deeper explanation, in a sheet from the bottom. */
export function BodySheet({ visible, title, body, onClose }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.grip} />
        <ScrollView>
          <Text style={styles.title}>{title}</Text>
          <RichText style={styles.body}>{body}</RichText>
        </ScrollView>
        <Pressable style={styles.close} onPress={onClose} accessibilityRole="button">
          <Text style={styles.closeText}>Got it</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    maxHeight: '70%',
  },
  grip: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: 16 },
  title: { color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: 10 },
  body: { color: colors.text, fontSize: 18, lineHeight: 28 },
  close: { marginTop: 20, backgroundColor: colors.accent, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  closeText: { color: '#1A1A1A', fontSize: 17, fontWeight: '700' },
});
