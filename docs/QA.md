# Verification record

2 January 2027 · Personal simulation · Synthetic inputs

## Maritime release

The suite checks seven independent closures across ten durations and three objectives (210 combinations). It verifies cost reconciliation, review thresholds, crossing times, route geometry, date rollover and report consistency. The hosted draft was checked at 1280 and 390 pixels, including dark mode and all five maritime views.

For the 720-hour Suez case, three voyages carry 900 TEU. Waiting adds €252,902 in holding costs and €12,645 in fuel. The lowest-cost plan adds €86,685 instead, increasing allocated emissions by 382.5 tonnes relative to waiting. The lowest-emissions setting keeps the ships waiting. See [model assumptions](MARITIME.md).

## Reproduce the checks

Run the [three commands in the README](../README.md) from the project root. The Node suite runs the embedded JavaScript with simulated page controls. Python separately solves the constrained allocation using recursive search with memoisation. Neither requires an external service.

| Test area | Observed result |
|---|---|
| Dispatch | All 36 SQLite decisions matched JavaScript. The test swept 4,998 delay, fee and priority settings. |
| International freight | 42 route settings, 336 emissions settings and 14,994 disruption combinations passed. |
| Recovery allocation | All 30 reference cases agreed, including zero budget and protected shipments. |
| Risk scoring | Python and JavaScript agreed on 732 held-out synthetic examples. At 65% the confusion counts were 372 true positives, 22 false positives, 256 true negatives and 82 false negatives. |
| Carrier tender | 315 configurations passed for 360 matched simulated loads across three carriers. |
| Imports and reports | Tests cover duplicate IDs, malformed CSV, invalid amounts, decimal commas, HTML escaping, both priorities and CSV generation. |
| Local assistant | Rules were tested against supported questions, changed inputs and unsupported requests. |
| Workflow | The suite executes the generated n8n Code nodes locally, checks the escalation boundaries and rejects duplicate shipment IDs. |

These are regression checks. Passing them does not establish real-world prediction quality, accurate market prices or regulatory emissions reporting.

## Standalone browser check

Served the rebuilt index.html alone on loopback and opened all ten workspaces. Confirmed the Antwerp recommendation, €11,320 constrained cost, €8,180 reduction from waiting and the Carrier B result of €703.26 per load at the default target.

## Production demo and preview checks

The [published demo](https://freightscope-logistics.lovable.app/) passed the guided 48-hour Hamburg delay scenario. The following broader checks were performed in the preview.

The guided demo produced €3,200 via Hamburg and €1,850 via Antwerp. Inspecting Rotterdam preserved the Antwerp recommendation. Desktop and phone previews showed the recommendation above the map. One Excel shipment produced €450 freight and €100 penalties. The CSV import of 36 shipments showed €10,500 total cost, including €5,760 extra freight and €4,740 in fees. Those figures also appeared in the management report. Browser file downloads across all platforms remain unverified.

## Manual check in local n8n

A manual run of the default embedded allocation produced 12 shift-lead alerts and 9 dispatch reviews. All 21 IDs were distinct and matched the reference queues. The other 15 loads were on time. DE-031 appeared once even though it exceeded both escalation thresholds. The report showed €3,420 extra freight plus €7,900 in fees. Compare the [report](../examples/daily-report.txt) and [alert rows](../examples/alerts.csv).

The €11,320 allocation uses capacity limits. The €10,500 import calculation treats each shipment independently. The difference is expected. The schedule, cross-run deduplication and external delivery were outside this test. The app does not connect to a running n8n instance.
