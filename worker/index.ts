// 사진 업로드, R2 저장, 공유와 다운로드를 제공하는 Cloudflare Worker
// 비밀 토큰으로 업로드를 보호하고 임의 ID로 공유 사진을 조회
interface Env {
  PHOTOS: R2Bucket;
  UPLOAD_TOKEN: string;
}

const MAX_FILE_SIZE = 15 * 1024 * 1024;
const PHOTO_ID_PATTERN = /^[a-f0-9]{32}$/;

export default {
  // 요청 경로와 HTTP 메서드별 응답 분기
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') return corsResponse();
    if (request.method === 'GET' && url.pathname === '/') {
      return json({ service: 'factory-four-cut-photo', status: 'ok' });
    }
    if (request.method === 'POST' && url.pathname === '/api/photos') {
      return uploadPhoto(request, env, url.origin);
    }

    const pageId = matchPhotoId(url.pathname, '/p/');
    if (request.method === 'GET' && pageId) return photoPage(pageId, env);

    const imageId = matchPhotoId(url.pathname, '/image/');
    if (request.method === 'GET' && imageId) return photoFile(imageId, env, false);

    const downloadId = matchPhotoId(url.pathname, '/download/');
    if (request.method === 'GET' && downloadId) return photoFile(downloadId, env, true);

    return json({ message: 'Not found' }, 404);
  },
} satisfies ExportedHandler<Env>;

// 업로드 검증과 R2 저장 함수
async function uploadPhoto(request: Request, env: Env, origin: string) {
  if (!env.UPLOAD_TOKEN || request.headers.get('X-Upload-Token') !== env.UPLOAD_TOKEN) {
    return json({ message: 'Unauthorized' }, 401);
  }
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'image/png') {
    return json({ message: 'PNG 파일만 업로드할 수 있습니다.' }, 415);
  }

  const contentLength = Number(request.headers.get('Content-Length') ?? 0);
  if (contentLength > MAX_FILE_SIZE)
    return json({ message: '파일 크기는 15MB 이하여야 합니다.' }, 413);

  const bytes = await request.arrayBuffer();
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_FILE_SIZE) {
    return json({ message: '파일 크기는 15MB 이하여야 합니다.' }, 413);
  }

  const id = crypto.randomUUID().replaceAll('-', '');
  await env.PHOTOS.put(photoKey(id), bytes, {
    httpMetadata: { contentType: 'image/png' },
    customMetadata: { createdAt: new Date().toISOString() },
  });

  return json({ id, shareUrl: `${origin}/p/${id}` }, 201);
}

// 공유 사진 HTML 응답 함수
async function photoPage(id: string, env: Env) {
  const object = await env.PHOTOS.head(photoKey(id));
  if (!object) return expiredPage();

  return new Response(
    `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>공장네컷</title>
    <style>
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 24px;
        background: #f3fafd;
        color: #0f172a;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      .card {
        width: min(100%, 480px);
        padding: 24px;
        border: 1px solid #d7eef5;
        border-radius: 28px;
        background: #fff;
        text-align: center;
        box-shadow: 0 18px 45px rgba(15, 23, 42, 0.12);
      }
      h1 { margin: 0 0 8px; color: #075985; font-size: 26px; }
      p { margin: 0 0 20px; color: #64748b; }
      .photo {
        display: block;
        width: 100%;
        max-height: 65vh;
        object-fit: contain;
        border-radius: 18px;
        background: #e0f2fe;
      }
      .button {
        display: block;
        margin-top: 20px;
        padding: 16px;
        border-radius: 15px;
        background: #0ea5e9;
        color: #fff;
        font-weight: 800;
        text-decoration: none;
      }
      .note { margin-top: 14px; font-size: 12px; color: #94a3b8; }
    </style>
  </head>
  <body>
    <main class="card">
      <h1>공장네컷</h1>
      <p>오늘의 네컷을 저장해 보세요.</p>
      <img class="photo" src="/image/${id}" alt="완성된 네컷 사진">
      <a class="button" href="/download/${id}">사진 다운로드</a>
      <div class="note">사진은 일정 시간이 지나면 자동으로 삭제됩니다.</div>
    </main>
  </body>
</html>`,
    { headers: htmlHeaders() },
  );
}

// 사진 표시 또는 다운로드 응답 함수
async function photoFile(id: string, env: Env, download: boolean) {
  const object = await env.PHOTOS.get(photoKey(id));
  if (!object) return json({ message: '사진이 만료되었거나 존재하지 않습니다.' }, 404);

  return new Response(object.body, {
    headers: {
      'Content-Type': 'image/png',
      'Content-Length': String(object.size),
      'Cache-Control': 'private, no-store',
      ...(download
        ? { 'Content-Disposition': `attachment; filename="factory-four-cut-${id.slice(0, 8)}.png"` }
        : {}),
    },
  });
}

// 만료 사진 안내 HTML 응답 함수
function expiredPage() {
  return new Response(
    `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>사진 만료</title>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        background: #f3fafd;
        color: #0f172a;
        font-family: sans-serif;
      }
      main { padding: 24px; text-align: center; }
      p { color: #64748b; }
    </style>
  </head>
  <body>
    <main>
      <h1>사진을 찾을 수 없어요</h1>
      <p>다운로드 기간이 만료되었거나 삭제된 사진입니다.</p>
    </main>
  </body>
</html>`,
    { status: 404, headers: htmlHeaders() },
  );
}

// 경로의 사진 ID 검증 함수
function matchPhotoId(pathname: string, prefix: string) {
  if (!pathname.startsWith(prefix)) return null;
  const id = pathname.slice(prefix.length);
  return PHOTO_ID_PATTERN.test(id) ? id : null;
}

// R2 객체 키 생성 함수
function photoKey(id: string) {
  return `photos/${id}.png`;
}

// JSON 응답 생성 함수
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders() },
  });
}

// CORS 사전 요청 응답 함수
function corsResponse() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

// API CORS 헤더 생성 함수
function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Upload-Token',
  };
}

// 공유 페이지 보안 헤더 생성 함수
function htmlHeaders() {
  return {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
  };
}
