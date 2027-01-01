# FreightScope

When a shipping route closes, should a planner wait or divert the cargo? FreightScope compares delivery times, costs and emissions using fictional shipments.

[Open the demo](https://freightscope-logistics.lovable.app/) · [Explore maritime risk](https://freightscope-logistics.lovable.app/#/maritime-network) · [See the route planner](docs/route-planner.jpg)

## Try a decision

Choose **Try 30-day Suez closure** in Maritime network, then open **Executive brief**. Three ships carrying 900 TEU would face €265,547 in extra costs if they waited. Diverting around the Cape of Good Hope costs €86,685 in the model.

The diversion saves an estimated **€178,862** but adds **382.5 tonnes of CO₂**. Switch the priority to **Lowest CO₂** to see why the recommendation changes.

The example uses synthetic schedules and illustrative fuel and holding costs. It excludes tolls, queues, charter charges and contractual penalties. No shipments are booked or tracked live.

## How it works

The [maritime simulator](docs/MARITIME.md) checks which vessels reach a closure before it reopens. A separate [road dispatch exercise](docs/ANALYSIS.md) allocates limited recovery capacity across 36 loads. The main lesson I took from both is that the cost of a delay depends on when it happens and which alternatives are available.

Python and SQLite prepare the [sample data](data/). [JavaScript](src/) runs the scenarios in the browser. The [delay model](docs/RISK.md) uses synthetic training data, and the optional [n8n workflow](automation/FreightScope.n8n.json) is inactive by default.

## Run locally

Download the repository and open `index.html` in a browser. To rebuild and [verify the results](docs/QA.md), use Python 3.10+ and Node.js 22.

```sh
python3 scripts/build.py
python3 scripts/verify.py
node tests/test.cjs
```

Personal supply chain project by Harsh Patil, built with AI assistance. [MIT licence](LICENSE) · [Natural Earth map data](https://www.naturalearthdata.com/)
