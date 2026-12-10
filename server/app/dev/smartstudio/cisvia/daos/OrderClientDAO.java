package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.OrderClient;

import java.util.List;
import java.util.UUID;

public class OrderClientDAO extends BaseDAO<OrderClient> {
	@Override
	public Class<?> getEntityClass() {
		return OrderClient.class;
	}

	public OrderClient[] getClientsForOrderId(UUID id) throws ObjectNotFoundException {
		List<OrderClient> modelList = (List<OrderClient>) this.find.query().where().eq("order_id", id).findList();
		if (modelList != null) {
			return modelList.toArray(new OrderClient[modelList.size()]);
		} else {
			throw new ObjectNotFoundException(getEntityClass().getSimpleName());
		}
	}
}
