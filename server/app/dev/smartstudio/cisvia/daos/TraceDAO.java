package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import io.ebean.ExpressionList;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.Trace;

import java.util.List;

public class TraceDAO extends BaseDAO<Trace> {
	@Override
	public Class<?> getEntityClass() {
		return Trace.class;
	}

	public BaseModel[] findVeosatTop50() throws ObjectNotFoundException {
		List<BaseModel> modelList = (List<BaseModel>) this.find.query().orderBy("timestamp desc").setMaxRows(50).findList();
		if (modelList != null) {
			return modelList.toArray(new BaseModel[modelList.size()]);
		} else {
			throw new ObjectNotFoundException(getEntityClass().getSimpleName());
		}
	}

	public BaseModel[] findFiltered(long dateStart, long dateEnd) throws ObjectNotFoundException {
		ExpressionList query = this.find.query().where().between("timestamp", dateStart, dateEnd);
		query.setOrderBy("timestamp desc");
		List<BaseModel> modelList = query.findList();
		if (modelList != null) {
			return modelList.toArray(new BaseModel[modelList.size()]);
		} else {
			throw new ObjectNotFoundException(getEntityClass().getSimpleName());
		}
	}
}
