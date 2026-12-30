# FreightScope • Logistics Copilot
Personal, AI-assisted learning prototype with synthetic data. Open index.html locally and select Copilot. No login or API required.

## Try it
- Ask “What if Hamburg closes for 48 hours?” At the default cost priority the isolated event changes five itineraries and avoids €4,600 compared with keeping the routes. The combined disruption in the other tab includes a rail strike and diesel increase, so the answers differ.
- Ask “Compare cost for CN-051” using the default combined scenario. A €25 increase removes four late hours.
- Ask “Budget €5000” for a preview under the current capacity limits. Select Allocation to change the actual plan, then return to refresh the answer.
- Ask “Which shipments need immediate attention?” Change the escalation thresholds in Automation and compare. Reviewed items are included in these counts.

## Scope and method
src/app.js matches one topic per question to local JavaScript calculations. It is a deterministic assistant with a limited vocabulary. It can misinterpret unsupported phrasing, so check the scope and assumptions below each answer. No external language model, remote inference, chat storage or live n8n link is used. Questions remain in memory until cleared or the page is reloaded. Download answer saves a local text snapshot.

DE-001 through DE-036 use the shared allocation, with pre-recovery probabilities from the fitted risk model. Carrier totals sum late fees under this allocation. CN-041 through CN-052 use the Disruptions module. A duration in a Hamburg closure question isolates the closure with no rail strike or fuel increase. Budget questions accept total euro amounts from 0 to 20,000 in steps of 50. Source buttons navigate without applying preview values.

## Rebuild
From the extracted folder with Python 3.10+ and Node.js 22, run

```sh
python3 scripts/build.py
python3 scripts/verify.py
node tests/test.cjs
```

No extra packages. The build regenerates the SQLite data, CSVs, model and HTML. Tests cover example prompts, updated settings, unsupported inputs, regression tests and optimisation references. See AUTOMATION.md for the private snapshot workflow and the other Markdown files for module logic, data provenance and limitations.
