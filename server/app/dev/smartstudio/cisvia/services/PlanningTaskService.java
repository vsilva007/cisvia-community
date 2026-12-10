package dev.smartstudio.cisvia.services;

import dev.smartstudio.cisvia.adapters.PlanningTaskAdapter;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.PlanningTaskDAO;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import dev.smartstudio.cisvia.exceptions.ObjectAlreadyExistException;
import dev.smartstudio.cisvia.exceptions.ObjectAssignedException;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.*;
import play.Logger;

import java.time.Instant;
import java.util.UUID;

public class PlanningTaskService extends BaseService<PlanningTaskDAO, PlanningTask> {
	public PlanningTaskDAO dao;
	public OrderService orderService;
	public ChargeOrderService chargeOrderService;
	public PlanningService planningService;
	public OrderClientService orderClientService;
	private SequenceService sequenceService;
	private ProviderService providerService;
	private TerminalService terminalService;
	private OrderProductService orderProductService;
	private ChargeOrderProductService chargeOrderProductService;
	private ClientService clientService;
	private LocationService locationService;
	private ProductService productService;

	public PlanningTaskService(boolean onlyDao) {
		this.dao = new PlanningTaskDAO();
		this.orderService = new OrderService();
		this.orderClientService = new OrderClientService();
		this.sequenceService = new SequenceService();
		this.providerService = new ProviderService(true);
		this.terminalService = new TerminalService(true);
		this.orderProductService = new OrderProductService();
		this.chargeOrderProductService = new ChargeOrderProductService();
		this.clientService = new ClientService(true);
		this.locationService = new LocationService(true);
		this.productService = new ProductService(true);
	}

	public PlanningTaskService() {
		this.dao = new PlanningTaskDAO();
		this.chargeOrderService = new ChargeOrderService(true);
		this.planningService = new PlanningService();
		this.sequenceService = new SequenceService();
		this.providerService = new ProviderService(true);
		this.terminalService = new TerminalService(true);
		this.orderProductService = new OrderProductService();
		this.chargeOrderProductService = new ChargeOrderProductService();
		this.clientService = new ClientService(true);
		this.locationService = new LocationService(true);
		this.productService = new ProductService(true);
	}

	@Override
	PlanningTaskDAO getDAO() {
		return this.dao;
	}

	public PlanningTask create(JsonNode body) throws ObjectAlreadyExistException, BadRequestException, ObjectNotFoundException {
		PlanningTaskAdapter planningTaskAdapter = new PlanningTaskAdapter((ObjectNode) body);
		if (planningTaskAdapter.getId() == null)
			planningTaskAdapter.setId(UUID.randomUUID());
		try {
			this.dao.findById(planningTaskAdapter.getId());
			throw new ObjectAlreadyExistException(String.valueOf(planningTaskAdapter.getId()));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		Client client = (Client) this.clientService.findById(planningTaskAdapter.getClient().getId());
		Location location = (Location) this.locationService.findById(planningTaskAdapter.getLocation().getId());
		Product product = (Product) this.productService.findById(planningTaskAdapter.getProduct().getId());
		Planning planning = (Planning) this.planningService.findById(planningTaskAdapter.getPlanning().getId());
		PlanningTask generatedPlanningTask = new PlanningTask(generateFriendlyId(), planning, PlanningTask.TYPE_UNLOAD, client.getName(), location.getName(), null, null, null, null, null, null, null, product.getName(),
				planningTaskAdapter.getQuantity(), location.getAddress(), location.getLatitude(), location.getLongitude(), 0L, 0L, PlanningTask.STATUS_GENERATED, null, Instant.now().toEpochMilli(), null);
		this.save(generatedPlanningTask);
		return generatedPlanningTask;
	}

    public PlanningTask update(JsonNode body) throws ObjectNotFoundException, BadRequestException {
        PlanningTask changes = new PlanningTask((ObjectNode) body);
        if (changes.id == null) throw new BadRequestException("REQUEST_INVALID");
        PlanningTask current = (PlanningTask) this.dao.findById(changes.id);
        if (body.has("quantity")) {
            double quantity = body.path("quantity").asDouble(-1);
            if (!Double.isFinite(quantity) || quantity < 0) throw new BadRequestException("REQUEST_INVALID");
            current.setQuantity(quantity);
        }
        if (body.has("address")) current.setAddress(changes.getAddress());
        if (body.has("tsPlanned")) current.setTsPlanned(changes.getTsPlanned());
        if (body.has("priority")) current.setPriority(changes.getPriority());
        return (PlanningTask) this.update(current);
    }

	public UUID delete(UUID id) throws ObjectNotFoundException {
		PlanningTask planningTask = (PlanningTask) this.findById(id);
		if (planningTask != null) {
			return this.deleteById(id);
		}
		throw new ObjectNotFoundException(PlanningTask.class.getSimpleName(), String.valueOf(id));
	}

	public Planning createTasksFromPlanning(Planning planning) throws BadRequestException {
		try {
			BaseModel[] orderClients = this.orderClientService.getClientsForOrderId(planning.getOrder().getId());
			BaseModel order = this.orderService.findById(planning.getOrder().getId());
			if (((Order) order).getChargeOrders().size() == 0) // don't create planning task
				return planning;
			// create loads tasks
			for (ChargeOrder chargeOrder : ((Order) order).getChargeOrders()) {
				for (ChargeOrderProduct chargeOrderProduct : chargeOrder.getProducts()) {
					PlanningTask task = new PlanningTask(generateFriendlyId(), planning, PlanningTask.TYPE_LOAD, null, null, chargeOrder.getTerminal().getName(), chargeOrder.getCae().getNum(), chargeOrder.getCae().getName(),
							this.evaluateClientCode(chargeOrder), chargeOrder.getCode(), "hoseType", "connectionType", chargeOrderProduct.getProduct().getName(), chargeOrderProduct.getQuantity(), chargeOrder.getTerminal().getAddress(),
							chargeOrder.getTerminal().getLatitude(), chargeOrder.getTerminal().getLongitude(), 0, 0L, PlanningTask.STATUS_NEW, null, Instant.now().toEpochMilli(), chargeOrderProduct.getId());
					planning.getPlanningTasks().add(task);
				}
			}
			// create unloads tasks
			for (BaseModel orderClient : orderClients) {
				for (OrderProduct orderProduct : ((OrderClient) orderClient).getProducts()) {
					PlanningTask task = new PlanningTask(generateFriendlyId(), planning, PlanningTask.TYPE_UNLOAD, ((OrderClient) orderClient).getClient().getName(), ((OrderClient) orderClient).getLocation().getName(), null, null, null, null, null,
							null, null, orderProduct.getProduct().getName(), orderProduct.getQuantity(),  //TODO: validate the product quantity in charge order
							((OrderClient) orderClient).getLocation().getAddress(), ((OrderClient) orderClient).getLocation().getLatitude(), ((OrderClient) orderClient).getLocation().getLongitude(), ((Order) order).getDate(), 0L,
							PlanningTask.STATUS_NEW, null, Instant.now().toEpochMilli(), orderProduct.getId());
					planning.getPlanningTasks().add(task);
				}
			}
			return planning;
		} catch (Exception ex) {
			ex.printStackTrace();
			throw new BadRequestException(ex.getMessage());
		}
		//        ChargeOrder[] chargeOrders = (ChargeOrder[]) chargeOrderService.findWithOrderId(planning.getOrder().getId());
		//        for (ChargeOrder chargeOrder : chargeOrders){
		//            for (ChargeOrderProduct chargeOrderProduct : chargeOrder.getProducts()) {
		//                new PlanningTask(
		//                    PlanningTask.TYPE_LOAD,
		//                    chargeOrderProduct.getProduct().getName(),
		//                    chargeOrderProduct.getQuantity(),
		//                    chargeOrder.getProducts()
		//                )
		//            }
		//
		//        }
	}

	private String evaluateClientCode(ChargeOrder chargeOrder) {
		// find provider
		Provider provider = null;
		try {
			provider = (Provider) this.providerService.findById(chargeOrder.getProvider().getId());
		} catch (ObjectNotFoundException e) {
			e.printStackTrace();
		}
		if (provider == null)
			return null;
		// find terminal
		Terminal terminal = null;
		try {
			terminal = (Terminal) this.terminalService.findById(chargeOrder.getTerminal().getId());
		} catch (ObjectNotFoundException e) {
			e.printStackTrace();
		}
		if (terminal == null)
			return null;
		if (provider.clientCode != null && !provider.clientCode.equals("") && terminal.propagateClientCode)
			return provider.clientCode;
		return null;
	}

	private String generateFriendlyId() throws BadRequestException {
		//Generates the friendly id
		String fid;
		try {
			fid = FriendlyIdService.next(PlanningTask.SEQ_PREFIX);
		} catch (Exception ex) {
			Logger.error("error", ex);
			throw new BadRequestException(ex.getMessage());
		}
		return fid;
	}

	public BaseModel[] findWithPlanningId(UUID planningId) throws ObjectNotFoundException {
		return this.dao.findWithPlanningId(planningId);
	}

	public Object updateStatus(UUID id, int status) throws ObjectNotFoundException {
		PlanningTask planningTask = (PlanningTask) this.dao.findById(id);
		planningTask.setStatus((byte) status);
		this.update(planningTask);
		return planningTask;
	}

	public Object updateStatusWithQuantityAndUser(UUID id, int status, double quantity, UUID userId) throws ObjectNotFoundException, ObjectAssignedException {
		PlanningTask planningTask = (PlanningTask) this.dao.findById(id);
		if (planningTask.getPlanning().getUser().getId().compareTo(userId) != 0)
			throw new ObjectAssignedException(Planning.class.getSimpleName(), planningTask.getPlanning().getId().toString(), User.class.getSimpleName(), userId.toString());
		planningTask.setStatus((byte) status);
		this.update(planningTask);
		try {
			if (planningTask.getType() == PlanningTask.TYPE_UNLOAD) {
				OrderProduct orderProduct = (OrderProduct) this.orderProductService.findById(planningTask.getOrderProductReference());
				orderProduct.setUnloadedQuantity(quantity);
				this.orderProductService.update(orderProduct);
			} else if (planningTask.getType() == PlanningTask.TYPE_LOAD) {
				ChargeOrderProduct chargeOrderProduct = (ChargeOrderProduct) this.chargeOrderProductService.findById(planningTask.getOrderProductReference());
				chargeOrderProduct.setLoadedQuantity(quantity);
				this.chargeOrderProductService.update(chargeOrderProduct);
			}
		} catch (Exception ex) {
			// do nothing
		}
		Planning planning = (Planning) this.planningService.findById(planningTask.getPlanning().getId());
		this.planningService.checkPlanningTaskStatusAndUpdateThePlanningStatus(planning);
		return planningTask;
	}
}
