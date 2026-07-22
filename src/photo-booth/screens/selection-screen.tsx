// 촬영한 여덟 장 중 네 장을 고르고 출력 순서를 정하는 화면
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { PrimaryButton, SecondaryButton, SortablePhoto } from '@/photo-booth/components/controls';
import { MAX_SELECTION } from '@/photo-booth/constants';
import { styles } from '@/photo-booth/styles';

// 촬영 사진 선택과 정렬 화면
export function SelectionScreen({
  photos,
  selected,
  bottomInset,
  onToggle,
  onMove,
  onRetake,
  onPreview,
}: {
  photos: string[];
  selected: number[];
  bottomInset: number;
  onToggle: (index: number) => void;
  onMove: (from: number, to: number) => void;
  onRetake: () => unknown;
  onPreview: () => void;
}) {
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[styles.selectContent, { paddingBottom: bottomInset + 28 }]}
    >
      <View style={styles.selectHeading}>
        <View>
          <Text style={styles.eyebrow}>STEP 2 · SELECT</Text>
          <Text style={styles.title}>사진 4장을 선택해 주세요</Text>
          <Text style={styles.body}>
            누른 순서대로 저장되며, 아래 선택 영역에서 드래그해 순서를 바꿀 수 있어요.
          </Text>
        </View>
        <View style={styles.selectionCount}>
          <Text style={styles.selectionCountText}>{selected.length} / 4</Text>
        </View>
      </View>
      <View style={styles.photoGrid}>
        {photos.map((uri, index) => {
          const order = selected.indexOf(index);
          return (
            <Pressable
              key={uri}
              onPress={() => onToggle(index)}
              style={({ pressed }) => [
                styles.photoTile,
                order >= 0 && styles.photoTileSelected,
                pressed && styles.pressed,
              ]}
            >
              <Image source={{ uri }} style={styles.fill} contentFit="cover" />
              <View style={styles.photoNumber}>
                <Text style={styles.photoNumberText}>{index + 1}</Text>
              </View>
              {order >= 0 && (
                <View style={styles.orderBadge}>
                  <Text style={styles.orderBadgeText}>{order + 1}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.sortPanel}>
        <Text style={styles.sortTitle}>프레임 배치 순서</Text>
        <Text style={styles.sortHint}>사진을 길게 눌러 좌우로 끌어보세요.</Text>
        <View style={styles.sortRow}>
          {selected.length === 0 && (
            <Text style={styles.sortEmpty}>위 사진을 터치해 선택을 시작하세요.</Text>
          )}
          {selected.map((photoIndex, order) => (
            <SortablePhoto
              key={photoIndex}
              uri={photos[photoIndex]}
              order={order}
              count={selected.length}
              onMove={onMove}
            />
          ))}
          {Array.from({ length: MAX_SELECTION - selected.length }).map((_, index) => (
            <View key={index} style={styles.sortPlaceholder}>
              <Text style={styles.sortPlaceholderText}>{selected.length + index + 1}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.actions}>
        <SecondaryButton label="다시 촬영" onPress={onRetake} />
        <PrimaryButton
          label="프레임 선택"
          disabled={selected.length !== MAX_SELECTION}
          onPress={onPreview}
        />
      </View>
    </ScrollView>
  );
}
