// 선택한 네 장에 적용할 기본 또는 사용자 프레임 선택 화면
import { Pressable, ScrollView, Text, View } from 'react-native';

import { FramePreview, PrimaryButton, SecondaryButton } from '@/photo-booth/components/controls';
import { styles } from '@/photo-booth/styles';
import type { PhotoFrame } from '@/photo-booth/types';

type Props = {
  photos: string[];
  frames: readonly PhotoFrame[];
  selectedFrameId: string;
  bottomInset: number;
  onSelect: (frameId: string) => void;
  onBack: () => void;
  onPreview: () => void;
};

const PREVIEW_BOX_WIDTH = 150;
const PREVIEW_BOX_HEIGHT = (PREVIEW_BOX_WIDTH * 16) / 9;

// 사진 프레임 선택 화면
export function FrameSelectionScreen({
  photos,
  frames,
  selectedFrameId,
  bottomInset,
  onSelect,
  onBack,
  onPreview,
}: Props) {
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[styles.frameSelectContent, { paddingBottom: bottomInset + 28 }]}
    >
      <View>
        <Text style={styles.eyebrow}>STEP 3 · FRAME</Text>
        <Text style={styles.title}>프레임을 선택해 주세요</Text>
        <Text style={styles.body}>
          미리보기 영역은 1080 × 1920 기준이며, 결과물은 각 프레임의 원본 크기와 비율로 저장됩니다.
        </Text>
      </View>
      <View style={styles.frameGrid}>
        {frames.map((frame) => {
          const active = frame.id === selectedFrameId;
          const ratio = frame.outputWidth / frame.outputHeight;
          const width = Math.min(PREVIEW_BOX_WIDTH, PREVIEW_BOX_HEIGHT * ratio);
          const height = width / ratio;
          return (
            <Pressable
              key={frame.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              onPress={() => onSelect(frame.id)}
              style={({ pressed }) => [
                styles.frameCard,
                active && styles.frameCardActive,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.framePreviewBox}>
                <FramePreview width={width} height={height} photos={photos} frame={frame} />
              </View>
              <View style={styles.frameCardFooter}>
                <Text style={[styles.frameCardTitle, active && styles.frameCardTitleActive]}>
                  {frame.label}
                </Text>
                <View style={[styles.frameCheck, active && styles.frameCheckActive]}>
                  <Text style={styles.frameCheckText}>{active ? '✓' : ''}</Text>
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.actions}>
        <SecondaryButton label="사진 다시 선택" onPress={onBack} />
        <PrimaryButton label="이 프레임으로 미리보기" onPress={onPreview} />
      </View>
    </ScrollView>
  );
}
