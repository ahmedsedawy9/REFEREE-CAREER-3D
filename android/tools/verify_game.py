"""Verify the asset set in the working copy and optionally in a built APK."""
from pathlib import Path
import hashlib, sys, zipfile, xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]
main=root/'app/src/main'
game=main/'assets/game'
pkg='com.ahmedsedawy.refereecareer3d'
def require(condition, detail):
    if not condition: raise SystemExit('Invalid: '+str(detail))
entries=(root/'game-files.sha256').read_text().splitlines()
files={path:digest for digest,path in (line.split('  ',1) for line in entries)}
require(len(entries)==len(files)==244,'expected 244 resources')
require(set(files)=={p.relative_to(game).as_posix() for p in game.rglob('*') if p.is_file()},'resource set')
for name in ['game.html','main.js','screenBoot.js','vendor/three.module.min.js','mable-assets.js','assets/brand/icon.png']:
    require(name in files,name)
for name,digest in files.items():
    require(hashlib.sha256((game/name).read_bytes()).hexdigest()==digest,name)
icon = main/'res/drawable/game_icon.xml'
require(icon.is_file(),'vector launcher icon')
icon_xml = ET.parse(icon).getroot()
require(icon_xml.tag.endswith('vector'),'valid vector launcher icon')
ns='{http://schemas.android.com/apk/res/android}'
xml=ET.parse(main/'AndroidManifest.xml')
require(xml.find('application').get('{http://schemas.android.com/apk/res/android}icon')=='@drawable/game_icon','manifest icon reference')
require(xml.find('application/activity').get(ns+'name')==pkg+'.MainActivity','launcher')
require(xml.find('application').get(ns+'supportsRtl')=='true','rtl')
require(not xml.findall('uses-permission'),'permissions')
java=(main/'java'/pkg.replace('.','/')/'MainActivity.java').read_text()
require('package '+pkg+';' in java and '/game/game.html' in java,'local entry')
require("def pkg = '"+pkg+"'" in (root/'app/build.gradle').read_text(),'applicationId')
print('OK: 244 assets, icon, launcher, RTL, local entry, identity',pkg)
if len(sys.argv)>1:
    apk=Path(sys.argv[1])
    with zipfile.ZipFile(apk) as z:
        require(z.testzip() is None,'CRC')
        for name in ['AndroidManifest.xml','classes.dex','assets/shell.js']:
            require(z.getinfo(name).file_size>0,name)
        for name,digest in files.items():
            require(hashlib.sha256(z.read('assets/game/'+name)).hexdigest()==digest,name)
    print('APK bytes:',apk.stat().st_size,'SHA256:',hashlib.sha256(apk.read_bytes()).hexdigest())
