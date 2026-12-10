package dev.smartstudio.cisvia.daos.data;

import dev.smartstudio.cisvia.daos.BaseDAO;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import io.ebean.Ebean;
import io.ebean.SqlRow;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.data.Summary;

import java.util.ArrayList;
import java.util.List;

public class SummaryDAO extends BaseDAO<Summary> {
	@Override
	public Class<?> getEntityClass() {
		return Summary.class;
	}

	public void deleteAll() {
		this.server.deleteAll(this.findAll());
	}

	public BaseModel[] findSummaryByDate(long date) throws ObjectNotFoundException {
		List<BaseModel> modelList = (List<BaseModel>) this.find.query().where().eq("date", date).findList();
		if (modelList != null) {
			return modelList.toArray(new BaseModel[modelList.size()]);
		} else {
			throw new ObjectNotFoundException(getEntityClass().getSimpleName());
		}
	}

	public Long[] findSummaryGroupByDate() {
		String sql = "select date from cisvia_data_summary group by date";
		List<SqlRow> sqlRows = Ebean.getServer("default").createSqlQuery(sql).findList();
		List<Long> dates = new ArrayList<Long>();
		for (SqlRow row : sqlRows)
			dates.add(row.getLong("date"));
		return dates.toArray(new Long[dates.size()]);
	}
}
