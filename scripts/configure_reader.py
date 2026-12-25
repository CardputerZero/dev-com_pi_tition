"""Enroll a new read-only gallery connection. Run locally before deploying the .gs file."""
from getpass import getpass
import hashlib
import json
from pathlib import Path
import re
import secrets
import subprocess

def enroll(sheet_id):
    if not re.fullmatch(r'[A-Za-z0-9_-]{20,128}', sheet_id):
        raise SystemExit('Invalid spreadsheet identifier.')
    script = Path(__file__).with_name('gallery_reader.gs')
    credential = sheet_id + '.' + secrets.token_urlsafe(32)
    fingerprint = hashlib.sha256(credential.encode('ascii')).hexdigest()
    content, count = re.subn(r"const GALLERY_FINGERPRINT = '(?:PENDING|[a-f0-9]{64})';",
        f"const GALLERY_FINGERPRINT = '{fingerprint}';",script.read_text())
    if count != 1:
        raise SystemExit('Cannot find a unique reader fingerprint.')
    repo = 'CardputerZero/dev-com_pi_tition'
    existing = json.loads(subprocess.check_output(['gh','secret','list','-R',repo,'--json','name']))
    if any(s['name']=='GALLERY_CREDENTIAL' for s in existing):
        raise SystemExit('Reader already configured. Revoke the old reader before replacing it.')
    subprocess.run(['gh','secret','set','GALLERY_CREDENTIAL','-R',repo],input=credential.encode('ascii'),check=True)
    script.write_text(content)
    print('Credential stored in GitHub Actions. Deploy gallery_reader.gs.')

if __name__ == '__main__':
    enroll(getpass('Private spreadsheet ID: ').strip())
