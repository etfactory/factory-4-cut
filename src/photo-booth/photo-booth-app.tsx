// 권한 요청부터 촬영, 선택, 프레임 합성, 저장과 공유까지 전체 흐름 관리
// 화면 상태와 갤러리·설정 데이터를 관리하고 각 화면에 이벤트 전달
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, PixelRatio, useWindowDimensions, View } from 'react-native';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import * as DocumentPicker from 'expo-document-picker';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';

import { AppHeader } from '@/photo-booth/components/app-header';
import { BottomNavigation } from '@/photo-booth/components/bottom-navigation';
import { FrameImportModal } from '@/photo-booth/components/frame-import-modal';
import { PhotoShareModal } from '@/photo-booth/components/photo-share-modal';
import {
  CAPTURE_INTERVAL,
  DEFAULT_PHOTO_FRAME,
  MAX_PHOTOS,
  MAX_SELECTION,
  PHOTO_FRAMES,
} from '@/photo-booth/constants';
import { CaptureScreen } from '@/photo-booth/screens/capture-screen';
import { FrameSelectionScreen } from '@/photo-booth/screens/frame-selection-screen';
import { GalleryDetailScreen } from '@/photo-booth/screens/gallery-detail-screen';
import { GalleryScreen } from '@/photo-booth/screens/gallery-screen';
import { HomeScreen } from '@/photo-booth/screens/home-screen';
import { PermissionScreen } from '@/photo-booth/screens/permission-screen';
import { PreviewScreen } from '@/photo-booth/screens/preview-screen';
import { SelectionScreen } from '@/photo-booth/screens/selection-screen';
import { SettingsScreen } from '@/photo-booth/screens/settings-screen';
import {
  deleteGalleryImage,
  loadGallery,
  persistCapturedImage,
  saveGallery,
} from '@/photo-booth/services/gallery-service';
import {
  analyzePngFrame,
  deleteCustomFrame,
  loadCustomFrames,
  persistCustomFrame,
} from '@/photo-booth/services/frame-service';
import type { FrameImportCandidate } from '@/photo-booth/services/frame-service';
import { applyPhotoFilter } from '@/photo-booth/services/photo-filter-service';
import {
  loadPhotoShareConfig,
  savePhotoShareConfig,
  uploadSharedPhoto,
} from '@/photo-booth/services/photo-share-service';
import type { PhotoShareConfig } from '@/photo-booth/services/photo-share-service';
import { loadDeveloperMode, saveDeveloperMode } from '@/photo-booth/services/settings-service';
import { styles } from '@/photo-booth/styles';
import type { AppStep, GalleryItem, PhotoFilter, PhotoFrame } from '@/photo-booth/types';

// 포토부스 전체 흐름 컴포넌트
export function PhotoBoothApp() {
  const [step, setStep] = useState<AppStep>('home');
  const [photos, setPhotos] = useState<string[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [developerMode, setDeveloperMode] = useState(false);
  const [customFrames, setCustomFrames] = useState<PhotoFrame[]>([]);
  const [frameCandidate, setFrameCandidate] = useState<FrameImportCandidate | null>(null);
  const [isAnalyzingFrame, setIsAnalyzingFrame] = useState(false);
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);
  const [facing, setFacing] = useState<CameraType>('front');
  const [photoFilter, setPhotoFilter] = useState<PhotoFilter>('none');
  const [selectedFrameId, setSelectedFrameId] = useState(DEFAULT_PHOTO_FRAME.id);
  const [cameraReady, setCameraReady] = useState(false);
  const [isTaking, setIsTaking] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [shareModalVisible, setShareModalVisible] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [shareConfig, setShareConfig] = useState<PhotoShareConfig | null>(null);
  const [countdown, setCountdown] = useState(CAPTURE_INTERVAL);
  const [captureRound, setCaptureRound] = useState(0);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const resultRef = useRef<View>(null);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isWide = width >= 900;
  const availableFrames = [...PHOTO_FRAMES, ...customFrames];
  const selectedFrame =
    availableFrames.find((frame) => frame.id === selectedFrameId) ?? DEFAULT_PHOTO_FRAME;
  const frameAspectRatio = selectedFrame.outputWidth / selectedFrame.outputHeight;
  const maxPreviewHeight = Math.min(height - insets.top - insets.bottom - 90, 760);
  const maxPreviewWidth = isWide ? width * 0.62 : width - 32;
  const previewWidth = Math.min(maxPreviewWidth, maxPreviewHeight * frameAspectRatio);
  const previewHeight = previewWidth / frameAspectRatio;

  useEffect(() => {
    setGallery(loadGallery());
    setDeveloperMode(loadDeveloperMode());
    setCustomFrames(loadCustomFrames());
    void loadPhotoShareConfig().then(setShareConfig);
  }, []);

  // 갤러리 상태와 로컬 저장소 동기화
  const persistGallery = (items: GalleryItem[]) => {
    setGallery(items);
    saveGallery(items);
  };

  // 현재 필터로 한 장을 촬영하고 다음 촬영 예약
  const takePhoto = useCallback(async () => {
    if (!cameraRef.current || isTaking || photos.length >= MAX_PHOTOS) return;
    setIsTaking(true);
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const picture = await cameraRef.current.takePictureAsync({
        quality: 0.9,
        shutterSound: true,
      });
      if (!picture?.uri) throw new Error('No image');
      const filteredUri = await applyPhotoFilter(picture.uri, photoFilter);
      const next = [...photos, filteredUri];
      setPhotos(next);
      if (next.length === MAX_PHOTOS) {
        setSelected([]);
        setStep('select');
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch {
      Alert.alert('촬영하지 못했어요', '카메라를 확인한 뒤 자동 촬영을 다시 기다려 주세요.');
    } finally {
      setIsTaking(false);
      setCaptureRound((value) => value + 1);
    }
  }, [isTaking, photoFilter, photos]);

  useEffect(() => {
    if (step !== 'capture' || !cameraReady || photos.length >= MAX_PHOTOS || !permission?.granted)
      return;
    setCountdown(CAPTURE_INTERVAL);
    const interval = setInterval(() => setCountdown((value) => Math.max(1, value - 1)), 1000);
    const timeout = setTimeout(() => void takePhoto(), CAPTURE_INTERVAL * 1000);
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [step, cameraReady, photos.length, captureRound, permission?.granted, takePhoto]);

  // 카메라 권한 확인과 촬영 흐름 초기화
  const startCapture = async () => {
    setPhotos([]);
    setSelected([]);
    setPhotoFilter('none');
    setSelectedFrameId(DEFAULT_PHOTO_FRAME.id);
    setCameraReady(false);
    setCaptureRound(0);
    setStep('capture');
    if (!permission?.granted) await requestPermission();
  };

  // 보관함에서 테스트 사진 여덟 장 선택
  const pickDeveloperPhotos = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      orderedSelection: true,
      selectionLimit: MAX_PHOTOS,
      quality: 1,
    });
    if (result.canceled) return;
    if (result.assets.length !== MAX_PHOTOS) {
      Alert.alert(
        '사진 8장을 선택해 주세요',
        `현재 ${result.assets.length}장이 선택됐어요. 정확히 8장을 선택해야 다음 단계로 이동할 수 있어요.`,
      );
      return;
    }
    setPhotos(result.assets.map((asset) => asset.uri));
    setSelected([]);
    setSelectedFrameId(DEFAULT_PHOTO_FRAME.id);
    setStep('select');
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  // 개발자 모드 변경과 저장
  const changeDeveloperMode = (enabled: boolean) => {
    setDeveloperMode(enabled);
    saveDeveloperMode(enabled);
    void Haptics.selectionAsync();
  };

  // 촬영 필터 변경
  const changePhotoFilter = (filter: PhotoFilter) => {
    setPhotoFilter(filter);
    void Haptics.selectionAsync();
  };

  // 출력 프레임 변경
  const changePhotoFrame = (frameId: string) => {
    setSelectedFrameId(frameId);
    void Haptics.selectionAsync();
  };

  // PNG 선택과 사용자 프레임 분석
  const addCustomFrame = async () => {
    if (isAnalyzingFrame) return;
    const result = await DocumentPicker.getDocumentAsync({
      type: 'image/png',
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (
      !asset.name.toLowerCase().endsWith('.png') ||
      (asset.mimeType && asset.mimeType !== 'image/png')
    ) {
      Alert.alert('PNG 파일만 선택해 주세요', '확장자가 .png인 투명 프레임 파일을 사용해 주세요.');
      return;
    }
    setIsAnalyzingFrame(true);
    try {
      setFrameCandidate(await analyzePngFrame(asset.uri, asset.name));
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert(
        '프레임을 분석하지 못했어요',
        error instanceof Error ? error.message : '다른 PNG 파일로 다시 시도해 주세요.',
      );
    } finally {
      setIsAnalyzingFrame(false);
    }
  };

  // 분석한 사용자 프레임 저장
  const saveCustomFrame = (candidate: FrameImportCandidate, label: string) => {
    try {
      const frame = persistCustomFrame(candidate, label);
      setCustomFrames((current) => [...current, frame]);
      setSelectedFrameId(frame.id);
      setFrameCandidate(null);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('프레임을 추가했어요', '사진 선택 다음의 프레임 화면에서 사용할 수 있어요.');
    } catch {
      Alert.alert('프레임을 저장하지 못했어요', '기기 저장 공간을 확인한 뒤 다시 시도해 주세요.');
    }
  };

  // 사용자 프레임 삭제 확인
  const confirmDeleteCustomFrame = (frame: PhotoFrame) => {
    Alert.alert(
      '프레임을 삭제할까요?',
      `“${frame.label}” 프레임 파일과 설정이 이 기기에서 삭제됩니다.`,
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => {
            try {
              deleteCustomFrame(frame.id);
              setCustomFrames((current) => current.filter((item) => item.id !== frame.id));
              if (selectedFrameId === frame.id) setSelectedFrameId(DEFAULT_PHOTO_FRAME.id);
              void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } catch {
              Alert.alert('프레임을 삭제하지 못했어요', '잠시 후 다시 시도해 주세요.');
            }
          },
        },
      ],
    );
  };

  // 사진 선택 또는 선택 해제
  const toggleSelection = (index: number) => {
    void Haptics.selectionAsync();
    setSelected((current) => {
      if (current.includes(index)) return current.filter((item) => item !== index);
      if (current.length === MAX_SELECTION) {
        Alert.alert('4장을 모두 골랐어요', '선택한 사진을 먼저 해제해 주세요.');
        return current;
      }
      return [...current, index];
    });
  };

  // 선택 사진 출력 순서 변경
  const moveSelected = useCallback((from: number, to: number) => {
    if (from === to) return;
    setSelected((current) => {
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(Math.max(0, Math.min(to, next.length)), 0, moved);
      return next;
    });
    void Haptics.selectionAsync();
  }, []);

  // 최종 합성 결과 생성과 갤러리 저장
  const confirmAndSave = async () => {
    if (!resultRef.current || isSaving) return;
    setIsSaving(true);
    try {
      const capturedUri = await captureRef(resultRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
        width: selectedFrame.outputWidth / PixelRatio.get(),
        height: selectedFrame.outputHeight / PixelRatio.get(),
      });
      const item = persistCapturedImage(capturedUri);
      persistGallery([item, ...gallery]);
      setActiveItem(item);
      setShareUrl(null);
      setStep('gallery-detail');
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      Alert.alert('저장하지 못했어요', '잠시 후 다시 시도해 주세요.');
    } finally {
      setIsSaving(false);
    }
  };

  // 갤러리 항목 삭제 확인
  const deleteItem = (item: GalleryItem) =>
    Alert.alert('사진을 삭제할까요?', '앱 내 갤러리에서 완전히 삭제됩니다.', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: () => {
          deleteGalleryImage(item);
          persistGallery(gallery.filter((entry) => entry.id !== item.id));
          setActiveItem(null);
          setStep('gallery');
        },
      },
    ]);

  // 완성 사진을 기기 사진 앱에 저장
  const saveToPhotoLibrary = async (item: GalleryItem) => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const permissionResult = await MediaLibrary.requestPermissionsAsync(true);
      if (!permissionResult.granted) {
        Alert.alert(
          '사진 접근 권한이 필요해요',
          '완성된 사진을 사진 앱에 추가하려면 사진 추가 권한을 허용해 주세요.',
        );
        return;
      }
      await MediaLibrary.saveToLibraryAsync(item.uri);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('사진 앱에 저장했어요', '완성된 네컷을 기기의 사진 앱에서 확인할 수 있어요.');
    } catch {
      Alert.alert('사진첩에 저장하지 못했어요', '사진 접근 권한을 확인한 뒤 다시 시도해 주세요.');
    } finally {
      setIsExporting(false);
    }
  };

  // 완성 사진 업로드와 공유 URL 생성
  const createPhotoShare = async (item: GalleryItem, config: PhotoShareConfig) => {
    if (isSharing) return;
    setShareModalVisible(true);
    setShareUrl(null);
    setIsSharing(true);
    try {
      const url = await uploadSharedPhoto(item.uri, config);
      setShareUrl(url);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      const message =
        error instanceof Error && error.name === 'AbortError'
          ? '업로드 시간이 초과됐어요. 인터넷 연결을 확인해 주세요.'
          : error instanceof Error
            ? error.message
            : '잠시 후 다시 시도해 주세요.';
      Alert.alert('QR을 만들지 못했어요', message);
    } finally {
      setIsSharing(false);
    }
  };

  // 선택한 갤러리 항목의 공유 모달 열기
  const openPhotoShare = (item: GalleryItem) => {
    setShareUrl(null);
    setShareModalVisible(true);
    if (shareConfig) void createPhotoShare(item, shareConfig);
  };

  // 공유 설정 저장 후 대기 중인 사진 업로드
  const configureAndShare = async (config: PhotoShareConfig) => {
    if (!activeItem) return;
    try {
      const savedConfig = await savePhotoShareConfig(config);
      setShareConfig(savedConfig);
      await createPhotoShare(activeItem, savedConfig);
    } catch (error) {
      Alert.alert(
        '설정을 저장하지 못했어요',
        error instanceof Error ? error.message : '입력한 값을 확인해 주세요.',
      );
    }
  };

  if (step === 'capture' && !permission)
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#ED3D63" />
      </View>
    );
  if (step === 'capture' && !permission?.granted)
    return (
      <PermissionScreen
        topInset={insets.top}
        bottomInset={insets.bottom}
        onRequest={requestPermission}
        onHome={() => setStep('home')}
      />
    );

  return (
    <View style={styles.app}>
      {step !== 'capture' && (
        <AppHeader
          step={step}
          inset={insets.top}
          onHome={() => setStep(step === 'gallery-detail' ? 'gallery' : 'home')}
        />
      )}
      {step === 'home' && (
        <View style={styles.mainTabContent}>
          <HomeScreen
            isWide={isWide}
            developerMode={developerMode}
            onStart={startCapture}
            onPickPhotos={pickDeveloperPhotos}
          />
        </View>
      )}
      {step === 'gallery' && (
        <View style={styles.mainTabContent}>
          <GalleryScreen
            gallery={gallery}
            bottomInset={insets.bottom}
            onOpenItem={(item) => {
              setActiveItem(item);
              setShareUrl(null);
              setStep('gallery-detail');
            }}
          />
        </View>
      )}
      {step === 'settings' && (
        <View style={styles.mainTabContent}>
          <SettingsScreen
            developerMode={developerMode}
            frames={availableFrames}
            customFrameIds={new Set(customFrames.map((frame) => frame.id))}
            bottomInset={insets.bottom}
            onDeveloperModeChange={changeDeveloperMode}
            onAddFrame={() => void addCustomFrame()}
            onDeleteFrame={confirmDeleteCustomFrame}
          />
        </View>
      )}
      {step === 'capture' && (
        <CaptureScreen
          cameraRef={cameraRef}
          facing={facing}
          photos={photos}
          filter={photoFilter}
          countdown={countdown}
          cameraReady={cameraReady}
          isTaking={isTaking}
          topInset={insets.top}
          bottomInset={insets.bottom}
          onReady={() => setCameraReady(true)}
          onClose={() => setStep('home')}
          onFlip={() => setFacing((value) => (value === 'front' ? 'back' : 'front'))}
          onFilterChange={changePhotoFilter}
        />
      )}
      {step === 'select' && (
        <SelectionScreen
          photos={photos}
          selected={selected}
          bottomInset={insets.bottom}
          onToggle={toggleSelection}
          onMove={moveSelected}
          onRetake={developerMode ? pickDeveloperPhotos : startCapture}
          onPreview={() => setStep('frame')}
        />
      )}
      {step === 'frame' && (
        <FrameSelectionScreen
          photos={selected.map((index) => photos[index])}
          frames={availableFrames}
          selectedFrameId={selectedFrameId}
          bottomInset={insets.bottom}
          onSelect={changePhotoFrame}
          onBack={() => setStep('select')}
          onPreview={() => setStep('preview')}
        />
      )}
      {step === 'preview' && (
        <PreviewScreen
          resultRef={resultRef}
          width={previewWidth}
          height={previewHeight}
          photos={selected.map((index) => photos[index])}
          frame={selectedFrame}
          isWide={isWide}
          isSaving={isSaving}
          bottomInset={insets.bottom}
          onConfirm={confirmAndSave}
          onBack={() => setStep('frame')}
        />
      )}
      {step === 'gallery-detail' && activeItem && (
        <GalleryDetailScreen
          item={activeItem}
          bottomInset={insets.bottom}
          isExporting={isExporting}
          isSharing={isSharing}
          onShare={() => openPhotoShare(activeItem)}
          onSaveToLibrary={() => saveToPhotoLibrary(activeItem)}
          onStart={startCapture}
          onHome={() => setStep('home')}
          onDelete={() => deleteItem(activeItem)}
        />
      )}
      {(step === 'home' || step === 'gallery' || step === 'settings') && (
        <BottomNavigation activeTab={step} bottomInset={insets.bottom} onChange={setStep} />
      )}
      <PhotoShareModal
        visible={shareModalVisible}
        isUploading={isSharing}
        shareUrl={shareUrl}
        initialConfig={shareConfig}
        onSaveConfig={configureAndShare}
        onClose={() => {
          if (!isSharing) setShareModalVisible(false);
        }}
      />
      <FrameImportModal
        candidate={frameCandidate}
        onClose={() => setFrameCandidate(null)}
        onSave={saveCustomFrame}
      />
    </View>
  );
}
