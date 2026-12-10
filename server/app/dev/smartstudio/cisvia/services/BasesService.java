package dev.smartstudio.cisvia.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.BasesDAO;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import dev.smartstudio.cisvia.exceptions.ObjectAlreadyExistException;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.Bases;

import java.util.UUID;


//TODO: DELETE CLASS

public class BasesService extends BaseService<BasesDAO, Bases> {
	public BasesDAO dao;
	private SequenceService sequenceService;

	public BasesService() {
		this.dao = new BasesDAO();
		this.sequenceService = new SequenceService();
	}

	@Override
	BasesDAO getDAO() {
		return this.dao;
	}

	public Bases create(JsonNode body) throws ObjectAlreadyExistException, BadRequestException {
		Bases bases = new Bases((ObjectNode) body);
		if (bases.id == null)
			bases.id = UUID.randomUUID();
		//Sets the friendly id
		try {
			bases.fid = FriendlyIdService.next(Bases.SEQ_PREFIX);
		} catch (Exception ex) {
			throw new BadRequestException(ex.getMessage());
		}
		// Check if bases already exists
		try {
			this.dao.findById(bases.id);
			throw new ObjectAlreadyExistException(String.valueOf(bases.id));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		this.save(bases);
		return bases;
	}

	public Bases update(JsonNode body) throws ObjectNotFoundException, BadRequestException {
		Bases bases = new Bases((ObjectNode) body);
		if (bases.id == null)
			throw new ObjectNotFoundException(String.valueOf(bases.id));
		Bases current = (Bases) this.dao.findById(bases.id);
		current.byBases(bases);
		return (Bases) this.update(current);
	}

	public UUID delete(UUID id) throws ObjectNotFoundException {
		Bases bases = (Bases) this.findById(id);
		if (bases != null) {
			return this.deleteById(id);
		}
		throw new ObjectNotFoundException(Bases.class.getSimpleName(), String.valueOf(id));
	}

}
