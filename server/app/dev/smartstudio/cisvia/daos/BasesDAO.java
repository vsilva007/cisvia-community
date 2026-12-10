package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.Bases;

import java.util.List;

import static io.ebean.Expr.between;

public class BasesDAO extends BaseDAO<Bases> {
	@Override
	public Class<?> getEntityClass() {
		return Bases.class;
	}

	public BaseModel[] findByLocations(double lat1, double lat2, double long1, double long2) {
		List<BaseModel> modelList = (List<BaseModel>) this.find.query().where().and(between("latitude", lat1, lat2), between("longitude", long1, long2)).findList();
		if (modelList != null) {
			return modelList.toArray(new BaseModel[modelList.size()]);
		} else {
			return null;
		}
	}
}
