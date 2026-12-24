/**
 * HE THONG BAO CAO KIEM TRA CU TRU - CONG AN PHUONG B'LAO
 * Form hien co: A Timestamp, B Ho ten CSKV, C So ho,
 * D Tong nhan khau, E Co mat, F Vang mat, G Ho so/tai lieu so hoa.
 *
 * Bao toan du lieu goc A:G. Khong tao Form hoac Spreadsheet moi.
 * Chay repairExistingSystem() mot lan sau khi dan toan bo ma nay.
 */

const SPREADSHEET_ID = '15p37t1qNrRxvReE0JjvTzFGj0mva0waxvQl7B8muXnY';

const CSKV = [
  ['01', 'Trương Hồng Quang'],
  ['02', 'Vũ Mạnh Đông'],
  ['03', 'Vũ Việt Đức'],
  ['04', 'Đặng Đình Đức'],
  ['05', 'Đinh Gia Bảo'],
  ['06', 'Hoàng Xuân Trường'],
  ['07', 'Trần Mạnh Hà'],
  ['08', 'Lương Minh Thiện Hoàng'],
  ['09', 'Nguyễn Đăng Quyền'],
  ['10', 'Phan Văn Thảo']
];

const SHEET_DATA = 'Dữ liệu nhập';
const SHEET_DAILY = 'Tổng hợp ngày';
const SHEET_WEEKLY = 'Tổng hợp tuần';
const SHEET_DASH = 'Dashboard';

/**
 * HAM CHAY CHINH: sua lai cac bang tong hop va Dashboard.
 * Khong xoa/sua du lieu phan hoi goc trong cot A:G.
 */
function repairExistingSystem() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  ss.setSpreadsheetTimeZone('Asia/Ho_Chi_Minh');

  const data = ss.getSheetByName(SHEET_DATA);
  if (!data) {
    throw new Error('Khong tim thay sheet "' + SHEET_DATA + '". Da dung de bao toan du lieu.');
  }

  // Cot A:G la du lieu goc tu Google Form. Chi tao lai cot phu H:K.
  data.getRange(1, 8, 1, 4).setValues([[
    'Tuần bắt đầu', 'Họ tên CSKV chuẩn', 'Kiểm tra', 'Mã CSKV'
  ]]);

  data.getRange('H2').setFormula(
    '=ARRAYFORMULA(IF(A2:A="","",INT(A2:A)-MOD(WEEKDAY(INT(A2:A))-4,7)))'
  );
  data.getRange('I2').setFormula(
    '=ARRAYFORMULA(IF(B2:B="","",TRIM(B2:B)))'
  );
  data.getRange('J2').setFormula(
    '=ARRAYFORMULA(IF(A2:A="","",IF(E2:E+F2:F=D2:D,"Đúng","Lệch")))'
  );
  data.getRange('K2').setFormula(
    '=ARRAYFORMULA(IF(I2:I="","",SWITCH(I2:I,"Trương Hồng Quang","01","Vũ Mạnh Đông","02","Vũ Việt Đức","03","Đặng Đình Đức","04","Đinh Gia Bảo","05","Hoàng Xuân Trường","06","Trần Mạnh Hà","07","Lương Minh Thiện Hoàng","08","Nguyễn Đăng Quyền","09","Phan Văn Thảo","10","Không xác định")))'
  );

  data.getRange('A:A').setNumberFormat('dd/mm/yyyy hh:mm');
  data.getRange('H:H').setNumberFormat('dd/mm/yyyy');
  data.getRange('C:G').setNumberFormat('0');

  const daily = getOrCreateSheet_(ss, SHEET_DAILY);
  const weekly = getOrCreateSheet_(ss, SHEET_WEEKLY);
  const dash = getOrCreateSheet_(ss, SHEET_DASH);

  // Chi xoa noi dung cac sheet bao cao; khong dong den sheet du lieu A:G.
  daily.clearContents();
  weekly.clearContents();
  dash.clearContents();

  buildSummarySheet_(daily, 'TỔNG HỢP KẾT QUẢ KIỂM TRA CƯ TRÚ THEO NGÀY', 'Ngày xem');
  buildSummarySheet_(weekly, 'TỔNG HỢP KẾT QUẢ KIỂM TRA CƯ TRÚ THEO TUẦN', 'Tuần bắt đầu (Thứ Tư)');
  buildDashboard_(dash);

  daily.getRange('B2').setFormula('=Dashboard!B3');
  weekly.getRange('B2').setFormula('=Dashboard!B4');
  SpreadsheetApp.flush();

  Logger.log('HOAN TAT. Mo bang tinh: ' + ss.getUrl());
}

function getOrCreateSheet_(ss, name) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  return sheet;
}

/**
 * Tao bang tong hop theo CSKV.
 * Khong dung merge, freeze, auto-resize hoac thao tac chinh cot
 * de tranh loi giao dien/cot cua Google Sheets.
 */
function buildSummarySheet_(sheet, title, dateLabel) {
  sheet.getRange('A1').setValue(title).setFontWeight('bold').setFontSize(14);
  sheet.getRange('A2').setValue(dateLabel);
  sheet.getRange('B2').setNumberFormat('dd/mm/yyyy');

  sheet.getRange('A4:G4').setValues([[
    'Mã CSKV', 'Họ và tên', 'Lượt hộ kiểm tra', 'Lượt nhân khẩu',
    'Có mặt', 'Vắng mặt', 'Hồ sơ/tài liệu số hoá'
  ]]);

  const names = CSKV.map(person => [person[0], person[1]]);
  sheet.getRange(5, 1, names.length, 2).setValues(names);

  const isDaily = dateLabel === 'Ngày xem';
  const endOffset = isDaily ? 1 : 7;
  const formulas = [];

  for (let i = 0; i < CSKV.length; i++) {
    const row = i + 5;
    const rowFormulas = [];
    for (let sourceCol = 3; sourceCol <= 7; sourceCol++) {
      const letter = columnLetter_(sourceCol);
      rowFormulas.push(
        '=SUMIFS(\'' + SHEET_DATA + '\'!$' + letter + ':$' + letter +
        ',\'' + SHEET_DATA + '\'!$I:$I,$B' + row +
        ',\'' + SHEET_DATA + '\'!$A:$A,">="&$B$2' +
        ',\'' + SHEET_DATA + '\'!$A:$A,"<"&$B$2+' + endOffset + ')'
      );
    }
    formulas.push(rowFormulas);
  }

  sheet.getRange(5, 3, formulas.length, 5).setFormulas(formulas);
  sheet.getRange('A15').setValue('TOÀN ĐƠN VỊ').setFontWeight('bold');
  sheet.getRange('C15:G15').setFormulas([[
    '=SUM(C5:C14)', '=SUM(D5:D14)', '=SUM(E5:E14)',
    '=SUM(F5:F14)', '=SUM(G5:G14)'
  ]]);

  sheet.getRange('A4:G4').setFontWeight('bold').setBackground('#d9ead3');
  sheet.getRange('A15:G15').setFontWeight('bold').setBackground('#fff2cc');
}

function buildDashboard_(dash) {
  dash.getRange('A1').setValue("DASHBOARD KIỂM TRA CƯ TRÚ - CÔNG AN PHƯỜNG B'LAO")
    .setFontWeight('bold').setFontSize(16);

  dash.getRange('A3:B4').setValues([
    ['Ngày xem (có thể thay đổi)', ''],
    ['Tuần bắt đầu (Thứ Tư)', '']
  ]);
  dash.getRange('B3').setFormula('=TODAY()').setNumberFormat('dd/mm/yyyy');
  dash.getRange('B4').setFormula('=B3-MOD(WEEKDAY(B3)-4,7)').setNumberFormat('dd/mm/yyyy');

  dash.getRange('A6:B6').setValues([['CHỈ TIÊU TRONG NGÀY', 'KẾT QUẢ']]);
  dash.getRange('A7:A11').setValues([
    ['Lượt hộ kiểm tra'], ['Lượt nhân khẩu'], ['Có mặt'],
    ['Vắng mặt'], ['Hồ sơ/tài liệu số hoá']
  ]);
  dash.getRange('B7:B11').setFormulas([
    ["='" + SHEET_DAILY + "'!C15"],
    ["='" + SHEET_DAILY + "'!D15"],
    ["='" + SHEET_DAILY + "'!E15"],
    ["='" + SHEET_DAILY + "'!F15"],
    ["='" + SHEET_DAILY + "'!G15"]
  ]);

  dash.getRange('D6:E6').setValues([['CHỈ TIÊU TRONG TUẦN', 'KẾT QUẢ']]);
  dash.getRange('D7:D11').setValues([
    ['Lượt hộ kiểm tra'], ['Lượt nhân khẩu'], ['Có mặt'],
    ['Vắng mặt'], ['Hồ sơ/tài liệu số hoá']
  ]);
  dash.getRange('E7:E11').setFormulas([
    ["='" + SHEET_WEEKLY + "'!C15"],
    ["='" + SHEET_WEEKLY + "'!D15"],
    ["='" + SHEET_WEEKLY + "'!E15"],
    ["='" + SHEET_WEEKLY + "'!F15"],
    ["='" + SHEET_WEEKLY + "'!G15"]
  ]);

  dash.getRange('A13').setValue('CHI TIẾT THEO CSKV - NGÀY ĐANG CHỌN').setFontWeight('bold');
  dash.getRange('A14:G14').setValues([[
    'Mã CSKV', 'Họ và tên', 'Lượt hộ', 'Lượt nhân khẩu',
    'Có mặt', 'Vắng mặt', 'Hồ sơ số hoá'
  ]]);
  dash.getRange('H13').setValue('CHI TIẾT THEO CSKV - TUẦN ĐANG CHỌN').setFontWeight('bold');
  dash.getRange('H14:N14').setValues([[
    'Mã CSKV', 'Họ và tên', 'Lượt hộ', 'Lượt nhân khẩu',
    'Có mặt', 'Vắng mặt', 'Hồ sơ số hoá'
  ]]);

  const dailyDetail = [];
  const weeklyDetail = [];
  for (let i = 0; i < CSKV.length; i++) {
    const sourceRow = i + 5;
    const dRow = [];
    const wRow = [];
    for (let c = 1; c <= 7; c++) {
      dRow.push("='" + SHEET_DAILY + "'!" + columnLetter_(c) + sourceRow);
      wRow.push("='" + SHEET_WEEKLY + "'!" + columnLetter_(c) + sourceRow);
    }
    dailyDetail.push(dRow);
    weeklyDetail.push(wRow);
  }
  dash.getRange(15, 1, dailyDetail.length, 7).setFormulas(dailyDetail);
  dash.getRange(15, 8, weeklyDetail.length, 7).setFormulas(weeklyDetail);

  dash.getRange('A26').setValue(
    'Lưu ý: Số liệu cộng dồn theo từng lần/đợt kiểm tra, không phải số hộ hoặc nhân khẩu duy nhất. Mỗi lần/đợt kiểm tra gửi một phiếu.'
  ).setWrap(true).setFontStyle('italic');

  dash.getRange('A6:B6').setFontWeight('bold').setBackground('#d9ead3');
  dash.getRange('D6:E6').setFontWeight('bold').setBackground('#d9ead3');
  dash.getRange('A14:G14').setFontWeight('bold').setBackground('#d9ead3');
  dash.getRange('H14:N14').setFontWeight('bold').setBackground('#d9ead3');
}

/**
 * Chuyen so cot thanh chu cot A, B, C...
 */
function columnLetter_(column) {
  let result = '';
  while (column > 0) {
    const remainder = (column - 1) % 26;
    result = String.fromCharCode(65 + remainder) + result;
    column = Math.floor((column - 1) / 26);
  }
  return result;
}
