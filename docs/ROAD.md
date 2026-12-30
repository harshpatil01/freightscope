# FreightScope • Dispatch queue
Personal learning prototype. AI-assisted implementation with synthetic data. No live tracking, dispatch, employer information or external services.

Open index.html directly in a browser. Start with DE-014. A 14-hour delay consumes six spare hours and leaves eight hours at €200/h. A €180 detour avoids €1,600 of penalties. Select DE-024 to compare the cost and service priorities. Reset restores the selected shipment. Changes are temporary and do not alter the original queue.

## Reproduce the snapshot
From the extracted folder with Python 3.10+ and Node.js 22, run

```sh
python3 scripts/build.py
python3 scripts/verify.py
node tests/test.cjs
```

No external packages. The build regenerates the prototype tables in freight.sqlite, the two CSV files and the HTML. Edit src/markup.html for interface changes. scripts/build.py creates deterministic fictional inputs (data/shipments.csv) and four plans. SQLite executes sql/queue.sql to produce data/dispatch_queue.csv and the dispatch_queue view. The page embeds the results and recalculates individual scenarios in JavaScript. Tests check all 36 SQL decisions against JavaScript, the filters, the original example and 4,998 delay/rate/priority combinations at a four-hour buffer.

## Interpretation
delay_h is the departure delay, buffer_h is the planned slack, rate is euros per late hour. wait_late and late are hours overdue without and with intervention. wait_cost and cost include penalties and extra freight in euros. savings is their difference. SQL compares each load with every plan, ranks by cost then lateness within each shipment and orders winners by savings. The service setting prioritises fewer late hours.

The 36 shipments yield 28 late if waiting, 20 cheaper to intervene and €9,000 of simulated avoidable cost. This is a deliberately disrupted sample on one schematic corridor. Fixed recovery times, flat fees, unrestricted capacity and assumed air eligibility simplify the exercise. No actual savings or carrier comparisons can be inferred.

## Practice
Write your own SQL query grouping dispatch_queue by carrier to compare late shipments with positive savings against those with none. Explain why DE-031 still needs attention even when the cheapest choice is waiting.
