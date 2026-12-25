// Add this file to the spreadsheet's existing Apps Script project.
// The fingerprint binds a random GitHub Actions secret to exactly one workbook.
// Never paste the credential itself into this file or a URL.
const GALLERY_FINGERPRINT = '189c22d0417ad066bab53a046af51924b960d87cbf5360d2f84c08228c880512';

function doPost(e) {
  let result = {error: 'Unavailable'};
  try {
    const credential = e.postData.contents;
    if (!/^[A-Za-z0-9_-]{20,128}\.[A-Za-z0-9_-]{43}$/.test(credential)) throw Error();
    const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, credential);
    const hex = digest.map(n => ('0' + (n & 255).toString(16)).slice(-2)).join('');
    if (hex !== GALLERY_FINGERPRINT) throw Error();
    const book = SpreadsheetApp.openById(credential.split('.')[0]);
    result = galleryRows_(book);
  } catch (_) {
    // Never return error details, spreadsheet identifiers or raw response rows.
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function galleryRows_(book) {
  const apps = book.getSheetByName('Apps');
  const projects = book.getSheetByName('Projects');
  const names = apps.getRange(1, 4, apps.getLastRow(), 1).getDisplayValues();
  const n = projects.getLastRow();
  const authors = projects.getRange(1, 2, n, 1).getDisplayValues();
  const fields = projects.getRange(1, 4, n, 9).getDisplayValues();
  const overrides = projects.getRange(1, 16, n, 1).getDisplayValues();
  const statuses = projects.getRange(1, 14, n, 1).getDisplayValues();
  const headers = ['Author / Team Name', 'GitHub Username', 'Project Name', 'Project Slug',
    'Project Category', 'Project Link', 'Short Description', 'Cover Image URL',
    'Project Description (Markdown)', 'Demo Video URL', 'status', 'slug_override'];
  const row = i => [...authors[i], ...fields[i], ...statuses[i], ...overrides[i]];
  if (names[0][0] !== 'Package Name' || JSON.stringify(row(0)) !== JSON.stringify(headers)) throw Error();
  const approved = [headers];
  for (let i = 1; i < n; i++) {
    if (statuses[i][0] === 'approved') approved.push(row(i));
  }
  return {version: 1, apps: names, projects: approved};
}
