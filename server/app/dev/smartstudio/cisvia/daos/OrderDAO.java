package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import io.ebean.Ebean;
import io.ebean.Query;
import io.ebean.RawSql;
import io.ebean.RawSqlBuilder;
import dev.smartstudio.cisvia.models.Bases;
import dev.smartstudio.cisvia.models.Order;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static io.ebean.Expr.eq;
import static io.ebean.Expr.le;

public class OrderDAO extends AXBaseDAO<Order> {
	@Override
	public Class<?> getEntityClass() {
		return Order.class;
	}

	public List<Order> findAssignable() {
		List<Order> modelList = (List<Order>) this.find.query().where().or().eq("status", Order.STATUS_NEW).eq("status", Order.STATUS_CONSTRUCTION).eq("status", Order.STATUS_PLANIFIED_NO_OC).eq("status", Order.STATUS_PLANIFIED_CONSTRUCTION)
				.findList();
		return modelList;
	}

	public List<Order> findAssignable(List<Bases> basesList) {
		ArrayList<String> baseIdsList = new ArrayList<String>();
		for (Bases base : basesList) {
			baseIdsList.add("'" + base.id + "'");
		}
		String sql = "SELECT id, fid, date, terminal_id, cae_id, status, notes, historified, created, " + "updated, date_FROM, date_to FROM cisvia_order WHERE id IN ( " + "  SELECT order_id FROM cisvia_order_client WHERE location_id IN ("
				+ "    SELECT cisvia_location_id" + "    FROM cisvia_location_cisvia_bases" + "    WHERE cisvia_bases_id IN (" + String.join(",", baseIdsList) + ")" + "  )" + ") AND (status = " + Order.STATUS_NEW + " OR status = " + Order.STATUS_CONSTRUCTION
				+ " OR status = " + Order.STATUS_PLANIFIED_NO_OC + " OR status = " + Order.STATUS_PLANIFIED_CONSTRUCTION + ");";
		RawSql rawSql = RawSqlBuilder.parse(sql).create();
		Query<Order> query = Ebean.getServer("default").find(Order.class);
		query.setRawSql(rawSql);
		List<Order> modelList = new ArrayList<Order>();
		modelList = query.findList();
		return modelList;
	}

	public List<Order> findSchedulable() {
		List<Order> modelList = (List<Order>) this.find.query().where().and().or(eq("status", Order.STATUS_NEW), eq("status", Order.STATUS_READY)).eq("historified", false).raw("id NOT IN (SELECT order_id FROM cisvia_planning WHERE historified = true OR status NOT IN (0, -1))").findList();
		return modelList;
	}

	public List<Order> findSchedulable(List<Bases> basesList) {
		ArrayList<String> baseIdsList = new ArrayList<String>();
		for (Bases base : basesList) {
			baseIdsList.add("'" + base.id + "'");
		}
		String sql = "SELECT id, fid, date, terminal_id, cae_id, status, notes, historified, created, " + "updated, date_FROM, date_to FROM cisvia_order WHERE id IN ( " + "  SELECT order_id FROM cisvia_order_client WHERE location_id IN ("
				+ "    SELECT cisvia_location_id" + "    FROM cisvia_location_cisvia_bases" + "    WHERE cisvia_bases_id IN (" + String.join(",", baseIdsList) + ")" + "  )" + ") AND historified = false AND (status = " + Order.STATUS_READY + " OR status = "
				+ Order.STATUS_NEW + ") AND id NOT IN (SELECT order_id FROM cisvia_planning WHERE historified = true OR status NOT IN (0, -1));";
		RawSql rawSql = RawSqlBuilder.parse(sql).create();
		Query<Order> query = Ebean.getServer("default").find(Order.class);
		query.setRawSql(rawSql);
		List<Order> modelList = new ArrayList<Order>();
		modelList = query.findList();
		return modelList;
	}

	public List<Order> findAllWithBases(List<Bases> basesList, boolean historified, long start, long end) {
		ArrayList<String> baseIdsList = new ArrayList<String>();
		for (Bases base : basesList) {
			baseIdsList.add("'" + base.id + "'");
		}
		String sql = "SELECT id, fid, date, terminal_id, cae_id, status, notes, historified, created, " + "updated, date_from, date_to FROM cisvia_order WHERE id IN ( " + "  SELECT order_id FROM cisvia_order_client WHERE location_id IN ("
				+ "    SELECT cisvia_location_id" + "    FROM cisvia_location_cisvia_bases" + "    WHERE cisvia_bases_id IN (" + String.join(",", baseIdsList) + ")" + "  )" + ") AND historified = " + historified;
		if (historified)
			sql = sql.concat(" AND date_from >= " + start + " AND date_from <= " + end);
		RawSql rawSql = RawSqlBuilder.parse(sql).create();
		Query<Order> query = Ebean.getServer("default").find(Order.class);
		query.setRawSql(rawSql);
		List<Order> modelList = new ArrayList<Order>();
		modelList = query.findList();
		return modelList;
	}

	public List<Order> findNoHistorified(long start, long end) {
		String sql = "SELECT id, fid, date, terminal_id, cae_id, status, notes, historified, created, " + "updated, date_from, date_to FROM cisvia_order WHERE historified = false AND " + "date_from >= " + start + " AND date_from <= " + end;
		RawSql rawSql = RawSqlBuilder.parse(sql).create();
		Query<Order> query = Ebean.getServer("default").find(Order.class);
		query.setRawSql(rawSql);
		List<Order> modelList = new ArrayList<Order>();
		modelList = query.findList();
		return modelList;
	}

	public List<Order> findHistorified(long start, long end) {
		List<Order> modelList = (List<Order>) this.find.query().where().and().eq("historified", true).ge("date_from", start).le("date_from", end).findList();
		return modelList;
	}

	public Order[] findHistoricizeCandidates(long date) {
		List<Order> modelList = (List<Order>) this.find.query().where().and().and(eq("status", Order.STATUS_COMPLETE), le("extract(epoch from updated)", date)).eq("historified", false).findList();
		return modelList.toArray(new Order[modelList.size()]);
	}

	public UUID dehistorizes(UUID id) throws ObjectNotFoundException {
		Order entity = (Order) this.find.byId(id);
		if (entity != null) {
			entity.setHistorified(false);
			update(entity);
			return id;
		} else {
			throw new ObjectNotFoundException(this.getEntityClass().getSimpleName(), String.valueOf(id));
		}
	}

	public List<Order> byRange(Long startDate, Long endDate) {
		List<Order> modelList = (List<Order>) this.find.query().where().and().gt("date", startDate).lt("date", endDate).findList();
		return modelList;
	}
}
