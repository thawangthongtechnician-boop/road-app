/*************************************************************************
 * ระบบข้อมูลทางหลวงท้องถิ่นและงานซ่อมบำรุง
 * เทศบาลตำบลท่าวังทอง อำเภอเมืองพะเยา จังหวัดพะเยา
 * ไฟล์    : Code.gs
 * เวอร์ชัน : 6.1 (API สำหรับ PWA บน GitHub Pages + บันทึกชื่อผู้ใช้จริงใน Log)
 *************************************************************************/

const APP_VERSION = '6.1';

const CONFIG = {
  SPREADSHEET_ID : '',
  DATA_SHEET     : 'RoadData',
  LOG_SHEET      : 'Log',
  TRASH_SHEET    : 'Trash',
  REPAIR_SHEET   : 'Repairs',
  MATERIAL_SHEET : 'RepairMaterials',
  USER_SHEET     : 'Users',

  APP_TITLE : 'ระบบข้อมูลทางหลวงท้องถิ่น',
  ORG_NAME  : 'เทศบาลตำบลท่าวังทอง',
  ORG_SUB   : 'อำเภอเมืองพะเยา จังหวัดพะเยา',

  MAP_CENTER : [19.193269, 99.932216],
  MAP_ZOOM   : 14,

  SESSION_HOURS : 8,

  IMAGE_FOLDER_NAME  : 'RoadImages_ThaWangThong',
  REPAIR_FOLDER_NAME : 'RepairImages_ThaWangThong',
  REPORT_FOLDER_NAME : 'RoadReports_ThaWangThong',
  DOC_ROOT_FOLDER    : 'RoadDocuments_ThaWangThong',

  MAX_IMAGES : 6,
  MIN_IMAGES : 1,
  SHOW_MAIN_DAYS : 30,

  VILLAGES : [
    'หมู่ที่ 1 บ้านเจดีย์งาม', 'หมู่ที่ 2 บ้านห้วยน้ำขาว', 'หมู่ที่ 3 บ้านป่าแดง',
    'หมู่ที่ 4 บ้านหนองบึง', 'หมู่ที่ 5 บ้านศาลา', 'หมู่ที่ 6 บ้านดอกบัว',
    'หมู่ที่ 7 บ้านดอกบัว', 'หมู่ที่ 8 บ้านเชียงทอง', 'หมู่ที่ 9 บ้านร่องจ้อง',
    'หมู่ที่ 10 บ้านดอกบัว', 'หมู่ที่ 11 บ้านดอกบัว', 'หมู่ที่ 12 บ้านท่าจำบอน',
    'หมู่ที่ 13 บ้านห้วยน้ำขาว', 'หมู่ที่ 14 บ้านสันขะเจ๊าะ'
  ],

  SURFACE_TYPES : [
    { name: 'คอนกรีตเสริมเหล็ก',   color: '#546E7A' },
    { name: 'ลาดยาง (Asphaltic)', color: '#1A237E' },
    { name: 'ลูกรัง',              color: '#E65100' },
    { name: 'หินคลุก',             color: '#9E9E9E' },
    { name: 'ดิน',                 color: '#795548' },
    { name: 'คสล.-ลูกรัง',          color: '#8D6E63' },
    { name: 'ลาดยาง-คสล.',          color: '#37474F' }
  ],

  STATUS_LIST : ['ใช้งานดี', 'ชำรุดเล็กน้อย', 'ชำรุดหนัก', 'อยู่ระหว่างซ่อม'],

  REPAIR_TYPES : [
    { name: 'ปะหลุม/ซ่อมผิวทาง',        color: '#E53935' },
    { name: 'ปูผิวทางใหม่',             color: '#8E24AA' },
    { name: 'เสริมไหล่ทาง',             color: '#FB8C00' },
    { name: 'วางท่อระบายน้ำ',           color: '#039BE5' },
    { name: 'ซ่อมคอสะพาน',             color: '#00897B' },
    { name: 'ตัดหญ้า/ถางป่าสองข้างทาง', color: '#43A047' },
    { name: 'ตีเส้นจราจร/ป้ายเตือน',    color: '#F9A825' },
    { name: 'ซ่อมไฟฟ้าส่องสว่าง',        color: '#FFB300' },
    { name: 'อื่น ๆ',                   color: '#757575' }
  ],

  BUDGET_SOURCES : ['งบเทศบาล', 'เงินอุดหนุนเฉพาะกิจ', 'อบจ.พะเยา',
                    'กรมทางหลวงชนบท', 'เงินสะสม', 'งบกลาง/ภัยพิบัติ', 'อื่น ๆ'],

  REPAIR_STATUS : ['รอดำเนินการ', 'กำลังดำเนินการ', 'เสร็จสิ้น', 'ชะลอ/ระงับ'],

  MATERIALS : [
    'ปูนซีเมนต์', 'ทราย', 'หิน 3/4', 'หินคลุก', 'ลูกรัง',
    'ยางมะตอยสำเร็จรูป', 'ยางแอสฟัลต์อิมัลชัน', 'คอนกรีตผสมเสร็จ',
    'เหล็กเส้นกลม', 'เหล็กข้ออ้อย', 'ตะแกรงเหล็ก (Wire Mesh)',
    'ท่อ คสล. 0.30 ม.', 'ท่อ คสล. 0.40 ม.', 'ท่อ คสล. 0.60 ม.',
    'ท่อ คสล. 0.80 ม.', 'ท่อ คสล. 1.00 ม.', 'บ่อพักสำเร็จรูป',
    'ฝาบ่อพัก คสล.', 'อิฐบล็อก', 'แผ่นพื้นสำเร็จรูป',
    'สีตีเส้นจราจร', 'ป้ายจราจร', 'เสาป้าย', 'หลักนำทาง',
    'โคมไฟถนน', 'หลอดไฟ LED', 'สายไฟ', 'น้ำมันเชื้อเพลิง', 'อื่น ๆ'
  ],

  UNITS : ['ถุง', 'ลบ.ม.', 'ตร.ม.', 'ตัน', 'กิโลกรัม', 'เส้น', 'ท่อน',
           'แผ่น', 'ต้น', 'อัน', 'ชุด', 'ลิตร', 'ถัง', 'ม้วน', 'เมตร']
};

const HEADERS = ['ID_Road','Road_Name','Village','Length_KM','Surface_Type','Width_M',
                 'Lat','Long','Image_URL','Status','Lat_End','Long_End','Route_Path',
                 'Line_Color','Update_At','Note','Doc_URL','Active'];

const LOG_HEADERS      = ['Timestamp','Action','ID_Road','Detail','User'];
const TRASH_HEADERS    = HEADERS.concat(['Deleted_At','Deleted_By']);
const REPAIR_HEADERS   = ['Repair_ID','ID_Road','Road_Name','Repair_Date','Repair_Type',
  'Description','Repair_Mode','Lat','Lng','Lat_End','Lng_End','Segment_Path',
  'Length_M','Area_SQM','Budget','Budget_Source','Contractor','Supervisor','Status',
  'Before_Images','After_Images','Show_Main','Created_At','Update_At','User','Active'];
const MATERIAL_HEADERS = ['Material_ID','Repair_ID','ID_Road','Material_Name',
                          'Quantity','Unit','Note','Created_At'];
const USER_HEADERS     = ['Username','Password','DisplayName','Role','Active','Created_At'];

const DOC_SUBFOLDERS = [
  '1-เอกสารขออนุญาต',
  '2-เอกสารแบบแปลน',
  '3-ภาพถ่าย',
  '4-เอกสารอื่นๆ'
];


/* ============================================================
 *  1. API สำหรับหน้าเว็บ (PWA ที่โฮสต์บน GitHub Pages)
 *  - หน้าเว็บเรียกด้วย fetch() แบบ POST (Content-Type: text/plain)
 *    เนื้อหา: {"fn":"ชื่อฟังก์ชัน","args":[...]}
 * ============================================================ */
const API_FUNCTIONS = {
  getConfig:getConfig,
  verifyPassword:verifyPassword, checkSession:checkSession, logout:logout,
  getUsers:getUsers, saveUser:saveUser, deleteUser:deleteUser, changePassword:changePassword,
  getRoadData:getRoadData, checkDuplicateId:checkDuplicateId, saveRoad:saveRoad,
  deleteRoad:deleteRoad, getTrash:getTrash, restoreRoad:restoreRoad,
  createRoadDocFolder:createRoadDocFolder, getRoadDocFolders:getRoadDocFolders,
  updateRoadDocUrl:updateRoadDocUrl,
  getRepairs:getRepairs, saveRepair:saveRepair, deleteRepair:deleteRepair,
  toggleShowMain:toggleShowMain,
  createRoadReportSheet:createRoadReportSheet, createSummaryReport:createSummaryReport,
  uploadImages:uploadImages, uploadRepairImages:uploadRepairImages,
  exportCsv:exportCsv, exportExcel:exportExcel, getLogs:getLogs
};

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  return jsonOut_({ ok:true, service:CONFIG.APP_TITLE, version:APP_VERSION,
                    msg:'API ทำงานปกติ — ใช้งานผ่านหน้าเว็บแอปบน GitHub Pages' });
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const fn = String(body.fn || '');
    if (!Object.prototype.hasOwnProperty.call(API_FUNCTIONS, fn))
      return jsonOut_({ __error:'ไม่รู้จักคำสั่ง: ' + fn });
    const args = Array.isArray(body.args) ? body.args : [];
    const result = API_FUNCTIONS[fn].apply(null, args);
    return jsonOut_({ __result: (result === undefined ? null : result) });
  } catch (err) {
    return jsonOut_({ __error: String(err && err.message ? err.message : err) });
  }
}

function getConfig() { return getClientConfig_(); }

function getClientConfig_() {
  return {
    version       : APP_VERSION,
    appTitle      : CONFIG.APP_TITLE,
    orgName       : CONFIG.ORG_NAME,
    orgSub        : CONFIG.ORG_SUB,
    mapCenter     : CONFIG.MAP_CENTER,
    mapZoom       : CONFIG.MAP_ZOOM,
    villages      : CONFIG.VILLAGES,
    surfaceTypes  : CONFIG.SURFACE_TYPES,
    statusList    : CONFIG.STATUS_LIST,
    maxImages     : CONFIG.MAX_IMAGES,
    minImages     : CONFIG.MIN_IMAGES,
    repairTypes   : CONFIG.REPAIR_TYPES,
    budgetSources : CONFIG.BUDGET_SOURCES,
    repairStatus  : CONFIG.REPAIR_STATUS,
    materials     : CONFIG.MATERIALS,
    units         : CONFIG.UNITS,
    showMainDays  : CONFIG.SHOW_MAIN_DAYS
  };
}


/* ============================================================
 *  2. ตัวช่วยเข้าถึงชีท
 * ============================================================ */
function getSS_() {
  return CONFIG.SPREADSHEET_ID
    ? SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
}

function getSheet_(name, headers) {
  const ss = getSS_();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers])
      .setFontWeight('bold').setBackground('#1A237E').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  } else if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers])
      .setFontWeight('bold').setBackground('#1A237E').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  }
  return sh;
}

function getDataSheet_()     { return getSheet_(CONFIG.DATA_SHEET,     HEADERS); }
function getLogSheet_()      { return getSheet_(CONFIG.LOG_SHEET,      LOG_HEADERS); }
function getTrashSheet_()    { return getSheet_(CONFIG.TRASH_SHEET,    TRASH_HEADERS); }
function getRepairSheet_()   { return getSheet_(CONFIG.REPAIR_SHEET,   REPAIR_HEADERS); }
function getMaterialSheet_() { return getSheet_(CONFIG.MATERIAL_SHEET, MATERIAL_HEADERS); }
function getUserSheet_()     { return getSheet_(CONFIG.USER_SHEET,     USER_HEADERS); }


/* ============================================================
 *  3. ติดตั้งระบบ
 * ============================================================ */
function initSystem() {
  getDataSheet_(); getLogSheet_(); getTrashSheet_();
  getRepairSheet_(); getMaterialSheet_();

  const uSh = getUserSheet_();
  if (uSh.getLastRow() < 2) {
    uSh.appendRow(['admin', 'admin1234', 'ผู้ดูแลระบบสูงสุด', 'admin', 'TRUE', new Date()]);
    uSh.appendRow(['tech',  'tech1234',  'เจ้าหน้าที่ช่าง',    'tech',  'TRUE', new Date()]);
    uSh.appendRow(['view',  'view1234',  'ผู้ใช้งานทั่วไป',    'view',  'TRUE', new Date()]);
  }

  getImageFolder_(); getRepairFolder_(); getReportFolder_(); getDocRootFolder_();
  setupMonthlyTrigger();

  writeLog_('INIT', '-', 'ติดตั้ง/อัปเดตระบบเวอร์ชัน ' + APP_VERSION, 'system');
  return 'ติดตั้งระบบเวอร์ชัน ' + APP_VERSION + ' เรียบร้อย';
}

function setupMonthlyTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'refreshShowMain') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('refreshShowMain').timeBased().onMonthDay(1).atHour(1).create();
  return 'ตั้งตัวจับเวลาเรียบร้อย';
}


/* ============================================================
 *  4. ล็อกอิน / Session / ผู้ใช้งาน
 * ============================================================ */
function verifyPassword(userOrPass, inputPass) {
  const sh = getUserSheet_();
  const last = sh.getLastRow();

  let targetUser = null, targetPass = '';
  if (inputPass === undefined || inputPass === null || inputPass === '') {
    targetPass = String(userOrPass || '').trim();
  } else {
    targetUser = String(userOrPass || '').trim();
    targetPass = String(inputPass || '').trim();
  }
  if (!targetPass) return { ok: false, msg: 'กรุณากรอกรหัสผ่าน' };

  let found = null;
  if (last >= 2) {
    const vals = sh.getRange(2, 1, last - 1, USER_HEADERS.length).getValues();
    for (let i = 0; i < vals.length; i++) {
      const r = vals[i];
      const u = String(r[0]).trim();
      const pwd = String(r[1]).trim();
      if (String(r[4]).toUpperCase() === 'FALSE') continue;
      if (targetUser) {
        if (u.toLowerCase() === targetUser.toLowerCase() && pwd === targetPass) {
          found = { username: u, name: r[2], role: r[3] }; break;
        }
      } else if (pwd === targetPass) {
        found = { username: u, name: r[2], role: r[3] }; break;
      }
    }
  }

  if (!found && !targetUser) {
    if (targetPass === 'admin1234') found = { username:'admin', name:'ผู้ดูแลระบบ', role:'admin' };
    else if (targetPass === 'tech1234') found = { username:'tech', name:'เจ้าหน้าที่', role:'tech' };
    else if (targetPass === 'view1234') found = { username:'view', name:'ผู้ใช้ทั่วไป', role:'view' };
  }
  if (!found) return { ok: false, msg: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' };

  const token = Utilities.getUuid();
  const exp = Date.now() + CONFIG.SESSION_HOURS * 3600 * 1000;
  PropertiesService.getScriptProperties()
    .setProperty('SESS_' + token, JSON.stringify({ user: found.username, role: found.role, exp: exp }));
  cleanupSessions_();

  const labels = { admin:'ผู้ดูแลระบบ', tech:'เจ้าหน้าที่', view:'ผู้ใช้ทั่วไป' };
  writeLog_('LOGIN', '-', 'เข้าสู่ระบบ: ' + found.username, found.username);
  return { ok:true, token:token, role:found.role, user:found.username,
           msg:'เข้าสู่ระบบสำเร็จ (' + (found.name || found.username) + ' · สิทธิ์' + (labels[found.role] || found.role) + ')' };
}

function getSessionObj_(token) {
  if (!token) return null;
  const raw = PropertiesService.getScriptProperties().getProperty('SESS_' + token);
  if (!raw) return null;
  try {
    const s = JSON.parse(raw);
    if (Date.now() > s.exp) {
      PropertiesService.getScriptProperties().deleteProperty('SESS_' + token);
      return null;
    }
    return s;
  } catch (e) { return null; }
}

function checkSession(token) {
  const s = getSessionObj_(token);
  return s ? { ok: true, role: s.role, user: s.user } : { ok: false };
}

let CURRENT_USER_ = '';   // ผู้ใช้ที่ล็อกอินอยู่ในคำขอนี้ (ตั้งค่าจาก session token)

function requireView_(token) {
  const s = getSessionObj_(token);
  if (!s) throw new Error('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่');
  CURRENT_USER_ = String(s.user || '');
  return s.role;
}
function requireTech_(token) {
  const r = requireView_(token);
  if (r !== 'admin' && r !== 'tech') throw new Error('ไม่มีสิทธิ์ดำเนินการ ต้องใช้สิทธิ์เจ้าหน้าที่ขึ้นไป');
  return r;
}
function requireAdmin_(token) {
  const r = requireView_(token);
  if (r !== 'admin') throw new Error('ไม่มีสิทธิ์ดำเนินการ ต้องใช้สิทธิ์ผู้ดูแลระบบ');
  return r;
}

function logout(token) {
  if (token) PropertiesService.getScriptProperties().deleteProperty('SESS_' + token);
  return { ok: true };
}

function cleanupSessions_() {
  const props = PropertiesService.getScriptProperties();
  const all = props.getProperties(), now = Date.now();
  Object.keys(all).forEach(function (k) {
    if (k.indexOf('SESS_') !== 0) return;
    try { if (now > JSON.parse(all[k]).exp) props.deleteProperty(k); }
    catch (e) { props.deleteProperty(k); }
  });
}

function getUsers(token) {
  requireAdmin_(token);
  const sh = getUserSheet_();
  const last = sh.getLastRow();
  if (last < 2) return { ok: true, users: [] };
  const vals = sh.getRange(2, 1, last - 1, USER_HEADERS.length).getValues();
  return { ok: true, users: vals.filter(function(r){ return String(r[0]).trim() !== ''; })
    .map(function (r) {
      return { username:String(r[0]), name:String(r[2]||''), role:String(r[3]||'view'),
               active:String(r[4]).toUpperCase() !== 'FALSE' };
    })};
}

function saveUser(payload) {
  requireAdmin_(payload.token);
  const d = payload.data || {};
  const u = String(d.username || '').trim().toLowerCase();
  const p = String(d.password || '').trim();
  const name = String(d.name || '').trim();
  const role = String(d.role || 'view').trim();

  if (!u) return { ok:false, msg:'กรุณากรอก Username' };
  if (payload.mode === 'add' && !p) return { ok:false, msg:'กรุณากรอกรหัสผ่าน' };

  const sh = getUserSheet_();
  const last = sh.getLastRow();
  let foundRow = -1;
  if (last >= 2) {
    const vals = sh.getRange(2, 1, last - 1, 1).getValues();
    for (let i = 0; i < vals.length; i++) {
      if (String(vals[i][0]).trim().toLowerCase() === u) { foundRow = i + 2; break; }
    }
  }
  if (payload.mode === 'add' && foundRow > 0) return { ok:false, msg:'Username นี้มีอยู่ในระบบแล้ว' };

  if (foundRow > 0) {
    sh.getRange(foundRow, 3).setValue(name);
    sh.getRange(foundRow, 4).setValue(role);
    if (p) sh.getRange(foundRow, 2).setValue(p);
  } else {
    sh.appendRow([u, p, name, role, 'TRUE', new Date()]);
  }
  writeLog_('USER', u, 'บันทึกผู้ใช้: ' + u + ' (' + role + ')', getUser_());
  return { ok:true, msg:'บันทึกข้อมูลผู้ใช้เรียบร้อย' };
}

function deleteUser(payload) {
  requireAdmin_(payload.token);
  const u = String(payload.username || '').trim().toLowerCase();
  if (u === 'admin') return { ok:false, msg:'ไม่สามารถลบบัญชีแอดมินหลักได้' };
  const sh = getUserSheet_();
  const last = sh.getLastRow();
  if (last < 2) return { ok:false, msg:'ไม่พบผู้ใช้' };
  const vals = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < vals.length; i++) {
    if (String(vals[i][0]).trim().toLowerCase() === u) {
      sh.deleteRow(i + 2);
      writeLog_('USER_DEL', u, 'ลบผู้ใช้: ' + u, getUser_());
      return { ok:true, msg:'ลบผู้ใช้เรียบร้อย' };
    }
  }
  return { ok:false, msg:'ไม่พบผู้ใช้' };
}

function changePassword(payload) {
  requireAdmin_(payload.token);
  const sh = getUserSheet_();
  const last = sh.getLastRow();
  if (last < 2) return { ok:false, msg:'ไม่พบข้อมูลผู้ใช้' };
  const vals = sh.getRange(2, 1, last - 1, USER_HEADERS.length).getValues();
  const map = { view: payload.newViewPass, tech: payload.newTechPass, admin: payload.newAdminPass };
  let n = 0;
  vals.forEach(function (r, i) {
    const role = String(r[3]).trim();
    const np = map[role];
    if (np && String(np).trim()) { sh.getRange(i + 2, 2).setValue(String(np).trim()); n++; }
  });
  writeLog_('PASSWORD', '-', 'เปลี่ยนรหัสผ่าน ' + n + ' บัญชี', getUser_());
  return { ok:true, msg:'เปลี่ยนรหัสผ่านเรียบร้อย ' + n + ' บัญชี' };
}


/* ============================================================
 *  5. ข้อมูลสายทาง
 * ============================================================ */
function rowToObj_(row) {
  const o = {};
  HEADERS.forEach(function (h, i) { o[h] = row[i]; });
  o.Length_KM = numOrNull_(o.Length_KM);
  o.Width_M   = numOrNull_(o.Width_M);
  o.Lat       = numOrNull_(o.Lat);
  o.Long      = numOrNull_(o.Long);
  o.Lat_End   = numOrNull_(o.Lat_End);
  o.Long_End  = numOrNull_(o.Long_End);

  o.Images  = String(o.Image_URL || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  o.Doc_URL = String(o.Doc_URL || '').trim();

  o.Path = [];
  if (o.Route_Path) {
    try {
      const p = JSON.parse(o.Route_Path);
      if (Array.isArray(p)) o.Path = p.filter(function (pt) {
        return Array.isArray(pt) && pt.length >= 2 && isFinite(pt[0]) && isFinite(pt[1]);
      });
    } catch (e) { o.Path = []; }
  }
  if (o.Path.length < 2 && o.Lat && o.Long && o.Lat_End && o.Long_End)
    o.Path = [[o.Lat, o.Long], [o.Lat_End, o.Long_End]];

  o.Update_At = o.Update_At ? formatDate_(o.Update_At) : '';
  o.Color = o.Line_Color || colorOfSurface_(o.Surface_Type);
  return o;
}

function objToRow_(d) {
  return [
    String(d.ID_Road || '').trim(), String(d.Road_Name || '').trim(),
    String(d.Village || '').trim(), numOrBlank_(d.Length_KM),
    String(d.Surface_Type || '').trim(), numOrBlank_(d.Width_M),
    numOrBlank_(d.Lat), numOrBlank_(d.Long),
    (Array.isArray(d.Images) ? d.Images.join(', ') : String(d.Image_URL || '')),
    String(d.Status || '').trim(), numOrBlank_(d.Lat_End), numOrBlank_(d.Long_End),
    (d.Path && d.Path.length ? JSON.stringify(d.Path) : ''),
    String(d.Line_Color || colorOfSurface_(d.Surface_Type) || ''),
    new Date(), String(d.Note || '').trim(),
    String(d.Doc_URL || '').trim(),
    (d.Active === false ? 'FALSE' : 'TRUE')
  ];
}

function getRoadData(token) {
  requireView_(token);
  const sh = getDataSheet_();
  const lastRow = sh.getLastRow();
  if (lastRow < 2) return { ok:true, roads:[], stats:buildStats_([]) };

  const values = sh.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  const roads = values
    .filter(function (r) { return String(r[0]).trim() !== '' || String(r[1]).trim() !== ''; })
    .map(rowToObj_)
    .filter(function (o) { return String(o.Active).toUpperCase() !== 'FALSE'; });

  return { ok:true, roads:roads, stats:buildStats_(roads) };
}

function buildStats_(roads) {
  const bySurface = {};
  CONFIG.SURFACE_TYPES.forEach(function (s) { bySurface[s.name] = { count:0, km:0, color:s.color }; });
  let totalKm = 0;
  roads.forEach(function (r) {
    const km = Number(r.Length_KM) || 0;
    totalKm += km;
    const key = r.Surface_Type || 'ไม่ระบุ';
    if (!bySurface[key]) bySurface[key] = { count:0, km:0, color:'#BDBDBD' };
    bySurface[key].count++;
    bySurface[key].km += km;
  });
  return { total:roads.length, totalKm:Math.round(totalKm * 1000) / 1000, bySurface:bySurface };
}

function findRowById_(id) {
  const sh = getDataSheet_();
  const lastRow = sh.getLastRow();
  if (lastRow < 2) return null;
  const ids = sh.getRange(2, 1, lastRow - 1, 1).getValues();
  const target = String(id).trim();
  for (let i = 0; i < ids.length; i++)
    if (String(ids[i][0]).trim() === target) return { row:i + 2, sheet:sh };
  return null;
}

function checkDuplicateId(payload) {
  requireView_(payload.token);
  const id = String(payload.id || '').trim();
  if (!id) return { duplicate:false };
  const found = findRowById_(id);
  if (!found) return { duplicate:false };
  if (payload.originalId && String(payload.originalId).trim() === id) return { duplicate:false };
  return { duplicate:true, msg:'รหัสสายทาง "' + id + '" มีอยู่แล้วในระบบ' };
}

function saveRoad(payload) {
  requireTech_(payload.token);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = payload.data || {};
    const mode = payload.mode === 'edit' ? 'edit' : 'add';
    const id = String(d.ID_Road || '').trim();

    if (!id) return { ok:false, msg:'กรุณากรอกรหัสสายทาง' };
    if (!String(d.Road_Name || '').trim()) return { ok:false, msg:'กรุณากรอกชื่อสายทาง' };
    if (!d.Lat || !d.Long) return { ok:false, msg:'กรุณาระบุพิกัดจุดเริ่มต้น' };

    const sh = getDataSheet_();
    const dup = findRowById_(id);

    if (mode === 'add') {
      if (dup) return { ok:false, msg:'รหัสสายทาง "' + id + '" มีอยู่แล้ว' };
      sh.appendRow(objToRow_(d));
      writeLog_('ADD', id, 'เพิ่มสายทาง: ' + d.Road_Name, getUser_());
      return { ok:true, msg:'บันทึกข้อมูลสายทางใหม่เรียบร้อย' };
    }

    const origId = String(payload.originalId || id).trim();
    const target = findRowById_(origId);
    if (!target) return { ok:false, msg:'ไม่พบรายการเดิมที่ต้องการแก้ไข' };
    if (dup && dup.row !== target.row) return { ok:false, msg:'รหัสสายทางซ้ำกับรายการอื่น' };

    if (!d.Doc_URL) {
      const oldVal = target.sheet.getRange(target.row, 17).getValue();
      if (oldVal) d.Doc_URL = oldVal;
    }

    sh.getRange(target.row, 1, 1, HEADERS.length).setValues([objToRow_(d)]);
    syncRepairRoadInfo_(origId, id, String(d.Road_Name || '').trim());
    writeLog_('EDIT', id, 'แก้ไขสายทาง: ' + d.Road_Name, getUser_());
    return { ok:true, msg:'แก้ไขข้อมูลเรียบร้อย' };
  } finally { lock.releaseLock(); }
}

function syncRepairRoadInfo_(oldId, newId, newName) {
  const sh = getRepairSheet_();
  const last = sh.getLastRow();
  if (last < 2) return;
  const rng = sh.getRange(2, 2, last - 1, 2);
  const vals = rng.getValues();
  let changed = false;
  vals.forEach(function (r) {
    if (String(r[0]).trim() === String(oldId).trim()) { r[0] = newId; r[1] = newName; changed = true; }
  });
  if (!changed) return;
  rng.setValues(vals);

  const mSh = getMaterialSheet_();
  const mLast = mSh.getLastRow();
  if (mLast >= 2) {
    const mRng = mSh.getRange(2, 3, mLast - 1, 1);
    const mVals = mRng.getValues();
    mVals.forEach(function (r) { if (String(r[0]).trim() === String(oldId).trim()) r[0] = newId; });
    mRng.setValues(mVals);
  }
}

function deleteRoad(payload) {
  requireAdmin_(payload.token);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const id = String(payload.id || '').trim();
    const target = findRowById_(id);
    if (!target) return { ok:false, msg:'ไม่พบรายการที่ต้องการลบ' };
    const sh = getDataSheet_();
    const row = sh.getRange(target.row, 1, 1, HEADERS.length).getValues()[0];
    getTrashSheet_().appendRow(row.concat([new Date(), getUser_()]));
    sh.deleteRow(target.row);
    writeLog_('DELETE', id, 'ลบสายทาง: ' + row[1], getUser_());
    return { ok:true, msg:'ย้ายรายการไปถังขยะเรียบร้อย' };
  } finally { lock.releaseLock(); }
}

function getTrash(token) {
  requireAdmin_(token);
  const sh = getTrashSheet_();
  const lastRow = sh.getLastRow();
  if (lastRow < 2) return { ok:true, items:[] };
  const values = sh.getRange(2, 1, lastRow - 1, TRASH_HEADERS.length).getValues();
  const items = values.map(function (r, i) {
    const o = rowToObj_(r.slice(0, HEADERS.length));
    o._trashRow  = i + 2;
    o.Deleted_At = r[HEADERS.length] ? formatDate_(r[HEADERS.length]) : '';
    o.Deleted_By = r[HEADERS.length + 1] || '';
    return o;
  });
  return { ok:true, items:items };
}

function restoreRoad(payload) {
  requireAdmin_(payload.token);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const trashSh = getTrashSheet_();
    const rowNum = Number(payload.trashRow);
    if (!rowNum || rowNum < 2) return { ok:false, msg:'ไม่พบรายการในถังขยะ' };
    const row = trashSh.getRange(rowNum, 1, 1, HEADERS.length).getValues()[0];
    const id = String(row[0]).trim();
    if (findRowById_(id)) return { ok:false, msg:'มีรหัสสายทางนี้ในระบบแล้ว' };
    getDataSheet_().appendRow(row);
    trashSh.deleteRow(rowNum);
    writeLog_('RESTORE', id, 'กู้คืนสายทาง: ' + row[1], getUser_());
    return { ok:true, msg:'กู้คืนข้อมูลเรียบร้อย' };
  } finally { lock.releaseLock(); }
}


/* ============================================================
 *  6. โฟลเดอร์เอกสารสายทาง (4 หมวดย่อย)
 * ============================================================ */
function shareFolder_(folder) {
  try {
    folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return 'public';
  } catch (e1) {
    try {
      folder.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW);
      return 'domain';
    } catch (e2) { return 'private'; }
  }
}

function folderUrl_(id) { return 'https://drive.google.com/drive/folders/' + id; }

function buildSubFolders_(mainFolder) {
  return DOC_SUBFOLDERS.map(function (name) {
    const it = mainFolder.getFoldersByName(name);
    const f = it.hasNext() ? it.next() : mainFolder.createFolder(name);
    shareFolder_(f);
    return { name:name, id:f.getId(), url:folderUrl_(f.getId()) };
  });
}

function createRoadDocFolder(payload) {
  requireTech_(payload.token);
  const idRoad = String(payload.idRoad || '').trim();
  const found = findRowById_(idRoad);
  if (!found) return { ok:false, msg:'ไม่พบข้อมูลสายทาง' };

  const road = rowToObj_(found.sheet.getRange(found.row, 1, 1, HEADERS.length).getValues()[0]);

  try {
    const root = getDocRootFolder_();
    shareFolder_(root);

    const folderName = idRoad + ' - ' + road.Road_Name;
    let mainFolder = null;

    if (road.Doc_URL) {
      const m = String(road.Doc_URL).match(/[-\w]{25,}/);
      if (m) { try { mainFolder = DriveApp.getFolderById(m[0]); } catch (e) { mainFolder = null; } }
    }
    if (!mainFolder) {
      const it = root.getFoldersByName(folderName);
      mainFolder = it.hasNext() ? it.next() : root.createFolder(folderName);
    }

    const shareMode = shareFolder_(mainFolder);
    const subs = buildSubFolders_(mainFolder);
    const url = folderUrl_(mainFolder.getId());

    found.sheet.getRange(found.row, 17).setValue(url);
    writeLog_('DOC_FOLDER', idRoad, 'สร้าง/เปิดโฟลเดอร์เอกสาร 4 หมวด', getUser_());

    return {
      ok:true, url:url, subs:subs, shareMode:shareMode,
      roadName:road.Road_Name, idRoad:idRoad,
      msg: shareMode === 'private'
        ? 'สร้างโฟลเดอร์แล้ว แต่ตั้งสิทธิ์แชร์อัตโนมัติไม่ได้ กรุณาแชร์เองใน Drive'
        : 'เตรียมโฟลเดอร์เอกสาร 4 หมวดเรียบร้อย'
    };
  } catch (err) {
    return { ok:false, msg:'เกิดข้อผิดพลาด: ' + err.message };
  }
}

function getRoadDocFolders(payload) {
  requireView_(payload.token);
  const idRoad = String(payload.idRoad || '').trim();
  const found = findRowById_(idRoad);
  if (!found) return { ok:false, msg:'ไม่พบข้อมูลสายทาง' };

  const road = rowToObj_(found.sheet.getRange(found.row, 1, 1, HEADERS.length).getValues()[0]);
  if (!road.Doc_URL) return { ok:false, msg:'ยังไม่มีโฟลเดอร์เอกสาร', needCreate:true };

  const m = String(road.Doc_URL).match(/[-\w]{25,}/);
  if (!m) return { ok:false, msg:'ลิงก์เอกสารไม่ถูกต้อง', needCreate:true };

  try {
    const mainFolder = DriveApp.getFolderById(m[0]);
    const subs = buildSubFolders_(mainFolder);
    return { ok:true, url:folderUrl_(mainFolder.getId()), subs:subs,
             roadName:road.Road_Name, idRoad:idRoad };
  } catch (e) {
    return { ok:false, msg:'เปิดโฟลเดอร์ไม่ได้ อาจถูกลบไปแล้ว', needCreate:true };
  }
}

function updateRoadDocUrl(payload) {
  requireTech_(payload.token);
  const idRoad = String(payload.idRoad || '').trim();
  const found = findRowById_(idRoad);
  if (!found) return { ok:false, msg:'ไม่พบข้อมูลสายทาง' };
  found.sheet.getRange(found.row, 17).setValue(String(payload.url || '').trim());
  writeLog_('DOC_UPDATE', idRoad, 'อัปเดตลิงก์เอกสาร', getUser_());
  return { ok:true, msg:'บันทึกลิงก์เอกสารเรียบร้อย' };
}


/* ============================================================
 *  7. งานซ่อมบำรุง
 * ============================================================ */
function nextRepairId_() {
  const sh = getRepairSheet_();
  const stamp = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMdd');
  const prefix = 'RP-' + stamp + '-';
  let max = 0;
  const last = sh.getLastRow();
  if (last >= 2) {
    sh.getRange(2, 1, last - 1, 1).getValues().forEach(function (r) {
      const s = String(r[0] || '');
      if (s.indexOf(prefix) === 0) {
        const n = parseInt(s.substring(prefix.length), 10);
        if (!isNaN(n) && n > max) max = n;
      }
    });
  }
  return prefix + ('000' + (max + 1)).slice(-4);
}

function repairRowToObj_(r, rowNum) {
  const o = {};
  REPAIR_HEADERS.forEach(function (h, i) { o[h] = r[i]; });
  o._row = rowNum;
  o.Repair_Date    = r[3] ? formatDateShort_(r[3]) : '';
  o.Repair_DateISO = r[3] ? Utilities.formatDate(new Date(r[3]), 'Asia/Bangkok', 'yyyy-MM-dd') : '';
  o.Lat = numOrNull_(r[7]); o.Lng = numOrNull_(r[8]);
  o.Lat_End = numOrNull_(r[9]); o.Lng_End = numOrNull_(r[10]);
  o.Length_M = numOrNull_(r[12]); o.Area_SQM = numOrNull_(r[13]); o.Budget = numOrNull_(r[14]);

  o.Segment = [];
  if (r[11]) {
    try {
      const p = JSON.parse(r[11]);
      if (Array.isArray(p)) o.Segment = p.filter(function (pt) {
        return Array.isArray(pt) && pt.length >= 2 && isFinite(pt[0]) && isFinite(pt[1]);
      });
    } catch (e) { o.Segment = []; }
  }

  o.Before_Images = String(r[19] || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  o.After_Images  = String(r[20] || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  o.Show_Main  = String(r[21]).toUpperCase() !== 'FALSE';
  o.Created_At = r[22] ? formatDate_(r[22]) : '';
  o.Update_At  = r[23] ? formatDate_(r[23]) : '';
  o.TypeColor  = colorOfRepairType_(r[4]);
  o.Materials  = [];
  return o;
}

function getRepairs(payload) {
  payload = payload || {};
  requireView_(payload.token);

  const sh = getRepairSheet_();
  const last = sh.getLastRow();
  if (last < 2) return { ok:true, repairs:[], stats:buildRepairStats_([]) };

  const vals = sh.getRange(2, 1, last - 1, REPAIR_HEADERS.length).getValues();
  const idRoad = payload.idRoad ? String(payload.idRoad).trim() : '';
  const mainOnly = payload.mainOnly === true;

  const list = [];
  vals.forEach(function (r, i) {
    if (!String(r[0]).trim()) return;
    if (String(r[25]).toUpperCase() === 'FALSE') return;
    if (idRoad && String(r[1]).trim() !== idRoad) return;
    if (mainOnly && String(r[21]).toUpperCase() === 'FALSE') return;
    list.push(repairRowToObj_(r, i + 2));
  });

  const matSh = getMaterialSheet_();
  const mLast = matSh.getLastRow();
  if (mLast >= 2 && list.length) {
    const map = {};
    list.forEach(function (x) { map[x.Repair_ID] = x; });
    matSh.getRange(2, 1, mLast - 1, MATERIAL_HEADERS.length).getValues().forEach(function (m) {
      const rid = String(m[1]).trim();
      if (!map[rid]) return;
      map[rid].Materials.push({ Material_ID:m[0], Material_Name:m[3],
        Quantity:numOrNull_(m[4]), Unit:m[5], Note:m[6] });
    });
  }

  list.sort(function (a, b) {
    return String(b.Repair_DateISO || '').localeCompare(String(a.Repair_DateISO || ''));
  });
  return { ok:true, repairs:list, stats:buildRepairStats_(list) };
}

function buildRepairStats_(list) {
  const byType = {}, byStatus = {}, bySource = {}, byRoad = {};
  let totalBudget = 0, totalLength = 0;

  list.forEach(function (r) {
    const b = Number(r.Budget) || 0;
    totalBudget += b;
    totalLength += Number(r.Length_M) || 0;

    const t = r.Repair_Type || 'ไม่ระบุ';
    if (!byType[t]) byType[t] = { count:0, budget:0, color:colorOfRepairType_(t) };
    byType[t].count++; byType[t].budget += b;

    const s = r.Status || 'ไม่ระบุ';
    byStatus[s] = (byStatus[s] || 0) + 1;

    const src = r.Budget_Source || 'ไม่ระบุ';
    if (!bySource[src]) bySource[src] = { count:0, budget:0 };
    bySource[src].count++; bySource[src].budget += b;

    const rd = r.ID_Road || '-';
    if (!byRoad[rd]) byRoad[rd] = { name:r.Road_Name, count:0, budget:0 };
    byRoad[rd].count++; byRoad[rd].budget += b;
  });

  return { total:list.length, totalBudget:Math.round(totalBudget * 100) / 100,
           totalLength:Math.round(totalLength * 100) / 100,
           byType:byType, byStatus:byStatus, bySource:bySource, byRoad:byRoad };
}

function findRepairRow_(repId) {
  const sh = getRepairSheet_();
  const last = sh.getLastRow();
  if (last < 2) return null;
  const ids = sh.getRange(2, 1, last - 1, 1).getValues();
  const t = String(repId).trim();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]).trim() === t) return i + 2;
  return null;
}

function deleteMaterialsOf_(repId) {
  const sh = getMaterialSheet_();
  const last = sh.getLastRow();
  if (last < 2) return;
  const vals = sh.getRange(2, 2, last - 1, 1).getValues();
  const t = String(repId).trim();
  for (let i = vals.length - 1; i >= 0; i--)
    if (String(vals[i][0]).trim() === t) sh.deleteRow(i + 2);
}

function saveRepair(payload) {
  requireTech_(payload.token);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const d = payload.data || {};
    const mode = payload.mode === 'edit' ? 'edit' : 'add';
    const idRoad = String(d.ID_Road || '').trim();

    if (!idRoad) return { ok:false, msg:'ไม่พบรหัสสายทาง' };
    if (!String(d.Repair_Type || '').trim()) return { ok:false, msg:'กรุณาเลือกประเภทงานซ่อม' };
    if (!d.Lat || !d.Lng) return { ok:false, msg:'กรุณาระบุตำแหน่งจุดซ่อมบนแผนที่' };

    let roadName = String(d.Road_Name || '').trim();
    const rr = findRowById_(idRoad);
    if (rr) roadName = String(rr.sheet.getRange(rr.row, 2).getValue() || roadName).trim();

    const sh = getRepairSheet_();
    const repId = (mode === 'edit' && d.Repair_ID) ? String(d.Repair_ID).trim() : nextRepairId_();
    const segment = Array.isArray(d.Segment) ? d.Segment : [];

    const row = [
      repId, idRoad, roadName,
      d.Repair_Date ? new Date(d.Repair_Date) : new Date(),
      String(d.Repair_Type || '').trim(),
      String(d.Description || '').trim(),
      (d.Repair_Mode === 'segment' ? 'segment' : 'point'),
      numOrBlank_(d.Lat), numOrBlank_(d.Lng),
      numOrBlank_(d.Lat_End), numOrBlank_(d.Lng_End),
      segment.length > 1 ? JSON.stringify(segment) : '',
      numOrBlank_(d.Length_M), numOrBlank_(d.Area_SQM), numOrBlank_(d.Budget),
      String(d.Budget_Source || '').trim(),
      String(d.Contractor || '').trim(),
      String(d.Supervisor || '').trim(),
      String(d.Status || 'รอดำเนินการ').trim(),
      (Array.isArray(d.Before_Images) ? d.Before_Images.join(', ') : ''),
      (Array.isArray(d.After_Images) ? d.After_Images.join(', ') : ''),
      (d.Show_Main === false ? 'FALSE' : 'TRUE'),
      null, new Date(), getUser_(), 'TRUE'
    ];

    if (mode === 'edit') {
      const foundRow = findRepairRow_(repId);
      if (!foundRow) return { ok:false, msg:'ไม่พบรายการงานซ่อมที่ต้องการแก้ไข' };
      row[22] = sh.getRange(foundRow, 23).getValue() || new Date();
      sh.getRange(foundRow, 1, 1, REPAIR_HEADERS.length).setValues([row]);
    } else {
      row[22] = new Date();
      sh.appendRow(row);
    }

    deleteMaterialsOf_(repId);
    const mats = (Array.isArray(d.Materials) ? d.Materials : [])
      .filter(function (m) { return String(m.Material_Name || '').trim() !== ''; });
    if (mats.length) {
      const now = new Date();
      const rows = mats.map(function (m) {
        return ['MAT-' + Utilities.getUuid().substring(0, 8), repId, idRoad,
                String(m.Material_Name || '').trim(), numOrBlank_(m.Quantity),
                String(m.Unit || '').trim(), String(m.Note || '').trim(), now];
      });
      const mSh = getMaterialSheet_();
      mSh.getRange(mSh.getLastRow() + 1, 1, rows.length, MATERIAL_HEADERS.length).setValues(rows);
    }

    writeLog_(mode === 'edit' ? 'REPAIR_EDIT' : 'REPAIR_ADD', idRoad,
      (mode === 'edit' ? 'แก้ไข' : 'เพิ่ม') + 'งานซ่อม ' + repId, getUser_());
    return { ok:true, repairId:repId, msg:'บันทึกข้อมูลงานซ่อมเรียบร้อย' };
  } finally { lock.releaseLock(); }
}

function deleteRepair(payload) {
  requireAdmin_(payload.token);
  const repId = String(payload.repairId || '').trim();
  const row = findRepairRow_(repId);
  if (!row) return { ok:false, msg:'ไม่พบรายการงานซ่อม' };
  const sh = getRepairSheet_();
  sh.getRange(row, 26).setValue('FALSE');
  sh.getRange(row, 22).setValue('FALSE');
  sh.getRange(row, 24).setValue(new Date());
  writeLog_('REPAIR_DEL', sh.getRange(row, 2).getValue(), 'ลบงานซ่อม ' + repId, getUser_());
  return { ok:true, msg:'ลบข้อมูลงานซ่อมเรียบร้อย' };
}

function toggleShowMain(payload) {
  requireTech_(payload.token);
  const row = findRepairRow_(String(payload.repairId || '').trim());
  if (!row) return { ok:false, msg:'ไม่พบรายการงานซ่อม' };
  const sh = getRepairSheet_();
  const cur = String(sh.getRange(row, 22).getValue()).toUpperCase() !== 'FALSE';
  sh.getRange(row, 22).setValue(cur ? 'FALSE' : 'TRUE');
  return { ok:true, showMain:!cur, msg:cur ? 'ซ่อนจากหน้าหลักแล้ว' : 'ปักหน้าหลักแล้ว' };
}

function refreshShowMain() {
  const sh = getRepairSheet_();
  const last = sh.getLastRow();
  if (last < 2) return 'ไม่มีข้อมูล';
  const limit = new Date();
  limit.setDate(limit.getDate() - CONFIG.SHOW_MAIN_DAYS);

  const dates = sh.getRange(2, 4, last - 1, 1).getValues();
  const rng   = sh.getRange(2, 22, last - 1, 1);
  const shows = rng.getValues();
  let off = 0;
  for (let i = 0; i < dates.length; i++) {
    if (String(shows[i][0]).toUpperCase() === 'FALSE') continue;
    const d = dates[i][0];
    if (!d) continue;
    if (new Date(d) < limit) { shows[i][0] = 'FALSE'; off++; }
  }
  rng.setValues(shows);
  writeLog_('AUTO', '-', 'รีเซ็ตหมุดซ่อมหน้าหลัก ปิด ' + off + ' รายการ', 'system');
  return 'ปิดการแสดงหมุดหน้าหลัก ' + off + ' รายการ';
}


/* ============================================================
 *  8. รายงาน
 * ============================================================ */
function createRoadReportSheet(payload) {
  requireView_(payload.token);
  const idRoad = String(payload.idRoad || '').trim();
  const found = findRowById_(idRoad);
  if (!found) return { ok:false, msg:'ไม่พบข้อมูลสายทาง' };

  const road = rowToObj_(found.sheet.getRange(found.row, 1, 1, HEADERS.length).getValues()[0]);
  const reps = getRepairs({ token:payload.token, idRoad:idRoad }).repairs;

  const ss = SpreadsheetApp.create('รายงานสายทาง_' + idRoad.replace(/[\/\\:*?"<>|]/g, '_') +
    '_' + Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMdd_HHmm'));
  const s1 = ss.getActiveSheet(); s1.setName('ข้อมูลสายทาง');
  s1.getRange(1, 1).setValue(CONFIG.ORG_NAME).setFontSize(14).setFontWeight('bold');
  s1.getRange(2, 1).setValue(CONFIG.ORG_SUB);

  const info = [
    ['รหัสสายทาง', road.ID_Road], ['ชื่อสายทาง', road.Road_Name],
    ['หมู่บ้าน', road.Village], ['ระยะทาง (กม.)', road.Length_KM],
    ['ประเภทผิวจราจร', road.Surface_Type], ['ความกว้าง (ม.)', road.Width_M],
    ['สภาพการใช้งาน', road.Status], ['พิกัดเริ่มต้น', road.Lat + ', ' + road.Long],
    ['พิกัดสิ้นสุด', (road.Lat_End || '-') + ', ' + (road.Long_End || '-')],
    ['โฟลเดอร์เอกสาร', road.Doc_URL || '-'], ['หมายเหตุ', road.Note || '-']
  ];
  s1.getRange(4, 1, info.length, 2).setValues(info);
  s1.getRange(4, 1, info.length, 1).setFontWeight('bold').setBackground('#E8EAF6');
  s1.setColumnWidth(1, 180); s1.setColumnWidth(2, 380);

  const s2 = ss.insertSheet('ประวัติการซ่อมบำรุง');
  const h2 = ['ลำดับ','รหัสซ่อม','วันที่','ประเภทงาน','รายละเอียด','งบ (บาท)','สถานะ','วัสดุที่ใช้'];
  s2.getRange(1, 1, 1, h2.length).setValues([h2])
    .setFontWeight('bold').setBackground('#1A237E').setFontColor('#FFFFFF');
  if (reps.length) {
    s2.getRange(2, 1, reps.length, h2.length).setValues(reps.map(function (r, i) {
      const mat = (r.Materials || []).map(function (m) {
        return m.Material_Name + ' ' + (m.Quantity || '') + ' ' + (m.Unit || '');
      }).join(', ');
      return [i + 1, r.Repair_ID, r.Repair_Date, r.Repair_Type, r.Description, r.Budget, r.Status, mat];
    }));
  }
  s2.autoResizeColumns(1, h2.length);

  const file = DriveApp.getFileById(ss.getId());
  try { getReportFolder_().addFile(file); DriveApp.getRootFolder().removeFile(file); } catch (e) {}
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
  return { ok:true, sheetUrl:ss.getUrl() };
}

function createSummaryReport(payload) {
  requireView_(payload.token);
  const res = getRepairs({ token:payload.token });
  const reps = res.repairs, st = res.stats;

  const ss = SpreadsheetApp.create('รายงานสรุปงานซ่อมบำรุง_' +
    Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMdd_HHmm'));
  const s1 = ss.getActiveSheet(); s1.setName('ภาพรวม');
  s1.getRange(1, 1).setValue(CONFIG.ORG_NAME).setFontSize(14).setFontWeight('bold');
  s1.getRange(2, 1).setValue(CONFIG.ORG_SUB);
  s1.getRange(4, 1, 3, 2).setValues([
    ['จำนวนงานซ่อมทั้งหมด', st.total],
    ['งบประมาณรวม (บาท)', st.totalBudget],
    ['ความยาวซ่อมรวม (ม.)', st.totalLength]
  ]);
  s1.getRange(4, 1, 3, 1).setFontWeight('bold').setBackground('#E8EAF6');
  s1.setColumnWidth(1, 220);

  const s2 = ss.insertSheet('แยกตามประเภทงาน');
  s2.getRange(1, 1, 1, 3).setValues([['ประเภทงานซ่อม','จำนวนครั้ง','งบประมาณ (บาท)']])
    .setFontWeight('bold').setBackground('#1A237E').setFontColor('#FFFFFF');
  const tRows = Object.keys(st.byType).map(function (k) {
    return [k, st.byType[k].count, st.byType[k].budget];
  });
  if (tRows.length) s2.getRange(2, 1, tRows.length, 3).setValues(tRows);
  s2.autoResizeColumns(1, 3);

  const s3 = ss.insertSheet('สรุปวัสดุ');
  s3.getRange(1, 1, 1, 3).setValues([['รายการวัสดุ','ปริมาณรวม','หน่วย']])
    .setFontWeight('bold').setBackground('#1A237E').setFontColor('#FFFFFF');
  const mSum = {};
  reps.forEach(function (r) {
    (r.Materials || []).forEach(function (m) {
      const k = (m.Material_Name || '-') + '|' + (m.Unit || '');
      mSum[k] = (mSum[k] || 0) + (Number(m.Quantity) || 0);
    });
  });
  const mRows = Object.keys(mSum).map(function (k) {
    const p = k.split('|'); return [p[0], mSum[k], p[1]];
  });
  if (mRows.length) s3.getRange(2, 1, mRows.length, 3).setValues(mRows);
  s3.autoResizeColumns(1, 3);

  const file = DriveApp.getFileById(ss.getId());
  try { getReportFolder_().addFile(file); DriveApp.getRootFolder().removeFile(file); } catch (e) {}
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
  return { ok:true, sheetUrl:ss.getUrl() };
}


/* ============================================================
 *  9. โฟลเดอร์ Drive และอัปโหลดรูป
 * ============================================================ */
function getFolderByProp_(propKey, folderName) {
  const props = PropertiesService.getScriptProperties();
  const saved = props.getProperty(propKey);
  if (saved) { try { return DriveApp.getFolderById(saved); } catch (e) {} }
  const it = DriveApp.getFoldersByName(folderName);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(folderName);
  shareFolder_(folder);
  props.setProperty(propKey, folder.getId());
  return folder;
}
function getImageFolder_()  { return getFolderByProp_('IMAGE_FOLDER_ID',    CONFIG.IMAGE_FOLDER_NAME); }
function getRepairFolder_() { return getFolderByProp_('REPAIR_FOLDER_ID',   CONFIG.REPAIR_FOLDER_NAME); }
function getReportFolder_() { return getFolderByProp_('REPORT_FOLDER_ID',   CONFIG.REPORT_FOLDER_NAME); }
function getDocRootFolder_(){ return getFolderByProp_('DOC_ROOT_FOLDER_ID', CONFIG.DOC_ROOT_FOLDER); }

function uploadImages(payload) {
  requireTech_(payload.token);
  return uploadTo_(payload, getImageFolder_(), payload.roadId || 'ROAD');
}
function uploadRepairImages(payload) {
  requireTech_(payload.token);
  return uploadTo_(payload, getRepairFolder_(), (payload.repairId || 'REP') + '_' + payload.phase);
}
function uploadTo_(payload, folder, tag) {
  const files = payload.files || [];
  if (!files.length) return { ok:true, urls:[] };
  const stamp = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMdd_HHmmss');
  const safeTag = String(tag).replace(/[\/\\:*?"<>|]/g, '_');
  const urls = [];
  files.forEach(function (f, i) {
    try {
      const blob = Utilities.newBlob(
        Utilities.base64Decode(f.data.replace(/^data:[^;]+;base64,/, '')),
        f.mimeType || 'image/jpeg',
        safeTag + '_' + stamp + '_' + (i + 1) + '.jpg');
      const file = folder.createFile(blob);
      try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
      urls.push('https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w1600');
    } catch (err) {}
  });
  return { ok:true, urls:urls };
}


/* ============================================================
 *  10. Export / Log / Helper
 * ============================================================ */
function exportCsv(token) {
  requireView_(token);
  const res = getRoadData(token);
  const head = ['รหัสสายทาง','ชื่อสายทาง','หมู่บ้าน','ระยะทาง (กม.)','ผิวจราจร','ความกว้าง (ม.)','สภาพ','ลิงก์เอกสาร'];
  const lines = [head.join(',')];
  res.roads.forEach(function (r) {
    lines.push([r.ID_Road, '"' + r.Road_Name + '"', '"' + r.Village + '"', r.Length_KM,
      '"' + r.Surface_Type + '"', r.Width_M, '"' + r.Status + '"', '"' + (r.Doc_URL || '') + '"'].join(','));
  });
  return { ok:true, filename:'road_data.csv', content:lines.join('\r\n') };
}

function exportExcel(token) {
  requireView_(token);
  const res = getRoadData(token);
  const ss = SpreadsheetApp.create('ทะเบียนทางหลวงท้องถิ่น_' +
    Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMdd_HHmm'));
  const sh = ss.getActiveSheet();
  const head = ['รหัสสายทาง','ชื่อสายทาง','หมู่บ้าน','ระยะทาง (กม.)','ผิวจราจร','ความกว้าง (ม.)','สภาพ','ลิงก์เอกสาร'];
  const rows = res.roads.map(function (r) {
    return [r.ID_Road, r.Road_Name, r.Village, r.Length_KM, r.Surface_Type, r.Width_M, r.Status, r.Doc_URL || ''];
  });
  sh.getRange(1, 1, 1, head.length).setValues([head])
    .setFontWeight('bold').setBackground('#1A237E').setFontColor('#FFFFFF');
  if (rows.length) sh.getRange(2, 1, rows.length, head.length).setValues(rows);
  sh.autoResizeColumns(1, head.length);
  try { DriveApp.getFileById(ss.getId()).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
  return { ok:true, sheetUrl:ss.getUrl(),
           xlsxUrl:'https://docs.google.com/spreadsheets/d/' + ss.getId() + '/export?format=xlsx' };
}

function writeLog_(action, id, detail, user) {
  try { getLogSheet_().appendRow([new Date(), action, id, detail, user || getUser_()]); } catch (e) {}
}
function getUser_() {
  if (CURRENT_USER_) return CURRENT_USER_;
  try { return Session.getActiveUser().getEmail() || 'ระบบ'; } catch (e) { return 'ระบบ'; }
}
function getLogs(token) {
  requireAdmin_(token);
  const sh = getLogSheet_();
  const last = sh.getLastRow();
  if (last < 2) return { ok:true, logs:[] };
  const n = Math.min(199, last - 1);
  const vals = sh.getRange(Math.max(2, last - n + 1), 1, n, LOG_HEADERS.length).getValues();
  return { ok:true, logs:vals.map(function (r) {
    return { time:formatDate_(r[0]), action:r[1], id:r[2], detail:r[3], user:r[4] };
  }).reverse() };
}

function colorOfSurface_(name) {
  const f = CONFIG.SURFACE_TYPES.filter(function (s) { return s.name === name; });
  return f.length ? f[0].color : '#1976D2';
}
function colorOfRepairType_(name) {
  const f = CONFIG.REPAIR_TYPES.filter(function (t) { return t.name === name; });
  return f.length ? f[0].color : '#E53935';
}
function numOrNull_(v)  { const n = Number(v); return isNaN(n) ? null : n; }
function numOrBlank_(v) { const n = Number(v); return isNaN(n) ? '' : n; }
function formatDate_(d) {
  try { return Utilities.formatDate(new Date(d), 'Asia/Bangkok', 'dd/MM/yyyy HH:mm'); }
  catch (e) { return String(d); }
}
function formatDateShort_(d) {
  try { return Utilities.formatDate(new Date(d), 'Asia/Bangkok', 'dd/MM/yyyy'); }
  catch (e) { return String(d); }
}