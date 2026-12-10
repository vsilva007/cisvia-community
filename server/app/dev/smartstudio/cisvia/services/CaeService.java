package dev.smartstudio.cisvia.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.CaeDAO;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import dev.smartstudio.cisvia.exceptions.ObjectAlreadyExistException;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.Cae;
import play.Logger;

import java.util.UUID;

public class CaeService extends AXBaseService<CaeDAO, Cae> {
	public CaeDAO dao;
	private SequenceService sequenceService;

	public CaeService() {
		this.dao = new CaeDAO();
		this.sequenceService = new SequenceService();
	}

	@Override
	CaeDAO getDAO() {
		return this.dao;
	}

	public Cae create(JsonNode body) throws ObjectAlreadyExistException, BadRequestException {
		Cae cae = new Cae((ObjectNode) body);
		if (cae.id == null)
			cae.id = UUID.randomUUID();
		this.validateRelatedEntities(cae);
		//Sets the friendly id
		try {
			cae.fid = FriendlyIdService.next(Cae.SEQ_PREFIX);
		} catch (Exception ex) {
			throw new BadRequestException(ex.getMessage());
		}
		// Check if cae already exists
		try {
			this.dao.findById(cae.id);
			throw new ObjectAlreadyExistException(String.valueOf(cae.id));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		this.save(cae);
		return cae;
	}

	public Cae update(JsonNode body) throws ObjectNotFoundException, BadRequestException {
		Cae cae = new Cae((ObjectNode) body);
		if (cae.id == null)
			throw new ObjectNotFoundException(String.valueOf(cae.id));
		this.validateRelatedEntities(cae);
		Cae current = (Cae) this.dao.findById(cae.id);
		current.byCae(cae);
		return (Cae) this.update(current);
	}

	public UUID delete(UUID id) throws ObjectNotFoundException {
		Cae cae = (Cae) this.findById(id);
		if (cae != null) {
			return this.deleteById(id);
		}
		throw new ObjectNotFoundException(Cae.class.getSimpleName(), String.valueOf(id));
	}

	private void validateRelatedEntities(Cae cae) throws BadRequestException {
	}
}
