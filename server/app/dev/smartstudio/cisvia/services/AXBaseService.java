package dev.smartstudio.cisvia.services;

import dev.smartstudio.cisvia.daos.AXBaseDAO;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.AXBaseModel;

public abstract class AXBaseService<D extends AXBaseDAO<E>, E extends AXBaseModel> extends BaseService<D, E> {
	public E findByUUID(String uuid) throws ObjectNotFoundException {
		return this.getDAO().findByUUID(uuid);
	}

	public String deleteByUUID(String uuid) throws ObjectNotFoundException {
		return this.getDAO().deleteByUUID(uuid);
	}
}
