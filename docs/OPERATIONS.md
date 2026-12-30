# FreightScope • Operations
A personal logistics learning prototype built with AI assistance. All shipments, costs and carriers are synthetic. No external accounts, tracking or dispatch services.

Open index.html offline. In Operations, switch Lowest cost to Least lateness. Select a carrier, filter the exception list and open a shipment ID to compare its recovery choices. The CSV contains the currently filtered table. Testing a single shipment does not change the original register.

## What changes?
The model evaluates each shipment independently with no shared capacity limit. Waiting leaves 28 of 36 late and costs €19,500 in penalties. Lowest cost leaves 20 late and costs €10,500. Least lateness leaves five late and costs €17,770. The €7,270 difference buys 15 additional on-time deliveries and reduces some remaining delays. These are scenario results only. Compare projected timeliness rather than historical reliability. The dataset has no quantities to verify delivery in full.

Try DE-031. Even 22 hours of recovery cannot close a 34-hour gap. Consider which customer commitments might justify paying more for partial recovery.

## Reproduce
From this folder with Python 3.10+ and Node.js 22, run

```sh
python3 scripts/build.py
python3 scripts/verify.py
node tests/test.cjs
```

No extra packages. The build regenerates the SQLite tables, CSVs and HTML. src/markup.html and src/app.js present the dashboard and export. src/markup.html holds the road model. sql/queue.sql calculates the lowest-cost baseline. The browser recalculates both policies. Automated checks cover SQL parity, projected totals, CSV arithmetic, filters, dispatch navigation and domestic and international scenarios.

See ROAD.md and INTERMODAL.md for the previous modules, data and map credits. The Shanghai booking is quoted separately because its cost includes base freight while road figures show incremental disruption costs only.
