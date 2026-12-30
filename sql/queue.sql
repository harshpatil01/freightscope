-- Rank feasible plans within each shipment, then prioritise dispatch work.
CREATE VIEW dispatch_queue AS
WITH scenarios AS (
  SELECT s.*, p.action, p.freight,
         max(0, delay_h - buffer_h) AS wait_late,
         max(0, delay_h - buffer_h - p.recover_h) AS late
  FROM shipments s CROSS JOIN plans p
), costs AS (
  SELECT *, wait_late * rate AS wait_cost,
         freight + late * rate AS cost
  FROM scenarios
), ranked AS (
  SELECT *, row_number() OVER (
    PARTITION BY id ORDER BY cost, late, freight
  ) AS preference
  FROM costs
)
SELECT id, carrier, delay_h, buffer_h, rate, wait_late, wait_cost,
       action, late, cost, wait_cost - cost AS savings
FROM ranked
WHERE preference = 1
ORDER BY savings DESC, wait_late DESC, id;
