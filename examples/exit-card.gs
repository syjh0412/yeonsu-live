// 출구 카드 우체통 (구글 시트 → 확장 프로그램 → Apps Script 에 붙여 넣기)
// 배포 → 새 배포 → 유형: 웹 앱 → 액세스 권한: 모든 사용자 → 배포
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(['제출 시각', '번호', '이름', '오늘 배운 것', '이해도']);
  const safe = v => String(v || '').slice(0, 300).replace(/^[=+\-@]/, "'$&"); // 수식으로 바뀌지 않게
  sheet.appendRow([new Date(), safe(d.num), safe(d.name), safe(d.learned), safe(d.mood)]);
  return ContentService.createTextOutput('ok');
}
