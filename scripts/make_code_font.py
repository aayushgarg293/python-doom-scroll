"""Make the code font without ligatures.

JetBrains Mono draws `>=` as ≥, `!=` as ≠ and `->` as an arrow. That looks
neat to programmers, but a beginner then tries to type ≥, which Python
rejects. This copies the font with its ligature features switched off, so
every character on a card is one a learner can find on their keyboard.

Needs fontTools (pip install fonttools). Run from the repo root:
  python3 scripts/make_code_font.py
Writes assets/fonts/JetBrainsMonoNL-*.ttf (SIL Open Font License, see
assets/fonts/OFL.txt).
"""

from __future__ import annotations

import shutil
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "node_modules" / "@expo-google-fonts" / "jetbrains-mono"
OUT = ROOT / "assets" / "fonts"
WEIGHTS = {"400Regular": "Regular", "700Bold": "Bold"}
LIGATURES = {"calt", "liga", "dlig", "clig"}
FAMILY = "JetBrains Mono NL"


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for weight, style in WEIGHTS.items():
        font = TTFont(SOURCE / weight / f"JetBrainsMono_{weight}.ttf")
        features = {rec.FeatureTag for rec in font["GSUB"].table.FeatureList.FeatureRecord}

        options = subset.Options()
        options.layout_features = sorted(features - LIGATURES)
        options.glyph_names = True
        options.name_IDs = ["*"]
        options.name_languages = ["*"]
        options.notdef_outline = True
        options.drop_tables = []
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=font.getBestCmap().keys())
        subsetter.subset(font)

        names = font["name"]
        for record in names.names:
            if record.nameID in (1, 16):
                record.string = FAMILY
            elif record.nameID == 4:
                record.string = f"{FAMILY} {style}"
            elif record.nameID == 6:
                record.string = f"JetBrainsMonoNL-{style}"

        path = OUT / f"JetBrainsMonoNL-{style}.ttf"
        font.save(path)
        left = {rec.FeatureTag for rec in font["GSUB"].table.FeatureList.FeatureRecord}
        print(f"{path.relative_to(ROOT)}: removed {sorted(features & LIGATURES)}, kept {sorted(left)}")

    shutil.copy(SOURCE / "LICENSE_FONT", OUT / "OFL.txt")


if __name__ == "__main__":
    main()
