#!/usr/bin/env python3
"""Bump the build number everywhere at once, so the numbers never drift apart.

    python3 tools/bump.py 1210b            # new build, same version
    python3 tools/bump.py 1210b 0.7.0      # new build and a new version

Sets OS.VER in js/os.js, version.json and the app cache name in sw.js.
Add the matching entry at the top of data/notes.json yourself (v, build, date, title, added, fixed).
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
build = sys.argv[1]
ver = json.loads((ROOT / 'version.json').read_text())
if len(sys.argv) > 2:
    ver['v'] = sys.argv[2]
ver['build'] = build
(ROOT / 'version.json').write_text(json.dumps(ver))

for path, pat, new in (('js/os.js', r"OS\.VER = '\?v=[^']*'", f"OS.VER = '?v={build}'"),
                       ('sw.js', r"const V = 'os-[^']*'", f"const V = 'os-{build}'")):
    p = ROOT / path
    t, n = re.subn(pat, new, p.read_text(), count=1)
    if n != 1:
        sys.exit(f'could not find the build number in {path}')
    p.write_text(t)

notes = json.loads((ROOT / 'data/notes.json').read_text())
if not notes or notes[0].get('build') != build:
    print(f'Remember: data/notes.json has no entry for build {build} yet.')
print(f"Build {build}, version {ver['v']}.")
