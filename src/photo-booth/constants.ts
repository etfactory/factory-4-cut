// 촬영 수량, 간격, 정렬 크기와 개발자 정보 등 앱 공용 상수
export const MAX_PHOTOS = 8;
export const MAX_SELECTION = 4;
export const CAPTURE_INTERVAL = 7;
export const SORT_CARD_WIDTH = 138;
export const SORT_CARD_GAP = 12;
export const APP_VERSION = '1.0.0';
export const DEVELOPER_NAME = 'ETFactory';
export const DEVELOPER_GITHUB = '@etfactory';
export const DEVELOPER_GITHUB_URL = 'https://github.com/etfactory';

export const PHOTO_FILTERS = [
  { id: 'none', label: '기본', overlay: 'transparent' },
  { id: 'bright', label: '화사하게', overlay: 'rgba(255, 236, 220, 0.07)' },
  { id: 'warm', label: '따뜻하게', overlay: 'rgba(255, 190, 120, 0.10)' },
  { id: 'mono', label: '흑백', overlay: 'rgba(20, 28, 35, 0.12)' },
] as const;

export { DEFAULT_PHOTO_FRAME, PHOTO_FRAMES } from '@/photo-booth/frame-configs';
