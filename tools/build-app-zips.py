#!/usr/bin/env python3
"""Build one upload-ready ZIP per skill for chat apps (claude.ai, ChatGPT) and refresh skills.json.

Chat apps limit a skill's description to 200 characters, so each ZIP's SKILL.md uses the short
description from tools/short-descriptions.json; the files in skills/ are left untouched.
Each ZIP holds the skill folder itself at the top level (my-skill/SKILL.md), as the apps require.

    python3 tools/build-app-zips.py            -> dist/app-uploads/<skill>.zip and skills.json
"""
import json, re, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILLS = ROOT / 'skills'
OUT = ROOT / 'dist' / 'app-uploads'
SHORT = {k: v for k, v in json.loads((ROOT / 'tools' / 'short-descriptions.json').read_text(encoding="utf-8")).items() if not k.startswith('_')}
FM = re.compile(r'^---\n(.*?)\n---\n', re.S)


def frontmatter(text):
    m = FM.match(text)
    body = m.group(1)
    name = re.search(r'^name:\s*"?([^"\n]*)"?\s*$', body, re.M).group(1)
    desc = re.search(r'^description:\s*(.*)$', body, re.M).group(1).strip()
    if desc[:1] in '"\'':
        desc = desc[1:-1].replace('\\"', '"')
    return name, desc


def skip(f):
    return f.is_dir() or f.name == '.DS_Store' or '__pycache__' in f.parts


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    index = []
    for d in sorted(p for p in SKILLS.iterdir() if (p / 'SKILL.md').is_file()):
        text = (d / 'SKILL.md').read_text(encoding="utf-8")
        name, desc = frontmatter(text)
        short = SHORT.get(name, desc)
        if len(short) > 200:
            raise SystemExit(f'{name}: description is {len(short)} characters; add a short one to tools/short-descriptions.json')
        app_text = re.sub(r'^description:.*$', 'description: ' + json.dumps(short, ensure_ascii=False), text, count=1, flags=re.M)
        z = OUT / f'{name}.zip'
        with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
            for f in sorted(d.rglob('*'), key=lambda f: f.relative_to(d).as_posix()):
                if skip(f):
                    continue
                arc = f'{name}/{f.relative_to(d).as_posix()}'
                info = zipfile.ZipInfo(arc, (2026, 1, 1, 0, 0, 0))   # fixed date: unchanged skills give unchanged ZIPs
                info.compress_type = zipfile.ZIP_DEFLATED
                info.create_system = 3   # same bytes whether built on Windows, macOS or Linux
                info.external_attr = (0o100755 if f.read_bytes()[:2] == b'#!' else 0o100644) << 16
                zf.writestr(info, app_text if f == d / 'SKILL.md' else f.read_bytes())
        index.append({'name': name, 'path': f'skills/{name}', 'description': desc, 'short_description': short,
                      'app_upload_zip': f'dist/app-uploads/{name}.zip', 'zip_bytes': z.stat().st_size,
                      'files': sum(1 for f in d.rglob('*') if not skip(f))})
        print(f'{name:28s} {len(short):3d} chars  {z.stat().st_size/1e6:6.2f} MB')
    (ROOT / 'skills.json').write_text(json.dumps({'collection': 'claude-video-skills', 'repository': 'https://github.com/mrrajrumel/claude-video-skills',
        'curator': 'Rumel Ahmed', 'format': 'Agent Skills (SKILL.md), https://agentskills.io', 'count': len(index), 'skills': index}, indent=1, ensure_ascii=False) + '\n', newline='\n', encoding="utf-8")


if __name__ == '__main__':
    main()
