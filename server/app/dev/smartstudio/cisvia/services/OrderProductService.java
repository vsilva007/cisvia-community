package dev.smartstudio.cisvia.services;

import dev.smartstudio.cisvia.daos.OrderProductDAO;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.BaseModel;

public class OrderProductService extends BaseService {
	public OrderProductDAO dao;

	public OrderProductService() {
		this.dao = new OrderProductDAO();
	}

	@Override
	OrderProductDAO getDAO() {
		return this.dao;
	}
}
