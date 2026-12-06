/* ============================================================
   연수 웹앱 설정은 이 파일 한 곳에서만 바꿉니다.
   ============================================================ */
window.LIVE_CONFIG = {
  SCHOOL: '덕장중학교',          // 연수하러 가는 학교 이름. 다른 학교에 가면 여기만 바꾸세요.
  TITLE: '웹앱 만들기 연수',
  ROOM: 'deokjang-2026',         // 연수 회차 이름. 바꾸면 새 출석판(빈 방)이 됩니다.
  SEATS: 30,                     // 참가자 번호 1번 ~ 30번
  // 구글 시트 기록(선택): Apps Script 웹 앱 주소(…/exec). 입장·진행·전시회 기록이 시트 탭별로 쌓이고,
  // 강사 화면의 출구 카드 예시도 이 시트로 보냅니다. 비워 두면('') 시트 기록 없음. 코드는 examples/training-sheet.gs
  SHEET_URL: 'https://script.google.com/macros/s/AKfycbw_GzqxLguFpt8h_niuAKipzoI9SPEPkiPCboP7AXbDJgT1CfBDZHslv2kH19CeN7h0jQ/exec',
  // 강사 계정은 Firebase 규칙(콘솔의 Realtime Database → 규칙)에 적은 이메일로 정해집니다.
  // Firebase 설정값. null 로 바꾸면 체험 모드(같은 브라우저 탭끼리만 연결)가 됩니다.
  FIREBASE: {
    apiKey: "AIzaSyBUrU4kyzrZkwLGYzBC38qgFE5RUypBy5Y",
    authDomain: "yeonsu-live.firebaseapp.com",
    databaseURL: "https://yeonsu-live-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "yeonsu-live",
    storageBucket: "yeonsu-live.firebasestorage.app",
    messagingSenderId: "56797456961",
    appId: "1:56797456961:web:1b1ce32f8af5f70be6f4c0"
  }
};
