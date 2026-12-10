package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.models.Provider;

public class ProviderDAO extends AXBaseDAO<Provider> {
	@Override
	public Class<?> getEntityClass() {
		return Provider.class;
	}
}
