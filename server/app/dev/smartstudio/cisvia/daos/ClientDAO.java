package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import io.ebean.Ebean;
import io.ebean.Query;
import io.ebean.RawSql;
import io.ebean.RawSqlBuilder;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.Bases;
import dev.smartstudio.cisvia.models.Client;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class ClientDAO extends AXBaseDAO<Client> {
	@Override
	public Class<?> getEntityClass() {
		return Client.class;
	}

	public BaseModel findByClientCode(String clientCode) throws ObjectNotFoundException {
		BaseModel model = (BaseModel) this.find.query().where().and().eq("clientCode", clientCode).findUnique();
		if (model != null) {
			return model;
		} else {
			throw new ObjectNotFoundException(getEntityClass().getSimpleName());
		}
	}

	public BaseModel findByClientCode(UUID id, String clientCode) {
		BaseModel model = (BaseModel) this.find.query().where().and().eq("clientCode", clientCode).ne("id", id).findUnique();
		return model;
	}

	public BaseModel findByCIF(UUID id, String cif) {
		BaseModel model = (BaseModel) this.find.query().where().and().eq("cif", cif).ne("id", id).findUnique();
		return model;
	}

	public String deleteEntity(BaseModel entity) throws ObjectNotFoundException {
		if (entity != null) {
			this.server.delete(entity);
			return ((Client) entity).getClientCode();
		} else {
			throw new ObjectNotFoundException(this.getEntityClass().getSimpleName(), ((Client) entity).getClientCode());
		}
	}

	public List<Client> findAllWithBases(List<Bases> basesList) {
		ArrayList<String> baseIdsList = new ArrayList<String>();
		for (Bases base : basesList) {
			baseIdsList.add("'" + base.id + "'");
		}
		String sql = "SELECT id, fid, name, type, client_code, cif, created, updated FROM cisvia_client WHERE id IN (" + "  SELECT client_id FROM cisvia_location WHERE id IN (" + "    SELECT cisvia_location_id" + "    FROM cisvia_location_cisvia_bases"
				+ "    WHERE cisvia_bases_id IN (" + String.join(",", baseIdsList) + ")" + "  )" + ");";
		RawSql rawSql = RawSqlBuilder.parse(sql).create();
		Query<Client> query = Ebean.getServer("default").find(Client.class);
		query.setRawSql(rawSql);
		List<Client> modelList = new ArrayList<Client>();
		modelList = query.findList();
		return modelList;
	}

	public List<Client> findAllWithBaseId(String baseId) {
		String sql = "SELECT id, fid, name, type, client_code, cif, created, updated FROM cisvia_client WHERE id IN (" + "  SELECT client_id FROM cisvia_location WHERE id IN (" + "    SELECT cisvia_location_id" + "    FROM cisvia_location_cisvia_bases"
				+ "    WHERE cisvia_bases_id = '" + baseId + "'" + "  )" + ");";
		RawSql rawSql = RawSqlBuilder.parse(sql).create();
		Query<Client> query = Ebean.getServer("default").find(Client.class);
		query.setRawSql(rawSql);
		List<Client> modelList = new ArrayList<Client>();
		modelList = query.findList();
		return modelList;
	}
}
