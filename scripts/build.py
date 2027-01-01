"""Generate one fictional dispatch snapshot and a standalone offline planner."""
import csv
import json
import random
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def shipments():
    rng = random.Random(20261230)
    for i in range(1, 37):
        carrier = rng.choice(['Carrier A', 'Carrier B', 'Carrier C'])
        delay = rng.choice([0, 1, 3, 5, 6, 8, 10, 12, 14, 16, 20, 24, 28, 36])
        buffer = rng.choice([2, 4, 6, 8])
        rate = rng.choice([15, 25, 30, 50, 75, 100, 200])
        if i == 24:  # Example used in the dispatch tests
            delay, buffer, rate = 24, 4, 50
        yield f'DE-{i:03d}', carrier, delay, buffer, rate


def export(db, view):
    rows = [dict(row) for row in db.execute(f'SELECT * FROM {view}')]
    with (ROOT / 'data' / (view + '.csv')).open('w', newline='') as file:
        writer = csv.DictWriter(file, lineterminator='\n', fieldnames=rows[0])
        writer.writeheader()
        writer.writerows(rows)
    return rows


def main():
    db = sqlite3.connect(ROOT / 'freight.sqlite')
    db.row_factory = sqlite3.Row
    db.executescript("""
        DROP VIEW IF EXISTS dispatch_queue;
        DROP TABLE IF EXISTS shipments;
        DROP TABLE IF EXISTS plans;
        CREATE TABLE shipments(id TEXT PRIMARY KEY, carrier TEXT NOT NULL,
            delay_h INTEGER CHECK(delay_h BETWEEN 0 AND 48),
            buffer_h INTEGER CHECK(buffer_h >= 0), rate INTEGER CHECK(rate >= 0));
        CREATE TABLE plans(action TEXT PRIMARY KEY, recover_h INTEGER, freight INTEGER);
    """)
    db.executemany('INSERT INTO shipments VALUES (?,?,?,?,?)', shipments())
    plans = [('Wait', 0, 0), ('Road detour', 8, 180),
             ('Express truck', 18, 450), ('Air freight', 22, 1200)]
    db.executemany('INSERT INTO plans VALUES (?,?,?)', plans)
    db.executescript((ROOT / 'sql' / 'queue.sql').read_text())
    export(db, 'shipments')
    rows = export(db, 'dispatch_queue')
    db.commit()
    db.close()

    from train import train
    from benchmark import generate_offers

    src = ROOT / 'src'
    data = ROOT / 'data'
    inputs = {
        'queue': rows,
        'trained': train(),
        'tenderRows': generate_offers(),
        'land': json.loads((data / 'land.json').read_text()),
        'borders': json.loads((data / 'borders.json').read_text()),
    }
    declarations = [f'const {key} = {json.dumps(value)};' for key, value in inputs.items()]
    report = (src / 'dispatchReport.js').read_text().strip()
    script = '\n'.join([
        '"use strict";',
        'const signal = new AbortController().signal;',
        *declarations,
        report,
        'const dispatchReportSource = ' + json.dumps(report) + ';',
        (src / 'app.js').read_text(),
        'function mountMaritime(){',
        (src / 'maritime.js').read_text(),
        '}',
    ])
    page = f"""<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>FreightScope | Freight operations</title>
<style>{(src / 'design.css').read_text()}{(src / 'maritime.css').read_text()}</style>
</head><body>
{(src / 'markup.html').read_text()}
{(src / 'maritime.html').read_text()}
<script type="module">
{script}
</script></body></html>
"""
    (ROOT / 'index.html').write_text(page, encoding='utf-8')


if __name__ == '__main__':
    main()
