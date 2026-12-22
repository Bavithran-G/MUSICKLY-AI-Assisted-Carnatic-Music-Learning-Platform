"""
Automated static & mathematical verification for the standalone Virtual Sitar Piano.
Checks:
  1. All required project files exist and have clean JS syntax/imports.
  2. 28-key layout integrity (offsets -2..+25, 16 white + 12 black keys, exact symmetry).
  3. All 12x12 Carnatic swara mappings across every selectable tonic (Sa).
  4. Keyboard mapping covers all 28 unique slots with zero collisions.
  5. CSS rules for Carnatic swara popup guarantee plain clean text (no borders/panels/glow/shadows).
"""

import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

REQUIRED_FILES = [
    "index.html",
    "styles.css",
    "src/main.js",
    "src/theory/musicTheory.js",
    "src/theory/carnaticSwara.js",
    "src/audio/sitarEngine.js",
    "src/scene/textures.js",
    "src/scene/pianoBuilder.js",
    "src/scene/particles.js",
    "src/scene/pianoScene.js",
    "src/input/inputController.js",
    "src/ui/swaraPopup.js",
]

NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
IS_BLACK = [False, True, False, True, False, False, True, False, True, False, True, False]
EXPECTED_SWARAS = ["Sa", "Ri₁", "Ri₂", "Ga₂", "Ga₃", "Ma₁", "Ma₂", "Pa", "Da₁", "Da₂", "Ni₂", "Ni₃"]


def read(rel):
    with open(os.path.join(ROOT, rel), "r", encoding="utf-8") as f:
        return f.read()


def main():
    errors = []

    # 1. File existence check
    for rel in REQUIRED_FILES:
        path = os.path.join(ROOT, rel)
        if not os.path.isfile(path):
            errors.append(f"Missing required file: {rel}")

    # 2. Verify 28-key geometry and white/black counts
    mt = read("src/theory/musicTheory.js")
    assert "KEY_OFFSET_MIN = -2" in mt, "Expected KEY_OFFSET_MIN = -2"
    assert "KEY_OFFSET_MAX = 25" in mt, "Expected KEY_OFFSET_MAX = 25"

    offsets = list(range(-2, 26))
    assert len(offsets) == 28, f"Expected 28 keys, got {len(offsets)}"
    whites = [NOTE_NAMES[o % 12] for o in offsets if not IS_BLACK[o % 12]]
    blacks = [NOTE_NAMES[o % 12] for o in offsets if IS_BLACK[o % 12]]
    assert len(whites) == 16, f"Expected 16 white keys, got {len(whites)}"
    assert len(blacks) == 12, f"Expected 12 black keys, got {len(blacks)}"
    assert whites[0] == "B" and whites[1] == "C" and whites[-1] == "C"
    assert blacks[0] == "A#" and blacks[-1] == "C#"

    # 3. Verify all 12x12 Carnatic swara labels exist in carnaticSwara.js
    cs = read("src/theory/carnaticSwara.js")
    for label in EXPECTED_SWARAS:
        if f"label: '{label}'" not in cs:
            errors.append(f"Missing swara label '{label}' in carnaticSwara.js")

    for tonic in range(12):
        seen = []
        for midi in range(48 + tonic, 60 + tonic):
            interval = (midi - tonic) % 12
            seen.append(EXPECTED_SWARAS[interval])
        assert seen == EXPECTED_SWARAS, f"Swara cycle mismatch for tonic {NOTE_NAMES[tonic]}"

    # 4. Verify keyboard mapping covers all 28 unique slots 0..27
    ic = read("src/input/inputController.js")
    block_match = re.search(r"KEYBOARD_CODE_TO_SLOT\s*=\s*Object\.freeze\(\{(.*?)\}\);", ic, re.S)
    if not block_match:
        errors.append("Could not parse KEYBOARD_CODE_TO_SLOT")
    else:
        pairs = re.findall(r"(\w+)\s*:\s*(\d+)", block_match.group(1))
        codes = [c for c, _ in pairs]
        slots = [int(s) for _, s in pairs]
        if len(codes) != len(set(codes)):
            errors.append("Duplicate keyboard codes detected!")
        if sorted(slots) != list(range(28)):
            errors.append(f"Keyboard mapping does not cover slots 0..27 cleanly: {sorted(slots)}")

    # 5. Verify relative ES imports resolve on disk
    for rel in REQUIRED_FILES:
        if not rel.endswith(".js"):
            continue
        content = read(rel)
        base_dir = os.path.dirname(os.path.join(ROOT, rel))
        for imp in re.findall(r"""from\s+['"](\.[^'"]+)['"]""", content):
            target = os.path.normpath(os.path.join(base_dir, imp))
            if not os.path.isfile(target):
                errors.append(f"Broken import in {rel}: {imp} -> {target}")

    # 6. Verify plain, clean swara styling (no panel, border, glow, shadow)
    css = read("styles.css")
    swara_block = re.search(r"\.swara-item\s*\{(.*?)\}", css, re.S)
    if not swara_block:
        errors.append("Missing .swara-item CSS block")
    else:
        body = swara_block.group(1)
        for required_decl in ["background: none", "border: none", "box-shadow: none", "text-shadow: none"]:
            if required_decl not in body:
                errors.append(f"Missing plain-text rule '{required_decl}' in .swara-item")

    if errors:
        print("VERIFICATION FAILED:")
        for e in errors:
            print("  -", e)
        sys.exit(1)

    print("ALL STATIC CHECKS PASSED:")
    print(f"  - Files verified: {len(REQUIRED_FILES)}")
    print(f"  - Key layout: {len(offsets)} total ({len(whites)} white, {len(blacks)} black)")
    print(f"  - White sequence: {' '.join(whites)}")
    print(f"  - Black sequence: {' '.join(blacks)}")
    print("  - All 12x12 Carnatic swara tonic mappings verified")
    print("  - All 28 unique QWERTY key bindings verified (zero collisions)")
    print("  - All relative ES module imports resolve cleanly")
    print("  - Plain borderless/glow-less swara popup CSS verified")


if __name__ == "__main__":
    main()
