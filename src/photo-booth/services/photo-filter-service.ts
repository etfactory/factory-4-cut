// Skia 색상 행렬과 블러를 이용한 사진 필터 처리
import { File, Paths } from 'expo-file-system';
import { ImageFormat, Skia, TileMode } from '@shopify/react-native-skia';

import type { PhotoFilter } from '@/photo-booth/types';

type ColorMatrixRow = readonly [number, number, number, number, number];

// 채널별 행을 Skia용 단일 행렬로 변환하는 함수
function colorMatrix(...rows: ColorMatrixRow[]) {
  return rows.flat();
}

const FILTER_MATRICES: Record<PhotoFilter, number[]> = {
  none: colorMatrix([1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 0]),
  bright: colorMatrix(
    [1.08, 0.02, 0.01, 0, 7],
    [0.01, 1.07, 0.01, 0, 7],
    [0.01, 0.02, 1.05, 0, 5],
    [0, 0, 0, 1, 0],
  ),
  warm: colorMatrix(
    [1.09, 0.02, 0, 0, 6],
    [0.01, 1.03, 0, 0, 2],
    [0, 0, 0.93, 0, 0],
    [0, 0, 0, 1, 0],
  ),
  mono: colorMatrix(
    [0.24, 0.62, 0.14, 0, 4],
    [0.24, 0.62, 0.14, 0, 4],
    [0.24, 0.62, 0.14, 0, 4],
    [0, 0, 0, 1, 0],
  ),
};

// 사진 필터 적용 함수
export async function applyPhotoFilter(uri: string, filter: PhotoFilter) {
  const source = new File(uri);
  const data = Skia.Data.fromBytes(await source.bytes());
  const image = Skia.Image.MakeImageFromEncoded(data);
  if (!image) throw new Error('사진을 불러오지 못했습니다.');

  const surface = Skia.Surface.MakeOffscreen(image.width(), image.height());
  if (!surface) throw new Error('필터 화면을 만들지 못했습니다.');

  const colorFilter = Skia.ColorFilter.MakeMatrix(FILTER_MATRICES[filter]);
  const detailPaint = Skia.Paint();
  detailPaint.setColorFilter(colorFilter);
  surface.getCanvas().drawImage(image, 0, 0, detailPaint);

  const softeningPaint = Skia.Paint();
  softeningPaint.setColorFilter(colorFilter);
  softeningPaint.setImageFilter(Skia.ImageFilter.MakeBlur(4.2, 4.2, TileMode.Clamp));
  softeningPaint.setAlphaf(0.14);
  surface.getCanvas().drawImage(image, 0, 0, softeningPaint);
  surface.flush();

  const filteredImage = surface.makeImageSnapshot();
  const destination = new File(
    Paths.cache,
    `factory-four-cut-filter-${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`,
  );
  destination.create({ overwrite: true });
  destination.write(filteredImage.encodeToBytes(ImageFormat.JPEG, 94));
  return destination.uri;
}
