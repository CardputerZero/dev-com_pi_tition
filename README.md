# CardputerZero Dev Com"π"tition

[Preview](https://cardputer.cc/dev-com_pi_tition/) · [Submit](https://cardputer.cc/dev-com_pi_tition/submit/) · [Gallery](https://cardputer.cc/dev-com_pi_tition/gallery/)

This is the public preview. The original illustration and Chinese copy are from the supplied design draft. Keep the noindex tag in templates/page.html until launch. No test registrations are published.

## Run locally

Use Python 3.10 or later in a virtual environment.

```sh
python3 -m pip install -r requirements.txt
python3 -m unittest discover -s tests
python3 scripts/build.py
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Only dist is deployed. The Store card layout comes from CardputerZero/cardputerzero.github.io at ee589d84. Match by download.package and approved review status. The gallery reads the live index from cardputer.cc. Store publication and event registration are separate.

## Test registration

1. Use a private Google spreadsheet. Bind [create_forms.gs](scripts/create_forms.gs) to it, enable the advanced Drive service (v3), set the private script property TEST_RESPONDER to the sole test owner’s email, and run setupCompetition as that owner. Never commit the address. The two test forms start unpublished. Setup lists private edit links and responder links. Keep general access restricted. Only the designated owner may respond in testing. Confirm published-view permissions before enabling responses. Do not enable link, group or domain access. Leave response summaries and response editing off.
2. Run `python3 scripts/configure_reader.py` once from a trusted checkout with GitHub repository administration rights. It binds a new random credential to the workbook, sets the Actions secret GALLERY_CREDENTIAL and writes only its fingerprint to [gallery_reader.gs](scripts/gallery_reader.gs). If the reader is already enrolled, skip this step.
3. Add the enrolled gallery_reader.gs as a second file in the bound Apps Script project. Deploy it as a web app running as the owner, accessible to anyone including signed-out callers. The endpoint accepts authenticated POST requests only. Never change the sharing settings of the workbook or forms. Keep the /exec address in the Actions secret GALLERY_WEB_APP. A separate service account with read-only Sheets access and only SHEET_ID and SHEETS_READER set is also supported. Configure one reader at a time.
4. Keep the Apps and Projects response sheet order and headers. Apps column D is Package Name. Projects column B is Author / Team Name, C is the private email, D through L contain the public fields. N is status, O is private review_notes and P is slug_override. Only approved rows publish. Check external links, image availability, slug uniqueness and that public fields contain no private data before approval. Use a 3–64 character slug without consecutive hyphens. Keep it stable.
5. Pushes to main and manual dispatches build the site. The scheduled run at minute 17 every two hours skips unchanged content. If fetching or validation fails, the previous Pages deployment stays live. The empty data files are for preview without credentials only.

Publishing a static site makes all deployed files public. Never put raw responses in this repository. The site does not track eligibility, ownership or download rankings.

## Owner-only form preview

Private links on the Setup sheet select an approved pair of Google Forms. The preview passes responder IDs in the fragment only, strips them from the address bar, and checks the pair against a public SHA-256 fingerprint before loading either form. Reloading returns to the normal site. The fingerprint prevents substitution of arbitrary forms. Access control is enforced by Google, so keep both forms restricted to the owner.

## Synchronization modes

Set the repository variable GALLERY_MODE and run Build and sync competition manually after changes.

- `preview` (default) builds an empty gallery without accessing Google.
- `validate` reads the private workbook, builds a temporary gallery and removes it before uploading the empty public preview. Leave APP_FORM_URL and PROJECT_FORM_URL unset. Test pending, approved and hidden projects before launch.
- `publish` uploads all registered package names and approved projects. The browser only displays apps approved in the live store. Remove test records and check all public fields before switching. To open submissions, set both APP_FORM_URL and PROJECT_FORM_URL to public responder links ending in /viewform. These variables are public launch settings.

For a new workbook, retire the previous web app and credential and enroll a fresh reader. Updating a deployed reader requires a new deployment version in Apps Script. Never put a reader credential in a query string, logs or the workbook.
