"""Volleyball: everything Stridian knows about the sport. What each file here is: sports/__init__.py."""

import json
from pathlib import Path

from . import analyser, card, nutrition, tests  # noqa: F401 — the parts, for whoever reads the sport

NAME = "Volleyball"
LEVELS = json.loads((Path(__file__).parent / "levels.json").read_text(encoding="utf-8"))
WEIGHTS = json.loads((Path(__file__).parent / "weights.json").read_text(encoding="utf-8"))
