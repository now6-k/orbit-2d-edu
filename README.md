# ORBIT-2D EDU — 로켓 공학 실험실 (PWA)

**▶ 설치 없이 바로 실행: https://now6-k.github.io/orbit-2d-edu/**

치올콥스키 로켓 방정식, 다단 분리, 대기 항력, 중력 턴, 케플러 궤도 역학을 실시간으로 체험하는
2D 로켓 발사 시뮬레이터와 3단계 교육 코스·부품/물리·호만 전이·퀴즈·자료를 담은 교육 앱입니다.
단일 HTML + 서비스 워커로 동작하며 **외부 CDN·API 키·서버가 필요 없습니다.**

## 설치 방법 (HTTPS PWA)

- **Android (Chrome)**: 위 링크를 Chrome으로 연 뒤 `⋮` → **앱 설치** 또는 **홈 화면에 추가**.
  앱 상단 바의 `⬇` 설치 버튼을 눌러도 안내가 나옵니다.
- **Windows PC (Chrome/Edge)**: 위 링크를 연 뒤 주소창 오른쪽의 설치 아이콘 또는 `⋮` → **앱 설치**.
- **iPhone (Safari)**: 공유(□↑) → **홈 화면에 추가**.
- 첫 방문 뒤에는 오프라인(비행기 모드)에서도 실행됩니다.

## 이 저장소에 들어 있는 것

GitHub Pages에 올리기 위한 **정적 PWA 파일만** 담았습니다.

| 경로 | 내용 |
|---|---|
| `index.html` | 앱 본체 (시뮬레이터 + 교육 허브 + PWA 셸) |
| `manifest.webmanifest` | PWA 매니페스트 (standalone, 아이콘 192/512/maskable) |
| `sw.js` | 서비스 워커 — 캐시 `orbit2d-v1.0.0`, HTML network-first(3초) + 캐시 폴백 |
| `icons/` | `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `favicon.ico` |
| `.nojekyll` | GitHub Pages의 Jekyll 처리 비활성화 |

Electron/Windows `.exe`·Capacitor Android `.apk` 래퍼와 빌드 스크립트는 포함하지 않았습니다.

## 정직한 한계

- 이 배포본은 **PWA(웹 앱)** 입니다. Windows `.exe`·Android `.apk` 바이너리는 포함되어 있지 않습니다.
- 진행도(`localStorage`)는 브라우저/설치된 앱의 origin 단위로 저장되며, 캐시 삭제·재설치 시 초기화됩니다(내보내기 없음).
- "논문·자료" 탭의 참고 문헌 링크는 외부 사이트(Stanford, NASA, Internet Archive 등)로 연결되며, 해당 사이트 사정에 따라 열리지 않을 수 있습니다. 앱 자체 실행에는 영향이 없습니다.
- 업데이트: 새 버전을 올리면 `새 버전이 있어요 · 새로고침` 배너가 떠서 누르면 새 버전으로 전환됩니다.
- 개인/비공개 정보나 API 키, 서버 코드는 이 저장소에 없습니다.
