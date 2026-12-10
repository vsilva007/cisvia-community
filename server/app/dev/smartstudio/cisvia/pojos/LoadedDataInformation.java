package dev.smartstudio.cisvia.pojos;

import lombok.Getter;
import lombok.Setter;

import java.util.Date;

@Getter
@Setter
public class LoadedDataInformation {
	private String name;
	private Date date;
	private int count;

	public LoadedDataInformation(String name, Date date, int count) {
		this.name = name;
		this.date = date;
		this.count = count;
	}

	@Override
	public String toString() {
		return "LoadedDataInformation{" + "name='" + name + '\'' + ", date='" + date + '\'' + ", count=" + count + '}';
	}
}
