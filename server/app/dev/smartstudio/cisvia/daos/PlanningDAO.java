package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import io.ebean.Ebean;
import io.ebean.Query;
import io.ebean.RawSql;
import io.ebean.RawSqlBuilder;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.Bases;
import dev.smartstudio.cisvia.models.Planning;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static io.ebean.Expr.eq;
import static io.ebean.Expr.le;

public class PlanningDAO extends BaseDAO<Planning> {
	@Override
	public Class<?> getEntityClass() {
		return Planning.class;
	}

	public BaseModel findWithOrderId(UUID id) throws ObjectNotFoundException {
		BaseModel model = (BaseModel) this.find.query().where().eq("order_id", id).findUnique();
		if (model != null) {
			return model;
		} else {
			throw new ObjectNotFoundException(getEntityClass().getSimpleName());
		}
	}

	public BaseModel[] findPlanningToApproveForUser(UUID userId) {
		List<BaseModel> modelList = (List<BaseModel>) this.find.query().where().and().eq("user_id", userId).eq("status", Planning.STATUS_SENT).findList();
		if (modelList != null) {
			return modelList.toArray(new BaseModel[modelList.size()]);
		} else {
			return new BaseModel[0]; // return an empty array
		}
	}

	public BaseModel[] findPlanningToExecuteForUser(UUID userId) {
		List<BaseModel> modelList = (List<BaseModel>) this.find.query().where().and().eq("user_id", userId).or(eq("status", Planning.STATUS_PROGRESS), eq("status", Planning.STATUS_ACCEPTED)).findList();
		if (modelList != null) {
			return modelList.toArray(new BaseModel[modelList.size()]);
		} else {
			return new BaseModel[0]; // return an empty array
		}
	}

	public List<Planning> findAllWithBases(List<Bases> basesList, boolean historified, long start, long end) {
		ArrayList<String> baseIdsList = new ArrayList<String>();
		for (Bases base : basesList) {
			baseIdsList.add("'" + base.id + "'");
		}
		String sql = "SELECT id, fid, user_id, order_id, notes, status, ts_start, ts_end, historified, " + "created, updated FROM cisvia_planning WHERE order_id IN (" + "  SELECT id FROM cisvia_order WHERE id IN ("
				+ "    SELECT order_id FROM cisvia_order_client WHERE location_id IN (" + "      SELECT cisvia_location_id" + "      FROM cisvia_location_cisvia_bases" + "      WHERE cisvia_bases_id IN (" + String.join(",", baseIdsList) + ")" + "    )" + "  )"
				+ ") AND historified = " + historified;
		if (historified)
			sql = sql.concat(" AND ts_start >= " + start + " AND ts_start <= " + end);
		RawSql rawSql = RawSqlBuilder.parse(sql).create();
		Query<Planning> query = Ebean.getServer("default").find(Planning.class);
		query.setRawSql(rawSql);
		List<Planning> modelList = new ArrayList<Planning>();
		modelList = query.findList();
		return modelList;
	}

	public List<Planning> findNoHistorified(long start, long end) {
		String sql = "SELECT id, fid, user_id, order_id, notes, status, ts_start, ts_end, historified, " + "created, updated FROM cisvia_planning WHERE historified = false " + "AND ts_start >= " + start + " AND ts_start <= " + end;
		RawSql rawSql = RawSqlBuilder.parse(sql).create();
		Query<Planning> query = Ebean.getServer("default").find(Planning.class);
		query.setRawSql(rawSql);
		List<Planning> modelList = new ArrayList<Planning>();
		modelList = query.findList();
		return modelList;
	}

	public List<BaseModel> findHistorified(long start, long end) {
		List<BaseModel> modelList = (List<BaseModel>) this.find.query().where().and().eq("historified", true).ge("ts_start", start).le("ts_start", end).findList();
		return modelList;
	}

	public BaseModel[] findHistoricizeCandidates(long date) {
		List<BaseModel> modelList = (List<BaseModel>) this.find.query().where().and().and(eq("status", Planning.STATUS_COMPLETED), le("extract(epoch from updated)", date)).eq("historified", false).findList();
		return modelList.toArray(new BaseModel[modelList.size()]);
	}

	public BaseModel[] findHistoricizeCandidatesForForcedHistorification(long date) {
		List<BaseModel> modelList = (List<BaseModel>) this.find.query().where().and().and(eq("status", Planning.STATUS_DONE), le("round(extract(epoch from updated))*1000", date)).eq("historified", false).findList();
		return modelList.toArray(new BaseModel[modelList.size()]);
	}

	public UUID dehistorizes(UUID id) throws ObjectNotFoundException {
		Planning entity = (Planning) this.find.byId(id);
		if (entity != null) {
			entity.setHistorified(false);
			update(entity);
			return id;
		} else {
			throw new ObjectNotFoundException(this.getEntityClass().getSimpleName(), String.valueOf(id));
		}
	}

	public List<BaseModel> findPriorizableForGroupAndDate(String groupName, long dateStart, long dateEnd) {
		List<BaseModel> modelList = (List<BaseModel>) this.find.query().where().and().eq("group_name", groupName).between("ts_start", dateStart, dateEnd).or().eq("status", Planning.STATUS_CONSTRUCTION).eq("status", Planning.STATUS_NEW)
				.eq("status", Planning.STATUS_SENT).orderBy("priority asc").findList();
		return modelList;
	}

	public List<BaseModel> findPriorizableForDriverAndDate(UUID driverId, long dateStart, long dateEnd) {
		List<BaseModel> modelList = (List<BaseModel>) this.find.query().where().and().eq("user_id", driverId).between("ts_start", dateStart, dateEnd).or().eq("status", Planning.STATUS_CONSTRUCTION).eq("status", Planning.STATUS_NEW)
				.eq("status", Planning.STATUS_SENT).orderBy("priority asc").findList();
		return modelList;
	}

	public List<BaseModel> findNotPriorizableForDriverAndDate(UUID driverId, long dateStart, long dateEnd) {
		List<BaseModel> modelList = (List<BaseModel>) this.find.query().where().and().eq("user_id", driverId).between("ts_start", dateStart, dateEnd).ne("status", Planning.STATUS_CONSTRUCTION).ne("status", Planning.STATUS_NEW)
				.ne("status", Planning.STATUS_SENT).orderBy("priority asc").findList();
		return modelList;
	}
}
