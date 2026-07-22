// PNG 분석 결과를 확인하고 이름과 슬롯 위치를 조정하는 프레임 등록 모달
import { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import type { FrameImportCandidate } from '@/photo-booth/services/frame-service';
import type { FrameSlot } from '@/photo-booth/types';

const colors = ['#ED3D63', '#111111', '#8F8A84', '#E99A42'];
const keys = ['left', 'top', 'width', 'height'] as const;

// 사용자 프레임 등록 모달
export function FrameImportModal({
  candidate,
  onClose,
  onSave,
}: {
  candidate: FrameImportCandidate | null;
  onClose: () => void;
  onSave: (value: FrameImportCandidate, label: string) => void;
}) {
  const [label, setLabel] = useState('');
  const [slots, setSlots] = useState<FrameSlot[]>([]);
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  useEffect(() => {
    if (candidate) {
      setLabel(candidate.suggestedLabel);
      setSlots(candidate.slots);
    }
  }, [candidate]);
  if (!candidate) return null;
  const modalHeight = Math.max(360, Math.min(720, screenHeight - 56));
  const maxPreviewHeight = Math.max(180, modalHeight - 230);
  const maxPreviewWidth = Math.max(180, Math.min(380, screenWidth * 0.42));
  const frameRatio = candidate.outputWidth / candidate.outputHeight;
  const previewWidth = Math.min(maxPreviewWidth, maxPreviewHeight * frameRatio);
  const previewHeight = previewWidth / frameRatio;
  // 슬롯 좌표 입력값 변경
  const change = (index: number, key: keyof FrameSlot, text: string) => {
    const value = Math.max(0, Math.min(100, Number(text) || 0));
    setSlots((current) =>
      current.map((slot, i) => (i === index ? { ...slot, [key]: `${value}%` } : slot)),
    );
  };
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <View style={[s.modal, { height: modalHeight }]}>
          <View style={s.header}>
            <View style={s.headerCopy}>
              <Text style={s.eyebrow}>PNG FRAME</Text>
              <Text style={s.title}>구멍 위치를 확인해 주세요</Text>
              <Text style={s.body}>
                자동 검출 결과가 어긋나면 오른쪽의 % 값을 수정할 수 있어요.
              </Text>
            </View>
            <Pressable onPress={onClose} style={s.close}>
              <Text style={s.closeText}>×</Text>
            </Pressable>
          </View>
          <View style={[s.content, { flex: 1, minHeight: 0 }]}>
            <View style={[s.preview, { width: previewWidth, height: previewHeight }]}>
              {slots.map((slot, i) => (
                <View key={i} style={[s.slot, slot, { backgroundColor: colors[i] }]}>
                  <Text style={s.slotText}>{i + 1}</Text>
                </View>
              ))}
              <Image
                source={{ uri: candidate.sourceUri }}
                resizeMode="stretch"
                style={StyleSheet.absoluteFill}
              />
            </View>
            <ScrollView
              style={s.editor}
              contentContainerStyle={s.editorContent}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={s.fieldLabel}>프레임 이름</Text>
              <TextInput value={label} onChangeText={setLabel} style={s.nameInput} />
              {slots.map((slot, i) => (
                <View key={i} style={s.slotEditor}>
                  <Text style={[s.slotTitle, { color: colors[i] }]}>구멍 {i + 1}</Text>
                  <View style={s.fieldGrid}>
                    {keys.map((key) => (
                      <View key={key} style={s.field}>
                        <Text style={s.fieldLabel}>{key}</Text>
                        <View style={s.numberRow}>
                          <TextInput
                            value={slot[key].replace('%', '')}
                            onChangeText={(text) => change(i, key, text)}
                            keyboardType="decimal-pad"
                            style={s.numberInput}
                          />
                          <Text style={s.percent}>%</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
          <View style={s.actions}>
            <Pressable onPress={onClose} style={s.secondary}>
              <Text style={s.secondaryText}>취소</Text>
            </Pressable>
            <Pressable onPress={() => onSave({ ...candidate, slots }, label)} style={s.primary}>
              <Text style={s.primaryText}>프레임 저장</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const baseS = StyleSheet.create({
  headerCopy: { flex: 1, minWidth: 0 },
  backdrop: {
    flex: 1,
    padding: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(2,20,31,.68)',
  },
  modal: {
    width: 900,
    maxWidth: '96%',
    maxHeight: '94%',
    padding: 26,
    gap: 20,
    borderRadius: 28,
    backgroundColor: '#FFF',
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', gap: 20 },
  eyebrow: { color: '#0284C7', fontSize: 12, fontWeight: '900', letterSpacing: 1.4 },
  title: { color: '#0F172A', fontSize: 24, fontWeight: '900', marginTop: 5 },
  body: { color: '#64748B', fontSize: 13, marginTop: 6 },
  close: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 21,
    backgroundColor: '#F1F5F9',
  },
  closeText: { color: '#475569', fontSize: 28 },
  content: { minHeight: 390, flexDirection: 'row', justifyContent: 'center', gap: 28 },
  preview: { overflow: 'hidden', alignSelf: 'center', backgroundColor: '#E2E8F0' },
  slot: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  slotText: { color: '#FFF', fontSize: 20, fontWeight: '900' },
  editor: { flex: 1 },
  editorContent: { gap: 12, paddingBottom: 8 },
  nameInput: {
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    color: '#0F172A',
  },
  slotEditor: { gap: 7 },
  slotTitle: { fontSize: 14, fontWeight: '900' },
  fieldGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  field: { width: '48%', gap: 4 },
  fieldLabel: { color: '#64748B', fontSize: 11, fontWeight: '700' },
  numberRow: {
    height: 38,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#D7EEF5',
  },
  numberInput: { flex: 1, height: '100%', paddingHorizontal: 9, color: '#0F172A' },
  percent: { color: '#94A3B8', paddingRight: 8 },
  actions: { flexDirection: 'row', alignSelf: 'flex-end', gap: 10 },
  secondary: {
    minWidth: 110,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  secondaryText: { color: '#0369A1', fontWeight: '800' },
  primary: {
    minWidth: 150,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: '#0EA5E9',
  },
  primaryText: { color: '#FFF', fontWeight: '900' },
});

const s = {
  ...baseS,
  ...StyleSheet.create({
    backdrop: {
      flex: 1,
      padding: 28,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(0,0,0,.72)',
    },
    modal: {
      width: 900,
      maxWidth: '96%',
      maxHeight: '94%',
      padding: 26,
      gap: 20,
      borderRadius: 5,
      backgroundColor: '#FFFFFF',
    },
    eyebrow: { color: '#ED3D63', fontSize: 11, fontWeight: '900', letterSpacing: 1.8 },
    title: { color: '#111111', fontSize: 24, fontWeight: '900', marginTop: 5, letterSpacing: -0.7 },
    close: {
      width: 42,
      height: 42,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 3,
      backgroundColor: '#ECE9E4',
    },
    preview: {
      overflow: 'hidden',
      alignSelf: 'center',
      backgroundColor: '#E3E0DB',
      borderWidth: 1,
      borderColor: '#C9C5BF',
    },
    nameInput: {
      height: 44,
      paddingHorizontal: 12,
      borderRadius: 3,
      borderWidth: 1,
      borderColor: '#AAA59E',
      color: '#111111',
    },
    numberRow: {
      height: 38,
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 3,
      borderWidth: 1,
      borderColor: '#C9C5BF',
    },
    secondary: {
      minWidth: 110,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 3,
      borderWidth: 1,
      borderColor: '#AAA59E',
    },
    secondaryText: { color: '#222222', fontWeight: '900' },
    primary: {
      minWidth: 150,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 3,
      backgroundColor: '#ED3D63',
    },
  }),
};
