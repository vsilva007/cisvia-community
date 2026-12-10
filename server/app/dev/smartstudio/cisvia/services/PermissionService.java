package dev.smartstudio.cisvia.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.PermissionDAO;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import dev.smartstudio.cisvia.exceptions.ObjectAlreadyExistException;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.Permission;

import java.util.UUID;

public class PermissionService extends BaseService {
	public PermissionDAO dao;
	private SequenceService sequenceService;

	public PermissionService() {
		this.dao = new PermissionDAO();
		this.sequenceService = new SequenceService();
	}

	@Override
	PermissionDAO getDAO() {
		return this.dao;
	}

	public Permission create(JsonNode body) throws ObjectAlreadyExistException, BadRequestException {
		Permission permission = new Permission((ObjectNode) body);
		if (permission.id == null)
			permission.id = UUID.randomUUID();
		//Sets the friendly id
		try {
			permission.fid = FriendlyIdService.next(Permission.SEQ_PREFIX);
		} catch (Exception ex) {
			throw new BadRequestException(ex.getMessage());
		}
		try {
			this.dao.findById(permission.id);
			throw new ObjectAlreadyExistException(String.valueOf(permission.id));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		this.save(permission);
		return permission;
	}

	public UUID delete(UUID id) throws ObjectNotFoundException {
		Permission permission = (Permission) this.findById(id);
		if (permission != null) {
			return this.deleteById(id);
		}
		throw new ObjectNotFoundException(Permission.class.getSimpleName(), String.valueOf(id));
	}
}
