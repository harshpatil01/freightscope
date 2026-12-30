# FreightScope • Recovery allocation
AI-assisted personal learning prototype. Synthetic road shipments on the Hamburg to Munich corridor. No bookings, external services or real carrier data.

Open index.html in a browser and select Allocation. The tab uses the fixed road register independently from the other simulations. Select a shipment to minimise its late hours first. Reset restores the default limits. Export includes all 36 assignments even when the table is filtered.

## Dispatch decision
Under a €3,500 extra freight cap, four express trucks and one air slot, the least-cost plan uses €3,420 and incurs €7,900 in late fees. It saves €8,180 versus waiting. Protecting DE-024 moves its arrival from 12 hours late to on time but increases cost by €1,680 and reduces total on-time deliveries from 15 to 12. Maximising on-time deliveries without priority instead achieves 23 for €16,020 in total. These are scenario results only.

## Model
Each load gets exactly one choice. Waiting, detouring, express trucking and air cost €0, €180, €450 and €1,200 respectively. The corresponding recovery limits are 0, 8, 18 and 22 hours. Each express or air move consumes one slot. Only extra freight uses the budget. The cost objective minimises extra freight plus penalties. The service objective minimises late shipment count before cost. Both then prefer fewer late hours and lower freight spend. A priority shipment takes precedence over either objective.

src/app.js uses exact dynamic programming. For each prefix of the shipment list, retain the best assignment for each combination of detour, truck and air counts. Fixed prices make spending identical for equal counts. Future options therefore depend only on these counts and the remaining shipments. Variable prices would require tracking budget separately. Capacity is pooled per batch, with no vehicle schedules, weight restrictions or probabilistic travel times. The risk model is a separate screening exercise.

## Verify the build
Run from the extracted directory with Python 3.10+ and Node.js 22. No additional packages.

```sh
python3 scripts/build.py
python3 scripts/verify.py
node tests/test.cjs
```

scripts/build.py regenerates the SQLite data, CSVs, model and HTML. scripts/verify.py solves 30 cases independently using recursion with remaining budget and slots in shipment ID order, writing tests/reference.json. test.cjs checks the browser model against these values, capacity usage, unlimited and zero limits, CSV arithmetic and other modules.
