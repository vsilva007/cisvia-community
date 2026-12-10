package dev.smartstudio.cisvia.pojos;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class Vehicle {
	public String matricula;

	public Vehicle(String matricula) {
		this.matricula = matricula;
	}

	@Override
	public String toString() {
		return "Vehicle{" + "matricula='" + matricula + '\'' + '}';
	}
}
