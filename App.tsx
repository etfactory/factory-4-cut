// 앱 전역 Provider와 상태 표시줄을 구성하는 루트 컴포넌트
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { PhotoBoothApp } from '@/photo-booth/photo-booth-app';
import { styles } from '@/photo-booth/styles';

// 앱 루트 컴포넌트
export default function App() {
  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <PhotoBoothApp />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
