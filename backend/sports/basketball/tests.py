"""
Basketball: the tests a coach records, and the positions they are read against.

Every test carries a poor -> elite pair, which turns a raw number into a 0-100 score
wherever the sport has no level ladder for it (levels.json holds those). How much each one
counts towards each position is in weights.json: seeded into the database on first run and
edited from the app after that, so changing it there changes what "Reset to defaults" gives
back.
"""

from sports.kit import HEIGHT, M

NOTE = "Based on the NBA Draft Combine testing protocol."

METRICS = [
    M("wingspan", "Wingspan", "cm", "higher", 170, 220,
      basis="published", authority="NBA Draft Combine anthropometrics"),
    M("standingReach", "Standing Reach", "cm", "higher", 220, 280,
      basis="published", authority="NBA Draft Combine anthropometrics"),
    M("laneAgility", "Lane Agility", "sec", "lower", 12.5, 10.3,
      basis="published", authority="NBA Draft Combine",
      note="Combine participants cluster around 11.0-11.5 s."),
    M("shuttleRun", "Shuttle Run (3/4 court)", "sec", "lower", 3.40, 2.85,
      basis="published", authority="NBA Draft Combine",
      note="The Combine's three-quarter-court sprint."),
    M("standingVertical", "Standing Vertical Leap", "cm", "higher", 45, 90,
      basis="published", authority="NBA Draft Combine"),
    M("maxVertical", "Max Vertical Leap (run-up)", "cm", "higher", 55, 105,
      basis="published", authority="NBA Draft Combine"),
    HEIGHT(165, 215),
]

# what each role asks for
POSITIONS = {
    "Point Guard":
        "Brings the ball up and creates. Lateral quickness and first-step speed outweigh size.",
    "Shooting Guard":
        "Scores off movement. Needs elevation to shoot over closeouts plus guard-level agility.",
    "Small Forward":
        "The all-rounder. Balanced size, reach and explosiveness - no single dominant trait.",
    "Power Forward":
        "Works in traffic. Standing jump and frame matter more than run-up leaping.",
    "Centre":
        "Protects the rim and rebounds. Standing reach is the single biggest predictor here.",
}

# What to do about a test the player scores badly on.
TIPS = {
    "wingspan": "Fixed anthropometric trait - not trainable, build technique around it.",
    "standingReach": "Fixed anthropometric trait - not trainable, build technique around it.",
    "laneAgility": "Lateral shuffle and drop-step drills, plus hip-mobility work.",
    "shuttleRun": "Repeat 5-10-5 shuttles, working on the turn rather than the run.",
    "standingVertical": "Standing-jump plyometrics and hip-extension strength work.",
    "maxVertical": "Approach-jump technique (penultimate step) plus plyometric leg power.",
}

# Measured traits no training changes: never a weekly focus or a level-up to chase.
FIXED = {"wingspan", "standingReach"}
