package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.ChargeOrderProduct;

import java.util.List;
import java.util.UUID;

public class ChargeOrderProductDAO extends BaseDAO<ChargeOrderProduct> {
	@Override
	public Class<?> getEntityClass() {
		return ChargeOrderProduct.class;
	}

	public ChargeOrderProduct[] findWithOrderId(UUID id) throws ObjectNotFoundException {
		List<ChargeOrderProduct> modelList = (List<ChargeOrderProduct>) this.find.query().where().eq("charge_order_id", id).findList();
		if (modelList != null) {
			return modelList.toArray(new ChargeOrderProduct[modelList.size()]);
		} else {
			throw new ObjectNotFoundException(getEntityClass().getSimpleName());
		}
	}
}
