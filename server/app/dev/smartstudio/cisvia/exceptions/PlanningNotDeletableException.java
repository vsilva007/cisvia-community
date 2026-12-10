package dev.smartstudio.cisvia.exceptions;

public class PlanningNotDeletableException extends AppException {
	public PlanningNotDeletableException(String id) {
		super(ReturnError.PLANNING_NOT_DELETABLE, PlanningNotDeletableException.buildMessage(id));
	}

	public static String buildMessage(String id) {
		return "Can't delete planning ('" + id + "') in progress status.";
	}
}
