"""Bundle local CSS in its original cascade order; run from any directory."""
from pathlib import Path
import re
ROOT = Path(__file__).resolve().parents[1]
CSS = ROOT / 'static/css'
entry = CSS / 'style.css'
pattern = re.compile(r'@import\s+url\(["\']([^"\']+)["\']\)\s*;')
def expand(path, stack=()):
    if path in stack: raise ValueError(f'Circular import: {path}')
    source = path.read_text(encoding='utf-8')
    # Current styles contain no relative asset URLs. Fail rather than silently break future ones.
    remainder = pattern.sub('', source)
    if re.search(r'@import|url\s*\(', remainder):
        raise ValueError(f'Unsupported import or asset URL in {path}; review bundler')
    return pattern.sub(lambda m: '\n/* '+m[1]+' */\n'+expand((path.parent/m[1]).resolve(), (*stack,path)), source)
output = CSS / 'dist/site.bundle.css'
output.parent.mkdir(parents=True, exist_ok=True)
source = re.sub(r'/\*.*?\*/', '', expand(entry), flags=re.S)
output.write_text('\n'.join(line.strip() for line in source.splitlines() if line.strip()), encoding='utf-8')
print(f'Built {output.name}: {output.stat().st_size} bytes')
