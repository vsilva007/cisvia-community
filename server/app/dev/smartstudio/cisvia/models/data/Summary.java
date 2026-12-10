package dev.smartstudio.cisvia.models.data;

import io.ebean.Finder;
import lombok.Getter;
import lombok.Setter;
import dev.smartstudio.cisvia.models.BaseModel;

import javax.persistence.Entity;
import javax.persistence.Table;
import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "cisvia_data_summary")
public class Summary extends BaseModel {
	public static Finder<Long, Heptan> find = new Finder<Long, Heptan>(Heptan.class);
	private long date;
	private String base;
	private String client;
	private String licensePlate;
	private int countDeliveryNoteGeo;
	private int countDeliveryNoteNoGeo;
	private int statusValid;
	private int statusError;
	private int statusNoDeliveryNote;
	private int statusBadTruck;
	private int difference;

	public Summary() {
		// default constructor
	}

	public Summary(long date, String base, String client, String licensePlate, int countDeliveryNoteGeo, int countDeliveryNoteNoGeo, int statusValid, int statusError, int statusNoDeliveryNote, int statusBadTruck, int difference) {
		this.date = date;
		this.base = base;
		this.client = client;
		this.licensePlate = licensePlate;
		this.countDeliveryNoteGeo = countDeliveryNoteGeo;
		this.countDeliveryNoteNoGeo = countDeliveryNoteNoGeo;
		this.statusValid = statusValid;
		this.statusError = statusError;
		this.statusNoDeliveryNote = statusNoDeliveryNote;
		this.statusBadTruck = statusBadTruck;
		this.difference = difference;
	}

	public static List<Heptan> findAll() {
		return Heptan.find.all();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "Summary{" +
				"date=" + date +
				", base='" + base + '\'' +
				", client='" + client + '\'' +
				", licensePlate='" + licensePlate + '\'' +
				", countDeliveryNoteGeo=" + countDeliveryNoteGeo +
				", countDeliveryNoteNoGeo=" + countDeliveryNoteNoGeo +
				", statusValid=" + statusValid +
				", statusError=" + statusError +
				", statusNoDeliveryNote=" + statusNoDeliveryNote +
				", statusBadTruck=" + statusBadTruck +
				", difference=" + difference +
				", id=" + id + '}';
	}
}
