package dev.smartstudio.cisvia.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.ProviderDAO;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import dev.smartstudio.cisvia.exceptions.ObjectAlreadyExistException;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.Provider;
import dev.smartstudio.cisvia.models.Terminal;
import play.libs.Json;

import java.util.UUID;

public class ProviderService extends AXBaseService<ProviderDAO, Provider> {
	public ProviderDAO dao;
	private TerminalService terminalService;
	private SequenceService sequenceService;

	public ProviderService() {
		this.dao = new ProviderDAO();
		this.terminalService = new TerminalService();
		this.sequenceService = new SequenceService();
	}

	public ProviderService(boolean onlyDao) {
		this.dao = new ProviderDAO();
	}

	@Override
	ProviderDAO getDAO() {
		return this.dao;
	}

	public Provider create(JsonNode body) throws ObjectAlreadyExistException, BadRequestException {
		Provider provider = new Provider((ObjectNode) body);
		if (provider.id == null)
			provider.id = UUID.randomUUID();
		//Sets the friendly id
		try {
			provider.fid = FriendlyIdService.next(Provider.SEQ_PREFIX);
		} catch (Exception ex) {
			throw new BadRequestException(ex.getMessage());
		}
		try {
			this.dao.findById(provider.id);
			throw new ObjectAlreadyExistException(String.valueOf(provider.id));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		setUpTerminals(provider);
		this.save(provider);
		return provider;
	}

	public Provider update(JsonNode body) throws ObjectNotFoundException, BadRequestException {
		Provider provider = new Provider((ObjectNode) body);
		if (provider.id == null)
			throw new ObjectNotFoundException(String.valueOf(provider.id));
		Provider current = (Provider) this.dao.findById(provider.id);
		current.byProvider(provider);
		createNewTerminals(provider);
		setUpTerminals(current);
		return (Provider) this.update(current);
	}

	public UUID delete(UUID id) throws ObjectNotFoundException {
		Provider provider = (Provider) this.findById(id);
		if (provider != null) {
			return this.deleteById(id);
		}
		throw new ObjectNotFoundException(Provider.class.getSimpleName(), String.valueOf(id));
	}

	private void createNewTerminals(Provider provider) {
		for (Terminal terminal : provider.getTerminals()) {
			try {
				Terminal t = terminalService.create(Json.toJson(terminal));
				terminal.id = t.id;
			} catch (Exception ex) {
				// nothing to do
			}
		}
	}

	private void setUpTerminals(Provider provider) throws BadRequestException {
		Terminal[] terminals = provider.terminals.toArray(new Terminal[provider.terminals.size()]);
		provider.terminals.clear();
		for (Terminal terminal : terminals) {
			try {
				if (terminal.id == null)
					terminal.id = UUID.randomUUID();
				Terminal t = (Terminal) this.terminalService.getDAO().findById(terminal.id);
				provider.terminals.add(t);
			} catch (ObjectNotFoundException ex) {
				if (terminal.fid == null) {
					//Sets the friendly id
					try {
						terminal.fid = FriendlyIdService.next(Terminal.SEQ_PREFIX);
					} catch (Exception e) {
						throw new BadRequestException(e.getMessage());
					}
				}
				provider.terminals.add(terminal);
			}
		}
	}
}
