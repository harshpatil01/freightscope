# Imports, reporting and comparisons

## Import road shipments

Select Import loads → Try 36 sample loads → Analyse shipments. With Lowest cost the synthetic register gives €19,500 for waiting and €10,500 after recovery. Switch to Least lateness to explore the trade-off. Export analysis CSV includes the original fields, chosen action, residual lateness, cost components and savings.

Download sample CSV or use data/shipments.csv. Include exactly id, carrier, delay_h, buffer_h and rate in any order. Keep IDs as text to preserve leading zeroes. Hours are integers from 0 to 720. Rate is euros per late hour, up to 100000 with two decimal places. Use UTF-8 comma or semicolon CSV without multiline fields, or a plain .xlsx first worksheet with values in columns A–E. Formula cells are rejected. For Excel use a current browser with raw Deflate decompression. Save as CSV if a workbook is unsupported. Files are limited to 2 MB, 1000 loads and 4 MB per expanded workbook component.

Each row uses the example Hamburg–Munich recovery options independently. The simulation assumes the same transport alternatives for every load. No carrier quotes or shared capacity checks are applied. Imports stay in browser memory until cleared, replaced or refreshed. Other modules and the optional n8n workflow retain synthetic data. Exported files remain on your device.

## Management reports

Open Management report in Operations, Allocation or Import loads after analysis. Operations uses the selected carrier and objective across all matching shipments. Allocation uses the complete plan with current spending and slot limits. Table search and exception filters only affect the detail views. Imports use the full validated register and independent plans.

Download HTML saves a standalone local snapshot. Print / Save PDF opens the browser print dialog. Review the report before sharing because it contains carrier names and shipment references. The top five exceptions are ranked by remaining late fee, then hours late. Automation uses its own escalation rules.

Run `node tests/test.cjs --sample` to recreate examples/FreightScope-Management-Report.html from the default synthetic allocation.

## Emissions and delivery trade-offs

In Route planner, set Hamburg delay to zero. Switch from Lowest total cost to Lowest CO₂e on time. Compare Hamburg rail (€1,680) with Antwerp rail (€1,850). At the default loading assumption, the estimated difference is only 0.64 kg CO₂e for this load. Actual routing and utilisation could change the order. Select the estimated footprint, inspect each bar and export a CSV to compare all four offers.

The new priority ranks on-time offers by unrounded transport emissions, then cost and transit time. If all miss the deadline it minimises lateness first. The current example always has at least one on-time route. Antwerp rail wins all 336 tested combinations of delay and container payload. Congestion alone changes the time and fees, with no idling estimate.

Only the international CN-041 planner has the distances and mass for this comparison. Road registers, allocation, disruption simulations and management reports retain their existing scope.

### Calculation and source

See src/app.js for the illustrative distances in kilometres. Multiply 0.24 tonnes by distance and the mode factor. For sea freight divide 0.24 by the assumed tonnes per TEU first. Local transfer distances are separate from the main leg. A common loading assumption applies to all routes.

[Green Calculus freight factor catalogue](https://greencalculus.com/factors/freight-transport-emission-factors/) lists the following well-to-wheel proxies used in this exercise.

- GLEC v3.2 table 18, Asia–North Europe dry ocean container, 0.047 kg CO₂e per TEU-km.
- UBA 2026 ID 09_32_03_043_10, rail, 0.0142743 kg CO₂e per tonne-km.
- UBA 2026 ID 09_32_03_011_10, diesel articulated truck, 0.10046131 kg CO₂e per tonne-km.
- UBA 2026 ID 09_32_03_050_10, domestic air 500–1,000 km, 1.71354704 kg CO₂e per tonne-km.

The factor catalogue is a secondary source. Applying German truck and rail factors across borders and using the same road factor for local delivery are simplifications. Terminal energy, delay-related energy and aviation contrails are excluded. This comparison supports learning and requires carrier-specific validation before operational decisions.

## Carrier benchmarking

Open **Carriers** or select **Tender simulation** in Operations. The tender is an independent Hamburg–Munich exercise. The dispatch register contains current projections, and the risk training data has no carrier IDs. Neither is used as evidence of actual carrier reliability.

Compare the same 360 simulated loads under three alternative offers. At €50 per late hour, raise the service floor from 85% to 90%. Compare the change in total cost against the change in on-time deliveries. Then lower the fee to zero and remove the floor to see which quote is cheapest. Sorting the cards never changes the recommendation. Click a card for 30-day breakdowns. Export scorecards CSV saves the current selection of period, ranking, threshold and late fee with all three results.

### Reproducible simulation

- scripts/benchmark.py uses a fixed random seed to produce data/carrier_offers.csv. Four loads per day for 90 days give 1,080 alternative outcomes. They represent 360 loads, so adding the three carriers' costs together would triple-count the work.
- Each load has a common surcharge and disruption. The example carriers differ in base quote (€620, €650, €695), additional delay probability (19%, 9%, 4%) and buffer (0, 2, 5 hours). These assumptions create the observed trade-off. No external records or live rates are used.
- src/app.js computes hours late after the buffer. A load with zero hours late is on time. Cost includes the full quote plus late fees. Operations measures incremental recovery cost instead. Their totals cover different activities.
- The recommendation minimises cost per load among qualifying offers, then favours higher reliability. Eligibility uses exact counts. No offer is recommended when all fail. Each 30-day block contains 120 loads per carrier.
- The lowest cost per load assumes the selected carrier handles the entire register. Capacity, claims and split awards are outside this model. Use these results for learning only.
