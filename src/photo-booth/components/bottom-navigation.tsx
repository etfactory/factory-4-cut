// 홈, 갤러리와 설정 사이를 이동하는 하단 탭
import { Pressable, Text, View } from 'react-native';

import { styles } from '@/photo-booth/styles';

export type MainTab = 'home' | 'gallery' | 'settings';

// 하단 탭 내비게이션
export function BottomNavigation({
  activeTab,
  bottomInset,
  onChange,
}: {
  activeTab: MainTab;
  bottomInset: number;
  onChange: (tab: MainTab) => void;
}) {
  return (
    <View style={[styles.bottomNavigation, { paddingBottom: Math.max(bottomInset, 8) }]}>
      <TabButton
        label="홈"
        symbol="⌂"
        active={activeTab === 'home'}
        onPress={() => onChange('home')}
      />
      <TabButton
        label="갤러리"
        symbol="▦"
        active={activeTab === 'gallery'}
        onPress={() => onChange('gallery')}
      />
      <TabButton
        label="설정"
        symbol="⚙"
        active={activeTab === 'settings'}
        onPress={() => onChange('settings')}
      />
    </View>
  );
}

// 개별 탭 버튼
function TabButton({
  label,
  symbol,
  active,
  onPress,
}: {
  label: string;
  symbol: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.bottomTab,
        active && styles.bottomTabActive,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.bottomTabIcon, active && styles.bottomTabTextActive]}>{symbol}</Text>
      <Text style={[styles.bottomTabLabel, active && styles.bottomTabTextActive]}>{label}</Text>
    </Pressable>
  );
}
