// 완성 사진 확인, 저장, 공유와 삭제를 제공하는 갤러리 상세 화면
import { ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';

import {
  InfoRow,
  PrimaryButton,
  SecondaryButton,
  TextButton,
} from '@/photo-booth/components/controls';
import { styles } from '@/photo-booth/styles';
import type { GalleryItem } from '@/photo-booth/types';
import { formatDate } from '@/photo-booth/utils/format-date';

// 갤러리 사진 상세 화면
export function GalleryDetailScreen({
  item,
  bottomInset,
  isExporting,
  isSharing,
  onShare,
  onSaveToLibrary,
  onStart,
  onHome,
  onDelete,
}: {
  item: GalleryItem;
  bottomInset: number;
  isExporting: boolean;
  isSharing: boolean;
  onShare: () => unknown;
  onSaveToLibrary: () => unknown;
  onStart: () => unknown;
  onHome: () => void;
  onDelete: () => void;
}) {
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[styles.detailContent, { paddingBottom: bottomInset + 30 }]}
    >
      <View style={styles.detailImageShell}>
        <Image source={{ uri: item.uri }} style={styles.detailImage} contentFit="contain" />
      </View>
      <View style={styles.detailInfo}>
        <Text style={styles.eyebrow}>SAVED PHOTO</Text>
        <Text style={styles.title}>앱 내 갤러리에 저장됐어요</Text>
        <View style={styles.infoCard}>
          <InfoRow label="촬영일" value={formatDate(item.createdAt)} />
        </View>
        <PrimaryButton
          label={isSharing ? 'QR 준비 중...' : 'QR로 사진 받기'}
          onPress={onShare}
          disabled={isSharing}
        />
        <SecondaryButton
          label={isExporting ? '사진 앱에 저장 중...' : '사진 앱에 저장'}
          onPress={onSaveToLibrary}
        />
        <SecondaryButton label="새로 촬영하기" onPress={onStart} />
        <SecondaryButton label="홈으로" onPress={onHome} />
        <TextButton label="이 사진 삭제" onPress={onDelete} destructive />
      </View>
    </ScrollView>
  );
}
