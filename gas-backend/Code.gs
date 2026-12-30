/**
 * SID Kepegawaian — Google Apps Script Backend (Google Sheets + Google Drive)
 * Deploy sebagai Web App:
 *   - Execute as: Me
 *   - Who has access: Anyone
 */

const PROP_SS_ID = 'SID_SPREADSHEET_ID';
const PROP_ROOT_FOLDER_ID = 'SID_DRIVE_ROOT_ID';
const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 jam

const COLLECTIONS = [
  'users',
  'pegawai',
  'dokumen',
  'presensi',
  'cuti',
  'riwayat',
  'pensiunMutasi',
  'kinerja',
  'kebutuhanGuru',
  'surat',
  'pesan',
  'perubahanData',
  'hariLibur',
  'auditLog',
];

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'ping';
  if (action === 'ping') {
    return jsonResponse({ ok: true, service: 'SID Kepegawaian GAS + Drive API', timestamp: new Date().toISOString() });
  }
  return jsonResponse({ ok: false, error: 'Aksi GET tidak dikenal' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const action = body.action || '';
    const token = body.token || '';
    const payload = body.payload || {};

    if (action === 'ping') {
      return jsonResponse({ ok: true, service: 'SID Kepegawaian GAS + Drive API' });
    }

    if (action === 'login') {
      return handleLogin(payload);
    }

    // Semua aksi lain wajib memiliki sesi token valid
    const session = verifySession(token);
    if (!session) {
      return jsonResponse({ ok: false, error: 'Sesi tidak valid atau kedaluwarsa. Silakan login ulang.' });
    }

    if (action === 'bootstrap') {
      return jsonResponse({ ok: true, data: readAllState(session.role, session.pegawaiId) });
    }

    if (action === 'syncCollection') {
      const name = payload.collection;
      const rows = payload.rows || [];
      if (COLLECTIONS.indexOf(name) === -1) {
        return jsonResponse({ ok: false, error: 'Koleksi tidak valid' });
      }
      // RBAC check sederhana di server
      if (session.role === 'user' && ['users', 'pegawai', 'kebutuhanGuru'].indexOf(name) !== -1) {
        return jsonResponse({ ok: false, error: 'Akses ditolak untuk peran User' });
      }
      writeCollection(name, rows);
      return jsonResponse({ ok: true });
    }

    if (action === 'updateSettings') {
      if (session.role !== 'super_admin') {
        return jsonResponse({ ok: false, error: 'Hanya Super Admin yang dapat mengubah pengaturan' });
      }
      writeKvSheet('settings', payload.settings || {});
      return jsonResponse({ ok: true });
    }

    if (action === 'uploadFile') {
      const res = saveFileToDrive(payload);
      return jsonResponse({ ok: true, data: res });
    }

    if (action === 'backupToDrive') {
      if (session.role !== 'super_admin') {
        return jsonResponse({ ok: false, error: 'Hanya Super Admin yang dapat membuat backup Drive' });
      }
      const res = createDriveBackup();
      return jsonResponse({ ok: true, data: res });
    }

    return jsonResponse({ ok: false, error: 'Action tidak dikenal: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

/**
 * Jalankan fungsi setup() SEKALI dari editor Apps Script untuk membuat
 * folder Google Drive (/SID_KEPEGAWAIAN/) dan Spreadsheet database.
 */
function setup() {
  const props = PropertiesService.getScriptProperties();
  let rootFolder;
  const existingFolderId = props.getProperty(PROP_ROOT_FOLDER_ID);
  if (existingFolderId) {
    rootFolder = DriveApp.getFolderById(existingFolderId);
  } else {
    rootFolder = DriveApp.createFolder('SID_KEPEGAWAIAN');
    rootFolder.createFolder('dokumen');
    rootFolder.createFolder('backup');
    props.setProperty(PROP_ROOT_FOLDER_ID, rootFolder.getId());
  }

  let ss;
  const existingSsId = props.getProperty(PROP_SS_ID);
  if (existingSsId) {
    ss = SpreadsheetApp.openById(existingSsId);
  } else {
    ss = SpreadsheetApp.create('DB_SID_Kepegawaian');
    DriveApp.getFileById(ss.getId()).moveTo(rootFolder);
    props.setProperty(PROP_SS_ID, ss.getId());
  }

  const allSheets = COLLECTIONS.concat(['settings', 'Sesi']);
  allSheets.forEach(function (name) {
    if (!ss.getSheetByName(name)) {
      const sh = ss.insertSheet(name);
      if (name === 'settings') {
        sh.getRange(1, 1, 1, 2).setValues([['key', 'value']]);
      } else if (name === 'Sesi') {
        sh.getRange(1, 1, 1, 5).setValues([['token', 'userId', 'role', 'pegawaiId', 'expiresAt']]);
      } else {
        sh.getRange(1, 1, 1, 2).setValues([['id', 'json']]);
      }
    }
  });

  // Seed akun default jika sheet users masih kosong
  const users = readCollection('users');
  if (users.length === 0) {
    writeCollection('users', [
      { id: 'u-1', username: 'superadmin', password: '123', role: 'super_admin', pegawaiId: 'pg-02', namaTampilan: 'Super Admin Sistem', status: 'aktif', lastLogin: '' },
      { id: 'u-2', username: 'admin.tu', password: '123', role: 'admin', pegawaiId: 'pg-06', namaTampilan: 'Bambang Irawan (Admin TU)', status: 'aktif', lastLogin: '' },
    ]);
  }

  Logger.log('Setup selesai. Folder Drive ID: ' + rootFolder.getId() + ' | Spreadsheet ID: ' + ss.getId());
}

function getSpreadsheet() {
  const id = PropertiesService.getScriptProperties().getProperty(PROP_SS_ID);
  if (!id) throw new Error('Database belum di-setup. Jalankan fungsi setup() di Apps Script.');
  return SpreadsheetApp.openById(id);
}

function readCollection(name) {
  const ss = getSpreadsheet();
  const sh = ss.getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  const values = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues();
  const out = [];
  for (let i = 0; i < values.length; i++) {
    const raw = values[i][1];
    if (raw) {
      try { out.push(JSON.parse(raw)); } catch (e) {}
    }
  }
  return out;
}

function writeCollection(name, rows) {
  const ss = getSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, 2).setValues([['id', 'json']]);
  }
  if (sh.getLastRow() > 1) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 2).clearContent();
  }
  if (rows && rows.length > 0) {
    const matrix = rows.map(function (r) { return [r.id || '', JSON.stringify(r)]; });
    sh.getRange(2, 1, matrix.length, 2).setValues(matrix);
  }
}

function readKvSheet(name) {
  const ss = getSpreadsheet();
  const sh = ss.getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return null;
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues();
  const obj = {};
  rows.forEach(function (r) {
    if (r[0]) {
      try { obj[r[0]] = JSON.parse(r[1]); } catch (e) { obj[r[0]] = r[1]; }
    }
  });
  return obj;
}

function writeKvSheet(name, obj) {
  const ss = getSpreadsheet();
  const sh = ss.getSheetByName(name);
  if (!sh) return;
  if (sh.getLastRow() > 1) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 2).clearContent();
  }
  const entries = Object.keys(obj).map(function (k) { return [k, JSON.stringify(obj[k])]; });
  if (entries.length > 0) {
    sh.getRange(2, 1, entries.length, 2).setValues(entries);
  }
}

function handleLogin(payload) {
  const username = String(payload.username || '').trim().toLowerCase();
  const password = String(payload.password || '');
  const users = readCollection('users');
  const found = users.find(function (u) {
    return String(u.username || '').toLowerCase() === username;
  });
  if (!found) return jsonResponse({ ok: false, error: 'Username / NIP tidak ditemukan.' });
  if (found.status !== 'aktif') return jsonResponse({ ok: false, error: 'Akun tidak aktif atau terkunci.' });
  if (found.password !== password) return jsonResponse({ ok: false, error: 'Kata sandi tidak sesuai.' });

  const token = Utilities.getUuid();
  const sessionObj = {
    token: token,
    userId: found.id,
    role: found.role,
    pegawaiId: found.pegawaiId || '',
    expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000,
  };
  CacheService.getScriptCache().put('SESI_' + token, JSON.stringify(sessionObj), SESSION_TTL_SECONDS);
  const ss = getSpreadsheet();
  ss.getSheetByName('Sesi').appendRow([token, found.id, found.role, found.pegawaiId || '', sessionObj.expiresAt]);

  return jsonResponse({
    ok: true,
    token: token,
    user: found,
    data: readAllState(found.role, found.pegawaiId),
  });
}

function verifySession(token) {
  if (!token) return null;
  const cached = CacheService.getScriptCache().get('SESI_' + token);
  if (cached) {
    const parsed = JSON.parse(cached);
    if (parsed.expiresAt > Date.now()) return parsed;
  }
  const sh = getSpreadsheet().getSheetByName('Sesi');
  if (!sh || sh.getLastRow() < 2) return null;
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues();
  for (let i = rows.length - 1; i >= 0; i--) {
    if (rows[i][0] === token && Number(rows[i][4]) > Date.now()) {
      return { token: rows[i][0], userId: rows[i][1], role: rows[i][2], pegawaiId: rows[i][3], expiresAt: Number(rows[i][4]) };
    }
  }
  return null;
}

function readAllState(role, pegawaiId) {
  const state = {};
  COLLECTIONS.forEach(function (c) {
    let rows = readCollection(c);
    if (role === 'user' && c === 'users') {
      rows = rows.filter(function (u) { return u.pegawaiId === pegawaiId; });
    }
    state[c] = rows;
  });
  state.settings = readKvSheet('settings');
  return state;
}

function saveFileToDrive(payload) {
  const rootId = PropertiesService.getScriptProperties().getProperty(PROP_ROOT_FOLDER_ID);
  const root = DriveApp.getFolderById(rootId);
  const docFolders = root.getFoldersByName('dokumen');
  const folder = docFolders.hasNext() ? docFolders.next() : root.createFolder('dokumen');

  const base64 = String(payload.base64Data || '').split(',').pop();
  const mimeType = payload.mimeType || 'application/pdf';
  const fileName = payload.fileName || ('dokumen_' + Date.now() + '.pdf');
  const blob = Utilities.newBlob(Utilities.base64Decode(base64), mimeType, fileName);
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  return { fileId: file.getId(), fileUrl: file.getUrl() };
}

function createDriveBackup() {
  const rootId = PropertiesService.getScriptProperties().getProperty(PROP_ROOT_FOLDER_ID);
  const root = DriveApp.getFolderById(rootId);
  const bkpFolders = root.getFoldersByName('backup');
  const folder = bkpFolders.hasNext() ? bkpFolders.next() : root.createFolder('backup');

  const snapshot = readAllState('super_admin', '');
  const fileName = 'backup_sid_kepegawaian_' + new Date().toISOString().slice(0, 10) + '.json';
  const file = folder.createFile(fileName, JSON.stringify(snapshot, null, 2), MimeType.PLAIN_TEXT);
  return { fileId: file.getId(), fileUrl: file.getUrl(), fileName: fileName };
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
