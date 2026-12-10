# --- !Ups

WITH candidates AS (
    SELECT task.id, min(product.id::text)::uuid AS reference
    FROM cisvia_planning_task task
    JOIN cisvia_planning planning ON planning.id = task.planning_id
    JOIN cisvia_order_product old_product ON old_product.id = task.order_product_reference
    JOIN cisvia_order_client client ON client.id = old_product.order_client_id AND client.order_id = planning.order_id
    JOIN cisvia_charge_order charge ON charge.order_id = planning.order_id AND charge.code = task.charge_order_code
    JOIN cisvia_charge_order_product product ON product.charge_order_id = charge.id AND product.product_id = old_product.product_id
    WHERE task.type = 1
      AND NOT EXISTS (SELECT 1 FROM cisvia_charge_order_product valid WHERE valid.id = task.order_product_reference)
    GROUP BY task.id
    HAVING count(*) = 1
)
UPDATE cisvia_planning_task task SET order_product_reference = candidates.reference
FROM candidates WHERE candidates.id = task.id;

# --- !Downs

SELECT 1;
