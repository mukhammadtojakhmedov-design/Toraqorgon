// Бот токенини бу ерга эмас, Script properties'га BOT_TOKEN номи билан ёзинг
function doGet() { return json(totals()); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const q = JSON.parse(e.postData.contents);
    const user = check(q.initData);
    const n = Number(q.stars), id = String(q.id);
    if (user && id.indexOf("g:") === 0) return report(q, user, id);
    if (!user || [1, 2, 3, 4, 5].indexOf(n) < 0 || id.indexOf("k:") !== 0 || id.length > 60) return json({ error: "bad" });
    const sh = sheet();
    const rows = sh.getDataRange().getValues();
    const i = rows.findIndex(r => r[0] === id && String(r[1]) === String(user.id));
    if (i < 0) sh.appendRow([id, user.id, n]);
    else sh.getRange(i + 1, 3).setValue(n);
    return json(totals());
  } finally { lock.releaseLock(); }
}

// Сўров ростдан ҳам Телеграмдан келганини текшириш
function check(initData) {
  const token = PropertiesService.getScriptProperties().getProperty("BOT_TOKEN");
  if (!token || !initData) return null;
  const p = {};
  initData.split("&").forEach(s => {
    const i = s.indexOf("=");
    p[s.slice(0, i)] = decodeURIComponent(s.slice(i + 1));
  });
  const text = Object.keys(p).filter(k => k !== "hash").sort().map(k => k + "=" + p[k]).join("\n");
  const bytes = s => Utilities.newBlob(s).getBytes();
  const secret = Utilities.computeHmacSha256Signature(bytes(token), bytes("WebAppData"));
  const hash = Utilities.computeHmacSha256Signature(bytes(text), secret)
    .map(b => ("0" + (b & 255).toString(16)).slice(-2)).join("");
  return hash === p.hash ? JSON.parse(p.user) : null;
}

function sheet() { return SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]; }

function totals() {
  const out = {};
  sheet().getDataRange().getValues().forEach(r => {
    if (String(r[0]).indexOf("k:") !== 0) return;
    const t = out[r[0]] || (out[r[0]] = [0, 0]);
    t[0] += Number(r[2]); t[1]++;
  });
  out.gas = gasTotals();
  return out;
}

function gasSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  return book.getSheetByName("gas") || book.insertSheet("gas", 1);
}

function report(q, user, id) {
  if ([0, 1].indexOf(q.open) < 0 || id.length > 120) return json({ error: "bad" });
  const sh = gasSheet(), now = Date.now();
  const spam = sh.getDataRange().getValues().some(r => r[0] === id && String(r[1]) === String(user.id) && now - r[2] < 300000);
  if (spam) return json({ error: "wait" });
  sh.appendRow([id, user.id, now, q.open, "'" + String(q.note || "").slice(0, 100)]);
  return json(totals());
}

function gasTotals() {
  const out = {}, week = Date.now() - 7 * 864e5;
  gasSheet().getDataRange().getValues().forEach(r => {
    if (String(r[0]).indexOf("g:") !== 0 || r[2] < week) return;
    const s = out[r[0]] || (out[r[0]] = { time: 0, all: 0, yes: 0 });
    s.all++; s.yes += Number(r[3]);
    if (r[2] > s.time) { s.time = r[2]; s.open = Number(r[3]); s.note = String(r[4]); }
    s.pct = Math.round(100 * s.yes / s.all);
  });
  return out;
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
