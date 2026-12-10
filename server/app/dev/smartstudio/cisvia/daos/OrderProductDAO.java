package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.models.OrderProduct;

public class OrderProductDAO extends BaseDAO<OrderProduct> {
	@Override
	public Class<?> getEntityClass() {
		return OrderProduct.class;
	}
}
