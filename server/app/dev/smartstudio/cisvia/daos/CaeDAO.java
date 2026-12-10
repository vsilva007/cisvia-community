package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.models.Cae;

public class CaeDAO extends AXBaseDAO<Cae> {
	@Override
	public Class<?> getEntityClass() {
		return Cae.class;
	}
}
