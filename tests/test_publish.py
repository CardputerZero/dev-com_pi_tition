from pathlib import Path
from unittest import TestCase
from unittest.mock import patch
import sys,tempfile
sys.path.insert(0,"scripts")
import build
from sync_entries import public_data

headers="Author / Team Name|GitHub Username|Project Name|Project Slug|Project Category|Project Link|Short Description|Cover Image URL|Project Description (Markdown)|Demo Video URL|Agreement|status|review_notes|slug_override".split("|")

def data():
    row=["Team","tester","<Demo>","demo","Hardware","https://example.org","Intro","https://example.org/a.png",
         "## Text\n\n![Pic](https://example.org/a.png)\n\n<script>bad</script> [test](javascript:bad)","","Yes","approved","PRIVATE",""]
    return public_data([["Package Name","Email Address"],["test-app","PRIVATE"],["test-app"],["!!!"]],
        [headers,row,["PRIVATE"]*11+["pending"],["PRIVATE"]*11+["rejected"]])

class Publish(TestCase):
    def test_filter(self):
        apps, projects=data()
        self.assertEqual(apps,["test-app"])
        self.assertEqual(len(projects),1)
        self.assertNotIn("PRIVATE",str(projects))
    def test_projection(self):
        with tempfile.TemporaryDirectory() as tmp,patch.object(build,"OUT",Path(tmp)/"dist"):
            build.build(*data())
            detail=(build.OUT/"gallery/projects/demo/index.html").read_text()
            self.assertIn("&lt;Demo&gt;",detail)
            self.assertIn("<h2>Text</h2>",detail)
            self.assertNotIn("<script>bad",detail)
            self.assertNotIn('href="javascript:',detail)
            self.assertNotIn("PRIVATE",detail)
            self.assertIn('href="../../../gallery/"',detail)
            self.assertTrue((build.OUT/"submit/index.html").exists())
            self.assertNotIn("description",(build.OUT/"assets/projects.json").read_text())
    def test_conflict(self):
        with tempfile.TemporaryDirectory() as tmp,patch.object(build,"OUT",Path(tmp)/"dist"):
            a,p=data()
            with self.assertRaises(ValueError): build.build(a,p+p)
            with self.assertRaises(ValueError): build.build(a,[dict(p[0],slug="../unsafe")])
    def test_invalid_sheet(self):
        with self.assertRaises(ValueError): public_data([["Email"]],[headers])
    def test_links(self):
        self.assertNotIn('src="relative',build.render_markdown("![bad](relative.png)"))
        self.assertFalse(build.safe_link("file:///bad"))
        self.assertFalse(build.safe_link("//bad"))
        self.assertTrue(build.safe_link("https://example.com/test.jpg"))
