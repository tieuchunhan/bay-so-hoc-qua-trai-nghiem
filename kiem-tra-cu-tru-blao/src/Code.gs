/**
 * THEO DOI KIEM TRA CU TRU - CONG AN PHUONG B'LAO
 * Ban sua: nhap chon TEN CSKV; chi tieu la so nguyen; tuan Thu Tu -> Thu Ba.
 * Khong tao lai Form/Spreadsheet. Chay repairExistingSystem() mot lan tren du lieu hien co.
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

/**
 * CHAY HAM NAY MOT LAN de sua bang tinh hien tai.
 * Khong xoa du lieu phan hoi A:G, khong tao Form/Spreadsheet moi.
 */
function repairExistingSystem() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  ss.setSpreadsheetTimeZone('Asia/Ho_Chi_Minh');

  const data = ss.getSheetByName('Dữ liệu nhập');
  if (!data) throw new Error('Không tìm thấy trang "Dữ liệu nhập". Dừng để bảo toàn dữ liệu.');

  // Dam bao tieu de cot phu tro; giu nguyen A:G la du lieu goc tu Form.
  data.getRange('H1:K1').setValues([[
    'Tuần bắt đầu', 'Họ tên CSKV chuẩn', 'Kiểm tra', 'Mã CSKV'
  ]]);

  // Cong thuc tu dong ap dung cho cac phan hoi moi va cu.
  data.getRange('H2').setFormula(
    '=ARRAYFORMULA(IF(A2:A="","",INT(A2:A)-MOD(WEEKDAY(INT(A2:A))-4,7)))'
  );
  data.getRange('I2').setFormula(
    '=ARRAYFORMULA(IF(B2:B="","",IFERROR(VLOOKUP(B2:B,{"Trương Hồng Quang","Trương Hồng Quang";"Vũ Mạnh Đông","Vũ Mạnh Đông";"Vũ Việt Đức","Vũ Việt Đức";"Đặng Đình Đức","Đặng Đình Đức";"Đinh Gia Bảo","Đinh Gia Bảo";"Hoàng Xuân Trường","Hoàng Xuân Trường";"Trần Mạnh Hà","Trần Mạnh Hà";"Lương Minh Thiện Hoàng","Lương Minh Thiện Hoàng";"Nguyễn Đăng Quyền","Nguyễn Đăng Quyền";"Phan Văn Thảo","Phan Văn Thảo"},2,FALSE),B2:B)))'
  );
  data.getRange('J2').setFormula(
    '=ARRAYFORMULA(IF(A2:A="","",IF(E2:E+F2:F=D2:D,"Đúng","Lệch")))'
  );
  data.getRange('K2').setFormula(
    '=ARRAYFORMULA(IF(I2:I="","",SWITCH(I2:I,"Trương Hồng Quang","01","Vũ Mạnh Đông","02","Vũ Việt Đức","03","Đặng Đình Đức","04","Đinh Gia Bảo","05","Hoàng Xuân Trường","06","Trần Mạnh Hà","07","Lương Minh Thiện Hoàng","08","Nguyễn Đăng Quyền","09","Phan Văn Thảo","10","")))'
  );

  data.getRange('A:A').setNumberFormat('dd/mm/yyyy hh:mm');
  data.getRange('H:H').setNumberFormat('dd/mm/yyyy');
  data.getRange('C:G').setNumberFormat('0');

  let daily = ss.getSheetByName('Tổng hợp ngày') || ss.insertSheet('Tổng hợp ngày');
  let weekly = ss.getSheetByName('Tổng hợp tuần') || ss.insertSheet('Tổng hợp tuần');
  let dash = ss.getSheetByName('Dashboard') || ss.insertSheet('Dashboard', 0);

  daily.clear();
  weekly.clear();
  dash.clear();

  buildSummarySheet_(daily, 'TỔNG HỢP KẾT QUẢ KIỂM TRA CƯ TRÚ THEO NGÀY', 'Ngày xem');
  buildSummarySheet_(weekly, 'TỔNG HỢP KẾT QUẢ KIỂM TRA CƯ TRÚ THEO TUẦN', 'Tuần bắt đầu (Thứ Tư)');
  buildDashboard_(dash);

  daily.getRange('B2').setFormula('=Dashboard!B3');
  weekly.getRange('B2').setFormula('=Dashboard!B4');
  dash.getRange('B3').setFormula('=TODAY()').setNumberFormat('dd/mm/yyyy');
  dash.getRange('B4').setFormula('=B3-MOD(WEEKDAY(B3)-4,7)').setNumberFormat('dd/mm/yyyy');

  SpreadsheetApp.flush();
  Logger.log('ĐÃ SỬA XONG BẢNG TÍNH: ' + ss.getUrl());
}

function buildSummarySheet_(sheet, title, dateLabel) {
  sheet.getRange('A1:G1').merge().setValue(title).setFontWeight('bold').setFontSize(14);
  sheet.getRange('A2').setValue(dateLabel);
  sheet.getRange('B2').setNumberFormat('dd/mm/yyyy');
  sheet.getRange('A4:G4').setValues([[
    'Mã CSKV', 'Họ và tên', 'Lượt hộ kiểm tra', 'Lượt nhân khẩu',
    'Có mặt', 'Vắng mặt', 'Hồ sơ/tài liệu số hoá'
  ]]);

  CSKV.forEach((person, i) => {
    const row = i + 5;
    sheet.getRange(row, 1, 1, 2).setValues([[person[0], person[1]]]);
    const dateCriteria = dateLabel === 'Ngày xem'
      ? "'Dữ liệu nhập'!$A:$A,\">=\"&$B$2,'Dữ liệu nhập'!$A:$A,\"<\"&$B$2+1"
      : "'Dữ liệu nhập'!$A:$A,\">=\"&$B$2,'Dữ liệu nhập'!$A:$A,\"<\"&$B$2+7";
    for (let col = 3; col <= 7; col++) {
      const sourceCol = columnLetter_(col);
      sheet.getRange(row, col).setFormula(
        '=SUMIFS(\'Dữ liệu nhập\'!$' + sourceCol + ':$' + sourceCol +
        ',\'Dữ liệu nhập\'!$I:$I,$B' + row + ',' + dateCriteria + ')'
      );
    }
  });

  sheet.getRange('A15:B15').merge().setValue('TOÀN ĐƠN VỊ');
  sheet.getRange('C15:G15').setFormulas([[
    '=SUM(C5:C14)', '=SUM(D5:D14)', '=SUM(E5:E14)',
    '=SUM(F5:F14)', '=SUM(G5:G14)'
  ]]);
  sheet.getRange('A4:G4').setFontWeight('bold').setBackground('#d9ead3');
  sheet.getRange('A15:G15').setFontWeight('bold').setBackground('#fff2cc');
  sheet.setFrozenRows(4);
  sheet.autoResizeColumns(1, 7);
  sheet.setColumnWidth(2, 190);
}

function buildDashboard_(dash) {
  dash.getRange('A1:N1').merge()
    .setValue("DASHBOARD KIỂM TRA CƯ TRÚ - CÔNG AN PHƯỜNG B'LAO")
    .setFontWeight('bold').setFontSize(16);

  dash.getRange('A3:B4').setValues([
    ['Ngày xem', ''],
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
    ["='Tổng hợp ngày'!C15"], ["='Tổng hợp ngày'!D15"],
    ["='Tổng hợp ngày'!E15"], ["='Tổng hợp ngày'!F15"],
    ["='Tổng hợp ngày'!G15"]
  ]);

  dash.getRange('D6:E6').setValues([['CHỈ TIÊU TRONG TUẦN', 'KẾT QUẢ']]);
  dash.getRange('D7:D11').setValues([
    ['Lượt hộ kiểm tra'], ['Lượt nhân khẩu'], ['Có mặt'],
    ['Vắng mặt'], ['Hồ sơ/tài liệu số hoá']
  ]);
  dash.getRange('E7:E11').setFormulas([
    ["='Tổng hợp tuần'!C15"], ["='Tổng hợp tuần'!D15"],
    ["='Tổng hợp tuần'!E15"], ["='Tổng hợp tuần'!F15"],
    ["='Tổng hợp tuần'!G15"]
  ]);

  dash.getRange('A13:G13').merge().setValue('CHI TIẾT THEO CSKV - NGÀY ĐANG CHỌN');
  dash.getRange('A14:G14').setValues([[
    'Mã CSKV', 'Họ và tên', 'Lượt hộ', 'Lượt nhân khẩu',
    'Có mặt', 'Vắng mặt', 'Hồ sơ số hoá'
  ]]);
  dash.getRange('H13:N13').merge().setValue('CHI TIẾT THEO CSKV - TUẦN ĐANG CHỌN');
  dash.getRange('H14:N14').setValues([[
    'Mã CSKV', 'Họ và tên', 'Lượt hộ', 'Lượt nhân khẩu',
    'Có mặt', 'Vắng mặt', 'Hồ sơ số hoá'
  ]]);

  for (let i = 0; i < CSKV.length; i++) {
    const row = 15 + i;
    const summaryRow = 5 + i;
    for (let c = 0; c < 7; c++) {
      dash.getRange(row, 1 + c).setFormula(
        "='Tổng hợp ngày'!" + columnLetter_(1 + c) + summaryRow
      );
      dash.getRange(row, 8 + c).setFormula(
        "='Tổng hợp tuần'!" + columnLetter_(1 + c) + summaryRow
      );
    }
  }

  dash.getRange('A26:N26').merge().setValue(
    'Lưu ý: Số liệu là tổng cộng dồn theo từng lần/đợt kiểm tra, không phải số hộ hoặc nhân khẩu duy nhất. Mỗi lần/đợt kiểm tra gửi một phiếu.'
  ).setWrap(true).setFontStyle('italic');

  dash.getRange('A6:B6').setFontWeight('bold').setBackground('#d9ead3');
  dash.getRange('D6:E6').setFontWeight('bold').setBackground('#d9ead3');
  dash.getRange('A14:G14').setFontWeight('bold').setBackground('#d9ead3');
  dash.getRange('H14:N14').setFontWeight('bold').setBackground('#d9ead3');
  dash.getRange('A13:G13').setFontWeight('bold');
  dash.getRange('H13:N13').setFontWeight('bold');
  dash.setFrozenRows(4);
  dash.autoResizeColumns(1, 14);
  dash.setColumnWidth(2, 190);
  dash.setColumnWidth(9, 190);
}

function onEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  if (sheet.getName() !== 'Dashboard' || e.range.getA1Notation() !== 'B3') return;

  const value = e.range.getValue();
  if (!(value instanceof Date) || isNaN(value.getTime())) return;

  const ss = e.source;
  const startOfWeek = new Date(
    value.getFullYear(), value.getMonth(),
    value.getDate() - ((value.getDay() + 4) % 7)
  );
  ss.getSheetByName('Tổng hợp ngày').getRange('B2').setValue(value);
  ss.getSheetByName('Tổng hợp tuần').getRange('B2').setValue(startOfWeek);
}

function columnLetter_(column) {
  let result = '';
  while (column > 0) {
    const remainder = (column - 1) % 26;
    result = String.fromCharCode(65 + remainder) + result;
    column = Math.floor((column - 1) / 26);
  }
  return result;
}
