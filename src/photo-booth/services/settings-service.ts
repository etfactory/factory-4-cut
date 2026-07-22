// 개발자 모드 활성 상태의 로컬 저장 관리
import 'expo-sqlite/localStorage/install';

const DEVELOPER_MODE_KEY = 'factory-four-cut-developer-mode-v1';

// 개발자 모드 조회 함수
export function loadDeveloperMode() {
  return localStorage.getItem(DEVELOPER_MODE_KEY) === 'true';
}

// 개발자 모드 저장 함수
export function saveDeveloperMode(enabled: boolean) {
  localStorage.setItem(DEVELOPER_MODE_KEY, String(enabled));
}
