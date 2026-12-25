"""Generate only the files intended for the public Pages artifact."""
from pathlib import Path
import html, json, os, re, shutil
from urllib.parse import urlsplit
import nh3
from markdown_it import MarkdownIt

OUT = Path("dist")
TITLE = 'CardputerZero Dev Com"π"tition'
slug = re.compile(r'(?=.{3,64}$)[a-z0-9]+(?:-[a-z0-9]+)*')
package = re.compile(r'[a-z0-9][a-z0-9+.-]{1,127}')
md = MarkdownIt("commonmark", {"html": False}).enable(["table","strikethrough"])

def safe_link(s):
    try:
        u = urlsplit(s)
        return u.scheme == "https" and bool(u.hostname) and not u.username and not re.search(r'[\s\\\x00-\x1f]', s)
    except ValueError:
        return False

def render_markdown(s):
    def attr(tag, key, val):
        if key in ("href", "src") and not safe_link(val):
            return None
        return val
    return nh3.clean(md.render(s), attribute_filter=attr, url_schemes={"https"},
                     link_rel="noopener noreferrer nofollow")

def template(name):
    return Path("templates", name + ".html").read_text()

def fill(t, values):
    return re.sub(r'{{(\w+)}}', lambda m: values[m[1]], t)

def write_page(path, content, page, title, meta=""):
    root = "../" * len(Path(path).parts) or "./"
    shell = fill(template("page"), dict(root=root, title=html.escape(title), meta=meta, page=page,
                                        content="{{content}}"))
    dest = OUT / path
    dest.mkdir(parents=True, exist_ok=True)
    (dest / "index.html").write_text(shell.replace("{{content}}",content))

def build(apps, projects):
    if any(not package.fullmatch(a) for a in apps):
        raise ValueError("Invalid package")
    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree("site/assets", OUT / "assets")
    for folder, page, title in (("", "home", TITLE), ("submit","submit","Submit · "+TITLE),
                                 ("gallery","gallery","Gallery · "+TITLE)):
        body = (Path("site")/folder/"index.html").read_text()
        write_page(folder,body.replace("{{nav}}",template("nav").replace("{{root}}","../" if folder else "./")),page,title)
    summaries, seen = [], set()
    for row in projects:
        key = row["slug"]
        if not slug.fullmatch(key) or key in seen:
            raise ValueError("Invalid or duplicate approved project slug")
        seen.add(key)
        if not safe_link(row["cover"]) or not safe_link(row["link"]) or (row.get("video") and not safe_link(row["video"])):
            raise ValueError("Invalid public link")
        if not all(row[k] for k in ("name","author","description","category","summary")):
            raise ValueError("Missing project fields")
        values = {k:html.escape(v) for k,v in row.items()}
        values.update(nav=template("nav").replace("{{root}}","../../../"),
                      description=render_markdown(row["description"]),
                      video=f'<a href="{values["video"]}">演示视频 ↗</a>' if row.get("video") else "",
                      github=f'<a href="https://github.com/{values["github"]}">GitHub ↗</a>' if re.fullmatch('[a-zA-Z0-9-]{1,39}',row.get("github","")) else "")
        meta = "".join(f'<meta property="og:{k}" content="{values[v]}">' for k,v in
                       (("title","name"),("description","summary"),("image","cover")))
        write_page("gallery/projects/"+key,fill(template("project"),values),"project",row["name"]+" · "+TITLE,meta)
        summaries.append({k:row[k] for k in ("slug","author","name","category","summary","cover")})
    forms = {kind:os.getenv(kind.upper()+"_FORM_URL","") for kind in ["app","project"]}
    for url in forms.values():
        if url and not re.fullmatch(r'https://docs\.google\.com/forms/d/e/[\w-]+/viewform',url):
            raise ValueError("Use the public Google Forms responder URL")
    for name, data in dict(apps=sorted(set(apps)), projects=summaries, forms=forms).items():
        (OUT/"assets"/(name+".json")).write_text(json.dumps(data, ensure_ascii=False))

if __name__ == "__main__":
    if os.environ.get("SHEET_ID"):
        from sync_entries import fetch
        build(*fetch())
    else:
        build(*(json.loads(Path("data",k+".json").read_text()) for k in ["apps","projects"]))

