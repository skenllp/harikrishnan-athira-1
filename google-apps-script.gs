/**
 * RSVP -> Google Sheet for the Harikrishnan & Athira wedding website.
 *
 * You do NOT need to create the sheet yourself. This script creates a Google Sheet
 * called "Harikrishnan & Athira - Wedding RSVPs" in your Google Drive the first time
 * it runs, adds the column headings, and then adds one row per RSVP.
 *
 * SETUP (about 3 minutes, signed in to the Google account that should own the sheet)
 * 1. Open https://script.google.com  ->  New project.
 * 2. Delete the starter code, paste this whole file, and click Save.
 * 3. Change NOTIFY_EMAIL below to your email (or leave it as is for no emails).
 * 4. In the function dropdown at the top choose  setup  and click Run.
 *    Approve the permissions (Advanced -> Go to project (unsafe) is normal for your
 *    own script). When it finishes, View -> Logs shows the link to your new sheet.
 * 5. Deploy -> New deployment -> gear icon -> Web app.
 *      Execute as:      Me
 *      Who has access:  Anyone
 *    Click Deploy and copy the Web app URL (it ends in /exec).
 * 6. In index.html find   const RSVP_SHEET_ENDPOINT = "PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE";
 *    and paste your /exec URL between the quotes. Re-upload the site to Vercel.
 * 7. Test: submit the RSVP form on the live site; a new row appears in the sheet.
 *
 * If you edit this script later: Deploy -> Manage deployments -> pencil icon ->
 * Version: New version -> Deploy (the /exec URL stays the same).
 */

// Email that gets a note for every RSVP. Leave as is to turn emails off.
var NOTIFY_EMAIL = 'YOUR_EMAIL_HERE@example.com';

var SHEET_TITLE = 'Harikrishnan & Athira - Wedding RSVPs';
var HEADERS = ['Timestamp (IST)', 'Name', 'Phone / WhatsApp', 'Attending', 'Guests', 'Message'];

/** Run this once from the editor (step 4). */
function setup() {
  var sheet = getSheet_();
  Logger.log('Your RSVP sheet: ' + sheet.getParent().getUrl());
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var data = JSON.parse(e.postData.contents);
    var sheet = getSheet_();
    var when = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm a');
    var row = sheet.getLastRow() + 1;

    // Write as text so phone numbers like +91 80751 51282 are never turned into formulas/numbers.
    sheet.getRange(row, 1, 1, HEADERS.length).setNumberFormat('@').setValues([[
      when,
      clean_(data.name),
      clean_(data.phone),
      clean_(data.attending),
      clean_(data.guests),
      clean_(data.message)
    ]]);

    try { notify_(data, when); } catch (mailErr) { /* the RSVP is already saved; ignore email problems */ }

    return json_({ result: 'success' });
  } catch (err) {
    return json_({ result: 'error', message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Open the /exec URL in a browser to check the endpoint is live.
function doGet() {
  return ContentService.createTextOutput('RSVP endpoint is live.').setMimeType(ContentService.MimeType.TEXT);
}

/* ---------------- helpers ---------------- */

function getSheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  var ss;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; }
  }
  if (!ss) {
    ss = SpreadsheetApp.create(SHEET_TITLE);
    props.setProperty('SHEET_ID', ss.getId());
  }
  var sheet = ss.getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
      .setFontWeight('bold').setBackground('#f3e6c4');
    sheet.setFrozenRows(1);
    sheet.setColumnWidths(1, HEADERS.length, 170);
    sheet.setColumnWidth(6, 360);
  }
  return sheet;
}

// Trim, cap the length, and neutralise anything that could be read as a spreadsheet formula.
function clean_(v) {
  var t = String(v == null ? '' : v).trim().slice(0, 1000);
  return /^[=+\-@]/.test(t) && !/^\+\d/.test(t) ? "'" + t : t;
}

function notify_(data, when) {
  if (!NOTIFY_EMAIL || NOTIFY_EMAIL.indexOf('YOUR_EMAIL_HERE') === 0) return;
  MailApp.sendEmail(
    NOTIFY_EMAIL,
    'New RSVP: ' + (data.name || 'Someone') + ' - ' + (data.attending || ''),
    'A new RSVP came in for Harikrishnan & Athira\'s wedding.\n\n' +
    'Name: ' + (data.name || '-') + '\n' +
    'Phone: ' + (data.phone || '-') + '\n' +
    'Attending: ' + (data.attending || '-') + '\n' +
    'Guests: ' + (data.guests || '-') + '\n' +
    'Message: ' + (data.message || '-') + '\n' +
    'Received: ' + when + '\n\n' +
    'Full list: ' + getSheet_().getParent().getUrl()
  );
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
