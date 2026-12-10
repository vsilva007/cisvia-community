package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.models.Permission;

public class PermissionDAO extends BaseDAO<Permission> {
	@Override
	public Class<?> getEntityClass() {
		return Permission.class;
	}
}
