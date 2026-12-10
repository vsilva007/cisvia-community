package dev.smartstudio.cisvia.daos.data;

import dev.smartstudio.cisvia.daos.BaseDAO;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import io.ebean.Ebean;
import io.ebean.ExpressionList;
import io.ebean.SqlRow;
import io.ebean.SqlUpdate;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.data.Veosat;
import dev.smartstudio.cisvia.pojos.Vehicle;

import java.util.ArrayList;
import java.util.List;

public class VeosatDAO extends BaseDAO<Veosat> {
	@Override
	public Class<?> getEntityClass() {
		return Veosat.class;
	}

	public void deleteAll() {
		this.server.deleteAll(this.findAll());
	}

	public int countVeosatDataLoaded() {
		return this.find.query().findCount();
	}

	public BaseModel findFirstRow() throws ObjectNotFoundException {
		BaseModel model = (BaseModel) this.find.query().setMaxRows(1).findUnique();
		if (model != null) {
			return model;
		} else {
			throw new ObjectNotFoundException(getEntityClass().getSimpleName());
		}
	}

	public Vehicle[] findAllGroupByMatricula() throws ObjectNotFoundException {
		String sql = "select matricula from cisvia_data_veosat group by matricula";
		List<SqlRow> sqlRows = Ebean.createSqlQuery(sql).findList();
		List<Vehicle> vehicles = new ArrayList<>();
		for (SqlRow row : sqlRows)
			vehicles.add(new Vehicle(row.getString("matricula")));
		if (vehicles != null) {
			return vehicles.toArray(new Vehicle[vehicles.size()]);
		} else {
			throw new ObjectNotFoundException(getEntityClass().getSimpleName());
		}
	}

	public BaseModel[] findVeosatTop50() throws ObjectNotFoundException {
		List<BaseModel> modelList = (List<BaseModel>) this.find.query().where().and().gt("ts_processed", 0).orderBy("fecha desc").setMaxRows(50).findList();
		if (modelList != null) {
			return modelList.toArray(new BaseModel[modelList.size()]);
		} else {
			throw new ObjectNotFoundException(getEntityClass().getSimpleName());
		}
	}

	public BaseModel[] findFilteredVeosat(String[] vehicles, long dateStart, long dateEnd) throws ObjectNotFoundException {
		ExpressionList query = this.find.query().where().and().between("fecha", dateStart, dateEnd).gt("ts_processed", 0);
		query = query.or();
		for (String vehicle : vehicles)
			query.eq("matricula", vehicle);
		query.setOrderBy("fecha desc");
		List<BaseModel> modelList = query.findList();
		if (modelList != null) {
			return modelList.toArray(new BaseModel[modelList.size()]);
		} else {
			throw new ObjectNotFoundException(getEntityClass().getSimpleName());
		}
	}

	public long findLastTs() {
		String sql = "select max(fecha) as ts from cisvia_data_veosat";
		SqlRow result = Ebean.getServer("default").createSqlQuery(sql).findOne();
		return result.getLong("ts");
	}

	public int deleteOldData(long ts) {
		String sql = "delete from cisvia_data_veosat where fecha <= :fecha";
		SqlUpdate sqlUpdate = Ebean.getServer("default").createSqlUpdate(sql);
		sqlUpdate.setParameter("fecha", ts);
		return sqlUpdate.execute();
	}
}
