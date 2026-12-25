"""Keep the private validation output outside of the Pages upload directory."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import build
from sync_entries import fetch, fetch_gallery

def main():
    mode = os.getenv("GALLERY_MODE") or "preview"
    if mode not in ("preview","validate","publish"):
        raise SystemExit("Unknown gallery mode")
    forms = [bool(os.getenv(k)) for k in ("APP_FORM_URL","PROJECT_FORM_URL")]
    if any(forms) and (not all(forms) or mode != "publish"):
        raise SystemExit("Public forms require both addresses and publish mode")
    if mode != "preview":
        web = [bool(os.getenv(k)) for k in ("GALLERY_WEB_APP","GALLERY_CREDENTIAL")]
        reader = [bool(os.getenv(k)) for k in ("SHEETS_READER","SHEET_ID")]
        if all(web) and not any(reader):
            data = fetch_gallery()
        elif all(reader) and not any(web):
            data = fetch()
        else:
            raise SystemExit("Configure exactly one complete reader")
        if mode == "publish":
            build.build(*data)
            return
        public_dir = build.OUT
        with TemporaryDirectory() as tmp:
            try:
                build.OUT = Path(tmp) / "private"
                build.build(*data)
            finally:
                build.OUT = public_dir
        print("Private gallery validation passed. No submissions uploaded.")
    build.build([], [])

if __name__ == "__main__":
    main()
