import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
rigs = json.loads((ROOT / "src/data/rigs.json").read_text())
index_path = ROOT / "index.html"
index = index_path.read_text()
payload = json.dumps(rigs, separators=(",", ":")).replace("</", "<\\/")
pattern = r'(<script id="rigsFallback" type="application/json">).*?(</script>)'
updated, count = re.subn(pattern, lambda match: f"{match.group(1)}{payload}{match.group(2)}", index, flags=re.S)
if count != 1:
    raise SystemExit(f"Expected one rigsFallback script, found {count}")
index_path.write_text(updated)
print(f"Synced {len(rigs)} rigs into index.html fallback")
