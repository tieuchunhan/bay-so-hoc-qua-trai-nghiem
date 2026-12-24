/**
 * THEO DOI KIEM TRA CU TRU - CONG AN PHUONG B'LAO
 * Chay setupHeThong() mot lan de tao Google Form va Google Sheets.
 * Dashboard: chon ngay tai Dashboard!B3; tu dong tinh ngay va tuan (Thu Sau den Thu Nam).
 */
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

function setupHeThong() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('FORM_ID') && props.getProperty('SPREADSHEET_ID')) {
    throw new Error('He thong da duoc tao. Khong chay lai de tranh tao Form/Sheet trung lap.');
  }

  const ss = SpreadsheetApp.create("Theo dõi kiểm tra cư trú - Công an phường B'Lao");
  ss.setSpreadsheetTimeZone('Asia/Ho_Chi_Minh');

  const form = FormApp.create("BÁO CÁO KIỂM TRA CƯ TRÚ HẰNG NGÀY - CÔNG AN PHƯỜNG B'Lao");
  form.setDescription('CBCS nhập số liệu sau mỗi lần hoặc mỗi đợt kiểm tra. Không nhập họ tên, số định danh, địa chỉ hoặc thông tin chi tiết của người dân.');
  form.setConfirmationMessage('Đã ghi nhận số liệu. Cảm ơn đồng chí!');
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setShowLinkToRespondAgain(true);

  form.addListItem()
    .setTitle('Mã số CSKV')
    .setChoiceValues(CSKV.map(x => x[0]))
    .setRequired(true)
    .setHelpText('01 Trương Hồng Quang; 02 Vũ Mạnh Đông; 03 Vũ Việt Đức; 04 Đặng Đình Đức; 05 Đinh Gia Bảo; 06 Hoàng Xuân Trường; 07 Trần Mạnh Hà; 08 Lương Minh Thiện Hoàng; 09 Nguyễn Đăng Quyền; 10 Phan Văn Thảo.');

  addInteger_(form, 'Số hộ đã kiểm tra');
  addInteger_(form, 'Tổng số nhân khẩu');
  addInteger_(form, 'Số nhân khẩu có mặt');
  addInteger_(form, 'Số nhân khẩu vắng mặt');
  addInteger_(form, 'Số hồ sơ/tài liệu đã số hoá');

  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  const responseSheet = waitForResponseSheet_(ss);
  responseSheet.setName('Dữ liệu nhập');
  responseSheet.setFrozenRows(1);
  responseSheet.getRange(1, 1, 1, 10).setValues([[
    'Thời gian gửi', 'Mã số CSKV', 'Số hộ', 'Tổng nhân khẩu',
    'Có mặt', 'Vắng mặt', 'Số hồ sơ/tài liệu đã số hoá', 'Tuần bắt đầu', 'Họ tên CSKV', 'Kiểm tra'
  ]]);
  responseSheet.getRange('H2').setFormula('=ARRAYFORMULA(IF(A2:A="","",INT(A2:A)-MOD(WEEKDAY(INT(A2:A))-6,7)))');
  responseSheet.getRange('I2').setFormula('=ARRAYFORMULA(IF(B2:B="","",SWITCH(B2:B,"01","Trương Hồng Quang","02","Vũ Mạnh Đông","03","Vũ Việt Đức","04","Đặng Đình Đức","05","Đinh Gia Bảo","06","Hoàng Xuân Trường","07","Trần Mạnh Hà","08","Lương Minh Thiện Hoàng","09","Nguyễn Đăng Quyền","10","Phan Văn Thảo","Không xác định")))');
  responseSheet.getRange('J2').setFormula('=ARRAYFORMULA(IF(A2:A="","",IF(E2:E+F2:F=D2:D,"Đúng","Lệch")))');
  responseSheet.getRange('A:A').setNumberFormat('dd/mm/yyyy hh:mm');
  responseSheet.getRange('H:H').setNumberFormat('dd/mm/yyyy');
  responseSheet.getRange('C:G').setNumberFormat('0');
  responseSheet.autoResizeColumns(1, 10);

  const daily = ss.insertSheet('Tổng hợp ngày');
  buildSummarySheet_(daily, 'TỔNG HỢP KẾT QUẢ KIỂM TRA CƯ TRÚ THEO NGÀY', 'Ngày xem');

  const weekly = ss.insertSheet('Tổng hợp tuần');
  buildSummarySheet_(weekly, 'TỔNG HỢP KẾT QUẢ KIỂM TRA CƯ TRÚ THEO TUẦN', 'Tuần bắt đầu (Thứ Sáu)');
  weekly.getRange('B2').setFormula('=TODAY()-MOD(WEEKDAY(TODAY())-6,7)');

  const dash = ss.insertSheet('Dashboard', 0);
  buildDashboard_(dash);
  daily.getRange('B2').setFormula('=Dashboard!B3');
  weekly.getRange('B2').setFormula('=Dashboard!B4');

  props.setProperties({
    FORM_ID: form.getId(),
    SPREADSHEET_ID: ss.getId(),
    FORM_URL: form.getPublishedUrl(),
    EDIT_FORM_URL: form.getEditUrl(),
    SHEET_URL: ss.getUrl()
  });

  Logger.log('FORM NHẬP LIỆU: ' + form.getPublishedUrl());
  Logger.log('SHEET DASHBOARD: ' + ss.getUrl());
  Logger.log('LINK CHỈNH SỬA FORM: ' + form.getEditUrl());
}

function waitForResponseSheet_(ss) {
  for (let i = 0; i < 15; i++) {
    const sheet = ss.getSheets().find(s => /Form Responses|Câu trả lời biểu mẫu/i.test(s.getName()));
    if (sheet) return sheet;
    Utilities.sleep(1000);
  }
  throw new Error('Chua tim thay trang phan hoi cua Google Form. Hay kiem tra lai lien ket Form va Spreadsheet.');
}

function addInteger_(form, title) {
  form.addTextItem()
    .setTitle(title)
    .setRequired(true)
    .setValidation(FormApp.createTextValidation()
      .requireWholeNumber()
      .requireNumberGreaterThanOrEqualTo(0)
      .setHelpText('Chỉ nhập số nguyên không âm.')
      .build());
}

function buildSummarySheet_(sheet, title, dateLabel) {
  sheet.getRange('A1:F1').merge().setValue(title).setFontWeight('bold').setFontSize(14);
  sheet.getRange('A2').setValue(dateLabel);
  if (dateLabel === 'Ngày xem') sheet.getRange('B2').setFormula('=TODAY()');
  sheet.getRange('B2').setNumberFormat('dd/mm/yyyy');
  sheet.getRange('A4:G4').setValues([['Mã CSKV','Họ và tên','Lượt hộ kiểm tra','Lượt nhân khẩu','Có mặt','Vắng mặt','Hồ sơ/tài liệu số hoá']]);
  CSKV.forEach((person, i) => {
    const row = i + 5;
    sheet.getRange(row, 1, 1, 2).setValues([[person[0], person[1]]]);
    const criteria = dateLabel === 'Ngày xem'
      ? `'Dữ liệu nhập'!$A:$A,">="&$B$2,'Dữ liệu nhập'!$A:$A,"<"&$B$2+1`
      : `'Dữ liệu nhập'!$A:$A,">="&$B$2,'Dữ liệu nhập'!$A:$A,"<"&$B$2+7`;
    for (let col = 3; col <= 7; col++) {
      const sourceCol = columnLetter_(col);
      sheet.getRange(row, col).setFormula(`=SUMIFS('Dữ liệu nhập'!$${sourceCol}:$${sourceCol},'Dữ liệu nhập'!$B:$B,$A${row},${criteria})`);
    }
  });
  sheet.getRange('A15:B15').merge().setValue('TOÀN ĐƠN VỊ');
  sheet.getRange('C15:G15').setFormulas([['=SUM(C5:C14)','=SUM(D5:D14)','=SUM(E5:E14)','=SUM(F5:F14)','=SUM(G5:G14)']]);
  sheet.getRange('A4:G4').setFontWeight('bold').setBackground('#d9ead3');
  sheet.getRange('A15:G15').setFontWeight('bold').setBackground('#fff2cc');
  sheet.setFrozenRows(4);
  sheet.autoResizeColumns(1, 6);
}

function buildDashboard_(dash) {
  dash.getRange('A1:N1').merge()
    .setValue("DASHBOARD KIỂM TRA CƯ TRÚ - CÔNG AN PHƯỜNG B'LAO")
    .setFontWeight('bold').setFontSize(16);
  dash.getRange('A3:B4').setValues([['Ngày xem', ''], ['Tuần bắt đầu (Thứ Sáu)', '']]);
  dash.getRange('B3').setFormula('=TODAY()').setNumberFormat('dd/mm/yyyy');
  dash.getRange('B4').setFormula('=B3-MOD(WEEKDAY(B3)-6,7)').setNumberFormat('dd/mm/yyyy');
  dash.getRange('A6:B6').setValues([['CHỈ TIÊU TRONG NGÀY', 'KẾT QUẢ']]);
  dash.getRange('A7:A11').setValues([['Lượt hộ kiểm tra'],['Lượt nhân khẩu'],['Có mặt'],['Vắng mặt'],['Hồ sơ/tài liệu số hoá']]);
  dash.getRange('B7:B11').setFormulas([
    ["='Tổng hợp ngày'!C15"],["='Tổng hợp ngày'!D15"],
    ["='Tổng hợp ngày'!E15"],["='Tổng hợp ngày'!F15"],["='Tổng hợp ngày'!G15"]
  ]);
  dash.getRange('D6:E6').setValues([['CHỈ TIÊU TRONG TUẦN', 'KẾT QUẢ']]);
  dash.getRange('D7:D11').setValues([['Lượt hộ kiểm tra'],['Lượt nhân khẩu'],['Có mặt'],['Vắng mặt'],['Hồ sơ/tài liệu số hoá']]);
  dash.getRange('E7:E11').setFormulas([
    ["='Tổng hợp tuần'!C15"],["='Tổng hợp tuần'!D15"],
    ["='Tổng hợp tuần'!E15"],["='Tổng hợp tuần'!F15"],["='Tổng hợp tuần'!G15"]
  ]);

  dash.getRange('A13:G13').merge().setValue('CHI TIẾT THEO CSKV - NGÀY ĐANG CHỌN');
  dash.getRange('A14:G14').setValues([['Mã CSKV','Họ và tên','Lượt hộ','Lượt nhân khẩu','Có mặt','Vắng mặt','Hồ sơ số hoá']]);
  dash.getRange('H13:N13').merge().setValue('CHI TIẾT THEO CSKV - TUẦN ĐANG CHỌN');
  dash.getRange('H14:N14').setValues([['Mã CSKV','Họ và tên','Lượt hộ','Lượt nhân khẩu','Có mặt','Vắng mặt','Hồ sơ số hoá']]);
  for (let i = 0; i < CSKV.length; i++) {
    const r = 15 + i;
    const source = 5 + i;
    for (let c = 0; c < 7; c++) {
      dash.getRange(r, 1 + c).setFormula(`='Tổng hợp ngày'!${columnLetter_(1+c)}${source}`);
      dash.getRange(r, 8 + c).setFormula(`='Tổng hợp tuần'!${columnLetter_(1+c)}${source}`);
    }
  }

  dash.getRange('A6:B6').setFontWeight('bold').setBackground('#d9ead3');
  dash.getRange('D6:E6').setFontWeight('bold').setBackground('#d9ead3');
  dash.getRange('A14:G14').setFontWeight('bold').setBackground('#d9ead3');
  dash.getRange('H14:N14').setFontWeight('bold').setBackground('#d9ead3');
  dash.getRange('A13:G13').setFontWeight('bold');
  dash.getRange('H13:N13').setFontWeight('bold');
  dash.getRange('A26:N26').merge().setValue('Lưu ý: “Lượt hộ/nhân khẩu” là số liệu cộng dồn theo từng lần kiểm tra, không phải số hộ hoặc nhân khẩu duy nhất. Số hồ sơ/tài liệu số hoá là tổng số nhập ở các phiếu trong kỳ. Mỗi lần/đợt kiểm tra gửi một phiếu.');
  dash.getRange('A26').setWrap(true).setFontStyle('italic');
  dash.setFrozenRows(4);
  dash.autoResizeColumns(1, 13);
  dash.setColumnWidth(2, 190);
  dash.setColumnWidth(9, 190);
}

function onEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  if (sheet.getName() !== 'Dashboard' || e.range.getA1Notation() !== 'B3') return;
  const date = e.range.getValue();
  if (!(date instanceof Date) || isNaN(date.getTime())) return;
  const ss = e.source;
  ss.getSheetByName('Tổng hợp ngày').getRange('B2').setValue(date);
  ss.getSheetByName('Tổng hợp tuần').getRange('B2').setValue(new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 2) % 7)));
}

function columnLetter_(column) {
  let result = '';
  while (column > 0) {
    const rem = (column - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    column = Math.floor((column - 1) / 26);
  }
  return result;
}
