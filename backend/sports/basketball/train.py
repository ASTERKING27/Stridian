"""
Basketball's training script. It learns basketball's position weights from the players
basketball's own coaches have verified, and from no other sport's.

    python -m sports.basketball.train        (from the backend folder)

The worker runs this by itself whenever this sport's verified players change; run it by hand
to train now, say after changing a number below. It starts from weights.json (or whatever a
coach last set in the app), keeps the players it learned from in examples.json and what it
learned in trained.json, and puts the new weights live only if they predict the coaches'
verdicts better than the ones in use.

The numbers below are basketball's own. The maths, the same for every sport, is in trainer.py.
"""

import trainer

SPORT = "Basketball"
PRIOR_STRENGTH = 8     # the starting weights count as this many verified players
MIN_LABELS = 6         # with fewer verified players than this there is nothing to learn from yet
MIN_PER_METRIC = 2     # a position needs this many measured players before a metric can move


def train(prior, live, examples):
    """Weights learned from `examples`, and whether they should replace the `live` ones."""
    return trainer.train(SPORT, prior, live, examples, PRIOR_STRENGTH, MIN_PER_METRIC)


if __name__ == "__main__":
    import worker

    worker.train_now(SPORT)
