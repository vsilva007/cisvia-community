package dev.smartstudio.cisvia.daos.data;

import dev.smartstudio.cisvia.daos.BaseDAO;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import io.ebean.Ebean;
import io.ebean.SqlRow;
import io.ebean.SqlUpdate;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.OrderProduct;
import dev.smartstudio.cisvia.models.data.Heptan;

import java.util.List;

public class HeptanDAO extends BaseDAO<Heptan> {
	@Override
	public Class<?> getEntityClass() {
		return Heptan.class;
	}

	public void deleteAll() {
		this.server.deleteAll(this.findAll());
	}

	public int countHeptanDataLoaded() {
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

	public boolean existByConditions(Heptan heptan) {
		List<BaseModel> modelList = (List<BaseModel>) this.find.query().where().and().ieq("matricula", heptan.getMatricula()).eq("fecha", heptan.getFecha()).eq("cod_cliente", heptan.getCodCliente()).eq("latitude", heptan.getLatitude())
				.eq("longitude", heptan.getLongitude()).findList();
		return modelList != null;
	}

	public long findLastTs() {
		String sql = "select max(fecha) as ts from cisvia_data_heptan";
		SqlRow result = Ebean.getServer("default").createSqlQuery(sql).findOne();
		return result.getLong("ts");
	}

	public int deleteOldData(long ts) {
		String sql = "delete from cisvia_data_heptan where fecha <= :fecha";
		SqlUpdate sqlUpdate = Ebean.getServer("default").createSqlUpdate(sql);
		sqlUpdate.setParameter("fecha", ts);
		return sqlUpdate.execute();
	}
}
