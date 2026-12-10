package dev.smartstudio.cisvia.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.ProductDAO;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import dev.smartstudio.cisvia.exceptions.ObjectAlreadyExistException;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.Product;

import java.util.UUID;

public class ProductService extends AXBaseService<ProductDAO, Product> {
	public ProductDAO dao;
	private SequenceService sequenceService;

	public ProductService() {
		this.dao = new ProductDAO();
		this.sequenceService = new SequenceService();
	}

	public ProductService(boolean onlyDao) {
		this.dao = new ProductDAO();
	}

	@Override
	ProductDAO getDAO() {
		return this.dao;
	}

	public Product create(JsonNode body) throws ObjectAlreadyExistException, BadRequestException {
		Product product = new Product((ObjectNode) body);
		if (product.id == null)
			product.id = UUID.randomUUID();
		//Sets the friendly id
		try {
			product.fid = FriendlyIdService.next(Product.SEQ_PREFIX);
		} catch (Exception ex) {
			throw new BadRequestException(ex.getMessage());
		}
		try {
			this.dao.findById(product.id);
			throw new ObjectAlreadyExistException(String.valueOf(product.id));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		this.save(product);
		return product;
	}

	public Product update(JsonNode body) throws ObjectNotFoundException, BadRequestException {
		Product product = new Product((ObjectNode) body);
		if (product.id == null)
			throw new ObjectNotFoundException(String.valueOf(product.id));
		Product current = (Product) this.dao.findById(product.id);
		current.byProduct(product);
		return (Product) this.update(current);
	}

	public UUID delete(UUID id) throws ObjectNotFoundException {
		Product product = (Product) this.findById(id);
		if (product != null) {
			return this.deleteById(id);
		}
		throw new ObjectNotFoundException(Product.class.getSimpleName(), String.valueOf(id));
	}
}
