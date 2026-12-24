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

  // Bo qua dinh dang toan cot de tranh loi thao tac cot tren mot so giao dien Sheets.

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
  // Tieu de va bo loc ngay/tuan
  dash.getRange('A1').setValue("DASHBOARD ĐIỀU HÀNH KIỂM TRA CƯ TRÚ");
  dash.getRange('A2').setValue("CÔNG AN PHƯỜNG B'Lao  |  Số liệu cập nhật tự động từ Google Form");
  dash.getRange('A3').setValue('NGÀY XEM');
  dash.getRange('B3').setFormula('=TODAY()').setNumberFormat('dd/mm/yyyy');
  dash.getRange('A4').setValue('TUẦN BẮT ĐẦU (THỨ TƯ)');
  dash.getRange('B4').setFormula('=B3-MOD(WEEKDAY(B3)-4,7)').setNumberFormat('dd/mm/yyyy');
  dash.getRange('D3').setValue('CÁCH TÍNH');
  dash.getRange('E3').setValue('Cộng dồn các lượt/đợt kiểm tra');

  // Cac chi so tong quan trong ngay
  dash.getRange('A6:B6').setValues([['KẾT QUẢ TRONG NGÀY', 'GIÁ TRỊ']]);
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
  dash.getRange('A12').setValue('Tỷ lệ có mặt');
  dash.getRange('B12').setFormula('=IFERROR(B9/B8,0)').setNumberFormat('0.0%');

  // Cac chi so tong quan trong tuan
  dash.getRange('D6:E6').setValues([['KẾT QUẢ TRONG TUẦN', 'GIÁ TRỊ']]);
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
  dash.getRange('D12').setValue('Tỷ lệ có mặt');
  dash.getRange('E12').setFormula('=IFERROR(E9/E8,0)').setNumberFormat('0.0%');

  // Kiem soat chat luong du lieu
  dash.getRange('G6:H6').setValues([['KIỂM SOÁT DỮ LIỆU', 'SỐ LƯỢNG']]);
  dash.getRange('G7:G9').setValues([
    ['Phiếu hợp lệ'], ['Phiếu cần kiểm tra'], ['CSKV chưa nhận báo cáo']
  ]);
  dash.getRange('H7:H9').setFormulas([
    ["=COUNTIFS('" + SHEET_DATA + "'!J2:J,\"Đúng\",'" + SHEET_DATA + "'!A2:A,\">=\"&$B$3,'" + SHEET_DATA + "'!A2:A,\"<\"&$B$3+1)"],
    ["=COUNTIFS('" + SHEET_DATA + "'!J2:J,\"Lệch\",'" + SHEET_DATA + "'!A2:A,\">=\"&$B$3,'" + SHEET_DATA + "'!A2:A,\"<\"&$B$3+1)"],
    ['=COUNTIF(C15:C24,0)']
  ]);
  dash.getRange('G10').setValue('Ghi chú');
  dash.getRange('H10').setValue('Đối chiếu tổng nhân khẩu = có mặt + vắng mặt');

  // Bang chi tiet ngay va tuan theo 10 CSKV
  dash.getRange('A14:G14').setValues([[
    'Mã CSKV', 'Họ và tên', 'Lượt hộ', 'Nhân khẩu',
    'Có mặt', 'Vắng mặt', 'Hồ sơ số hoá'
  ]]);
  dash.getRange('A13').setValue('CHI TIẾT THEO CSKV - NGÀY ĐANG CHỌN');
  dash.getRange('H13').setValue('CHI TIẾT THEO CSKV - TUẦN ĐANG CHỌN');
  dash.getRange('H14:N14').setValues([[
    'Mã CSKV', 'Họ và tên', 'Lượt hộ', 'Nhân khẩu',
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

  dash.getRange('A25:B25').setValues([['TOÀN ĐƠN VỊ', '']]);
  dash.getRange('C25:G25').setFormulas([[
    "='" + SHEET_DAILY + "'!C15", "='" + SHEET_DAILY + "'!D15",
    "='" + SHEET_DAILY + "'!E15", "='" + SHEET_DAILY + "'!F15",
    "='" + SHEET_DAILY + "'!G15"
  ]]);
  dash.getRange('H25:I25').setValues([['TOÀN ĐƠN VỊ', '']]);
  dash.getRange('J25:N25').setFormulas([[
    "='" + SHEET_WEEKLY + "'!C15", "='" + SHEET_WEEKLY + "'!D15",
    "='" + SHEET_WEEKLY + "'!E15", "='" + SHEET_WEEKLY + "'!F15",
    "='" + SHEET_WEEKLY + "'!G15"
  ]]);

  dash.getRange('A27').setValue('LƯU Ý: Số liệu cộng dồn theo từng lượt/đợt kiểm tra. Không đồng nhất với số hộ hoặc nhân khẩu duy nhất.');
  dash.getRange('A28').setValue('Mỗi lần/đợt kiểm tra, CSKV gửi một phiếu. Phiếu có chênh lệch giữa tổng nhân khẩu và có mặt + vắng mặt cần được rà soát.');

  // Dinh dang giao dien dashboard
  dash.getRange('A1:N1').setBackground('#17365D').setFontColor('#FFFFFF')
    .setFontWeight('bold').setFontSize(18).setVerticalAlignment('middle');
  dash.getRange('A2:N2').setBackground('#DCE6F1').setFontColor('#44546A')
    .setFontSize(10).setFontStyle('italic');
  dash.getRange('A3:A4').setBackground('#1F4E78').setFontColor('#FFFFFF').setFontWeight('bold');
  dash.getRange('B3:B4').setBackground('#FFF2CC').setFontWeight('bold').setHorizontalAlignment('center');
  dash.getRange('D3:D3').setBackground('#1F4E78').setFontColor('#FFFFFF').setFontWeight('bold');
  dash.getRange('E3:E3').setBackground('#E2F0D9').setFontColor('#385723');
  dash.getRange('A6:B6').setBackground('#4472C4').setFontColor('#FFFFFF').setFontWeight('bold');
  dash.getRange('D6:E6').setBackground('#70AD47').setFontColor('#FFFFFF').setFontWeight('bold');
  dash.getRange('G6:H6').setBackground('#ED7D31').setFontColor('#FFFFFF').setFontWeight('bold');
  dash.getRange('A7:B12').setBackground('#EAF1FB');
  dash.getRange('D7:E12').setBackground('#EDF5E8');
  dash.getRange('G7:H10').setBackground('#FCEDE3');
  dash.getRange('B7:B12').setFontWeight('bold').setHorizontalAlignment('center');
  dash.getRange('E7:E12').setFontWeight('bold').setHorizontalAlignment('center');
  dash.getRange('H7:H9').setFontWeight('bold').setHorizontalAlignment('center');
  dash.getRange('A13:G13').setBackground('#17365D').setFontColor('#FFFFFF').setFontWeight('bold');
  dash.getRange('H13:N13').setBackground('#17365D').setFontColor('#FFFFFF').setFontWeight('bold');
  dash.getRange('A14:G14').setBackground('#D9EAD3').setFontWeight('bold');
  dash.getRange('H14:N14').setBackground('#D9EAD3').setFontWeight('bold');
  dash.getRange('A25:G25').setBackground('#FFF2CC').setFontWeight('bold');
  dash.getRange('H25:N25').setBackground('#FFF2CC').setFontWeight('bold');
  dash.getRange('A27:N28').setFontColor('#666666').setFontStyle('italic').setWrap(true);
  dash.getRange('A1:N28').setVerticalAlignment('middle');
  dash.getRange('A1:N28').setFontFamily('Arial');
  dash.setColumnWidth(1, 115);
  dash.setColumnWidth(2, 185);
  dash.setColumnWidths(3, 5, 105);
  dash.setColumnWidth(8, 115);
  dash.setColumnWidth(9, 185);
  dash.setColumnWidths(10, 5, 105);
  dash.setRowHeight(1, 38);
  dash.setRowHeight(2, 24);
  dash.setRowHeights(6, 7, 28);
  dash.setRowHeight(13, 30);
  dash.setRowHeight(14, 34);
  dash.setRowHeights(15, 11, 27);
  dash.setFrozenRows(4);
  dash.getRange('C7:G25').setHorizontalAlignment('center');
  dash.getRange('J7:N25').setHorizontalAlignment('center');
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
