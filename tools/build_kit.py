#!/usr/bin/env python3
"""Build the portable Fido Six #127 Pixlet kit from one editable JSON source."""

from __future__ import annotations

import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "font" / "fido-six-127.json"
TEMPLATE = ROOT / "pixlet" / "fido-six-127.star.in"
OFL = ROOT / "OFL.txt"
MIT = ROOT / "MIT.txt"
PACKAGE = ROOT / "package"
APP_NAME = "fido-six-127.star"
SOURCE_NAME = "fido-six-127-source.json"
BDF_NAMES = {1: "fido-six-127-1bit.bdf", 2: "fido-six-127-2bit.bdf"}
ARCHIVE_NAME = "fido-six.zip"
FIXED_TIME = (2026, 12, 27, 0, 0, 0)
FONT_SCOPE = "Font data scope: masks, advances and font metric/spacing data."
CODE_SCOPE = "Code scope: Pixlet renderer and layout code."
CONTEXT_TRIGGERS = "bhklmptuw"


def compact(value) -> str:
    return json.dumps(value, ensure_ascii=True, separators=(",", ":"), sort_keys=True)


def load_source() -> dict:
    source = json.loads(SOURCE.read_text())
    expected_ascii = {chr(code) for code in range(32, 127)}
    if source.get("cut") != "127" or set(source.get("glyphs", {})) != expected_ascii:
        raise ValueError("Canonical source must contain Fido Six #127 printable ASCII exactly")
    layout = source.get("layout", {})
    required_layout = {
        "pair_adjustments",
        "eligible_pair_adjustments",
        "bearings",
        "border_openings",
        "descenders",
    }
    if set(layout) != required_layout or layout["descenders"] != "gjpqy":
        raise ValueError("Canonical layout tables differ from the public interface")
    context = source.get("contextual_forms", {})
    expected_forms = {"r", *("r" + char for char in CONTEXT_TRIGGERS)}
    if (context.get("triggers") != {char: "r" + char for char in CONTEXT_TRIGGERS}
            or set(context.get("forms", {})) != expected_forms):
        raise ValueError("Canonical contextual-r forms differ")
    return source


def public_source(source: dict) -> bytes:
    data = dict(source)
    data.pop("layout")
    data.pop("pixlet")
    return (json.dumps(data, indent=2, ensure_ascii=True, sort_keys=True) + "\n").encode()


def commented(scope: str, text: str, prefix: str = "#") -> str:
    lines = [prefix + " " + scope, prefix]
    lines.extend(prefix + " " + line if line else prefix for line in text.rstrip("\n").split("\n"))
    return "\n".join(lines)


def license_header() -> str:
    return "\n\n".join((
        commented(FONT_SCOPE, OFL.read_text()),
        commented(CODE_SCOPE, MIT.read_text()),
    ))


def face_table(source: dict) -> dict:
    return {
        char: [glyph["advance"], glyph["left"], glyph["rows"]]
        for char, glyph in sorted(source["glyphs"].items())
    }


def context_table(source: dict) -> dict:
    return {
        name: [form["advance"], form["left"], form["rows"]]
        for name, form in sorted(source["contextual_forms"]["forms"].items())
    }


def render_star(source: dict) -> bytes:
    layout = source["layout"]
    replacements = {
        "@@LICENSE_HEADER@@": license_header(),
        "@@TEXT@@": compact(source["pixlet"]["default_text"]),
        "@@FACE@@": compact(face_table(source)),
        "@@CONTEXT_FORMS@@": compact(context_table(source)),
        "@@ELIGIBLE@@": compact(layout["eligible_pair_adjustments"]),
        "@@ACTIVE_BEARINGS@@": compact(layout["bearings"]),
        "@@ACTIVE_OPENINGS@@": compact(layout["border_openings"]),
        "@@ADJUST@@": compact(layout["pair_adjustments"]),
        "@@DESCENDERS@@": compact(layout["descenders"]),
    }
    result = TEMPLATE.read_text()
    for token, value in replacements.items():
        if result.count(token) != 1:
            raise ValueError(f"Expected one template token {token}")
        result = result.replace(token, value)
    if "@@" in result:
        raise ValueError("Unresolved template token")
    return result.encode()


def bdf_source(source: dict, depth: int) -> bytes:
    if depth not in (1, 2):
        raise ValueError("BDF depth must be 1 or 2")
    face = face_table(source)
    width = max(len(rows[0]) + left for _, left, rows in face.values())
    lines = [
        "STARTFONT 2.1" if depth == 1 else "STARTFONT 2.3",
        *commented(FONT_SCOPE, OFL.read_text(), "COMMENT").splitlines(),
        "FONT -FidoSix-FidoSix127-Medium-R-Normal--6-60-72-72-P-40-ISO10646-1",
        "SIZE 6 72 72" if depth == 1 else "SIZE 6 72 72 2",
        f"FONTBOUNDINGBOX {width} 6 0 -1",
        "STARTPROPERTIES 8",
        "FONT_ASCENT 5",
        "FONT_DESCENT 1",
        'FAMILY_NAME "FidoSix127"',
        "PIXEL_SIZE 6",
        'CHARSET_REGISTRY "ISO10646"',
        'CHARSET_ENCODING "1"',
        'COPYRIGHT "Copyright 2026 imajes"',
        'NOTICE "OFL-1.1; Reserved Font Name: Fido Six"',
        "ENDPROPERTIES",
        f"CHARS {len(face)}",
    ]
    for char, (advance, left, rows) in face.items():
        glyph_width = len(rows[0])
        lines.extend([
            f"STARTCHAR uni{ord(char):04X}",
            f"ENCODING {ord(char)}",
            f"SWIDTH {round(advance * 1000 / 6)} 0",
            f"DWIDTH {advance} 0",
            f"BBX {glyph_width} 6 {left} -1",
            "BITMAP",
        ])
        for row in rows:
            bits = "".join(
                format(0 if value == "." else 1 if depth == 1 else int(value), f"0{depth}b")
                for value in row
            )
            lines.append(bytes(
                int(bits[index:index + 8].ljust(8, "0"), 2)
                for index in range(0, len(bits), 8)
            ).hex().upper())
        lines.append("ENDCHAR")
    return ("\n".join(lines + ["ENDFONT", ""])).encode()


def manifest(payload: dict[str, bytes]) -> bytes:
    data = {
        "format": "fido-six-kit/v3",
        "cut": "127",
        "glyphs": 95,
        "contextual_forms": {
            "character": "r",
            "default": "r",
            "fixed_bdf_form": "r\u00b73",
            "triggers": CONTEXT_TRIGGERS,
        },
        "tested_runtime": "Tronbyt Pixlet v0.56.0",
        "licenses": {
            "OFL.txt": {
                "id": "OFL-1.1",
                "reserved_font_name": "Fido Six",
                "scope": "font masks, advances and font metric/spacing data",
            },
            "MIT.txt": {
                "id": "MIT",
                "scope": "Pixlet renderer/layout code and package checker",
            },
        },
        "files": {
            name: {"bytes": len(content), "sha256": sha256(content).hexdigest()}
            for name, content in sorted(payload.items())
        },
    }
    return (json.dumps(data, indent=2, sort_keys=True) + "\n").encode()


def build_payload(source: dict | None = None) -> dict[str, bytes]:
    source = load_source() if source is None else source
    payload = {
        "MIT.txt": MIT.read_bytes(),
        "OFL.txt": OFL.read_bytes(),
        "README.md": (PACKAGE / "README.md").read_bytes(),
        "check_kit.py": (PACKAGE / "check_kit.py").read_bytes(),
        BDF_NAMES[1]: bdf_source(source, 1),
        BDF_NAMES[2]: bdf_source(source, 2),
        SOURCE_NAME: public_source(source),
        APP_NAME: render_star(source),
    }
    payload["manifest.json"] = manifest(payload)
    return payload


def archive_bytes(payload: dict[str, bytes]) -> bytes:
    output = BytesIO()
    with ZipFile(output, "w", compression=ZIP_DEFLATED, compresslevel=9) as package:
        for name, content in sorted(payload.items()):
            info = ZipInfo(name, FIXED_TIME)
            info.compress_type = ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            info.create_system = 3
            package.writestr(info, content, compress_type=ZIP_DEFLATED, compresslevel=9)
    return output.getvalue()


def build_directory(output: Path) -> None:
    if output.exists() and any(output.iterdir()):
        raise FileExistsError(f"Output directory is not empty: {output}")
    output.mkdir(parents=True, exist_ok=True)
    payload = build_payload()
    for name, content in payload.items():
        (output / name).write_bytes(content)
    (output / ARCHIVE_NAME).write_bytes(archive_bytes(payload))


def generated_outputs() -> dict[Path, bytes]:
    source = load_source()
    payload = build_payload(source)
    return {
        ROOT / "pixlet" / APP_NAME: payload[APP_NAME],
        ROOT / "font" / BDF_NAMES[1]: payload[BDF_NAMES[1]],
        ROOT / "font" / BDF_NAMES[2]: payload[BDF_NAMES[2]],
        ROOT / "dist" / ARCHIVE_NAME: archive_bytes(payload),
    }


def write_checked_outputs() -> None:
    for path, content in generated_outputs().items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(content)


def check_checked_outputs() -> list[Path]:
    return [
        path for path, expected in generated_outputs().items()
        if not path.is_file() or path.read_bytes() != expected
    ]


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument("--output-dir", type=Path, metavar="DIRECTORY")
    action.add_argument("--write", action="store_true", help="refresh checked-in generated outputs")
    action.add_argument("--check", action="store_true", help="report checked-in output drift")
    options = parser.parse_args(argv)
    if options.output_dir:
        build_directory(options.output_dir)
        print(options.output_dir / ARCHIVE_NAME)
        return 0
    if options.write:
        write_checked_outputs()
        return 0
    drift = check_checked_outputs()
    if drift:
        for path in drift:
            print(path.relative_to(ROOT))
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
