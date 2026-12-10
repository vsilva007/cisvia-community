package dev.smartstudio.cisvia.daos;

import io.ebean.Ebean;
import io.ebean.Query;
import io.ebean.RawSql;
import io.ebean.RawSqlBuilder;
import io.ebean.SqlRow;
import dev.smartstudio.cisvia.models.*;
import org.jetbrains.annotations.NotNull;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;

public class DashboardDAO extends BaseDAO {
	@Override
	public Class<?> getEntityClass() {
		return null;
	}

	public DateAggregate[] findOrdersCreatedByDay() {
		String sql = "SELECT date_trunc('day', created) AS date, count(1) AS count FROM cisvia_order WHERE created >= now() - interval '30 days' GROUP BY 1 ORDER BY 1";
		return getDateAggregates(sql);
	}

	public DateAggregate[] findOrdersCompletedByDay() {
		String sql = "SELECT date_trunc('day', updated) AS date, count(1) AS count FROM cisvia_order WHERE updated >= now() - interval '30 days' AND status = " + Order.STATUS_COMPLETE + " GROUP BY 1 ORDER BY 1";
		return getDateAggregates(sql);
	}

	public DateAggregate[] findChargeOrdersCreatedByDay() {
		String sql = "SELECT date_trunc('day', created) AS date, count(1) AS count FROM cisvia_charge_order WHERE created >= now() - interval '30 days' GROUP BY 1 ORDER BY 1";
		return getDateAggregates(sql);
	}

	public DateAggregate[] findChargeOrdersCompletedByDay() {
		String sql = "SELECT date_trunc('day', updated) AS date, count(1) AS count FROM cisvia_charge_order WHERE updated >= now() - interval '30 days' AND status = " + ChargeOrder.STATUS_COMPLETE + " GROUP BY 1 ORDER BY 1";
		return getDateAggregates(sql);
	}

	public DateAggregate[] findPlanningsCreatedByDay() {
		String sql = "SELECT date_trunc('day', created) AS date, count(1) AS count FROM cisvia_planning WHERE created >= now() - interval '30 days' GROUP BY 1 ORDER BY 1";
		return getDateAggregates(sql);
	}

	public DateAggregate[] findPlanningsCompletedByDay() {
		String sql = "SELECT date_trunc('day', updated) AS date, count(1) AS count FROM cisvia_planning WHERE updated >= now() - interval '30 days' AND status = " + Planning.STATUS_COMPLETED + " GROUP BY 1 ORDER BY 1";
		return getDateAggregates(sql);
	}

	public DateAggregate[] findPlanningsIncidenceByDay() {
		String sql = "SELECT date_trunc('day', updated) AS date, count(1) AS count FROM cisvia_planning WHERE updated >= now() - interval '30 days' AND status = " + Planning.STATUS_INCIDENCE + " GROUP BY 1 ORDER BY 1";
		return getDateAggregates(sql);
	}

	public StatusAggregate[] findOrderByStatus() {
		String sql = "SELECT status, count(status) AS count FROM cisvia_order WHERE created >= now() - interval '30 days' GROUP BY status ORDER BY status";
		return getStatusAggregates(sql);
	}

	public StatusAggregate[] findChargeOrderByStatus() {
		String sql = "SELECT status, count(status) AS count FROM cisvia_charge_order WHERE created >= now() - interval '30 days' GROUP BY status ORDER BY status";
		return getStatusAggregates(sql);
	}

	public StatusAggregate[] findPlanningByStatus() {
		String sql = "SELECT status, count(status) AS count FROM cisvia_planning WHERE created >= now() - interval '30 days' GROUP BY status ORDER BY status";
		return getStatusAggregates(sql);
	}

	public Map<String, Object> findBusinessInsights() {
		Map<String, Object> result = new LinkedHashMap<>();
		SqlRow totals = Ebean.getServer("default").createSqlQuery(
			"SELECT (SELECT count(*) FROM cisvia_order WHERE created >= now() - interval '30 days') orders, " +
			"(SELECT count(*) FROM cisvia_charge_order WHERE created >= now() - interval '30 days') charge_orders, " +
			"(SELECT count(*) FROM cisvia_planning WHERE created >= now() - interval '30 days') plannings, " +
			"(SELECT count(*) FROM cisvia_planning WHERE created >= now() - interval '30 days' AND status = 5) completed_plannings, " +
			"(SELECT count(*) FROM cisvia_planning_task_incidence WHERE created >= now() - interval '30 days') incidences").findOne();
		result.put("orders", totals.getLong("orders"));
		result.put("chargeOrders", totals.getLong("charge_orders"));
		result.put("plannings", totals.getLong("plannings"));
		result.put("completedPlannings", totals.getLong("completed_plannings"));
		result.put("incidences", totals.getLong("incidences"));
		result.put("products", rows("SELECT p.name AS result_label, round(sum(op.quantity)::numeric, 0) AS result_value FROM cisvia_order_product op JOIN cisvia_product p ON p.id = op.product_id JOIN cisvia_order_client oc ON oc.id = op.order_client_id JOIN cisvia_order o ON o.id = oc.order_id WHERE o.created >= now() - interval '30 days' GROUP BY p.name ORDER BY result_value DESC LIMIT 6"));
		result.put("terminals", rows("SELECT t.name AS result_label, count(*) AS result_value FROM cisvia_order o JOIN cisvia_terminal t ON t.id = o.terminal_id WHERE o.created >= now() - interval '30 days' GROUP BY t.name ORDER BY result_value DESC LIMIT 6"));
		result.put("drivers", rows("SELECT concat(u.name, ' ', u.surname) AS result_label, count(*) AS result_value FROM cisvia_planning p JOIN cisvia_user u ON u.id = p.user_id WHERE p.created >= now() - interval '30 days' GROUP BY u.id, u.name, u.surname ORDER BY result_value DESC LIMIT 6"));
		return result;
	}

	public Map<String, Object> findTechnicalInsights() {
		Map<String, Object> result = new LinkedHashMap<>();
		SqlRow connections = Ebean.getServer("default").createSqlQuery("SELECT count(*) total, count(*) FILTER (WHERE state = 'active') active FROM pg_stat_activity WHERE datname = current_database()").findOne();
		result.put("connections", connections.getLong("total"));
		result.put("activeConnections", connections.getLong("active"));
		result.put("recentAccesses", rows("SELECT concat(name, ' ', surname) AS result_label, login AS result_detail, last_login AS result_value FROM cisvia_user WHERE last_login > 0 ORDER BY last_login DESC LIMIT 8"));
		result.put("recentTraces", server.createSqlQuery("SELECT display_name AS label, action AS detail, entities, occurred_at AS value FROM cisvia_activity_log WHERE entity_type <> 'Dashboard' ORDER BY occurred_at DESC, id DESC LIMIT 10").findList());
		long cutoff = System.currentTimeMillis() - 120000L;
		result.put("activeWebUsers", server.createSqlQuery("SELECT count(DISTINCT p.user_id) total FROM cisvia_web_presence p JOIN cisvia_user u ON u.id = p.user_id WHERE u.active = true AND p.last_seen >= :cutoff").setParameter("cutoff", cutoff).findOne().getLong("total"));
		result.put("webUsers", server.createSqlQuery("SELECT coalesce(nullif(trim(concat_ws(' ', u.name, u.surname)), ''), 'UNATTRIBUTED') AS label, max(p.last_seen) AS value FROM cisvia_web_presence p JOIN cisvia_user u ON u.id = p.user_id WHERE u.active = true AND p.last_seen >= :cutoff GROUP BY u.id, u.name, u.surname ORDER BY value DESC LIMIT 10").setParameter("cutoff", cutoff).findList());
		return result;
	}

	private List<Map<String, Object>> rows(String sql) {
		List<Map<String, Object>> result = new ArrayList<>();
		for (SqlRow row : Ebean.getServer("default").createSqlQuery(sql).findList()) {
			Map<String, Object> item = new LinkedHashMap<>();
			item.put("label", row.getString("result_label"));
			if (row.get("result_detail") != null) item.put("detail", row.getString("result_detail"));
			item.put("value", row.get("result_value"));
			result.add(item);
		}
		return result;
	}

	@NotNull
	private StatusAggregate[] getStatusAggregates(String sql) {
		RawSql rawSql = RawSqlBuilder.parse(sql).columnMapping("status", "status").columnMapping("count", "count").create();
		Query<StatusAggregate> query = Ebean.getServer("default").find(StatusAggregate.class);
		query.setRawSql(rawSql);
		List<StatusAggregate> modelList = new ArrayList<>();
		modelList = query.findList();
		return modelList.toArray(new StatusAggregate[modelList.size()]);
	}

	@NotNull
	private DateAggregate[] getDateAggregates(String sql) {
		RawSql rawSql = RawSqlBuilder.parse(sql).columnMapping("date", "date").columnMapping("count", "count").create();
		Query<DateAggregate> query = Ebean.getServer("default").find(DateAggregate.class);
		query.setRawSql(rawSql);
		List<DateAggregate> modelList = new ArrayList<>();
		modelList = query.findList();
		return modelList.toArray(new DateAggregate[modelList.size()]);
	}
}
