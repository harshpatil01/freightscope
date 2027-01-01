# Maritime network

On Route planner, choose Explore maritime risk. Network contains the map and playback. Incidents compares closures. Recovery shows voyage options. Executive brief summarises the plan and exports the report. Voyages lists shipments. The scenario and priority persist when moving between these views.

# Executive crisis management

Select Try 30-day Suez closure, then Executive brief. Compare the same canal at 72 hours, then select Lowest CO₂ to see why the recommendation changes. Preview the report inline or use Download report (HTML) to keep a standalone copy. Open the saved file in a browser to print.

The scorecard shows the selected scenario only. Total waiting exposure includes holding and idle fuel. The proposed plan sums each affected load’s preferred alternative using the selected priority. Potential savings equal waiting exposure less proposed cost. The plan does not change vessel playback. Each comparison is an independent simulation.

The prototype flags a load for critical review if waiting would delay it by at least 48 hours or cost at least €20,000. These illustrative thresholds measure the need for review before intervention. The figures exclude penalties, charter costs, tolls and queues. No live dispatch or real savings are implied.

# Maritime risk intelligence

Choose 192 hours under Closure. Select Bab el-Mandeb and then the Strait of Hormuz. Both reach the score ceiling, yet the first delays 615 TEU and incurs €23,540 in modelled holding costs, compared with 575 TEU and €21,508 for the second. Inspect the waiting times to explain the difference. Each location is a separate stress test using the same fictional fleet. Never add the results across locations.

The volume component grows from zero to 50 points at 500 delayed TEU. The cost component grows from zero to 50 points at €20,000 holding cost. Each component is capped independently. Round the sum to an integer, reserving zero for no delayed cargo. Low begins at 1, medium at 35 and high at 70. This illustrative weighting gives cargo volume influence through both terms. It has no empirical calibration and measures impact only.

The coloured rings and location rankings use the starting snapshot. The timeline marks elapsed milestones as the clock advances through the first 72 hours. Later milestones remain visible as forecasts. The geopolitical suspension and storm are fictional scenarios. Suggested responses are predefined prompts for review. There is no live news feed or automated dispatch.

# Maritime recovery planner

Open index.html and select **Try 30-day Suez closure**. Compare Elbe Dawn under lowest cost and lowest CO₂. Select Jade Meridian to see the added distance of returning through the Red Sea. Run a 72-hour Suez blockage for a shorter wait. Select a Hormuz closure to see a case with no modelled sea bypass.

The decision uses the starting snapshot. The violet path previews the alternative. The simulation continues to show waiting. No booking or route change is executed.

The model sums distances between waypoints and divides extra distance by the original average speed. It allocates fuel to the load by its share of a nominal 4,000 TEU. The illustrative ship burns 36 tonnes per sailing day or 4 per idle day at €600 per tonne with 3.1 tonnes CO₂ per tonne of fuel. Waiting also incurs €0.50 per TEU-hour. The incident summary covers holding alone across all affected vessels. The comparison includes incremental fuel and holding for one load. Select the minimum of cost, delay or emissions, favouring waiting on a tie.

This AI-assisted learning prototype omits tolls, penalties, charter costs, queues, safety constraints and route validation. The Cape is the only alternate corridor. Its costs and emissions are synthetic estimates. Routes are schematic and unsuitable for navigation.

# Maritime disruption simulator

Open index.html, leave Strait of Hormuz and 48 hours selected and click Run scenario. Two ships depend on the passage. Amber Coast arrives after about 5.4 hours and waits the remaining 42.6 hours. Pacific Vale arrives after reopening. Change the duration to 240 hours and run again to see both delayed. Clear restores baseline schedules.

Each scenario assumes a single complete closure beginning at the snapshot. Only future calls before reopening incur a wait. Add that wait to the baseline ETA. The cost estimate multiplies unrounded waiting hours by cargo in TEU and an illustrative €0.50 per TEU-hour, rounding each vessel to whole euros. This excludes penalties, diversion costs and queues. Playback covers 72 hours and the forecast includes later arrivals. The incident summary stays fixed as the exposure counts change during playback.

## Baseline exercise

# Which cargo still depends on the Strait of Hormuz?

Open index.html offline. Select Reset, Gulf and Exposed only. At the start of 1 January 2027 UTC, two fictional voyages carrying 575 twenty-foot equivalent units (TEU) still need to cross Hormuz. Move the timeline to +6 hours. One has cleared the strait, leaving Pacific Vale with 360 TEU. Toggle the filter off to compare bypassing routes.

Select a port or chokepoint on the map or in the selector. The 72-hour simulation advances one hour per second during playback. Reset pauses the clock. Select a vessel in the register to inspect its cargo and scheduled arrival.

Exposure counts the cargo of voyages whose remaining itinerary includes the selected crossing. A vessel that has already cleared the crossing drops out of the total. Exposure alone does not establish a delay or financial loss.

This AI-assisted learning prototype uses synthetic schedules, approximate routes and simplified Natural Earth geography. It cannot provide navigation guidance, live alerts or incident forecasts. The recovery panel compares plans separately.

The maritime interface and logic live in src/maritime.html, src/maritime.css and src/maritime.js. Rebuild with python3 scripts/build.py and run node tests/test.cjs from the project root.
