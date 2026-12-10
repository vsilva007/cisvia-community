package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import io.ebean.*;
import dev.smartstudio.cisvia.models.User;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class UserDAO extends BaseDAO<User> {
	@Override
	public Class<?> getEntityClass() {
		return User.class;
	}

	public User findActiveByLogin(String login) throws ObjectNotFoundException {
		User model = (User) this.find.query().where().and().eq("login", login).and().eq("active", Boolean.TRUE).findUnique();
		if (model != null) {
			return model;
		} else {
			throw new ObjectNotFoundException(getEntityClass().getSimpleName(), "AUTH_REQUIRED");
		}
	}

	public void deleteBasesForUserId(UUID id) {
		SqlUpdate sqlUpdate = Ebean.getServer("default").createSqlUpdate("DELETE FROM cisvia_user_cisvia_bases WHERE cisvia_user_id = '" + id + "';");
		sqlUpdate.execute();
	}

	public List<User> findAllWithBaseId(String baseId) {
		String sql = "SELECT id, fid, name, surname, login, photo, role_id, created, updated, last_login, login_count FROM cisvia_user WHERE id IN (SELECT cisvia_user_id FROM cisvia_user_cisvia_bases WHERE cisvia_bases_id = '" + baseId + "');";
		RawSql rawSql = RawSqlBuilder.parse(sql).create();
		Query<User> query = Ebean.getServer("default").find(User.class);
		query.setRawSql(rawSql);
		List<User> modelList = new ArrayList<User>();
		modelList = query.findList();
		return modelList;
	}
}
