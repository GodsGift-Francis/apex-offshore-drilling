import json
import re
import sys
import xml.etree.ElementTree as ET
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
errors = []
warnings = []


def check(condition, message):
    if not condition:
        errors.append(message)


rigs = json.loads((ROOT / "src/data/rigs.json").read_text())
check(len(rigs) == 8, f"Expected 8 rigs, found {len(rigs)}")
check(len({rig['id'] for rig in rigs}) == 8, "Rig IDs are not unique")
required = {
    "id", "name", "type", "status", "region", "location", "image", "summary",
    "quickSpecs", "technicalSpecs", "contract", "specSheetUrl",
}
quick_required = {"maxWaterDepthFt", "maxDrillingDepthFt", "yearBuilt"}
tech_required = {
    "design", "classification", "dpClass", "drawworks", "derrickCapacity",
    "bopRating", "mudPumps", "accommodation", "variableDeckLoad",
}
contract_required = {"operator", "startDate", "endDate", "dayRateEstimate", "availabilityNext"}
for rig in rigs:
    check(required <= rig.keys(), f"{rig.get('id')} missing fields {required - rig.keys()}")
    check(quick_required <= rig["quickSpecs"].keys(), f"{rig['id']} missing quick specs")
    check(tech_required <= rig["technicalSpecs"].keys(), f"{rig['id']} missing technical specs")
    check(contract_required <= rig["contract"].keys(), f"{rig['id']} missing contract fields")
    check(bool(rig.get("imageAlt")), f"{rig['id']} missing image alt text")
    for key in ["image", "specSheetUrl"]:
        path = ROOT / rig[key]
        check(path.is_file() and path.stat().st_size > 0, f"{rig['id']} missing {key}: {rig[key]}")
    if rig["type"] == "Onshore Land Rigs":
        check(rig["quickSpecs"]["maxWaterDepthFt"] == 0, f"{rig['id']} onshore water depth must be 0")
    with Image.open(ROOT / rig["image"]) as image:
        check(image.size == (1200, 900), f"{rig['id']} image is {image.size}, expected 1200x900")

print("Rig types:", dict(Counter(rig["type"] for rig in rigs)))
print("Rig statuses:", dict(Counter(rig["status"] for rig in rigs)))
print("Rig regions:", dict(Counter(rig["region"] for rig in rigs)))
check(set(rig["type"] for rig in rigs) == {"Drillships", "Semi-Submersibles", "Jack-Ups", "Onshore Land Rigs"}, "Rig type coverage incomplete")
check(set(rig["status"] for rig in rigs) == {"Active / Contracted", "Available", "Warm-Stacked", "Under Maintenance"}, "Rig status coverage incomplete")
check(set(rig["region"] for rig in rigs) == {"West Africa", "North Sea", "Gulf of Mexico", "Middle East", "Southeast Asia"}, "Rig region coverage incomplete")

manifest = json.loads((ROOT / "assets/manifest.json").read_text())
for slot in manifest["slots"]:
    path = ROOT / slot["file"]
    check(path.is_file() and path.stat().st_size > 0, f"Missing manifest slot {slot['slot']}: {slot['file']}")
for document in manifest["documents"]:
    path = ROOT / document
    check(path.is_file() and path.stat().st_size > 0, f"Missing document {document}")
    if path.exists():
        check(path.read_bytes()[:4] == b"%PDF", f"Invalid PDF header: {document}")
print(f"Manifest: {len(manifest['slots'])} visual slots, {len(manifest['documents'])} documents")

for svg in ROOT.glob("assets/images/**/*.svg"):
    try:
        ET.parse(svg)
    except Exception as exc:
        errors.append(f"Invalid SVG {svg.relative_to(ROOT)}: {exc}")

with Image.open(ROOT / "assets/images/hero-drillship.webp") as hero:
    check(hero.size == (1920, 1080), f"Hero image is {hero.size}, expected 1920x1080")


class SiteParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.refs = []
        self.images = []
        self.buttons = []

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "id" in values:
            check(values["id"] not in self.ids, f"Duplicate HTML id: {values['id']}")
            self.ids.add(values["id"])
        for attr in ["href", "src"]:
            if attr in values:
                self.refs.append((tag, attr, values[attr]))
        if tag == "img":
            self.images.append(values)
        if tag == "button":
            self.buttons.append(values)


index = (ROOT / "index.html").read_text()
parser = SiteParser()
parser.feed(index)
for tag, attr, ref in parser.refs:
    check(not re.match(r"^(https?:)?//", ref), f"External {attr} on {tag}: {ref}")
    check(not ref.startswith(("mailto:", "tel:", "javascript:")), f"Non-local {attr} on {tag}: {ref}")
    if ref.startswith("#"):
        check(ref[1:] in parser.ids, f"Missing anchor target: {ref}")
    elif ref:
        path = ROOT / ref.split("#", 1)[0].split("?", 1)[0]
        check(path.is_file(), f"Missing local {attr} target: {ref}")
for image in parser.images:
    check(bool(image.get("alt", "").strip()), f"Image missing alt text: {image.get('src')}")
print(f"HTML: {len(parser.ids)} ids, {len(parser.refs)} refs, {len(parser.images)} static images, {len(parser.buttons)} buttons")

fallback_match = re.search(r'<script id="rigsFallback" type="application/json">(.*?)</script>', index, re.S)
check(bool(fallback_match), "Embedded rig fallback missing")
if fallback_match:
    fallback = json.loads(fallback_match.group(1).replace("<\\/", "</"))
    check(fallback == rigs, "Embedded rig fallback does not match src/data/rigs.json")

css = (ROOT / "src/styles.css").read_text()
check("@import" not in css, "CSS contains @import")
check(not re.search(r"url\(\s*['\"]?https?:", css), "CSS contains an external URL")
js = (ROOT / "src/app.js").read_text()
check("http://" not in js and "https://" not in js, "JavaScript contains an external URL")
check('fetch("src/data/rigs.json"' in js, "JavaScript does not fetch src/data/rigs.json")
check("Escape" in js, "Escape-key handling missing")
check("validateRfq" in js and "openRigDrawer" in js and "renderRigs" in js, "Core interaction functions missing")

if errors:
    print("\nFAIL")
    for error in errors:
        print("-", error)
    sys.exit(1)
print("\nPASS: dataset, assets, local links, anchors, alt text, PDFs, SVGs, and no-external-reference checks")
