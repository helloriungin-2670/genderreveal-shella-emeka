/**
 * GOOGLE APPS SCRIPT DATABASE - UNDANGAN POP-UP GENDER REVEAL SHELLA & EMEKA
 * ---------------------------------------------------------------------------
 * Versi ringkas khusus Undangan Pop-Up Gender Reveal:
 * Kolom Sheet "Daftar Tamu":
 *   1. UID
 *   2. Nama Tamu
 *   3. Link Undangan
 *   4. Status Kehadiran   (Hadir / Tidak Hadir)
 *   5. Tebakan (Boy/Girl) (Boy / Girl / -)
 *   6. Waktu Isi
 *
 * Fitur:
 * - Mode Personal Link: https://domain-anda/?to=Nama+Tamu&uid=RandomCode
 *   Pencocokan berbasis UID memastikan konfirmasi mengupdate baris tamu yang tepat.
 * - Mode Publik: Tamu tanpa UID otomatis dibuatkan baris baru + UID baru.
 * - Deteksi kolom dinamis dari header baris 1.
 * - Endpoint GET (?uid=...) untuk cek status konfirmasi tamu lintas perangkat.
 */

// Ganti dengan URL website undangan setelah deploy (tanpa garis miring di akhir)
const BASE_URL_UNDANGAN = "https://genderreveal-shella-emeka.vercel.app";

const SHEET_NAME = "Daftar Tamu";

/**
 * Generator UID acak aman untuk URL
 */
function generateRandomUID(length) {
  length = length || 8;
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz";
  const numbers = "23456789";
  const allChars = letters + numbers;

  let result = "";
  result += letters.charAt(Math.floor(Math.random() * letters.length));
  result += numbers.charAt(Math.floor(Math.random() * numbers.length));

  for (let i = 2; i < length; i++) {
    result += allChars.charAt(Math.floor(Math.random() * allChars.length));
  }

  return result.split("").sort(function () { return 0.5 - Math.random(); }).join("");
}

/**
 * Menu otomatis saat Spreadsheet dibuka
 */
function onOpen() {
  try {
    const ui = SpreadsheetApp.getUi();
    if (ui) {
      ui.createMenu("🎀 Gender Reveal Shella & Emeka")
        .addItem("🛠️ 1. Buat / Perbarui Format Sheet", "setupSheet")
        .addItem("✨ 2. Generate UID & Link Tamu", "generateUIDAndLinks")
        .addToUi();
    }
  } catch (e) {}
}

/**
 * Menyiapkan struktur sheet otomatis (hanya kolom yang dibutuhkan)
 */
function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    const sheets = ss.getSheets();
    if (sheets.length > 0 && sheets[0].getLastRow() === 0 && sheets[0].getName().toLowerCase().includes("sheet")) {
      sheets[0].setName(SHEET_NAME);
      sheet = sheets[0];
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
    }
  }

  const desiredHeaders = [
    "UID",
    "Nama Tamu",
    "Link Undangan",
    "Status Kehadiran",
    "Tebakan (Boy/Girl)",
    "Waktu Isi"
  ];

  const lastCol = sheet.getLastColumn();
  if (lastCol === 0) {
    sheet.getRange(1, 1, 1, desiredHeaders.length).setValues([desiredHeaders]);
  } else {
    const headerRow = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    const existing = headerRow.map(function (h) { return String(h || "").trim().toLowerCase(); });
    for (let i = 0; i < desiredHeaders.length; i++) {
      const target = desiredHeaders[i].toLowerCase();
      const found = existing.some(function (h) {
        if (target === "uid") return h === "uid";
        if (target.includes("nama")) return h.includes("nama");
        if (target.includes("link")) return h.includes("link") || h.includes("url");
        if (target.includes("kehadiran")) return h.includes("kehadiran") || h.includes("status");
        if (target.includes("tebakan")) return h.includes("tebakan") || h.includes("boy") || h.includes("girl") || h.includes("gender");
        if (target.includes("waktu")) return h.includes("waktu") || h.includes("time") || h.includes("tanggal");
        return false;
      });
      if (!found) {
        const nextCol = sheet.getLastColumn() + 1;
        sheet.getRange(1, nextCol).setValue(desiredHeaders[i]);
        existing.push(target);
      }
    }
  }

  const finalCol = sheet.getLastColumn();
  sheet.getRange(1, 1, 1, finalCol)
    .setFontWeight("bold")
    .setBackground("#6c4f3b")
    .setFontColor("#faf5ec");
  sheet.setFrozenRows(1);

  try {
    const ui = SpreadsheetApp.getUi();
    if (ui) ui.alert("Format Sheet 'Daftar Tamu' siap digunakan!");
  } catch (e) {}
}

/**
 * Deteksi letak kolom secara dinamis dari baris header ke-1
 */
function getColumnMapping(sheet) {
  const lastCol = Math.max(sheet.getLastColumn(), 6);
  const headerRow = sheet.getRange(1, 1, 1, lastCol).getValues()[0];

  let colUid = 1;
  let colName = 2;
  let colLink = 3;
  let colStatus = 4;
  let colGuess = 5;
  let colTime = 6;

  for (let c = 0; c < headerRow.length; c++) {
    const title = String(headerRow[c] || "").toLowerCase().trim();
    if (title === "uid") {
      colUid = c + 1;
    } else if (title.includes("nama") || title === "name") {
      colName = c + 1;
    } else if (title.includes("link") || title.includes("url")) {
      colLink = c + 1;
    } else if (title.includes("kehadiran") || title.includes("status")) {
      colStatus = c + 1;
    } else if (title.includes("tebakan") || title.includes("boy") || title.includes("girl") || title.includes("gender")) {
      colGuess = c + 1;
    } else if (title.includes("waktu") || title.includes("time") || title.includes("tanggal") || title.includes("konfirmasi")) {
      colTime = c + 1;
    }
  }

  return {
    uid: colUid,
    name: colName,
    link: colLink,
    status: colStatus,
    guess: colGuess,
    time: colTime,
    totalCols: lastCol
  };
}

/**
 * Helper pembuat link undangan personal tanpa double slash
 */
function buildPersonalLink(name, uid) {
  const base = String(BASE_URL_UNDANGAN || "").replace(/\/+$/, "");
  return base + "/?to=" + encodeURIComponent(name) + "&uid=" + encodeURIComponent(uid);
}

/**
 * Generate UID acak & Link Undangan personal untuk semua tamu di Kolom Nama Tamu
 */
function generateUIDAndLinks() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    try {
      SpreadsheetApp.getUi().alert("Sheet 'Daftar Tamu' belum ada. Jalankan menu 1 terlebih dahulu.");
    } catch (e) {}
    return;
  }

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    try {
      SpreadsheetApp.getUi().alert("Belum ada nama tamu. Isi Kolom 'Nama Tamu' mulai baris 2 lalu jalankan menu ini lagi.");
    } catch (e) {}
    return;
  }

  const mapping = getColumnMapping(sheet);
  const data = sheet.getRange(2, 1, lastRow - 1, mapping.totalCols).getValues();
  let updatedCount = 0;

  for (let i = 0; i < data.length; i++) {
    let uid = String(data[i][mapping.uid - 1] || "").trim();
    const name = String(data[i][mapping.name - 1] || "").trim();
    if (!name) continue;

    if (!uid) {
      uid = generateRandomUID(8);
      sheet.getRange(i + 2, mapping.uid).setValue(uid);
    }

    sheet.getRange(i + 2, mapping.link).setValue(buildPersonalLink(name, uid));
    updatedCount++;
  }

  try {
    const ui = SpreadsheetApp.getUi();
    if (ui) ui.alert("Berhasil membuat UID & Link Undangan untuk " + updatedCount + " tamu!");
  } catch (e) {}
}

/**
 * Normalisasi status kehadiran & tebakan Boy/Girl
 */
function normalizeAttendance(raw) {
  const v = String(raw || "").trim().toLowerCase();
  if (v === "hadir" || v === "attending" || v === "yes" || v === "ya") return "Hadir";
  if (v === "tidak" || v === "tidak hadir" || v === "not_attending" || v === "no") return "Tidak Hadir";
  return "";
}

function normalizeGuess(raw) {
  const v = String(raw || "").trim().toLowerCase();
  if (v === "boy" || v === "team boy" || v === "laki-laki") return "Boy";
  if (v === "girl" || v === "team girl" || v === "perempuan") return "Girl";
  return "-";
}

/**
 * Handle API GET:
 * - Dengan ?uid=... : Cek data & status konfirmasi tamu tersebut
 * - Tanpa parameter : Ringkasan jumlah kehadiran & tebakan Boy/Girl
 */
function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet || sheet.getLastRow() < 2) {
      return jsonResponse(
        e && e.parameter && e.parameter.uid
          ? { status: "success", found: false, uid: String(e.parameter.uid).trim() }
          : { status: "ok", totalGuests: 0, attending: 0, notAttending: 0, boyCount: 0, girlCount: 0 }
      );
    }

    const mapping = getColumnMapping(sheet);
    const data = sheet.getRange(2, 1, sheet.getLastRow() - 1, mapping.totalCols).getValues();

    // 1. Lookup tamu berdasarkan UID
    if (e && e.parameter && e.parameter.uid) {
      const targetUid = String(e.parameter.uid).trim().toLowerCase();
      for (let i = 0; i < data.length; i++) {
        const rowUid = String(data[i][mapping.uid - 1] || "").trim();
        if (rowUid.toLowerCase() === targetUid) {
          const statusRaw = String(data[i][mapping.status - 1] || "").trim();
          const guessRaw = String(data[i][mapping.guess - 1] || "").trim();
          const timeVal = data[i][mapping.time - 1];
          const attendanceCode =
            statusRaw.toLowerCase() === "hadir" ? "hadir"
            : statusRaw ? "tidak"
            : "";
          const guessCode =
            guessRaw.toLowerCase() === "boy" ? "boy"
            : guessRaw.toLowerCase() === "girl" ? "girl"
            : "";

          return jsonResponse({
            status: "success",
            found: true,
            uid: rowUid,
            name: String(data[i][mapping.name - 1] || "").trim(),
            attendance: attendanceCode,
            guess: guessCode,
            submittedAt: timeVal instanceof Date ? timeVal.toISOString() : (timeVal ? String(timeVal) : "")
          });
        }
      }
      return jsonResponse({ status: "success", found: false, uid: String(e.parameter.uid).trim() });
    }

    // 2. Ringkasan statistik RSVP & Tebakan Boy/Girl
    let attending = 0;
    let notAttending = 0;
    let boyCount = 0;
    let girlCount = 0;

    for (let i = 0; i < data.length; i++) {
      const st = String(data[i][mapping.status - 1] || "").trim().toLowerCase();
      const gs = String(data[i][mapping.guess - 1] || "").trim().toLowerCase();
      if (st === "hadir") attending++;
      else if (st) notAttending++;
      if (gs === "boy") boyCount++;
      else if (gs === "girl") girlCount++;
    }

    return jsonResponse({
      status: "ok",
      totalGuests: data.length,
      attending: attending,
      notAttending: notAttending,
      boyCount: boyCount,
      girlCount: girlCount
    });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.toString() });
  }
}

/**
 * Handle API POST: Menerima RSVP (Nama, Kehadiran, Boy/Girl, Waktu Isi) dari undangan pop-up
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ status: "error", message: "No data received" });
    }

    const payload = JSON.parse(e.postData.contents);
    const uid = payload.uid ? String(payload.uid).trim() : "";
    const name = payload.name ? String(payload.name).trim() : "";
    const invitedAs = payload.invitedAs ? String(payload.invitedAs).trim() : "";
    const statusLabel = normalizeAttendance(payload.attendance || payload.rsvpStatus);
    const guessLabel = normalizeGuess(payload.guess || payload.genderGuess);
    const now = new Date();

    if (!name && !uid) {
      return jsonResponse({ status: "error", message: "Nama wajib diisi" });
    }
    if (!statusLabel) {
      return jsonResponse({ status: "error", message: "Status kehadiran wajib diisi" });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      setupSheet();
      sheet = ss.getSheetByName(SHEET_NAME);
    }

    const lastRow = sheet.getLastRow();
    const mapping = getColumnMapping(sheet);
    let rowIndexToUpdate = -1;

    // Prioritas 1: Cocokkan berdasarkan UID
    if (uid && lastRow >= 2) {
      const uids = sheet.getRange(2, mapping.uid, lastRow - 1, 1).getValues();
      for (let i = 0; i < uids.length; i++) {
        if (String(uids[i][0] || "").trim().toLowerCase() === uid.toLowerCase()) {
          rowIndexToUpdate = i + 2;
          break;
        }
      }
    }

    // Prioritas 2: Cocokkan berdasarkan Nama Tamu (atau invitedAs)
    if (rowIndexToUpdate === -1 && lastRow >= 2) {
      const searchNames = [name, invitedAs]
        .map(function (n) { return n.toLowerCase(); })
        .filter(function (n) { return n && n !== "tamu undangan"; });
      if (searchNames.length > 0) {
        const names = sheet.getRange(2, mapping.name, lastRow - 1, 1).getValues();
        for (let i = 0; i < names.length; i++) {
          const rowName = String(names[i][0] || "").trim().toLowerCase();
          if (searchNames.indexOf(rowName) !== -1) {
            rowIndexToUpdate = i + 2;
            break;
          }
        }
      }
    }

    if (rowIndexToUpdate > 0) {
      // Update baris tamu yang sudah ada
      if (name) {
        const existingName = String(sheet.getRange(rowIndexToUpdate, mapping.name).getValue() || "").trim();
        if (!existingName) {
          sheet.getRange(rowIndexToUpdate, mapping.name).setValue(name);
        }
      }
      sheet.getRange(rowIndexToUpdate, mapping.status).setValue(statusLabel);
      sheet.getRange(rowIndexToUpdate, mapping.guess).setValue(guessLabel);
      sheet.getRange(rowIndexToUpdate, mapping.time).setValue(now);

      return jsonResponse({
        status: "success",
        action: "updated",
        data: {
          uid: uid || String(sheet.getRange(rowIndexToUpdate, mapping.uid).getValue() || ""),
          name: name || String(sheet.getRange(rowIndexToUpdate, mapping.name).getValue() || ""),
          attendance: statusLabel,
          guess: guessLabel,
          submittedAt: now.toISOString()
        }
      });
    } else {
      // Mode Publik: Buat baris baru otomatis
      const newUid = uid || generateRandomUID(8);
      const effectiveName = name || invitedAs || "Tamu";
      const link = buildPersonalLink(effectiveName, newUid);

      const newRow = [];
      for (let c = 1; c <= mapping.totalCols; c++) {
        if (c === mapping.uid) newRow.push(newUid);
        else if (c === mapping.name) newRow.push(effectiveName);
        else if (c === mapping.link) newRow.push(link);
        else if (c === mapping.status) newRow.push(statusLabel);
        else if (c === mapping.guess) newRow.push(guessLabel);
        else if (c === mapping.time) newRow.push(now);
        else newRow.push("");
      }

      sheet.appendRow(newRow);

      return jsonResponse({
        status: "success",
        action: "created",
        data: {
          uid: newUid,
          name: effectiveName,
          attendance: statusLabel,
          guess: guessLabel,
          submittedAt: now.toISOString()
        }
      });
    }
  } catch (err) {
    return jsonResponse({ status: "error", message: err.toString() });
  }
}

/**
 * Helper response JSON
 */
function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
