// 연수 기록 + 출구 카드를 한 시트에 받는 우체부 (구글 시트 → 확장 프로그램 → Apps Script 에 통째로 붙여 넣기)
// 배포 → 새 배포 → 유형: 웹 앱 → 액세스 권한: 모든 사용자 → 배포
// 코드를 바꾼 뒤에는: 배포 → 배포 관리 → ✏️ → 버전: 새 버전 → 배포 (주소가 그대로 유지돼요)
const LABEL = {room: '회차', num: '번호', name: '이름', step: '단계', title: '작품', url: '주소', learned: '오늘 배운 것', mood: '만족도·이해도', good: '가장 좋았던 것', wish: '바라는 점', score: '점수'};

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const tab = String(d.kind || '출구 카드').slice(0, 20);   // 입장 · 진행 · 전시회 · 출구 카드 탭으로 나눠 쌓여요
  delete d.kind;
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(tab) || book.insertSheet(tab);
  const keys = Object.keys(d);
  if (sheet.getLastRow() === 0) sheet.appendRow(['시각'].concat(keys.map(k => LABEL[k] || k)));
  const safe = v => String(v == null ? '' : v).slice(0, 300).replace(/^[=+\-@]/, "'$&"); // 수식으로 바뀌지 않게
  sheet.appendRow([new Date()].concat(keys.map(k => safe(d[k]))));
  return ContentService.createTextOutput('ok');
}

// 주소를 브라우저 주소창에 붙여 열면 상태를 보여 줘요 (연결 점검용)
function doGet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const tabs = book.getSheets().map(s => '· ' + s.getName() + ' 탭: ' + Math.max(0, s.getLastRow() - 1) + '줄');
  return ContentService.createTextOutput('📮 우체통 OK (연수 기록용 코드 v2)\n시트: ' + book.getName() + '\n' + tabs.join('\n'));
}
