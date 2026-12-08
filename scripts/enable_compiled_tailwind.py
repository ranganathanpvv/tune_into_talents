from pathlib import Path
root=Path(__file__).resolve().parents[1]
asset=root/'static/css/dist/tailwind.min.css'
if not asset.is_file() or asset.stat().st_size < 1000:
    raise SystemExit('Build Tailwind first: npm run build:tailwind')
old='<script src="https://cdn.tailwindcss.com"></script>'
new='''<link rel="stylesheet" href="{{ url_for('static', filename='css/dist/tailwind.min.css') }}">'''
for name in ('index.html','login.html','admin/formats.html'):
    p=root/'templates'/name
    s=p.read_text(encoding='utf-8')
    if old not in s and new not in s: raise SystemExit(f'Unexpected template: {name}')
    p.write_text(s.replace(old,new),encoding='utf-8')
print('Compiled Tailwind enabled in all three templates.')
