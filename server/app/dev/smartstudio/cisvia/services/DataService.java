package dev.smartstudio.cisvia.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.CaeDAO;
import dev.smartstudio.cisvia.daos.data.HeptanDAO;
import dev.smartstudio.cisvia.daos.data.SummaryDAO;
import dev.smartstudio.cisvia.daos.data.VeosatDAO;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.data.Veosat;
import play.Logger;
import dev.smartstudio.cisvia.pojos.Vehicle;
import dev.smartstudio.cisvia.pojos.VeosatFilter;

import java.io.IOException;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.TimeZone;
import java.util.UUID;

public class DataService extends BaseService {
	public HeptanDAO heptanDAO;
	public VeosatDAO veosatDAO;
	public SummaryDAO summaryDAO;
	SimpleDateFormat sdf_veosat = new SimpleDateFormat("dd/MM/yyyy");

	public DataService() {
		this.heptanDAO = new HeptanDAO();
		this.veosatDAO = new VeosatDAO();
		this.summaryDAO = new SummaryDAO();
	}

	@Override
	CaeDAO getDAO() {
		throw new RuntimeException("Not implemented");
	}

	public Vehicle[] findAllGroupByMatricula() throws ObjectNotFoundException {
		return this.veosatDAO.findAllGroupByMatricula();
	}

	public BaseModel[] findVeosatTop50() throws ObjectNotFoundException {
		return this.veosatDAO.findVeosatTop50();
	}

	public BaseModel[] findFilteredVeosat(JsonNode body) throws BadRequestException {
		try {
			String dateStart, dateEnd;
			VeosatFilter veosatFilter = new VeosatFilter((ObjectNode) body);
			dateStart = this.dataStringToEpoch(veosatFilter.getData()[0], true);
			if (veosatFilter.getData().length > 1 && !veosatFilter.getData()[1].equals("01/01/1970"))
				dateEnd = this.dataStringToEpoch(veosatFilter.getData()[1], false);
			else
				dateEnd = this.dataStringToEpoch(veosatFilter.getData()[0], false);
			return this.veosatDAO.findFilteredVeosat(veosatFilter.getVehicle(), Long.parseLong(dateStart), Long.parseLong(dateEnd));
		} catch (IOException e) {
			Logger.debug(e.getMessage(), e);
			throw new BadRequestException(e.getMessage());
		}
	}

	private String dataStringToEpoch(String date, boolean start) {
		try {
			sdf_veosat.setTimeZone(TimeZone.getTimeZone("Europe/Madrid"));
			Date d = setDateToStartOrEnd(sdf_veosat.parse(date), start);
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

	public BaseModel[] findSummaryByDate(long date) throws ObjectNotFoundException {
		return this.summaryDAO.findSummaryByDate(date);
	}

	public Long[] findSummaryGroupByDate() {
		return this.summaryDAO.findSummaryGroupByDate();
	}

	public Veosat updateReviewStatus(UUID id, int status) throws ObjectNotFoundException {
		Veosat veosat = this.veosatDAO.findById(id);
		veosat.setReviewStatus((byte) status);
		return this.veosatDAO.update(veosat);
	}
}
