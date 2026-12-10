package dev.smartstudio.cisvia.exceptions;

public class PlanningNotEditableException extends AppException {
	public PlanningNotEditableException(String id) {
		super(ReturnError.PLANNING_NOT_EDITABLE, PlanningNotEditableException.buildMessage(id));
	}

	public static String buildMessage(String id) {
		return "Can't edit planning ('" + id + "') in accepted status.";
	}
}
