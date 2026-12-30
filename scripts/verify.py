"""Independent top-down check of the browser's bottom-up allocation."""
import csv
import json
from functools import lru_cache
from pathlib import Path

root = Path(__file__).resolve().parents[1] / 'data'
with (root/'shipments.csv').open() as f:
    loads = list(csv.DictReader(f))


def verify(goal, priority, budget, truck_limit, air_limit):
    @lru_cache(None)
    def solve(index, remaining, trucks, air):
        if index == len(loads):
            return (0, 0, 0, 0, 0)
        q = loads[index]
        delay = int(q['delay_h']) - int(q['buffer_h'])
        choices = []
        for price, saved, express, flight in [(0,0,0,0),(180,8,0,0),(450,18,1,0),(1200,22,0,1)]:
            if price > remaining or express > trucks or flight > air:
                continue
            late = max(0, delay-saved)
            score = (late if q['id']==priority else 0,
                     int(goal=='delivery' and late>0),
                     price+late*int(q['rate']), late, price)
            rest = solve(index+1, remaining-price, trucks-express, air-flight)
            choices.append(tuple(a+b for a,b in zip(score, rest)))
        return min(choices)
    return solve(0,budget,truck_limit,air_limit)


if __name__ == '__main__':
    cases = []
    for goal in ['cost','delivery']:
        for priority in ['', 'DE-024','DE-031']:
            for budget,trucks,air in [(3500,4,1),(0,0,0),(1200,0,1),(1750,2,0),(4500,6,2)]:
                result = verify(goal,priority,budget,trucks,air)
                cases.append([goal, priority, budget,trucks,air,result])
    (root.parent/'tests'/'reference.json').write_text(json.dumps(cases,indent=2))
    print(len(cases),'reference plans computed')
