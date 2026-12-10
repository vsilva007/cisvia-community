package dev.smartstudio.cisvia.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.TerminalDAO;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import dev.smartstudio.cisvia.exceptions.ObjectAlreadyExistException;
import dev.smartstudio.cisvia.exceptions.ObjectAssignedException;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.Location;
import dev.smartstudio.cisvia.models.Provider;
import dev.smartstudio.cisvia.models.Terminal;

import java.util.UUID;

public class TerminalService extends AXBaseService<TerminalDAO, Terminal> {
	public TerminalDAO dao;
	private SequenceService sequenceService;

	public TerminalService() {
		this.dao = new TerminalDAO();
		this.sequenceService = new SequenceService();
	}

	public TerminalService(boolean onlyDao) {
		this.dao = new TerminalDAO();
	}

	@Override
	TerminalDAO getDAO() {
		return this.dao;
	}

	public Terminal create(JsonNode body) throws ObjectAlreadyExistException, BadRequestException {
		Terminal terminal = new Terminal((ObjectNode) body);
		if (terminal.id == null)
			terminal.id = UUID.randomUUID();
		//Sets the friendly id
		try {
			terminal.fid = FriendlyIdService.next(Terminal.SEQ_PREFIX);
		} catch (Exception ex) {
			throw new BadRequestException(ex.getMessage());
		}
		try {
			this.dao.findById(terminal.id);
			throw new ObjectAlreadyExistException(String.valueOf(terminal.id));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		this.save(terminal);
		return terminal;
	}

	public Terminal update(JsonNode body) throws ObjectNotFoundException, BadRequestException {
		Terminal terminal = new Terminal((ObjectNode) body);
		if (terminal.id == null)
			throw new ObjectNotFoundException(String.valueOf(terminal.id));
		Terminal current = (Terminal) this.dao.findById(terminal.id);
		current.byTerminal(terminal);
		return (Terminal) this.update(current);
	}

	public UUID delete(UUID id) throws ObjectNotFoundException, ObjectAssignedException {
		Terminal terminal = (Terminal) this.findById(id);
		if (terminal == null)
			throw new ObjectNotFoundException(Terminal.class.getSimpleName(), String.valueOf(id));
		if (terminal.getProviders() != null && terminal.getProviders().size() > 0)
			throw new ObjectAssignedException(Location.class.getSimpleName(), String.valueOf(id), Provider.class.getSimpleName(), String.valueOf(terminal.getProviders().toArray(new Provider[terminal.getProviders().size()])[0].getId()));
		return this.deleteById(id);
	}

}
