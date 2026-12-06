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

## Firebase 연결 (연수 앱 전용 프로젝트, 처음 한 번 15분쯤)
1. **출석판 하나 사 오기**: https://console.firebase.google.com 에서 **프로젝트 만들기** → 이름 `yeonsu-live` → Google 애널리틱스 **사용 안 함** → 만들기. 무료 요금제(Spark)면 충분합니다.
2. **출석판을 교실에 걸기**: 왼쪽 **빌드 → Realtime Database → 데이터베이스 만들기** → 위치 **싱가포르(asia-southeast1)** → **잠금 모드로 시작**.
3. **사용 규칙 붙이기**: Realtime Database의 **규칙** 탭에 `firebase-rules-training.json` 내용을 통째로 붙여 넣고, `teacher@example.com` 두 곳을 강사 구글 이메일로 바꾼 뒤 **게시**. (참가자는 자기 번호 자석만, 강사는 판 전체를 볼 수 있어요.)
4. **출입증 두 종류 만들기**: **빌드 → Authentication → 시작하기 → 로그인 방법**에서 **익명**(참가자용)과 **Google**(강사용)을 켜고, **설정 → 승인된 도메인**에 `syjh0412.github.io`를 추가.
5. **출석판 위치를 그림에 적기**: 톱니바퀴 **프로젝트 설정 → 일반 → 내 앱 → 웹(</>)** → 닉네임 `yeonsu-live`로 앱 등록(호스팅 체크 안 함) → 나오는 `firebaseConfig = { ... }`의 중괄호 부분을 `index.html`의 `FIREBASE: null` 자리에 붙여 넣고, `TEACHER_EMAIL`도 같은 이메일로 바꿉니다.

## 연수 당일 순서
1. 강사 화면(#host)을 열고 구글 로그인 → **새로 시작(모두 비우기)** 두 번 누르기
2. 참가자 주소(QR)를 화면에 띄우기 → 선생님들이 1~30번으로 입장
3. 설명할 때 **참가자 화면 가리기**, 단계가 끝날 때 **이해도 체크 보내기**
