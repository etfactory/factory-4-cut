// 브랜드와 현재 제작 단계를 표시하는 공통 상단 헤더
import { Pressable, Text, View } from 'react-native';

import { SecondaryButton } from '@/photo-booth/components/controls';
import { styles } from '@/photo-booth/styles';
import type { AppStep } from '@/photo-booth/types';

// 공통 상단 헤더
export function AppHeader({
  step,
  inset,
  onHome,
}: {
  step: AppStep;
  inset: number;
  onHome: () => void;
}) {
  return (
    <View style={[styles.header, { paddingTop: inset + 10 }]}>
      <Pressable onPress={onHome}>
        <Text style={styles.brand}>공장네컷</Text>
        <Text style={styles.subtitle}>우리의 오늘을 네 컷으로 남겨요</Text>
      </Pressable>
      {(step === 'select' || step === 'frame' || step === 'preview') && (
        <StepIndicator step={step} />
      )}
      {step === 'gallery-detail' && <SecondaryButton label="갤러리로" onPress={onHome} compact />}
    </View>
  );
}

// 제작 단계 표시기
function StepIndicator({ step }: { step: 'select' | 'frame' | 'preview' }) {
  const active = step === 'select' ? 1 : step === 'frame' ? 2 : 3;
  const labels = ['촬영', '선택', '프레임', '확정'];
  return (
    <View style={styles.steps}>
      {labels.map((label, index) => (
        <View key={label} style={styles.stepItem}>
          <View style={[styles.stepDot, index <= active && styles.stepDotActive]}>
            <Text style={[styles.stepDotText, index <= active && styles.stepDotTextActive]}>
              {index < active ? '✓' : index + 1}
            </Text>
          </View>
          <Text style={[styles.stepLabel, index === active && styles.stepLabelActive]}>
            {label}
          </Text>
          {index < labels.length - 1 && (
            <View style={[styles.stepLine, index < active && styles.stepLineActive]} />
          )}
        </View>
      ))}
    </View>
  );
}
