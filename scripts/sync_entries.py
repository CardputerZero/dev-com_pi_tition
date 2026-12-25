"""Never persist form responses. Fetch only public and moderation columns, check headers before reading rows."""
import os,json,re
from google.oauth2.service_account import Credentials
from google.auth.transport.requests import AuthorizedSession

def extract(rows, columns):
    if not rows or any(h not in rows[0] or rows[0].count(h)!=1 for h in columns.values()):
        raise ValueError("Sheet headers do not match")
    idx = {k:rows[0].index(h) for k,h in columns.items()}
    for row in rows[1:]:
        yield {k:str(row[n]).strip() if n<len(row) else "" for k,n in idx.items()}

def public_data(apps, projects):
    names = set()
    for row in extract(apps,{"package":"Package Name"}):
        name = row["package"].lower()
        if re.fullmatch(r'[a-z0-9][a-z0-9+.-]{1,127}',name):
            names.add(name)
    fields = dict(name="Project Name", author="Author / Team Name", github="GitHub Username",
                  slug="Project Slug",category="Project Category",link="Project Link",
                  summary="Short Description", cover="Cover Image URL",
                  description="Project Description (Markdown)",video="Demo Video URL",
                  status="status", override="slug_override")
    approved=[]
    for p in extract(projects,fields):
        if p.pop("status")!="approved":
            continue
        p["slug"]=p.pop("override") or p["slug"]
        approved.append(p)
    return sorted(names),approved

def fetch():
    try:
        auth=Credentials.from_service_account_info(json.loads(os.environ["SHEETS_READER"]),
          scopes=["https://www.googleapis.com/auth/spreadsheets.readonly"])
        with AuthorizedSession(auth) as session:
            resp=session.get("https://sheets.googleapis.com/v4/spreadsheets/"+os.environ["SHEET_ID"]+"/values:batchGet",
              params={"ranges":["Apps!D:D","Projects!B:B","Projects!D:N","Projects!P:P"]},timeout=30)
            resp.raise_for_status()
            apps, authors, fields, overrides = [r["values"] for r in resp.json()["valueRanges"]]
            projects=[]
            for i, row in enumerate(fields):
                # Sheets omits empty trailing cells. Preserve column positions, including overrides.
                override = overrides[i] if i<len(overrides) else []
                projects.append((authors[i] or [""])[:1] + (row+[""]*11)[:11] + (override or [""])[:1])
        return public_data(apps, projects)
    except Exception:
        raise SystemExit("Private sheet unavailable or schema invalid. Keeping previous deployment.") from None

def fetch_gallery():
    """Only send the credential to the configured Google Apps Script deployment."""
    import requests
    from urllib.parse import urlsplit
    try:
        url = os.environ["GALLERY_WEB_APP"]
        if not re.fullmatch(r"https://script\.google\.com/macros/s/[\w-]{20,256}/exec", url, re.ASCII):
            raise ValueError()
        response = requests.post(url, data=os.environ["GALLERY_CREDENTIAL"].encode("ascii"),
            headers={"Content-Type":"text/plain; charset=utf-8"}, allow_redirects=False, timeout=40)
        if response.status_code in (302,303):
            target = response.headers["Location"]
            parsed = urlsplit(target)
            if (parsed.scheme, parsed.netloc) != ("https","script.googleusercontent.com"):
                raise ValueError()
            response = requests.get(target, allow_redirects=False, timeout=40)
        if response.status_code != 200:
            raise ValueError()
        data = response.json()
        if data["version"] != 1:
            raise ValueError()
        return public_data(data["apps"], data["projects"])
    except Exception:
        raise SystemExit("Gallery reader unavailable or schema invalid. Keeping previous deployment.") from None
