package dev.smartstudio.cisvia.pojos;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class Geofence {
	private double latitude;
	private double longitude;
	private int radius; // In meters

	public Geofence(double latitude, double longitude, int radius) {
		this.latitude = latitude;
		this.longitude = longitude;
		this.radius = radius;
	}

	public Geofence() {
		// default constructor
	}

	@Override
	public String toString() {
		return "Geofence{" + "latitude=" + latitude + ", longitude=" + longitude + ", radius=" + radius + '}';
	}
}
