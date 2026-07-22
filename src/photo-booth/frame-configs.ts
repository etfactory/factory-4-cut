// 기본 사진 프레임의 이미지, 출력 크기와 사진 슬롯 좌표 설정
import type { PhotoFrame } from '@/photo-booth/types';

export const FRAME_OUTPUT_WIDTH = 1080;
export const FRAME_OUTPUT_HEIGHT = 1920;

// assets/frames 이미지와 투명 구멍 좌표 등록 영역
// 슬롯 좌표 기준: 프레임 전체 크기에 대한 left/top/width/height 백분율
export const BUILT_IN_PHOTO_FRAMES: readonly PhotoFrame[] = [
  {
    id: 'factory-four-cut-default',
    label: '공장네컷 기본',
    source: require('../../assets/frames/공장네컷.png'),
    outputWidth: FRAME_OUTPUT_WIDTH,
    outputHeight: FRAME_OUTPUT_HEIGHT,
    slots: [
      { left: '5.46%', top: '2.86%', width: '43.15%', height: '35.94%' },
      { left: '51.39%', top: '2.86%', width: '43.15%', height: '35.94%' },
      { left: '5.46%', top: '40.31%', width: '43.15%', height: '35.94%' },
      { left: '51.39%', top: '40.31%', width: '43.15%', height: '35.94%' },
    ],
  },
];

export const PHOTO_FRAMES = BUILT_IN_PHOTO_FRAMES;
export const DEFAULT_PHOTO_FRAME = BUILT_IN_PHOTO_FRAMES[0];
