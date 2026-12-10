package dev.smartstudio.cisvia.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.RoleDAO;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import dev.smartstudio.cisvia.exceptions.ObjectAlreadyExistException;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.Permission;
import dev.smartstudio.cisvia.models.Role;

import java.util.UUID;

public class RoleService extends BaseService<RoleDAO, Role> {
	public RoleDAO dao;
	private PermissionService permissionService;
	private SequenceService sequenceService;

	public RoleService() {
		this.dao = new RoleDAO();
		this.permissionService = new PermissionService();
		this.sequenceService = new SequenceService();
	}

	@Override
	RoleDAO getDAO() {
		return this.dao;
	}

	public Role create(JsonNode body) throws ObjectAlreadyExistException, BadRequestException {
		Role role = new Role((ObjectNode) body);
		if (role.id == null)
			role.id = UUID.randomUUID();
		//Sets the friendly id
		try {
			role.fid = FriendlyIdService.next(Role.SEQ_PREFIX);
		} catch (Exception ex) {
			throw new BadRequestException(ex.getMessage());
		}
		try {
			this.dao.findById(role.id);
			throw new ObjectAlreadyExistException(String.valueOf(role.id));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		try {
			this.dao.findByType(role.type);
			throw new ObjectAlreadyExistException(String.valueOf(role.type));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		setUpPermissions(role);
		this.save(role);
		return role;
	}

	public Role update(JsonNode body) throws ObjectNotFoundException, BadRequestException {
		Role role = new Role((ObjectNode) body);
		if (role.id == null)
			throw new ObjectNotFoundException(String.valueOf(role.id));
		Role current = (Role) this.dao.findById(role.id);
		current.byRole(role);
		setUpPermissions(role);
		return (Role) this.update(current);
	}

	public UUID delete(UUID id) throws ObjectNotFoundException {
		Role role = (Role) this.findById(id);
		if (role != null) {
			return this.deleteById(id);
		}
		throw new ObjectNotFoundException(Role.class.getSimpleName(), String.valueOf(id));
	}

	private Role setUpPermissions(Role role) throws BadRequestException {
		Permission[] permissions = role.permissions.toArray(new Permission[role.permissions.size()]);
		role.permissions.clear();
		for (Permission permission : permissions) {
			if (permission.fid == null || permission.fid.equals("")) {
				//Sets the friendly id
				try {
					permission.fid = FriendlyIdService.next(Permission.SEQ_PREFIX);
				} catch (Exception e) {
					throw new BadRequestException(e.getMessage());
				}
			}
			role.permissions.add(permission);
		}
		return role;
	}
}
