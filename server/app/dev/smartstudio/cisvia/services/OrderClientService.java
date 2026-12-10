package dev.smartstudio.cisvia.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.OrderClientDAO;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import dev.smartstudio.cisvia.exceptions.ObjectAlreadyExistException;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.OrderClient;

import java.util.UUID;

public class OrderClientService extends BaseService {
	public OrderClientDAO dao;
	private SequenceService sequenceService;

	public OrderClientService() {
		this.dao = new OrderClientDAO();
		this.sequenceService = new SequenceService();
	}

	@Override
	OrderClientDAO getDAO() {
		return this.dao;
	}

	public OrderClient create(JsonNode body) throws ObjectAlreadyExistException, BadRequestException {
		OrderClient orderClient = new OrderClient((ObjectNode) body);
		if (orderClient.id == null)
			orderClient.id = UUID.randomUUID();
		//Sets the friendly id
		try {
			orderClient.fid = FriendlyIdService.next(OrderClient.SEQ_PREFIX);
		} catch (Exception ex) {
			throw new BadRequestException(ex.getMessage());
		}
		try {
			this.dao.findById(orderClient.id);
			throw new ObjectAlreadyExistException(String.valueOf(orderClient.id));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		this.save(orderClient);
		return orderClient;
	}

	public OrderClient update(JsonNode body) throws ObjectNotFoundException, BadRequestException {
		OrderClient orderClient = new OrderClient((ObjectNode) body);
		if (orderClient.id == null)
			throw new ObjectNotFoundException(String.valueOf(orderClient.id));
		OrderClient current = (OrderClient) this.dao.findById(orderClient.id);
		current.byOrderClient(orderClient);
		return (OrderClient) this.update(current);
	}

	public UUID delete(UUID id) throws ObjectNotFoundException {
		OrderClient orrderClient = (OrderClient) this.findById(id);
		if (orrderClient != null) {
			return this.deleteById(id);
		}
		throw new ObjectNotFoundException(OrderClient.class.getSimpleName(), String.valueOf(id));
	}

	public OrderClient[] getClientsForOrderId(UUID id) throws ObjectNotFoundException {
		return this.getDAO().getClientsForOrderId(id);
	}
}
