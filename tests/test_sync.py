import os, sys, tempfile
from pathlib import Path
from unittest import TestCase
from unittest.mock import Mock, patch
sys.path.insert(0,'scripts')
import build, ci_build, sync_entries
from test_publish import data, headers

url = "https://script.google.com/macros/s/" + "a"*50 + "/exec"
env = {"GALLERY_WEB_APP":url, "GALLERY_CREDENTIAL":"dummy"}

class Reader(TestCase):
    @patch.dict(os.environ,env,clear=True)
    @patch('requests.get')
    @patch('requests.post')
    def test_redirect(self, post, get):
        target = 'https://script.googleusercontent.com/macros/echo?x=1'
        post.return_value = Mock(status_code=302,headers={'Location':target})
        get.return_value.status_code = 200
        get.return_value.json.return_value = {"version":1,"apps":[["Package Name"],["one"]],"projects":[headers]}
        self.assertEqual(sync_entries.fetch_gallery(),(["one"],[]))
        get.assert_called_once_with(target,allow_redirects=False,timeout=40)
        self.assertFalse(post.call_args.kwargs['allow_redirects'])

    @patch.dict(os.environ,env,clear=True)
    @patch('requests.get')
    @patch('requests.post')
    def test_fail_closed(self,post,get):
        for code in [302,307,403,200]:
            post.return_value = Mock(status_code=code,headers={'Location':'https://other.example.org'})
            post.return_value.json.return_value = {"error":"Unavailable"}
            with self.assertRaises(SystemExit):
                sync_entries.fetch_gallery()
        get.assert_not_called()
        post.reset_mock()
        os.environ["GALLERY_WEB_APP"]=url.replace('google.com','google.com.example.com')
        with self.assertRaises(SystemExit):
            sync_entries.fetch_gallery()
        post.assert_not_called()

    @patch.dict(os.environ,env,clear=True)
    @patch('ci_build.fetch_gallery',return_value=data())
    def test_isolation(self, fetch):
        with tempfile.TemporaryDirectory() as tmp, patch.object(build,'OUT',Path(tmp)/'dist'):
            ci_build.main()
            fetch.assert_not_called()
            os.environ["GALLERY_MODE"]="validate"
            ci_build.main()
            fetch.assert_called_once()
            self.assertEqual((build.OUT/'assets/projects.json').read_text(),'[]')
            self.assertEqual((build.OUT/'assets/apps.json').read_text(),'[]')
            self.assertFalse((build.OUT/'gallery/projects').exists())
            os.environ["GALLERY_MODE"]="publish"
            ci_build.main()
            self.assertTrue((build.OUT/'gallery/projects/demo/index.html').exists())
            del os.environ["GALLERY_WEB_APP"]
            with self.assertRaises(SystemExit):
                ci_build.main()
            self.assertTrue((build.OUT/'gallery/projects/demo/index.html').exists())
