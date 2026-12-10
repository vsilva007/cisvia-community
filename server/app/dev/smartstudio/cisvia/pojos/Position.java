package dev.smartstudio.cisvia.pojos;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class Position {
	private float latitude;
	private float longitude;
	private String name;
	private String confidence;

	public Position(float latitude, float longitude, String name, String confidence) {
		this.latitude = latitude;
		this.longitude = longitude;
		this.name = name;
		this.confidence = confidence;
	}

	public Position() {
		// default constructor
	}

	@Override
	public String toString() {
		return "Position{" +
 				"latitude=" + latitude +
 				", longitude=" + longitude +
 				", name='" + name + '\'' +
 				", confidence='" + confidence + '\'' + '}';
	}
}
