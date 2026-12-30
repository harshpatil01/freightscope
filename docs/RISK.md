# FreightScope • Delay risk
AI-assisted personal learning prototype. Synthetic road, sea, rail and air scenarios. No live feeds or real bookings.

Open index.html locally and choose **Delay risk**. Select a Hamburg–Munich load, change the review threshold and compare recovery options. None of these actions changes a real shipment.

## Decision example
DE-020 has a 10 h departure delay and an 8 h buffer. With moderate traffic and clear weather, the model estimates 68.8% risk. Reducing the delay by two hours lowers the estimate by 22.2 percentage points. At the default 65% threshold the original shipment gets flagged. Under the separate fixed cost rule, waiting costs €100, less than the €180 detour. A flag invites review. It does not authorise an intervention.

## Training and evaluation
scripts/train.py creates 12 synthetic observations per day from January through October 2026 using fixed random seeds. The binary outcome is whether departure delay plus unobserved downstream variation exceeds the delivery buffer. Variation includes traffic and weather effects, noise and occasional shocks. Traffic and weather are three-level ordinal values from 0 to 2. Conditions for the separate 36 current examples are seeded illustrations. No actual carrier or weather data is used.

Fit a standardised logistic regression using 300 full-batch gradient steps in standard-library Python. Only training data determines the feature means, scales and weights. Inputs are delay, buffer, traffic and weather. Costs, recovery decisions and realised outcomes are excluded from inputs. The first 2,880 observations through 28 August train the model. The next 36 form a three-day gap. The latest 732 (September–October) are held out for testing.

Brier score is the mean squared error between the estimated probability and the binary outcome. Lower is better. On this test split the model scored 0.093, the hard delay-over-buffer rule 0.139 and the training late-rate forecast 0.236. At an illustrative 65% cutoff, 372 true positives, 22 false positives, 82 false negatives and 256 true negatives yield 94% precision and 82% recall. Changing the cutoff explores the same test data. Tuning it would require new independent validation.

These results describe a single simulator with stable assumptions. No real-world validation or calibrated operational reliability is claimed. Risk applies only to original road plans. The recovery planner retains its deterministic assumptions. Input sensitivity changes one input at a time and does not establish cause.

## Rebuild and verify
From the extracted folder with Python 3.10+ and Node.js 22, run

```sh
python3 scripts/build.py
python3 scripts/verify.py
node tests/test.cjs
```

No external dependencies. scripts/build.py regenerates the prototype database tables, datasets, model and HTML. data/history.csv includes split labels. data/holdout.csv contains probabilities for testing. data/model.json supplies the fitted parameters, test outcomes and current scenario conditions. src/app.js runs inference and sensitivity checks offline. test.cjs checks all 732 Python predictions against JavaScript, 19 threshold settings, dashboard navigation and earlier modules.
