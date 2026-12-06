# 연수 실시간 진행 웹앱 (yeonsu-live)

연수하는 동안 강사가 선생님들의 진행 상황을 실시간으로 보는 웹앱입니다.

- 참가자 주소: `https://syjh0412.github.io/yeonsu-live/`
- 강사 화면: 주소 끝에 `#host` → `https://syjh0412.github.io/yeonsu-live/#host`

## 비유로 보기
- **index.html** = 그림 (GitHub Pages라는 전시장 벽에 걸어 둡니다)
- **Firebase** = 교실 앞 **자석 출석판**. 선생님들이 자기 번호 자석을 "③ 중복 방지" 칸으로 옮기면 강사가 고개만 들면 보입니다.

## 설정 (index.html 맨 위 `LIVE_CONFIG` 한 곳)
| 항목 | 뜻 |
|---|---|
| `SCHOOL` | 연수하러 가는 학교 이름. 다른 학교에 가면 이 줄만 바꿉니다. |
| `ROOM` | 연수 회차 이름. 바꾸면 새 출석판(빈 방)이 됩니다. |
| `SEATS` | 참가자 번호 개수 (기본 30) |
| `SITE_URL` | 연수 홈페이지 주소 |
| `TEACHER_EMAIL` | 강사 화면에 로그인할 구글 이메일 |
| `FIREBASE` | `null`이면 체험 모드(같은 브라우저 탭끼리만). Firebase 설정값을 넣으면 실제 연결 |

## Firebase 연결 (gas-trip과 같은 프로젝트를 같이 씁니다)
1. gas-trip 안내대로 만든 Firebase 프로젝트를 그대로 씁니다. (익명 로그인·Google 로그인 켜기, 승인된 도메인 `syjh0412.github.io`는 이미 되어 있으면 건너뜀)
2. **Realtime Database → 규칙**에서 `firebase-rules-training.json`의 `"training": { ... }` 부분을 gas-trip 규칙의 `"rules"` 안에 **나란히** 붙여 넣고, `teacher@example.com`을 강사 이메일로 바꾼 뒤 게시합니다. (출석판 한 장을 두 칸으로 나눠 쓰는 셈)
3. **프로젝트 설정 → 내 앱**의 `firebaseConfig` 중괄호 내용을 `index.html`의 `FIREBASE: null` 자리에 붙여 넣습니다. gas-trip `config.js`에 넣은 것과 같은 값입니다.
4. `TEACHER_EMAIL`도 같은 이메일로 바꿉니다.

## 연수 당일 순서
1. 강사 화면(#host)을 열고 구글 로그인 → **새로 시작(모두 비우기)** 두 번 누르기
2. 참가자 주소(QR)를 화면에 띄우기 → 선생님들이 1~30번으로 입장
3. 설명할 때 **참가자 화면 가리기**, 단계가 끝날 때 **이해도 체크 보내기**
