package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.models.Terminal;

import java.util.List;

import static io.ebean.Expr.between;

public class TerminalDAO extends AXBaseDAO<Terminal> {
	@Override
	public Class<?> getEntityClass() {
		return Terminal.class;
	}

	public Terminal[] findByLocations(double lat1, double lat2, double long1, double long2) {
		List<Terminal> modelList = (List<Terminal>) this.find.query().where().and(between("latitude", lat1, lat2), between("longitude", long1, long2)).findList();
		if (modelList != null) {
			return modelList.toArray(new Terminal[modelList.size()]);
		} else {
			return null;
		}
	}
}
