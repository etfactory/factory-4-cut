// 완성 사진 파일과 갤러리 메타데이터의 저장, 조회와 삭제
import 'expo-sqlite/localStorage/install';

import { Directory, File, Paths } from 'expo-file-system';

import type { GalleryItem } from '@/photo-booth/types';

const GALLERY_KEY = 'factory-four-cut-gallery-v1';

// 갤러리 목록 조회 함수
export function loadGallery(): GalleryItem[] {
  try {
    const stored = localStorage.getItem(GALLERY_KEY);
    return stored ? (JSON.parse(stored) as GalleryItem[]) : [];
  } catch {
    localStorage.removeItem(GALLERY_KEY);
    return [];
  }
}

// 갤러리 목록 저장 함수
export function saveGallery(items: GalleryItem[]) {
  localStorage.setItem(GALLERY_KEY, JSON.stringify(items));
}

// 완성 사진 파일 저장 함수
export function persistCapturedImage(capturedUri: string): GalleryItem {
  const directory = new Directory(Paths.document, 'factory-four-cut-gallery');
  directory.create({ idempotent: true, intermediates: true });
  const id = `${Date.now()}`;
  const destination = new File(directory, `factory-four-cut-${id}.png`);
  new File(capturedUri).copy(destination);
  return {
    id,
    uri: destination.uri,
    createdAt: new Date().toISOString(),
  };
}

// 완성 사진 파일 삭제 함수
export function deleteGalleryImage(item: GalleryItem) {
  const file = new File(item.uri);
  if (file.exists) file.delete();
}
