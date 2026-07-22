// 사용자 PNG 프레임의 투명 슬롯 분석과 기기 저장 관리
import 'expo-sqlite/localStorage/install';

import { AlphaType, ColorType, Skia } from '@shopify/react-native-skia';
import { Directory, File, Paths } from 'expo-file-system';

import type { FrameSlot, PhotoFrame } from '@/photo-booth/types';

const CUSTOM_FRAMES_KEY = 'factory-four-cut-custom-frames-v1';
const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
const SAMPLE_MAX_EDGE = 360;

type StoredFrame = Omit<PhotoFrame, 'source'> & { uri: string; slots: FrameSlot[] };

export type FrameImportCandidate = {
  sourceUri: string;
  suggestedLabel: string;
  outputWidth: number;
  outputHeight: number;
  slots: FrameSlot[];
};

// 사용자 프레임 목록 조회 함수
export function loadCustomFrames(): PhotoFrame[] {
  try {
    const raw = localStorage.getItem(CUSTOM_FRAMES_KEY);
    const frames = raw ? (JSON.parse(raw) as StoredFrame[]) : [];
    return frames
      .filter((frame) => new File(frame.uri).exists)
      .map(({ uri, ...frame }) => ({ ...frame, source: { uri } }));
  } catch {
    localStorage.removeItem(CUSTOM_FRAMES_KEY);
    return [];
  }
}

// 사용자 프레임 파일과 정보 저장 함수
export function persistCustomFrame(candidate: FrameImportCandidate, label: string): PhotoFrame {
  const directory = new Directory(Paths.document, 'factory-four-cut-frames');
  directory.create({ idempotent: true, intermediates: true });
  const id = `custom-${Date.now()}`;
  const destination = new File(directory, `${id}.png`);
  new File(candidate.sourceUri).copy(destination);
  const stored: StoredFrame = {
    id,
    label: label.trim() || candidate.suggestedLabel,
    uri: destination.uri,
    outputWidth: candidate.outputWidth,
    outputHeight: candidate.outputHeight,
    slots: candidate.slots,
  };
  const current = loadStoredFrames();
  localStorage.setItem(CUSTOM_FRAMES_KEY, JSON.stringify([...current, stored]));
  return { ...stored, source: { uri: stored.uri } };
}

// 사용자 프레임 삭제 함수
export function deleteCustomFrame(frameId: string) {
  const current = loadStoredFrames();
  const target = current.find((frame) => frame.id === frameId);
  if (!target) return;
  const file = new File(target.uri);
  if (file.exists) file.delete();
  localStorage.setItem(
    CUSTOM_FRAMES_KEY,
    JSON.stringify(current.filter((frame) => frame.id !== frameId)),
  );
}

// PNG 크기와 투명 슬롯 분석 함수
export async function analyzePngFrame(uri: string, name: string): Promise<FrameImportCandidate> {
  const bytes = await new File(uri).bytes();
  if (!PNG_SIGNATURE.every((byte, index) => bytes[index] === byte))
    throw new Error('PNG 파일만 추가할 수 있어요.');
  const image = Skia.Image.MakeImageFromEncoded(Skia.Data.fromBytes(bytes));
  if (!image) throw new Error('PNG 이미지를 읽을 수 없어요.');
  const { width, height } = image.getImageInfo();
  const scale = Math.min(1, SAMPLE_MAX_EDGE / Math.max(width, height));
  const sampleWidth = Math.max(1, Math.round(width * scale));
  const sampleHeight = Math.max(1, Math.round(height * scale));
  const surface = Skia.Surface.MakeOffscreen(sampleWidth, sampleHeight);
  if (!surface) throw new Error('프레임 분석 화면을 만들 수 없어요.');
  const canvas = surface.getCanvas();
  canvas.clear(Skia.Color('transparent'));
  canvas.drawImageRect(
    image,
    Skia.XYWHRect(0, 0, width, height),
    Skia.XYWHRect(0, 0, sampleWidth, sampleHeight),
    Skia.Paint(),
  );
  surface.flush();
  const pixels = canvas.readPixels(0, 0, {
    width: sampleWidth,
    height: sampleHeight,
    colorType: ColorType.RGBA_8888,
    alphaType: AlphaType.Unpremul,
  });
  if (!pixels || !(pixels instanceof Uint8Array)) throw new Error('PNG 투명도를 분석할 수 없어요.');
  const slots = detectTransparentSlots(pixels, sampleWidth, sampleHeight);
  if (slots.length < 4)
    throw new Error(
      `사진 구멍을 ${slots.length}개만 찾았어요. 투명한 구멍 4개가 있는 PNG인지 확인해 주세요.`,
    );
  return {
    sourceUri: uri,
    suggestedLabel: name.replace(/\.png$/i, '') || '사용자 프레임',
    outputWidth: width,
    outputHeight: height,
    slots: slots.slice(0, 4),
  };
}

// 저장된 프레임 원본 정보 조회 함수
function loadStoredFrames(): StoredFrame[] {
  try {
    const raw = localStorage.getItem(CUSTOM_FRAMES_KEY);
    return raw ? (JSON.parse(raw) as StoredFrame[]) : [];
  } catch {
    return [];
  }
}

// 연결된 투명 영역에서 사진 슬롯을 찾는 함수
function detectTransparentSlots(pixels: Uint8Array, width: number, height: number): FrameSlot[] {
  const visited = new Uint8Array(width * height);
  const components: Array<{
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    area: number;
  }> = [];
  const minArea = width * height * 0.012;
  // 구멍 외 반투명 요소가 없는 프레임을 전제로 한 슬롯 탐색
  // 안티앨리어싱 경계까지 포함해 사진과 프레임 사이 유격 제거
  // 투명 픽셀 판별 함수
  const transparent = (index: number) => pixels[index * 4 + 3] < 255;
  for (let start = 0; start < width * height; start += 1) {
    if (visited[start] || !transparent(start)) continue;
    const stack = [start];
    visited[start] = 1;
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    let area = 0;
    let touchesEdge = false;
    while (stack.length) {
      const index = stack.pop()!;
      const x = index % width;
      const y = Math.floor(index / width);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
      area += 1;
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) touchesEdge = true;
      const neighbors = [index - 1, index + 1, index - width, index + width];
      for (const next of neighbors) {
        if (next < 0 || next >= width * height || visited[next]) continue;
        const nx = next % width;
        if (Math.abs(nx - x) > 1 || !transparent(next)) continue;
        visited[next] = 1;
        stack.push(next);
      }
    }
    const boxArea = (maxX - minX + 1) * (maxY - minY + 1);
    if (!touchesEdge && area >= minArea && area / boxArea >= 0.55)
      components.push({ minX, minY, maxX, maxY, area });
  }
  return components
    .sort((a, b) => b.area - a.area)
    .slice(0, 4)
    .sort((a, b) => a.minY - b.minY || a.minX - b.minX)
    .map((box) => ({
      left: percent(box.minX / width),
      top: percent(box.minY / height),
      width: percent((box.maxX - box.minX + 1) / width),
      height: percent((box.maxY - box.minY + 1) / height),
    }));
}

// 좌표 비율을 백분율 문자열로 변환하는 함수
function percent(value: number): `${number}%` {
  return `${Math.round(value * 10000) / 100}%`;
}
