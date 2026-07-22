// 공유 서버 설정 보관과 완성 사진 업로드
import { File } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';
import { fetch } from 'expo/fetch';

export type PhotoShareConfig = {
  baseUrl: string;
  uploadToken: string;
};

const BASE_URL_KEY = 'factory-four-cut-photo-share-url-v1';
const UPLOAD_TOKEN_KEY = 'factory-four-cut-photo-share-token-v1';

// 공유 서버 설정 조회 함수
export async function loadPhotoShareConfig(): Promise<PhotoShareConfig | null> {
  const [baseUrl, uploadToken] = await Promise.all([
    SecureStore.getItemAsync(BASE_URL_KEY),
    SecureStore.getItemAsync(UPLOAD_TOKEN_KEY),
  ]);
  return baseUrl && uploadToken ? { baseUrl, uploadToken } : null;
}

// 공유 서버 설정 저장 함수
export async function savePhotoShareConfig(config: PhotoShareConfig) {
  const normalized = normalizeBaseUrl(config.baseUrl);
  await Promise.all([
    SecureStore.setItemAsync(BASE_URL_KEY, normalized),
    SecureStore.setItemAsync(UPLOAD_TOKEN_KEY, config.uploadToken.trim()),
  ]);
  return { baseUrl: normalized, uploadToken: config.uploadToken.trim() };
}

// 공유 사진 업로드 함수
export async function uploadSharedPhoto(uri: string, config: PhotoShareConfig) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const bytes = await new File(uri).bytes();
    const response = await fetch(`${normalizeBaseUrl(config.baseUrl)}/api/photos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'image/png',
        'X-Upload-Token': config.uploadToken,
      },
      body: bytes.buffer,
      signal: controller.signal,
    });
    const body = (await response.json()) as { shareUrl?: string; message?: string };
    if (!response.ok || !body.shareUrl)
      throw new Error(body.message ?? `업로드 오류 (${response.status})`);
    return body.shareUrl;
  } finally {
    clearTimeout(timeout);
  }
}

// Worker 주소 정규화와 HTTPS 검증 함수
function normalizeBaseUrl(value: string) {
  const normalized = value.trim().replace(/\/+$/, '');
  if (!/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(normalized))
    throw new Error('https://로 시작하는 Worker 주소를 입력해 주세요.');
  return normalized;
}
