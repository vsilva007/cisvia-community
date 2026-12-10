package dev.smartstudio.cisvia.services;

import dev.smartstudio.cisvia.daos.ChargeOrderProductDAO;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.ChargeOrderProduct;

import java.util.UUID;

public class ChargeOrderProductService extends BaseService {
	public ChargeOrderProductDAO dao;

	public ChargeOrderProductService() {
		this.dao = new ChargeOrderProductDAO();
	}

	@Override
	ChargeOrderProductDAO getDAO() {
		return this.dao;
	}

	public ChargeOrderProduct[] findWithChargeOrderId(UUID id) throws ObjectNotFoundException {
		return this.getDAO().findWithOrderId(id);
	}
}
