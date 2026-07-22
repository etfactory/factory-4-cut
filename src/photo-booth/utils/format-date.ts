// ISO 날짜 문자열의 한국어 갤러리 표기 변환
// 갤러리 날짜 변환 함수
export function formatDate(value: string) {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}
