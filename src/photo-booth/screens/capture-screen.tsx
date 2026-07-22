// 카메라 미리보기, 카운트다운, 촬영 진행과 필터 선택 화면
import type { RefObject } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { CameraType, CameraView } from 'expo-camera';
import { CameraView as ExpoCameraView } from 'expo-camera';
import { Image } from 'expo-image';

import { MAX_PHOTOS, PHOTO_FILTERS } from '@/photo-booth/constants';
import { styles } from '@/photo-booth/styles';
import type { PhotoFilter } from '@/photo-booth/types';

type CaptureScreenProps = {
  cameraRef: RefObject<CameraView | null>;
  facing: CameraType;
  photos: string[];
  filter: PhotoFilter;
  countdown: number;
  cameraReady: boolean;
  isTaking: boolean;
  topInset: number;
  bottomInset: number;
  onReady: () => void;
  onClose: () => void;
  onFlip: () => void;
  onFilterChange: (filter: PhotoFilter) => void;
};

// 연속 촬영 화면
export function CaptureScreen({
  cameraRef,
  facing,
  photos,
  filter,
  countdown,
  cameraReady,
  isTaking,
  topInset,
  bottomInset,
  onReady,
  onClose,
  onFlip,
  onFilterChange,
}: CaptureScreenProps) {
  const selectedFilter = PHOTO_FILTERS.find((item) => item.id === filter) ?? PHOTO_FILTERS[0];
  const filterLocked = photos.length > 0 || isTaking;

  return (
    <View
      style={[styles.captureScreen, { paddingTop: topInset + 18, paddingBottom: bottomInset + 18 }]}
    >
      <View style={styles.captureTop}>
        <Pressable onPress={onClose} style={styles.cameraButton}>
          <Text style={styles.cameraButtonText}>✕</Text>
        </Pressable>
        <View style={styles.captureProgress}>
          <Text style={styles.captureProgressText}>
            {photos.length} / {MAX_PHOTOS} 촬영
          </Text>
          <View style={styles.progressTrack}>
            <View
              style={[styles.progressFill, { width: `${(photos.length / MAX_PHOTOS) * 100}%` }]}
            />
          </View>
        </View>
        <Pressable onPress={onFlip} style={styles.cameraButton}>
          <Text style={styles.cameraButtonText}>↻</Text>
        </Pressable>
      </View>
      <View style={styles.cameraStage}>
        <View style={styles.cameraViewport}>
          <ExpoCameraView
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            facing={facing}
            mirror={facing === 'front'}
            onCameraReady={onReady}
          />
          <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: selectedFilter.overlay }]}
          />
          <View style={styles.captureShade} />
          <View style={styles.faceGuide}>
            <View style={styles.guideTL} />
            <View style={styles.guideTR} />
            <View style={styles.guideBL} />
            <View style={styles.guideBR} />
          </View>
          <View style={styles.countdownWrap}>
            {!cameraReady ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.countdown}>{isTaking ? '보정 중' : countdown}</Text>
            )}
            <Text style={styles.countdownLabel}>
              {cameraReady ? `${photos.length + 1}번째 사진까지` : '카메라 준비 중'}
            </Text>
          </View>
        </View>
        <View style={styles.filterControls}>
          <Text style={styles.filterHint}>
            {filterLocked
              ? `${selectedFilter.label} 필터로 8장을 촬영해요`
              : '첫 촬영 전에 필터를 선택하세요'}
          </Text>
          <View style={styles.filterRow}>
            {PHOTO_FILTERS.map((item) => (
              <Pressable
                key={item.id}
                disabled={filterLocked}
                onPress={() => onFilterChange(item.id)}
                style={({ pressed }) => [
                  styles.filterButton,
                  filter === item.id && styles.filterButtonActive,
                  filterLocked && styles.filterButtonLocked,
                  pressed && styles.pressed,
                ]}
              >
                <View
                  style={[
                    styles.filterSwatch,
                    {
                      backgroundColor:
                        item.id === 'none' ? '#E2E8F0' : item.overlay.replace(/0\.\d+\)/, '0.65)'),
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.filterButtonText,
                    filter === item.id && styles.filterButtonTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
      <View style={styles.captureThumbs}>
        {Array.from({ length: MAX_PHOTOS }).map((_, index) => (
          <View
            key={index}
            style={[styles.miniThumb, index === photos.length && styles.miniThumbActive]}
          >
            {photos[index] ? (
              <Image source={{ uri: photos[index] }} style={styles.fill} contentFit="cover" />
            ) : (
              <Text style={styles.miniNumber}>{index + 1}</Text>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}
