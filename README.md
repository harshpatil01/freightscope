# FreightScope | Freight disruption and recovery planning

What should a dispatcher do when several shipments are late and there are only four express trucks? FreightScope compares the cost of waiting with the cost of intervening, then shows which deliveries can still meet their deadlines.

**Personal supply chain learning project by Harsh Patil · AI-assisted prototype · Synthetic data**

**Decision example** · With €3,500 available for recovery, prioritising on-time deliveries gets eight more loads to customers on time. It also adds €4,700 in freight and remaining penalties compared with the cheapest feasible plan. Which customers justify that premium?

[**Launch the live demo**](https://freightscope-logistics.lovable.app/) · [Offline demo file](index.html) · [Sample dispatch report](examples/daily-report.txt) · [Synthetic shipments](data/shipments.csv) · [Verification record](docs/QA.md)

For offline use, download the project, extract it and open `index.html` in a browser. On GitHub, download the HTML before opening it. The demo runs locally without a login or API key.

[![FreightScope route planner recommending Antwerp rail at €1,850, four hours early, when Hamburg is delayed by 48 hours](docs/route-planner.jpg)](https://freightscope-logistics.lovable.app/)

## Try a decision in one minute

1. Choose **Guided demo** for a 240 kg Shanghai–Munich shipment. Add 48 hours of congestion at Hamburg.
2. Check the original quote. Ten hours of slack absorb part of the delay. The remaining 38 hours at €40 per hour bring the €1,680 quote to €3,200.
3. Choose **Show alternative**. Antwerp rail costs €1,850 and arrives four hours early. In this example, a higher freight quote reduces total cost by €1,350.
4. Open **Allocation** for a separate road dispatch exercise. Switch the objective from **Lowest total cost** to **Most on-time deliveries** and inspect the management report.

## What changes when capacity is scarce?

The model evaluates 36 fictional Hamburg–Munich loads. The constrained plans share a €3,500 recovery budget, four express truck slots and one air slot. Each load can wait, take a detour, use express trucking or transfer to air.

| Plan | On time | Extra freight and late fees |
|---|---:|---:|
| Wait for every load | 8 of 36 | €19,500 |
| Lowest cost with unlimited capacity and budget | 16 of 36 | €10,500 |
| Lowest cost within limits | 15 of 36 | €11,320 |
| Most on time within limits | 23 of 36 | €16,020 |

The last two plans expose the management decision. **Eight additional on-time deliveries cost €4,700 more** in this simulation. The choice depends on customer commitments and the cost of missed deadlines beyond the assumed penalties. All figures are simulated and exclude original road freight charges.

## Explore the model

| Question | Where to look |
|---|---|
| Which route balances cost, time and estimated CO₂e? | [Route planner](docs/INTERMODAL.md) and [emissions assumptions](docs/ANALYSIS.md) |
| What if a port closure and rail strike overlap? | [Disruptions](docs/DISRUPTIONS.md) |
| Which loads warrant attention before recovery? | [Delay risk and validation](docs/RISK.md) |
| What could each load save on its own? | [Operations](docs/OPERATIONS.md) and [Road dispatch](docs/ROAD.md) |
| Who gets scarce transport slots? | [Allocation](docs/ALLOCATION.md) |
| How do service targets affect a carrier tender? | [Carriers, imports and reports](docs/ANALYSIS.md) |
| Who reviews unresolved exceptions? | [Automation and optional n8n](docs/AUTOMATION.md) |
| Which questions can be answered offline? | [Rule-based Copilot](docs/COPILOT.md) |

## How the parts fit together

```mermaid
flowchart TD
    G[Python simulation] --> Q[SQLite dispatch queue]
    G --> R[Logistic regression and holdout]
    G --> T[Matched carrier offers]
    Q --> B[Offline HTML build]
    R --> B
    T --> B
    UI[Map data and interface] --> B
    B --> A[Capacity allocation]
    B --> P[Route and disruption scenarios]
    I[Optional local CSV or Excel] --> D[Separate register analysis]
    D --> M[Management report]
    A --> M
    A --> S[Exported allocation snapshot]
    S -. Manual import .-> N[Local n8n workflow]
    N --> L[Daily report]
    N --> E[Shift lead and dispatch queues]
```

[Source interface](src/) · [Data and map inputs](data/) · [Python pipeline](scripts/) · [SQL](sql/) · [Regression tests](tests/) · [Inactive n8n template](automation/FreightScope.n8n.json)

This repository packages the redesigned FreightScope interface as a standalone page. It replaces the Lovable hosting wrapper with a Python build. The checked-in demo works without Lovable, Docker or a subscription.

- **Python and SQLite** generate the synthetic register and rank recovery options per load in [queue.sql](sql/queue.sql). [build.py](scripts/build.py) embeds the results, map data, model and interface in a single HTML file.
- **JavaScript** recalculates scenarios locally. [the allocation function](src/app.js) uses dynamic programming to allocate limited resources. [verify.py](scripts/verify.py) solves reference cases independently in Python.
- **Risk modelling** uses logistic regression on 2,880 synthetic training cases. On 732 later simulated cases the Brier score was 0.093 versus 0.139 for the delay-over-buffer rule. Lower is better. Real shipment data would be needed to evaluate operational accuracy.
- **Automation** exports a static snapshot into an inactive n8n template. The app makes no live dispatch calls. The Copilot uses local rules and can misinterpret unsupported questions.

## Rebuild and test

Use Python 3.10+ and Node.js 22 from the project root. Only standard libraries are needed. The build replaces generated sample files and the local demo database. Keep personal files outside the source folder.

```sh
python3 scripts/build.py
python3 scripts/verify.py
node tests/test.cjs
```

To regenerate the synthetic report, workflow and alert exports, run `node tests/test.cjs --sample --export`. For browser checks see [QA notes](docs/QA.md). Edit the source markup, JavaScript and CSS before rebuilding. Direct edits to `index.html` are overwritten.

The [automated workflow](.github/workflows/checks.yml) repeats the build and test commands on pushes and pull requests once GitHub Actions is enabled. No deployment or n8n connection is part of this job.

## Data, limits and learning

The route planner, dispatch register, risk history and matched carrier tender represent separate exercises. Each assumes illustrative prices and availability. Imported CSV and XLSX registers stay in browser memory and use independent recovery plans. They do not update the risk model, allocation or automation. Reports may contain imported references, so review them before sharing.

The map illustrates direction only. The project makes no bookings and has no live tracking, employer data or production deployment. Public-domain [Natural Earth land](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson) and [boundary](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_admin_0_boundary_lines_land.geojson) data were simplified for offline display. [Emission factors and assumptions](docs/ANALYSIS.md) are documented separately.

**What I learned** — A shipment can have a high chance of delay and still be cheaper to leave alone. Choosing the best action requires the fee, available slack and the other loads competing for capacity. A useful next test would replace the fixed recovery times with distributions and check how often the preferred plan changes.

**Licence** — [MIT](LICENSE) for original project code. Third-party sources retain their respective terms.
