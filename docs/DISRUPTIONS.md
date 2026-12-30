# FreightScope • Disruption simulator
Personal learning prototype. AI-assisted implementation, entirely synthetic bookings and prices. No live tracking, bookings or dispatch.

Open index.html offline and select Disruptions. Compare a 48-hour Hamburg closure, a 36-hour rail strike and a 25% road diesel price increase together or separately. Adjust sliders, inspect alternative itineraries or export all 12 decisions as CSV.

## A decision to explain
With Combined selected, original freight and fees total €21,260. Keeping the original routes during disruption costs €27,185 and leaves five bookings late. Replanning for cost yields €23,115 with one late. Selecting least lateness yields €23,140 with none late. Inspect CN-051. Hamburg rail would cost €2,025 including four hours of penalties. Keeping Rotterdam road at €2,050 protects the deadline for €25 more. These are simulated comparisons.

## Calculation
The first sailing is hour zero. Each of 12 bookings starts six hours after the prior one. Deadlines are relative to sailing. Hamburg closure starts at hour 756, rail stoppage at 780. Waiting equals the remaining disruption time when a shipment reaches the affected step. A shipment released after the strike ends incurs zero rail wait. Fuel exposure is €160 for Rotterdam road and €20 for other routes. The surcharge equals exposure times the selected percentage.

Each original itinerary minimises freight and fees without disruption. Keep routes reprices that same choice during disruption. Replan compares all four alternatives independently under the selected priority. Least lateness breaks ties by lowest cost. No shared capacity limits, cancellation charges, storage costs or missed connections. A booking can already be late in the original cost-minimising plan. The simulator extends CN-041 into a separate scenario and does not change the road dashboard or single-booking assumptions.

## Rebuild
Use Python 3.10+ and Node.js 22 from the project root. No third-party packages.

```sh
python3 scripts/build.py
python3 scripts/verify.py
node tests/test.cjs
```

scripts/build.py regenerates the SQLite tables, CSVs and HTML. src/markup.html and src/app.js contain the interface, sample bookings and event logic. src/app.js supplies routes. test.cjs covers 14,994 disruption settings, overlap boundaries, earlier modules and navigation. See OPERATIONS.md, INTERMODAL.md and ROAD.md for other features and geographic credits.
