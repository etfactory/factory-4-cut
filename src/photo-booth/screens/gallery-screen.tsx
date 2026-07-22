// 기기에 보관된 완성 사진을 날짜별로 표시하는 갤러리 화면
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { styles } from '@/photo-booth/styles';
import type { GalleryItem } from '@/photo-booth/types';
import { formatDate } from '@/photo-booth/utils/format-date';

// 완성 사진 갤러리 화면
export function GalleryScreen({
  gallery,
  bottomInset,
  onOpenItem,
}: {
  gallery: GalleryItem[];
  bottomInset: number;
  onOpenItem: (item: GalleryItem) => void;
}) {
  return (
    <ScrollView
      style={styles.screenScroll}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[styles.galleryScreenContent, { paddingBottom: bottomInset + 24 }]}
      alwaysBounceVertical
    >
      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.eyebrow}>IN-APP GALLERY</Text>
          <Text style={styles.sectionTitle}>갤러리</Text>
        </View>
        <Text style={styles.galleryCount}>{gallery.length}개 저장됨</Text>
      </View>
      {gallery.length === 0 ? (
        <View style={styles.galleryEmptyState}>
          <Text style={styles.emptyMessage}>저장된 사진이 없습니다</Text>
        </View>
      ) : (
        <View style={styles.galleryGrid}>
          {gallery.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => onOpenItem(item)}
              style={({ pressed }) => [styles.galleryCard, pressed && styles.pressed]}
            >
              <Image source={{ uri: item.uri }} style={styles.galleryImage} contentFit="cover" />
              <View style={styles.galleryMeta}>
                <Text style={styles.galleryName}>공장네컷</Text>
                <Text style={styles.galleryDate}>{formatDate(item.createdAt)}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
