package dev.smartstudio.cisvia.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.TraceDAO;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import dev.smartstudio.cisvia.exceptions.ObjectAlreadyExistException;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.Trace;
import play.Logger;
import dev.smartstudio.cisvia.pojos.DateFilter;

import java.io.IOException;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.time.Instant;
import java.util.Calendar;
import java.util.Date;
import java.util.TimeZone;
import java.util.UUID;

public class TraceService extends BaseService<TraceDAO, Trace> {
	public TraceDAO dao;
	SimpleDateFormat sdf = new SimpleDateFormat("dd/MM/yyyy");
	private UserService userService;
	private SequenceService sequenceService;

	public TraceService() {
		this.dao = new TraceDAO();
		this.userService = new UserService();
		this.sequenceService = new SequenceService();
	}

	@Override
	TraceDAO getDAO() {
		return this.dao;
	}

	public Trace create(JsonNode body) throws ObjectAlreadyExistException, BadRequestException {
		Trace trace = new Trace((ObjectNode) body);
		if (trace.id == null)
			trace.id = UUID.randomUUID();
		//Sets the friendly id
		try {
			trace.fid = FriendlyIdService.next(Trace.SEQ_PREFIX);
		} catch (Exception ex) {
			throw new BadRequestException(ex.getMessage());
		}
		// Check if trace already exists
		try {
			this.dao.findById(trace.id);
			throw new ObjectAlreadyExistException(String.valueOf(trace.id));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		// Check if user exists
		try {
			userService.findById(trace.getUser().getId());
		} catch (ObjectNotFoundException ex) {
			Logger.debug(ex.getMessage(), ex);
			throw new BadRequestException(ex.getMessage());
		}
		trace.setTimestamp(Instant.now().toEpochMilli());
		this.save(trace);
		return trace;
	}

	public BaseModel[] findVeosatTop50() throws ObjectNotFoundException {
		return this.dao.findVeosatTop50();
	}

	public BaseModel[] findFiltered(JsonNode body) throws BadRequestException {
		try {
			String dateStart, dateEnd;
			DateFilter dateFilter = new DateFilter((ObjectNode) body);
			dateStart = this.dataStringToEpoch(dateFilter.getData()[0], true);
			if (dateFilter.getData().length > 1 && !dateFilter.getData()[1].equals("01/01/1970"))
				dateEnd = this.dataStringToEpoch(dateFilter.getData()[1], false);
			else
				dateEnd = this.dataStringToEpoch(dateFilter.getData()[0], false);
			return this.dao.findFiltered(Long.parseLong(dateStart), Long.parseLong(dateEnd));
		} catch (IOException e) {
			Logger.debug(e.getMessage(), e);
			throw new BadRequestException(e.getMessage());
		}
	}

	private String dataStringToEpoch(String date, boolean start) {
		try {
			sdf.setTimeZone(TimeZone.getTimeZone("Europe/Madrid"));
			Date d = setDateToStartOrEnd(sdf.parse(date), start);
			return String.valueOf(d.getTime());
		} catch (ParseException e) {
			Logger.debug(e.getMessage(), e);
			return "0";
		}
	}

	private Date setDateToStartOrEnd(Date d, boolean start) {
		Calendar calendar = Calendar.getInstance();
		calendar.setTime(d);
		if (start) {
			calendar.set(Calendar.MILLISECOND, 0);
			calendar.set(Calendar.SECOND, 0);
			calendar.set(Calendar.MINUTE, 0);
			calendar.set(Calendar.HOUR, 0);
		} else {
			calendar.set(Calendar.MILLISECOND, 999);
			calendar.set(Calendar.SECOND, 59);
			calendar.set(Calendar.MINUTE, 59);
			calendar.set(Calendar.HOUR, 23);
		}
		return calendar.getTime();
	}
}
