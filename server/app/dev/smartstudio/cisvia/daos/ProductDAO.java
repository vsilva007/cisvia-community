package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.models.Product;

public class ProductDAO extends AXBaseDAO<Product> {
	@Override
	public Class<?> getEntityClass() {
		return Product.class;
	}
}
