import json
import textwrap
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "assets/docs"
SPECS = ROOT / "assets/spec-sheets"
DOCS.mkdir(parents=True, exist_ok=True)
SPECS.mkdir(parents=True, exist_ok=True)


def clean(text):
    replacements = {
        "—": "-", "–": "-", "’": "'", "‘": "'", "“": '"', "”": '"',
        "×": "x", "▲": "up", "•": "-",
    }
    value = str(text)
    for old, new in replacements.items():
        value = value.replace(old, new)
    return value.encode("latin-1", "replace").decode("latin-1")


def esc(text):
    return clean(text).replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def make_pdf(path, title, subtitle, sections):
    lines = []
    for heading, body in sections:
        lines.append(("heading", heading))
        if isinstance(body, str):
            body = [body]
        for item in body:
            for wrapped in textwrap.wrap(clean(item), width=92) or [""]:
                lines.append(("body", wrapped))
        lines.append(("space", ""))

    pages = []
    current = []
    for line in lines:
        if len(current) >= 39:
            pages.append(current)
            current = []
        current.append(line)
    if current or not pages:
        pages.append(current)

    objects = []

    def add_object(content):
        if isinstance(content, str):
            content = content.encode("latin-1")
        objects.append(content)
        return len(objects)

    font_regular = add_object("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
    font_bold = add_object("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>")
    page_ids = []

    for page_number, page_lines in enumerate(pages, start=1):
        commands = [
            "0.043 0.098 0.173 rg",
            "0 742 612 50 re f",
            "0.961 0.620 0.043 rg",
            "0 736 612 6 re f",
            "1 1 1 rg",
            f"BT /F2 19 Tf 42 762 Td ({esc(title)}) Tj ET",
            "0.78 0.86 0.95 rg",
            f"BT /F1 10 Tf 42 746 Td ({esc(subtitle)}) Tj ET",
        ]
        y = 700
        for style, text in page_lines:
            if style == "space":
                y -= 12
                continue
            if style == "heading":
                commands.append("0.043 0.098 0.173 rg")
                commands.append(f"BT /F2 13 Tf 42 {y} Td ({esc(text)}) Tj ET")
                y -= 22
            else:
                commands.append("0.12 0.16 0.22 rg")
                commands.append(f"BT /F1 10.5 Tf 42 {y} Td ({esc(text)}) Tj ET")
                y -= 16
        commands.extend([
            "0.35 0.42 0.52 rg",
            f"BT /F1 8.5 Tf 42 34 Td (Apex Offshore Drilling - private draft document - page {page_number} of {len(pages)}) Tj ET",
        ])
        stream = "\n".join(commands).encode("latin-1")
        content_id = add_object(b"<< /Length " + str(len(stream)).encode() + b" >>\nstream\n" + stream + b"\nendstream")
        page_id = add_object(
            f"<< /Type /Page /Parent {{pages}} 0 R /MediaBox [0 0 612 792] "
            f"/Resources << /Font << /F1 {font_regular} 0 R /F2 {font_bold} 0 R >> >> "
            f"/Contents {content_id} 0 R >>"
        )
        page_ids.append(page_id)

    pages_id = add_object(
        f"<< /Type /Pages /Kids [{' '.join(f'{page_id} 0 R' for page_id in page_ids)}] /Count {len(page_ids)} >>"
    )
    for page_id in page_ids:
        objects[page_id - 1] = objects[page_id - 1].replace(b"{pages}", str(pages_id).encode())
    catalog_id = add_object(f"<< /Type /Catalog /Pages {pages_id} 0 R >>")

    output = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
    offsets = [0]
    for index, content in enumerate(objects, start=1):
        offsets.append(len(output))
        output.extend(f"{index} 0 obj\n".encode())
        output.extend(content)
        output.extend(b"\nendobj\n")
    xref = len(output)
    output.extend(f"xref\n0 {len(objects) + 1}\n".encode())
    output.extend(b"0000000000 65535 f \n")
    for offset in offsets[1:]:
        output.extend(f"{offset:010d} 00000 n \n".encode())
    output.extend(
        f"trailer\n<< /Size {len(objects) + 1} /Root {catalog_id} 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()
    )
    path.write_bytes(output)
    print(path.relative_to(ROOT), len(output))


rigs = json.loads((ROOT / "src/data/rigs.json").read_text())

for rig in rigs:
    quick = rig["quickSpecs"]
    tech = rig["technicalSpecs"]
    contract = rig["contract"]
    water = "N/A (Onshore)" if quick["maxWaterDepthFt"] == 0 else f"{quick['maxWaterDepthFt']:,} ft"
    make_pdf(
        ROOT / rig["specSheetUrl"],
        f"{rig['name']} Spec Sheet",
        f"{rig['type']} | {rig['status']} | {rig['region']}",
        [
            ("Overview", [rig["summary"], f"Location: {rig['location']}", f"Basin: {rig['basin']}"]),
            ("Quick specifications", [
                f"Maximum water depth: {water}",
                f"Maximum drilling depth: {quick['maxDrillingDepthFt']:,} ft",
                f"Year built: {quick['yearBuilt']}",
            ]),
            ("Technical specifications", [
                f"Design: {tech['design']}",
                f"Classification: {tech['classification']}",
                f"Dynamic positioning: {tech['dpClass']}",
                f"Drawworks: {tech['drawworks']}",
                f"Derrick capacity: {tech['derrickCapacity']}",
                f"BOP rating: {tech['bopRating']}",
                f"Mud pumps: {tech['mudPumps']}",
                f"Accommodation: {tech['accommodation']}",
                f"Variable deck load: {tech['variableDeckLoad']}",
            ]),
            ("Contract and availability", [
                f"Operator / status: {contract['operator']}",
                f"Contract window: {contract['startDate']} to {contract['endDate']}",
                f"Estimated day rate: USD {contract['dayRateEstimate']:,}",
                f"Next availability: {contract['availabilityNext']}",
                "Draft data for design review. Confirm final specifications and commercial terms before tender submission.",
            ]),
        ],
    )

make_pdf(
    DOCS / "capabilities-deck.pdf",
    "Apex Capabilities Deck",
    "Engineering energy. Deepwater to onshore.",
    [
        ("Company overview", "Apex Offshore Drilling provides deepwater, harsh-environment, shallow-water, and onshore drilling services with integrated HSE and digital rig monitoring."),
        ("Featured fleet", [f"{rig['name']} - {rig['type']} - {rig['status']} - {rig['region']}" for rig in rigs]),
        ("Core services", [
            "Offshore deepwater and ultra-deepwater drilling",
            "Harsh-environment and jack-up operations",
            "Onshore drilling and workover",
            "Well intervention and decommissioning",
            "Managed pressure drilling and digital rig monitoring",
        ]),
        ("Safety and performance", "Draft HSE indicators: TRIR 0.12, 4.2M+ LTI-free hours, and 99.4% operational uptime. Final figures require client approval before publication."),
    ],
)

make_pdf(
    DOCS / "sustainability-safety-report.pdf",
    "Sustainability & Safety Report",
    "Annual draft for internal review",
    [
        ("Safety performance", ["TRIR: 0.12", "LTIF: 0.08", "LTI-free hours: 4.2M+", "Days since last lost-time incident: 412"]),
        ("Certifications", "ISO 9001, ISO 14001, ISO 45001, API Spec Q2, and IADC membership badges are represented in the draft site and require verification before public use."),
        ("Decarbonization pillars", [
            "Hybrid battery power and peak-shaving systems",
            "Methane detection and emissions reduction",
            "Spill prevention, containment, and response readiness",
            "Digital monitoring for fuel, flaring, and maintenance optimization",
        ]),
        ("Review note", "This is a private design draft. Replace illustrative metrics and certification claims with audited company data before publication."),
    ],
)

make_pdf(
    DOCS / "fleet-status-report.pdf",
    "Fleet Status Report",
    "Eight-rig featured fleet dataset",
    [
        ("Fleet summary", [f"{rig['name']}: {rig['type']}, {rig['status']}, {rig['location']}, next availability {rig['contract']['availabilityNext']}." for rig in rigs]),
        ("Data note", "The website explorer is wired to src/data/rigs.json. Update that dataset to refresh cards, filters, spec drawers, and RFQ rig selection."),
    ],
)

make_pdf(
    DOCS / "quarterly-earnings-summary.pdf",
    "Quarterly Earnings Summary",
    "Investor relations draft",
    [
        ("Draft highlights", ["Revenue, EBITDA, backlog, and liquidity figures are placeholders for layout review.", "No external filing or investor distribution is authorized from this private draft."]),
        ("Next step", "Replace this summary with approved financial disclosures and legal review before any public release."),
    ],
)

make_pdf(
    DOCS / "esg-disclosures.pdf",
    "ESG Disclosures",
    "Governance and sustainability draft",
    [
        ("Disclosure areas", ["Safety and workforce", "Emissions and energy", "Spill prevention", "Ethics, anti-bribery, and human rights", "Board oversight and risk management"]),
        ("Review note", "Illustrative disclosure structure only. Final ESG content requires verified data and governance approval."),
    ],
)
