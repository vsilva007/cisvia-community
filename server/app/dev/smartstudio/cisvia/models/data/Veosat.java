package dev.smartstudio.cisvia.models.data;

import io.ebean.Finder;
import io.ebean.annotation.Index;
import lombok.Getter;
import lombok.Setter;
import dev.smartstudio.cisvia.models.BaseModel;

import javax.persistence.Entity;
import javax.persistence.Table;
import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "cisvia_data_veosat")
public class Veosat extends BaseModel {
	public final static byte STATUS_VALID = 1;
	public final static byte STATUS_NODELIVERYNOTE = -3;
	public final static byte STATUS_BADTRUCK = -2;
	public final static byte STATUS_ERROR = -1;
	public static final byte STATUS_REVIEW_PENDING = 0;
	public static final byte STATUS_REVIEW_OK = 1;
	public static final byte STATUS_REVIEW_KO = -1;
	public static Finder<Long, Veosat> find = new Finder<Long, Veosat>(Veosat.class);
	@Index
	public String matricula;
	public long fecha;
	public String terminal;
	public String base;
	public String client;
	public double latitude;
	public double longitude;
	public boolean valid;
	public boolean inside;
	public boolean validPD;
	public String additionalInfo;
	public byte status;
	public boolean critic;
	public boolean datosGeoHeptan;
	public boolean noPosition;
	public long tsProcessed;
	public byte reviewStatus;
	public String reviewUser;

	public Veosat(String matricula, long fecha, String terminal, String base, String client, double latitude, double longitude, boolean valid, boolean inside, boolean validPD, String additionalInfo, byte status, boolean critic,
			boolean datosGeoHeptan, boolean noPosition, long tsProcessed, byte reviewStatus, String reviewUser) {
		this.matricula = matricula;
		this.fecha = fecha;
		this.terminal = terminal;
		this.base = base;
		this.client = client;
		this.latitude = latitude;
		this.longitude = longitude;
		this.valid = valid;
		this.inside = inside;
		this.validPD = validPD;
		this.additionalInfo = additionalInfo;
		this.status = status;
		this.critic = critic;
		this.datosGeoHeptan = datosGeoHeptan;
		this.noPosition = noPosition;
		this.tsProcessed = tsProcessed;
		this.reviewStatus = reviewStatus;
		this.reviewUser = reviewUser;
	}

	public static List<Veosat> findAll() {
		return Veosat.find.all();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "Veosat{" +
 				"matricula='" + matricula + '\'' +
				", fecha=" + fecha +
				", terminal='" + terminal + '\'' +
				", base='" + base + '\'' +
				", client='" + client + '\'' +
				", latitude=" + latitude +
				", longitude=" + longitude +
				", valid=" + valid	+
				", inside=" + inside +
				", validPD=" + validPD +
				", additionalInfo='" + additionalInfo + '\'' +
				", status=" + status +
				", critic=" + critic +
				", datosGeoHeptan=" + datosGeoHeptan +
				", noPosition=" + noPosition +
				", tsProcessed=" + tsProcessed +
				", reviewStatus=" + reviewStatus +
				", reviewUser=" + reviewUser +
				", id=" + id + '}';
	}
}



