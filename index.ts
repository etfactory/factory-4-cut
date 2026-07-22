// Expo Go와 네이티브 빌드에서 공통으로 사용하는 앱 진입점
import { registerRootComponent } from 'expo';

import App from './App';

// AppRegistry 등록과 네이티브 초기 설정
registerRootComponent(App);
