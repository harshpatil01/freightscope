"""Generate matched fictional offers for a road carrier tender exercise."""
import csv
import random
from pathlib import Path

def generate_offers():
    rng = random.Random(1601)
    # Carrier, base price, chance of an additional delay, hours absorbed
    profiles = [('Carrier A', 620, .19, 0), ('Carrier B', 650, .09, 2),
                ('Carrier C', 695, .04, 5)]
    rows = []
    for day in range(1, 91):
        for slot in range(4):
            load = 'SIM-%03d' % ((day-1)*4 + slot + 1)
            surcharge = rng.choice([0, 10, 25, 45])
            disruption = rng.choices([0, 2, 5, 9], weights=[83, 9, 5, 3])[0]
            for name, price, chance, margin in profiles:
                extra = rng.choice([2, 4, 6, 12]) if rng.random() < chance else 0
                late = max(0, disruption + extra - margin)
                rows.append(dict(day=day, load=load, carrier=name, quote=price+surcharge,
                                 disruption=disruption, extra=extra, margin=margin, late=late))
    with (Path(__file__).resolve().parents[1] / 'data' / 'carrier_offers.csv').open('w', newline='') as f:
        writer = csv.DictWriter(f, lineterminator='\n', fieldnames=rows[0].keys())
        writer.writeheader()
        writer.writerows(rows)
    return rows
