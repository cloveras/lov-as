"""Build site/org.html, the 3D organisation chart.

The page is three pieces put end to end: src/org-head.html (head, CSS and markup),
the title list copied out of site/org-2d.html, and src/org-app.js (the 3D app).
The title list has one home, site/org-2d.html, so the 2D fallback and the 3D page
never disagree. Run: python3 src/build.py
"""
from pathlib import Path

root = Path(__file__).resolve().parent.parent
flat = (root / "site/org-2d.html").read_text(encoding="utf-8")
first, last = "/* The organisation.", "const RANDOM_DOTTED = 40;"
assert flat.count(first) == 1 and flat.count(last) == 1, "the title list has lost its first or last line"
data = flat[flat.index(first):flat.index(last) + len(last)]
assert data.count("const ORG = `") == 1 and "forceSimulation" not in data, "the slice is not the title list"
page = (root / "src/org-head.html").read_text(encoding="utf-8") + data + "\n" + (root / "src/org-app.js").read_text(encoding="utf-8")
(root / "site/org.html").write_text(page, encoding="utf-8")
print(f"site/org.html: {len(page.encode('utf-8'))} bytes")
