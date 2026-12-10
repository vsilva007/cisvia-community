package dev.smartstudio.cisvia.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.LocationDAO;
import dev.smartstudio.cisvia.exceptions.*;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.Location;
import dev.smartstudio.cisvia.models.User;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

public class LocationService extends BaseService {
	public LocationDAO dao;
	private UserService userService;
	private SequenceService sequenceService;

	public LocationService() {
		this.dao = new LocationDAO();
		this.userService = new UserService(true);
		this.sequenceService = new SequenceService();
	}

	public LocationService(boolean onlyDao) {
		this.dao = new LocationDAO();
		this.userService = new UserService(true);
		this.sequenceService = new SequenceService();
	}

	@Override
	LocationDAO getDAO() {
		return this.dao;
	}

	public List<Location> findAll(UUID userId) throws ObjectNotFoundException {
		User user = (User) this.userService.findById(userId);
		List<Location> locationList = new ArrayList<>();
		if (user.getBasesList().size() > 0) {
			locationList = this.getDAO().findAllWithBases(user.getBasesList());
		} else {
			locationList = (List<Location>) (List<?>) this.getDAO().findAll();
		}
		locationList.sort(Comparator.comparing(Location::getCreated));
		return locationList;
	}

	public List<Location> findWithBaseId(UUID baseId) {
		List<Location> locationList = this.getDAO().findAllWithBaseId(String.valueOf(baseId));
		locationList.sort(Comparator.comparing(Location::getCreated));
		return locationList;
	}

	public Location create(JsonNode body) throws ObjectAlreadyExistException, BadRequestException {
		Location location = new Location((ObjectNode) body);
		if (location.id == null)
			location.id = UUID.randomUUID();
		//Sets the friendly id
		try {
			location.fid = FriendlyIdService.next(Location.SEQ_PREFIX);
		} catch (Exception ex) {
			throw new BadRequestException(ex.getMessage());
		}
		try {
			this.dao.findById(location.id);
			throw new ObjectAlreadyExistException(String.valueOf(location.id));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		this.save(location);
		return location;
	}

	public Location update(JsonNode body) throws ObjectNotFoundException, BadRequestException {
		Location location = new Location((ObjectNode) body);
		if (null == location.id)
			throw new ObjectNotFoundException(String.valueOf(location.id));
		Location current = (Location) this.dao.findById(location.id);
		current.byLocation(location);
		return (Location) this.update(current);
	}

	public UUID delete(UUID id) throws ObjectNotFoundException, ForeignKeyException {
		Location location = (Location) this.findById(id);
		if (location == null)
			throw new ObjectNotFoundException(Location.class.getSimpleName(), String.valueOf(id));
		//        if (location.getClient() != null)
		//            throw new ObjectAssignedException(Location.class.getSimpleName(), String.valueOf(id), Client.class.getSimpleName(), String.valueOf(location.getClient().getId()));
		try {
			return this.deleteById(id);
		} catch (io.ebean.DataIntegrityException ex) {
			ex.printStackTrace();
			throw new ForeignKeyException(ReturnError.FOREIGN_KEY_VIOLATION_DEL_LOC, Location.class.getSimpleName());
		}
	}
}
