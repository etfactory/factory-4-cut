// 카메라 권한 요청과 기기 설정 이동을 안내하는 화면
import { Text, View } from 'react-native';

import { PrimaryButton, TextButton } from '@/photo-booth/components/controls';
import { styles } from '@/photo-booth/styles';

// 카메라 권한 안내 화면
export function PermissionScreen({
  topInset,
  bottomInset,
  onRequest,
  onHome,
}: {
  topInset: number;
  bottomInset: number;
  onRequest: () => unknown;
  onHome: () => void;
}) {
  return (
    <View
      style={[styles.permission, { paddingTop: topInset + 32, paddingBottom: bottomInset + 32 }]}
    >
      <Text style={styles.permissionEmoji}>📷</Text>
      <Text style={styles.permissionTitle}>카메라 권한이 필요해요</Text>
      <Text style={styles.permissionBody}>자동 촬영을 시작하려면 카메라 접근을 허용해 주세요.</Text>
      <PrimaryButton label="카메라 권한 허용" onPress={onRequest} />
      <TextButton label="홈으로 돌아가기" onPress={onHome} />
    </View>
  );
}
