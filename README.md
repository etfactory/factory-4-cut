# 공장네컷

아이패드에서 사용할 수 있는 Expo 기반 셀프 포토부스 앱입니다. 사진 8장을 연속으로 촬영하고, 원하는 4장을 골라 순서를 정한 뒤 프레임과 합성해 저장할 수 있습니다.

사진은 기기 내부에 보관되며, 선택 사항인 Cloudflare Worker를 구성하면 QR 코드와 URL로 완성 사진을 공유할 수 있습니다.

## 주요 기능

- 전면·후면 카메라 전환과 연속 촬영
- 기본, 화사하게, 따뜻하게, 흑백 필터
- 촬영한 8장 중 4장 선택
- 드래그를 이용한 사진 순서 변경
- 기본 프레임 및 사용자 PNG 프레임 지원
- 완성 사진 갤러리와 사진 앱 저장
- Cloudflare Worker와 R2를 이용한 QR 공유
- 사진 보관함 이미지로 전체 흐름을 확인하는 개발자 모드

## 기술 구성

- Expo SDK 54
- React 19.1 / React Native 0.81
- TypeScript
- Expo Camera, FileSystem, MediaLibrary, SecureStore, SQLite
- React Native Skia
- Cloudflare Workers / R2

## 실행 환경

- Node.js 20.19 이상
- npm
- 카메라 사용이 가능한 iOS 또는 Android 기기

카메라와 사진 보관함 기능이 중심인 프로젝트이므로 실제 기기에서 확인하는 것을 권장합니다. 화면은 가로 방향과 태블릿 사용을 기준으로 구성되어 있습니다.

## 시작하기

저장소를 받은 뒤 의존성을 설치합니다.

```sh
npm install
```

Expo 개발 서버를 실행합니다.

```sh
npm start
```

플랫폼을 지정해서 실행할 수도 있습니다.

```sh
npm run ios
npm run android
```

## 사용 흐름

1. 카메라 권한을 허용합니다.
2. 필터와 카메라 방향을 선택합니다.
3. 일정 간격으로 사진 8장을 촬영합니다.
4. 사용할 사진 4장을 선택합니다.
5. 드래그로 출력 순서를 정합니다.
6. 사진 프레임을 선택합니다.
7. 완성 결과를 갤러리 또는 기기 사진 앱에 저장합니다.

설정에서 개발자 모드를 켜면 카메라 촬영 대신 사진 보관함에서 테스트 이미지 8장을 선택할 수 있습니다.

## 사용자 프레임

설정 화면에서 PNG 프레임을 추가할 수 있습니다. 앱은 PNG의 투명 영역을 분석해 사진이 들어갈 슬롯 4개를 자동으로 찾습니다.

프레임 제작 시 다음 조건을 권장합니다.

- PNG 형식
- 서로 분리된 투명 영역 4개
- 투명 영역 외에는 불투명한 디자인
- 기본 프레임과 같은 `1080 × 1920` 크기

기본 프레임은 [`assets/frames`](./assets/frames), 프레임 크기와 슬롯 좌표는 [`src/photo-booth/frame-configs.ts`](./src/photo-booth/frame-configs.ts)에서 관리합니다.

## 사진 공유 Worker

사진 공유는 선택 기능입니다. 사용하지 않으면 앱의 촬영, 합성, 갤러리와 사진 앱 저장 기능에는 영향을 주지 않습니다.

### 1. R2 버킷 준비

Cloudflare에서 R2 버킷을 만든 뒤 [`wrangler.jsonc`](./wrangler.jsonc)의 `bucket_name`과 일치시킵니다. 기본값은 `factory-four-cut-photos`입니다.

Worker 이름과 버킷 이름은 Cloudflare 계정에서 사용할 수 있는 고유한 값으로 변경할 수 있습니다.

### 2. 업로드 토큰 등록

```sh
npm run worker:secret
```

프롬프트에 충분히 긴 임의의 토큰을 입력합니다. 이 값은 앱 설정 화면에도 동일하게 입력해야 합니다.

### 3. 로컬 실행 또는 배포

```sh
npm run worker:dev
npm run worker:deploy
```

배포가 끝나면 앱 설정 화면에 Worker의 HTTPS 주소와 업로드 토큰을 입력합니다. 설정 값은 기기의 SecureStore에 저장됩니다.

> Worker는 사진을 자동으로 삭제하지 않습니다. 공개 운영 시 Cloudflare R2의 객체 수명 주기 규칙을 설정해 오래된 사진이 자동으로 삭제되도록 구성하세요.

`.dev.vars`, 업로드 토큰과 Cloudflare 계정 정보는 저장소에 커밋하지 마세요.

## 프로젝트 구조

```text
.
├── App.tsx                         # 앱 전역 Provider와 루트 화면
├── app.json                       # Expo 앱과 권한 설정
├── assets/                        # 아이콘과 사진 프레임
├── src/photo-booth/
│   ├── components/                # 공통 버튼, 헤더와 모달
│   ├── screens/                   # 촬영 단계별 화면
│   ├── services/                  # 프레임, 갤러리, 필터와 공유 처리
│   ├── photo-booth-app.tsx        # 전체 상태와 화면 흐름
│   ├── frame-configs.ts           # 기본 프레임과 슬롯 좌표
│   ├── styles.ts                  # 앱 공통 스타일
│   └── types.ts                   # 공용 타입
├── worker/index.ts                # 사진 공유 Cloudflare Worker
└── wrangler.jsonc                 # Worker와 R2 연결 설정
```

## 개발 명령어

```sh
npm run format          # Prettier로 코드 정리
npm run format:check    # 코드 형식 검사
npx tsc --noEmit        # 앱 TypeScript 검사
npx tsc --noEmit -p worker/tsconfig.json  # Worker TypeScript 검사
```

## 데이터와 보안

- 갤러리 사진과 사용자 프레임은 앱의 기기 저장 공간에 보관됩니다.
- 공유 서버 주소와 업로드 토큰은 SecureStore에 보관됩니다.
- 공유 사진 URL은 임의 ID를 사용하지만, URL을 아는 사람은 사진을 열 수 있습니다.
- Worker 업로드는 토큰으로 제한되지만 사용자 계정이나 다운로드 인증 기능은 포함하지 않습니다.
- 공개 서비스로 운영하기 전 저장 기간, 접근 정책과 개인정보 안내를 별도로 검토하세요.

## 라이선스

이 프로젝트는 [MIT License](./LICENSE)로 배포됩니다.
