package dev.smartstudio.cisvia.exceptions;

public class CifAlreadyExistException extends AppException {
	public CifAlreadyExistException(String id) {
		super(ReturnError.CIF_ALREADY_EXIST, CifAlreadyExistException.buildMessage(id));
	}

	public static String buildMessage(String id) {
		return "This cif ('" + id + "') already exists.";
	}
}
