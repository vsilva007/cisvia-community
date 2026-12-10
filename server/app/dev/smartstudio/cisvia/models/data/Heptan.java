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
@Table(name = "cisvia_data_heptan")
public class Heptan extends BaseModel {
	public static Finder<Long, Heptan> find = new Finder<Long, Heptan>(Heptan.class);
	public String empresa;
	public String codCliente;
	public String nombreCliente;
	public String idDescarga;
	public String nombreDescarga;
	public String direccionDescarga;
	public String cpDescarga;
	public String poblacionDescarga;
	public String provinciaDescarga;
	public String numAlbaran;
	public String docCirculacion;
	public String matricula;
	public long fecha;
	public String base;
	public double latitude;
	public double longitude;

	public Heptan(String empresa, String codCliente, String nombreCliente, String idDescarga, String nombreDescarga, String direccionDescarga, String cpDescarga, String poblacionDescarga, String provinciaDescarga, String numAlbaran,
			String docCirculacion, String matricula, long fecha, String base, double latitude, double longitude) {
		this.empresa = empresa;
		this.codCliente = codCliente;
		this.nombreCliente = nombreCliente;
		this.idDescarga = idDescarga;
		this.nombreDescarga = nombreDescarga;
		this.direccionDescarga = direccionDescarga;
		this.cpDescarga = cpDescarga;
		this.poblacionDescarga = poblacionDescarga;
		this.provinciaDescarga = provinciaDescarga;
		this.numAlbaran = numAlbaran;
		this.docCirculacion = docCirculacion;
		this.matricula = matricula;
		this.fecha = fecha;
		this.base = base;
		this.latitude = latitude;
		this.longitude = longitude;
	}

	public static List<Heptan> findAll() {
		return Heptan.find.all();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "Heptan{" +
 				"empresa='" + empresa + '\'' +
				", codCliente='" + codCliente + '\'' +
				", nombreCliente='" + nombreCliente + '\'' +
				", idDescarga='" + idDescarga + '\'' +
				", nombreDescarga='" + nombreDescarga + '\'' +
				", direccionDescarga='" + direccionDescarga + '\'' +
				", cpDescarga='" + cpDescarga + '\'' +
				", poblacionDescarga='" + poblacionDescarga + '\'' +
				", provinciaDescarga='" + provinciaDescarga + '\'' +
				", numAlbaran='" + numAlbaran + '\'' +
				", docCirculacion='" + docCirculacion + '\'' +
				", matricula='" + matricula + '\'' +
				", fecha=" + fecha +
				", base='" + base + '\'' +
				", latitude=" + latitude +
				", longitude=" + longitude +
				", id=" + id + '}';
	}
}



