// 개발자 모드, 사용자 프레임, 앱 버전과 개발자 정보 설정 화면
import { Alert, Linking, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { Image } from 'expo-image';

import {
  APP_VERSION,
  DEVELOPER_GITHUB,
  DEVELOPER_GITHUB_URL,
  DEVELOPER_NAME,
} from '@/photo-booth/constants';
import { styles } from '@/photo-booth/styles';
import type { PhotoFrame } from '@/photo-booth/types';

type Props = {
  developerMode: boolean;
  frames: readonly PhotoFrame[];
  customFrameIds: ReadonlySet<string>;
  bottomInset: number;
  onDeveloperModeChange: (enabled: boolean) => void;
  onAddFrame: () => void;
  onDeleteFrame: (frame: PhotoFrame) => void;
};

// 앱 설정 화면
export function SettingsScreen({
  developerMode,
  frames,
  customFrameIds,
  bottomInset,
  onDeveloperModeChange,
  onAddFrame,
  onDeleteFrame,
}: Props) {
  // 개발자 GitHub 열기
  const openGitHub = async () => {
    try {
      await Linking.openURL(DEVELOPER_GITHUB_URL);
    } catch {
      Alert.alert('GitHub를 열지 못했어요', DEVELOPER_GITHUB_URL);
    }
  };
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[styles.settingsContent, { paddingBottom: bottomInset + 28 }]}
    >
      <View>
        <Text style={styles.eyebrow}>SETTINGS</Text>
        <Text style={styles.title}>설정</Text>
        <Text style={styles.body}>앱 정보와 테스트용 개발자 모드를 관리해요.</Text>
      </View>
      <View style={styles.settingsCard}>
        <SettingRow label="앱 버전" value={APP_VERSION} />
        <SettingRow label="개발자" value={DEVELOPER_NAME} />
        <View style={styles.settingsRow}>
          <Text style={styles.settingsLabel}>개발자 GitHub</Text>
          <Pressable
            accessibilityRole="link"
            onPress={() => void openGitHub()}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Text style={styles.settingsLink}>{DEVELOPER_GITHUB} ↗</Text>
          </Pressable>
        </View>
      </View>
      <View style={styles.settingsCard}>
        <View style={styles.settingsToggleRow}>
          <View style={styles.settingsToggleCopy}>
            <Text style={styles.settingsTitle}>개발자 모드</Text>
            <Text style={styles.settingsDescription}>
              홈의 촬영 시작을 사진 보관함에서 8장 선택으로 바꿉니다.
            </Text>
          </View>
          <Switch
            accessibilityLabel="개발자 모드"
            value={developerMode}
            onValueChange={onDeveloperModeChange}
            trackColor={{ false: '#CBD5E1', true: '#7DD3FC' }}
            thumbColor={developerMode ? '#0284C7' : '#F8FAFC'}
          />
        </View>
      </View>
      {developerMode && (
        <View style={styles.frameManager}>
          <View style={styles.frameManagerHeader}>
            <View>
              <Text style={styles.settingsTitle}>사진 프레임 관리</Text>
              <Text style={styles.settingsDescription}>
                프레임 {frames.length}개 · 추가한 프레임은 삭제할 수 있어요.
              </Text>
            </View>
            <Pressable
              onPress={onAddFrame}
              style={({ pressed }) => [styles.settingsFrameButton, pressed && styles.pressed]}
            >
              <Text style={styles.settingsFrameButtonText}>PNG 추가</Text>
            </Pressable>
          </View>
          <View style={styles.frameManagerGrid}>
            {frames.map((frame) => {
              const custom = customFrameIds.has(frame.id);
              return (
                <View key={frame.id} style={styles.frameManagerCard}>
                  <View style={styles.frameThumbShell}>
                    <Image source={frame.source} style={styles.frameThumb} contentFit="contain" />
                  </View>
                  <View style={styles.frameManagerMeta}>
                    <Text numberOfLines={1} style={styles.frameManagerTitle}>
                      {frame.label}
                    </Text>
                    <Text style={styles.frameManagerSize}>
                      {frame.outputWidth} × {frame.outputHeight}
                    </Text>
                  </View>
                  {custom ? (
                    <Pressable
                      accessibilityLabel={`${frame.label} 프레임 삭제`}
                      onPress={() => onDeleteFrame(frame)}
                      style={({ pressed }) => [styles.frameDeleteButton, pressed && styles.pressed]}
                    >
                      <Text style={styles.frameDeleteText}>삭제</Text>
                    </Pressable>
                  ) : (
                    <View style={styles.frameBuiltInBadge}>
                      <Text style={styles.frameBuiltInText}>기본</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

// 설정 라벨과 값을 표시하는 행
function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.settingsRow}>
      <Text style={styles.settingsLabel}>{label}</Text>
      <Text selectable style={styles.settingsValue}>
        {value}
      </Text>
    </View>
  );
}
