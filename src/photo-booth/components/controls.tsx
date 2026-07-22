// 버튼, 정보 행, 프레임 미리보기와 드래그 카드 등 공통 UI
import type { RefObject } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { SORT_CARD_GAP, SORT_CARD_WIDTH } from '@/photo-booth/constants';
import { styles } from '@/photo-booth/styles';
import type { PhotoFrame } from '@/photo-booth/types';

// 주요 행동 버튼
export function PrimaryButton({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => unknown;
  disabled?: boolean;
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        disabled && styles.buttonDisabled,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

// 보조 행동 버튼
export function SecondaryButton({
  label,
  onPress,
  compact = false,
}: {
  label: string;
  onPress: () => unknown;
  compact?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.secondaryButton,
        compact && styles.compactButton,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.secondaryButtonText}>{label}</Text>
    </Pressable>
  );
}

// 테두리 없는 텍스트 버튼
export function TextButton({
  label,
  onPress,
  destructive = false,
}: {
  label: string;
  onPress: () => unknown;
  destructive?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={styles.textButton}>
      <Text style={[styles.textButtonLabel, destructive && styles.destructiveText]}>{label}</Text>
    </Pressable>
  );
}

// 라벨과 값을 나란히 표시하는 정보 행
export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text selectable style={styles.infoValue}>
        {value}
      </Text>
    </View>
  );
}

// 사진과 프레임의 합성 미리보기
export function FramePreview({
  refView,
  width,
  height,
  photos,
  frame,
}: {
  refView?: RefObject<View | null>;
  width: number;
  height: number;
  photos: string[];
  frame: PhotoFrame;
}) {
  return (
    <View style={styles.previewShell}>
      <View
        ref={refView}
        collapsable={false}
        style={{ width, height, backgroundColor: '#fff', overflow: 'hidden' }}
      >
        {frame.slots.map((slot, index) => (
          <Image
            key={index}
            source={{ uri: photos[index] }}
            style={[styles.resultPhoto, slot]}
            contentFit="cover"
          />
        ))}
        <Image source={frame.source} style={styles.fill} contentFit="fill" />
      </View>
    </View>
  );
}

// 드래그로 순서를 바꾸는 사진 카드
export function SortablePhoto({
  uri,
  order,
  count,
  onMove,
}: {
  uri: string;
  order: number;
  count: number;
  onMove: (from: number, to: number) => void;
}) {
  const x = useSharedValue(0);
  const active = useSharedValue(0);
  const gesture = Gesture.Pan()
    .activateAfterLongPress(180)
    .onBegin(() => {
      active.value = 1;
    })
    .onUpdate((event) => {
      x.value = event.translationX;
    })
    .onEnd((event) => {
      const target = Math.max(
        0,
        Math.min(
          count - 1,
          order + Math.round(event.translationX / (SORT_CARD_WIDTH + SORT_CARD_GAP)),
        ),
      );
      if (target !== order) runOnJS(onMove)(order, target);
    })
    .onFinalize(() => {
      x.value = withSpring(0);
      active.value = 0;
    });
  const animated = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { scale: withSpring(active.value ? 1.05 : 1) }],
    zIndex: active.value ? 20 : 1,
    opacity: active.value ? 0.9 : 1,
  }));
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.sortCard, animated]}>
        <Image source={{ uri }} style={styles.fill} contentFit="cover" />
        <View style={styles.sortBadge}>
          <Text style={styles.sortBadgeText}>{order + 1}</Text>
        </View>
        <View style={styles.dragHandle}>
          <Text style={styles.dragHandleText}>≡</Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}
