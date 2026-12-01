#!/usr/bin/env python3
"""Regenerate src/game/bezierChars.ts from the character workbench (the source of truth for the look)."""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
s = (root / "public/character-workbench.html").read_text()
a = s.index("<script>") + len("<script>"); b = s.index("/* ============================== GRID")
lib = s[a:b].replace("function buildCharacter(", "export function buildCharacter(").replace("const POSES = [", "export const POSES = [")
hdr = "// @ts-nocheck\n/**\n * GENERATED from public/character-workbench.html (the source of truth for the look). Do not edit by hand:\n * tweak the workbench, then re-run `python3 scripts/gen-bezier-chars.py`.\n */\n"
(root / "src/game/bezierChars.ts").write_text(hdr + lib + "\nexport { INK, SKIN };\n")
print("wrote src/game/bezierChars.ts")
