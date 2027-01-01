"""Package only the app, source and documentation. Never include browser test data."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json

base = Path(__file__).resolve().parent
output = base / "dist" / "BOOKVERSE-3D-by-Subin-Khullar.zip"
files = set("""
index.html styles.css manifest.webmanifest service-worker.js app.js database.js
bookshelf.js knowledge-graph.js csv-importer.js reading.js audio.js themes.js profile.js
build.mjs package.json package-lock.json package_release.py
README.md INSTALLATION.md TESTING.md KNOWN-LIMITATIONS.md THIRD-PARTY-LICENSES.md
dist/BOOKVERSE-3D.html
""".split())
for folder in ("assets", "templates", "modules", "workers", "vendor", "tests"):
    files.update(str(p.relative_to(base)) for p in (base / folder).rglob("*")
                 if p.is_file() and not p.is_symlink() and not p.name.startswith("."))
cache = (base / "vendor/cache.js").read_text().split("self.ASSETS=")[1]
assert set(json.loads(cache)) - {"./"} <= files
with ZipFile(output, "w", compression=ZIP_DEFLATED, compresslevel=9) as archive:
    for file in sorted(files):
        archive.write(base / file, file)
with ZipFile(output) as archive:
    assert archive.testzip() is None
    assert set(archive.namelist()) == files
    for file in files:
        assert archive.read(file) == (base / file).read_bytes()
print(f"{output.name} verified • {len(files)} files • {output.stat().st_size:,} bytes")

