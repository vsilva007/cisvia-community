package dev.smartstudio.cisvia.services;

import dev.smartstudio.cisvia.adapters.UserAdapter;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.UserDAO;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import dev.smartstudio.cisvia.exceptions.ObjectAlreadyExistException;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.Permission;
import dev.smartstudio.cisvia.models.User;
import play.Logger;
import dev.smartstudio.cisvia.security.Passwords;

import java.time.Instant;
import java.util.*;

public class UserService extends BaseService<UserDAO, User> {
	private static final int MAX_PHOTO_LENGTH = 750000;
	public UserDAO dao;
	private RoleService roleService;
	private PlanningService planningService;
	private SequenceService sequenceService;

	public UserService() {
		this.dao = new UserDAO();
		this.roleService = new RoleService();
		this.planningService = new PlanningService(true);
		this.sequenceService = new SequenceService();
	}

	public UserService(boolean onlyDao) {
		this.dao = new UserDAO();
		this.roleService = new RoleService();
		this.sequenceService = new SequenceService();
	}

	@Override
	UserDAO getDAO() {
		return this.dao;
	}

	public List<User> findWithBaseId(UUID baseId) {
		List<User> userList = this.getDAO().findAllWithBaseId(String.valueOf(baseId));
		userList.sort(Comparator.comparing(User::getCreated));
		return userList;
	}

	public User create(JsonNode body) throws ObjectAlreadyExistException, BadRequestException {
		User user = new User((ObjectNode) body);
		if (user.id == null)
			user.id = UUID.randomUUID();
		// Sets the friendly id
		try {
			user.fid = FriendlyIdService.next(User.SEQ_PREFIX);
		} catch (Exception ex) {
			throw new BadRequestException(ex.getMessage());
		}
		// Check if role exists
		try {
			roleService.findById(user.role.id);
		} catch (ObjectNotFoundException ex) {
			Logger.debug(ex.getMessage(), ex);
			throw new BadRequestException(ex.getMessage());
		}
		// Check if user already exists
		try {
			this.dao.findById(user.id);
			throw new ObjectAlreadyExistException(String.valueOf(user.id));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		// Hash before persistence.
		validatePhoto(user.getPhoto());
		user.setPassword(hashPassword(user.getPassword()));
		user.setActive(user.active == null ? Boolean.TRUE : user.active);
		// Create the user
		this.save(user);
		return user;
	}

	public User update(JsonNode body) throws ObjectNotFoundException, BadRequestException {
		User user = new User((ObjectNode) body);
		if (user.id == null)
			throw new ObjectNotFoundException(String.valueOf(user.id));
        validatePhoto(user.getPhoto());
        boolean reset = user.getPassword() != null && !user.getPassword().isEmpty();
        String digest = reset ? hashPassword(user.getPassword()) : null;
        try (dev.smartstudio.cisvia.security.OperationTransaction tx = new dev.smartstudio.cisvia.security.OperationTransaction()) {
            User current = this.dao.findById(user.id);
            current.byUser(user);
            if (reset) current.setPassword(digest);
            User updated = this.update(current);
            if (reset || !Boolean.TRUE.equals(updated.active)) dev.smartstudio.cisvia.security.Sessions.closeForUser(updated.id);
            tx.commit();
            return updated;
        }
	}

	private String hashPassword(String password) throws BadRequestException {
        if (password == null || password.length() < 12 || password.length() > 1024) throw new BadRequestException("Password length must be between 12 and 1024");
        return Passwords.hash(password);
    }

    private void validatePhoto(String photo) throws BadRequestException {
		if (photo == null || photo.isEmpty()) return;
		if (photo.length() > MAX_PHOTO_LENGTH || !photo.matches("^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=\\r\\n]+$")) {
			throw new BadRequestException("Invalid profile photo");
		}
	}

	public UUID delete(UUID id) throws ObjectNotFoundException {
		User user = this.findById(id);
		if (user != null) {
			this.getDAO().deleteBasesForUserId(id);
			return this.deleteById(id);
		}
		throw new ObjectNotFoundException(User.class.getSimpleName(), String.valueOf(id));
	}

	public UserAdapter appLogin(JsonNode body) throws ObjectNotFoundException {
		User user = this.login(body);
		int planningsToApprove = this.planningService.findPlanningToApproveForUser(user.getId()).length;
		int planningsToExecute = this.planningService.findPlanningToExecuteForUser(user.getId()).length;
		return new UserAdapter(user, planningsToApprove, planningsToExecute);
	}

	public User login(JsonNode body) throws ObjectNotFoundException {
		User user = this.dao.findActiveByLogin(body.path("login").asText());
        if (!Passwords.matches(body.path("password").asText(), user.getPassword()))
            throw new ObjectNotFoundException("User", "AUTH_REQUIRED");
        if (dev.smartstudio.cisvia.security.DemoActionCreator.USER_ID.equals(user.id) || (user.getRole() != null && "DEMO".equals(user.getRole().getType())))
            throw new ObjectNotFoundException("Demo", "DEMO_TOKEN_REQUIRED");
		user.setLastLogin(Instant.now().toEpochMilli());
		user.setLoginCount(user.getLoginCount() + 1);
		this.update(user);
		return user;
	}

	public User[] findDrivers() {
		List<User> res = new ArrayList<>();
		List<User> users = this.findAll();
		for (User user : users) {
			for (Permission permission : user.getRole().getPermissions()) {
				if (permission.getName().equals("driver") && user.active) {
					res.add(user);
					break;
				}
			}
		}
		return res.toArray(new User[res.size()]);
	}

	public UserAdapter refreshUserData(UUID id) throws ObjectNotFoundException {
		User user = this.dao.findById(id);
		int planningsToApprove = this.planningService.findPlanningToApproveForUser(user.getId()).length;
		int planningsToExecute = this.planningService.findPlanningToExecuteForUser(user.getId()).length;
		return new UserAdapter(user, planningsToApprove, planningsToExecute);
	}
}
