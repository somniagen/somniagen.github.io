# subsets material symbols rounded to the icons the site uses: weight 400, grade 0,
# optical size 24 pinned, the FILL axis kept for the filled toast and button icons
import re
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

src, out = sys.argv[1], sys.argv[2]
font = TTFont(src, lazy=False)
rev = {g: chr(u) for u, g in font.getBestCmap().items()}
ligs = {}
for lookup in font['GSUB'].table.LookupList.Lookup:
    for st in lookup.SubTable:
        st = getattr(st, 'ExtSubTable', st)
        for first, seq in getattr(st, 'ligatures', {}).items():
            for lig in seq:
                name = ''.join(rev.get(g, '?') for g in [first, *lig.Component])
                ligs.setdefault(name, lig.LigGlyph)
# quoted strings, icon:name keycaps and element text
words = set()
for p in Path('src').rglob('*'):
    if p.suffix in ('.svelte', '.ts'):
        words |= set(re.findall(r'''['":>]([a-z][a-z0-9_]+)['"<]''', p.read_text(encoding='utf-8')))
used = sorted(w for w in words if w in ligs)
print(len(used), 'icons:', ','.join(used))

font = instancer.instantiateVariableFont(font, {'wght': 400, 'GRAD': 0, 'opsz': 24})
letters = [font.getBestCmap()[ord(ch)] for ch in 'abcdefghijklmnopqrstuvwxyz0123456789_' if ord(ch) in font.getBestCmap()]
# filled alternates follow a name.fill convention, reached through the FILL axis
order = set(font.getGlyphOrder())
icons = [ligs[w] for w in used]
keep = set(icons) | {g + '.fill' for g in icons if g + '.fill' in order} | set(letters)
import io
buf = io.BytesIO()
font.flavor = None
font.save(buf)
buf.seek(0)
font = TTFont(buf)
o = subset.Options()
o.layout_features = ['*']
o.layout_closure = False
o.flavor = 'woff2'
s = subset.Subsetter(o)
s.populate(glyphs=sorted(keep))
s.subset(font)
font.save(out)
print(out, Path(out).stat().st_size // 1024, 'kB')
