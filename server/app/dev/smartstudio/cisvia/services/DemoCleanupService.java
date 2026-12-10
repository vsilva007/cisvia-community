package dev.smartstudio.cisvia.services;

import com.typesafe.config.Config;
import io.ebean.Ebean;
import io.ebean.EbeanServer;
import io.ebean.Transaction;

public class DemoCleanupService {
    private final Config config;
    public DemoCleanupService(Config config) { this.config = config; }

    public int clean() {
        if (!config.getBoolean("demo.enabled")) return 0;
        EbeanServer database = Ebean.getServer("default");
        try (Transaction transaction = database.beginTransaction()) {
            database.createSqlQuery("SELECT pg_advisory_xact_lock(26092026)").findOne();
            boolean externalReference = database.createSqlQuery("SELECT EXISTS (SELECT 1 FROM cisvia_planning_task t JOIN cisvia_demo_record d ON d.entity_id=t.order_product_reference AND d.entity_table IN ('cisvia_order_product','cisvia_charge_order_product') WHERE NOT EXISTS (SELECT 1 FROM cisvia_demo_record own WHERE own.entity_table='cisvia_planning_task' AND own.entity_id=t.id)) OR EXISTS (SELECT 1 FROM cisvia_order_product p JOIN cisvia_demo_record d ON d.entity_table='cisvia_charge_order_product' AND position(cast(d.entity_id AS text) in p.matched_charge_order_product_id_csv)>0 WHERE NOT EXISTS (SELECT 1 FROM cisvia_demo_record own WHERE own.entity_table='cisvia_order_product' AND own.entity_id=p.id)) AS referenced").findOne().getBoolean("referenced");
            if (externalReference) throw new IllegalStateException("Demo cleanup blocked by references from non-demo records");
            int deleted = 0;
            for (String table : new String[]{"cisvia_planning_task_incidence", "cisvia_planning_task", "cisvia_planning",
                    "cisvia_charge_order_product", "cisvia_charge_order", "cisvia_order_product", "cisvia_order_client", "cisvia_order"}) {
                deleted += database.createSqlUpdate("DELETE FROM " + table + " WHERE id IN (SELECT entity_id FROM cisvia_demo_record WHERE entity_table=:table)")
                    .setParameter("table", table).execute();
            }
            transaction.commit();
            return deleted;
        }
    }
}
