package dev.smartstudio.cisvia.adapters;

import lombok.Getter;
import lombok.Setter;
import dev.smartstudio.cisvia.models.BaseModel;

@Getter
@Setter
public class HeptanDistance {
	private BaseModel heptanLocation;
	private double distance;

	public HeptanDistance() {
	}

	public HeptanDistance(BaseModel heptanLocation, double distance) {
		this.heptanLocation = heptanLocation;
		this.distance = distance;
	}

	@Override
	public String toString() {
		return "HeptanDistance{" + "heptanLocation=" + heptanLocation + ", distance=" + distance + '}';
	}
}
