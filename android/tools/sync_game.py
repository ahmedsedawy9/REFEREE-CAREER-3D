"""Stage a built game snapshot. Run from any directory, with an optional web root."""
import sys, json, re, shutil, hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[1]
base=root.parent
if len(sys.argv)>1:
    web=Path(sys.argv[1]).resolve()
elif (base/'artifact/game.html').exists():
    web=(base/'artifact'/re.search('url=([^"]+)',(base/'artifact/game.html').read_text())[1]).parent.resolve()
else:
    web=base/'web'
target=root/'app/src/main/assets/game'
if web.resolve()==target.resolve() or not (web/'mable-assets.js').is_file():
    raise SystemExit('Provide a separate built Web export as input')
if not (web/'game.html').is_file() or not (web/'assets/brand/icon.png').is_file():
    raise SystemExit('Missing game or icon')
if any(p.is_symlink() for p in web.rglob('*')):raise SystemExit('Symbolic links not accepted')
files={p.relative_to(web):p for p in web.rglob('*') if p.is_file()}
if (base/'src/main.js').exists() and not len(sys.argv)>1:
    for p in (base/'src').rglob('*'):
        if not p.is_file() or p.name in ('game.html','game.title'):continue
        if p.read_bytes()!=(web/p.relative_to(base/'src')).read_bytes():raise SystemExit('Stale build: '+p.name)
for key in json.loads((web/'mable-assets.js').read_text().split('=',1)[1].split(';',1)[0]):
    if Path(key) not in files:raise SystemExit('Missing '+key)
manifest=root/'game-files.sha256'
if manifest.exists():
    for line in manifest.read_text().splitlines():
        digest,name=line.split('  ',1)
        old=(target/name).resolve()
        if target.resolve() not in old.parents:raise SystemExit('Invalid manifest path')
        if old.is_file() and Path(name) not in files and hashlib.sha256(old.read_bytes()).hexdigest()==digest:old.unlink()
shutil.copytree(web,target,dirs_exist_ok=True)
shutil.copyfile(web/'assets/brand/icon.png',root/'app/src/main/res/drawable-nodpi/game_icon.png')
manifest.write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+k.as_posix()+'\n' for k,p in sorted(files.items())))
print('Staged',len(files),'web files')
