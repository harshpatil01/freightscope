"""Reproducible, dependency-free logistic regression for the simulated road lane."""
import csv
import json
import math
import random
from datetime import date, timedelta
from pathlib import Path
from statistics import mean, pstdev

ROOT = Path(__file__).resolve().parents[1] / 'data'
KEYS = ['delay_h', 'buffer_h', 'traffic', 'weather']
CUT = date(2026, 9, 1)


def generate():
    rng = random.Random(2741)
    for day in range(304):
        when = date(2026, 1, 1) + timedelta(days=day)
        for _ in range(12):
            delay = rng.choice([0, 0, 1, 1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 20, 24, 28, 36])
            buffer = rng.choice([2, 4, 6, 8])
            traffic = rng.choice([0, 0, 1, 1, 2])
            weather = rng.choice([0, 0, 0, 1, 2])
            # Unknown downstream variation, including occasional major disruptions.
            extra = rng.gauss(-1.7 + 1.1 * traffic + 0.8 * weather, 3.2)
            if rng.random() < 0.06:
                extra += rng.uniform(4, 10)
            late = int(delay + extra > buffer)
            split = 'train' if when < CUT - timedelta(days=3) else 'gap' if when < CUT else 'test'
            yield dict(zip(['date', *KEYS, 'late', 'split'], [when.isoformat(), delay, buffer, traffic, weather, late, split]))


def sigmoid(z):
    return 1 / (1 + math.exp(-z))


def fit(rows):
    centers = [mean(r[k] for r in rows) for k in KEYS]
    scales = [pstdev(r[k] for r in rows) for k in KEYS]
    samples = [([1.0] + [(r[k]-m)/s for k,m,s in zip(KEYS,centers,scales)], r['late']) for r in rows]
    weights = [0.0] * 5
    # Full-batch gradient descent on binary cross-entropy, fixed before evaluation.
    for _ in range(300):
        grad = [0.0] * 5
        for x,y in samples:
            error = sigmoid(sum(a*b for a,b in zip(weights,x))) - y
            for j in range(5):
                grad[j] += error*x[j]
        weights = [w - 0.9*g/len(rows) for w,g in zip(weights,grad)]
    return dict(keys=KEYS, centers=centers, scales=scales, weights=weights)


def predict(model, r):
    terms = zip(KEYS, model['centers'], model['scales'], model['weights'][1:])
    return sigmoid(model['weights'][0] + sum((r[k]-m)*w/s for k,m,s,w in terms))


def write_csv(name, rows):
    with (ROOT/name).open('w',newline='') as f:
        writer=csv.DictWriter(f, lineterminator='\n', fieldnames=rows[0])
        writer.writeheader()
        writer.writerows(rows)


def train():
    rows=list(generate())
    training=[r for r in rows if r['split']=='train']
    test=[r for r in rows if r['split']=='test']
    assert max(r['date'] for r in training) < min(r['date'] for r in test)
    model=fit(training)
    base=mean(r['late'] for r in training)
    scored=[dict(r, probability=predict(model,r)) for r in test]
    def brier(fn):
        return mean((fn(r)-r['late'])**2 for r in scored)
    stats=dict(train=len(training), test=len(test), base=base, constant=brier(lambda r:base),
               rule=brier(lambda r:int(r['delay_h']>r['buffer_h'])), model=brier(lambda r:r['probability']))
    print(stats)
    model.update(stats=stats,validation=[[r['probability'],r['late']] for r in scored])
    rng=random.Random(741)
    with (ROOT/'shipments.csv').open() as f:
        model['conditions']={r['id']:[rng.randrange(3),rng.randrange(3)] for r in csv.DictReader(f)}
    write_csv('history.csv',rows)
    write_csv('holdout.csv',scored)
    (ROOT/'model.json').write_text(json.dumps(model,indent=2))
    return model


if __name__=='__main__':
    train()
