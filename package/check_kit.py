"""Check an extracted Fido Six kit with the Python standard library."""

from hashlib import sha256
import json
from pathlib import Path, PurePosixPath
import sys


REQUIRED = {
    "fido-six-127.star",
    "fido-six-127-source.json",
    "fido-six-127-1bit.bdf",
    "fido-six-127-2bit.bdf",
    "README.md",
    "check_kit.py",
    "OFL.txt",
    "MIT.txt",
    "manifest.json",
}
ASCII = {chr(code) for code in range(32, 127)}
CONTEXT_TRIGGERS = "bhklmptuw"
FONT_SCOPE = "Font data scope: masks, advances and font metric/spacing data."
CODE_SCOPE = "Code scope: Pixlet renderer and layout code."


def commented(scope, text, prefix):
    lines = [prefix + " " + scope, prefix]
    lines.extend(prefix + " " + line if line else prefix for line in text.rstrip("\n").split("\n"))
    return "\n".join(lines)


def check_bdf(path, depth, glyphs, ofl):
    text = path.read_text()
    if "CHARS 95" not in text or text.count("STARTCHAR ") != 95:
        raise ValueError(f"{path.name}: expected 95 glyphs")
    encodings = {int(line.split()[1]) for line in text.splitlines() if line.startswith("ENCODING ")}
    if encodings != set(range(32, 127)):
        raise ValueError(f"{path.name}: printable ASCII coverage differs")
    size = "SIZE 6 72 72" if depth == 1 else "SIZE 6 72 72 2"
    if size not in text.splitlines():
        raise ValueError(f"{path.name}: unexpected bit depth")
    if commented(FONT_SCOPE, ofl, "COMMENT") not in text:
        raise ValueError(f"{path.name}: incomplete OFL comments")
    properties = text.splitlines()
    for line in (
        "STARTPROPERTIES 8",
        'COPYRIGHT "Copyright 2026 imajes"',
        'NOTICE "OFL-1.1; Reserved Font Name: Fido Six"',
    ):
        if line not in properties:
            raise ValueError(f"{path.name}: missing {line}")
    for block in text.split("STARTCHAR ")[1:]:
        lines = block.split("ENDCHAR", 1)[0].splitlines()
        char = chr(int(next(row for row in lines if row.startswith("ENCODING ")).split()[1]))
        glyph = glyphs[char]
        width = len(glyph["rows"][0])
        if (f'DWIDTH {glyph["advance"]} 0' not in lines or
                f'BBX {width} 6 {glyph["left"]} -1' not in lines):
            raise ValueError(f"{path.name}: wrong bearings or advance for {char!r}")
        bitmap = lines[lines.index("BITMAP")+1:]
        if len(bitmap) != 6:
            raise ValueError(f"{path.name}: wrong height for {char!r}")
        for row, bitline in zip(glyph["rows"], bitmap):
            bits = "".join(f"{n:08b}" for n in bytes.fromhex(bitline))
            levels = [int(bits[i:i+depth], 2) for i in range(0, depth * width, depth)]
            expected = [0 if cell == "." else 1 if depth == 1 else int(cell) for cell in row]
            if levels != expected or "1" in bits[depth * width:]:
                raise ValueError(f"{path.name}: wrong coverage for {char!r}")


def check(directory):
    root = Path(directory)
    missing = sorted(name for name in REQUIRED if not (root / name).is_file())
    if missing:
        raise ValueError("missing files: " + ", ".join(missing))

    ofl = (root / "OFL.txt").read_text()
    mit = (root / "MIT.txt").read_text()
    for name, text in (("OFL.txt", ofl), ("MIT.txt", mit)):
        if not text.endswith("\n") or any(line != line.rstrip() for line in text.splitlines()):
            raise ValueError(f"{name}: trailing whitespace or missing final newline")

    source = json.loads((root / "fido-six-127-source.json").read_text())
    if set(source["glyphs"]) != ASCII or len(source["glyphs"]) != 95:
        raise ValueError("source table must contain printable ASCII exactly")
    if source.get("license") != {
        "id": "OFL-1.1",
        "file": "OFL.txt",
        "copyright": "Copyright 2026 imajes",
        "reserved_font_name": "Fido Six",
        "scope": "font masks, advances and font metric/spacing data",
    }:
        raise ValueError("source table OFL metadata differs")
    for char, glyph in source["glyphs"].items():
        rows = glyph["rows"]
        if len(rows) != 6 or len(set(map(len, rows))) != 1 or set("".join(rows)) - set(".123"):
            raise ValueError(f"invalid mask for {char!r}")
        if not 1 <= glyph["advance"] <= 64 or glyph["left"] < 0:
            raise ValueError(f"invalid metrics for {char!r}")

    context = source.get("contextual_forms", {})
    expected_forms = {"r", *("r" + char for char in CONTEXT_TRIGGERS)}
    if (context.get("character") != "r" or context.get("default") != "r"
            or context.get("fallback") != "r"
            or context.get("selection") != "immediate following character"
            or context.get("triggers") != {char: "r" + char for char in CONTEXT_TRIGGERS}
            or set(context.get("forms", {})) != expected_forms):
        raise ValueError("contextual r selection data differs")
    base_r = source["glyphs"]["r"]
    for name, form in context["forms"].items():
        if (form["advance"] != base_r["advance"] or form["left"] != base_r["left"]
                or len(form["rows"]) != 6 or set("".join(form["rows"])) - set(".123")):
            raise ValueError(f"invalid contextual form {name}")
    if context["forms"]["r"]["rows"][2][2] != "3":
        raise ValueError("default r must use level 3 at 3C")
    if any(context["forms"]["r" + char]["rows"][2][2] != "2" for char in CONTEXT_TRIGGERS):
        raise ValueError("neighbor-specific r must use level 2 at 3C")
    if (source.get("fixed_bdf", {}).get("r_form") != "r\u00b73"
            or source["glyphs"]["r"]["rows"][2][2] != "2"):
        raise ValueError("fixed BDF r must use the level-2 dot at 3C")

    check_bdf(root / "fido-six-127-1bit.bdf", 1, source["glyphs"], ofl)
    check_bdf(root / "fido-six-127-2bit.bdf", 2, source["glyphs"], ofl)
    app = (root / "fido-six-127.star").read_text()
    if app.count('load("render.star", "render")') != 1 or app.count('load("schema.star", "schema")') != 1:
        raise ValueError("Check the two stock Pixlet imports.")
    if ("TEXT = " not in app or "def fido_text(text, screen = 1):" not in app
            or "def get_schema()" not in app
            or "def contextual_form(" not in app or "def contextual_placement_grid(" not in app):
        raise ValueError("standalone app structure differs")
    for block in (commented(FONT_SCOPE, ofl, "#"), commented(CODE_SCOPE, mit, "#")):
        if block not in app:
            raise ValueError("standalone app license comments differ")

    face = json.loads(next(line[7:] for line in app.splitlines() if line.startswith("FACE = ")))
    expected_face = {key: [g["advance"], g["left"], g["rows"]] for key, g in source["glyphs"].items()}
    if face != expected_face:
        raise ValueError("The standalone app differs from the source table.")
    app_context = json.loads(next(
        line[len("CONTEXT_FORMS = "):]
        for line in app.splitlines()
        if line.startswith("CONTEXT_FORMS = ")
    ))
    expected_context = {
        name: [form["advance"], form["left"], form["rows"]]
        for name, form in context["forms"].items()
    }
    if app_context != expected_context:
        raise ValueError("The standalone contextual forms differ from the source table.")
    manifest = json.loads((root / "manifest.json").read_text())
    if manifest.get("licenses") != {
        "MIT.txt": {"id": "MIT", "scope": "Pixlet renderer/layout code and package checker"},
        "OFL.txt": {
            "id": "OFL-1.1",
            "reserved_font_name": "Fido Six",
            "scope": "font masks, advances and font metric/spacing data",
        },
    }:
        raise ValueError("manifest license scopes differ")
    if manifest.get("contextual_forms") != {
        "character": "r",
        "default": "r",
        "triggers": CONTEXT_TRIGGERS,
        "fixed_bdf_form": "r\u00b73",
    }:
        raise ValueError("manifest contextual summary differs")
    if not (REQUIRED - {"manifest.json"}) <= set(manifest["files"]):
        raise ValueError("Incomplete manifest")
    for name, expected in manifest["files"].items():
        member = PurePosixPath(name)
        if (member.is_absolute() or ".." in member.parts or member.as_posix() != name
                or "\\" in name or ":" in name or not name.isprintable()
                or root.resolve() not in root.joinpath(*member.parts).resolve().parents):
            raise ValueError(f"unsafe manifest path: {name!r}")
        content = root.joinpath(*member.parts).read_bytes()
        if len(content) != expected["bytes"] or sha256(content).hexdigest() != expected["sha256"]:
            raise ValueError(f"manifest mismatch for {name}")
    return len(source["glyphs"]), len(manifest["files"])


if __name__ == "__main__":
    glyphs, files = check(sys.argv[1] if len(sys.argv) > 1 else ".")
    print(f"OK: {glyphs} printable ASCII glyphs across {files} checked files")
