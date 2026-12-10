package dev.smartstudio.cisvia.exceptions;

public class ClientCodeAlreadyExistException extends AppException {
	public ClientCodeAlreadyExistException(String id) {
		super(ReturnError.CLIENT_CODE_ALREADY_EXIST, ClientCodeAlreadyExistException.buildMessage(id));
	}

	public static String buildMessage(String id) {
		return "This client code ('" + id + "') already exists.";
	}
}
