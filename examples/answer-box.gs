// 답 우체통 (구글 시트 → 확장 프로그램 → Apps Script 에 통째로 붙여 넣기)
// 배포 → 새 배포 → 유형: 웹 앱 → 실행 사용자: 나 → 액세스 권한: 모든 사용자 → 배포
// 받은 내용을 첫 줄 머리글에 맞춰 한 줄씩 쌓아요. 머리글은 처음 받은 내용으로 자동으로 만들어져요.
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const keys = Object.keys(d);
  if (sheet.getLastRow() === 0) sheet.appendRow(['제출 시각'].concat(keys));
  const safe = v => String(v == null ? '' : v).slice(0, 300).replace(/^[=+\-@]/, "'$&"); // 수식으로 바뀌지 않게
  sheet.appendRow([new Date()].concat(keys.map(k => safe(d[k]))));
  return ContentService.createTextOutput('ok');
}
// 주소를 브라우저로 열면 연결 상태를 보여 줘요
function doGet() {
  const s = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  return ContentService.createTextOutput('📮 우체통 OK · 지금까지 ' + Math.max(0, s.getLastRow() - 1) + '줄');
}
