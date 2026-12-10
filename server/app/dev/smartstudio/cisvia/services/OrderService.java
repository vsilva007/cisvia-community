package dev.smartstudio.cisvia.services;

import dev.smartstudio.cisvia.adapters.RangeDateAdapter;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.OrderDAO;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import dev.smartstudio.cisvia.exceptions.ObjectAlreadyExistException;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.*;
import play.Logger;
import dev.smartstudio.cisvia.pojos.ProductQuantity;
import dev.smartstudio.cisvia.utils.DateUtils;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;

public class OrderService extends AXBaseService<OrderDAO, Order> {
	public OrderDAO dao;
	private ClientService clientService;
	private ProductService productService;
	private TerminalService terminalService;
	private CaeService caeService;
	private LocationService locationService;
	private ChargeOrderService chargeOrderService;
	private OrderClientService orderClientService;
	private OrderProductService orderProductService;
	private ChargeOrderProductService chargeOrderProductService;
	private UserService userService;
	private PlanningService planningService;
	private SequenceService sequenceService;

	public OrderService() {
		this.dao = new OrderDAO();
		this.clientService = new ClientService();
		this.productService = new ProductService();
		this.terminalService = new TerminalService();
		this.caeService = new CaeService();
		this.locationService = new LocationService();
		this.chargeOrderService = new ChargeOrderService(true);
		this.orderClientService = new OrderClientService();
		this.orderProductService = new OrderProductService();
		this.chargeOrderProductService = new ChargeOrderProductService();
		this.userService = new UserService(true);
		this.planningService = new PlanningService(true);
		this.sequenceService = new SequenceService();
	}

	@Override
	OrderDAO getDAO() {
		return this.dao;
	}


	//    public List<Order> findNoHistorified() {
	//        List<Order> orderList = (List<Order>)(List<?>) this.getDAO().findNoHistorified(1565877838L, 1567433038L);
	//        orderList.sort(Comparator.comparing(Order::getCreated));
	//        return orderList;
	//    }

	public List<Order> findHistorified(JsonNode body) throws ObjectNotFoundException, BadRequestException {
		RangeDateAdapter rda = new RangeDateAdapter((ObjectNode) body);
		User user = this.userService.findById(rda.getUserId());
		List<Order> orderList = new ArrayList<>();
		if (user.getBasesList().size() > 0) {
			orderList = this.getDAO().findAllWithBases(user.getBasesList(), true, DateUtils.getDayStart(rda.getStart().getTime()), DateUtils.getDayEnd(rda.getEnd().getTime()));
		} else {
			orderList = this.getDAO().findHistorified(DateUtils.getDayStart(rda.getStart().getTime()), DateUtils.getDayEnd(rda.getEnd().getTime()));
		}
		orderList.sort(Comparator.comparing(Order::getCreated));
		return orderList;
	}

	public List<Order> findAll(JsonNode body) throws ObjectNotFoundException, BadRequestException {
		RangeDateAdapter rda = new RangeDateAdapter((ObjectNode) body);
		User user = this.userService.findById(rda.getUserId());
		List<Order> orderList = new ArrayList<>();
		if (user.getBasesList().size() > 0) {
			orderList = this.getDAO().findAllWithBases(user.getBasesList(), false, DateUtils.getDayStart(rda.getStart().getTime()), DateUtils.getDayEnd(rda.getEnd().getTime()));
		} else {
			orderList = this.getDAO().findNoHistorified(DateUtils.getDayStart(rda.getStart().getTime()), DateUtils.getDayEnd(rda.getEnd().getTime()));
		}
		orderList.sort(Comparator.comparing(Order::getCreated));
		return orderList;
	}

	public Order create(JsonNode body) throws ObjectAlreadyExistException, BadRequestException {
		Order order = new Order((ObjectNode) body);
		if (order.id == null)
			order.id = UUID.randomUUID();
		this.validateRelatedEntities(order);
		//Sets the friendly id
		try {
			order.fid = FriendlyIdService.next(Order.SEQ_PREFIX);
		} catch (Exception ex) {
			throw new BadRequestException(ex.getMessage());
		}
		// Check if order exists
		try {
			this.dao.findById(order.id);
			throw new ObjectAlreadyExistException(String.valueOf(order.id));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		// Set default status
		order.status = 0;
		// Create order
		this.save(order);
		return order;
	}

	public Order update(JsonNode body) throws ObjectNotFoundException, BadRequestException {
		Order order = new Order((ObjectNode) body);
		if (order.id == null)
			throw new ObjectNotFoundException(String.valueOf(order.id));
		if (this.hasChargeOrders(order))
			throw new BadRequestException("Cannot update order with assigned charge orders");
		this.validateRelatedEntities(order);
		Order current = this.dao.findById(order.id);
		// delete current orderClients
		for (OrderClient orderClient : current.getClients()) {
			this.orderClientService.delete(orderClient.getId());
		}
		current.byOrder(order);
		// restore ids, so everything will be created
		for (OrderClient orderClient : current.getClients()) {
			for (OrderProduct orderProduct : orderClient.getProducts()) {
				orderProduct.setId(null);
			}
			orderClient.setId(null);
		}
		order = this.update(current);
		return order;
	}

	public UUID delete(UUID id) throws ObjectNotFoundException, BadRequestException {
		Order order = this.findById(id);
		if (this.hasChargeOrders(order))
			throw new BadRequestException("Cannot delete order with assigned charge orders");
		if (order != null) {
			return this.deleteById(id);
		}
		throw new ObjectNotFoundException(Order.class.getSimpleName(), String.valueOf(id));
	}

	public List<Order> findAssignable(UUID userId) throws ObjectNotFoundException {
		User user = this.userService.findById(userId);
		List<Order> orderList = new ArrayList<>();
		if (user.getBasesList().size() > 0) {
			orderList = this.getDAO().findAssignable(user.getBasesList());
		} else {
			orderList = this.getDAO().findAssignable();
		}
		return orderList;
	}

	public List<Order> findSchedulable(UUID userId) throws ObjectNotFoundException {
		User user = this.userService.findById(userId);
		List<Order> orderList = new ArrayList<>();
		if (user.getBasesList().size() > 0) {
			orderList = this.getDAO().findSchedulable(user.getBasesList());
		} else {
			orderList = this.getDAO().findSchedulable();
		}
		return orderList;
	}

	private void validateRelatedEntities(Order order) throws BadRequestException {
		// Check if client, location and products exists
		try {
			for (OrderClient client : order.clients) {
				clientService.findById(client.client.id);
				locationService.findById(client.location.id);
				for (OrderProduct product : client.products) {
					productService.findById(product.product.id);
				}
			}
		} catch (ObjectNotFoundException ex) {
			Logger.debug(ex.getMessage(), ex);
			throw new BadRequestException(ex.getMessage());
		}
		// Check if terminal exists
		try {
			if (order.terminal.id != null) {
				terminalService.findById(order.terminal.id);
			}
		} catch (ObjectNotFoundException ex) {
			Logger.debug(ex.getMessage(), ex);
			throw new BadRequestException(ex.getMessage());
		}
		// Check if cae exists
		try {
			if (order.cae.id != null) {
				caeService.findById(order.cae.id);
			}
		} catch (ObjectNotFoundException ex) {
			Logger.debug(ex.getMessage(), ex);
			throw new BadRequestException(ex.getMessage());
		}
	}

	public boolean hasChargeOrders(Order order) {
		if (order == null)
			return false;
		try {
			if (this.chargeOrderService.findWithOrderId(order.getId()).length > 0)
				return true;
		} catch (ObjectNotFoundException e) {
			//nothing to do
		}
		return false;
	}

	private ProductQuantity[] initializeProductQuantities(Set<ChargeOrder> chargeOrders, ChargeOrder chargeOrder) {
		List<ProductQuantity> productQuantities = new ArrayList<>();
		if (chargeOrder != null) {
			for (ChargeOrderProduct cop : chargeOrder.getProducts())
				productQuantities.add(new ProductQuantity(cop.getProduct().getId(), cop.getQuantity(), cop.getId()));
		}
		for (ChargeOrder co : chargeOrders) {
			if (chargeOrder != null && null != chargeOrder.getId() && Objects.equals(co.getId(), chargeOrder.getId()))
				continue;
			for (ChargeOrderProduct cop : co.getProducts())
				productQuantities.add(new ProductQuantity(cop.getProduct().getId(), cop.getQuantity(), cop.getId()));
		}
		return productQuantities.toArray(new ProductQuantity[productQuantities.size()]);
	}

	private String addChargeOrderIdToProductQuantity(OrderProduct orderProduct, UUID chargeOrderProductId) {
		String result = "";
		if (orderProduct.getMatchedChargeOrderProductId_csv().equals(""))
			result = String.valueOf(chargeOrderProductId);
		else {
			result = orderProduct.getMatchedChargeOrderProductId_csv() + "," + chargeOrderProductId;
		}
		return result;
	}

	public void evaluateAndUpdateOrderStatus(Order order) throws BadRequestException {
		if (order == null)
			return;
		if (statusUpdateToNew(order))
			return;
		byte status = Order.STATUS_CONSTRUCTION;
		evaluateProductQuantities(order, null, true);
		boolean allMatches = this.areAllProductsMatched(order);
		boolean hasPlanning = this.hasPlanning(order);
		if (allMatches && !hasPlanning)
			status = Order.STATUS_READY;
		else if (!allMatches && hasPlanning)
			status = Order.STATUS_PLANIFIED_CONSTRUCTION;
		else if (allMatches && hasPlanning)
			status = Order.STATUS_PLANIFIED;
		// REDUNDANT CONDITION
		// else if (!allMatches && !hasPlanning)
		//    status = Order.STATUS_CONSTRUCTION;
		// Update the order status
		order.setStatus(status);
		this.update(order);
	}

	public BaseModel[] evaluateProductQuantities(Order order, ChargeOrder chargeOrder, boolean doUpdate) throws BadRequestException {
		BaseModel[] orderClients = new OrderClient[0];
		try {
			ProductQuantity[] productQuantities = this.initializeProductQuantities(order.getChargeOrders(), chargeOrder);
			orderClients = this.orderClientService.getClientsForOrderId(order.getId());
			for (BaseModel orderClient : orderClients) {
				for (OrderProduct orderProduct : ((OrderClient) orderClient).getProducts()) {
					orderProduct.setMatchedQuantity(0); // restart quantity
					orderProduct.setShippedQuantity(0);
					orderProduct.setUnloadedQuantity(-1);
					orderProduct.setMatchedChargeOrderProductId_csv("");
					for (ProductQuantity pq : productQuantities) {
						if (orderProduct.getProduct().getId().compareTo(pq.getId()) == 0) {
							double orderPendingQuantity = orderProduct.getQuantity() - orderProduct.getMatchedQuantity();
							if (pq.getQuantity() > orderPendingQuantity && pq.getQuantity() > 0) {
								orderProduct.setMatchedQuantity(orderProduct.getMatchedQuantity() + orderPendingQuantity);
								orderProduct.setShippedQuantity(orderProduct.getShippedQuantity() + orderPendingQuantity);
								pq.setQuantity(pq.getQuantity() - orderPendingQuantity);
								orderProduct.setMatchedChargeOrderProductId_csv(addChargeOrderIdToProductQuantity(orderProduct, pq.getChargeOrderProductId()));
							} else if (pq.getQuantity() < orderPendingQuantity && pq.getQuantity() > 0) {
								orderProduct.setMatchedQuantity(orderProduct.getMatchedQuantity() + pq.getQuantity());
								orderProduct.setShippedQuantity(orderProduct.getShippedQuantity() + pq.getQuantity());
								pq.setQuantity(0);
								orderProduct.setMatchedChargeOrderProductId_csv(addChargeOrderIdToProductQuantity(orderProduct, pq.getChargeOrderProductId()));
							} else if (pq.getQuantity() == orderPendingQuantity && pq.getQuantity() > 0) {
								orderProduct.setMatchedQuantity(orderProduct.getMatchedQuantity() + pq.getQuantity());
								orderProduct.setShippedQuantity(orderProduct.getShippedQuantity() + pq.getQuantity());
								pq.setQuantity(0);
								orderProduct.setMatchedChargeOrderProductId_csv(addChargeOrderIdToProductQuantity(orderProduct, pq.getChargeOrderProductId()));
								break;
							}
						}
					}
				}
			}
			// checks if there are over quantity in products to update shippedQuantity
			for (BaseModel orderClient : orderClients) {
				for (OrderProduct orderProduct : ((OrderClient) orderClient).getProducts()) {
					for (ProductQuantity pq : productQuantities) {
						if (orderProduct.getProduct().getId().compareTo(pq.getId()) == 0 && pq.getQuantity() > 0) {
							orderProduct.setShippedQuantity(orderProduct.getShippedQuantity() + pq.getQuantity());
							pq.setQuantity(0);
						}
					}
				}
			}
			// finally check if quantity match
			for (BaseModel orderClient : orderClients) {
				for (OrderProduct orderProduct : ((OrderClient) orderClient).getProducts()) {
					if (orderProduct.getShippedQuantity() == 0)
						orderProduct.setShippedQuantity(-1);
					if (orderProduct.getMatchedQuantity() > orderProduct.getQuantity()) {
						throw new BadRequestException("Quantity exceeded");
					} else if (orderProduct.getMatchedQuantity() == 0) {
						orderProduct.setMatched(false);
						orderProduct.setMatchedChargeOrderProductId_csv("");
						if (doUpdate)
							orderProductService.update(orderProduct);
					} else if (orderProduct.getMatchedQuantity() < orderProduct.getQuantity()) {
						orderProduct.setMatched(false);
						if (doUpdate)
							orderProductService.update(orderProduct);
					} else if (orderProduct.getMatchedQuantity() == orderProduct.getQuantity()) {
						orderProduct.setMatched(true);
						if (doUpdate)
							orderProductService.update(orderProduct);
					}
				}
			}
		} catch (ObjectNotFoundException ex) {
			Logger.error(ex.getMessage(), ex);
		}
		return orderClients;
	}

	private boolean statusUpdateToNew(Order order) {
		if (order.getChargeOrders().size() == 0) {
			order.setStatus(Order.STATUS_NEW);
			this.setAllProductsUnmatched(order);
			this.update(order);
			return true;
		}
		return false;
	}

	private boolean areAllProductsMatched(Order order) {
		try {
			BaseModel[] orderClients = this.orderClientService.getClientsForOrderId(order.getId());
			for (BaseModel orderClient : orderClients) {
				for (OrderProduct orderProduct : ((OrderClient) orderClient).getProducts()) {
					if (!orderProduct.isMatched())
						return false;
				}
			}
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		return true;
	}

	private boolean hasPlanning(Order order) {
		try {
			this.planningService.findWithOrderId(order.getId());
		} catch (ObjectNotFoundException ex) {
			return false;
		}
		return true;
	}

	private void setAllProductsUnmatched(Order order) {
		try {
			BaseModel[] orderClients = this.orderClientService.getClientsForOrderId(order.getId());
			for (BaseModel orderClient : orderClients) {
				for (OrderProduct orderProduct : ((OrderClient) orderClient).getProducts()) {
					orderProduct.setMatched(false);
					orderProduct.setMatchedQuantity(0);
					orderProduct.setShippedQuantity(-1);
					orderProduct.setUnloadedQuantity(-1);
					orderProduct.setMatchedChargeOrderProductId_csv("");
					orderProductService.update(orderProduct);
				}
			}
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
	}

	//TODO: to remove?
	public void evaluateAndUpdateOrderStatus_forRemove(Order order, ChargeOrder chargeOrder) {
		if (statusUpdateToNew(order))
			return;
		byte status = Order.STATUS_CONSTRUCTION;
		try {
			OrderClient[] orderClients = this.orderClientService.getClientsForOrderId(order.getId());
			for (OrderClient orderClient : orderClients) {
				for (OrderProduct orderProduct : orderClient.getProducts()) {
					for (ChargeOrderProduct chargeOrderProduct : chargeOrder.getProducts()) {
						if (chargeOrderProduct.getId() != null)
							chargeOrderProduct = (ChargeOrderProduct) this.chargeOrderProductService.findById(chargeOrderProduct.getId());
						if (orderProduct.getProduct().getId().equals(chargeOrderProduct.getProduct().getId())) {
							orderProduct.setMatched(false);
							orderProduct.setMatchedQuantity(orderProduct.getMatchedQuantity() - chargeOrderProduct.getQuantity());
							orderProductService.update(orderProduct);
						}
					}
				}
			}
		} catch (ObjectNotFoundException ex) {
			Logger.error(ex.getMessage(), ex);
		}
		order.setStatus(status);
		this.update(order);
	}

	//TODO: to remove?
	private ChargeOrder[] getConcatenatedChargeOrders(Order order) {
		List<ChargeOrder> res = new ArrayList<>();
		ChargeOrder[] currentChargeOrders = new ChargeOrder[0];
		try {
			currentChargeOrders = this.chargeOrderService.findWithOrderId(order.getId());
		} catch (ObjectNotFoundException e) {
			// nothing to do
		}
		res.addAll(Arrays.asList(currentChargeOrders));
		res.addAll(order.getChargeOrders());
		return res.toArray(new ChargeOrder[res.size()]);
	}

	//TODO: to remove?
	private ChargeOrderProduct[] getConcatenatedChargeOrdersProducts(ChargeOrder chargeOrder) {
		List<ChargeOrderProduct> res = new ArrayList<>();
		ChargeOrderProduct[] currentChargeOrderProducts = new ChargeOrderProduct[0];
		try {
			currentChargeOrderProducts = this.chargeOrderProductService.findWithChargeOrderId(chargeOrder.getId());
		} catch (ObjectNotFoundException e) {
			// nothing to do
		}
		res.addAll(Arrays.asList(currentChargeOrderProducts));
		res.addAll(chargeOrder.getProducts());
		return res.toArray(new ChargeOrderProduct[res.size()]);
	}

	public void historicize() {
		LocalDateTime date = LocalDateTime.now().minusDays(7);
		Order[] orderList = this.getDAO().findHistoricizeCandidates(date.atZone(ZoneId.of("Europe/Paris")).toInstant().getEpochSecond());
		if (orderList.length == 0)
			return;
		for (Order order : orderList) {
			order.setHistorified(true);
			this.update(order);
		}
	}

	public UUID dehistorizes(UUID id) throws ObjectNotFoundException {
		return this.getDAO().dehistorizes(id);
	}

	public List<Order> findForDate(long timestamp) {
		List<Order> orderList = new ArrayList<>();
		orderList = this.getDAO().findHistorified(DateUtils.getDayStart(timestamp), DateUtils.getDayEnd(timestamp));
		orderList.sort(Comparator.comparing(Order::getCreated));
		return orderList;
	}

	public List<Order> byRange(Long startDate, Long endDate) {
		return this.getDAO().byRange(startDate, endDate);
	}
}
