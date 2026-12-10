package dev.smartstudio.cisvia.services;

import dev.smartstudio.cisvia.adapters.PlanningTaskQuantities;
import dev.smartstudio.cisvia.adapters.ProductQuantities;
import dev.smartstudio.cisvia.adapters.RangeDateAdapter;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.PlanningDAO;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import dev.smartstudio.cisvia.exceptions.ObjectAssignedException;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.exceptions.PlanningNotDeletableException;
import dev.smartstudio.cisvia.models.*;
import play.Logger;
import dev.smartstudio.cisvia.utils.DateUtils;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;

public class PlanningService extends BaseService {
	public PlanningDAO dao;
	private UserService userService;
	private OrderService orderService;
	private ChargeOrderService chargeOrderService;
	private PlanningTaskService planningTaskService;
	private OrderProductService orderProductService;
	private ChargeOrderProductService chargeOrderProductService;
	private SequenceService sequenceService;

	public PlanningService(boolean onlyDao) {
		this.dao = new PlanningDAO();
	}

	public PlanningService() {
		this.dao = new PlanningDAO();
		this.userService = new UserService();
		this.orderService = new OrderService();
		this.chargeOrderService = new ChargeOrderService(true);
		this.planningTaskService = new PlanningTaskService(true);
		this.orderProductService = new OrderProductService();
		this.chargeOrderProductService = new ChargeOrderProductService();
		this.sequenceService = new SequenceService();
	}

	@Override
	PlanningDAO getDAO() {
		return this.dao;
	}
	//    public List<Planning> findNoHistorified() {
	//        List<Planning> planningList = (List<Planning>)(List<?>) this.getDAO().findNoHistorified();
	//        planningList.sort(Comparator.comparing(Planning::getCreated));
	//        return planningList;
	//    }

	public List<Planning> findHistorified(JsonNode body) throws ObjectNotFoundException, BadRequestException {
		RangeDateAdapter rda = new RangeDateAdapter((ObjectNode) body);
		User user = (User) this.userService.findById(rda.getUserId());
		List<Planning> planningList = new ArrayList<>();
		if (user.getBasesList().size() > 0) {
			planningList = this.getDAO().findAllWithBases(user.getBasesList(), true, DateUtils.getDayStart(rda.getStart().getTime()), DateUtils.getDayEnd(rda.getEnd().getTime()));
		} else {
			planningList = (List<Planning>) (List<?>) this.getDAO().findHistorified(DateUtils.getDayStart(rda.getStart().getTime()), DateUtils.getDayEnd(rda.getEnd().getTime()));
		}
		planningList.sort(Comparator.comparing(Planning::getCreated));
		return planningList;
	}

	public List<Planning> findAll(JsonNode body) throws ObjectNotFoundException, BadRequestException {
		RangeDateAdapter rda = new RangeDateAdapter((ObjectNode) body);
		User user = (User) this.userService.findById(rda.getUserId());
		List<Planning> planningList = new ArrayList<>();
		if (user.getBasesList().size() > 0) {
			planningList = this.getDAO().findAllWithBases(user.getBasesList(), false, DateUtils.getDayStart(rda.getStart().getTime()), DateUtils.getDayEnd(rda.getEnd().getTime()));
		} else {
			planningList = this.getDAO().findNoHistorified(DateUtils.getDayStart(rda.getStart().getTime()), DateUtils.getDayEnd(rda.getEnd().getTime()));
		}
		planningList.sort(Comparator.comparing(Planning::getCreated));
		return planningList;
	}

	public List<Planning> findPriorizableForGroupAndDate(String groupName, long date) throws ObjectNotFoundException {
		List<Planning> planningList;
		long dateStart = DateUtils.getDayStart(date);
		long dateEnd = DateUtils.getDayEnd(date);
		planningList = (List<Planning>) (List<?>) this.getDAO().findPriorizableForGroupAndDate(groupName, dateStart, dateEnd);
		return planningList;
	}

	public List<Planning> findPriorizableForDriverAndDate(UUID driverId, long date) throws ObjectNotFoundException {
		User user = (User) this.userService.findById(driverId);
		List<Planning> planningList = new ArrayList<>();
		long dateStart = DateUtils.getDayStart(date);
		long dateEnd = DateUtils.getDayEnd(date);
		planningList = (List<Planning>) (List<?>) this.getDAO().findPriorizableForDriverAndDate(driverId, dateStart, dateEnd);
		return planningList;
	}

	public Planning create(JsonNode body) throws BadRequestException, ObjectNotFoundException {
        Planning planning = new Planning((ObjectNode) body);
        if (planning.getOrder() == null || planning.getOrder().getId() == null || planning.getUser() == null)
            throw new BadRequestException("ORDER_AND_DRIVER_REQUIRED");
        try (dev.smartstudio.cisvia.security.OperationTransaction transaction = new dev.smartstudio.cisvia.security.OperationTransaction()) {
            Order order = io.ebean.Ebean.getServer("default").find(Order.class).where()
                .idEq(planning.getOrder().getId()).forUpdate().findUnique();
            if (order == null) throw new ObjectNotFoundException(Order.class.getSimpleName());
            this.validateRelatedEntities(planning);
            Planning current = io.ebean.Ebean.getServer("default").find(Planning.class).where()
                .eq("order.id", order.getId()).findUnique();
            if (current != null) {
                if (current.isHistorified() || (current.getStatus() != Planning.STATUS_NEW && current.getStatus() != Planning.STATUS_CONSTRUCTION))
                    throw new BadRequestException("ORDER_ALREADY_PLANNED");
                current.setUser(planning.getUser());
                current.setTsStart(planning.getTsStart());
                current.setTsEnd(planning.getTsEnd());
                current.setNotes(planning.getNotes());
                this.checkAndAssignOrder(current);
                this.update(current);
                transaction.commit();
                return current;
            }
            if (planning.id == null) planning.id = UUID.randomUUID();
            try {
                planning.fid = FriendlyIdService.next(Planning.SEQ_PREFIX);
            } catch (Exception ex) { throw new BadRequestException(ex.getMessage()); }
            this.checkAndAssignOrder(planning);
            planning = this.planningTaskService.createTasksFromPlanning(planning);
            if (!this.planningHasChargeOrders(planning)) planning.setStatus(Planning.STATUS_CONSTRUCTION);
            this.save(planning);
            transaction.commit();
            return planning;
        }
    }

	public void evaluatePlanningStatus(boolean fromOrderPlanified, ChargeOrder chargeOrder) throws ObjectNotFoundException, BadRequestException {
		if (fromOrderPlanified && chargeOrder.getOrder() != null) {
			Planning planning = this.findWithOrderId(chargeOrder.getOrder().getId());
			Order order = (Order) this.orderService.findById(chargeOrder.getOrder().getId());
			if (order.getStatus() == Order.STATUS_PLANIFIED) {
				planning.setStatus(Planning.STATUS_NEW);
				planning = this.planningTaskService.createTasksFromPlanning(planning);
				this.update(planning);
			}
		}
	}

	private boolean planningHasChargeOrders(Planning planning) throws ObjectNotFoundException {
		BaseModel order = this.orderService.findById(planning.getOrder().getId());
		return ((Order) order).getChargeOrders().size() > 0;
	}
	//    public Planning update(JsonNode body) throws ObjectNotFoundException, BadRequestException {
	//        Planning planning = new Planning((ObjectNode) body);
	//        if (planning.id == null)
	//            throw new ObjectNotFoundException(String.valueOf(planning.id));
	//
	//        this.validateRelatedEntities(planning);
	//
	//        Planning current = (Planning)this.dao.findById(planning.id);
	//
	//        // Check if planning has previously an assigned order
	//        this.checkAndUnAssignOrderWithCurrent(planning, current);
	//
	//        current.byPlanning(planning);
	//
	//        // Check if order exists and assign it
	//        this.checkAndAssignOrder(current);
	//
	//        // Create planning tasks
	//        current = this.planningTaskService.createTasksFromPlanning(current);
	//
	//        return (Planning) this.update(current);
	//    }

	public UUID delete(UUID id) throws ObjectNotFoundException, BadRequestException, PlanningNotDeletableException {
		Planning planning = (Planning) this.findById(id);
		//        if (planning.getStatus() == Planning.STATUS_PROGRESS)
		//            throw new PlanningNotDeletableException(String.valueOf(planning.getId()));
		if (planning != null) {
			this.cleanPlanningTaskData(planning);
			UUID uuid = this.deleteById(id);
			// Check if chargeOrder has previously an assigned order
			this.updateRelatedEntitiesStatus(planning);
			return uuid;
		}
		throw new ObjectNotFoundException(Planning.class.getSimpleName(), String.valueOf(id));
	}

	private void validateRelatedEntities(Planning planning) throws BadRequestException {
		// Check if user exists
		try {
			userService.findById(planning.user.id);
		} catch (ObjectNotFoundException ex) {
			Logger.debug(ex.getMessage(), ex);
			throw new BadRequestException(ex.getMessage());
		}
		// Check if order exists
		try {
			if (planning.getOrder() != null)
				orderService.findById(planning.getOrder().getId());
		} catch (ObjectNotFoundException ex) {
			Logger.debug(ex.getMessage(), ex);
			throw new BadRequestException(ex.getMessage());
		}
	}

	private void checkAndAssignOrder(Planning planning) throws BadRequestException {
		try {
			if (planning.getOrder() != null && !planning.getOrder().getId().equals((UUID.fromString(Order.DEFAULT_UUID)))) {
				Order order = (Order) orderService.findById(planning.getOrder().getId());
				if (order.getChargeOrders().size() > 0) {
					order.setStatus(Order.STATUS_PLANIFIED);
					orderService.update(order);
					for (ChargeOrder chargeOrder : order.getChargeOrders()) {
						chargeOrder.setStatus(ChargeOrder.STATUS_PLANIFIED);
						chargeOrderService.update(chargeOrder);
					}
				} else {
					order.setStatus(Order.STATUS_PLANIFIED_NO_OC);
					orderService.update(order);
				}
			}
		} catch (ObjectNotFoundException ex) {
			Logger.debug(ex.getMessage(), ex);
			throw new BadRequestException(ex.getMessage());
		}
	}
	//    private void checkAndUnAssignOrderWithCurrent(Planning planning, Planning current) throws BadRequestException {
	//        try {
	//            if (current.getOrder() != null && !planning.getOrder().getId().equals(current.getOrder().getId())) {
	//                Order order = (Order)orderService.findById(current.getOrder().getId());
	//
	//                if (order.getChargeOrders().size() > 0) {
	//                    order.setStatus(Order.STATUS_READY);
	//                    orderService.update(order);
	//                    for (ChargeOrder chargeOrder : order.getChargeOrders()) {
	//                        chargeOrder.setStatus(ChargeOrder.STATUS_ASSIGNED);
	//                        chargeOrderService.update(chargeOrder);
	//                    }
	//                } else {
	//                    order.setStatus(Order.STATUS_NEW);
	//                    orderService.update(order);
	//                }
	//
	//            }
	//        } catch (ObjectNotFoundException ex) {
	//            Logger.debug(ex.getMessage(), ex);
	//            throw new BadRequestException(ex.getMessage());
	//        }
	//    }

	private void updateRelatedEntitiesStatus(Planning planning) throws BadRequestException {
		try {
			if (planning.getOrder() != null) {
				Order order = (Order) orderService.findById(planning.getOrder().getId());
				orderService.evaluateAndUpdateOrderStatus(order);
				for (ChargeOrder chargeOrder : order.getChargeOrders()) {
					if (chargeOrder.getExpiration() <= new Date().getTime())
						chargeOrder.setStatus(ChargeOrder.STATUS_EXPIRED);
					else
						chargeOrder.setStatus(ChargeOrder.STATUS_ASSIGNED);
					chargeOrderService.update(chargeOrder);
				}
			}
		} catch (ObjectNotFoundException ex) {
			Logger.debug(ex.getMessage(), ex);
			throw new BadRequestException(ex.getMessage());
		}
	}

	private void cleanPlanningTaskData(Planning planning) {
		for (PlanningTask planningTask : planning.getPlanningTasks()) {
            if (planningTask.getOrderProductReference() == null) continue;
			try {
				if (planningTask.getType() == PlanningTask.TYPE_UNLOAD) {
					OrderProduct orderProduct = (OrderProduct) this.orderProductService.findById(planningTask.getOrderProductReference());
					orderProduct.setShippedQuantity(-1);
					orderProduct.setUnloadedQuantity(-1);
					this.orderProductService.update(orderProduct);
				} else if (planningTask.getType() == PlanningTask.TYPE_LOAD) {
					ChargeOrderProduct chargeOrderProduct = (ChargeOrderProduct) this.chargeOrderProductService.findById(planningTask.getOrderProductReference());
					chargeOrderProduct.setLoadedQuantity(-1);
					chargeOrderProduct.setConfirmedQuantity(-1);
					this.chargeOrderProductService.update(chargeOrderProduct);
				}
			} catch (Exception ex) {
				Logger.error("error", ex);
			}
		}
	}

	public Planning findWithOrderId(UUID id) throws ObjectNotFoundException {
		return (Planning) this.getDAO().findWithOrderId(id);
	}

	public Planning updateStatus(UUID id, int status) throws ObjectNotFoundException {
		Planning planning = (Planning) this.dao.findById(id);
		planning.setStatus((byte) status);
		//        if (status == Planning.STATUS_COMPLETED) {
		//            for (PlanningTask task : planning.getPlanningTasks()) {
		//                task.setStatus(ChargeOrder.STATUS_COMPLETE);
		//                this.planningTaskService.update(task);
		//            }
		//            Order order = planning.getOrder();
		//            for (ChargeOrder chargeOrder : order.getChargeOrders()) {
		//                chargeOrder.setStatus(ChargeOrder.STATUS_COMPLETE);
		//                this.chargeOrderService.update(chargeOrder);
		//            }
		//            order.setStatus(Order.STATUS_COMPLETE);
		//            this.orderService.update(order);
		//
		//        }
		return (Planning) this.update(planning);
	}

	public Planning updateStatusWithUser(UUID id, Integer status, UUID userId) throws ObjectNotFoundException, ObjectAssignedException {
		Planning planning = (Planning) this.dao.findById(id);
		if (planning.getUser().getId().compareTo(userId) != 0)
			throw new ObjectAssignedException(Planning.class.getSimpleName(), id.toString(), User.class.getSimpleName(), planning.getUser().getId().toString());
		return this.updateStatus(id, status);
	}

	public void checkPlanningTaskStatusAndUpdateThePlanningStatus(Planning planning) throws ObjectNotFoundException {
		if (this.allPlanningTasksComplete(planning)) {
			this.updateStatus(planning.getId(), Planning.STATUS_DONE);
			return;
		}
		if (this.areTherePlanningTasksInIncidenceAndNoNewOrProgress(planning)) {
			planning.setStatus(Planning.STATUS_INCIDENCE);
			this.update(planning);
			return;
		}
		if (this.areTherePlanningTasksInProgressOrNew(planning)) {
			planning.setStatus(Planning.STATUS_PROGRESS);
			this.update(planning);
			return;
		}
	}

	private boolean allPlanningTasksComplete(Planning planning) {
		boolean allCompleted = true;
		for (PlanningTask planningTask : planning.getPlanningTasks()) {
			if (planningTask.getStatus() != PlanningTask.STATUS_COMPLETE) {
				allCompleted = false;
				break;
			}
		}
		return allCompleted;
	}

	private boolean areTherePlanningTasksInProgressOrNew(Planning planning) {
		for (PlanningTask planningTask : planning.getPlanningTasks()) {
			if (planningTask.getStatus() == PlanningTask.STATUS_PROGRESS || planningTask.getStatus() == PlanningTask.STATUS_NEW) {
				return true;
			}
		}
		return false;
	}

	private boolean areTherePlanningTasksInIncidenceAndNoNewOrProgress(Planning planning) {
		boolean incidenceExists = false;
		boolean newOrProgressExists = false;
		for (PlanningTask planningTask : planning.getPlanningTasks()) {
			if (planningTask.getStatus() == PlanningTask.STATUS_INCIDENCE) {
				incidenceExists = true;
			}
			if (planningTask.getStatus() == PlanningTask.STATUS_NEW || planningTask.getStatus() == PlanningTask.STATUS_PROGRESS) {
				newOrProgressExists = true;
			}
		}
		return incidenceExists && !newOrProgressExists;
	}

	public BaseModel[] findPlanningToApproveForUser(UUID userId) {
		BaseModel[] plannings = this.getDAO().findPlanningToApproveForUser(userId);
		return plannings;
	}

	public BaseModel[] findPlanningToExecuteForUser(UUID userId) {
		BaseModel[] plannings = this.getDAO().findPlanningToExecuteForUser(userId);
		return plannings;
	}

	public Planning updateUserOrDates(JsonNode body) throws BadRequestException, ObjectNotFoundException {
		Planning planning = new Planning((ObjectNode) body);
		this.validateRelatedEntities(planning);
		Planning current = (Planning) this.dao.findById(planning.id);
		//        if (current.getStatus() == Planning.STATUS_ACCEPTED)
		//            throw new PlanningNotEditableException(String.valueOf(current.getId()));
		current.setUser(planning.getUser());
		current.setTsStart(planning.getTsStart());
		current.setTsEnd(planning.getTsEnd());
		this.update(current);
		return current;
	}

    public Planning complete(UUID id, JsonNode body) throws ObjectNotFoundException, BadRequestException {
        if (body == null || !body.path("planningTaskQuantities").isArray()) throw new BadRequestException("PLANNING_INVALID_QUANTITIES");
        try (dev.smartstudio.cisvia.security.OperationTransaction transaction = new dev.smartstudio.cisvia.security.OperationTransaction()) {
            Planning initial = (Planning) dao.findById(id);
            if (initial.getOrder() == null || initial.isHistorified()) throw new BadRequestException("PLANNING_INVALID_STATE");
            io.ebean.Ebean.getServer("default").find(Order.class).where().idEq(initial.getOrder().getId()).forUpdate().findUnique();
            io.ebean.Ebean.getServer("default").find(Planning.class).where().idEq(id).forUpdate().findUnique();
            Planning result = completeValidated(id, body);
            transaction.commit();
            return result;
        }
    }

    private void validateCompletion(Planning planning, List<PlanningTaskQuantities> values) throws BadRequestException {
        Map<UUID, Double> quantities = new HashMap<>();
        for (PlanningTaskQuantities value : values) {
            double quantity = value.getConfirmedQuantity();
            if (!Double.isFinite(quantity) || quantity < 0 || quantities.put(value.getTaskId(), quantity) != null)
                throw new BadRequestException("PLANNING_INVALID_QUANTITIES");
        }
        if (planning.getPlanningTasks().isEmpty() || quantities.size() != planning.getPlanningTasks().size())
            throw new BadRequestException("PLANNING_INVALID_QUANTITIES");
        Map<UUID, UUID> loadProducts = new HashMap<>(), unloadProducts = new HashMap<>();
        for (ChargeOrder charge : planning.getOrder().getChargeOrders())
            for (ChargeOrderProduct product : charge.getProducts()) loadProducts.put(product.getId(), product.getProduct().getId());
        for (OrderClient client : planning.getOrder().getClients())
            for (OrderProduct product : client.getProducts()) unloadProducts.put(product.getId(), product.getProduct().getId());
        Map<String, Double> balances = new HashMap<>();
        for (PlanningTask task : planning.getPlanningTasks()) {
            Double quantity = quantities.get(task.getId());
            if (quantity == null) throw new BadRequestException("PLANNING_INVALID_QUANTITIES");
            UUID product = (task.getType() == PlanningTask.TYPE_LOAD ? loadProducts : unloadProducts).get(task.getOrderProductReference());
            if (product == null && task.getOrderProductReference() != null) throw new BadRequestException("PLANNING_PRODUCT_REFERENCE_INVALID");
            String key = product == null ? "legacy:" + task.getProduct() : product.toString();
            balances.merge(key, task.getType() == PlanningTask.TYPE_LOAD ? quantity : -quantity, Double::sum);
        }
        if (balances.values().stream().anyMatch(value -> Math.abs(value) > 0.000001))
            throw new BadRequestException("PLANNING_COMPLETE_QUANTITIES_UNMATCH");
    }

	private Planning completeValidated(UUID id, JsonNode body) throws ObjectNotFoundException, BadRequestException {
		Planning planning = (Planning) this.dao.findById(id);
		List<PlanningTaskQuantities> planningTaskQuantitiesList = new ArrayList<>();
		for (JsonNode node : body.path("planningTaskQuantities")) {
            if (!node.path("task").isObject() || !node.path("task").path("confirmedQuantity").isNumber()) throw new BadRequestException("PLANNING_INVALID_QUANTITIES");
			planningTaskQuantitiesList.add(new PlanningTaskQuantities((ObjectNode) node.get("task")));
		}
		validateCompletion(planning, planningTaskQuantitiesList);
		planning.setStatus(Planning.STATUS_COMPLETED);
		for (PlanningTask task : planning.getPlanningTasks()) {
			for (PlanningTaskQuantities taskQuantity : planningTaskQuantitiesList) {
				if (task.getId().compareTo(taskQuantity.getTaskId()) == 0) {
					if (task.getOrderProductReference() == null)
						continue; // retro-compatibility for no informed fields
					if (task.getType() == PlanningTask.TYPE_UNLOAD) {
						OrderProduct orderProduct = (OrderProduct) this.orderProductService.findById(task.getOrderProductReference());
						orderProduct.setConfirmedQuantity(taskQuantity.getConfirmedQuantity());
						this.orderProductService.update(orderProduct);
					} else if (task.getType() == PlanningTask.TYPE_LOAD) {
						ChargeOrderProduct chargeOrderProduct = (ChargeOrderProduct) this.chargeOrderProductService.findById(task.getOrderProductReference());
						chargeOrderProduct.setConfirmedQuantity(taskQuantity.getConfirmedQuantity());
						this.chargeOrderProductService.update(chargeOrderProduct);
					}
					break;
				}
			}
			task.setStatus(PlanningTask.STATUS_COMPLETE);
			this.planningTaskService.update(task);
		}
		Order order = planning.getOrder();
		for (ChargeOrder chargeOrder : order.getChargeOrders()) {
			chargeOrder.setStatus(ChargeOrder.STATUS_COMPLETE);
			this.chargeOrderService.update(chargeOrder);
		}
		order.setStatus(Order.STATUS_COMPLETE);
		this.orderService.update(order);
		return (Planning) this.update(planning);
	}

	public Object findQuantitiesForPlanning(UUID id) throws ObjectNotFoundException {
		Planning planning = (Planning) this.dao.findById(id);
		List<ProductQuantities> productQuantities = new ArrayList<>();
		for (PlanningTask task : planning.getPlanningTasks()) {
			if (task.getOrderProductReference() == null)
				continue; // retro-compatibility for no informed fields
			if (task.getType() == PlanningTask.TYPE_UNLOAD) {
				OrderProduct orderProduct = (OrderProduct) this.orderProductService.findById(task.getOrderProductReference());
				productQuantities.add(new ProductQuantities(orderProduct.getId(), task.getType(), 0, orderProduct.getUnloadedQuantity(), orderProduct.getShippedQuantity(), orderProduct.getConfirmedQuantity()));
			} else if (task.getType() == PlanningTask.TYPE_LOAD) {
				ChargeOrderProduct chargeOrderProduct = (ChargeOrderProduct) this.chargeOrderProductService.findById(task.getOrderProductReference());
				productQuantities.add(new ProductQuantities(chargeOrderProduct.getId(), task.getType(), chargeOrderProduct.getLoadedQuantity(), 0, 0, chargeOrderProduct.getConfirmedQuantity()));
			}
		}
		return productQuantities;
	}

	public void historicize() {
		LocalDateTime date = LocalDateTime.now().minusDays(7);
		BaseModel[] planningList = this.getDAO().findHistoricizeCandidates(date.atZone(ZoneId.of("Europe/Paris")).toInstant().getEpochSecond());
		if (planningList.length == 0)
			return;
		for (BaseModel planning : planningList) {
			((Planning) planning).setHistorified(true);
			this.update(planning);
		}
	}

	public UUID dehistorizes(UUID id) throws ObjectNotFoundException {
		return this.getDAO().dehistorizes(id);
	}

	public Planning[] updatePriority(JsonNode body) throws BadRequestException, ObjectNotFoundException {
		List<Planning> resPlanningList = new ArrayList<>();
		List<Planning> planningList = new ArrayList<>();
		for (int i = 0; i < body.size(); i++) {
			planningList.add(new Planning((ObjectNode) body.get(i)));
		}
		if (planningList.size() == 0)
			return new Planning[0];
		long dateStart = DateUtils.getDayStart(planningList.get(0).getTsStart());
		long dateEnd = DateUtils.getDayEnd(planningList.get(0).getTsStart());
		List<Planning> noPriorizablePlanningListForDriverAndDay = (List<Planning>) (List<?>) this.getDAO().findNotPriorizableForDriverAndDate(planningList.get(0).getUser().getId(), dateStart, dateEnd);
		int priority = 1;
		for (Planning planning : noPriorizablePlanningListForDriverAndDay) {
			Planning current = (Planning) this.findById(planning.getId());
			current.setPriority(priority);
			priority++;
			this.update(current);
			resPlanningList.add(current);
		}
		for (Planning planning : planningList) {
			boolean isInNotPriozable = false;
			for (Planning p2 : noPriorizablePlanningListForDriverAndDay) {
				if (planning.getId().compareTo(p2.getId()) == 0)
					isInNotPriozable = true;
			}
			if (isInNotPriozable)
				continue;
			Planning current = (Planning) this.findById(planning.getId());
			current.setPriority(priority);
			priority++;
			this.update(current);
			resPlanningList.add(current);
		}
		return resPlanningList.toArray(new Planning[resPlanningList.size()]);
	}

	public boolean forceHistorification(long date) throws ObjectNotFoundException {
		BaseModel[] planningList = this.getDAO().findHistoricizeCandidatesForForcedHistorification(date);
		for (BaseModel planning : planningList) {
			Order order = ((Planning) planning).getOrder();
			BaseModel[] chargeOrderList = this.chargeOrderService.findWithOrderId(order.getId());
			// historize order
			order.setHistorified(true);
			this.update(order);
			// historize charge orders
			for (BaseModel chargeOrder : chargeOrderList) {
				((ChargeOrder) chargeOrder).setHistorified(true);
				this.update(chargeOrder);
			}
			// historize planning
			((Planning) planning).setHistorified(true);
			this.update(planning);
		}
		return true;
	}
}
