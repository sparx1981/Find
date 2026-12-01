#!/usr/bin/env python3
"""Regenerate src/engine/characters/bezier.ts from the character workbench (the source of truth for the look)."""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
s = (root / "public/character-workbench.html").read_text()
if "D–I WORKBENCH CANDIDATE" in s:
    raise SystemExit("The D–I workbench is awaiting approval. The shipped character generator has been preserved.")
a = s.index("<script>") + len("<script>"); b = s.index("/* ============================== GRID")
lib = s[a:b].replace("function buildCharacter(", "export function buildCharacter(").replace("const POSES = [", "export const POSES = [")
hdr = "// @ts-nocheck\n/**\n * GENERATED from public/character-workbench.html (the source of truth for the look). Do not edit by hand:\n * tweak the workbench, then re-run `python3 scripts/gen-bezier-chars.py`.\n */\n"
(root / "src/engine/characters/bezier.ts").write_text(hdr + lib + "\nexport { INK, SKIN, HAIR, TOPS, TROUSERS, SHOES, HAIR_KEYS, HEAD_KEYS };\n")
print("wrote src/engine/characters/bezier.ts")
