// 촬영 시작과 개발자용 테스트 사진 선택을 제공하는 홈 화면
import { Text, View } from 'react-native';
import { Image } from 'expo-image';

import { PrimaryButton } from '@/photo-booth/components/controls';
import { DEFAULT_PHOTO_FRAME } from '@/photo-booth/constants';
import { styles } from '@/photo-booth/styles';

// 앱 홈 화면
export function HomeScreen({
  isWide,
  developerMode,
  onStart,
  onPickPhotos,
}: {
  isWide: boolean;
  developerMode: boolean;
  onStart: () => unknown;
  onPickPhotos: () => unknown;
}) {
  return (
    <View style={styles.homeMainContent}>
      <View style={[styles.hero, styles.homeHero, !isWide && styles.heroCompact]}>
        <View style={styles.heroCopy}>
          <Text style={styles.heroEyebrow}>
            {developerMode ? 'DEVELOPER MODE' : 'FACTORY FOUR CUT'}
          </Text>
          <Text style={styles.heroTitle}>
            {developerMode ? (
              <>사진 8장으로{`\n`}촬영 과정을 시작하세요.</>
            ) : (
              <>오늘의 순간을{`\n`}공장네컷으로 남기세요.</>
            )}
          </Text>
          <Text style={styles.heroBody}>
            {developerMode
              ? '보관함에서 8장을 선택하면 사진 선택 단계로 바로 이동합니다.'
              : '10초 간격으로 8장을 촬영합니다. 촬영 후 원하는 4장을 선택할 수 있습니다.'}
          </Text>
          <PrimaryButton
            label={developerMode ? '사진 8장 선택' : '촬영 시작하기'}
            onPress={developerMode ? onPickPhotos : onStart}
          />
        </View>
        <View style={styles.heroFrame}>
          <Image source={DEFAULT_PHOTO_FRAME.source} style={styles.fill} contentFit="contain" />
        </View>
      </View>
    </View>
  );
}
