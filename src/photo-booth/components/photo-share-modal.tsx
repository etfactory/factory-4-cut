// 공유 서버 설정, 업로드 URL과 QR 코드를 표시하는 모달
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, Text, TextInput, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import type { PhotoShareConfig } from '@/photo-booth/services/photo-share-service';
import { styles } from '@/photo-booth/styles';

// 사진 공유 설정과 결과 모달
export function PhotoShareModal({
  visible,
  isUploading,
  shareUrl,
  initialConfig,
  onSaveConfig,
  onClose,
}: {
  visible: boolean;
  isUploading: boolean;
  shareUrl: string | null;
  initialConfig: PhotoShareConfig | null;
  onSaveConfig: (config: PhotoShareConfig) => void;
  onClose: () => void;
}) {
  const [baseUrl, setBaseUrl] = useState('');
  const [uploadToken, setUploadToken] = useState('');

  useEffect(() => {
    if (!visible) return;
    setBaseUrl(initialConfig?.baseUrl ?? '');
    setUploadToken(initialConfig?.uploadToken ?? '');
  }, [initialConfig, visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.shareModal}>
          {isUploading ? (
            <View style={styles.shareLoading}>
              <ActivityIndicator size="large" color="#0EA5E9" />
              <Text style={styles.shareModalTitle}>QR 다운로드 준비 중</Text>
              <Text style={styles.shareModalBody}>완성된 사진을 안전하게 업로드하고 있어요.</Text>
            </View>
          ) : shareUrl ? (
            <View style={styles.shareQrContent}>
              <Text style={styles.shareModalTitle}>QR로 사진 받기</Text>
              <Text style={styles.shareModalBody}>
                휴대폰 카메라로 스캔하면 사진을 다운로드할 수 있어요.
              </Text>
              <View style={styles.qrShell}>
                <QRCode value={shareUrl} size={220} backgroundColor="#FFFFFF" color="#082F49" />
              </View>
              <Text selectable style={styles.shareUrl}>
                {shareUrl}
              </Text>
              <Text style={styles.shareExpiry}>
                사진은 Cloudflare의 설정된 보관 기간이 지나면 자동 삭제됩니다.
              </Text>
            </View>
          ) : (
            <View style={styles.shareSetupContent}>
              <Text style={styles.shareModalTitle}>QR 다운로드 최초 설정</Text>
              <Text style={styles.shareModalBody}>
                Worker 배포 주소와 동일하게 설정한 업로드 키를 입력해 주세요. 키는 이 iPad의
                SecureStore에만 저장됩니다.
              </Text>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Worker 주소</Text>
                <TextInput
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                  placeholder="https://factory-four-cut-photo.계정.workers.dev"
                  placeholderTextColor="#94A3B8"
                  value={baseUrl}
                  onChangeText={setBaseUrl}
                  style={styles.input}
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>업로드 키</Text>
                <TextInput
                  autoCapitalize="none"
                  autoCorrect={false}
                  secureTextEntry
                  placeholder="Cloudflare Worker에 설정한 키"
                  placeholderTextColor="#94A3B8"
                  value={uploadToken}
                  onChangeText={setUploadToken}
                  style={styles.input}
                />
              </View>
              <Pressable
                disabled={!baseUrl.trim() || !uploadToken.trim()}
                onPress={() => onSaveConfig({ baseUrl, uploadToken })}
                style={({ pressed }) => [
                  styles.primaryButton,
                  (!baseUrl.trim() || !uploadToken.trim()) && styles.buttonDisabled,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryButtonText}>설정 저장하고 QR 만들기</Text>
              </Pressable>
            </View>
          )}
          <Pressable onPress={onClose} style={styles.shareCloseButton}>
            <Text style={styles.shareCloseText}>닫기</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
