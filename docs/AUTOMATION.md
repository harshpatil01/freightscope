# FreightScope • Dispatch automation
A personal, AI-assisted logistics learning prototype. Synthetic loads only. No live tracking, external messages, credentials, webhooks or bookings.

Open index.html directly in a browser. Select Automation. With default allocation limits, 21 of 36 shipments remain late. A shipment goes to the shift lead once if delay is at least eight hours OR its fee is at least €500. Other late shipments go to dispatch. The default split is 12 escalations, 9 dispatch reviews and 15 on time. DE-031 meets both thresholds and appears once.

Change the sliders, filter or mark a review, and export a CSV or text report. Review marks are temporary. Switch Allocation to Most on-time deliveries, then return to Automation. The late queue should fall to 13. Reports include all alerts while CSV follows the selected view.

## Optional private n8n workflow
automation/FreightScope.n8n.json contains the default synthetic snapshot. Export n8n workflow in the app produces a new file from the current allocation and thresholds. It does not synchronise with an existing workflow. Review state is browser-only.

1. In a new blank local n8n workflow use Import from File and choose the JSON. Leave scheduling inactive.
2. Run manually. Inspect Daily report, Shift lead alerts and Dispatch reviews in the execution. For the default snapshot compare with examples/daily-report.txt and examples/alerts.csv.
3. A daily 08:00 Europe/Berlin trigger is included but inactive. Enabling it would repeat the embedded snapshot on a running instance. No email or chat delivery is configured. Each run produces fresh records without cross-run deduplication.

The default workflow was imported and run manually in local n8n during development. Its report matched the offline simulation. Scheduling remained inactive and was not tested.

## Rebuild
Run in the extracted folder with Python 3.10+ and Node.js 22. No packages required.

```sh
python3 scripts/build.py
python3 scripts/verify.py
node tests/test.cjs --export
```

scripts/build.py regenerates the SQLite data, model and HTML. scripts/verify.py regenerates the optimisation checks. The final command runs tests and writes the default workflow, report and CSV. src/dispatchReport.js shares dispatchReport between the UI and exported workflow. src/markup.html contains the controls. Tests cover inclusive thresholds, duplicates, branch totals, review resets, updated allocations and earlier project modules.
