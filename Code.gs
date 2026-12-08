/**
 * АвтоДеталь Про — приём заявок с лендинга в Google Таблицу.
 *
 * Возможности:
 * — принимает JSON в теле запроса (text/plain), URL-encoded и multipart;
 * — читает поля как из e.postData.contents, так и из e.parameter;
 * — пишет заявку новой строкой на лист «Заявки».
 *
 * Как обновить:
 * 1. Замените весь код в редакторе Apps Script на этот файл.
 * 2. Сохраните проект.
 * 3. Разверните новую версию:
 *    Развернуть → Управление развёртываниями → изменить текущее →
 *    Версия: «Новая версия» → Развернуть.
 *    URL веб-приложения при этом остаётся прежним.
 */

const SHEET_NAME = 'Заявки';

const HEADERS = [
  'Дата и время',
  'Имя',
  'Контакт',
  'Выбранный комплект / кнопка',
  'Источник',
  'Страница'
];

function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(30000);

    const sheet = getOrCreateSheet_();
    const data = parseIncoming_(e);

    const datetime = pick_(data, ['datetime', 'date', 'timestamp', 'Дата и время', 'Дата'])
      || Utilities.formatDate(new Date(), 'Europe/Moscow', 'dd.MM.yyyy HH:mm');

    const name = pick_(data, ['name', 'Name', 'Имя']);
    const contact = pick_(data, ['contact', 'Contact', 'phone', 'Phone', 'tel', 'Телефон', 'telegram', 'Telegram']);

    const source = pick_(data, ['source', 'Source', 'Источник', 'button', 'Кнопка']);

    const item = pick_(data, [
      'item',
      'Item',
      'kit',
      'Kit',
      'complect',
      'Комплект',
      'Выбранный комплект',
      'Выбранный комплект / кнопка'
    ]) || source || 'Не указано';

    const page = pick_(data, ['page', 'Page', 'Страница']);

    // A: дата и время, B: имя, C: контакт, D: комплект/кнопка, E: источник, F: страница
    sheet.appendRow([datetime, name, contact, item, source, page]);

    console.log('Новая заявка: ' + JSON.stringify({
      datetime: datetime,
      name: name,
      contact: contact,
      item: item,
      source: source,
      page: page
    }));

    return jsonResponse_({ ok: true });
  } catch (error) {
    console.error('Ошибка записи заявки: ' + error);
    return jsonResponse_({ ok: false, error: String(error) });
  } finally {
    try {
      lock.releaseLock();
    } catch (releaseError) {
      console.warn('Не удалось освободить блокировку: ' + releaseError);
    }
  }
}

function doGet() {
  return jsonResponse_({
    ok: true,
    service: 'АвтоДеталь Про',
    message: 'Сервис приёма заявок работает. Отправляйте данные методом POST.'
  });
}

/**
 * Универсально собирает входящие данные:
 * 1) параметры запроса (application/x-www-form-urlencoded, multipart) — e.parameter;
 * 2) JSON-тело (text/plain) — e.postData.contents;
 * 3) на всякий случай вручную разбирает URL-encoded строку из тела.
 */
function parseIncoming_(e) {
  const data = {};

  if (!e) return data;

  const params = e.parameter || {};
  Object.keys(params).forEach(function (key) {
    data[key] = params[key];
  });

  const raw = e.postData && e.postData.contents ? e.postData.contents : '';
  if (!raw) return data;

  let parsed = null;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    parsed = null;
  }

  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    Object.keys(parsed).forEach(function (key) {
      const value = parsed[key];
      if (value !== undefined && value !== null) {
        data[key] = typeof value === 'string' ? value : String(value);
      }
    });
    return data;
  }

  // Резервный разбор строки name=...&contact=...&item=...
  // Для multipart-тела этот шаг пропускаем: параметры уже пришли в e.parameter.
  if (raw.charAt(0) !== '-') {
    raw.split('&').forEach(function (pair) {
      if (!pair) return;
      const separator = pair.indexOf('=');
      if (separator === -1) return;

      const key = decodeValue_(pair.slice(0, separator));
      const value = decodeValue_(pair.slice(separator + 1));

      if (key && data[key] === undefined) {
        data[key] = value;
      }
    });
  }

  return data;
}

function decodeValue_(value) {
  try {
    return decodeURIComponent(String(value).replace(/\+/g, ' '));
  } catch (error) {
    return String(value);
  }
}

function pick_(data, keys) {
  for (let i = 0; i < keys.length; i += 1) {
    const value = data[keys[i]];

    if (value === undefined || value === null) continue;
    if (typeof value === 'object') continue;

    const text = String(value).trim();
    if (text !== '') return text;
  }

  return '';
}

/**
 * Возвращает лист «Заявки», создавая его при необходимости.
 * SpreadsheetApp.getActiveSpreadsheet() используется без ручного ID таблицы.
 */
function getOrCreateSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);

    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange
      .setFontWeight('bold')
      .setFontColor('#FFFFFF')
      .setBackground('#FF5500')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle');

    sheet.setFrozenRows(1);
    sheet.setRowHeight(1, 34);

    sheet.setColumnWidth(1, 160);
    sheet.setColumnWidth(2, 180);
    sheet.setColumnWidth(3, 240);
    sheet.setColumnWidth(4, 320);
    sheet.setColumnWidth(5, 260);
    sheet.setColumnWidth(6, 220);

    if (sheet.getMaxRows() > 1) {
      sheet.getRange(2, 1, sheet.getMaxRows() - 1, HEADERS.length)
        .setVerticalAlignment('top')
        .setWrap(true);
    }
  }

  return sheet;
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
