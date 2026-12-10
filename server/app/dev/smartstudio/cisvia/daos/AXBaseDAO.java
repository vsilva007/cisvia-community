package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.AXBaseModel;

@SuppressWarnings("unchecked")
abstract public class AXBaseDAO<E extends AXBaseModel> extends BaseDAO<E> {
	public String deleteByUUID(String uuid) throws ObjectNotFoundException {
		E entity = (E) this.find.query().where().and().eq("uuid", uuid).findOne();
		if (entity != null) {
			server.delete(entity);
			return uuid;
		} else {
			throw new ObjectNotFoundException(this.getEntityClass().getSimpleName(), uuid);
		}
	}

	public E findByUUID(String uuid) throws ObjectNotFoundException {
		E entity = (E) this.find.query().where().and().eq("uuid", uuid).findOne();
		if (null == entity) {
			throw new ObjectNotFoundException(this.getEntityClass().getSimpleName(), String.valueOf(uuid));
		}
		return entity;
	}
}
