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
    parts = sorted(atlas.glob("data-*.js"), key=lambda p: int(p.stem.split("-")[-1]))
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
runtime = read("app/app.js").replace("/*EXTRAS*/", "\n".join(read(p) for p in ["app/extras.js","app/infinity.js","app/universe.js","app/play.js","app/active.js","app/static-visuals.js","app/assessment-data.js","app/assessments.js","app/search.js","app/diagnostic.js","app/materials.js","app/fieldwork.js","app/knowledge.js","app/forge.js","app/reality.js","app/district-scene.js","app/district.js","app/foundry.js","app/origin.js","app/intelligence.js"]))
write("app/runtime.js", runtime)
content_paths = ["atlas/genesis-content.js", "atlas/debugger-content.js", "atlas/forge-content.js",
                 "atlas/reality-content.js", "atlas/echo-content.js", "atlas/journeys.js"]
renderer_path = "vendor/three-r160.min.js"
engine_paths = ["engine/district.js", "engine/core.js", "engine/infinity.js", "engine/foundry.js", "engine/vault.js", "engine/origin.js", "engine/origin-models.js", "engine/knowledge.js", "engine/genesis.js",
                "engine/debugger.js", "engine/forge.js", "engine/reality.js", "engine/echo.js"]
style_paths = ["app/style.css", "app/forge.css", "app/district.css", "app/foundry.css", "app/origin.css"]
template = read("app/index.html")
offline = template.replace("/*STYLE*/","\n".join(read(p) for p in style_paths)).replace("/*DATA*/","const CAT="+cat+";const DATA="+raw+";\n"+"\n".join(read(p) for p in content_paths)).replace("/*ENGINE*/","\n".join(read(p) for p in engine_paths)).replace("<script>/*DISTRICTRENDERER*/</script>",'<script id="district-renderer-inline" type="text/plain">'+read(renderer_path)+'</script>').replace("/*APP*/",runtime)
write("NOVA.html",offline)
paths = ["atlas/catalog.js","atlas/init.js"]+["atlas/"+p.name for p in sorted(atlas.glob("data-*.js"), key=lambda p: int(p.stem.split("-")[-1]))]+["atlas/load.js"]
# All generated entry-point assets use the same content-derived cache key.
asset_paths = paths + content_paths + engine_paths + style_paths + [renderer_path, "app/runtime.js", "app/index.html", "app/origin-worker.js", "sw.js", "manifest.webmanifest", "app/nova-icon.svg"]
asset_hash = hashlib.sha256()
for p in asset_paths:
    asset_hash.update(p.encode("utf-8"))
    asset_hash.update(b"\0")
    asset_hash.update(read(p).encode("utf-8"))
    asset_hash.update(b"\0")
cache_key = asset_hash.hexdigest()[:16]
def scripts(assets):
    return "\n".join(f'<script src="{p}?v={cache_key}"></script>' for p in assets)

styles = "\n".join(f'<link rel="stylesheet" href="{p}?v={cache_key}">' for p in style_paths)
index = template.replace("<style>/*STYLE*/</style>",styles).replace("<script>/*DATA*/</script>",scripts(paths+content_paths)).replace("<script>/*ENGINE*/</script>",scripts(engine_paths)).replace("<script>/*DISTRICTRENDERER*/</script>", f'<link id="district-renderer-asset" rel="prefetch" href="{renderer_path}?v={cache_key}">').replace("<script>/*APP*/</script>",scripts(["app/runtime.js"]))
# Only the served modular entry registers offline caching; the single offline HTML remains standalone.
registration = "<script>if(location.protocol!=='file:'&&'serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js?v=" + cache_key + "').catch(e=>console.warn('NOVA offline registration:',e)));}</script>"
index = index.replace("</head>", '<link rel="manifest" href="manifest.webmanifest"><link data-origin-worker rel="prefetch" href="app/origin-worker.js?v='+cache_key+'"></head>').replace("</body>", registration+"</body>")
write("index.html",index)
print("Nodes:",len(data["nodes"]))
print("Offline HTML SHA256:",hashlib.sha256((root/"NOVA.html").read_bytes()).hexdigest())
print("Built index.html and NOVA.html")
