package dev.smartstudio.cisvia.daos;

import io.ebean.Ebean;
import io.ebean.Query;
import io.ebean.RawSql;
import io.ebean.RawSqlBuilder;
import dev.smartstudio.cisvia.models.Bases;
import dev.smartstudio.cisvia.models.Location;

import java.util.ArrayList;
import java.util.List;

public class LocationDAO extends BaseDAO<Location> {
	@Override
	public Class<?> getEntityClass() {
		return Location.class;
	}

	public List<Location> findAllWithBases(List<Bases> basesList) {
		ArrayList<String> baseIdsList = new ArrayList<String>();
		for (Bases base : basesList) {
			baseIdsList.add("'" + base.id + "'");
		}
		String sql = "SELECT id, fid, name, address, latitude, longitude, contact_name, contact_phone, " + "hose_type, connection_type, notes, client_id, created, updated FROM cisvia_location WHERE id IN (" + "  SELECT cisvia_location_id"
				+ "  FROM cisvia_location_cisvia_bases" + "  WHERE cisvia_bases_id IN (" + String.join(",", baseIdsList) + ")" + ");";
		RawSql rawSql = RawSqlBuilder.parse(sql).create();
		Query<Location> query = Ebean.getServer("default").find(Location.class);
		query.setRawSql(rawSql);
		List<Location> modelList = new ArrayList<Location>();
		modelList = query.findList();
		return modelList;
	}

	public List<Location> findAllWithBaseId(String baseId) {
		String sql = "SELECT id, fid, name, address, latitude, longitude, contact_name, contact_phone, " + "hose_type, connection_type, notes, client_id, created, updated FROM cisvia_location WHERE id IN (" + "  SELECT cisvia_location_id"
				+ "  FROM cisvia_location_cisvia_bases" + "  WHERE cisvia_bases_id = '" + baseId + "'" + ");";
		RawSql rawSql = RawSqlBuilder.parse(sql).create();
		Query<Location> query = Ebean.getServer("default").find(Location.class);
		query.setRawSql(rawSql);
		List<Location> modelList = new ArrayList<Location>();
		modelList = query.findList();
		return modelList;
	}
}
