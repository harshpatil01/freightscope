# FreightScope • International freight
Personal learning prototype. AI-assisted implementation with synthetic schedules, fees and shipments. No real bookings, GPS or company data.

Open index.html directly in a modern browser. No sign-in, installation or internet required. The Route planner compares a new shipment before booking. Road dispatch contains the separate queue of 36 domestic shipments.

## Try a decision
CN-041 is a 240 kg consolidated shipment from Shanghai port to a Munich customer. At 48 hours of extra congestion in Hamburg, rail through Hamburg takes 854 hours against an 816-hour commitment. Freight of €1,680 plus 38 × €40 in penalties gives €3,200. Antwerp rail takes 812 hours for €1,850. Rotterdam road arrives 22 hours sooner than Antwerp for €160 more. These are illustrative differences, not actual savings.

Select Europe or an itinerary to inspect the inland movement. A tick marks the recommendation. Highlighting indicates the inspected plan. Change priority to earliest delivery and take congestion to zero to see the air transfer. Reset to compare again.

## Model and limitations
The route definitions in src/app.js contain sailing, terminal and inland hours plus an all-in price. The model adds 2 hours of final road delivery. Hamburg congestion adds time once at the terminal. Cost includes only the quoted freight and late penalty. Fixed transfers include airport access for loose cargo. All four services are assumed bookable. No customs uncertainty, shared capacity, demurrage or scheduled departures are modelled. Motion illustrates direction only. These approximate geographic lines are unsuitable for navigation.

## Rebuild and test
Run in the extracted folder using Python 3.10+ and Node.js 22. No external packages.

```sh
python3 scripts/build.py
python3 scripts/verify.py
node tests/test.cjs
```

scripts/build.py regenerates the SQLite tables, CSVs and offline HTML. src/markup.html holds the road planner. src/markup.html and src/app.js add international controls and SVG rendering. See ROAD.md for queue logic. SQL drives the road queue. Browser JavaScript calculates international options. Automated checks compare the SQL results with the browser model, exercise 4,998 domestic settings and 42 international cost and time combinations plus 336 emissions settings.

## Geography
[Public-domain Natural Earth land outlines](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson), 1:110m. data/land.json contains exterior rings rounded to two decimals. Waypoints are manually approximated. A plain longitude/latitude projection is used for both map views.
