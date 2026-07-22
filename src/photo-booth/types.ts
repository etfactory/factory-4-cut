// 화면 단계, 사진 프레임과 갤러리 항목 등 공용 타입
import type { ImageSourcePropType } from 'react-native';

export type AppStep =
  'home' | 'gallery' | 'settings' | 'capture' | 'select' | 'frame' | 'preview' | 'gallery-detail';
export type PhotoFilter = 'none' | 'bright' | 'warm' | 'mono';

export type FrameSlot = {
  left: `${number}%`;
  top: `${number}%`;
  width: `${number}%`;
  height: `${number}%`;
};

export type PhotoFrame = {
  id: string;
  label: string;
  source: ImageSourcePropType;
  outputWidth: number;
  outputHeight: number;
  slots: readonly FrameSlot[];
};

export type GalleryItem = {
  id: string;
  uri: string;
  createdAt: string;
};
