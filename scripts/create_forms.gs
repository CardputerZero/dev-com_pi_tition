// Run once in a spreadsheet-bound Apps Script project on the private test spreadsheet.
// Both forms start unpublished. Never grant public access to the spreadsheet.
// Requires the advanced Drive service (v3). Read every page including responder grants.
function permissionsForTest_(fileId) {
  let pageToken;
  const grants = [];
  do {
    const page = Drive.Permissions.list(fileId, {
      includePermissionsForView:'published', pageToken:pageToken,
      fields:'nextPageToken,permissions(id,type,role,view,emailAddress)'
    });
    grants.push(...(page.permissions || []));
    pageToken = page.nextPageToken;
  } while (pageToken);
  return grants;
}

function assertTestOwner_(grants, email) {
  const mine = g => g.type === 'user' && (g.emailAddress || '').toLowerCase() === email;
  if (!email || !grants.some(g => mine(g) && g.role === 'owner') || !grants.every(mine)) {
    throw Error('The private test owner must be the only account with access.');
  }
}

function restrictNewTestForm_(form, email) {
  if (!form.supportsAdvancedResponderPermissions() || form.isPublished()) {
    throw Error('Expected a new unpublished form with granular respondent controls.');
  }
  // Only touch the form just created here. Never change sharing on an existing file.
  const id = form.getId();
  for (const g of permissionsForTest_(id)) {
    if (g.view === 'published' && g.role === 'reader' &&
        (g.type !== 'user' || (g.emailAddress || '').toLowerCase() !== email)) {
      Drive.Permissions.remove(id, g.id);
    }
  }
  // The owner already has responder access. Avoid sending invitations.
  assertTestOwner_(permissionsForTest_(id), email);
}

function setupCompetition() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const email = (PropertiesService.getScriptProperties().getProperty('TEST_RESPONDER') || '').trim().toLowerCase();
  if (!email || email !== Session.getEffectiveUser().getEmail().toLowerCase()) {
    throw Error('Set private TEST_RESPONDER to the designated test owner and run as that account.');
  }
  assertTestOwner_(permissionsForTest_(book.getId()), email);
  const props = PropertiesService.getDocumentProperties();
  const url = 'https://cardputer.cc/dev-com_pi_tition/';
  const title = 'CardputerZero Dev Com"π"tition';
  const dashboard = book.getSheetByName('Setup') || book.insertSheet('Setup');
  dashboard.getRange('A1:C1').setValues([['Track', 'Edit (private)', 'Responder URL']]);
  dashboard.setFrozenRows(1);
  dashboard.setColumnWidth(1,120);
  dashboard.setColumnWidths(2,2,440);
  function create(track, row) {
    const existing = props.getProperty(track);
    if (existing && book.getSheetByName(track)) {
      assertTestOwner_(permissionsForTest_(existing), email);
      return;
    }
    if (existing || book.getSheetByName(track)) throw Error('Check existing '+track+' before retrying.');
    const form = FormApp.create('[TEST] '+title+' · '+track, false);
    props.setProperty(track,form.getId());
    restrictNewTestForm_(form,email);
    dashboard.getRange(row,1,1,3).setValues([[track,form.getEditUrl(),form.getPublishedUrl()]]);
    form.setCollectEmail(false).setAllowResponseEdits(false).setPublishingSummary(false)
      .setShowLinkToRespondAgain(false).setShuffleQuestions(false)
      .setDescription('Test submissions only. Use sample information. Contact details are private. Rules: '+url)
      .setConfirmationMessage('Submission received. View the gallery at '+url+'gallery/');
    const field = (name, required=true) => form.addTextItem().setTitle(name).setRequired(required);
    const contact = () => field('Email Address').setHelpText('Private. For organizer contact only.')
      .setValidation(FormApp.createTextValidation().requireTextIsEmail().build());
    const github = required => field('GitHub Username',required)
      .setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^[A-Za-z0-9-]{1,39}$').build());
    const web = (name,required=true) => field(name,required).setHelpText('Public https:// link')
      .setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^https://[^\\s]+$').build());
    if (track==='Apps') {
      github(true); contact();
      field('Package Name').setHelpText('Package identifier from the Store, not the app title.')
        .setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^[a-z0-9][a-z0-9+.-]{1,127}$').build());
      form.addParagraphTextItem().setTitle('Additional Notes').setRequired(false);
    } else {
      field('Author / Team Name'); contact(); github(false);
      field('Project Name');
      field('Project Slug').setHelpText(url+'gallery/projects/portable-radio/ — use 3–64 lowercase letters, digits and single hyphens.')
        .setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^([a-z0-9]{3,64}|[a-z0-9]+(-[a-z0-9]+)+)$').build());
      form.addListItem().setTitle('Project Category').setChoiceValues(['System','Hardware modification','Hardware extension','Other']).setRequired(true);
      web('Project Link');
      field('Short Description').setValidation(FormApp.createTextValidation().requireTextLengthLessThanOrEqualTo(240).build());
      web('Cover Image URL');
      form.addParagraphTextItem().setTitle('Project Description (Markdown)').setRequired(true)
        .setHelpText('Paste Markdown source with full public https:// image links. Relative paths and raw HTML are unsupported. Do not include private contact details.');
      web('Demo Video URL',false);
    }
    form.addCheckboxItem().setTitle('Agreement').setRequired(true)
      .setChoiceValues(['I agree to the competition rules and consent to publication of the submitted work and public fields.']);
    const old = book.getSheets().map(s=>s.getSheetId());
    form.setDestination(FormApp.DestinationType.SPREADSHEET,book.getId());
    let sheet;
    for(let i=0;i<15 && !sheet;i++){
      Utilities.sleep(1000);
      sheet=SpreadsheetApp.openById(book.getId()).getSheets().find(s=>!old.includes(s.getSheetId()));
    }
    if(!sheet)throw Error('Response sheet not available. Inspect the private workbook.');
    sheet.setName(track).setFrozenRows(1);
    if(track==='Projects'){
      sheet.getRange('N1:P1').setValues([['status','review_notes','slug_override']]).setBackground('#bcea9c').setFontWeight('bold');
      sheet.getRange('N2:N').setDataValidation(SpreadsheetApp.newDataValidation()
        .requireValueInList(['pending','approved','rejected','hidden'],true).setAllowInvalid(false).build());
    }
    SpreadsheetApp.flush();
  }
  create('Apps',2);
  create('Projects',3);
}
