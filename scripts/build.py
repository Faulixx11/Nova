"""Rebuild NOVA's offline HTML and browser entry point. Python 3, no dependencies."""
from pathlib import Path
import json
import sys
import hashlib

root = Path(__file__).resolve().parents[1]
atlas = root / "atlas"
def read(path):
    return (root / path).read_text(encoding="utf-8")
def write(path, text):
    (root / path).write_text(text, encoding="utf-8", newline="\n")

def raw_data():
    parts = sorted(atlas.glob("data-*.js"))
    if not parts:
        raise ValueError("No knowledge data found")
    prefix = "NOVA_PARTS.push("
    suffix = ");"
    chunks = []
    for path in parts:
        s = path.read_text(encoding="utf-8").strip()
        if not s.startswith(prefix) or not s.endswith(suffix):
            raise ValueError(f"Invalid chunk: {path.name}")
        chunks.append(json.loads(s[len(prefix):-len(suffix)]))
    return "".join(chunks)

def catalog():
    s = read("atlas/catalog.js").strip()
    if not s.startswith("const CAT=") or not s.endswith(";"):
        raise ValueError("Invalid catalog")
    return s[len("const CAT="):-1]

mode = sys.argv[1] if len(sys.argv) > 1 else "build"
if mode == "export":
    write("atlas/catalog.json", json.dumps(json.loads(catalog()), ensure_ascii=False, indent=2)+"\n")
    write("atlas/nodes.json", json.dumps(json.loads(raw_data()), ensure_ascii=False, indent=2)+"\n")
    print("Editable JSON exported: atlas/catalog.json and atlas/nodes.json")
    sys.exit(0)
if mode == "import":
    cat = json.loads(read("atlas/catalog.json"))
    data = json.loads(read("atlas/nodes.json"))
    if not isinstance(cat, dict) or not isinstance(data.get("nodes"), list):
        raise ValueError("Invalid knowledge data")
    compact = lambda x: json.dumps(x, ensure_ascii=False).replace("<", "\\u003c")
    write("atlas/catalog.js", "const CAT="+compact(cat)+";\n")
    raw = compact(data)
    for path in atlas.glob("data-*.js"):
        path.unlink()
    chunks = [raw[:200000]]+[raw[i:i+400000] for i in range(200000,len(raw),400000)]
    for i,chunk in enumerate(chunks):
        write(f"atlas/data-{i:02}.js", "NOVA_PARTS.push("+json.dumps(chunk, ensure_ascii=False)+");\n")
elif mode != "build":
    raise SystemExit("Usage: python scripts/build.py [build|export|import]")

cat = catalog()
raw = raw_data()
data = json.loads(raw)
json.loads(cat)
runtime = read("app/app.js").replace("/*EXTRAS*/", "\n".join(read(p) for p in ["app/extras.js","app/infinity.js","app/universe.js"]))
write("app/runtime.js", runtime)
template = read("app/index.html")
offline = template.replace("/*STYLE*/",read("app/style.css")).replace("/*DATA*/","const CAT="+cat+";const DATA="+raw+";").replace("/*ENGINE*/",read("engine/core.js")).replace("/*INFINITYENGINE*/",read("engine/infinity.js")).replace("/*APP*/",runtime)
write("NOVA.html",offline)
paths = ["atlas/catalog.js","atlas/init.js"]+["atlas/"+p.name for p in sorted(atlas.glob("data-*.js"))]+["atlas/load.js"]
tags = "\n".join(f'<script src="{p}"></script>' for p in paths)
index = template.replace("<style>/*STYLE*/</style>",'<link rel="stylesheet" href="app/style.css">').replace("<script>/*DATA*/</script>",tags).replace("<script>/*ENGINE*/</script>",'<script src="engine/core.js"></script>').replace("<script>/*INFINITYENGINE*/</script>",'<script src="engine/infinity.js"></script>').replace("<script>/*APP*/</script>",'<script src="app/runtime.js"></script>')
write("index.html",index)
print("Nodes:",len(data["nodes"]))
print("Offline HTML SHA256:",hashlib.sha256((root/"NOVA.html").read_bytes()).hexdigest())
print("Built index.html and NOVA.html")
