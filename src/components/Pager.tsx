import { useImperativeHandle, useRef, type ReactNode, type Ref } from 'react';
import { StyleSheet, View } from 'react-native';
import PagerView from 'react-native-pager-view';

export interface PagerHandle {
  goTo: (index: number) => void;
}

export interface PagerProps {
  ref?: Ref<PagerHandle>;
  count: number;
  height: number;
  initialPage: number;
  /** Builds one page. `near` is false for pages far from the screen, which can stay empty. */
  renderPage: (index: number, near: boolean) => ReactNode;
  current: number;
  onPageSelected: (index: number) => void;
}

/** Pages this far from the current one are mounted; the rest are empty placeholders. */
const WINDOW = 2;

/**
 * Native, full-screen vertical paging (Android ViewPager2, iOS scroll view),
 * the reels feel: one flick, one card, snapped by the OS. Only cards near the
 * screen are rendered, so a long feed stays light.
 */
export function Pager({ ref, count, initialPage, renderPage, current, onPageSelected }: PagerProps) {
  const pager = useRef<PagerView>(null);
  useImperativeHandle(ref, () => ({ goTo: (i) => pager.current?.setPageWithoutAnimation(i) }), []);
  return (
    <PagerView
      ref={pager}
      style={styles.fill}
      orientation="vertical"
      initialPage={initialPage}
      offscreenPageLimit={1}
      overdrag
      onPageSelected={(e) => onPageSelected(e.nativeEvent.position)}
    >
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={styles.fill} collapsable={false}>
          {renderPage(i, Math.abs(i - current) <= WINDOW)}
        </View>
      ))}
    </PagerView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
