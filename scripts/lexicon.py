"""Convert the WikDict TEI files from the directory supplied as argv[1]."""
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

for lang, code in [('en', 'eng'), ('es', 'spa')]:
    words = {}
    for _, entry in ET.iterparse(Path(sys.argv[1]) / (code + '.tei')):
        if not entry.tag.endswith('}entry'):
            continue
        head = entry.findtext('{*}form/{*}orth', '').lower().strip()
        for quote in entry.findall('.//{*}cit[@type="trans"]/{*}quote'):
            meaning = (quote.text or '').replace('\u0301', '').strip()
            if head and re.search('[А-Яа-яЁё]', meaning) and len(meaning) <= 120:
                ru = words.setdefault(head, [])
                if len(ru) < 6 and meaning not in ru:
                    ru.append(meaning)
        entry.clear()
    print(lang, len(words), [words.get(k) for k in ('hello', 'raincoat', 'play', 'hola', 'abrigo', 'mariposa')])
    Path('public', lang + '.json').write_text(json.dumps(words, ensure_ascii=False, separators=(',', ':')))
