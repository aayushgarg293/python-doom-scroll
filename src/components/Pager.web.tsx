import { useCallback, useImperativeHandle, useRef } from 'react';
import { FlatList, type ListViewToken } from 'react-native';

import type { PagerProps } from './Pager';

export type { PagerHandle } from './Pager';

/** The web has no native pager: a snapping list stands in, for previews in a browser. */
export function Pager({ ref, count, height, initialPage, renderPage, current, onPageSelected }: PagerProps) {
  const list = useRef<FlatList<number>>(null);
  useImperativeHandle(ref, () => ({ goTo: (i) => list.current?.scrollToIndex({ index: i, animated: false }) }), []);
  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ListViewToken[] }) => {
      const first = viewableItems[0];
      if (first?.index != null) onPageSelected(first.index);
    },
    [onPageSelected],
  );
  return (
    <FlatList
      ref={list}
      data={Array.from({ length: count }, (_, i) => i)}
      keyExtractor={(i) => String(i)}
      renderItem={({ item }) => renderPage(item, Math.abs(item - current) <= 2)}
      extraData={renderPage}
      pagingEnabled
      showsVerticalScrollIndicator={false}
      getItemLayout={(_, i) => ({ length: height, offset: height * i, index: i })}
      initialScrollIndex={initialPage}
      initialNumToRender={2}
      windowSize={5}
      onViewableItemsChanged={onViewableItemsChanged}
      viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
    />
  );
}
