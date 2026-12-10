package dev.smartstudio.cisvia.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.ClientDAO;
import dev.smartstudio.cisvia.exceptions.*;
import dev.smartstudio.cisvia.models.Client;
import dev.smartstudio.cisvia.models.Location;
import dev.smartstudio.cisvia.models.User;
import play.Logger;
import play.libs.Json;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

public class ClientService extends AXBaseService<ClientDAO, Client> {
	public ClientDAO dao;
	private LocationService locationService;
	private UserService userService;
	private SequenceService sequenceService;

	public ClientService() {
		this.dao = new ClientDAO();
		this.locationService = new LocationService(true);
		this.userService = new UserService(true);
		this.sequenceService = new SequenceService();
	}

	public ClientService(boolean onlyDao) {
		this.dao = new ClientDAO();
	}

	@Override
	ClientDAO getDAO() {
		return this.dao;
	}

	public List<Client> findAll(UUID userId) throws ObjectNotFoundException {
		User user = this.userService.findById(userId);
		List<Client> clientList = new ArrayList<>();
		if (user.getBasesList().size() > 0) {
			clientList = this.getDAO().findAllWithBases(user.getBasesList());
		} else {
			clientList = this.getDAO().findAll();
		}
		clientList.sort(Comparator.comparing(Client::getCreated));
		return clientList;
	}

	public List<Client> findWithBaseId(UUID baseId) {
		List<Client> clientList = this.getDAO().findAllWithBaseId(String.valueOf(baseId));
		clientList.sort(Comparator.comparing(Client::getCreated));
		return clientList;
	}

	public Client create(JsonNode body) throws ObjectAlreadyExistException, BadRequestException, CifAlreadyExistException, ClientCodeAlreadyExistException {
		Client client = new Client((ObjectNode) body);
		if (client.id == null)
			client.id = UUID.randomUUID();
		if (this.clientWithCifExist(client.getId(), client.getCif()))
			throw new CifAlreadyExistException(client.getCif());
		if (this.clientWithCode(client.getId(), client.getClientCode()))
			throw new ClientCodeAlreadyExistException(client.getCif());
		//Sets the friendly id
		try {
			client.fid = FriendlyIdService.next(Client.SEQ_PREFIX);
		} catch (Exception ex) {
			throw new BadRequestException(ex.getMessage());
		}
		try {
			this.dao.findById(client.id);
			throw new ObjectAlreadyExistException(String.valueOf(client.id));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		setUpLocations(client);
		this.save(client);
		return client;
	}

	public Client update(JsonNode body) throws ObjectNotFoundException, BadRequestException, ForeignKeyException, CifAlreadyExistException, ClientCodeAlreadyExistException {
		Client client = new Client((ObjectNode) body);
		if (client.id == null)
			throw new ObjectNotFoundException(String.valueOf(client.id));
		Client current = this.dao.findById(client.id);
		current.byClient(client);
		if (this.clientWithCifExist(client.getId(), client.getCif()))
			throw new CifAlreadyExistException(client.getCif());
		if (this.clientWithCode(client.getId(), client.getClientCode()))
			throw new ClientCodeAlreadyExistException(client.getCif());
		createNewLocations(current);
		setUpLocations(current);
		try {
			return this.update(current);
		} catch (io.ebean.DataIntegrityException ex) {
			ex.printStackTrace();
			throw new ForeignKeyException(ReturnError.FOREIGN_KEY_VIOLATION_UPD_CLI, Location.class.getSimpleName());
		}
	}

	public boolean validCif(String id, String cif) throws CifAlreadyExistException {
		UUID uuid;
		try {
			uuid = UUID.fromString(id);
		} catch (Exception ex) {
			uuid = UUID.randomUUID();
		}
		try {
			Client client = findById(uuid);
			uuid = client.getId();
		} catch (ObjectNotFoundException e) {
			// do nothing
		}
		if (this.clientWithCifExist(uuid, cif))
			throw new CifAlreadyExistException(cif);
		return true;
	}

	private boolean clientWithCifExist(UUID id, String cif) {
		Client client = (Client) getDAO().findByCIF(id, cif);
		return client != null;
	}

	private boolean clientWithCode(UUID id, String code) {
		Client client = (Client) getDAO().findByClientCode(id, code);
		return client != null;
	}

	public String delete(String id) throws ObjectNotFoundException {
		Client client = (Client) dao.findByClientCode(id);
		if (client != null) {
			return dao.deleteEntity(client);
		}
		throw new ObjectNotFoundException(Client.class.getSimpleName(), String.valueOf(id));
	}

	private void createNewLocations(Client client) {
		for (Location location : client.getLocations()) {
			try {
				Location t = locationService.create(Json.toJson(location));
				location.id = t.id;
			} catch (Exception ex) {
				Logger.error(ex.getMessage());
				// nothing to do
			}
		}
	}

	private Client setUpLocations(Client client) throws BadRequestException {
		Location[] locations = client.locations.toArray(new Location[client.locations.size()]);
		client.locations.clear();
		for (Location location : locations) {
			try {
				if (location.id == null)
					location.id = UUID.randomUUID();
				Location l = this.locationService.getDAO().findById(location.id);
				l.setClient(client);
				client.locations.add(l);
			} catch (ObjectNotFoundException ex) {
				if (location.fid == null) {
					//Sets the friendly id
					try {
						location.fid = FriendlyIdService.next(Location.SEQ_PREFIX);
					} catch (Exception e) {
						throw new BadRequestException(e.getMessage());
					}
				}
				client.locations.add(location);
			}
		}
		return client;
	}
}
