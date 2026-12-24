/**
 * Theo doi kiem tra cu tru - Cong an phuong B'Lao
 * Chay ham setupHeThong() mot lan de tao Google Form va Google Sheets.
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
    throw new Error('He thong da duoc tao. Xem ID trong Script Properties de tranh tao trung lap.');
  }

  const ss = SpreadsheetApp.create("Theo dõi kiểm tra cư trú - Công an phường B'Lao");
  const form = FormApp.create("BÁO CÁO KIỂM TRA CƯ TRÚ HẰNG NGÀY - CÔNG AN PHƯỜNG B'Lao");
  form.setDescription('CBCS nhập số liệu sau mỗi lần hoặc mỗi đợt kiểm tra. Không nhập thông tin định danh hoặc nội dung chi tiết về người dân.');
  form.setConfirmationMessage('Đã ghi nhận số liệu. Cảm ơn đồng chí!');
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setShowLinkToRespondAgain(true);

  form.addListItem()
    .setTitle('Mã số CSKV')
    .setChoiceValues(CSKV.map(x => x[0]))
    .setRequired(true)
    .setHelpText('01 Trương Hồng Quang; 02 Vũ Mạnh Đông; 03 Vũ Việt Đức; 04 Đặng Đình Đức; 05 Đinh Gia Bảo; 06 Hoàng Xuân Trường; 07 Trần Mạnh Hà; 08 Lương Minh Thiện Hoàng; 09 Nguyễn Đăng Quyền; 10 Phan Văn Thảo.');

  addNumber_(form, 'Số hộ đã kiểm tra');
  addNumber_(form, 'Tổng số nhân khẩu');
  addNumber_(form, 'Số nhân khẩu có mặt');
  addNumber_(form, 'Số nhân khẩu vắng mặt');

  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  Utilities.sleep(1500);

  const responseSheet = ss.getSheets().find(s => /Form Responses|Câu trả lời biểu mẫu/i.test(s.getName())) || ss.getSheets()[0];
  responseSheet.setName('Dữ liệu nhập');
  responseSheet.setFrozenRows(1);
  responseSheet.getRange(1, 1, 1, 9).setValues([[
    'Thời gian gửi', 'Mã số CSKV', 'Số hộ', 'Tổng nhân khẩu',
    'Có mặt', 'Vắng mặt', 'Tuần bắt đầu', 'Họ tên CSKV', 'Kiểm tra'
  ]]);
  responseSheet.getRange('G2').setFormula('=ARRAYFORMULA(IF(A2:A="","",INT(A2:A)-WEEKDAY(INT(A2:A),2)+1))');
  responseSheet.getRange('H2').setFormula('=ARRAYFORMULA(IF(B2:B="","",SWITCH(B2:B,"01","Trương Hồng Quang","02","Vũ Mạnh Đông","03","Vũ Việt Đức","04","Đặng Đình Đức","05","Đinh Gia Bảo","06","Hoàng Xuân Trường","07","Trần Mạnh Hà","08","Lương Minh Thiện Hoàng","09","Nguyễn Đăng Quyền","10","Phan Văn Thảo","Không xác định")))');
  responseSheet.getRange('I2').setFormula('=ARRAYFORMULA(IF(A2:A="","",IF(E2:E+F2:F=D2:D,"Đúng","Lệch")))');
  responseSheet.getRange('A:A').setNumberFormat('dd/mm/yyyy hh:mm');
  responseSheet.getRange('G:G').setNumberFormat('dd/mm/yyyy');
  responseSheet.getRange('C:F').setNumberFormat('0');
  responseSheet.autoResizeColumns(1, 9);

  const summary = ss.insertSheet('Tổng hợp tuần');
  summary.getRange('A1').setValue('TỔNG HỢP KẾT QUẢ KIỂM TRA CƯ TRÚ THEO TUẦN');
  summary.getRange('A2').setValue('Tuần bắt đầu (Thứ Hai)');
  summary.getRange('B2').setFormula('=TODAY()-WEEKDAY(TODAY(),2)+1');
  summary.getRange('B2').setNumberFormat('dd/mm/yyyy');
  summary.getRange('A4:F4').setValues([['Mã CSKV','Họ và tên','Số hộ','Tổng nhân khẩu','Có mặt','Vắng mặt']]);
  CSKV.forEach((person, i) => {
    const row = i + 5;
    summary.getRange(row, 1, 1, 2).setValues([[person[0], person[1]]]);
    summary.getRange(row, 3).setFormula(`=SUMIFS('Dữ liệu nhập'!$C:$C,'Dữ liệu nhập'!$B:$B,$A${row},'Dữ liệu nhập'!$A:$A,">="&$B$2,'Dữ liệu nhập'!$A:$A,"<"&$B$2+7)`);
    summary.getRange(row, 4).setFormula(`=SUMIFS('Dữ liệu nhập'!$D:$D,'Dữ liệu nhập'!$B:$B,$A${row},'Dữ liệu nhập'!$A:$A,">="&$B$2,'Dữ liệu nhập'!$A:$A,"<"&$B$2+7)`);
    summary.getRange(row, 5).setFormula(`=SUMIFS('Dữ liệu nhập'!$E:$E,'Dữ liệu nhập'!$B:$B,$A${row},'Dữ liệu nhập'!$A:$A,">="&$B$2,'Dữ liệu nhập'!$A:$A,"<"&$B$2+7)`);
    summary.getRange(row, 6).setFormula(`=SUMIFS('Dữ liệu nhập'!$F:$F,'Dữ liệu nhập'!$B:$B,$A${row},'Dữ liệu nhập'!$A:$A,">="&$B$2,'Dữ liệu nhập'!$A:$A,"<"&$B$2+7)`);
  });
  summary.getRange('A15:B15').merge().setValue('TOÀN ĐƠN VỊ');
  summary.getRange('C15:F15').setFormulas([['=SUM(C5:C14)','=SUM(D5:D14)','=SUM(E5:E14)','=SUM(F5:F14)']]);
  summary.getRange('A1:F1').merge().setFontWeight('bold').setFontSize(14);
  summary.getRange('A4:F4').setFontWeight('bold').setBackground('#d9ead3');
  summary.getRange('A15:F15').setFontWeight('bold').setBackground('#fff2cc');
  summary.setFrozenRows(4);
  summary.autoResizeColumns(1, 6);

  const dash = ss.insertSheet('Dashboard', 0);
  dash.getRange('A1:F1').merge().setValue("DASHBOARD KIỂM TRA CƯ TRÚ - CÔNG AN PHƯỜNG B'Lao");
  dash.getRange('A1').setFontWeight('bold').setFontSize(16);
  dash.getRange('A3:B3').setValues([['Tuần bắt đầu','']]);
  dash.getRange('B3').setFormula("='Tổng hợp tuần'!B2").setNumberFormat('dd/mm/yyyy');
  dash.getRange('A5:B9').setValues([
    ['Chỉ tiêu','Kết quả'],
    ['Tổng số hộ',''],
    ['Tổng nhân khẩu',''],
    ['Có mặt',''],
    ['Vắng mặt','']
  ]);
  dash.getRange('B6:B9').setFormulas([
    ["='Tổng hợp tuần'!C15"],
    ["='Tổng hợp tuần'!D15"],
    ["='Tổng hợp tuần'!E15"],
    ["='Tổng hợp tuần'!F15"]
  ]);
  dash.getRange('A5:B5').setFontWeight('bold').setBackground('#d9ead3');
  dash.getRange('A12').setValue('KẾT QUẢ THEO TỪNG CSKV');
  dash.getRange('A13:F13').setFormula("='Tổng hợp tuần'!A4");
  dash.getRange('A14:F23').setFormula("='Tổng hợp tuần'!A5");
  // Rebuild dashboard table with direct cell links.
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 6; c++) {
      dash.getRange(14 + r, 1 + c).setFormula(`='Tổng hợp tuần'!${columnLetter_(1+c)}${5+r}`);
    }
  }
  dash.getRange('A13:F13').setFontWeight('bold').setBackground('#d9ead3');
  const chart = dash.newChart()
    .setChartType(Charts.ChartType.BAR)
    .addRange(summary.getRange('B4:C14'))
    .setPosition(3, 4, 0, 0)
    .setOption('title', 'Số hộ kiểm tra theo CSKV')
    .setOption('legend', { position: 'none' })
    .build();
  dash.insertChart(chart);
  dash.autoResizeColumns(1, 6);

  props.setProperties({
    FORM_ID: form.getId(),
    SPREADSHEET_ID: ss.getId(),
    FORM_URL: form.getPublishedUrl(),
    EDIT_FORM_URL: form.getEditUrl(),
    SHEET_URL: ss.getUrl()
  });

  Logger.log('FORM NHẬP LIỆU: ' + form.getPublishedUrl());
  Logger.log('SHEET THEO DÕI: ' + ss.getUrl());
  Logger.log('LINK CHỈNH SỬA FORM: ' + form.getEditUrl());
}

function addNumber_(form, title) {
  form.addTextItem()
    .setTitle(title)
    .setRequired(true)
    .setValidation(FormApp.createTextValidation()
      .requireNumberGreaterThanOrEqualTo(0)
      .setHelpText('Chỉ nhập số nguyên không âm.')
      .build());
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
