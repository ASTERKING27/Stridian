"""
Every sport Stridian covers, one folder each:

  football/  basketball/  volleyball/  cricket/  badminton/  tennis/  khokho/

Each folder holds the whole sport, and nothing of any other sport:

  tests.py       the test battery, the positions, training tips
  train.py       the training script: learns this sport's position weights from its own players
  weights.json   the position model it starts from, and what "Reset to defaults" gives back:
                 for every position, how much each test, each footage measure and each match
                 card measure counts (a line for each kind, adding up to 1)
  analyser.py    the video analyser: technique from a drill clip, and how match footage is read
  nutrition.py   what a training day costs, per kilogram of bodyweight
  card.py        the match card: skills, formulas, targets, Parts C and D, the player card
  levels.json    what a player posts at University, Zonal, State, National and International
                 level, men and women, with where each number comes from

Four more are made on the analysis computer and never go in git: two are built from
students' results, two are downloads.

  examples.json  the verified players train.py learns from
  trained.json   the position model it learned from them
  yolo.pt        this sport's copy of the model that finds the players in match footage
  pose.task      this sport's copy of the model that finds the body in a drill clip

The shared engines read them from here: sports_config.py builds the batteries, trainer.py
does the maths of training, match_cards.py lays out the cards, levels.py reads the ladders,
nutrition.py plans the day, pose_sports.py runs the analysers. Adding a sport is a new
folder plus a line below.

kit.py and pose.py are what the sports' scripts are written with; they know no sport.
"""

from pathlib import Path

import requests

from . import badminton, basketball, cricket, football, khokho, tennis, volleyball

# in the order the app lists them
ALL = (football, basketball, volleyball, cricket, badminton, tennis, khokho)
BY_NAME = {sport.NAME: sport for sport in ALL}


def folder(name):
    return Path(BY_NAME[name].__file__).parent


def model_file(name, file, url):
    """The sport's own copy of a video model. The first time, it is downloaded once and put
    in every sport's folder that has none. A file already there is never replaced, so one
    sport can be given a better model without touching the others."""
    path = folder(name) / file
    if not path.exists():
        # not urllib: on a new Mac, Python trusts no website until its certificates are installed
        response = requests.get(url, timeout=60)
        response.raise_for_status()
        for own in (folder(sport) / file for sport in BY_NAME):
            if not own.exists():
                part = own.with_name(file + ".part")
                part.write_bytes(response.content)
                part.replace(own)       # whole or not there: never half a model
    return path
