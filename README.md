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
2. Use an isolated Google service account with Sheets API enabled and Viewer access to this workbook only. Store its credential JSON as the GitHub Actions secret SHEETS_READER, and the workbook ID as the secret SHEET_ID. Never commit either value.
3. Set the repository variables APP_FORM_URL and PROJECT_FORM_URL to the two full responder addresses ending in /viewform. Run Build and sync competition manually. Confirm a sample app, a pending project, an approved project and a hidden project. Remove test submissions before release. Use a fresh workbook and production forms at launch.
4. Keep the Apps and Projects response sheet order and headers. Apps column D is Package Name. Projects column B is Author / Team Name, C is the private email, D through L contain the public fields. N is status, O is private review_notes and P is slug_override. Only approved rows publish. Check external links, image availability, slug uniqueness and that public fields contain no private data before approval. Use a 3–64 character slug without consecutive hyphens. Keep it stable.
5. Pushes to main and manual dispatches build the site. The scheduled run at minute 17 every two hours skips unchanged content. If fetching or validation fails, the previous Pages deployment stays live. The empty data files are for preview without credentials only.

Publishing a static site makes all deployed files public. Never put raw responses in this repository. The site does not track eligibility, ownership or download rankings.

## Owner-only form preview

Private links on the Setup sheet select an approved pair of Google Forms. The preview passes responder IDs in the fragment only, strips them from the address bar, and checks the pair against a public SHA-256 fingerprint before loading either form. Reloading returns to the normal site. The fingerprint prevents substitution of arbitrary forms. Access control is enforced by Google, so keep both forms restricted to the owner.

Keep APP_FORM_URL and PROJECT_FORM_URL unset during private testing. They are public launch settings. SHEET_ID and SHEETS_READER can be configured independently as a pair. Enabling synchronization publishes all matching registered apps and approved projects to the public gallery, including any test records. Use a clean set of rows before enabling.
