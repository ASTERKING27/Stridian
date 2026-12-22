"""
Learning position weights from the coaches' verdicts: the maths behind every sport's own
training script (sports/<sport>/train.py), which holds that sport's settings and is run on
that sport's players only.

Every verified student is one example: their 0-100 metric scores, and the position a
coach confirmed they actually play. From those the trainer asks, for each position,
"which measurements set the players a coach put here apart from the rest of the squad?"
and moves that position's weights towards them.

It stays the same explainable engine — a weighted average of scores — so every
recommendation can still say exactly WHY. Only the weights change.

Three guards keep it honest with a small squad:

- **Shrinkage.** The starting weights (the defaults, or whatever a coach last set by
  hand) count as the script's PRIOR_STRENGTH verified students. A position with two
  labels barely moves; one with forty is mostly learned from data.
- **Held-out testing.** A candidate is scored leave-one-out: every student is predicted
  by a model trained without them. That is the accuracy that gets compared.
- **Deploy only if better.** The candidate goes live only if its held-out accuracy
  beats the live model's accuracy on the same students. Otherwise it is recorded and
  the live model stays.

Pure functions only: no database, so it is testable on made-up squads. An example is
{"student": id, "position": the coach's verdict, "scores": {metric: 0-100}}.
"""

import hashlib
import json
from importlib import import_module

import scoring
import sports_config as sc
from sports import BY_NAME


def script(sport_name):
    """The sport's own training script."""
    return import_module(f"{BY_NAME[sport_name].__name__}.train")


def _group(source):
    """Tests and physique form one evidence pool, match footage a second and match cards
    a third. Each keeps its own share of a position's weight, so learning never tips the
    balance between them that a coach set."""
    return source if source in ("match", "card") else "test"


def scores_of(rows):
    return {r["key"]: r["score"] for r in rows if r["score"] is not None}


def signature(examples):
    """A fingerprint of the training data, so the worker only retrains when it changed."""
    payload = sorted((e["position"], sorted(e["scores"].items())) for e in examples)
    return hashlib.sha1(json.dumps(payload).encode()).hexdigest()[:16]


def ready(examples, min_labels):
    """(ok, reason). Training needs enough labels spread over more than one position."""
    if len(examples) < min_labels:
        return False, (f"Needs at least {min_labels} verified students with results; "
                       f"{len(examples)} so far.")
    if len({e["position"] for e in examples}) < 2:
        return False, "Every verified student plays the same position — nothing to tell apart yet."
    return True, ""


# --------------------------------------------------------------------------- #
# Fitting
# --------------------------------------------------------------------------- #

def _stats(examples):
    """Running sums, so leave-one-out can subtract one student instead of refitting."""
    overall, by_position, counts = {}, {}, {}
    for e in examples:
        label = e["position"]
        counts[label] = counts.get(label, 0) + 1
        for key, score in e["scores"].items():
            s, n = overall.get(key, (0.0, 0))
            overall[key] = (s + score, n + 1)
            s, n = by_position.setdefault(label, {}).get(key, (0.0, 0))
            by_position[label][key] = (s + score, n + 1)
    return overall, by_position, counts


def _without(stats, example):
    overall, by_position, counts = stats
    label = example["position"]
    overall = dict(overall)
    mine = dict(by_position.get(label, {}))
    for key, score in example["scores"].items():
        s, n = overall[key]
        overall[key] = (s - score, n - 1)
        s, n = mine[key]
        mine[key] = (s - score, n - 1)
    counts = {**counts, label: counts[label] - 1}
    return overall, {**by_position, label: mine}, counts


def _fit(sport_name, prior, stats, prior_strength, min_per_metric):
    """New weights for every position, blended from `prior` and what the labels show."""
    overall, by_position, counts = stats
    sources = {key: meta["source"] for key, meta in sc.metric_map(sport_name).items()}

    learned = {}
    for position, prior_weights in prior.items():
        mine = by_position.get(position, {})
        n = counts.get(position, 0)
        keep = prior_strength / (prior_strength + n)   # share that stays with the prior

        weights = {}
        for group in ("test", "match", "card"):
            keys = [k for k, src in sources.items() if _group(src) == group]
            budget = sum(max(0.0, prior_weights.get(k, 0.0)) for k in keys)
            if budget <= 0:
                # a pool the coach switched off for this position stays off
                weights.update({k: 0.0 for k in keys})
                continue

            # how far above the squad average this position's players score, per metric
            lift = {}
            for key in keys:
                s_pos, n_pos = mine.get(key, (0.0, 0))
                s_all, n_all = overall.get(key, (0.0, 0))
                if n_pos >= min_per_metric and n_all > 0:
                    lift[key] = max(0.0, s_pos / n_pos - s_all / n_all)
            lift_total = sum(lift.values())

            for key in keys:
                p = max(0.0, prior_weights.get(key, 0.0)) / budget
                d = lift.get(key, 0.0) / lift_total if lift_total > 0 else p
                weights[key] = round(budget * (keep * p + (1 - keep) * d), 4)
        learned[position] = weights
    return learned


# --------------------------------------------------------------------------- #
# Testing
# --------------------------------------------------------------------------- #

def _hit(sport_name, weights, example):
    """Whether the live engine — same code path as the report — picks the coach's position."""
    rows = [{"key": key, "label": key, "score": score} for key, score in example["scores"].items()]
    ranked = scoring.rank_positions(sport_name, rows, weights)
    return bool(ranked) and ranked[0]["fit"] is not None and ranked[0]["position"] == example["position"]


def train(sport_name, prior, live, examples, prior_strength, min_per_metric):
    """Fit a candidate and decide whether it should replace the live weights."""
    # a starting point saved before a measure existed says nothing about it. That is not a
    # coach switching it off (a weight set to 0 is saved as 0), so it starts from the live one
    prior = {position: {**weights, **prior.get(position, {})} for position, weights in live.items()}
    stats = _stats(examples)

    def fit(from_stats):
        return _fit(sport_name, prior, from_stats, prior_strength, min_per_metric)

    def share(hits):
        return round(sum(hits) / len(examples), 4) if examples else None

    # leave-one-out: each student is predicted by a model that never saw them
    candidate_acc = share([_hit(sport_name, fit(_without(stats, e)), e) for e in examples])
    # ponytail: the live model is scored in-sample, which flatters it if it was trained
    # on these same students. That only makes the gate stricter, never looser.
    live_acc = share([_hit(sport_name, live, e) for e in examples])
    return {
        "weights": fit(stats),
        "accuracy": candidate_acc,
        "live_accuracy": live_acc,
        "deploy": candidate_acc is not None and live_acc is not None and candidate_acc > live_acc,
    }


def biggest_changes(sport_name, before, after, per_position=3):
    """What the model learned, in words a coach can check: the largest weight moves."""
    labels = {key: meta["label"] for key, meta in sc.metric_map(sport_name).items()}
    out = []
    for position, weights in after.items():
        old = before.get(position, {})
        moves = sorted(
            ((key, old.get(key, 0.0), w) for key, w in weights.items()
             if abs(w - old.get(key, 0.0)) >= 0.005),
            key=lambda m: -abs(m[2] - m[1]),
        )[:per_position]
        if moves:
            out.append({"position": position, "changes": [
                {"key": k, "label": labels.get(k, k), "from": round(a, 3), "to": round(b, 3)}
                for k, a, b in moves
            ]})
    return out
