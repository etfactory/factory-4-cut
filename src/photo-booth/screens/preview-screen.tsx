// 최종 프레임 합성 결과 확인과 저장 화면
import type { RefObject } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { FramePreview, PrimaryButton, SecondaryButton } from '@/photo-booth/components/controls';
import { styles } from '@/photo-booth/styles';
import type { PhotoFrame } from '@/photo-booth/types';

// 최종 결과 미리보기 화면
export function PreviewScreen({
  resultRef,
  width,
  height,
  photos,
  frame,
  isWide,
  isSaving,
  bottomInset,
  onConfirm,
  onBack,
}: {
  resultRef: RefObject<View | null>;
  width: number;
  height: number;
  photos: string[];
  frame: PhotoFrame;
  isWide: boolean;
  isSaving: boolean;
  bottomInset: number;
  onConfirm: () => unknown;
  onBack: () => void;
}) {
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[
        styles.previewLayout,
        !isWide && styles.previewLayoutCompact,
        { paddingBottom: bottomInset + 24 },
      ]}
    >
      <FramePreview
        refView={resultRef}
        width={width}
        height={height}
        photos={photos}
        frame={frame}
      />
      <View style={styles.confirmPanel}>
        <View>
          <Text style={styles.eyebrow}>STEP 4 · CONFIRM</Text>
          <Text style={styles.title}>이 사진으로 확정할까요?</Text>
          <Text style={styles.body}>
            확정하면 앱 내 갤러리에 저장되고 QR 코드로 내려받을 수 있습니다.
          </Text>
        </View>
        <View style={styles.confirmActions}>
          <PrimaryButton
            label={isSaving ? '저장 중…' : '확정하고 저장'}
            disabled={isSaving}
            onPress={onConfirm}
          />
          <SecondaryButton label="프레임 다시 선택" onPress={onBack} />
        </View>
      </View>
    </ScrollView>
  );
}
